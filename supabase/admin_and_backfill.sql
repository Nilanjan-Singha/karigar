-- Karigar — Assign all 55 seeded products to Karigar Heritage Studio & backfill QR Origin Passports
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/koekwlobfcwchsqzxcra/sql

-- 1. Ensure 'admin' role exists in enum
alter type user_role add value if not exists 'admin';

-- 2. Mark the demo artisan studio profile as verified with its Karigar ID
update public.profiles
set
  karigar_id = coalesce(karigar_id, 'KAR-FE537B'),
  studio_name = coalesce(studio_name, 'Karigar Heritage Studio'),
  state = coalesce(state, 'Rajasthan'),
  verified = true
where email = 'karigar.studio@gmail.com';

-- 3. Assign all existing seeded products to this artisan
update public.products
set seller_id = (select id from public.profiles where email = 'karigar.studio@gmail.com')
where seller_id is null;

-- 4. Backfill a unique serialized QR Origin Passport + SHA-256 cryptographic hash for every product
insert into public.product_items (
  product_id,
  serial_code,
  qr_hash,
  artisan_id,
  verified,
  workshop_checks,
  crafted_at,
  status
)
select
  p.id,
  p.id || '-0001',
  upper(substring(encode(digest(p.id || ':' || p.title || ':' || coalesce(p.seller_id::text, 'karigar'), 'sha256'), 'hex') from 1 for 24)),
  p.seller_id,
  true,
  '["Workshop verified","Handmade process logged","Materials checked","Quality inspected"]'::jsonb,
  p.listed_at,
  'in_stock'
from public.products p
where not exists (
  select 1 from public.product_items pi where pi.product_id = p.id
)
on conflict (serial_code) do nothing;

-- 5. Confirm counts
select count(*) as total_products_owned
from public.products
where seller_id = (select id from public.profiles where email = 'karigar.studio@gmail.com');

select count(*) as total_qr_passports
from public.product_items;
