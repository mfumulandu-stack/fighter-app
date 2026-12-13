# Technisches Audit – Übersicht (Phase 1)

Stand 13.12.2026 · Prüfer: Claude (statische Analyse des Repos, Tests und Build lokal ausgeführt).
Details: [SECURITY_AUDIT](SECURITY_AUDIT.md) · [DATABASE_AUDIT](DATABASE_AUDIT.md) · [PERFORMANCE_AUDIT](PERFORMANCE_AUDIT.md) · [TECHNICAL_DEBT](TECHNICAL_DEBT.md) · [IMPLEMENTATION_ROADMAP](IMPLEMENTATION_ROADMAP.md)

## Architektur [V]
- **Frontend:** React 18 (Create React App), Inline-Styles, Design-Tokens (`designTokens.js`), ein großer Container `App.js` + ~20 ausgelagerte Komponenten/Logikmodule.
- **Backend:** Supabase (Postgres + PostgREST + Auth + Storage), 14 Edge Functions (Deno), Zugriffe direkt per `fetch` mit Nutzer-Token.
- **Zahlungen:** Stripe Checkout + Webhook mit Signaturprüfung.
- **Push:** APNs direkt aus Edge Functions (`send-push`, `broadcast-push`, `rank-check`, `nearby-event-push`).
- **Auslieferung:** Vercel (main → fighterapp.de automatisch), iOS per Capacitor 8 mit eigenem Web-Bundle; Android-Projekt vorhanden.

## Tests [V]
`CI=true npm test`: 33 Suiten, 295 Tests grün (nach den Änderungen vom 13.12.). `npm run build` erfolgreich, `check:integrity` und `check:undef` ohne Fehler. Keine E2E-, keine DB-Autorisierungs-Tests.

## Reifegrad (Einschätzung)
| Bereich | Stufe (1–5) |
|---|---|
| Funktionsumfang | 4 |
| Code-Struktur | 2 |
| Tests | 3 (Logik) / 1 (E2E, DB) |
| Sicherheit | 2 – mehrere offene Push-Funktionen, RLS unversioniert |
| Datenschutz | 2 – exakte Standorte an alle Clients, Löschung unvollständig |
| Betrieb (CI, Monitoring, Backups, Umgebungen) | 1 |

## Wichtigste Befunde
Critical: S1, S2, S3 · High: S4–S9, D1–D3, P1–P2, T1–T3 (siehe Einzelberichte).
