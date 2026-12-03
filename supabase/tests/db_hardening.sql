-- SQL test for 20261111000000_db_hardening.sql on a plain local Postgres 16.
-- Run as in the header of supabase/tests/learner_state.sql (initdb as the
-- postgres user, stub.sql, every migration twice), then:
--   psql ... -v ON_ERROR_STOP=1 -f supabase/tests/db_hardening.sql
-- stub.sql has no handle_new_user and no profiles policies (both live in the
-- dashboard on production); the migration needs the function, so before the
-- migrations run once:
--   create function public.handle_new_user() returns trigger language plpgsql as $$ begin return new; end $$;
-- Every check raises an exception when it fails; the last line prints "ok".

\set A '''aaaaaaaa-0000-4000-8000-000000000041'''
\set B '''aaaaaaaa-0000-4000-8000-000000000042'''

reset role;
delete from auth.users where id in (:A, :B);
insert into auth.users (id) values (:A), (:B);
insert into public.profiles (id, agreed_to_privacy_policy, privacy_agreed_at) values
  (:A, true, '2026-11-01T09:00:00Z'), (:B, null, null);
alter table public.profiles enable row level security;
drop policy if exists "test: select own" on public.profiles;
create policy "test: select own" on public.profiles for select to authenticated using (auth.uid() = id);
grant select, update on public.profiles to authenticated;

-- anon has no table rights at all.
set role anon;
do $$ begin
  perform count(*) from public.profiles;
  raise exception 'anon can read profiles';
exception when insufficient_privilege then null;
end $$;

set role authenticated;
select set_config('request.jwt.claim.sub', :A, false);

-- Ordinary fields of one's own row stay writable (xp is still self-reported).
update public.profiles set display_name = 'A', xp = 10 where id = :A;
-- Another learner's row is not touched.
do $$ declare n int; begin
  update public.profiles set xp = 5 where id = 'aaaaaaaa-0000-4000-8000-000000000042';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'updated another learner''s profile'; end if;
end $$;
-- Consent time is set once, consent is not withdrawn, id is immutable.
do $$ begin
  update public.profiles set privacy_agreed_at = now() where id = 'aaaaaaaa-0000-4000-8000-000000000041';
  raise exception 'consent time rewritten';
exception when raise_exception then
  if sqlerrm = 'consent time rewritten' then raise; end if;
end $$;
do $$ begin
  update public.profiles set agreed_to_privacy_policy = false where id = 'aaaaaaaa-0000-4000-8000-000000000041';
  raise exception 'consent withdrawn';
exception when raise_exception then
  if sqlerrm = 'consent withdrawn' then raise; end if;
end $$;
do $$ begin
  update public.profiles set id = 'aaaaaaaa-0000-4000-8000-000000000042' where id = 'aaaaaaaa-0000-4000-8000-000000000041';
  raise exception 'id changed';
exception when raise_exception or unique_violation then
  if sqlerrm = 'id changed' then raise; end if;
end $$;

-- A learner without consent records it once (the Google sign-in path in App.tsx).
select set_config('request.jwt.claim.sub', :B, false);
update public.profiles set agreed_to_privacy_policy = true, privacy_agreed_at = now()
  where id = :B and privacy_agreed_at is null;
reset role;
do $$ begin
  if (select privacy_agreed_at from public.profiles where id = 'aaaaaaaa-0000-4000-8000-000000000042') is null then
    raise exception 'first consent not recorded';
  end if;
end $$;

-- The old two-argument join_class is gone, the code-only one stays.
do $$ begin
  if to_regprocedure('public.join_class(text,text)') is not null then raise exception 'old join_class still there'; end if;
  if to_regprocedure('public.join_class(text)') is null then raise exception 'join_class(text) missing'; end if;
end $$;

reset role;
drop policy "test: select own" on public.profiles;
delete from auth.users where id in (:A, :B);
select 'ok';
