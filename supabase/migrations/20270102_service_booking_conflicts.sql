-- Prevent overlapping active bookings for the same provider.
create extension if not exists btree_gist;
alter table public.service_bookings
  add column if not exists requested_end_at timestamptz;
update public.service_bookings b
set requested_end_at = b.requested_at + make_interval(mins => coalesce(s.duration_minutes,60))
from public.services s
where s.id = b.service_id and b.requested_end_at is null;
update public.service_bookings
set requested_end_at = requested_at + interval '60 minutes'
where requested_end_at is null;
alter table public.service_bookings
  alter column requested_end_at set not null;

create or replace function public.set_service_booking_end()
returns trigger
language plpgsql
set search_path = public
as $$
declare duration integer;
begin
  select coalesce(duration_minutes,60) into duration
  from public.services where id = new.service_id;
  if duration is null then
    raise exception 'Service not found';
  end if;
  new.requested_end_at := new.requested_at + make_interval(mins => duration);
  return new;
end;
$$;

drop trigger if exists service_booking_end_before_write on public.service_bookings;
create trigger service_booking_end_before_write
before insert or update of service_id, requested_at
on public.service_bookings
for each row execute function public.set_service_booking_end();

alter table public.service_bookings
  drop constraint if exists service_bookings_provider_time_no_overlap;
alter table public.service_bookings
  add constraint service_bookings_provider_time_no_overlap
  exclude using gist (
    provider_id with =,
    tstzrange(requested_at, requested_end_at, '[)') with &&
  )
  where (status in ('requested','accepted'));
