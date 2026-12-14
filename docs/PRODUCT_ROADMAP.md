# Produkt-Roadmap – FIGHTER

Stand: 14.12.2026. Prioritaeten: P0 kritisch · P1 sehr hoch · P2 hoch · P3 mittel.

## Aktuell (Dez. 2026) – FIGHTER 2.0 stabilisieren
| Thema | Status |
|---|---|
| FIGHTER 2.0 Redesign (Navy/Blau/Gold) | live auf fighterapp.de; iOS-Build 1.25 mit allen Aenderungen ausstehend |
| Sicherheits-Stufe 0 + 1 (Push-Funktionen, RLS-Haertung, Standort-Datenschutz, Blockieren, Konto-Loeschung) | umgesetzt; offen nach iOS-Freigabe: `18_location_privacy_b.sql`, Deploy `send-push` + `rank-check` |
| CI (GitHub Actions) | aktiv |
| Backup & Wiederherstellung | Skripte + Anleitung (`docs/BACKUP_RECOVERY.md`) |

## Geplant
| ID | Feature | Prioritaet | Ziel-Release | Zeitraum | Spezifikation |
|---|---|---|---|---|---|
| FTR-MEDIA-001 | Profile Photo & Video Support | P2 | FIGHTER 2.1 | Maerz 2027 (abhaengig von Voraussetzungen) | `docs/backlog/PROFILE_VIDEO_SUPPORT.md` |
| OPS-001 | Fehler-Monitoring (Sentry, EU-Region, ohne Chats/Passwoerter/Tokens/Standorte; Datenschutzerklaerung + DPA) | P2 | – | vor FTR-MEDIA-001 | – |
| OPS-002 | Staging-Umgebung (separates Supabase-Projekt) | P2 | – | vor FTR-MEDIA-001 | – |
| TECH-001 | Paging fuer Profile/Bewertungen, Chat per Realtime statt Polling | P3 | – | Q1 2027 | `docs/audit/PERFORMANCE_AUDIT.md` |

## Abhaengigkeiten zwischen Themen
FTR-MEDIA-001 setzt OPS-001 (Monitoring) und OPS-002 (Staging) voraus, ausserdem ein abgeschlossenes Audit und verifizierte Storage-/RLS-Regeln (siehe Spezifikation).

## Website und Marke
| ID | Thema | Prioritaet | Status | Doku |
|---|---|---|---|---|
| WEB-001 | Corporate-Website und App-Landingpage (DE/EN) | P1 | Branch `website`; app.fighterapp.de eingerichtet, App-Links umgestellt; offen: Staging-Deploy, iOS-Build, Umschalten von fighterapp.de | `docs/website/` |
| WEB-002 | Google-Play-Veroeffentlichung (Android nativ) | P2 | nicht begonnen; Website per Flag vorbereitet | `docs/website/WEBSITE_DEPLOYMENT.md` §7 |
| WEB-003 | Formular-Backend fuer Partneranfragen (Supabase + Edge Function) | P3 | Vorschlag, nur nach Freigabe | `docs/website/WEBSITE_ARCHITECTURE.md` |
| FTR-GLOBAL-001 | FIGHTER GLOBAL – Earth at Night (Weltkarte auf Stadtebene, ohne genaue Standorte) | P3 | in Entwicklung (Konzept); Website zeigt nur eine statische Vorschau | – |
| BIZ-001 | FIGHTER Benefits (Mobilitaet, Gyms, Ausruestung, Events) | P3 | Coming Soon; Partner erst nach Vertrag und Markenfreigabe nennen | `docs/website/WEBSITE_CONTENT.md` |
