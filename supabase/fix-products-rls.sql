-- ============================================
-- Diagnose & Fix: public.products UPDATE RLS Policy
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. DIAGNOSTIC: Show all policies on public.products
SELECT
  polname AS policy_name,
  polcmd AS command,  -- r=SELECT, a=INSERT, w=UPDATE, d=DELETE, * = ALL
  polqual::text AS using_clause,
  polwithcheck::text AS with_check_clause
FROM pg_policy
WHERE polrelid = 'public.products'::regclass
ORDER BY polname;

-- 2. DIAGNOSTIC: Confirm the is_admin() function exists
SELECT proname, proargtypes::text
FROM pg_proc
WHERE proname = 'is_admin';

-- 3. DIAGNOSTIC: Check current admin profiles
SELECT id, email, full_name, role
FROM public.profiles
WHERE role = 'admin'
ORDER BY created_at;

-- 4. FIX: Drop and recreate the UPDATE policy with explicit USING + WITH CHECK
--    This ensures RLS does not silently block admin UPDATEs on public.products.
DROP POLICY IF EXISTS "Admins can manage products" ON public.products;

CREATE POLICY "Admins can manage products"
  ON public.products
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5. FIX: Ensure public SELECT still works for storefront
DROP POLICY IF EXISTS "Products are publicly readable" ON public.products;

CREATE POLICY "Products are publicly readable"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (true);

-- 6. VERIFICATION: Test that an admin can update a product (replace with real product id)
--    Run this as an authenticated admin user:
-- UPDATE public.products SET stock = stock WHERE id = 'some-real-product-id' RETURNING *;

-- ============================================
-- Done. After running, product updates from the admin dashboard
-- should no longer be silently blocked by RLS.
-- ============================================
