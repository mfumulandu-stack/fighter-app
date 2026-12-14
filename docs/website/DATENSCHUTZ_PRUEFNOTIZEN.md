# Datenschutzerklärung 2.0 – Prüfnotizen

Die Quelle ist der Entwurf des Inhabers vom 14.12.2026. Veröffentlicht wird er als `website/src/legal/datenschutz.de.mjs` unter `/datenschutz/`. `/datenschutz.html`, das z. B. im App-Store-Eintrag verlinkt ist, leitet dorthin weiter. Alle Platzhalter aus dem Entwurf wurden anhand von Code und Dashboards ersetzt oder allgemein formuliert. `check.mjs` verhindert, dass offene Platzhalter veröffentlicht werden.

## Im Code bzw. Dashboard geprüft (14.12.2026)
| Aussage | Quelle |
|---|---|
| Supabase-Datenbank in EU-West (Irland, eu-west-1) | Supabase → Settings → General |
| Login per E-Mail/Passwort sowie Apple und Google | `AuthScreen.js` (`signInWithProvider('apple'/'google')`) |
| Push über Apple Push Notification Service | Edge Functions `send-push`, `broadcast-push`, `nearby-event-push`, `rank-check` (APNS-Secrets) |
| Resend für E-Mails | Edge Function `send-email`, Secret `RESEND_API_KEY` |
| Stripe für Tickets und Mitgliedschaften | `create-checkout`, `stripe-webhook`, Stripe-Secrets |
| Sightengine wird **nicht** genutzt | kein `SIGHTENGINE_*`-Secret gesetzt. Es läuft nur die eigene Duplikatprüfung (`check-photos`) |
| IP-Ortung über ipapi.co / ip-api.com | `src/appData.js` `getLocationByIP` |
| Gerätestandort nur mit Freigabe | `navigator.geolocation` in `App.js` und `CityPicker.js` |
| Andere sehen gerundete Standorte (etwa 5 km) | `src/locationPrivacy.js`, SQL 18a |
| Google Fonts in der Web-App | `public/index.html` |
| Umfang der Kontolöschung | SQL `delete_account_data` (Migration 21), Edge Function `delete-account` |
| Ab 18 Jahren | AGB in der App |
| Keine Analyse- oder Tracking-Dienste | kein Analytics im Code, Website ohne Cookies |

## Offen (bitte klären, die Erklärung bleibt bis dahin korrekt, aber allgemein)
1. **Auftragsverarbeitungsverträge (AVV/DPA):** Bei Supabase, Vercel und Resend im jeweiligen Dashboard abschließen bzw. bestätigen. Die Erklärung sagt, dass sie nach Art. 28 DSGVO bestehen.
2. **SQL `18_location_privacy_b.sql` ausführen** (nach der iOS-Freigabe 1.25). Erst danach sind genaue Koordinaten auch technisch nicht mehr direkt über die API abrufbar. Die Erklärung beschreibt diesen Zielzustand.
3. **Google Fonts in der Web-App selbst hosten**, wie es die Website schon tut. Dann den Abschnitt in §16 streichen.
4. **support@fighterapp.de:** prüfen, ob das Postfach empfängt (aktiv bestätigt ist `junior.landu@fighterapp.de`).
5. **App-interne Datenschutztexte** (Modal in `App.js` und `AuthScreen.js`, `public/datenschutz.html`) noch auf Stand Mai 2026 mit Gmail-Adresse: durch einen Link auf `https://www.fighterapp.de/datenschutz/` ersetzen.
6. Optional: rechtliche Prüfung durch eine Fachperson.
