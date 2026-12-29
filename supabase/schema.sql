-- Karigar — Complete Database Schema (PostgreSQL / Supabase)
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql

-- 1. Extensions
create extension if not exists "pgcrypto";

-- 2. Enums
do $$ begin
  create type user_role as enum ('buyer', 'artisan', 'trader');
exception when duplicate_object then null; end $$;

do $$ begin
  create type listing_status as enum ('active', 'pending', 'draft', 'sold');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum ('new', 'confirmed', 'crafting', 'packed', 'shipped', 'delivered', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type rfq_status as enum ('sent', 'quoted', 'sampling', 'po_issued', 'in_transit', 'received', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type alert_channel as enum ('email', 'whatsapp', 'in_app');
exception when duplicate_object then null; end $$;

-- 3. Helper trigger for updated_at
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 4. Users / Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  name text not null,
  role user_role not null default 'buyer',
  phone text,
  alt_phone text,
  bio text,
  avatar_url text,
  -- Artisan / Trader fields
  studio_name text,
  karigar_id text unique,
  craft_specialty text,
  state text,
  gst_no text,
  iec_code text,
  verified boolean not null default false,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function set_updated_at();

-- 5. Saved Addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_addresses_user on public.addresses(user_id);

-- 6. Categories & Product Types
create table if not exists public.categories (
  id text primary key, -- slug, e.g. 'blue-pottery-ceramics'
  name text unique not null,
  short_name text,
  description text,
  image_url text,
  accent_color text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.product_types (
  id text primary key, -- slug, e.g. 'wall-plates', 'duffle-bags'
  category_id text not null references public.categories(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  unique (category_id, name)
);

create index if not exists idx_product_types_category on public.product_types(category_id);

-- 7. Products (Catalog listings)
create table if not exists public.products (
  id text primary key, -- e.g. 'KR-0013'
  seller_id uuid references public.profiles(id) on delete set null,
  category_id text not null references public.categories(id) on delete restrict,
  product_type_id text references public.product_types(id) on delete set null,
  title text not null,
  craft text not null,
  materials text,
  description text,
  origin_place text,
  origin_state text not null,
  price_inr numeric(12, 2) not null check (price_inr >= 0),
  price_usd numeric(12, 2) not null check (price_usd >= 0),
  stock int not null default 0 check (stock >= 0),
  moq int not null default 20 check (moq >= 1),
  gi_tag boolean not null default false,
  status listing_status not null default 'pending',
  featured boolean not null default false,
  image_url text not null,
  gallery jsonb not null default '[]'::jsonb,
  views int not null default 0,
  saves int not null default 0,
  offers int not null default 0,
  listed_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_type on public.products(product_type_id);
create index if not exists idx_products_seller on public.products(seller_id);
create index if not exists idx_products_status on public.products(status);
create index if not exists idx_products_state on public.products(origin_state);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function set_updated_at();

-- 8. Product Items (Serialized physical pieces with QR Origin Passports)
create table if not exists public.product_items (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  serial_code text unique not null, -- e.g. 'KR-0013-0001'
  qr_hash text unique not null,
  artisan_id uuid references public.profiles(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null,
  verified boolean not null default false,
  workshop_checks jsonb not null default '[]'::jsonb,
  crafted_at date,
  status text not null default 'in_stock' check (status in ('in_stock', 'reserved', 'sold', 'retired')),
  created_at timestamptz not null default now()
);

create index if not exists idx_product_items_product on public.product_items(product_id);
create index if not exists idx_product_items_serial on public.product_items(serial_code);

-- 9. Orders & Order Items
create table if not exists public.orders (
  id text primary key, -- e.g. 'ORD-401'
  buyer_id uuid references public.profiles(id) on delete set null,
  seller_id uuid references public.profiles(id) on delete set null,
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  total_inr numeric(12, 2) not null default 0,
  total_usd numeric(12, 2) not null default 0,
  status order_status not null default 'new',
  shipping_address jsonb,
  tracking_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  product_item_id uuid references public.product_items(id) on delete set null,
  title text not null,
  quantity int not null check (quantity > 0),
  unit_price_inr numeric(12, 2) not null,
  unit_price_usd numeric(12, 2) not null
);

create index if not exists idx_orders_buyer on public.orders(buyer_id);
create index if not exists idx_orders_seller on public.orders(seller_id);
create index if not exists idx_order_items_order on public.order_items(order_id);

-- 10. Trader Bulk RFQs
create table if not exists public.rfqs (
  id text primary key, -- e.g. 'RFQ-801'
  trader_id uuid references public.profiles(id) on delete cascade,
  supplier_id uuid references public.profiles(id) on delete set null,
  product_id text references public.products(id) on delete set null,
  item_title text not null,
  supplier_name text not null,
  state text not null,
  quantity int not null check (quantity >= 1),
  target_unit_inr numeric(12, 2) not null,
  status rfq_status not null default 'sent',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_rfqs_trader on public.rfqs(trader_id);

-- 11. Trader Cluster Alerts
create table if not exists public.cluster_alerts (
  id uuid primary key default gen_random_uuid(),
  trader_id uuid not null references public.profiles(id) on delete cascade,
  category_id text references public.categories(id) on delete cascade,
  state text not null,
  channel alert_channel not null default 'email',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 12. Wishlists & Cart Items
create table if not exists public.wishlists (
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.cart_items (
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- 13. Messaging
create table if not exists public.message_threads (
  id uuid primary key default gen_random_uuid(),
  subject text,
  product_id text references public.products(id) on delete set null,
  participant_a uuid not null references public.profiles(id) on delete cascade,
  participant_b uuid not null references public.profiles(id) on delete cascade,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.message_threads(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_thread on public.messages(thread_id);

-- 14. Government Schemes & Applications
create table if not exists public.schemes (
  id text primary key,
  name text not null,
  name_hi text,
  level text not null, -- 'Central' | 'State'
  status text not null default 'Active',
  summary text not null,
  benefits jsonb not null default '[]'::jsonb,
  documents jsonb not null default '[]'::jsonb,
  apply_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.scheme_applications (
  id uuid primary key default gen_random_uuid(),
  scheme_id text not null references public.schemes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  eligibility_status text not null default 'pending',
  application_ref text,
  notes text,
  submitted_at timestamptz not null default now(),
  unique (scheme_id, user_id)
);

-- 15. Row Level Security (Baseline)
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.categories enable row level security;
alter table public.product_types enable row level security;
alter table public.products enable row level security;
alter table public.product_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.rfqs enable row level security;
alter table public.cluster_alerts enable row level security;
alter table public.wishlists enable row level security;
alter table public.cart_items enable row level security;
alter table public.message_threads enable row level security;
alter table public.messages enable row level security;
alter table public.schemes enable row level security;
alter table public.scheme_applications enable row level security;

-- Public read access for catalog & schemes
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read product_types" on public.product_types for select using (true);
create policy "Public read active products" on public.products for select using (status = 'active' or auth.uid() = seller_id);
create policy "Public read product_items" on public.product_items for select using (true);
create policy "Public read schemes" on public.schemes for select using (true);

-- Owner-scoped policies
create policy "Users manage own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users manage own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Sellers manage own products" on public.products for all using (auth.uid() = seller_id) with check (auth.uid() = seller_id);
create policy "Users view own orders" on public.orders for select using (auth.uid() = buyer_id or auth.uid() = seller_id);
create policy "Traders manage own rfqs" on public.rfqs for all using (auth.uid() = trader_id) with check (auth.uid() = trader_id);
create policy "Traders manage own alerts" on public.cluster_alerts for all using (auth.uid() = trader_id) with check (auth.uid() = trader_id);
create policy "Users manage own wishlist" on public.wishlists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own cart" on public.cart_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Participants access threads" on public.message_threads for all using (auth.uid() = participant_a or auth.uid() = participant_b);
create policy "Participants read messages" on public.messages for select using (
  exists (
    select 1 from public.message_threads t
    where t.id = thread_id and (t.participant_a = auth.uid() or t.participant_b = auth.uid())
  )
);
create policy "Users manage own scheme apps" on public.scheme_applications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
