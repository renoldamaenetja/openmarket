-- The private role table stays outside the exposed Data API schema.
-- Authenticated users can read only their own role row; they cannot assign roles.
drop policy if exists user_roles_read_self on private.user_roles;
create policy user_roles_read_self on private.user_roles
for select to authenticated
using (user_id = (select auth.uid()));
grant usage on schema private to authenticated;
grant select on private.user_roles to authenticated;

-- SECURITY INVOKER: reads only the current caller's role under RLS.
create or replace function public.current_user_is_staff()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from private.user_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin', 'support')
  );
$$;
revoke all on function public.current_user_is_staff() from public, anon;
grant execute on function public.current_user_is_staff() to authenticated;
