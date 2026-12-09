-- Rapidfire Events, migration 002: free-text categories and event pictures.
-- Run once in the Supabase SQL editor, on a project that already ran schema.sql.
-- Safe to run twice.

-- 1. A category may now be any short text, so a Host can write their own.
alter table public.events drop constraint if exists events_category_check;
alter table public.events
  add constraint events_category_check
  check (char_length(trim(category)) between 1 and 30);

-- 2. An event may have a picture: the path of a file in the bucket below.
alter table public.events add column if not exists image_path text;

-- 3. A public bucket for event pictures. Anyone with the link can view a
--    picture; files are capped at 5 MB and limited to image types.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-images', 'event-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- 4. Each user uploads into, and deletes from, only the folder named after
--    their own user id.
drop policy if exists "signed-in users list event images" on storage.objects;
drop policy if exists "users upload event images to their folder" on storage.objects;
drop policy if exists "users delete their own event images" on storage.objects;

create policy "signed-in users list event images" on storage.objects
  for select to authenticated
  using (bucket_id = 'event-images');

create policy "users upload event images to their folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'event-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "users delete their own event images" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'event-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
