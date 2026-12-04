// ============================================================================
// create-checkout
// JWT-verified Edge Function.
//
// - Recalculates prices and validates stock server-side (never trusts the client)
// - Creates the order + order_items with the service-role client
// - Creates a Xendit Payment Session and returns its hosted checkout URL
//
// Secrets required:
//   XENDIT_SECRET_KEY  (xnd_development_... / xnd_production_...)
//   SITE_URL           (e.g. https://pchub.example.com, no trailing slash)
// ============================================================================

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const XENDIT_API_BASE = 'https://api.xendit.co';

// Keep in sync with script.js (FREE_SHIPPING / STANDARD_SHIPPING / EXPRESS_SHIPPING).
const FREE_SHIPPING = 50000;
const STANDARD_SHIPPING = 350;
const EXPRESS_SHIPPING = 450;

type LineItem = {
  productId: string;
  name: string;
  category: string;
  amount: number;
  quantity: number;
  type: 'PHYSICAL_PRODUCT' | 'FEE';
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function basicAuth(secretKey: string): string {
  // Xendit uses HTTP Basic with the secret key as username and an empty password.
  return 'Basic ' + btoa(secretKey + ':');
}

function sanitizeName(value: unknown, fallback: string): string {
  const cleaned = String(value ?? '')
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);
  return cleaned || fallback;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    // New Supabase projects may expose only the publishable/secret keys.
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
      || Deno.env.get('SUPABASE_PUBLISHABLE_KEY')
      || '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
      || Deno.env.get('SUPABASE_SECRET_KEY')
      || '';
    const xenditSecretKey = (Deno.env.get('XENDIT_SECRET_KEY') ?? '').trim();
    const configuredSiteUrl = (Deno.env.get('SITE_URL') ?? '').trim().replace(/\/+$/, '');
    // Xendit requires HTTPS return URLs. If SITE_URL is missing or misconfigured
    // (e.g. http://localhost), fall back to the HTTPS Origin the browser sent.
    const requestOrigin = (req.headers.get('Origin') ?? '').trim().replace(/\/+$/, '');
    const siteUrl = /^https:\/\//i.test(configuredSiteUrl)
      ? configuredSiteUrl
      : (/^https:\/\//i.test(requestOrigin) ? requestOrigin : configuredSiteUrl);

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return json({ error: 'Supabase environment is not configured' }, 500);
    }
    if (!xenditSecretKey) {
      return json({ error: 'XENDIT_SECRET_KEY is not configured' }, 500);
    }
    if (!/^xnd_/i.test(xenditSecretKey)) {
      return json({
        error: 'XENDIT_SECRET_KEY looks invalid (use the Xendit secret key, not the public key or webhook token)',
      }, 500);
    }
    if (!siteUrl) {
      return json({ error: 'SITE_URL is not configured' }, 500);
    }
    if (!/^https:\/\//i.test(siteUrl)) {
      return json({
        error: 'SITE_URL must start with https:// (Xendit requires HTTPS return URLs). Test the deployed HTTPS site, not localhost.',
      }, 500);
    }

    // ---- Auth: verify the caller's JWT -----------------------------------
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return json({ error: 'Authentication required' }, 401);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: userData, error: userError } = await userClient.auth.getUser(token);
    if (userError || !userData?.user) {
      return json({ error: 'Invalid or expired session' }, 401);
    }
    const user = userData.user;

    // ---- Parse + validate input ------------------------------------------
    const payload = await req.json().catch(() => null) as any;
    if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) {
      return json({ error: 'No items supplied' }, 400);
    }

    const qtyById = new Map<string, number>();
    for (const raw of payload.items) {
      const id = String(raw?.product_id ?? '').trim();
      const qty = Math.floor(Number(raw?.quantity));
      if (!id || !Number.isFinite(qty) || qty <= 0) {
        return json({ error: 'Invalid item in cart' }, 400);
      }
      qtyById.set(id, (qtyById.get(id) ?? 0) + qty);
    }
    if (qtyById.size === 0) {
      return json({ error: 'No items supplied' }, 400);
    }

    const shippingMethod = payload.shipping_method === 'express' ? 'express' : 'standard';
    const checkoutMode = payload.checkout_mode === 'buy_now' ? 'buy_now' : 'cart';
    const shippingAddress = String(payload.shipping_address ?? '').slice(0, 1000);

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // ---- Server-side repricing + stock validation ------------------------
    const productIds = Array.from(qtyById.keys());
    const { data: products, error: productsError } = await admin
      .from('products')
      .select('id, name, category, price, stock')
      .in('id', productIds);

    if (productsError) {
      console.error('[create-checkout] Product lookup failed:', productsError);
      return json({ error: 'Could not verify products' }, 500);
    }
    if (!products || products.length !== productIds.length) {
      return json({ error: 'One or more products are no longer available' }, 409);
    }

    const productsById = new Map<string, any>(
      products.map((product: any): [string, any] => [String(product.id), product]),
    );

    let subtotal = 0;
    const lineItems: LineItem[] = [];

    for (const [productId, quantity] of qtyById) {
      const product = productsById.get(productId);
      if (!product) {
        return json({ error: 'Product not found', product_id: productId }, 409);
      }

      const stock = Math.max(0, Number(product.stock) || 0);
      const price = Number(product.price) || 0;

      if (quantity > stock) {
        return json({
          error: `Only ${stock} left in stock for "${product.name}"`,
          product_id: productId,
          available: stock,
        }, 409);
      }
      if (price <= 0) {
        return json({ error: 'Product has an invalid price', product_id: productId }, 409);
      }

      subtotal += price * quantity;
      lineItems.push({
        productId,
        name: String(product.name),
        category: String(product.category || 'Electronics'),
        amount: Math.round(price * 100) / 100, // Xendit Payment Sessions use whole-currency amounts (PHP pesos)
        quantity,
        type: 'PHYSICAL_PRODUCT',
      });
    }

    const shippingFee = shippingMethod === 'express'
      ? EXPRESS_SHIPPING
      : (subtotal >= FREE_SHIPPING ? 0 : STANDARD_SHIPPING);
    const totalAmount = subtotal + shippingFee;

    // Keep the item basket consistent with the charged total.
    if (shippingFee > 0) {
      lineItems.push({
        productId: 'shipping-fee',
        name: 'Shipping',
        category: 'Shipping',
        amount: shippingFee,
        quantity: 1,
        type: 'FEE',
      });
    }

    // ---- Create the order (service role bypasses RLS) --------------------
    const { data: order, error: orderError } = await admin
      .from('orders')
      .insert({
        user_id: user.id,
        total_amount: totalAmount,
        status: 'pending',
        payment_method: 'online',
        payment_status: 'unpaid',
        shipping_address: shippingAddress,
      })
      .select('id')
      .single();

    if (orderError || !order) {
      console.error('[create-checkout] Order insert failed:', orderError);
      return json({ error: 'Could not create order' }, 500);
    }

    const orderItems = Array.from(qtyById.entries()).map(([productId, quantity]) => ({
      order_id: order.id,
      product_id: productId,
      quantity,
      price_at_purchase: Number(productsById.get(productId)?.price) || 0,
    }));

    const { error: itemsError } = await admin.from('order_items').insert(orderItems);
    if (itemsError) {
      console.error('[create-checkout] Order items insert failed:', itemsError);
      await admin.from('orders').delete().eq('id', order.id);
      return json({ error: 'Could not create order items' }, 500);
    }

    // ---- Create the Xendit Payment Session -------------------------------
    const rawName = String(payload.customer?.name ?? '').trim();
    const nameParts = rawName.split(/\s+/).filter(Boolean);
    const givenNames = sanitizeName(nameParts.shift() ?? '', 'Customer');
    const surname = sanitizeName(nameParts.join(' '), '');
    const email = String(payload.customer?.email ?? '').trim();

    const customer: Record<string, unknown> = {
      type: 'INDIVIDUAL',
      // Xendit requires a fresh customer reference_id for every new session.
      // Reusing the user id here makes every checkout after the first fail with 409.
      reference_id: 'u' + String(order.id).replace(/-/g, ''),
      individual_detail: { given_names: givenNames },
    };
    if (surname) {
      (customer.individual_detail as Record<string, string>).surname = surname;
    }
    if (email && email.length <= 50) {
      customer.email = email;
    }

    const sessionBody = {
      reference_id: String(order.id),
      session_type: 'PAY',
      mode: 'PAYMENT_LINK',
      amount: Math.round(totalAmount * 100) / 100, // PHP pesos (Xendit uses main currency unit, not cents)
      currency: 'PHP',
      country: 'PH',
      locale: 'en',
      description: `GameGear order ${order.id}`.slice(0, 1000),
      customer,
      items: lineItems.map((item) => ({
        reference_id: item.productId,
        type: item.type,
        name: item.name.slice(0, 255),
        net_unit_amount: item.amount,
        quantity: item.quantity,
        category: item.category.slice(0, 255),
      })),
      success_return_url: `${siteUrl}/checkout.html?payment=success&order_id=${order.id}`,
      cancel_return_url: `${siteUrl}/checkout.html?payment=cancelled&order_id=${order.id}`,
      metadata: {
        order_id: String(order.id),
        user_id: String(user.id),
        checkout_mode: checkoutMode,
      },
    };

    console.log('[create-checkout] Xendit request:', JSON.stringify({
      reference_id: sessionBody.reference_id,
      amount: sessionBody.amount,
      currency: sessionBody.currency,
      country: sessionBody.country,
      item_count: sessionBody.items.length,
      site_url: siteUrl,
      key_mode: xenditSecretKey.startsWith('xnd_development_')
        ? 'test'
        : (xenditSecretKey.startsWith('xnd_production_') ? 'live' : 'unknown'),
    }));

    const xenditResponse = await fetch(`${XENDIT_API_BASE}/sessions`, {
      method: 'POST',
      headers: {
        Authorization: basicAuth(xenditSecretKey),
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(sessionBody),
    });

    const xenditText = await xenditResponse.text();
    let session: any = null;
    try {
      session = xenditText ? JSON.parse(xenditText) : null;
    } catch (_error) {
      session = null;
    }

    if (!xenditResponse.ok || !session || !session.payment_link_url) {
      console.error('[create-checkout] Xendit error:', xenditResponse.status, xenditText);
      await admin.from('orders').delete().eq('id', order.id);
      return json({
        error: 'Could not start Xendit checkout',
        details: session?.message ?? xenditText.slice(0, 500),
        code: session?.error_code ?? null,
        errors: session?.errors ?? null,
      }, 502);
    }

    const { error: updateError } = await admin
      .from('orders')
      .update({
        gateway_session_id: session.payment_session_id ?? null,
        checkout_url: session.payment_link_url,
        checkout_expires_at: session.expires_at ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', order.id);

    if (updateError) {
      // The checkout URL still works; log and continue so the customer isn't blocked.
      console.error('[create-checkout] Could not persist checkout session:', updateError);
    }

    return json({ checkout_url: session.payment_link_url, order_id: order.id });
  } catch (error) {
    console.error('[create-checkout] Unhandled error:', error);
    return json({ error: 'Unexpected server error' }, 500);
  }
});
