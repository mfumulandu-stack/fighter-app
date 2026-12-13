# Performance-Audit – FIGHTER (Phase 1)

Gemessen am 13.12.2026 mit `CI=true npm run build` (react-scripts 5) im Arbeits-Klon. Keine Feldmessungen (Core Web Vitals, echte Geräte) verfügbar.

## Messwerte [V]
| Artefakt | Größe | gzip |
|---|---|---|
| größter Chunk `237.*.chunk.js` (Globus: three.js / react-globe.gl) | 1,93 MB | 521 KB |
| `main.*.js` (App) | 879 KB | 233 KB |
| JS gesamt | 2,94 MB | – |
| `earth-night-8k.jpg` in `public/` | 3,0 MB | – |
| `earth-night-4k.jpg` | 660 KB | – |

## Befunde
| # | Schwere | Befund |
|---|---|---|
| P1 | High | `main.js` 233 KB gzip: `App.js` (6049 Zeilen) enthält fast alle Screens; kaum Code-Splitting außer Globus. |
| P2 | High | Daten: bis 2000 Profile beim Start, alle Gym-Bewertungen, alle Events inkl. Teilnehmer je Event (N+1). |
| P3 | Medium | Polling: Chat-Intervall, Heartbeat alle 2 Min., weitere `setInterval` in `App.js` (Z. 564, 647, 1033, 1106). |
| P4 | Medium | 8K-Erdtextur (3 MB) wird ausgeliefert; prüfen, ob sie geladen wird, sonst entfernen. |
| P5 | Low | Profilbilder: es gibt `compress-existing-photos`, aber keine responsiven Größen (Thumbnails) für Listen. |

## Zielwerte (Vorschlag)
main.js < 150 KB gzip · Start-Datenmenge < 300 KB · keine Liste > 100 Einträge ohne Paging · Chat über Realtime statt Polling.
