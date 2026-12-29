-- Allow authenticated buyers & sellers to create, view, and update their orders & order_items
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/koekwlobfcwchsqzxcra/sql

drop policy if exists "Buyers create own orders" on public.orders;
create policy "Buyers create own orders"
  on public.orders
  for insert
  with check (auth.uid() = buyer_id);

drop policy if exists "Users view own orders" on public.orders;
create policy "Users view own orders"
  on public.orders
  for select
  using (auth.uid() = buyer_id or auth.uid() = seller_id);

drop policy if exists "Sellers update own orders" on public.orders;
create policy "Sellers update own orders"
  on public.orders
  for update
  using (auth.uid() = seller_id)
  with check (auth.uid() = seller_id);

drop policy if exists "Buyers insert own order items" on public.order_items;
create policy "Buyers insert own order items"
  on public.order_items
  for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.buyer_id = auth.uid()
    )
  );

drop policy if exists "Users view own order items" on public.order_items;
create policy "Users view own order items"
  on public.order_items
  for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.buyer_id = auth.uid() or o.seller_id = auth.uid())
    )
  );
