-- ============================================================
--  15) EVENTS: Zeitpunkt der Schaltung (created_at)
-- ============================================================
--
-- WARUM: Die neuesten Events sollen in der App und im Admin ganz oben
-- stehen. Dafuer muss jedes Event wissen, wann es geschaltet wurde.
-- Gibt es die Spalte schon, passiert hier nichts (IF NOT EXISTS).
--
-- Bereits vorhandene Events bekommen als Zeitpunkt "jetzt" - sie sind
-- untereinander also gleich alt und bleiben nach Termin sortiert. Jedes
-- ab jetzt angelegte Event ist neuer und steht oben.
--
-- SO FUEHRST DU DAS AUS:
--   Supabase-Dashboard -> SQL Editor -> New query -> einfuegen -> Run.
--   Mehrfaches Ausfuehren schadet nicht.
-- ============================================================

ALTER TABLE events
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

-- Kontrolle: muss eine Zeile mit "created_at" zeigen.
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'events' AND column_name = 'created_at';
