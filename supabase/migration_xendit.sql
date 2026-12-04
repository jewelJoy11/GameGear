-- ============================================================================
-- Xendit payments: order columns, RLS tightening, idempotent mark_order_paid RPC
-- Run this whole file in the Supabase SQL Editor (or via the CLI).
--
-- Security notes:
--   * Customers may only SELECT and INSERT their own orders. They can no longer
--     UPDATE payment_status/status from the browser.
--   * Marking an order paid and decrementing stock happens only through the
--     SECURITY DEFINER function below, which is executable by service_role only
--     (Edge Functions), never by anon/authenticated clients.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0. Gateway-agnostic column names
--    If an earlier gateway migration added payrex_* columns, rename them.
-- ----------------------------------------------------------------------------
do $$
declare
  has_session boolean;
  has_payment boolean;
begin
  select exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders'
      and column_name = 'gateway_session_id'
  ) into has_session;

  select exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders'
      and column_name = 'gateway_payment_id'
  ) into has_payment;

  if not has_session and exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders'
      and column_name in ('payrex_checkout_id', 'payrex_session_id')
  ) then
    if exists (select 1 from information_schema.columns
               where table_schema = 'public' and table_name = 'orders'
                 and column_name = 'payrex_checkout_id') then
      alter table public.orders rename column payrex_checkout_id to gateway_session_id;
    else
      alter table public.orders rename column payrex_session_id to gateway_session_id;
    end if;
    has_session := true;
  end if;

  if not has_payment and exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders'
      and column_name in ('payment_intent_id', 'payrex_payment_intent_id', 'payrex_payment_id')
  ) then
    if exists (select 1 from information_schema.columns
               where table_schema = 'public' and table_name = 'orders'
                 and column_name = 'payment_intent_id') then
      alter table public.orders rename column payment_intent_id to gateway_payment_id;
    elsif exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'orders'
                    and column_name = 'payrex_payment_intent_id') then
      alter table public.orders rename column payrex_payment_intent_id to gateway_payment_id;
    else
      alter table public.orders rename column payrex_payment_id to gateway_payment_id;
    end if;
    has_payment := true;
  end if;
end $$;

drop index if exists public.orders_payrex_checkout_id_idx;
drop index if exists public.orders_payment_intent_id_idx;

-- ----------------------------------------------------------------------------
-- 1. Order columns for online payments
-- ----------------------------------------------------------------------------
alter table public.orders
  add column if not exists payment_method      text        not null default 'cod',
  add column if not exists payment_status      text        not null default 'unpaid',
  add column if not exists gateway_session_id  text,
  add column if not exists gateway_payment_id  text,
  add column if not exists checkout_url         text,
  add column if not exists checkout_expires_at timestamptz,
  add column if not exists paid_at             timestamptz,
  add column if not exists updated_at          timestamptz not null default now();

create index if not exists orders_gateway_session_id_idx
  on public.orders (gateway_session_id);

create index if not exists orders_gateway_payment_id_idx
  on public.orders (gateway_payment_id);

create index if not exists orders_payment_status_idx
  on public.orders (payment_status);

-- Normalise any legacy method value from the PayRex draft.
update public.orders set payment_method = 'online' where payment_method = 'payrex';

-- ----------------------------------------------------------------------------
-- 2. RLS tightening on public.orders
--    Drop the FOR ALL customer policy (it allowed self-marking as paid).
--    Keep the admin policy intact; re-assert the narrow SELECT/INSERT policies.
-- ----------------------------------------------------------------------------
drop policy if exists "Customers manage own orders" on public.orders;

drop policy if exists "Users can view their own orders" on public.orders;
create policy "Users can view their own orders"
  on public.orders for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own orders" on public.orders;
create policy "Users can insert their own orders"
  on public.orders for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and payment_status = 'unpaid'
  );

-- Admin management policy is intentionally left as-is (created in migration.sql
-- / fix-customer-orders-rls.sql). Do not recreate it here.

-- ----------------------------------------------------------------------------
-- 3. Idempotent mark_order_paid RPC
--    Locks the order row, exits if already paid (Xendit retries webhooks), then
--    decrements stock exactly once.
-- ----------------------------------------------------------------------------
create or replace function public.mark_order_paid(
  p_order_id uuid,
  p_payment_id text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_item  record;
begin
  select *
    into v_order
    from public.orders
   where id = p_order_id
     for update;

  if not found then
    raise exception 'Order % not found', p_order_id;
  end if;

  -- Idempotency: Xendit may retry the same event, and polling can race with it.
  if v_order.payment_status = 'paid' then
    return;
  end if;

  update public.orders
     set payment_status = 'paid',
         status = case
                    when status in ('pending', 'cancelled') then 'processing'
                    else status
                  end,
         gateway_payment_id = coalesce(p_payment_id, gateway_payment_id),
         paid_at = coalesce(paid_at, now()),
         updated_at = now()
   where id = p_order_id;

  -- Decrement stock once, atomically. Use greatest(0, ...) so an oversold item
  -- can never make stock negative (payment already succeeded at this point).
  for v_item in
    select product_id, quantity
      from public.order_items
     where order_id = p_order_id
  loop
    update public.products
       set stock = greatest(0, coalesce(stock, 0) - greatest(0, coalesce(v_item.quantity, 0)))
     where id = v_item.product_id;
  end loop;
end;
$$;

-- Only the service role (Edge Functions) may call this. Clients must not be able
-- to mark their own orders paid.
revoke all on function public.mark_order_paid(uuid, text) from public;
revoke all on function public.mark_order_paid(uuid, text) from anon;
revoke all on function public.mark_order_paid(uuid, text) from authenticated;
grant execute on function public.mark_order_paid(uuid, text) to service_role;

-- ----------------------------------------------------------------------------
-- 4. Verification
-- ----------------------------------------------------------------------------
select
  column_name,
  data_type,
  column_default,
  is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name = 'orders'
  and column_name in (
    'payment_method', 'payment_status', 'gateway_session_id',
    'gateway_payment_id', 'checkout_url', 'checkout_expires_at',
    'paid_at', 'updated_at'
  )
order by column_name;

select
  polname as policy_name,
  case polcmd
    when 'r' then 'SELECT'
    when 'a' then 'INSERT'
    when 'w' then 'UPDATE'
    when 'd' then 'DELETE'
    when '*' then 'ALL'
    else polcmd::text
  end as command
from pg_policy
where polrelid = 'public.orders'::regclass
order by polname;
