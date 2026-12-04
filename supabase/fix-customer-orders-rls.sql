-- ============================================================================
-- Diagnose & Fix: Role-agnostic order/cart RLS policies for public.orders and public.order_items
-- Run this entire file in the Supabase SQL Editor.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. DIAGNOSTIC: Show all policies on public.orders
-- ----------------------------------------------------------------------------
SELECT
  polname AS policy_name,
  CASE polcmd
    WHEN 'r' THEN 'SELECT'
    WHEN 'a' THEN 'INSERT'
    WHEN 'w' THEN 'UPDATE'
    WHEN 'd' THEN 'DELETE'
    WHEN '*' THEN 'ALL'
    ELSE polcmd::text
  END AS command,
  polqual::text AS using_clause,
  polwithcheck::text AS with_check_clause
FROM pg_policy
WHERE polrelid = 'public.orders'::regclass
ORDER BY polname;

-- ----------------------------------------------------------------------------
-- 2. DIAGNOSTIC: Show all policies on public.order_items
-- ----------------------------------------------------------------------------
SELECT
  polname AS policy_name,
  CASE polcmd
    WHEN 'r' THEN 'SELECT'
    WHEN 'a' THEN 'INSERT'
    WHEN 'w' THEN 'UPDATE'
    WHEN 'd' THEN 'DELETE'
    WHEN '*' THEN 'ALL'
    ELSE polcmd::text
  END AS command,
  polqual::text AS using_clause,
  polwithcheck::text AS with_check_clause
FROM pg_policy
WHERE polrelid = 'public.order_items'::regclass
ORDER BY polname;

-- ----------------------------------------------------------------------------
-- 3. DIAGNOSTIC: Show all policies on public.cart_items
-- ----------------------------------------------------------------------------
SELECT
  polname AS policy_name,
  CASE polcmd
    WHEN 'r' THEN 'SELECT'
    WHEN 'a' THEN 'INSERT'
    WHEN 'w' THEN 'UPDATE'
    WHEN 'd' THEN 'DELETE'
    WHEN '*' THEN 'ALL'
    ELSE polcmd::text
  END AS command,
  polqual::text AS using_clause,
  polwithcheck::text AS with_check_clause
FROM pg_policy
WHERE polrelid = 'public.cart_items'::regclass
ORDER BY polname;

-- ----------------------------------------------------------------------------
-- 4. FIX: Table-level grants for orders, order_items, cart_items
-- ----------------------------------------------------------------------------
grant usage on schema public to authenticated;

-- public.orders: public read not needed; authenticated users manage own orders
grant select on public.orders to authenticated;
grant insert on public.orders to authenticated;
grant update on public.orders to authenticated;
grant delete on public.orders to authenticated;

-- public.order_items: authenticated users manage items on their own orders
grant select on public.order_items to authenticated;
grant insert on public.order_items to authenticated;
grant update on public.order_items to authenticated;
grant delete on public.order_items to authenticated;

-- public.cart_items: authenticated users manage their own cart
grant select on public.cart_items to authenticated;
grant insert on public.cart_items to authenticated;
grant update on public.cart_items to authenticated;
grant delete on public.cart_items to authenticated;

-- ----------------------------------------------------------------------------
-- 5. FIX: RLS policies on public.orders
--    - Customers/employees/admins can SELECT their own orders (auth.uid() = user_id)
--    - Customers/employees/admins can INSERT their own unpaid orders
--    - Admins can SELECT/UPDATE all orders
-- ----------------------------------------------------------------------------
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

-- IMPORTANT: never recreate the old "Customers manage own orders" FOR ALL
-- policy. It let customers UPDATE their own orders (including payment_status
-- and total_amount), allowing them to self-mark an order as paid. Customers
-- only need SELECT + INSERT; admins handle updates through the policy below.
drop policy if exists "Customers manage own orders" on public.orders;

drop policy if exists "Admins manage all orders" on public.orders;
create policy "Admins manage all orders"
  on public.orders for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. FIX: RLS policies on public.order_items
--    - Users can SELECT items belonging to their own orders
--    - Users can INSERT items for their own orders (via order_id -> orders.user_id)
--    - Admins can SELECT all order items
-- ----------------------------------------------------------------------------
drop policy if exists "Users can view their own order items" on public.order_items;
create policy "Users can view their own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert their own order items" on public.order_items;
create policy "Users can insert their own order items"
  on public.order_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = auth.uid()
    )
  );

drop policy if exists "Customers read own order items" on public.order_items;
create policy "Customers read own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders
      where id = order_items.order_id and user_id = auth.uid()
    )
  );

drop policy if exists "Admins read all order items" on public.order_items;
create policy "Admins read all order items"
  on public.order_items for select
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. FIX: RLS policies on public.cart_items (role-agnostic)
--    - Any authenticated user can manage their own cart items
-- ----------------------------------------------------------------------------
drop policy if exists "Users manage own cart items" on public.cart_items;
create policy "Users manage own cart items"
  on public.cart_items for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 8. VERIFICATION: Confirm resulting policies
-- ----------------------------------------------------------------------------
SELECT
  polname AS policy_name,
  CASE polcmd
    WHEN 'r' THEN 'SELECT'
    WHEN 'a' THEN 'INSERT'
    WHEN 'w' THEN 'UPDATE'
    WHEN 'd' THEN 'DELETE'
    WHEN '*' THEN 'ALL'
    ELSE polcmd::text
  END AS command,
  polwithcheck::text AS with_check_clause
FROM pg_policy
WHERE polrelid IN ('public.orders'::regclass, 'public.order_items'::regclass, 'public.cart_items'::regclass)
ORDER BY polrelid::text, polname;

-- ============================================================================
-- Done. After running:
--   1. Promote your admin: update public.profiles set role = 'admin' where email = 'your-admin@example.com';
--   2. Re-test checkout and "My Orders" on the storefront as customer, employee, and admin.
-- ============================================================================
