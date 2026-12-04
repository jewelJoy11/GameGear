-- GameGear Full Database Migration
-- Run this entire file in the Supabase SQL Editor.
-- Migrates products, cart, orders from localStorage to Supabase PostgreSQL.
-- Adds Supabase Storage bucket for product images.
--
-- Required run order:
--   schema.sql -> step2-account-manager.sql -> migration.sql
--   -> fix-table-grants.sql -> migration_xendit.sql
--   -> migration_hardware_locker.sql -> fix-service-role-grants.sql
-- (fix-customer-orders-rls.sql is an optional, idempotent repair script and is
--  safe to run after migration_xendit.sql: it no longer recreates the
--  permissive "Customers manage own orders" FOR ALL policy.)
-- This file defines public.is_admin() below so it can also run on its own
-- (after schema.sql); step2-account-manager.sql replaces it with an identical
-- definition, so either order is safe.

-- ============================================
-- 1. Enable required extensions
-- ============================================
create extension if not exists "pgcrypto";

-- Helper used by the policies in this file. Requires public.profiles (schema.sql).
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

-- ============================================
-- 2. public.products table
-- ============================================
create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  brand text,
  price numeric not null,
  old_price numeric default 0,
  stock integer default 0,
  rating numeric default 5.0,
  reviews integer default 0,
  badge text,
  featured boolean default false,
  image text,
  description text,
  specs jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table public.products enable row level security;

-- Public read access for products (storefront + catalog)
drop policy if exists "Products are publicly readable" on public.products;
create policy "Products are publicly readable"
  on public.products for select
  to anon, authenticated
  using (true);

-- Admins can manage products
drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================
-- 3. public.cart_items table (replaces localStorage cart)
-- ============================================
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  quantity integer default 1 check (quantity > 0),
  created_at timestamptz default now(),
  unique (user_id, product_id)
);

alter table public.cart_items enable row level security;

-- Users can only manage their own cart items
drop policy if exists "Users manage own cart items" on public.cart_items;
create policy "Users manage own cart items"
  on public.cart_items for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================
-- 4. public.orders table
-- ============================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  total_amount numeric not null,
  status text default 'pending',
  shipping_address text,
  created_at timestamptz default now()
);

alter table public.orders enable row level security;

-- Customers read/create their own orders. Never grant UPDATE/DELETE here:
-- customers must not be able to change payment_status or total_amount.
-- (migration_xendit.sql adds the payment_status column and tightens INSERT.)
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
  with check (auth.uid() = user_id);

-- Admins read and update all orders
drop policy if exists "Admins manage all orders" on public.orders;
create policy "Admins manage all orders"
  on public.orders for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================
-- 5. public.order_items table
-- ============================================
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  quantity integer not null,
  price_at_purchase numeric not null
);

alter table public.order_items enable row level security;

-- Customers read their own order items
drop policy if exists "Customers read own order items" on public.order_items;
create policy "Customers read own order items"
  on public.order_items for select
  to authenticated
  using (exists (
    select 1 from public.orders
    where id = order_items.order_id and user_id = auth.uid()
  ));

-- Admins read all order items
drop policy if exists "Admins read all order items" on public.order_items;
create policy "Admins read all order items"
  on public.order_items for select
  to authenticated
  using (public.is_admin());

-- ============================================
-- 6. Supabase Storage bucket: product-images
-- ============================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Public read access to product images
drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

-- Admins can insert/update/delete product images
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

-- ============================================
-- 7. Seed products from BASE_PRODUCTS
-- ============================================
insert into public.products (id, name, category, brand, price, old_price, stock, rating, reviews, badge, featured, image, description, specs) values
  ('cpu-ryzen5-5600x', 'AMD Ryzen 5 5600X', 'cpu', 'AMD', 9850, 11200, 24, 4.8, 214, 'Best seller', true, './images/products/cpu-ryzen5-5600x.jpg', 'The six-core workhorse for high-refresh gaming. Efficient, cool, and still one of the smartest value picks for an AM4 build.', '{"Socket": "AM4", "Cores / Threads": "6 / 12", "Base / Boost Clock": "3.7 / 4.6 GHz", "Total Cache": "35 MB", "TDP": "65 W", "Memory Support": "DDR4-3200", "Cooler": "Wraith Stealth included"}'),
  ('cpu-ryzen7-7700x', 'AMD Ryzen 7 7700X', 'cpu', 'AMD', 18500, 20900, 12, 4.9, 96, 'New', true, './images/products/cpu-ryzen7-7700x.jpg', 'Eight Zen 4 cores on AM5. A balanced platform for gaming, streaming, and everyday creative work without excess heat.', '{"Socket": "AM5", "Cores / Threads": "8 / 16", "Base / Boost Clock": "4.5 / 5.4 GHz", "Total Cache": "40 MB", "TDP": "105 W", "Memory Support": "DDR5-5200", "Graphics": "Integrated Radeon"}'),
  ('cpu-ryzen9-7950x', 'AMD Ryzen 9 7950X', 'cpu', 'AMD', 32900, 0, 6, 4.9, 58, 'Flagship', false, './images/products/cpu-ryzen9-7950x.jpg', 'Sixteen cores of headroom for rendering, compiling, and heavy multitasking. The top of the AM5 stack for serious work.', '{"Socket": "AM5", "Cores / Threads": "16 / 32", "Base / Boost Clock": "4.5 / 5.7 GHz", "Total Cache": "80 MB", "TDP": "170 W", "Memory Support": "DDR5-5200", "Graphics": "Integrated Radeon"}'),
  ('gpu-colorful-rtx3070', 'Colorful GeForce RTX 3070 Ultra W OC', 'gpu', 'Colorful', 24900, 27900, 9, 4.7, 142, 'Deal', true, './images/products/gpu-colorful-rtx3070.jpg', 'Proven 1440p performance in a clean white shroud. Ample 8 GB of memory for modern titles and a quiet triple-fan cooler.', '{"Memory": "8 GB GDDR6", "Memory Bus": "256-bit", "Boost Clock": "1770 MHz", "Outputs": "3x DisplayPort 1.4a, 1x HDMI 2.1", "Cooling": "Triple fan, 2.5 slot", "Power": "240 W", "Recommended PSU": "650 W"}'),
  ('gpu-colorful-rtx4080', 'Colorful GeForce RTX 4080 Ultra W', 'gpu', 'Colorful', 58900, 0, 4, 4.9, 63, 'Premium', true, './images/products/gpu-colorful-rtx4080.jpg', 'High-refresh 4K gaming with headroom for ray tracing and creator workloads. A substantial cooler tuned for low noise.', '{"Memory": "16 GB GDDR6X", "Memory Bus": "256-bit", "Boost Clock": "2505 MHz", "Outputs": "3x DisplayPort 1.4a, 1x HDMI 2.1", "Cooling": "Triple fan, 3 slot", "Power": "320 W", "Recommended PSU": "750 W"}'),
  ('gpu-colorful-rtx5070', 'Colorful GeForce RTX 5070 Ultra W OC', 'gpu', 'Colorful', 42500, 44900, 7, 4.8, 37, 'New arrival', true, './images/products/gpu-colorful-rtx5070.jpg', 'The newest generation of 1440p performance. DLSS 4, 12 GB of GDDR7, and a crisp white design that disappears into the build.', '{"Memory": "12 GB GDDR7", "Memory Bus": "192-bit", "Boost Clock": "2580 MHz", "Outputs": "3x DisplayPort 2.1, 1x HDMI 2.1", "Cooling": "Triple fan, 2.5 slot", "Power": "250 W", "Recommended PSU": "650 W"}'),
  ('ram-corsair-vengeance-16gb', 'Corsair Vengeance LPX 16GB DDR4 3200', 'ram', 'Corsair', 2450, 2890, 42, 4.7, 310, 'Value pick', true, './images/products/Corsair Vengeance LPX 16GB DDR4 3200.png', 'A low-profile 2x8 GB kit with headroom for XMP tuning. Fits under large air coolers without compromise.', '{"Type": "DDR4", "Capacity": "16 GB (2 x 8 GB)", "Speed": "3200 MHz", "Latency": "CL16", "Voltage": "1.35 V", "Profile": "XMP 2.0", "Height": "34 mm"}'),
  ('ram-kingston-fury-32gb', 'Kingston Fury Beast 32GB DDR5 5600', 'ram', 'Kingston', 5890, 0, 18, 4.8, 87, '', false, './images/products/Kingston Fury Beast 32GB DDR5 5600.png', 'A 2x16 GB DDR5 kit for AM5 and modern Intel platforms. Clean heat spreaders and reliable EXPO / XMP profiles.', '{"Type": "DDR5", "Capacity": "32 GB (2 x 16 GB)", "Speed": "5600 MHz", "Latency": "CL36", "Voltage": "1.25 V", "Profile": "XMP 3.0 / EXPO", "Height": "34 mm"}'),
  ('storage-samsung-980pro-1tb', 'Samsung 980 PRO 1TB NVMe Gen4', 'storage', 'Samsung', 4990, 5790, 21, 4.9, 402, 'Top rated', true, './images/products/Samsung 980 PRO 1TB NVMe Gen4.png', 'Fast, consistent Gen4 storage for boot drives and game libraries. A proven controller with a five-year warranty.', '{"Interface": "PCIe 4.0 x4, NVMe 1.3c", "Capacity": "1 TB", "Sequential Read": "Up to 7000 MB/s", "Sequential Write": "Up to 5000 MB/s", "Form Factor": "M.2 2280", "Endurance": "600 TBW", "Warranty": "5 years"}'),
  ('storage-wd-black-sn850x-2tb', 'WD_BLACK SN850X 2TB NVMe Gen4', 'storage', 'Western Digital', 9750, 0, 10, 4.8, 166, '', false, './images/products/WD_BLACK SN850X 2TB NVMe Gen4.png', 'A large, fast game drive with excellent sustained writes. Ideal for libraries that keep growing.', '{"Interface": "PCIe 4.0 x4, NVMe 1.4", "Capacity": "2 TB", "Sequential Read": "Up to 7300 MB/s", "Sequential Write": "Up to 6600 MB/s", "Form Factor": "M.2 2280", "Endurance": "1200 TBW", "Warranty": "5 years"}'),
  ('mb-msi-b550-tomahawk', 'MSI MAG B550 Tomahawk', 'motherboard', 'MSI', 7450, 8290, 15, 4.7, 233, 'Solid pick', true, './images/products/MSI MAG B550 Tomahawk.png', 'A no-nonsense AM4 board with strong power delivery, 2.5G networking, and clean black styling.', '{"Socket": "AM4", "Chipset": "AMD B550", "Memory": "4x DDR4, up to 128 GB", "Expansion": "PCIe 4.0 x16, PCIe 3.0 x16", "Storage": "2x M.2, 6x SATA", "Networking": "2.5G LAN", "Form Factor": "ATX"}'),
  ('mb-asus-rog-strix-b650e', 'ASUS ROG Strix B650E-F Gaming WiFi', 'motherboard', 'ASUS', 14200, 0, 8, 4.8, 74, '', false, './images/products/ASUS ROG Strix B650E-F Gaming WiFi.png', 'An AM5 board with PCIe 5.0, WiFi 6E, and generous connectivity. A refined foundation for a modern build.', '{"Socket": "AM5", "Chipset": "AMD B650E", "Memory": "4x DDR5, up to 128 GB", "Expansion": "PCIe 5.0 x16", "Storage": "3x M.2, 4x SATA", "Networking": "WiFi 6E, 2.5G LAN", "Form Factor": "ATX"}'),
  ('psu-corsair-rm750e', 'Corsair RM750e 750W 80+ Gold', 'psu', 'Corsair', 5450, 5990, 19, 4.8, 198, 'Quiet', true, './images/products/Corsair RM750e 750W 80+ Gold.png', 'A fully modular 750 W unit with ATX 3.0 support and a quiet fan curve. Plenty of headroom for a modern GPU.', '{"Wattage": "750 W", "Efficiency": "80 PLUS Gold", "Modularity": "Fully modular", "Standard": "ATX 3.0, PCIe 5.0 ready", "Fan": "120 mm low-noise", "Cables": "Sleeved black", "Warranty": "10 years"}'),
  ('psu-seasonic-focus-gx850', 'Seasonic Focus GX-850 850W 80+ Gold', 'psu', 'Seasonic', 6890, 0, 11, 4.9, 121, '', false, './images/products/Seasonic Focus GX-850 850W 80+ Gold.png', 'Efficient, compact, and built for long service. An 850 W platform for high-end GPUs and future upgrades.', '{"Wattage": "850 W", "Efficiency": "80 PLUS Gold", "Modularity": "Fully modular", "Standard": "ATX 3.0", "Fan": "140 mm fluid dynamic bearing", "Protection": "OVP / OPP / OCP / OTP", "Warranty": "10 years"}'),
  ('peripheral-apex-pro-mini-gen3', 'SteelSeries Apex Pro Mini Gen 3', 'peripherals', 'SteelSeries', 8990, 9990, 14, 4.8, 52, 'New', true, './images/products/Apex Pro Mini Gen 3.png', 'A 60% mechanical keyboard with OmniPoint 3.0 adjustable switches, rapid trigger, and a compact aluminium frame built for esports.', '{"Form Factor": "60% compact", "Switches": "OmniPoint 3.0 HyperMagnetic", "Actuation": "0.1 - 4.0 mm adjustable", "Connectivity": "USB-C wired", "Keycaps": "PBT double-shot", "Lighting": "Per-key RGB", "Warranty": "2 years"}'),
  ('peripheral-rival-3-gen2-wireless', 'SteelSeries Rival 3 Gen 2 Wireless', 'peripherals', 'SteelSeries', 3290, 3690, 26, 4.6, 88, 'Deal', true, './images/products/Rival 3 Gen 2 - Wireless.png', 'A lightweight wireless gaming mouse with an 18,000 CPI sensor, 60-hour battery life, and low-latency Quantum 2.0 Wireless.', '{"Sensor": "TrueMove Core 18,000 CPI", "Connectivity": "2.4 GHz + Bluetooth", "Battery": "Up to 60 hours", "Buttons": "6 programmable", "Weight": "79 g", "Polling Rate": "1000 Hz", "Warranty": "2 years"}'),
  ('peripheral-arctis-nova-pro', 'SteelSeries Arctis Nova Pro', 'peripherals', 'SteelSeries', 18990, 0, 7, 4.9, 41, 'Premium', true, './images/products/Arctis Nova Pro.png', 'Flagship wireless headset with active noise cancellation, dual swappable batteries, and high-fidelity 40 mm drivers.', '{"Drivers": "40 mm neodymium", "Audio": "Hi-Res certified", "ANC": "4-mic hybrid ANC", "Battery": "Dual swappable, infinite uptime", "Connectivity": "2.4 GHz + Bluetooth", "Microphone": "ClearCast Gen 2", "Warranty": "2 years"}'),
  ('peripheral-logitech-m850l', 'Logitech Signature Comfort Plus M850 L', 'peripherals', 'Logitech', 2290, 2590, 33, 4.5, 120, 'Value pick', false, './images/products/Signature Comfort Plus m850 L.png', 'A comfortable full-size wireless mouse with silent clicks, SmartWheel scrolling, and Logi Bolt reliability for all-day work.', '{"Sensor": "400 - 4000 DPI", "Connectivity": "Logi Bolt USB + Bluetooth", "Battery": "Up to 24 months", "Buttons": "6 silent-click", "Compatibility": "Windows / macOS", "Size": "Full size", "Warranty": "2 years"}'),
  ('peripheral-mx-brio', 'Logitech MX Brio', 'peripherals', 'Logitech', 9490, 0, 9, 4.7, 36, '', true, './images/products/MX Brio.png', 'A 4K Ultra HD webcam with a large Sony sensor, AI-enhanced image tuning, and dual noise-reducing mics for crisp calls.', '{"Resolution": "4K Ultra HD at 30 fps", "Sensor": "8.5 MP Sony STARVIS", "Field of View": "65 / 78 / 90 degrees", "Microphones": "Dual noise-reducing", "Connectivity": "USB-C", "Mount": "Magnetic / tripod ready", "Warranty": "1 year"}'),
  ('peripheral-g-pro-x-2', 'Logitech G PRO X 2', 'peripherals', 'Logitech', 14990, 16990, 12, 4.8, 64, 'Top rated', true, './images/products/PRO X 2.png', 'A pro-grade wireless headset with graphene drivers, 50-hour battery, and broadcast-quality Blue VO!CE microphone tuning.', '{"Drivers": "50 mm graphene", "Connectivity": "Lightspeed + Bluetooth + 3.5 mm", "Battery": "Up to 50 hours", "Microphone": "Detachable Blue VO!CE", "Weight": "345 g", "Ear Pads": "Memory foam leatherette", "Warranty": "2 years"}'),
  ('peripheral-stratus-plus', 'SteelSeries Stratus+', 'peripherals', 'SteelSeries', 3490, 3990, 20, 4.4, 47, 'Deal', false, './images/products/Stratus+.png', 'A wireless controller for PC and mobile with a slim profile, precision thumbsticks, and a built-in phone clip.', '{"Connectivity": "2.4 GHz + Bluetooth", "Battery": "Up to 30 hours", "Compatibility": "PC / Android / Chromebook", "Triggers": "Hall-effect triggers", "Mount": "Detachable phone clip", "Weight": "245 g", "Warranty": "1 year"}')
on conflict (id) do nothing;

-- ============================================
-- 8. Grant schema usage
-- ============================================
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;

-- ============================================
-- Done. After running:
-- 1. Create the storage bucket in Supabase Dashboard if the SQL above didn't create it (Storage UI -> New Bucket -> product-images -> Public)
-- 2. Promote your admin: update public.profiles set role = 'admin' where email = 'kelly_admin@gmail.com';
-- ============================================
