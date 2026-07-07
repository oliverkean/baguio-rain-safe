do $$
begin
  create type risk_level as enum ('Low', 'Moderate', 'High');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type report_status as enum ('Pending', 'Verified', 'Resolved');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type report_type as enum (
    'fallen tree',
    'road blocked',
    'flooding',
    'landslide',
    'power outage'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists barangay_risk_notes (
  id serial primary key,
  barangay text not null,
  risk risk_level not null,
  note text not null,
  avoid text not null,
  latitude double precision not null,
  longitude double precision not null,
  sort_order integer not null default 0
);

create table if not exists issue_reports (
  id serial primary key,
  submitted_by uuid references auth.users(id),
  type report_type not null,
  area text not null,
  status report_status not null default 'Pending',
  description text not null,
  latitude double precision not null,
  longitude double precision not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now()
);

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_issue_reports_updated_at on issue_reports;
create trigger set_issue_reports_updated_at
before update on issue_reports
for each row
execute function set_updated_at();

alter table barangay_risk_notes enable row level security;
alter table issue_reports enable row level security;
alter table admin_profiles enable row level security;

drop policy if exists "Public can read barangay risk notes" on barangay_risk_notes;
create policy "Public can read barangay risk notes"
on barangay_risk_notes
for select
to anon, authenticated
using (true);

drop policy if exists "Public can read issue reports" on issue_reports;
create policy "Public can read issue reports"
on issue_reports
for select
to anon, authenticated
using (true);

drop policy if exists "Public can create pending issue reports" on issue_reports;
create policy "Public can create pending issue reports"
on issue_reports
for insert
to anon, authenticated
with check (status = 'Pending');

drop policy if exists "Admins can update issue report status" on issue_reports;
create policy "Admins can update issue report status"
on issue_reports
for update
to authenticated
using (
  exists (
    select 1
    from admin_profiles
    where admin_profiles.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_profiles
    where admin_profiles.user_id = auth.uid()
  )
);

drop policy if exists "Admins can read admin profiles" on admin_profiles;
create policy "Admins can read admin profiles"
on admin_profiles
for select
to authenticated
using (user_id = auth.uid());

grant select on barangay_risk_notes to anon, authenticated;
grant select, insert on issue_reports to anon, authenticated;
grant update(status, updated_at) on issue_reports to authenticated;
grant select on admin_profiles to authenticated;
