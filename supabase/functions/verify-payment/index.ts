// ============================================================================
// verify-payment
// JWT-verified Edge Function used by the checkout return page.
//
// - Confirms the order belongs to the signed-in user.
// - Returns the current payment state immediately if already settled.
// - Otherwise retrieves the Xendit Payment Session and, if Xendit reports it
//   COMPLETED, calls mark_order_paid() as a safe idempotent fallback (covers
//   delayed/missed webhooks).
//
// Secrets required:
//   XENDIT_SECRET_KEY
// ============================================================================

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const XENDIT_API_BASE = 'https://api.xendit.co';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function basicAuth(secretKey: string): string {
  return 'Basic ' + btoa(secretKey + ':');
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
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
    const xenditSecretKey = Deno.env.get('XENDIT_SECRET_KEY') ?? '';

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return json({ error: 'Supabase environment is not configured' }, 500);
    }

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

    const payload = await req.json().catch(() => null) as any;
    const orderId = String(payload?.order_id ?? '').trim();
    if (!orderId || !isUuid(orderId)) {
      return json({ error: 'A valid order_id is required' }, 400);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: order, error: orderError } = await admin
      .from('orders')
      .select('id, user_id, status, payment_status, total_amount, gateway_session_id, gateway_payment_id')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (orderError) {
      console.error('[verify-payment] Order lookup failed:', orderError);
      return json({ error: 'Could not load order' }, 500);
    }
    if (!order) {
      return json({ error: 'Order not found' }, 404);
    }

    if (order.payment_status === 'paid') {
      return json({
        payment_status: 'paid',
        status: order.status,
        total_amount: order.total_amount,
      });
    }

    if (!xenditSecretKey || !order.gateway_session_id) {
      return json({
        payment_status: order.payment_status,
        status: order.status,
        total_amount: order.total_amount,
      });
    }

    // ---- Ask Xendit for the authoritative session state ------------------
    const sessionResponse = await fetch(
      `${XENDIT_API_BASE}/sessions/${encodeURIComponent(order.gateway_session_id)}`,
      {
        method: 'GET',
        headers: {
          Authorization: basicAuth(xenditSecretKey),
          Accept: 'application/json',
        },
      },
    );

    if (!sessionResponse.ok) {
      console.warn('[verify-payment] Xendit retrieve failed:', sessionResponse.status);
      return json({
        payment_status: order.payment_status,
        status: order.status,
        total_amount: order.total_amount,
      });
    }

    const session = await sessionResponse.json() as any;
    const sessionStatus = String(session?.status ?? '').toUpperCase();

    if (sessionStatus === 'COMPLETED') {
      const paymentId = session?.payment_id ? String(session.payment_id) : order.gateway_payment_id;
      const { error: rpcError } = await admin.rpc('mark_order_paid', {
        p_order_id: order.id,
        p_payment_id: paymentId ?? null,
      });
      if (rpcError) {
        console.error('[verify-payment] mark_order_paid failed:', rpcError);
        return json({ error: 'Could not confirm payment' }, 500);
      }

      return json({
        payment_status: 'paid',
        status: 'processing',
        total_amount: order.total_amount,
      });
    }

    if (sessionStatus === 'EXPIRED' && order.payment_status === 'unpaid') {
      await admin
        .from('orders')
        .update({ payment_status: 'expired', updated_at: new Date().toISOString() })
        .eq('id', order.id)
        .eq('payment_status', 'unpaid');
    }

    return json({
      payment_status: sessionStatus === 'EXPIRED' ? 'expired' : order.payment_status,
      status: order.status,
      total_amount: order.total_amount,
    });
  } catch (error) {
    console.error('[verify-payment] Unhandled error:', error);
    return json({ error: 'Unexpected server error' }, 500);
  }
});
