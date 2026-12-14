# FIGHTER Website (Corporate & App-Landingpage)

Eigenständige statische Website, unabhängig von der App in `src/`. Es gibt keine Abhängigkeiten und kein `npm install`.

```bash
node scripts/build.mjs   # -> dist/ (Staging, noindex)
node scripts/check.mjs   # Prüfungen
python3 -m http.server 8080 -d dist
```

- Texte: `src/i18n/de.mjs`, `src/i18n/en.mjs`
- Plattformen und Store-Links: `src/config/platform.json` (Google Play per Feature-Flag)
- Kontakt und Impressum: `src/config/site.json`
- Doku: `../docs/website/` (Architektur, Design-System, Inhalte, Deployment, Testbericht)

Nicht deployt. Deployment nur nach Freigabe, siehe `docs/website/WEBSITE_DEPLOYMENT.md`.
