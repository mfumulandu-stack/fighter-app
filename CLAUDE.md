# CLAUDE.md – FIGHTER (fighter-app)

Kurzanleitung fuer KI-gestuetzte Arbeit an diesem Repository. Details in `docs/`.

## Projekt
Kampfsport-Matching- und Community-App fuer den DACH-Raum (fighterapp.de).
React (CRA, Inline-Styles) + Supabase (Postgres, Auth, Storage, Edge Functions) + Vercel (main -> fighterapp.de) + Capacitor iOS/Android.
Supabase-Projekt `uykdrmymjvqgebsmndme`. Grosse Hauptdatei `src/App.js`; Texte per `L('de','en','fr','es')`.

## Arbeitsweise (verbindlich)
- Aenderungen als ankerbasierte, idempotente Patch-Skripte; vor jedem Commit:
  `CI=true npm test -- --watchAll=false`, `CI=true npm run build`, `npm run check:integrity`, `npm run check:undef`.
- GitHub Actions (`.github/workflows/ci.yml`) prueft jeden Push; deployt nichts.
- Keine produktiven Datenbank-Aenderungen, Deploys von Edge Functions oder SQL ohne ausdrueckliche Freigabe.
  SQL liegt als Vorschlag in `supabase/migrations/` und wird vom Inhaber im SQL Editor ausgefuehrt.
- Keine Mock-Daten in Produktion, keine erfundenen Bewertungen/Rekorde/Nutzerzahlen.
- `src/rankOrder.js` regelt die Rangliste (seit Dez. 2026: nur nach Punkten) - nicht ersetzen.
- Chat-Protokoll-Praefixe ('⚔️ FIGHT REQUEST', '✅ FIGHT ANGENOMMEN', '❌ FIGHT ABGELEHNT', '🔄 ALTERNATIVTERMIN') nie aendern.
- Keine neuen Abhaengigkeiten oder kostenpflichtigen Dienste ohne Freigabe. Keine Secrets in Code, Logs, Doku.
- service_role-Key nie im Client. RLS nie abschalten, um Fehler zu umgehen.

## Wichtige Dokumente
- `docs/PRODUCT_ROADMAP.md` – Roadmap und geplante Features
- `docs/backlog/` – vollstaendige Feature-Spezifikationen
- `docs/audit/` (Branch technical-maturity) – technisches Audit Dez. 2026
- `docs/BACKUP_RECOVERY.md`, `docs/CI.md`, `docs/FIGHTER_2_DESIGN_SYSTEM.md`

## Geplante Features (nicht automatisch umsetzen)
- **FTR-MEDIA-001 – Profile Photo & Video Support** (P2, Ziel FIGHTER 2.1, Maerz 2027).
  Spezifikation: `docs/backlog/PROFILE_VIDEO_SUPPORT.md`. Nur nach Erfuellung der dort genannten Abhaengigkeiten und ausdruecklicher Freigabe beginnen.

## Website (website/)
Eigenständige Corporate-Website und App-Landingpage in `website/`: statisches HTML, keine Abhängigkeiten, getrennt von der App.
- Bauen/prüfen: `node website/scripts/build.mjs && node website/scripts/check.mjs`
- Texte nur in `website/src/i18n/de.mjs` + `en.mjs`; Plattformen in `website/src/config/platform.json` (Google Play nur per Flag)
- Keine erfundenen Partner, Zahlen, Bewertungen. Geplantes klar als „Geplant“/„Coming Soon“/„Konzept“ markieren
- Domains: Website soll auf (www.)fighterapp.de, Web-App läuft unter app.fighterapp.de. Die Weiterleitung alter Links (`handoffScript` in `website/scripts/build.mjs`) muss dauerhaft bleiben
- Kein Deploy, keine Domain-/DNS-/Auth-Änderung ohne Freigabe
- Doku: `docs/website/` (Architektur, Design-System, Inhalte, Deployment inkl. Rollback und Blockern, Testbericht)
