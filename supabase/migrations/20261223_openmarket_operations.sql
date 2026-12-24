-- OPENMARKET operations: customer return intake and configurable delivery zones.
-- Apply after the core marketplace schema is deployed. Do not seed unverified fees.
create extension if not exists pgcrypto;

create table if not exists public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  zone_name text not null,
  town text not null,
  province text not null,
  fee_cents bigint not null check (fee_cents >= 0),
  coverage_note text,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists delivery_zones_town_province_unique
  on public.delivery_zones (lower(town), lower(province));
alter table public.delivery_zones enable row level security;
drop policy if exists "Public can view active delivery zones" on public.delivery_zones;
create policy "Public can view active delivery zones" on public.delivery_zones
  for select to anon, authenticated using (is_active = true);
grant select on public.delivery_zones to anon, authenticated;
drop policy if exists "Staff can view all delivery zones" on public.delivery_zones;
create policy "Staff can view all delivery zones" on public.delivery_zones
  for select to authenticated using ((select public.current_user_is_staff()));
drop policy if exists "Staff can manage delivery zones" on public.delivery_zones;
create policy "Staff can manage delivery zones" on public.delivery_zones
  for all to authenticated
  using ((select public.current_user_is_staff()))
  with check ((select public.current_user_is_staff()));
grant insert, update, delete on public.delivery_zones to authenticated;

create table if not exists public.return_requests (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null,
  customer_contact text,
  product_title text,
  issue_type text not null check (issue_type in ('damaged','defective','wrong_item','missing_item','change_of_mind','other')),
  description text not null,
  evidence_received boolean not null default false,
  status text not null default 'received' check (status in ('received','under_review','return_arranged','inspection','remedy_approved','closed','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.return_requests enable row level security;
grant select, insert, update on public.return_requests to authenticated;
drop policy if exists "Staff can view all return requests" on public.return_requests;
create policy "Staff can view all return requests" on public.return_requests
  for select to authenticated using ((select public.current_user_is_staff()));
drop policy if exists "Staff can create return requests" on public.return_requests;
create policy "Staff can create return requests" on public.return_requests
  for insert to authenticated with check ((select public.current_user_is_staff()));
drop policy if exists "Staff can update return requests" on public.return_requests;
create policy "Staff can update return requests" on public.return_requests
  for update to authenticated
  using ((select public.current_user_is_staff()))
  with check ((select public.current_user_is_staff()));
revoke delete on public.return_requests from anon, authenticated;

create index if not exists return_requests_created_idx on public.return_requests (created_at desc);

comment on table public.delivery_zones is 'Admin-managed delivery areas and customer-visible fees. No fees are active until verified and explicitly enabled.';
comment on table public.return_requests is 'Staff-only case log for return/refund requests received through official OPENMARKET WhatsApp support.';
