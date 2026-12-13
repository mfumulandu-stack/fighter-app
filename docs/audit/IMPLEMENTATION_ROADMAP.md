# Umsetzungsplan (Vorschlag, wartet auf Freigabe)

Aufwand: S = < 1 Tag · M = 1–3 Tage · L = > 3 Tage

## Stufe 0 – Sofort (Critical)
| Aufgabe | Aufwand | Abnahmekriterium |
|---|---|---|
| `broadcast-push`, `send-push`, `rank-check`, `compress-existing-photos` absichern (Login + Admin bzw. Beziehung Absender↔Empfänger prüfen) | S–M | Aufruf mit anon-Key → 401/403; Test je Funktion |
| Status des service_role-Schlüssels klären, ggf. Rotation nach Anleitung in `PROJEKTSTAND.md` | S (du, im Dashboard) | alter Schlüssel liefert 401 |
| Repo-Sichtbarkeit prüfen; privates PDF und Altkopien entfernen | S | `git ls-files` ohne private Dateien |

## Stufe 1 – Sicherheit & Datenschutz (High)
| Aufgabe | Aufwand | Abnahme |
|---|---|---|
| Schema + RLS als Migration einchecken (`db dump --schema-only`) | S | Staging lässt sich aus Repo aufbauen |
| Standort: `lat/lon` nicht mehr an Clients; Entfernung per RPC (gerundet) | M | API-Antwort ohne fremde Koordinaten |
| `select=*` bei fremden Profilen durch feste Feldliste ersetzen | S | kein `push_token` in Antworten |
| Events-Insert nur Admin (Policy) | S | Nicht-Admin-INSERT → 403 |
| Account-Löschung über Edge Function (Auth-User, Storage, Inhalte) | M | Testkonto vollständig weg |
| Blockieren serverseitig (Tabelle `blocks` + RLS) | M | Blockierter kann nicht schreiben |

## Stufe 2 – Betrieb
GitHub Actions (Install, Tests, Build, Integrity, Undef, `npm audit` als Bericht) – S · `.env.example` + Staging-Projekt – M · Sentry (ohne Nachrichteninhalte, Tokens, Standorte) – M · Backup-/Restore-Doku und Restore-Test in isolierter Instanz – M.

## Stufe 3 – Performance & Struktur
Paging für Profile/Bewertungen, Teilnehmerzahlen per einer Abfrage, Chat per Realtime – M–L · Code-Splitting der großen Screens, 8K-Textur entfernen – M · schrittweise Feature-Module aus `App.js` (Events, Gyms, Rangliste zuerst) – L.

## Stufe 4 – Analytics & Admin
Datensparsame Ereignisse (PostHog EU oder eigene Tabelle) mit Einwilligung – M · Admin-Module, Audit-Log – L.

## Externe Dienste / Kosten (Richtwerte, vor Buchung prüfen)
Supabase Pro für Staging + Point-in-Time-Recovery (kostenpflichtig) · Sentry (Free-Tier möglich) · PostHog (Free-Tier möglich, EU-Hosting) · GitHub Actions (Free-Kontingent).

## Reihenfolge
0 → 1 → 2 (CI zuerst, damit alle weiteren Schritte automatisch geprüft werden) → 3 → 4.
