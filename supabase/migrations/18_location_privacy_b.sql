-- ============================================================
--  18b) STANDORT-DATENSCHUTZ, Teil B - ERST NACH NEUEM iOS-BUILD!
-- ============================================================
--
-- Entzieht anon/authenticated das direkte Lesen von lat, lon und push_token
-- in profiles. Alle anderen Spalten bleiben lesbar. Schreiben (UPDATE/INSERT)
-- wird NICHT angefasst. Daten werden nicht veraendert.
--
-- VORAUSSETZUNG: Teil A ist ausgefuehrt UND die App-Version mit
-- "Standort-Datenschutz" ist im App Store live (alte Versionen fragen lat/lon
-- noch direkt ab und wuerden dann keine Profile mehr laden).
--
-- RUECKGAENGIG (falls noetig):
--   grant select on public.profiles to anon, authenticated;
-- ============================================================

do $$
declare cols text;
begin
  select string_agg(quote_ident(column_name), ', ' order by ordinal_position)
    into cols
  from information_schema.columns
  where table_schema = 'public' and table_name = 'profiles'
    and column_name not in ('lat', 'lon', 'push_token');
  execute 'revoke select on public.profiles from anon, authenticated';
  execute format('grant select (%s) on public.profiles to anon, authenticated', cols);
end $$;

-- Kontrolle: lat/lon/push_token duerfen hier NICHT auftauchen
select grantee, column_name from information_schema.column_privileges
where table_schema = 'public' and table_name = 'profiles'
  and privilege_type = 'SELECT' and grantee in ('anon','authenticated')
  and column_name in ('lat','lon','push_token');
