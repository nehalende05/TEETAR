-- Teetar Storage Buckets & Access Policies

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('covers', 'covers', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('post-media', 'post-media', true, 26214400, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4']),
  ('community-media', 'community-media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('message-media', 'message-media', false, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4'])
on conflict (id) do nothing;

create policy "Public read avatars covers post community" on storage.objects
  for select using (bucket_id in ('avatars', 'covers', 'post-media', 'community-media'));

create policy "Authenticated upload own folder" on storage.objects
  for insert with check (
    auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Delete own uploaded objects" on storage.objects
  for delete using (
    auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Private message media read by owner" on storage.objects
  for select using (
    bucket_id = 'message-media'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );
