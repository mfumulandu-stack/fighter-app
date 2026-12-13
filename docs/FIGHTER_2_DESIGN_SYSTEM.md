# FIGHTER 2.0 – Original Roadwork: Design-System

Quelle der Werte: `src/designTokens.js` (inkl. CSS Custom Properties `--fx-*`, eingebunden ueber `src/styles.js`).
Visuelle Referenz: `design-reference/fighter-2-reference.png` (nur App-Oberflaechen, keine iPhone-Rahmen/Marketing).

## Dark Mode (primaer)
| Token | Wert | Einsatz |
|---|---|---|
| Deep Navy | #101E35 | Markenflaechen, Light-Mode-Primaer |
| Midnight | #080F19 | tiefste Ebene |
| Background | #0B1420 | App-Hintergrund, Header/Nav (96–97 % deckend) |
| Surface | #111C2A | Karten, Listen |
| Elevated | #182637 | Eingabefelder, Chips, Trenner |
| Steel Blue | #253B59 | aktive Elemente, Buttons (Verlauf bis Active Blue) |
| Active Blue | #345C85 | Auswahl, Fight-Button, Verifiziert |
| Heather Grey | #89919D | Sekundaertext, inaktive Icons |
| Off White | #F5F6F8 | Text, Wortmarke |
| Gold | #D4AF37 | nur Ranglisten, Auszeichnungen, Superlike, Likes |
| Border | #29394B | 1-px-Rahmen |
| Success | #36966B | Siege, Erfolg |
| Error | #C94C4C | Fehler, Abmelden, Loeschen |

## Light Mode
Background #F3F5F7 · Surface #FFFFFF · Secondary Surface #E8EDF2 · Primary/Text #101E35 · Secondary #253B59 · Muted #647184 · Border #D5DCE5 · Gold #A8872E (Token, schrittweise)

## Typografie
- Wortmarke: Barlow Condensed ExtraBold Italic (`.fwm`), Off White
- UI: Inter; Ueberschriften Barlow Condensed (`.rj`)

## Raster
4-px-Basis, 16 px Seitenrand, Karten 8–12 px Abstand, Radius 12–16 px (Karten), 8–12 px (Buttons), Touch-Ziele ≥ 44 px, Uebergaenge 120–220 ms, `prefers-reduced-motion` respektiert.

## Icons
Strich-Icons (`src/Icon.js`, `src/LineIcon.js`), Bottom-Nav: Schwerter, Sprechblase, Pokal, Pin, Person.
