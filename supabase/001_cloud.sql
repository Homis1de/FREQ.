-- FREQ v0.6: private per-user cloud preferences and library snapshots.
-- Run in a new Supabase project's SQL Editor. Safe to rerun.
begin;
create table if not exists public.freq_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object'),
  updated_at timestamptz not null default now()
);
create table if not exists public.freq_library (
  user_id uuid primary key references auth.users(id) on delete cascade,
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 8000000),
  updated_at timestamptz not null default now()
);
alter table public.freq_preferences enable row level security;
alter table public.freq_library enable row level security;
revoke all on public.freq_preferences, public.freq_library from public, anon, authenticated;
grant select, insert, update, delete on public.freq_preferences, public.freq_library to authenticated;
drop policy if exists freq_preferences_owner on public.freq_preferences;
create policy freq_preferences_owner on public.freq_preferences for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists freq_library_owner on public.freq_library;
create policy freq_library_owner on public.freq_library for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
commit;
