-- GameGear / PCHub: Hardware Locker (saved user devices) + RLS
-- Run this whole file in the Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.user_hardware_locker (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  device_name text not null,
  category text not null default 'Other',
  specs_or_tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists user_hardware_locker_user_id_idx
  on public.user_hardware_locker (user_id, created_at desc);

alter table public.user_hardware_locker enable row level security;

-- Users can read only their own saved hardware.
drop policy if exists "Users can view their own hardware" on public.user_hardware_locker;
create policy "Users can view their own hardware"
  on public.user_hardware_locker
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Users can add hardware only for themselves.
drop policy if exists "Users can add their own hardware" on public.user_hardware_locker;
create policy "Users can add their own hardware"
  on public.user_hardware_locker
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- Users can remove only their own hardware.
drop policy if exists "Users can delete their own hardware" on public.user_hardware_locker;
create policy "Users can delete their own hardware"
  on public.user_hardware_locker
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Table privileges (required on newer Supabase projects).
grant usage on schema public to authenticated;
grant select, insert, delete on public.user_hardware_locker to authenticated;
