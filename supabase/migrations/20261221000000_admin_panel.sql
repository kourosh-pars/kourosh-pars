-- Kourosh Pars — admin panel infrastructure
-- Adds the admin_users registry, RLS write policies for admins,
-- the billboard-photos storage bucket and image url backfill.

-- 1. Admin users registry (links Supabase Auth user -> admin membership)
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'admin' check (role in ('admin', 'viewer')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Users can view own admin row" on public.admin_users;
create policy "Users can view own admin row"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 2. updated_at trigger for billboards (kept in sync on update)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

alter table public.billboards
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists set_billboards_updated_at on public.billboards;
create trigger set_billboards_updated_at
  before update on public.billboards
  for each row execute procedure public.set_updated_at();

-- 3. Grants: authenticated users may write only through admin policies below
grant insert, update, delete on public.billboards to authenticated;
grant select, insert, update, delete on public.billboard_images to authenticated;
grant insert, update, delete on public.portfolio_items to authenticated;
grant select, update, delete on public.inquiries to authenticated;

-- Public read policies remain unchanged (select for anon/authenticated).
-- Admin-only write policies:
drop policy if exists "Admins can manage billboards" on public.billboards;
create policy "Admins can manage billboards"
  on public.billboards
  for all
  to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid()));

drop policy if exists "Admins can manage billboard images" on public.billboard_images;
create policy "Admins can manage billboard images"
  on public.billboard_images
  for all
  to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid()));

drop policy if exists "Admins can manage portfolio items" on public.portfolio_items;
create policy "Admins can manage portfolio items"
  on public.portfolio_items
  for all
  to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid()));

drop policy if exists "Admins can manage inquiries" on public.inquiries;
create policy "Admins can manage inquiries"
  on public.inquiries
  for all
  to authenticated
  using (exists (select 1 from public.admin_users au where au.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid()));

-- 4. Storage bucket for real billboard photos
insert into storage.buckets (id, name, public)
values ('billboard-photos', 'billboard-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view billboard photos" on storage.objects;
create policy "Public can view billboard photos"
  on storage.objects for select
  to public
  using (bucket_id = 'billboard-photos');

drop policy if exists "Admins can upload billboard photos" on storage.objects;
create policy "Admins can upload billboard photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'billboard-photos'
    and exists (select 1 from public.admin_users au where au.user_id = auth.uid())
  );

drop policy if exists "Admins can update billboard photos" on storage.objects;
create policy "Admins can update billboard photos"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'billboard-photos'
    and exists (select 1 from public.admin_users au where au.user_id = auth.uid())
  )
  with check (
    bucket_id = 'billboard-photos'
    and exists (select 1 from public.admin_users au where au.user_id = auth.uid())
  );

drop policy if exists "Admins can delete billboard photos" on storage.objects;
create policy "Admins can delete billboard photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'billboard-photos'
    and exists (select 1 from public.admin_users au where au.user_id = auth.uid())
  );

-- 5. Backfill image urls for rows that still have null urls
-- (sample photos live at /billboards/<billboard_id>-<kind>.<ext>)
update public.billboard_images
set url = '/billboards/' || billboard_id || '-' || kind ||
  case when kind = 'context' then '.jpg' else '.webp' end
where url is null;
