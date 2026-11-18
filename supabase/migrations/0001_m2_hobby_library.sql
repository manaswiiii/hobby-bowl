-- Hobby Bowl M2: shared library of AI-generated hobbies + generation log.
-- Run once in Supabase → SQL Editor.
--
-- Access model: RLS is ON and there are NO policies, so the public
-- (publishable/anon key) can't read or write anything. Only the Next.js
-- server, using the secret key (service_role, which bypasses RLS), touches
-- these tables.

-- Generated hobbies (curated ones stay bundled with the app until M3).
create table if not exists public.hobbies (
  key         text primary key check (key ~ '^[a-z0-9-]{1,48}$'),
  name        text not null,
  emoji       text,
  aliases     text[] not null default '{}',
  source      text not null default 'generated' check (source in ('curated', 'generated')),
  reviewed    boolean not null default false,
  guide       jsonb not null,
  chits       jsonb not null,
  model       text,
  created_at  timestamptz not null default now()
);
create index if not exists hobbies_aliases_idx on public.hobbies using gin (aliases);

-- Remembered answers for inputs that didn't produce a new hobby:
-- "electric gtr" → existing key, or a rejected input (so it never costs twice).
create table if not exists public.hobby_lookups (
  input_key   text primary key,
  target_key  text,
  rejected    text,
  created_at  timestamptz not null default now()
);

-- One row per generation attempt; used for rate limiting and cost tracking.
create table if not exists public.generation_log (
  id             bigint generated always as identity primary key,
  requester      text not null,          -- salted hash of the client IP, never the raw IP
  input          text not null,
  hobby_key      text,
  status         text not null default 'started', -- started | ok | existing | rejected | failed
  input_tokens   integer,
  output_tokens  integer,
  created_at     timestamptz not null default now()
);
create index if not exists generation_log_requester_time on public.generation_log (requester, created_at desc);
create index if not exists generation_log_time on public.generation_log (created_at desc);

alter table public.hobbies        enable row level security;
alter table public.hobby_lookups  enable row level security;
alter table public.generation_log enable row level security;

revoke all on public.hobbies, public.hobby_lookups, public.generation_log from anon, authenticated;
grant select, insert, update, delete on public.hobbies, public.hobby_lookups, public.generation_log to service_role;
grant usage, select on all sequences in schema public to service_role;
