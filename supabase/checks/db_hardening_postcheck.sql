-- Read-only. Run AFTER 20261111000000_db_hardening.sql. Every row must say ok = true.
select 'anon has no table rights in public' as check,
  not exists (select 1 from information_schema.role_table_grants
              where grantee = 'anon' and table_schema = 'public') as ok
union all
select 'authenticated has no TRUNCATE/REFERENCES/TRIGGER',
  not exists (select 1 from information_schema.role_table_grants
              where grantee = 'authenticated' and table_schema = 'public'
                and privilege_type in ('TRUNCATE', 'REFERENCES', 'TRIGGER'))
union all
select 'trigger profiles_guard on profiles', exists (select 1 from pg_trigger
  where tgname = 'profiles_guard' and tgrelid = 'public.profiles'::regclass and not tgisinternal)
union all
select 'old join_class(text, text) removed', to_regprocedure('public.join_class(text,text)') is null
union all
select 'handle_new_user has fixed search_path', exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'handle_new_user'
    and array_to_string(p.proconfig, ',') like 'search_path=%')
union all
select 'policy "profiles: update own" exists', exists (select 1 from pg_policies
  where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles: update own');
