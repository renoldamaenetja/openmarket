-- Add a transport category for independent drivers, including drivers who also use Bolt.
alter table public.service_providers drop constraint if exists service_providers_category_check;
alter table public.service_providers
  add constraint service_providers_category_check
  check (category in ('Nails & Beauty','Barbers','Photography','Makeup Artists','Party Organizers','Transport & Bolt Drivers'));
