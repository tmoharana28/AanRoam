-- Replace YOUR-USER-ID (2 places) with your User UID, then run in the Supabase SQL Editor.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']);

create policy "anyone lists media" on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');
create policy "owner uploads media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and auth.uid() = 'YOUR-USER-ID');
create policy "owner deletes media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and auth.uid() = 'YOUR-USER-ID');
