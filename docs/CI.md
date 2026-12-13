# Automatische Pruefung (GitHub Actions)

Datei: `.github/workflows/ci.yml`

## Wann laeuft sie?
Bei jedem Push auf `main` oder `technical-maturity`, bei Pull Requests auf `main`
und von Hand ueber GitHub -> Actions -> CI -> "Run workflow".

## Was wird geprueft?
| Schritt | Befehl | bricht bei Fehler ab |
|---|---|---|
| saubere Installation | `npm ci` | ja |
| Unit-Tests | `CI=true npm test -- --watchAll=false` | ja |
| undefinierte Variablen | `npm run check:undef` | ja |
| Integritaet | `npm run check:integrity` | ja |
| Produktions-Build | `CI=true npm run build` | ja |
| Abhaengigkeiten | `npm audit --omit=dev --audit-level=critical` | nein (nur Warnung) |

## Was passiert NICHT?
Kein Deploy. Vercel baut `main` wie bisher selbst. Supabase (SQL, Functions) und
der iOS-Build bleiben manuelle Schritte.

## Ergebnis ansehen
GitHub -> Repository -> Actions. Gruener Haken = alles bestanden, rotes Kreuz = Fehler
(Details im Log des Schritts). Der Haken erscheint auch neben jedem Commit.

## Wichtig
`npm ci` verlangt, dass `package-lock.json` zu `package.json` passt. Nach jeder
Aenderung an Abhaengigkeiten `npm install` ausfuehren und die Lock-Datei mit committen.
