-- ============================================================
--  18a) STANDORT-DATENSCHUTZ, Teil A (nur hinzufuegen, nichts entziehen)
-- ============================================================
--
-- WARUM: Bisher bekam jedes Handy die GENAUEN GPS-Koordinaten aller Nutzer.
-- Ab jetzt holt die App fremde Standorte nur noch ungefaehr (Raster ~5 km)
-- ueber diese Funktionen. Den eigenen Standort liefert my_location().
--
-- Dieser Teil A aendert KEINE Daten, Tabellen oder Policies. Er legt nur
-- drei Lese-Funktionen an. Mehrfaches Ausfuehren schadet nicht.
--
-- Teil B (Spaltenrechte fuer lat/lon/push_token entziehen) kommt ERST,
-- wenn die neue iOS-Version live ist - sonst bricht die alte App.
-- ============================================================

-- Ungefaehre Standorte fuer eine Liste von Profil-IDs (nur eingeloggte Nutzer)
create or replace function public.coarse_locations(ids text[])
returns table(id text, lat double precision, lon double precision)
language sql stable security definer set search_path = public as $$
  select p.id::text,
         (round(p.lat::numeric / 0.05) * 0.05)::double precision,
         (round(p.lon::numeric / 0.05) * 0.05)::double precision
  from public.profiles p
  where p.id::text = any(ids)
    and p.lat is not null and p.lon is not null
    and coalesce(p.banned, false) = false
  limit 3000
$$;
revoke all on function public.coarse_locations(text[]) from public, anon;
grant execute on function public.coarse_locations(text[]) to authenticated;

-- Eigener genauer Standort (nur die eigene Zeile, per auth.uid())
create or replace function public.my_location()
returns table(lat double precision, lon double precision, location_source text)
language sql stable security definer set search_path = public as $$
  select p.lat::double precision, p.lon::double precision, p.location_source::text
  from public.profiles p
  where p.user_id::text = auth.uid()::text
  limit 1
$$;
revoke all on function public.my_location() from public, anon;
grant execute on function public.my_location() to authenticated;

-- Punkte fuer den Globus (auch ohne Login sichtbar): grob gerundet, mit Stadt
create or replace function public.globe_points()
returns table(lat double precision, lon double precision, city text)
language sql stable security definer set search_path = public as $$
  select case when p.lat is null then null else (round(p.lat::numeric / 0.05) * 0.05)::double precision end,
         case when p.lon is null then null else (round(p.lon::numeric / 0.05) * 0.05)::double precision end,
         p.city::text
  from public.profiles p
  where coalesce(p.banned, false) = false
$$;
revoke all on function public.globe_points() from public;
grant execute on function public.globe_points() to anon, authenticated;

-- Kontrolle: muss 3 Zeilen zeigen
select proname from pg_proc where proname in ('coarse_locations','my_location','globe_points');
