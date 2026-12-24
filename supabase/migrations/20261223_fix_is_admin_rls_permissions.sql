-- Fixes: "permission denied for function is_admin" when anon/public queries public.products.
-- Review this carefully in Supabase Dashboard -> SQL Editor before running.
--
-- Why this happens:
-- One or more RLS policies on public tables (such as public.products) call is_admin(),
-- which fails for anonymous visitors when the anon role lacks EXECUTE privilege on that function
-- or when public policies are not scoped separately for anon vs authenticated roles.

-- 1) Diagnostic query (run alone first if you want to inspect the current definition):
-- SELECT n.nspname AS schema_name,
--        p.proname AS function_name,
--        pg_get_function_identity_arguments(p.oid) AS args,
--        p.prosecdef AS security_definer,
--        pg_get_functiondef(p.oid) AS definition
-- FROM pg_proc p
-- JOIN pg_namespace n ON n.oid = p.pronamespace
-- WHERE p.proname = 'is_admin';

-- 2) Safe policy separation for public.products:
-- Anonymous visitors only need to read approved, active products with no admin-function call.
-- Authenticated staff access continues to use current_user_is_staff() (from 20261222_staff_role_check.sql).
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products" on public.products
  for select
  to anon
  using (status = 'active');

grant select on public.products to anon;

-- 3) If you also want authenticated users to inspect active products without hitting permission denied
--    on a legacy is_admin() policy, inspect existing policies first with:
-- SELECT policyname, roles, cmd, qual
-- FROM pg_policies
-- WHERE schemaname = 'public' AND tablename = 'products';
--
-- Replace any policy calling is_admin() for anon/public so that:
-- - anon policies check ONLY public visibility conditions (e.g. status = 'active'),
-- - staff policies target TO authenticated and call (select public.current_user_is_staff()).
--
-- Example safe fix for any remaining tables returning "permission denied for function is_admin":
-- drop policy if exists "Public can view active lastcall slots" on public.lastcall_slots;
-- create policy "Public can view active lastcall slots" on public.lastcall_slots
--   for select to anon using (status = 'available');
--
-- drop policy if exists "Public can view active unsold stock" on public.unsold_stock;
-- create policy "Public can view active unsold stock" on public.unsold_stock
--   for select to anon using (status = 'active' and quantity > 0);
--
-- NOTE: Only grant EXECUTE on public.is_admin() to authenticated/anon if you have verified
-- its definition strictly compares against auth.uid() and returns false when auth.uid() is null.
