-- Safe to run again in the Supabase SQL Editor.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm'])
on conflict (id) do nothing;

drop policy if exists "anyone lists media" on storage.objects;
create policy "anyone lists media" on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');
drop policy if exists "owner uploads media" on storage.objects;
create policy "owner uploads media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and auth.uid() = 'a5ef0b8e-7661-4c1c-9f8b-650d99a55392');
drop policy if exists "owner deletes media" on storage.objects;
create policy "owner deletes media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and auth.uid() = 'a5ef0b8e-7661-4c1c-9f8b-650d99a55392');
