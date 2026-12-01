-- STHIRA initial schema
-- Enquiry-first backend: enquiries and internal notes, plus the small amount of
-- content that operators manage from /admin (retreats, experiences, practitioners).
--
-- Security model
--   * The public website only ever holds the publishable (anon) key.
--   * Visitors cannot read or write the enquiries table directly. They submit
--     through public.submit_enquiry(), which validates, rate limits and inserts.
--   * Admins sign in with Supabase Auth. Row level security grants access only
--     to users listed in public.admins.
--   * No service-role key is needed by the application.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.enquiry_type as enum (
  'general', 'retreat', 'private_yoga', 'private_experience', 'partnership'
);
create type public.enquiry_status as enum (
  'new', 'contacted', 'qualified', 'converted', 'closed'
);
create type public.publication_status as enum ('draft', 'published');
create type public.confirmation_state as enum ('proposed', 'confirmed');
create type public.approval_state as enum ('proposed', 'awaiting_approval', 'approved');

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- Private schema keeps helper functions out of the public REST API.
create schema if not exists private;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;
revoke all on function private.is_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- Lets the app ask "is the signed-in user an admin?" without exposing the table.
create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.is_admin();
$$;
revoke all on function public.current_user_is_admin() from public, anon;
grant execute on function public.current_user_is_admin() to authenticated;

create policy "Admins can read the admin list"
  on public.admins for select to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Enquiries
-- ---------------------------------------------------------------------------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  type public.enquiry_type not null,
  status public.enquiry_status not null default 'new',
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254 and position('@' in email) > 1),
  phone text check (phone is null or char_length(phone) <= 40),
  country text check (country is null or char_length(country) <= 80),
  timing text check (timing is null or char_length(timing) <= 200),
  participants integer check (participants is null or participants between 1 and 500),
  message text check (message is null or char_length(message) <= 4000),
  consent_contact boolean not null,
  consent_updates boolean not null default false,
  source_path text check (source_path is null or char_length(source_path) <= 200),
  -- Salted hash of the sender's IP address, used only for rate limiting.
  ip_hash text check (ip_hash is null or char_length(ip_hash) <= 128)
);
create index enquiries_created_at_idx on public.enquiries (created_at desc);
create index enquiries_status_idx on public.enquiries (status);
create index enquiries_ip_hash_idx on public.enquiries (ip_hash, created_at desc);
create index enquiries_email_idx on public.enquiries (lower(email), created_at desc);
alter table public.enquiries enable row level security;

create policy "Admins can read enquiries"
  on public.enquiries for select to authenticated
  using ((select private.is_admin()));
create policy "Admins can update enquiries"
  on public.enquiries for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "Admins can delete enquiries"
  on public.enquiries for delete to authenticated
  using ((select private.is_admin()));

create table public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  author_email text,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index enquiry_notes_enquiry_idx on public.enquiry_notes (enquiry_id, created_at);
alter table public.enquiry_notes enable row level security;

create policy "Admins can read notes"
  on public.enquiry_notes for select to authenticated
  using ((select private.is_admin()));
create policy "Admins can add notes"
  on public.enquiry_notes for insert to authenticated
  with check ((select private.is_admin()) and author_id = (select auth.uid()));
create policy "Admins can delete notes"
  on public.enquiry_notes for delete to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Managed content
-- ---------------------------------------------------------------------------
create table public.retreats (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  title text not null check (char_length(title) between 1 and 140),
  summary text not null check (char_length(summary) between 1 and 600),
  location text not null default '' check (char_length(location) <= 140),
  duration text not null default '' check (char_length(duration) <= 140),
  group_size text not null default '' check (char_length(group_size) <= 140),
  status public.publication_status not null default 'draft',
  confirmation public.confirmation_state not null default 'proposed',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.retreats enable row level security;

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  title text not null check (char_length(title) between 1 and 140),
  summary text not null check (char_length(summary) between 1 and 600),
  status public.publication_status not null default 'draft',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.experiences enable row level security;

create table public.practitioners (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  name text not null check (char_length(name) between 1 and 140),
  role text not null check (char_length(role) between 1 and 140),
  summary text not null default '' check (char_length(summary) <= 800),
  website_url text check (website_url is null or website_url ~ '^https://'),
  approval public.approval_state not null default 'proposed',
  is_visible boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.practitioners enable row level security;

create policy "Published retreats are public"
  on public.retreats for select to anon, authenticated
  using (status = 'published' or (select private.is_admin()));
create policy "Admins manage retreats"
  on public.retreats for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Published experiences are public"
  on public.experiences for select to anon, authenticated
  using (status = 'published' or (select private.is_admin()));
create policy "Admins manage experiences"
  on public.experiences for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Visible practitioners are public"
  on public.practitioners for select to anon, authenticated
  using (is_visible or (select private.is_admin()));
create policy "Admins manage practitioners"
  on public.practitioners for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- private.is_admin() is called inside policies that anon also evaluates.
grant usage on schema private to anon;
grant execute on function private.is_admin() to anon;

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger enquiries_touch before update on public.enquiries
  for each row execute function private.touch_updated_at();
create trigger retreats_touch before update on public.retreats
  for each row execute function private.touch_updated_at();
create trigger experiences_touch before update on public.experiences
  for each row execute function private.touch_updated_at();
create trigger practitioners_touch before update on public.practitioners
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Public enquiry submission
-- ---------------------------------------------------------------------------
-- The only way a visitor can write to the database. Runs as the function owner
-- so the enquiries table itself stays closed to the anon role.
create or replace function public.submit_enquiry(
  p_type public.enquiry_type,
  p_name text,
  p_email text,
  p_phone text default null,
  p_country text default null,
  p_timing text default null,
  p_participants integer default null,
  p_message text default null,
  p_consent_contact boolean default false,
  p_consent_updates boolean default false,
  p_source_path text default null,
  p_ip_hash text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_name text := btrim(coalesce(p_name, ''));
begin
  if p_consent_contact is not true then
    raise exception 'consent_required' using errcode = 'P0001';
  end if;
  if v_name = '' or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'invalid_input' using errcode = 'P0001';
  end if;

  -- Rate limits. Counts only, no personal data leaves the function.
  if p_ip_hash is not null and (
    select count(*) from public.enquiries e
    where e.ip_hash = p_ip_hash and e.created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  if (
    select count(*) from public.enquiries e
    where lower(e.email) = v_email and e.created_at > now() - interval '1 hour'
  ) >= 3 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  -- Global ceiling protects against a flood that rotates addresses.
  if (
    select count(*) from public.enquiries e
    where e.created_at > now() - interval '1 hour'
  ) >= 120 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  insert into public.enquiries (
    type, name, email, phone, country, timing, participants, message,
    consent_contact, consent_updates, source_path, ip_hash
  ) values (
    p_type,
    left(v_name, 120),
    left(v_email, 254),
    nullif(left(btrim(coalesce(p_phone, '')), 40), ''),
    nullif(left(btrim(coalesce(p_country, '')), 80), ''),
    nullif(left(btrim(coalesce(p_timing, '')), 200), ''),
    p_participants,
    nullif(left(btrim(coalesce(p_message, '')), 4000), ''),
    true,
    coalesce(p_consent_updates, false),
    nullif(left(btrim(coalesce(p_source_path, '')), 200), ''),
    nullif(left(coalesce(p_ip_hash, ''), 128), '')
  )
  returning id into v_id;

  return v_id;
end;
$$;
revoke all on function public.submit_enquiry(
  public.enquiry_type, text, text, text, text, text, integer, text, boolean, boolean, text, text
) from public;
grant execute on function public.submit_enquiry(
  public.enquiry_type, text, text, text, text, text, integer, text, boolean, boolean, text, text
) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin metrics (counts only)
-- ---------------------------------------------------------------------------
create or replace function public.enquiry_metrics()
returns json
language sql
stable
security invoker
set search_path = ''
as $$
  select json_build_object(
    'total', (select count(*) from public.enquiries),
    'last_7_days', (select count(*) from public.enquiries where created_at > now() - interval '7 days'),
    'last_30_days', (select count(*) from public.enquiries where created_at > now() - interval '30 days'),
    'by_status', coalesce((
      select json_object_agg(status, n) from (
        select status, count(*) as n from public.enquiries group by status
      ) s
    ), '{}'::json),
    'by_type', coalesce((
      select json_object_agg(type, n) from (
        select type, count(*) as n from public.enquiries group by type
      ) t
    ), '{}'::json)
  );
$$;
revoke all on function public.enquiry_metrics() from public, anon;
grant execute on function public.enquiry_metrics() to authenticated;

-- ---------------------------------------------------------------------------
-- Table privileges (row level security still applies on top of these)
-- ---------------------------------------------------------------------------
revoke all on public.enquiries, public.enquiry_notes, public.admins from anon;
grant select on public.retreats, public.experiences, public.practitioners to anon;
grant select, update, delete on public.enquiries to authenticated;
grant select, insert, delete on public.enquiry_notes to authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.retreats, public.experiences, public.practitioners to authenticated;

-- ---------------------------------------------------------------------------
-- Seed content. Everything here is proposed, not confirmed.
-- ---------------------------------------------------------------------------
insert into public.retreats (slug, title, summary, location, duration, group_size, status, confirmation, sort_order)
values (
  'malta',
  'Three days in Malta',
  'A proposed three-day retreat of yoga, breath, meditation and sound, held in a small group. Dates, venue and price are not yet confirmed.',
  'Malta (venue to be confirmed)',
  'Three days (proposed)',
  'Small group (number to be confirmed)',
  'published',
  'proposed',
  1
) on conflict (slug) do nothing;

insert into public.experiences (slug, title, summary, status, sort_order) values
  ('yoga', 'Yoga', 'Steady, breath-led practice taught in classes, private sessions and small groups.', 'published', 1),
  ('sound', 'Sound journeys', 'Time to lie back and listen while resonant instruments are played live.', 'published', 2),
  ('meditation', 'Meditation', 'Simple guided practices for settling attention and resting in stillness.', 'published', 3),
  ('breathwork', 'Breathwork', 'Pranayama, the breathing practices of yoga, introduced gradually and gently.', 'published', 4)
on conflict (slug) do nothing;

insert into public.practitioners (slug, name, role, summary, website_url, approval, is_visible, sort_order) values
  ('founder', 'STHIRA founder', 'Founder and lead yoga teacher',
   'Leads the yoga at the centre of every STHIRA class, private session and retreat. A full introduction will be published before launch.',
   null, 'approved', true, 1),
  ('george-attard', 'George Attard', 'Sound practitioner, Anāhata with George',
   'George runs Anāhata with George, his own independent sound practice. STHIRA hopes to work with him on sound journeys. This collaboration is proposed and subject to his approval.',
   'https://anahatawithgeorge.com', 'proposed', true, 2),
  ('olgica', 'Olgica', 'Meditation and pranayama',
   'Proposed collaborator for meditation and breathing practices. This involvement has not been confirmed.',
   null, 'proposed', true, 3)
on conflict (slug) do nothing;
