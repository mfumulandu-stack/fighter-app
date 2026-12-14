# FIGHTER Website – Architektur

Stand: 14.12.2026 · Branch `website` · Status: lokal fertig, **nicht deployt**.

## 1. Audit der bestehenden App (Phase 1)

| Bereich | Befund |
|---|---|
| Frontend | React (Create React App, `react-scripts`), Inline-Styles, eine große `src/App.js`, kein Router (Tabs per State) |
| Einstieg Web-App | `public/index.html` → `src/index.js` → `App` unter **https://fighterapp.de/** (Root) |
| Hosting App | Vercel, Branch `main` deployt automatisch. Produktionsadresse ist **www.fighterapp.de**, fighterapp.de leitet per 307 dorthin weiter. Eine `vercel.json` gibt es nicht. DNS und Mail liegen bei IONOS (A @ → Vercel, CNAME www → Vercel, MX/SPF/DKIM → IONOS) |
| Auth | Supabase Auth per REST. E-Mail-Bestätigung: `emailRedirectTo: 'https://fighterapp.de'` (`supabaseApi.js`, `AuthScreen.js`). OAuth im Web: `redirect_to = window.location.origin + pathname`. iOS: `de.fighterapp.app://auth-callback`. Token kommt im URL-Fragment (`#access_token=…`) auf der Root zurück |
| Links auf die Root | Einladungen `/?ref=<id>` (`growth.js`, `inviteLanding.js`), Partner-Links `/?partner=<marke>` (AdminPanel), Teilen-Links in Equipment, E-Mail-Vorlagen im AdminPanel, App-Store-Eintrag (Marketing-/Support-URL) |
| Capacitor | `capacitor.config.ts`: appId `de.fighterapp.app`, `webDir: build` (die iOS-App lädt das gebündelte Build, nicht die Domain), `limitsNavigationsToAppBoundDomains: true` |
| PWA | `public/manifest.json` mit `start_url: "/"`, `display: standalone`. Service Worker `public/sw.js` vorhanden, wird in `src/index.js` aber **abgemeldet** – also kein Offline-Cache |
| Rechtstexte | `public/agb.html`, `public/datenschutz.html`; Impressum nur in der App (Modal in `App.js`) |
| Branding | Wortmarke `assets/branding/wordmark-navy/fighter-wordmark.svg` (Barlow Condensed ExtraBold Italic), App-Icon `public/icons/*` |
| Screenshots | Echte App-Ansichten mit Demo-Daten aus der App-Store-Vorbereitung (Fight, Chat, Rangliste, Gyms, Profil) |

**Folgerung:** Die Root `https://fighterapp.de/` ist heute ein produktiver Einstiegspunkt für Login-Bestätigungen, OAuth, Einladungen, Partner-Links und installierte Home-Bildschirm-Apps. Jede Änderung an der Root ist eine Migration mit Risiko für bestehende Nutzer.

## 2. Bewertung der Architektur-Optionen

| | A: fighterapp.de = Website, /app = Web-App | B: fighterapp.de = Website, app.fighterapp.de = Web-App | C: App-URL bleibt, Website separat auf Staging |
|---|---|---|---|
| Umbau der App | hoch: CRA mit `PUBLIC_URL=/app`, alle absoluten Pfade (`/icons`, `/agb.html`, `/?ref=`), Manifest-`start_url`/`scope` | mittel: neue Domain, Supabase Site-URL + Redirect-Liste, E-Mail-Vorlagen, `emailRedirectTo` | keiner |
| Bestehende Links (`/?ref=`, `/?partner=`, `#access_token`) | brechen ohne Weiterleitungslogik | brechen ohne Weiterleitungslogik | bleiben gültig |
| Eingeloggte Web-Nutzer | bleiben (gleiche Origin) | **werden ausgeloggt** (localStorage hängt an der Origin) | unverändert |
| Installierte Home-Bildschirm-Apps | öffnen die Website statt der App | öffnen die Website statt der App | unverändert |
| Gefahr von Weiterleitungsschleifen | ja (Root ↔ /app) | gering | keine |
| Risiko | **hoch** | **mittel–hoch** | **keins** |

### Entscheidung (14.12.2026)
Gewählt ist **Option B**: Die Website kommt auf fighterapp.de und www.fighterapp.de, die Web-App läuft unter **https://app.fighterapp.de**.

Was davon bereits umgesetzt ist:
1. ✅ `app.fighterapp.de` ist im Vercel-App-Projekt eingetragen (Production), der CNAME `app` ist bei IONOS angelegt, und `https://app.fighterapp.de/**` steht in der Supabase-Redirect-Allowlist.
2. ✅ Die App-Links zeigen auf app.fighterapp.de (main f878676d): Bestätigungs-Mails, Einladungen, Partner-Links, Teilen, Admin-Mails. Die Edge Functions `create-checkout` und `smart-redirect` sind deployt.
3. ✅ Weiterleitung und Sitzungsübergabe sind in die Website eingebaut (siehe unten).
4. ⏳ Die Website als eigenes Vercel-Projekt auf Staging veröffentlichen und testen.
5. ⏳ Neuer iOS-Build mit den neuen Bestätigungs-Links.
6. ⏳ Umschalten: fighterapp.de und www.fighterapp.de vom App-Projekt auf das Website-Projekt umhängen (siehe `WEBSITE_DEPLOYMENT.md` §3).

Domain, DNS und Supabase wurden nur **ergänzt**. Bestehende Einträge sind unverändert.

### Weiterleitung alter App-Links (`handoffScript` in `build.mjs`)
Das Skript läuft nur auf der deutschen Startseite `/`, als erstes Element im `<head>`:

| Fall | Verhalten |
|---|---|
| Query-Parameter (außer `utm_*`, `fbclid`, `gclid`, `lang`): `?ref=`, `?partner=`, `?ticket=`, `?web=1`, `?globetest` … | sofort `https://app.fighterapp.de/` + gleicher Query + Fragment |
| Fragment mit `access_token=`, `type=recovery`, `error=` (Bestätigungs-Mails, Passwort-Reset, OAuth, auch von alten iOS-Builds) | sofort an die App, Fragment unverändert |
| Im Browser liegt noch eine App-Sitzung (`localStorage.fighter_v5` mit `refresh_token`) | Das Token wird einmal bei Supabase erneuert (öffentlicher anon-Schlüssel) und als `#access_token=…&refresh_token=…` an die App übergeben, die es wie einen OAuth-Login verarbeitet. Der alte Eintrag wird gelöscht. **Dadurch muss sich niemand neu einloggen.** Schlägt die Erneuerung fehl, bleibt die Website sichtbar |
| Als Home-Bildschirm-App geöffnet (`display-mode: standalone`) | weiter zur App |
| Alles andere | Website |

Weiterleitungsschleifen sind ausgeschlossen: Die Web-App liegt auf einem anderen Host und leitet nie zurück. Zusätzlich bricht das Skript ab, wenn es selbst schon auf dem App-Host läuft. Statische App-Dateien (`/agb.html`, `/datenschutz.html`, `/static/*`, `/icons/*`, `/manifest.json`, Erdbilder) leitet `vercel.json` an app.fighterapp.de weiter, denn z. B. die Datenschutz-URL im App-Store-Eintrag zeigt auf www.fighterapp.de.

Hinweis: Die Tokens stehen nur im URL-Fragment. Das wird nicht an Server übertragen, und die App entfernt es sofort per `history.replaceState`. Supabase nutzt dasselbe Verfahren für OAuth.

## 3. Aufbau der Website

```
website/
  scripts/build.mjs        statischer Generator (Node ≥ 18, keine Abhängigkeiten)
  scripts/check.mjs        Prüfungen: Links, Meta, Farben, Play-Store-Flag, Sprachmischung
  src/config/platform.json Plattform-Verfügbarkeit (iOS, Web, Android/Play Store)
  src/config/site.json     Kontakt- und Impressumsdaten (null = fehlt)
  src/i18n/de.mjs, en.mjs  alle Texte (zentral)
  src/assets/              CSS, JS, Schriften (selbst gehostet, OFL), Bilder
  vercel.json              Staging-Konfiguration (noindex, Weiterleitungen, Header, Cache)
  dist/                    Build-Ergebnis (nicht eingecheckt)
```

### Veröffentlichte Routen
| DE | EN | Inhalt |
|---|---|---|
| `/` | `/en/` | Landingpage: Hero, App-Showcase, So funktioniert's, Funktionen, Gyms, Community, Business-Teaser, Benefits (Coming Soon), FIGHTER GLOBAL (In Entwicklung), Über uns, FAQ |
| `/business/` | `/en/business/` | FIGHTER for Business + Partnerschaftsanfrage |
| `/about/` | `/en/about/` | Mission, Vision, Gründer, Hintergrund, Kontakt |
| `/vision/` | `/en/vision/` | Langfristige Konzepte, klar als Konzept markiert, **noindex** |
| `/investors/` | `/en/investors/` | Investor Relations (ohne Finanzdaten) |
| `/contact/` | `/en/contact/` | Kontakt |
| `/impressum/` | `/en/impressum/` | Impressum (**unvollständig**, siehe Blocker) |
| `/datenschutz/` | `/en/datenschutz/` | Datenschutz der Website (Entwurf) |

`/features`, `/gyms`, `/community`, `/faq` und `/partners` leiten auf die passenden Abschnitte bzw. `/business/` weiter (`vercel.json`), weil es dafür keine eigenständigen Inhalte gibt. **Nicht veröffentlicht** (nur geplant): `/global`, `/benefits`, `/sportswear`, `/hydration`, `/training-camp`, `/facilities`, `/academy`.

### Plattform-Logik
- `platform.json` steuert alle Download-Buttons. Der Google-Play-Button wird nur gerendert, wenn `androidNativeAvailable: true` **und** `googlePlayUrl` gesetzt sind; `check.mjs` bricht ab, wenn ein Play-Link ohne Freigabe auftaucht.
- Geräteerkennung (User-Agent, iPadOS über Touchpoints) setzt `data-device` auf `<html>`:
  - iOS: App Store zuerst; App-Leiste mit „App laden“ → App Store
  - Android: Web-App zuerst; App-Leiste mit „Web-App öffnen“ → Web-App
  - Desktop: App Store zuerst; App-Leiste mit „App entdecken“ → Web-App
  Beide Plattformen bleiben immer wählbar.
- PWA-Installationsanleitung: **bewusst weggelassen**, weil die App ihren Service Worker abmeldet und die Installierbarkeit nicht verifiziert ist.

### Analytics
Es wird **kein** Tracking geladen und es werden keine Cookies gesetzt. Klicks mit `data-track` (App Store, Web-App, Partneranfrage, Investoranfrage, Feature-Ansicht, Sprachwahl, FAQ) werden nur lokal als `fx:track`-Ereignis ausgelöst (`window.fxEvents`). Ein späteres, einwilligungskonformes Tool (z. B. selbst gehostetes Plausible/Umami) kann darauf hören. Erst dann ist ein Consent-Banner nötig.

### Formular
Es gibt kein sicheres Backend für die Website. Das Partnerformular prüft die Eingaben im Browser und öffnet einen vorausgefüllten E-Mail-Entwurf (`mailto:`). Ein Erfolg wird **nicht** behauptet: Der Hinweis lautet „E-Mail-Programm geöffnet – erst nach dem Senden ist die Anfrage bei uns“. Daneben steht immer die E-Mail-Adresse als Ausweichweg. Vorschlag für später: Supabase-Tabelle `partner_inquiries` (nur insert für anon, keine Lese-Policy), eine Edge Function mit serverseitiger Prüfung, Honeypot und Rate-Limit – **nur nach Freigabe**.
