-- Allow authenticated artisans to insert/manage their own QR passport tags (product_items)
-- and allow public read of basic artisan studio info (name, karigar_id) for verification.
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/koekwlobfcwchsqzxcra/sql

drop policy if exists "Artisans manage own product_items" on public.product_items;
create policy "Artisans manage own product_items"
  on public.product_items
  for all
  using (auth.uid() = artisan_id)
  with check (auth.uid() = artisan_id);

drop policy if exists "Public read artisan profiles" on public.profiles;
create policy "Public read artisan profiles"
  on public.profiles
  for select
  using (true);
