# Datenbank-Audit – FIGHTER (Phase 1)

Stand: 13.12.2026. **Wichtig:** Das Live-Schema (Tabellen, Indizes, Policies, Trigger, RPCs) war nicht zugänglich.
Alles unten ist aus dem Client-Code und den 7 Migrationsdateien abgeleitet. [V] = im Repo belegt, [A] = Annahme.

## Tabellen, die der Code benutzt [V]
profiles, swipes, matches, messages, events, event_participants, memberships (Monatsbeitrag), gyms, gym_logos,
gym_ratings, gym_comments, photo_checks, admin_messages, equipment/supplements/reward-Tabellen, event_push_log (neu, Migration 17).

## Befunde

| # | Schwere | Befund |
|---|---|---|
| D1 | **High** | Schema und RLS sind nicht versioniert. Nur `01,02,03,14,15,16,17` liegen als Migrationen vor; die Basistabellen fehlen. Ein Neuaufbau (Staging, Restore-Test) ist aus dem Repo nicht möglich. **Vorschlag:** `supabase db dump --schema-only` (nur Struktur, keine Daten) einchecken. |
| D2 | **High** | Kein Paging: `profiles … limit=2000` (Matching, Rangliste) und `gym_ratings` komplett (`loadGymRatings` lädt **alle** Bewertungen aller Gyms). Skaliert linear mit Nutzerzahl und überträgt unnötige Daten. [V] |
| D3 | High | Standort-Berechnung im Client über alle Profile. Für Umkreis-Suche (Matching, Event-Push) wäre eine serverseitige Abfrage nötig. PostGIS ist **nicht** zwingend: eine RPC mit Bounding-Box auf `lat/lon` + Index reicht bei der aktuellen Größe. [V] |
| D4 | Medium | `gym_ratings`/`gym_comments` hängen an `gym_key` (Text) statt an `gyms.id`. Keine Fremdschlüssel → verwaiste Bewertungen möglich, Umbenennung eines Gyms kann Bewertungen „verlieren“. [V] |
| D5 | Medium | Upsert der Gym-Bewertung im Client (erst SELECT, dann PATCH/POST) → Doppelte bei schnellem Doppelklick, falls kein UNIQUE(user_id, gym_key) existiert. [V Code] [A Constraint] |
| D6 | Medium | Event-Teilnehmerzahlen: pro Event eine eigene Abfrage (`Promise.all(data.map(...))`) → N+1-Muster. [V] |
| D7 | Medium | Chat per Polling (`setInterval` in `ChatOverlay.js`) statt Realtime → viele Anfragen pro offenem Chat. [V] |
| D8 | Low | `events.created_at`-Default nachträglich gesetzt; ältere Events haben identische Zeitstempel (dokumentiert). [V] |

## Vorgeschlagene, nicht-destruktive Migrationen (nur Vorschlag, nichts ausgeführt)
```sql
-- Indizes (IF NOT EXISTS, ändern keine Daten)
create index if not exists idx_messages_match_created on messages(match_id, created_at desc);
create index if not exists idx_swipes_swiper on swipes(swiper_id);
create index if not exists idx_matches_a on matches(profile_a_id);
create index if not exists idx_matches_b on matches(profile_b_id);
create index if not exists idx_event_participants_event on event_participants(event_id);
create index if not exists idx_gym_ratings_key on gym_ratings(gym_key);
create index if not exists idx_gym_comments_key on gym_comments(gym_key, created_at desc);
create index if not exists idx_profiles_user_id on profiles(user_id);
-- Eindeutigkeit einer Bewertung je Nutzer und Gym (vorher auf Duplikate prüfen!)
-- select user_id, gym_key, count(*) from gym_ratings group by 1,2 having count(*)>1;
-- create unique index if not exists uq_gym_ratings_user_gym on gym_ratings(user_id, gym_key);
-- Events nur für Admin anlegbar (aus PROJEKTSTAND.md)
-- drop policy if exists events_insert on events;
-- create policy events_insert on events for insert with check (auth.uid() = '<ADMIN_UUID>'::uuid);
```
Vor jedem Index in Produktion: Spaltennamen gegen das Live-Schema prüfen.
