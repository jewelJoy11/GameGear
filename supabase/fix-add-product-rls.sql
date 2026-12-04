-- ============================================================================
-- Diagnose & Fix: Add Product INSERT permissions (public.products + storage.objects)
-- Run this entire file in the Supabase SQL Editor.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. DIAGNOSTIC: Confirm the is_admin() function exists (required by RLS policies)
-- ----------------------------------------------------------------------------
SELECT
  proname AS function_name,
  proargtypes::text AS arg_types,
  prosecdef AS security_definer
FROM pg_proc
WHERE proname = 'is_admin'
  AND pronamespace = 'public'::regnamespace;

-- ----------------------------------------------------------------------------
-- 2. ENSURE: public.is_admin() function exists (idempotent)
--    Needed so RLS policies referencing public.is_admin() do not fail at runtime.
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ----------------------------------------------------------------------------
-- 3. DIAGNOSTIC: Show all policies on public.products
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
WHERE polrelid = 'public.products'::regclass
ORDER BY polname;

-- ----------------------------------------------------------------------------
-- 4. FIX: Table-level privileges on public.products (authenticated can INSERT)
-- ----------------------------------------------------------------------------
grant usage on schema public to authenticated;
grant select on public.products to authenticated;
grant insert on public.products to authenticated;
grant update on public.products to authenticated;
grant delete on public.products to authenticated;

-- ----------------------------------------------------------------------------
-- 5. FIX: RLS INSERT policy on public.products (admins only, WITH CHECK)
-- ----------------------------------------------------------------------------
drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Keep public read access for the storefront/catalog.
drop policy if exists "Products are publicly readable" on public.products;
create policy "Products are publicly readable"
  on public.products for select
  to anon, authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- 6. ENSURE: product-images storage bucket exists (public)
--    Note: inserting into storage.buckets may require the Supabase Dashboard
--    on some projects; the SQL below is idempotent where supported.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 7. FIX: Storage.objects policies for product-images bucket
-- ----------------------------------------------------------------------------
-- Public read access to product images.
drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

-- Admins can insert/update/delete product images (WITH CHECK on INSERT).
drop policy if exists "Admins manage product images" on storage.objects;
create policy "Admins manage product images"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'product-images'
    and public.is_admin()
  )
  with check (
    bucket_id = 'product-images'
    and public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- 8. VERIFICATION: Confirm resulting policies (run as an authenticated admin)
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
WHERE polrelid = 'public.products'::regclass
ORDER BY polname;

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
WHERE polrelid = 'storage.objects'::regclass
ORDER BY polname;

-- ----------------------------------------------------------------------------
-- Done. After running:
--   1. Promote your admin: update public.profiles set role = 'admin' where email = 'your-admin@example.com';
--   2. Re-test the Add Product form in the Admin Dashboard.
-- ============================================================================
