# Technische Schulden – FIGHTER (Phase 1)

| # | Schwere | Schuld | Beleg |
|---|---|---|---|
| T1 | High | `src/App.js` 6049 Zeilen, 82 direkte `fetch(SUPA_URL…)`-Aufrufe; UI, Datenzugriff und Geschäftslogik vermischt. | [V] |
| T2 | High | Kein CI: kein `.github/workflows`. Tests/Build laufen nur lokal bzw. per Git-Hook. | [V] |
| T3 | High | Keine Umgebungstrennung: eine Supabase-Instanz, Schlüssel in `src/constants.js`, kein `.env.example`. | [V] |
| T4 | Medium | Altlasten im Repo-Root: `App.js`, `App-2.js`, `App-3.js`, `App_fixed.js`, `fighter-app.jsx`, ~15 `apply_*.py`/`fix_*.py`, ZIP-Paket, `.DS_Store`, privates PDF. .git = 127 MB. | [V] |
| T5 | Medium | `react-scripts` 5 (CRA) wird nicht mehr gepflegt; Großteil der `npm audit`-Funde stammt daher. Wechsel (z. B. Vite) ist ein eigenes Projekt. | [V] |
| T6 | Medium | Supabase-Zugriff ohne Client-Bibliothek, eigene Hilfen (`supabaseApi.js`) nur teilweise genutzt; Fehlerbehandlung uneinheitlich (`dbSelect` prüft `r.ok` nicht). | [V] `src/supabaseApi.js` Z. 53 |
| T7 | Medium | iOS: `PrivacyInfo.xcprivacy` liegt nur im Ordner `FighterApp_AppStore_Paket`, nicht im Xcode-Projekt `ios/App/App`. | [V] · [A] ob Xcode sie anders einbindet |
| T8 | Medium | Xcode/SDK: Apple-Warnung 90725 – ab April 2027 ist das iOS-27-SDK Pflicht. | aus Upload vom 13.12. |
| T9 | Low | Mehrsprachigkeit per `L('de','en','fr','es')` inline; neue Texte (z. B. Gym-Detail, Event-Push) sind teils nur Deutsch. | [V] |

## Vorhandene Stärken
33 Test-Suiten (295 Tests grün am 13.12.), Integritäts- und Undef-Prüfung, ausgelagerte und getestete Logikmodule (`rankOrder`, `eventOrder`, `matchScore`, `photoCheck`, Stripe-Logik), dokumentierte Projekthistorie (`PROJEKTSTAND.md`, `docs/`).
