-- Allow traders to create/view/update their RFQs and artisans (suppliers) to view/respond to incoming RFQs
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/koekwlobfcwchsqzxcra/sql

drop policy if exists "Traders manage own rfqs" on public.rfqs;
create policy "Traders manage own rfqs"
  on public.rfqs
  for all
  using (auth.uid() = trader_id)
  with check (auth.uid() = trader_id);

drop policy if exists "Suppliers view incoming rfqs" on public.rfqs;
create policy "Suppliers view incoming rfqs"
  on public.rfqs
  for select
  using (auth.uid() = supplier_id);

drop policy if exists "Suppliers update incoming rfqs" on public.rfqs;
create policy "Suppliers update incoming rfqs"
  on public.rfqs
  for update
  using (auth.uid() = supplier_id)
  with check (auth.uid() = supplier_id);
