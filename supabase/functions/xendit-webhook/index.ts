// ============================================================================
// xendit-webhook
// Deploy with --no-verify-jwt (Xendit cannot send a Supabase user JWT).
//
// Security:
//   * Verifies the `x-callback-token` header against XENDIT_CALLBACK_TOKEN using
//     a constant-time comparison before doing anything.
//   * All writes use the service-role client and the idempotent mark_order_paid RPC.
//
// Handled events:
//   * payment_session.completed  -> mark order paid
//   * payment.capture / payment.succeeded -> mark order paid (Payments API webhook)
//   * payment_session.expired    -> mark unpaid order expired
//
// Secret required:
//   XENDIT_CALLBACK_TOKEN  (Dashboard > Settings > Developers > Webhooks)
// ============================================================================

import { createClient } from 'npm:@supabase/supabase-js@2';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// Constant-time string comparison.
function safeEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const maxLength = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLength; i += 1) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

async function resolveOrderId(admin: any, data: any): Promise<string | null> {
  const referenceId = String(data?.reference_id ?? '').trim();
  if (referenceId && isUuid(referenceId)) {
    const { data: order } = await admin
      .from('orders')
      .select('id')
      .eq('id', referenceId)
      .maybeSingle();
    if (order?.id) return String(order.id);
  }

  const sessionId = String(data?.payment_session_id ?? '').trim();
  if (sessionId) {
    const { data: order } = await admin
      .from('orders')
      .select('id')
      .eq('gateway_session_id', sessionId)
      .maybeSingle();
    if (order?.id) return String(order.id);
  }

  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const callbackToken = Deno.env.get('XENDIT_CALLBACK_TOKEN') ?? '';
    if (!callbackToken) {
      console.error('[xendit-webhook] XENDIT_CALLBACK_TOKEN is not configured');
      return new Response('Webhook token is not configured', { status: 500 });
    }

    const receivedToken = req.headers.get('x-callback-token') ?? '';
    if (!receivedToken || !safeEqual(callbackToken, receivedToken)) {
      console.warn('[xendit-webhook] Invalid x-callback-token');
      return new Response('Invalid callback token', { status: 401 });
    }

    const rawBody = await req.text();
    let event: any = null;
    try {
      event = rawBody ? JSON.parse(rawBody) : null;
    } catch (_error) {
      event = null;
    }

    if (!event || typeof event !== 'object') {
      return new Response('Invalid JSON payload', { status: 400 });
    }

    const type = String(event.event ?? '');
    const data = event.data ?? {};

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    // New Supabase projects may expose only the secret key.
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
      || Deno.env.get('SUPABASE_SECRET_KEY')
      || '';
    if (!supabaseUrl || !serviceRoleKey) {
      console.error('[xendit-webhook] Supabase environment is not configured');
      return new Response('Server configuration error', { status: 500 });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (
      type === 'payment_session.completed'
      || type === 'payment.capture'
      || type === 'payment.succeeded'
    ) {
      const orderId = await resolveOrderId(admin, data);
      if (!orderId) {
        console.warn('[xendit-webhook] Could not map event to an order:', type, data?.reference_id);
        return json({ ok: true, ignored: 'order_not_found' });
      }

      const paymentId = data?.payment_id ? String(data.payment_id) : null;
      const { error } = await admin.rpc('mark_order_paid', {
        p_order_id: orderId,
        p_payment_id: paymentId,
      });

      if (error) {
        console.error('[xendit-webhook] mark_order_paid failed:', error);
        // Returning 5xx makes Xendit retry later.
        return json({ error: 'Could not mark order paid' }, 500);
      }

      return json({ ok: true, order_id: orderId, payment_status: 'paid' });
    }

    if (type === 'payment_session.expired') {
      const orderId = await resolveOrderId(admin, data);
      if (!orderId) {
        return json({ ok: true, ignored: 'order_not_found' });
      }

      const { error } = await admin
        .from('orders')
        .update({ payment_status: 'expired', updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .eq('payment_status', 'unpaid');

      if (error) {
        console.error('[xendit-webhook] Could not mark order expired:', error);
        return json({ error: 'Could not update order' }, 500);
      }

      return json({ ok: true, order_id: orderId, payment_status: 'expired' });
    }

    // Unhandled event types are acknowledged so Xendit stops retrying them.
    return json({ ok: true, ignored: type || 'unknown_event' });
  } catch (error) {
    console.error('[xendit-webhook] Unhandled error:', error);
    return new Response('Webhook handler error', { status: 500 });
  }
});
