grant insert on public.service_provider_applications to anon, authenticated;
drop policy if exists "Anyone can submit provider applications" on public.service_provider_applications;
create policy "Anyone can submit provider applications" on public.service_provider_applications
for insert to anon, authenticated
with check (
 status='pending'
 and reviewed_at is null
 and reviewed_by is null
 and created_provider_id is null
);
