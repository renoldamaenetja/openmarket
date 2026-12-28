-- Allow staff to permanently delete rejected supplier applications only.
-- The API additionally checks supplier status and prevents deletion when products are linked.

drop policy if exists "Staff can delete rejected suppliers" on public.suppliers;
create policy "Staff can delete rejected suppliers" on public.suppliers
  for delete to authenticated
  using (
    (select public.current_user_is_staff())
    and status = 'rejected'
  );

grant delete on public.suppliers to authenticated;
