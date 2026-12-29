-- Karigar — Add 'admin' role & backfill QR Origin Passports for all existing products
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql

-- 1. Add 'admin' to user_role enum
alter type user_role add value if not exists 'admin';

-- 2. Backfill a unique serialized QR Origin Passport (product_items) for every existing product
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
  upper(substring(encode(digest(p.id || ':' || p.title || ':karigar-seed', 'sha256'), 'hex') from 1 for 24)),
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

-- 3. (Optional) Promote an existing user to admin & assign seeded products to them:
-- Replace 'admin@karigar.in' with your signed-up email, then run:
--
-- update public.profiles set role = 'admin', karigar_id = coalesce(karigar_id, 'KAR-ADMIN1'), verified = true
-- where email = 'admin@karigar.in';
--
-- update public.products set seller_id = (select id from public.profiles where email = 'admin@karigar.in')
-- where seller_id is null;
--
-- update public.product_items set artisan_id = (select id from public.profiles where email = 'admin@karigar.in')
-- where artisan_id is null;
