create or replace function public.openmarket_business_slots_remaining()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(0, 25 - (select count(*)::integer from public.suppliers));
$$;

revoke all on function public.openmarket_business_slots_remaining() from public;
grant execute on function public.openmarket_business_slots_remaining() to anon, authenticated;
