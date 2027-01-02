create table if not exists public.service_provider_applications (
 id uuid primary key default gen_random_uuid(),
 applicant_name text not null check (char_length(applicant_name) between 2 and 120),
 business_name text,
 category text not null check (category in ('Nails & Beauty','Barbers','Photography','Makeup Artists','Party Organizers','Transport & Bolt Drivers')),
 services jsonb not null default '[]'::jsonb check (jsonb_typeof(services)='array'),
 description text,
 location text not null,
 preferred_contact_channel text not null check (preferred_contact_channel in ('WhatsApp','Phone call','Email','SMS')),
 phone text,
 whatsapp text,
 email text,
 price_list jsonb not null default '[]'::jsonb check (jsonb_typeof(price_list)='array'),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 admin_notes text,
 reviewed_at timestamptz,
 reviewed_by uuid references auth.users(id) on delete set null,
 created_provider_id uuid references public.service_providers(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists service_provider_applications_status_created_idx on public.service_provider_applications(status,created_at desc);
alter table public.service_provider_applications enable row level security;
drop policy if exists "Staff manage provider applications" on public.service_provider_applications;
create policy "Staff manage provider applications" on public.service_provider_applications for all to authenticated using ((select public.current_user_is_staff())) with check ((select public.current_user_is_staff()));
grant select,insert,update on public.service_provider_applications to authenticated;
-- Listings must be explicitly approved. Existing active listings remain active, while all new admin-created listings start as drafts.
