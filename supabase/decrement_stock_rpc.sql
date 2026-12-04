-- ============================================================================
-- Fix: Atomic stock decrement RPC for checkout (SECURITY DEFINER)
-- Run this in Supabase SQL Editor.
--
-- Problem: public.products UPDATE is RLS-restricted to admins only.
-- Customers placing orders cannot decrement stock directly, causing
-- false "stock changed" errors on every checkout.
--
-- Solution: A SECURITY DEFINER RPC function that runs with the
-- function owner's privileges, allowing any authenticated user to
-- atomically decrement product stock without needing global UPDATE access.
-- ============================================================================

-- 1. Create (or replace) the atomic stock decrement function.
--    Keep the SAME signature and return type as decrement_product_stock_rpc.sql
--    (returns boolean). A different return type (e.g. json) cannot be applied
--    with CREATE OR REPLACE, so drop the old signature first.
drop function if exists public.decrement_product_stock(text, integer);

create or replace function public.decrement_product_stock(p_product_id text, p_qty integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    current_stock integer;
begin
    if p_qty is null or p_qty <= 0 then
        raise exception 'Quantity must be positive';
    end if;

    -- Lock the product row to prevent race conditions between concurrent checkouts
    select stock into current_stock
    from public.products
    where id = p_product_id
    for update;

    if current_stock is null then
        raise exception 'Product not found';
    end if;

    if current_stock < p_qty then
        raise exception 'Insufficient stock: only % left', current_stock;
    end if;

    update public.products
    set stock = stock - p_qty
    where id = p_product_id;

    return true;
end;
$$;

-- 2. Grant execute to authenticated users only (customers placing orders).
--    Revoke the implicit PUBLIC grant so anonymous visitors cannot call it.
revoke all on function public.decrement_product_stock(text, integer) from public;
grant execute on function public.decrement_product_stock(text, integer) to authenticated, service_role;

-- 3. Verification: confirm the function exists and is executable
select proname, prosecdef as is_security_definer
from pg_proc
where proname = 'decrement_product_stock';

-- ============================================================================
-- Done. After running, update script.js to call this RPC instead of
-- directly updating public.products.stock during checkout.
-- ============================================================================
