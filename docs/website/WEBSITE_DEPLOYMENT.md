# FIGHTER Website – Deployment, Rollback, Blocker

**Bisher wurde nichts deployt.** Alle Schritte unten brauchen eine ausdrückliche Freigabe.

## 1. Lokal bauen und ansehen
```bash
cd website
node scripts/build.mjs          # Staging-Build (noindex) nach website/dist
node scripts/check.mjs          # Links, Meta, Farben, Play-Store-Flag, Sprache
python3 -m http.server 8080 -d dist   # http://localhost:8080
```
Voraussetzung ist Node ≥ 18. Es gibt kein `npm install` und keine Abhängigkeiten.

## 2. Staging auf Vercel
1. In Vercel: **Add New → Project** und dasselbe Repo `mfumulandu-stack/fighter-app` wählen.
2. **Root Directory:** `website`. Framework: *Other*. Build, Install und Output kommen aus `website/vercel.json`.
3. **Production Branch** des neuen Projekts zunächst auf `website` stellen (nicht `main`).
4. Keine eigene Domain verbinden. Die automatische `*.vercel.app`-Adresse reicht als Staging.
5. Optional: Unter *Ignored Build Step* `git diff --quiet HEAD^ HEAD -- website/`, damit App-Commits keine Website-Builds auslösen.

Das **bestehende** App-Projekt bleibt unverändert. Es baut weiterhin nur die CRA-App und ignoriert `website/`. Umgebungsvariablen sind keine nötig. Optional gibt es `SITE_URL`, die kanonische Basis-URL; ohne sie gilt `https://fighter-website-staging.vercel.app`.

Staging ist dreifach von der Indexierung ausgeschlossen: `<meta name="robots" content="noindex">`, `X-Robots-Tag` in `vercel.json` und `robots.txt: Disallow: /`.

## 3. Umschalten auf fighterapp.de (Option B, erst nach Freigabe)
Voraussetzungen: Staging getestet, app.fighterapp.de läuft, Impressum vollständig, neuer iOS-Build eingereicht (nicht zwingend, weil die Weiterleitung alte Builds abdeckt).
1. Im Website-Projekt `website/src/config/site.json` vervollständigen und mit `SITE_ENV=production SITE_URL=https://www.fighterapp.de` bauen. In Vercel unter *Environment Variables* des Website-Projekts `SITE_ENV=production` und `SITE_URL=https://www.fighterapp.de` setzen.
2. Nichts zu tun: `X-Robots-Tag: noindex` gilt laut `website/vercel.json` nur für `*.vercel.app`.
3. Vercel → **App-Projekt** → Domains: `www.fighterapp.de` und `fighterapp.de` entfernen. `app.fighterapp.de` bleibt.
4. Vercel → **Website-Projekt** → Domains: `www.fighterapp.de` (Production) und `fighterapp.de` (307 → www) hinzufügen. Die DNS-Einträge bei IONOS zeigen schon auf Vercel und müssen nicht geändert werden.
5. Prüfen: Startseite lädt die Website; `https://www.fighterapp.de/?ref=test` landet auf app.fighterapp.de; `/datenschutz.html` landet auf der App-Datei; ein Browser mit alter App-Sitzung wird eingeloggt an die App übergeben.
6. Supabase *Site URL* auf `https://app.fighterapp.de` umstellen. `https://www.fighterapp.de/**` bleibt in der Redirect-Liste für alte Links.
7. App-Store-Eintrag: Marketing-URL `https://www.fighterapp.de`, Support-/Datenschutz-URL nach Wunsch.

Die Schritte 3 und 4 dauern zusammen 2–5 Minuten. In dieser Zeit kann die Startseite kurz nicht erreichbar sein, deshalb am besten abends.

## 4. Rückweg-Hinweise zur Domain-Trennung
- Die Weiterleitung (`handoffScript`) muss **dauerhaft** bleiben: alte iOS-Builds, alte Mails und geteilte Links zeigen noch auf fighterapp.de.
- Wenn die Sitzungsübergabe nicht gewünscht ist, `website/src/config/handoff.json` → `"enabled": false`. Dann gilt nur noch die Weiterleitung über `vercel.json`. Achtung: Ohne das Skript werden auch Query- und Fragment-Links nicht mehr weitergeleitet.

## 5. Rollback
| Situation | Rollback |
|---|---|
| Staging fehlerhaft | Im Website-Projekt unter Vercel → Deployments ein früheres Deployment *Promote to Production* oder das Projekt pausieren. Das hat keinen Einfluss auf die App |
| Code zurücknehmen | `git revert <commit>` auf Branch `website` (kein `reset --hard`, kein Force-Push) |
| Website komplett entfernen | Das Vercel-Projekt löschen oder pausieren. Der Ordner `website/` und `docs/website/` haben keine Verbindung zur App |
| Nach dem Umschalten (§3) | `www.fighterapp.de` und `fighterapp.de` im Website-Projekt entfernen und im App-Projekt wieder hinzufügen (307 → www). Dauert wenige Minuten, DNS bleibt unverändert. Die App läuft parallel weiter unter app.fighterapp.de |

## 6. Offene Blocker vor dem Livegang
| # | Blocker | Art |
|---|---|---|
| 1 | ~~Impressum-Anschrift~~ – bestätigt (14.12.2026) und eingetragen. Früher: ladungsfähige Anschrift fehlt (`site.json` → `street`, `zipCity`). Das App-Impressum nennt eine Aachener Adresse und eine Gmail-Adresse – beides bestätigen bzw. vereinheitlichen | rechtlich, blockiert Prod-Build |
| 2 | Impressum und Datenschutz der Website rechtlich prüfen lassen (Entwurf) | rechtlich |
| 3 | ~~Domain-Entscheidung~~ – entschieden: Option B (app.fighterapp.de) | erledigt |
| 4 | Offizielles App-Store-Badge einbinden (Apple-Richtlinien) | Asset |
| 5 | Screenshots mit echten Daten statt Demo-Daten | Inhalt |
| 6 | Quelle des Erdbilds bestätigen und Credit ergänzen | Lizenz |
| 7 | Formular-Backend (Supabase-Tabelle + Edge Function) – optional, nur nach Freigabe | Technik |
| 8 | Verifizierte Social-Media-Links | Inhalt |
| 9 | ~~E-Mail `junior.landu@fighterapp.de` zustellbar~~ – bestätigt aktiv | erledigt |
| 10 | Wenn Analytics gewünscht: Tool, Einwilligungsbanner und Datenschutztext ergänzen | Entscheidung |

## 7. Google Play später freischalten
In `website/src/config/platform.json` `androidNativeAvailable: true` und `googlePlayUrl` auf die offizielle Store-URL setzen. Danach bauen. Der Button erscheint automatisch in Hero, Menü, Footer und Abschluss-CTA; ein Redesign ist nicht nötig. Danach die FAQ-Antwort zu Android und den Satz „Für Android verfügbar als Web-App“ in `de.mjs`/`en.mjs` anpassen.
