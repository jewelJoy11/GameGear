-- GameGear Step 1: profiles table, auto-profile trigger, and RLS policies.
-- Run this whole file in the Supabase SQL Editor.

-- 1. Profiles table linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 2. Automatically create a profile for every new auth user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    new.email,
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. Backfill profiles for accounts created before the trigger existed
insert into public.profiles (id, full_name, email, role)
select
  u.id,
  coalesce(
    nullif(u.raw_user_meta_data ->> 'full_name', ''),
    split_part(coalesce(u.email, ''), '@', 1)
  ),
  u.email,
  'customer'
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null;

-- 4. RLS: signed-in users can read only their own profile (and therefore their own role)
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- 5. Table privileges (required on newer Supabase projects)
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;

-- Roles are intentionally read-only for clients. Promote admins from the SQL Editor:
-- update public.profiles set role = 'admin' where email = 'admin@yourstore.com';
