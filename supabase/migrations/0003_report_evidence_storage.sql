alter table issue_reports
add column if not exists evidence_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-evidence',
  'report-evidence',
  true,
  4194304,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read report evidence" on storage.objects;
create policy "Public can read report evidence"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'report-evidence');

drop policy if exists "Public can upload report evidence" on storage.objects;
create policy "Public can upload report evidence"
on storage.objects
for insert
to anon, authenticated
with check (bucket_id = 'report-evidence');
