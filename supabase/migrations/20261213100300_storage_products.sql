-- Storage foto produk: bucket publik, tulis dibatasi ke folder bisnis sendiri.
-- Path objek: <business_id>/<file>.

insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do update set public = true;

create policy products_storage_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'products'
    and (storage.foldername(name))[1] = public.current_business_id()::text
  );

create policy products_storage_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'products'
    and (storage.foldername(name))[1] = public.current_business_id()::text
  );

create policy products_storage_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'products'
    and (storage.foldername(name))[1] = public.current_business_id()::text
  )
  with check (
    bucket_id = 'products'
    and (storage.foldername(name))[1] = public.current_business_id()::text
  );

create policy products_storage_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'products'
    and (storage.foldername(name))[1] = public.current_business_id()::text
  );
