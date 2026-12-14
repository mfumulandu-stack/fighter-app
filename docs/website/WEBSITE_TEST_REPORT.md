# FIGHTER Website – Testbericht

Ausgeführt am 14.12.2026 in der Entwicklungsumgebung gegen den lokalen Staging-Build (`website/dist`, Python-HTTP-Server, ohne Kompression und Cache-Header). Die Werte auf Vercel können abweichen. **Nur tatsächlich ausgeführte Tests sind aufgeführt.**

## 1. Statische Prüfung (`node website/scripts/check.mjs`)
```
OK: 17 Seiten geprueft (Links, Meta, Farben, Play-Store-Flag, Sprache)
```
Gegenproben:
- `androidNativeAvailable: true` mit Play-URL → Button erscheint (4 Stellen auf der Startseite); zurückgesetzt → 0
- `SITE_ENV=production` ohne Anschrift → Build bricht mit „Impressum unvollständig“ ab

## 2. Browser-Tests (Playwright/Chromium, 52 von 52 bestanden)
Viewports 360, 390, 430, 768, 1024, 1440, 1920 px; 11 Seiten je Viewport auf horizontalen Überlauf und JS-Fehler geprüft.

| | Test |
|---|---|
| ✅ | Kein horizontaler Überlauf @360px |
| ✅ | Keine JS-Fehler @360px |
| ✅ | Touch-Ziele ≥36px (Footer/Fließtext ausgenommen) @360px |
| ✅ | Kein horizontaler Überlauf @390px |
| ✅ | Keine JS-Fehler @390px |
| ✅ | Touch-Ziele ≥36px (Footer/Fließtext ausgenommen) @390px |
| ✅ | Kein horizontaler Überlauf @430px |
| ✅ | Keine JS-Fehler @430px |
| ✅ | Touch-Ziele ≥36px (Footer/Fließtext ausgenommen) @430px |
| ✅ | Kein horizontaler Überlauf @768px |
| ✅ | Keine JS-Fehler @768px |
| ✅ | Touch-Ziele ≥36px (Footer/Fließtext ausgenommen) @768px |
| ✅ | Kein horizontaler Überlauf @1024px |
| ✅ | Keine JS-Fehler @1024px |
| ✅ | Touch-Ziele ≥36px (Footer/Fließtext ausgenommen) @1024px |
| ✅ | Kein horizontaler Überlauf @1440px |
| ✅ | Keine JS-Fehler @1440px |
| ✅ | Touch-Ziele ≥36px (Footer/Fließtext ausgenommen) @1440px |
| ✅ | Kein horizontaler Überlauf @1920px |
| ✅ | Keine JS-Fehler @1920px |
| ✅ | Touch-Ziele ≥36px (Footer/Fließtext ausgenommen) @1920px |
| ✅ | Gerät ios: erkannt – ios |
| ✅ | Gerät ios: App-Leiste im Hero verborgen, danach sichtbar |
| ✅ | Gerät ios: Leisten-CTA – App laden → https://apps.apple.com/gb/app/fighter-combat-sparring/id6779692192 |
| ✅ | Gerät ios: erster Hero-Button – store |
| ✅ | Gerät ios: Leiste über Footer ausgeblendet |
| ✅ | Gerät android: erkannt – android |
| ✅ | Gerät android: App-Leiste im Hero verborgen, danach sichtbar |
| ✅ | Gerät android: Leisten-CTA – Web-App öffnen → https://fighterapp.de |
| ✅ | Gerät android: erster Hero-Button – web |
| ✅ | Gerät android: Leiste über Footer ausgeblendet |
| ✅ | Gerät desktop: erkannt – desktop |
| ✅ | Gerät desktop: App-Leiste im Hero verborgen, danach sichtbar |
| ✅ | Gerät desktop: Leisten-CTA – App entdecken → https://fighterapp.de |
| ✅ | Gerät desktop: erster Hero-Button – store |
| ✅ | Gerät desktop: Leiste über Footer ausgeblendet |
| ✅ | Menü öffnet |
| ✅ | Menü aria-expanded |
| ✅ | Menü schließt mit Escape |
| ✅ | Showcase Tab wechselt |
| ✅ | Showcase Pfeiltaste |
| ✅ | Showcase Wischen – panel-fight |
| ✅ | FAQ öffnet |
| ✅ | FAQ Android-Antwort |
| ✅ | Formular: Pflichtfelder gemeldet |
| ✅ | Formular: kein Erfolg bei Fehlern |
| ✅ | Formular: E-Mail-Format geprüft |
| ✅ | Formular: Hinweis "E-Mail-Programm geöffnet" (kein falscher Erfolg) |
| ✅ | Sprachwahl bleibt (EN gemerkt → /en/about/) – http://localhost:8770/en/about/ |
| ✅ | Kein Umleitungs-Kreislauf (DE gewählt bleibt DE) – http://localhost:8770/about/ |
| ✅ | prefers-reduced-motion: Inhalte sichtbar ohne Scroll-Animation |
| ✅ | Skip-Link zuerst fokussierbar |

Hinweis: Footer-Links und Links im Fließtext sind von der Touch-Ziel-Prüfung ausgenommen (Footer-Links sind 36px hoch).

## 2b. Weiterleitung alter App-Links und Sitzungsübergabe (14 von 14 bestanden)
Die Website lief auf localhost. `app.fighterapp.de` und der Supabase-Token-Endpunkt wurden im Browser simuliert, es gab keine echten Anfragen.

| | Test |
|---|---|
| ✅ | Einladungslink /?ref=abc&web=1 → App mit allen Parametern – https://app.fighterapp.de/?ref=abc&web=1 |
| ✅ | Partner-Link → App – https://app.fighterapp.de/?partner=Venum |
| ✅ | Stripe-Rücksprung → App – https://app.fighterapp.de/?ticket=success&event=7&membership=1 |
| ✅ | Passwort-Reset-Link (#…type=recovery) → App mit Fragment – https://app.fighterapp.de/#access_token=AT&refresh_token=RT&type=recovery |
| ✅ | Bestätigungs-Mail (#access_token) → App – https://app.fighterapp.de/#access_token=AT&refresh_token=RT&type=signup |
| ✅ | Fehler-Rückkehr vom Login → App – https://app.fighterapp.de/#error=access_denied&error_description=x |
| ✅ | Kampagnen-Parameter (utm) → bleibt auf Website – http://localhost:8770/?utm_source=insta |
| ✅ | Normaler Besuch → bleibt auf Website, sichtbar – http://localhost:8770/ |
| ✅ | Unterseiten leiten nicht weiter (/en/?ref=) |
| ✅ | Gespeicherte App-Sitzung: Token erneuert und an App übergeben – https://app.fighterapp.de/#access_token=NEW_AT&refresh_token=NEW_RT |
| ✅ | Gespeicherte App-Sitzung: alter Eintrag auf der Website entfernt |
| ✅ | Abgelaufene Sitzung → bleibt auf Website, sichtbar, Eintrag entfernt – http://localhost:8770/ vis= |
| ✅ | Sitzungsübergabe wird nicht von der Sprachweiche unterbrochen – https://app.fighterapp.de/#access_token=NEW_AT&refresh_token=NEW_RT |
| ✅ | Sitzung ohne refresh_token → keine Übergabe |

Nicht automatisiert getestet: Start als Home-Bildschirm-App (`display-mode: standalone`) und die Weiterleitungen aus `vercel.json` (greifen erst auf Vercel).

## 3. Lighthouse 12 (lokal, Staging)
| Seite | Profil | Performance | Barrierefreiheit | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| / | mobile | 97 | 100 | 100 | 69 | 2.5 s | 0 | 50 ms |
| / | desktop | 100 | 100 | 100 | 69 | 0.5 s | 0 | 0 ms |
| /en/ | mobile | 97 | 100 | 100 | 69 | 2.5 s | 0 | 10 ms |
| /en/ | desktop | 100 | 100 | 100 | 69 | 0.5 s | 0 | 0 ms |
| /business/ | mobile | 99 | 100 | 100 | 66 | 2.1 s | 0 | 0 ms |
| /business/ | desktop | 100 | 100 | 100 | 66 | 0.5 s | 0 | 0 ms |
| /about/ | mobile | 99 | 100 | 100 | 66 | 1.9 s | 0 | 30 ms |
| /about/ | desktop | 100 | 100 | 100 | 66 | 0.5 s | 0 | 0 ms |
| /investors/ | mobile | 99 | 100 | 100 | 66 | 1.9 s | 0 | 40 ms |
| /investors/ | desktop | 100 | 100 | 100 | 66 | 0.4 s | 0 | 0 ms |

- SEO 66–69 liegt **gewollt** am `noindex` der Staging-Seiten. Ein Produktions-Build (Test-Anschrift, danach verworfen) erreicht **SEO 100**.
- Ziele: LCP ≤ 2,5 s ✓ (mobil gedrosselt, Grenzwert auf der Startseite), CLS ≤ 0,1 ✓ (0). INP lässt sich im Labor nicht messen; als Ersatz dient TBT ≤ 50 ms.
- Lighthouse nennt als Hinweise fehlende Kompression und kurze Cache-Dauer. Beides liefert Vercel bzw. `vercel.json` (Brotli, `immutable` für CSS/JS/Schriften).

## 4. Nicht getestet
- Echte Geräte (iPhone/Android), Safari/WebKit und Firefox
- Screenreader (VoiceOver/TalkBack) – nur strukturelle ARIA-Prüfung und Lighthouse-Audit
- Zustellung des Formulars: Das Formular öffnet nur einen E-Mail-Entwurf, die tatsächliche Zustellung ist nicht prüfbar
- Verhalten auf der echten Vercel-Domain (Header, Weiterleitungen aus `vercel.json`)
- Auswirkung auf die App: Die App-Tests und der App-Build wurden mit dem Branch ausgeführt (siehe Commit-Befehl). `website/` wird von CRA, Jest und den Prüfskripten nicht erfasst

## 5. Screenshots
Desktop- und Mobil-Screenshots liegen dem Liefer-Chat bei (`fighter_website_desktop.png`, `fighter_website_mobil.png`). Sie werden nicht eingecheckt, damit das Repo klein bleibt.
