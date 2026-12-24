-- Admin product management, moderation RLS policies & product image uploads.
-- Run in Supabase Dashboard -> SQL Editor.

-- 1) Public storage bucket for product photos (5 MB max, image MIME types only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Staff can upload product images" on storage.objects;
create policy "Staff can upload product images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.current_user_is_staff()));

drop policy if exists "Staff can delete product images" on storage.objects;
create policy "Staff can delete product images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select public.current_user_is_staff()));

-- 2) Staff policies on public.products so admins can create, edit and delete products directly.
drop policy if exists "Staff can view all products" on public.products;
create policy "Staff can view all products" on public.products
  for select to authenticated
  using ((select public.current_user_is_staff()));

drop policy if exists "Staff can insert products" on public.products;
create policy "Staff can insert products" on public.products
  for insert to authenticated
  with check ((select public.current_user_is_staff()));

drop policy if exists "Staff can update products" on public.products;
create policy "Staff can update products" on public.products
  for update to authenticated
  using ((select public.current_user_is_staff()))
  with check ((select public.current_user_is_staff()));

drop policy if exists "Staff can delete products" on public.products;
create policy "Staff can delete products" on public.products
  for delete to authenticated
  using ((select public.current_user_is_staff()));

-- 3) Staff moderation policies on public.suppliers so Approve / Reject / Suspend work cleanly.
drop policy if exists "Staff can view all suppliers" on public.suppliers;
create policy "Staff can view all suppliers" on public.suppliers
  for select to authenticated
  using ((select public.current_user_is_staff()));

drop policy if exists "Staff can update suppliers" on public.suppliers;
create policy "Staff can update suppliers" on public.suppliers
  for update to authenticated
  using ((select public.current_user_is_staff()))
  with check ((select public.current_user_is_staff()));

grant select, update on public.suppliers to authenticated;

-- 4) Staff moderation policies on public.reviews.
drop policy if exists "Staff can view all reviews" on public.reviews;
create policy "Staff can view all reviews" on public.reviews
  for select to authenticated
  using ((select public.current_user_is_staff()));

drop policy if exists "Staff can update reviews" on public.reviews;
create policy "Staff can update reviews" on public.reviews
  for update to authenticated
  using ((select public.current_user_is_staff()))
  with check ((select public.current_user_is_staff()));

grant select, update on public.reviews to authenticated;

-- 5) Staff audit log insert/read policies.
drop policy if exists "Staff can view audit logs" on public.audit_logs;
create policy "Staff can view audit logs" on public.audit_logs
  for select to authenticated
  using ((select public.current_user_is_staff()));

drop policy if exists "Staff can insert audit logs" on public.audit_logs;
create policy "Staff can insert audit logs" on public.audit_logs
  for insert to authenticated
  with check ((select public.current_user_is_staff()));

grant select, insert on public.audit_logs to authenticated;
