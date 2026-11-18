-- Hobby Bowl M3: per-user bowls synced across devices.
-- Run once in Supabase → SQL Editor.
--
-- Access model: the browser talks to these tables directly with the signed-in
-- user's session. Row Level Security makes every row visible and writable ONLY
-- to the user who owns it. Signed-out visitors (anon) get nothing.

-- The bowl: profile (hobbies, levels), chits and draw session as one document.
create table if not exists public.bowls (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

-- "Did it!" log, one row per entry so two devices never overwrite each other's.
create table if not exists public.done_entries (
  user_id       uuid not null references auth.users (id) on delete cascade,
  id            text not null,
  user_chit_id  text not null,
  done_at       timestamptz not null,
  note          text,
  primary key (user_id, id)
);
create index if not exists done_entries_user_time on public.done_entries (user_id, done_at desc);

alter table public.bowls        enable row level security;
alter table public.done_entries enable row level security;

drop policy if exists "Users manage their own bowl" on public.bowls;
create policy "Users manage their own bowl" on public.bowls
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own done entries" on public.done_entries;
create policy "Users manage their own done entries" on public.done_entries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.bowls, public.done_entries from anon;
grant select, insert, update, delete on public.bowls, public.done_entries to authenticated;
grant select, insert, update, delete on public.bowls, public.done_entries to service_role;

-- Live sync between devices (Realtime respects the RLS policies above).
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'bowls') then
    alter publication supabase_realtime add table public.bowls;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'done_entries') then
    alter publication supabase_realtime add table public.done_entries;
  end if;
end $$;
