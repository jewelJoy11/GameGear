-- GameGear Step 2: account manager (admin-only role management).
-- Run this whole file in the Supabase SQL Editor after schema.sql.

-- 1. Allow a third role: employee (staff dashboard access, no account manager)
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('customer', 'employee', 'admin'));

create index if not exists profiles_role_idx on public.profiles (role);

-- 2. Admin check that can be used in RLS policies without recursion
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

-- 3. Admins can read every profile; regular users keep their own-profile policy
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin());

-- 4. Role changes go through this guarded RPC (clients cannot update role directly)
create or replace function public.set_user_role(target_id uuid, new_role text)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  updated public.profiles;
begin
  if not public.is_admin() then
    raise exception 'Only admins can change account roles.'
      using errcode = '42501';
  end if;

  if target_id = auth.uid() then
    raise exception 'You cannot change your own role.';
  end if;

  if new_role not in ('customer', 'employee', 'admin') then
    raise exception 'Invalid role: %', new_role;
  end if;

  update public.profiles
  set role = new_role
  where id = target_id
  returning * into updated;

  if updated.id is null then
    raise exception 'Account not found.';
  end if;

  return updated;
end;
$$;

revoke all on function public.set_user_role(uuid, text) from public;
grant execute on function public.set_user_role(uuid, text) to authenticated;

-- 5. Promote your own account so the dashboard unlocks. Replace the email first.
-- update public.profiles set role = 'admin' where email = 'you@example.com';

-- 6. Optional: inspect current accounts.
-- select id, email, full_name, role, created_at from public.profiles order by created_at;
