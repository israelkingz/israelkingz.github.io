-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- The website can only INSERT rows (row-level security); reading data requires your dashboard login.

create extension if not exists pgcrypto;

-- 2027 Mentorship Membership registrations
create table if not exists public.mentorship_registrations (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  cohort           text not null default '2027',
  first_name       text not null check (length(first_name) between 1 and 100),
  last_name        text not null check (length(last_name) between 1 and 100),
  gender           text not null check (gender in ('Male', 'Female', 'Prefer not to say')),
  email            text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone            text not null check (length(phone) between 5 and 30),
  whatsapp         text not null check (length(whatsapp) between 5 and 30),
  academic_status  text not null check (academic_status in ('Undergraduate', 'BSc', 'MSc', 'PhD')),
  residence        text not null check (residence in ('Nigeria', 'Outside Nigeria')),
  career_path      text not null check (length(career_path) <= 200),
  about            text not null check (length(about) <= 5000),
  motivation       text not null check (length(motivation) <= 5000),
  goal_1           text not null check (length(goal_1) <= 500),
  goal_2           text not null check (length(goal_2) <= 500),
  goal_3           text not null check (length(goal_3) <= 500),
  commitment       boolean not null default false,
  fee_due          text not null,
  -- Managed by you from the dashboard
  payment_status   text not null default 'pending' check (payment_status in ('pending', 'paid', 'verified', 'refunded')),
  admin_notes      text
);

-- Speaking invitations
create table if not exists public.speaking_invitations (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (length(name) between 1 and 200),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  event       text not null check (length(event) <= 300),
  event_date  date,
  format      text check (length(format) <= 100),
  location    text check (length(location) <= 200),
  message     text check (length(message) <= 5000),
  status      text not null default 'new' check (status in ('new', 'replied', 'accepted', 'declined'))
);

-- Contact messages and mentoring session requests
create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  form_type   text not null check (form_type in ('contact', 'mentoring_request')),
  name        text not null check (length(name) between 1 and 200),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  category    text check (length(category) <= 200),
  message     text not null check (length(message) <= 5000),
  status      text not null default 'new' check (status in ('new', 'replied', 'closed'))
);

create index if not exists mentorship_registrations_created_idx on public.mentorship_registrations (created_at desc);
create index if not exists mentorship_registrations_email_idx on public.mentorship_registrations (lower(email));
create index if not exists speaking_invitations_created_idx on public.speaking_invitations (created_at desc);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

-- Row-level security: the public (anon) key may insert new rows only.
alter table public.mentorship_registrations enable row level security;
alter table public.speaking_invitations enable row level security;
alter table public.contact_messages enable row level security;

drop policy if exists "website can register" on public.mentorship_registrations;
create policy "website can register" on public.mentorship_registrations
  for insert to anon
  with check (payment_status = 'pending' and admin_notes is null);

drop policy if exists "website can invite" on public.speaking_invitations;
create policy "website can invite" on public.speaking_invitations
  for insert to anon
  with check (status = 'new');

drop policy if exists "website can message" on public.contact_messages;
create policy "website can message" on public.contact_messages
  for insert to anon
  with check (status = 'new');

grant insert on public.mentorship_registrations, public.speaking_invitations, public.contact_messages to anon;

-- Handy summary for the dashboard (not exposed to the website)
create or replace view public.registration_summary
with (security_invoker = true) as
select
  cohort,
  count(*)                                              as total,
  count(*) filter (where residence = 'Nigeria')         as nigeria,
  count(*) filter (where residence = 'Outside Nigeria') as international,
  count(*) filter (where payment_status = 'pending')    as awaiting_payment,
  count(*) filter (where payment_status in ('paid', 'verified')) as paid
from public.mentorship_registrations
group by cohort;

revoke all on public.registration_summary from anon;
