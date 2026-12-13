-- ============================================================
--  17) EVENT-PUSH: "Ein Event in deiner Naehe" nur einmal pro Event
-- ============================================================
--
-- WARUM: Die neue Edge Function nearby-event-push merkt sich hier, fuer
-- welches Event sie schon benachrichtigt hat. So kann niemand dieselbe
-- Push-Nachricht mehrfach ausloesen.
--
-- Nur die Edge Function (service role) schreibt hier. RLS ist an und es
-- gibt absichtlich KEINE Policy: normale Nutzer koennen die Tabelle weder
-- lesen noch beschreiben. event_id ist text, damit es zu jeder Art von
-- events.id passt (uuid oder Zahl).
--
-- SO FUEHRST DU DAS AUS:
--   Supabase-Dashboard -> SQL Editor -> New query -> einfuegen -> Run.
--   Mehrfaches Ausfuehren schadet nicht. Bestehende Tabellen und Daten
--   werden nicht veraendert.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.event_push_log (
  event_id text PRIMARY KEY,
  sent_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.event_push_log ENABLE ROW LEVEL SECURITY;

-- Kontrolle: muss eine Zeile mit "event_push_log" zeigen.
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name = 'event_push_log';
