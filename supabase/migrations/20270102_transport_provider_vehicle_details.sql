-- Store transport vehicle identification details on applications and approved provider profiles.
alter table public.service_provider_applications
  add column if not exists vehicle_registration text,
  add column if not exists vehicle_type text,
  add column if not exists vehicle_color text,
  add column if not exists vehicle_specs text;

alter table public.service_providers
  add column if not exists vehicle_registration text,
  add column if not exists vehicle_type text,
  add column if not exists vehicle_color text,
  add column if not exists vehicle_specs text;
