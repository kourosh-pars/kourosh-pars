-- Kourosh Pars — initial schema
-- Public catalogue tables are read-only for visitors.
-- Inquiries can only be inserted (never read) by anonymous visitors.

create extension if not exists "pgcrypto";

create table if not exists public.billboards (
  id text primary key,
  code text not null unique,
  title text not null,
  location_name text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  map_x real not null check (map_x >= 0 and map_x <= 1000),
  map_y real not null check (map_y >= 0 and map_y <= 700),
  status text not null default 'available'
    check (status in ('available', 'reserved', 'soon')),
  width_m numeric(5, 1) not null check (width_m > 0),
  height_m numeric(5, 1) not null check (height_m > 0),
  type text not null,
  period text not null,
  price_label text not null default 'استعلام قیمت',
  traffic_label text not null default 'داده ترافیکی ثبت نشده',
  description text not null default '',
  is_sample boolean not null default true,
  featured boolean not null default false,
  sort_order integer not null default 0,
  art_variant integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.billboard_images (
  id text primary key,
  billboard_id text not null references public.billboards (id) on delete cascade,
  kind text not null check (kind in ('main', 'front', 'side', 'context')),
  url text,
  alt text not null,
  sort_order integer not null default 0
);

create index if not exists billboard_images_billboard_id_idx
  on public.billboard_images (billboard_id);

create table if not exists public.portfolio_items (
  id text primary key,
  title text not null,
  category text not null,
  year text not null,
  description text not null default '',
  size text not null default 'square' check (size in ('wide', 'tall', 'square')),
  art_variant integer not null default 0,
  is_sample boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  phone text not null check (char_length(phone) between 7 and 32),
  company text,
  service text,
  billboard_code text references public.billboards (code) on delete set null,
  message text,
  created_at timestamptz not null default now()
);

-- Row Level Security -------------------------------------------------------

alter table public.billboards enable row level security;
alter table public.billboard_images enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.inquiries enable row level security;

drop policy if exists "Public can read billboards" on public.billboards;
create policy "Public can read billboards"
  on public.billboards
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read billboard images" on public.billboard_images;
create policy "Public can read billboard images"
  on public.billboard_images
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read portfolio items" on public.portfolio_items;
create policy "Public can read portfolio items"
  on public.portfolio_items
  for select
  to anon, authenticated
  using (true);

-- Anyone may submit an inquiry, but nobody anonymous can read, update or
-- delete inquiries. Read them from the dashboard with the service role.
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
  on public.inquiries
  for insert
  to anon, authenticated
  with check (
    char_length(name) between 2 and 120
    and char_length(phone) between 7 and 32
    and char_length(coalesce(message, '')) <= 3000
  );

-- Data API grants (explicit so tables work even if exposed later) ----------

grant usage on schema public to anon, authenticated;
grant select on public.billboards, public.billboard_images, public.portfolio_items
  to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;

revoke all on public.inquiries from anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
