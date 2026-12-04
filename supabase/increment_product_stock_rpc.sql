-- ============================================================================
-- Fix: Atomic stock INCREMENT RPC for order cancellation (SECURITY DEFINER)
-- Run this in Supabase SQL Editor.
--
-- When an order is cancelled, the stock that was decremented must be restored.
-- Customers/employees cannot UPDATE public.products directly (RLS restriction).
-- This SECURITY DEFINER function allows any authenticated user to atomically
-- increment product stock when an order is cancelled.
-- ============================================================================

-- 1. Create (or replace) the atomic stock increment function
create or replace function public.increment_product_stock(p_product_id text, p_qty int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
    v_current_stock int;
    v_new_stock int;
begin
    -- Only staff/admins may restore stock (service_role has no auth.uid()).
    if auth.uid() is not null and not exists (
        select 1 from public.profiles
        where id = auth.uid()
          and role in ('admin', 'employee')
    ) then
        raise exception 'Not authorized';
    end if;

    if p_qty is null or p_qty <= 0 then
        raise exception 'Quantity must be positive';
    end if;

    -- Lock the product row to prevent race conditions
    select stock into v_current_stock
    from public.products
    where id = p_product_id
    for update;

    if v_current_stock is null then
        raise exception 'Product not found';
    end if;

    v_new_stock := v_current_stock + p_qty;

    update public.products
    set stock = v_new_stock
    where id = p_product_id;

    return true;
end;
$$;

-- 2. Grant execute to authenticated users only (admins/employees managing orders).
--    Revoke the implicit PUBLIC grant so anonymous visitors cannot call it.
revoke all on function public.increment_product_stock(text, integer) from public;
grant execute on function public.increment_product_stock(text, integer) to authenticated, service_role;

-- 3. Verification
select proname, prosecdef as is_security_definer
from pg_proc
where proname = 'increment_product_stock';

-- ============================================================================
-- Done. After running, update script.js to call this RPC when an order
-- status is changed to 'cancelled'.
-- ============================================================================