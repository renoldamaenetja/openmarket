-- OPENMARKET service marketplace
-- Apply in Supabase SQL Editor before enabling the feature.
create table if not exists public.service_providers (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid references public.suppliers(id) on delete set null,
  owner_user_id uuid references auth.users(id) on delete set null,
  display_name text not null check (char_length(display_name) between 2 and 120),
  bio text,
  category text not null check (category in ('Nails & Beauty','Barbers','Photography','Makeup Artists','Party Organizers')),
  phone text,
  whatsapp text,
  email text,
  location text,
  status text not null default 'draft' check (status in ('draft','active','paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.service_providers(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 140),
  description text,
  price_cents integer not null check (price_cents > 0),
  duration_minutes integer check (duration_minutes is null or duration_minutes between 5 and 1440),
  image_urls text[] not null default '{}',
  option_schema jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft','active','paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint services_images_limit check (cardinality(image_urls) <= 10),
  constraint services_options_array check (jsonb_typeof(option_schema) = 'array')
);
create table if not exists public.service_bookings (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete restrict,
  provider_id uuid not null references public.service_providers(id) on delete restrict,
  customer_user_id uuid not null references auth.users(id) on delete cascade,
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  customer_email text not null,
  customer_phone text not null,
  requested_at timestamptz not null,
  customer_notes text,
  preferences jsonb not null default '{}'::jsonb,
  reference_image_urls text[] not null default '{}',
  quoted_price_cents integer not null check (quoted_price_cents > 0),
  status text not null default 'requested' check (status in ('requested','accepted','declined','needs_clarification','cancelled','completed')),
  provider_response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint booking_reference_images_limit check (cardinality(reference_image_urls) <= 5)
);
create index if not exists services_provider_status_idx on public.services(provider_id,status);
create index if not exists service_providers_category_status_idx on public.service_providers(category,status);
create index if not exists service_bookings_customer_created_idx on public.service_bookings(customer_user_id,created_at desc);
create index if not exists service_bookings_provider_created_idx on public.service_bookings(provider_id,created_at desc);

alter table public.service_providers enable row level security;
alter table public.services enable row level security;
alter table public.service_bookings enable row level security;

drop policy if exists "Public can view active service providers" on public.service_providers;
create policy "Public can view active service providers" on public.service_providers
for select to anon, authenticated using (status = 'active');
drop policy if exists "Public can view active services" on public.services;
create policy "Public can view active services" on public.services
for select to anon, authenticated using (
  status = 'active' and exists (
    select 1 from public.service_providers p
    where p.id = provider_id and p.status = 'active'
  )
);
drop policy if exists "Customers can create own service bookings" on public.service_bookings;
create policy "Customers can create own service bookings" on public.service_bookings
for insert to authenticated with check (customer_user_id = (select auth.uid()));
drop policy if exists "Customers can view own service bookings" on public.service_bookings;
create policy "Customers can view own service bookings" on public.service_bookings
for select to authenticated using (customer_user_id = (select auth.uid()));
drop policy if exists "Providers can view bookings for their services" on public.service_bookings;
create policy "Providers can view bookings for their services" on public.service_bookings
for select to authenticated using (
  exists (select 1 from public.service_providers p where p.id = provider_id and p.owner_user_id = (select auth.uid()))
);
drop policy if exists "Providers can respond to their bookings" on public.service_bookings;
create policy "Providers can respond to their bookings" on public.service_bookings
for update to authenticated
using (exists (select 1 from public.service_providers p where p.id = provider_id and p.owner_user_id = (select auth.uid())))
with check (exists (select 1 from public.service_providers p where p.id = provider_id and p.owner_user_id = (select auth.uid())));

grant select on public.service_providers, public.services to anon, authenticated;
grant select, insert, update on public.service_bookings to authenticated;
grant select, insert, update, delete on public.service_providers, public.services to authenticated;

-- Only staff can create or maintain providers and service listings.
drop policy if exists "Staff manage service providers" on public.service_providers;
create policy "Staff manage service providers" on public.service_providers
for all to authenticated
using ((select public.current_user_is_staff()))
with check ((select public.current_user_is_staff()));
drop policy if exists "Staff manage services" on public.services;
create policy "Staff manage services" on public.services
for all to authenticated
using ((select public.current_user_is_staff()))
with check ((select public.current_user_is_staff()));
drop policy if exists "Staff manage service bookings" on public.service_bookings;
create policy "Staff manage service bookings" on public.service_bookings
for all to authenticated
using ((select public.current_user_is_staff()))
with check ((select public.current_user_is_staff()));
