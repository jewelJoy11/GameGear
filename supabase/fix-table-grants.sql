-- ============================================
-- Fix: Table-level Grants for public.cart_items, orders, order_items, products
-- Run this in Supabase SQL Editor AFTER migration.sql
-- ============================================

-- Schema access
grant usage on schema public to anon, authenticated;

-- public.products: public read + authenticated admin write
grant select on public.products to anon, authenticated;
grant insert on public.products to authenticated;
grant update on public.products to authenticated;
grant delete on public.products to authenticated;

-- public.cart_items: authenticated users manage their own rows
grant select on public.cart_items to authenticated;
grant insert on public.cart_items to authenticated;
grant update on public.cart_items to authenticated;
grant delete on public.cart_items to authenticated;

-- public.orders: customers read/create own; admins read/update all
grant select on public.orders to authenticated;
grant insert on public.orders to authenticated;
grant update on public.orders to authenticated;

-- public.order_items: customers read own; admins read all
grant select on public.order_items to authenticated;
grant insert on public.order_items to authenticated;

-- public.profiles: read for authenticated (dashboard account manager)
grant select on public.profiles to authenticated;

-- is_admin() function
grant execute on function public.is_admin() to authenticated;

-- ============================================
-- Done. Re-test add-to-cart and cart page rendering.
-- ============================================
