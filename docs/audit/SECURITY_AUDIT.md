# Security-Audit – FIGHTER (Phase 1)

Stand: 13.12.2026 · Grundlage: Repository `main` (Stand nach den Commits vom 13.12.), statische Prüfung.
Keine Geheimnisse werden hier wiedergegeben. Live-Infrastruktur (Supabase-Dashboard, RLS-Policies in der
Datenbank, Stripe, Vercel, App Store Connect) war **nicht** zugänglich.

Legende: **[V]** verifiziert im Code/Repo · **[A]** Annahme, muss in Supabase/Dashboard bestätigt werden

| # | Schwere | Befund | Beleg |
|---|---|---|---|
| S1 | **Critical** | `broadcast-push` prüft den Aufrufer nicht. Jeder, der den öffentlichen anon-Key hat (steht im Web-Bundle), kann an **alle** Nutzer eine beliebige Push-Nachricht schicken (Phishing, Spam). `verify_jwt` (Standard) akzeptiert den anon-Key als gültiges JWT. | [V] `supabase/functions/broadcast-push/index.ts` Z. 59–90: kein `/auth/v1/user`, keine Admin-Prüfung |
| S2 | **Critical** | `send-push` nimmt `recipientUserId`, `title`, `body` vom Aufrufer ohne Prüfung an → beliebige Push-Nachricht an jeden einzelnen Nutzer. | [V] `send-push/index.ts` Z. 60–76 |
| S3 | **Critical** | `service_role`-Schlüssel war laut `PROJEKTSTAND.md` am 3./4.8.2026 im Live-Bundle und liegt in **11 Commits** der Git-History (Marker aus `scripts/check-integrity.js` in `git log -S` gezählt). Ob er seitdem rotiert wurde, ist nicht belegt. Wer ihn hat, umgeht alle RLS-Regeln. | [V] History-Treffer 03.–04.08.2026 · [A] Rotationsstatus |
| S4 | **High** | `compress-existing-photos` und `rank-check` ohne Aufrufer-Prüfung: Jeder mit anon-Key kann Massen-Schreibvorgänge mit service_role bzw. Rang-Pushes an alle auslösen. | [V] je `index.ts`, keine Auth-Abfrage |
| S5 | **High** | Präzise GPS-Koordinaten (`lat`,`lon`) **aller** Nutzer werden an jeden eingeloggten Client geladen (bis 2000 Profile). Standort ist über die API auslesbar, auch wenn die App nur „35 km“ anzeigt. | [V] `src/profileLoad.js` `LIST_FIELDS`/`CARD_FIELDS` enthalten `lat,lon`; `App.js` `loadAllProfiles` `limit=2000` |
| S6 | **High** | Profil-Detail lädt `profiles?id=eq.<fremde id>&select=*`. Wenn RLS/Spaltenrechte das zulassen, sind fremde `push_token`, ggf. weitere interne Felder lesbar. | [V] `App.js` ~Z. 2866 · [A] Spaltenrechte |
| S7 | **High** | Events dürfen laut Projektnotiz von **jedem** eingeloggten Nutzer per API angelegt werden (`events_insert: auth.uid() IS NOT NULL`); Admin-Knopf nur im UI versteckt. | [A] Policy laut `PROJEKTSTAND.md`, nicht im Repo versioniert |
| S8 | **High** | RLS-Policies sind **nicht** im Repository versioniert (nur 7 Migrationsdateien, keine `CREATE POLICY` für Kern-Tabellen). Autorisierung ist dadurch nicht überprüfbar und nicht reproduzierbar. | [V] `supabase/migrations/` |
| S9 | **High** | Admin-Erkennung im Client per fester ID (`ADMIN_ID`); serverseitig nur in `admin-proxy`, `send-email`, `check-photos`. Andere Admin-Aktionen (z. B. Gym-Bearbeitung in `GymDetailScreen.js`, Event löschen) laufen direkt gegen die REST-API mit Nutzer-Token und hängen vollständig an RLS. | [V] `src/constants.js`, `GymDetailScreen.js` PATCH `gyms` · [A] RLS |
| S10 | Medium | Blockieren ist nur lokal (`localStorage fighter_blocked`): Blockierte können weiter schreiben, Fight Requests senden und das Profil sehen. | [V] `App.js` Z. 283 |
| S11 | Medium | Account-Löschung im Client: löscht `swipes`/`matches`/`profiles` mit `session.userId`, löscht **nicht** den Auth-Nutzer, Storage-Fotos, Nachrichten, Bewertungen, Kommentare. Je nach Verhältnis `profiles.id`/`user_id` greifen die Filter ggf. ins Leere. Apple verlangt vollständige Löschung. | [V] `App.js` `deleteAccountFlow` · [A] id-Verhältnis |
| S12 | Medium | Kein Rate-Limiting oder Spam-Schutz für Nachrichten, Likes, Rezensionen, Fight Requests (alles direkte REST-Schreibzugriffe). | [V] keine entsprechende Logik in Code/Functions |
| S13 | Medium | Login-Token (Access/Refresh) in `localStorage` (`fighter_v5`) – bei XSS auslesbar. React escaped standardmäßig; `dangerouslySetInnerHTML` kommt in src/ 2-mal vor. | [V] `App.js` Z. 635/689 |
| S14 | Medium | Abhängigkeiten: `npm audit` meldet 91 Schwachstellen (7 critical, 30 high), überwiegend in Build-Tooling (`react-scripts` 5, `tar`, `shell-quote`, `cross-spawn`) und über `@capacitor/cli` (`tar`). Nicht alles landet im ausgelieferten Bundle. | [V] `npm audit` am 13.12.2026 |
| S15 | Medium | `create-checkout` prüft nicht, ob ein Event abgelaufen oder voll ist (Client-Prüfung reicht nicht). | [V] `create-checkout/index.ts` |
| S16 | Low | anon-Key zusätzlich hart in `src/GymDetailScreen.js` (statt aus `constants.js`). Öffentlich per Design, aber doppelt gepflegt. | [V] |
| S17 | Low | Private/fremde Dateien im Repo: `Einschreibeschlüssel.pdf` (Uni-Zugangsschlüssel), alte Kopien `App-2.js`, `App-3.js`, `App_fixed.js`, `.DS_Store`, ZIP-Paket. Ob das Repo öffentlich ist, konnte nicht geprüft werden. | [V] `git ls-files` · [A] Sichtbarkeit |
| S18 | Low | Stripe-Webhook: Signaturprüfung vorhanden und getestet (positiv). | [V] `stripe-webhook/logic.js`, `src/stripeWebhook.test.js` |

## Positiv
- `admin-proxy`, `send-email`, `check-photos`, `create-checkout`, `credit-referral`, `nearby-event-push` prüfen den Login serverseitig.
- `npm run check:integrity` verhindert den service_role-Schlüssel im Client-Code.
- Stripe-Webhook mit Signaturprüfung und Tests.

## Nicht geprüft (kein Zugang)
RLS-Policies und Spaltenrechte in der Live-DB, Storage-Bucket-Policies, Supabase-Auth-Einstellungen (Passwortregeln, E-Mail-Bestätigung, Rate-Limits), Vercel-Header (CSP, HSTS), Stripe-Live-Konfiguration, ob das GitHub-Repo öffentlich ist.
