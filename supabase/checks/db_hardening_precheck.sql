-- Read-only. Run in the Supabase SQL Editor BEFORE 20261111000000_db_hardening.sql.
-- Every row must say ok = true; otherwise do not run the migration and send the result to the developer.
-- profiles and handle_new_user were created in the dashboard, not by a migration in this repo,
-- so their shape on production is checked here.
select 'table public.profiles exists' as check, to_regclass('public.profiles') is not null as ok
union all
select 'function public.handle_new_user() exists',
  exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public' and p.proname = 'handle_new_user' and p.pronargs = 0)
union all
select 'profiles.id column', exists (select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'profiles' and column_name = 'id')
union all
select 'profiles.privacy_agreed_at column', exists (select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'profiles' and column_name = 'privacy_agreed_at')
union all
select 'profiles.agreed_to_privacy_policy is boolean', exists (select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'profiles' and column_name = 'agreed_to_privacy_policy'
    and data_type = 'boolean')
union all
-- The migration drops the old join_class(text, text); the app uses it only when join_class(text) is missing.
select 'new join_class(text) exists (20261028000000_join_by_code)', to_regprocedure('public.join_class(text)') is not null
union all
select 'RLS on profiles', coalesce((select relrowsecurity from pg_class where oid = to_regclass('public.profiles')), false)
union all
-- Informational: true means the migration was already applied (running it again is harmless).
select 'already applied (info only)', exists (select 1 from pg_trigger
  where tgname = 'profiles_guard' and tgrelid = to_regclass('public.profiles'));
