# FIGHTER Website – Design-System

Basis: FIGHTER Original Roadwork. Die Quelle ist `website/src/assets/css/site.css` (`:root`).

## Farben
| Token | Wert | Einsatz |
|---|---|---|
| `--midnight` | #080F19 | Haupthintergrund dunkel |
| `--deep` | #101E35 | Karten, Business-Abschnitt, App-Leiste |
| `--steel` | #253B59 | aktive Tabs, Fehlerhinweise |
| `--active` | #345C85 | Primär-Buttons, Links auf Hell |
| `--heather` | #89919D | Kicker, Fußnoten |
| `--off` | #F5F6F8 | helle Abschnitte, Text auf Dunkel |
| `--white` | #FFFFFF | Karten auf Hell |

Zusätzlich gibt es zwei abgeleitete Töne aus derselben Familie: #5B87B5 (Hervorhebung „Dein nächstes Level.“ – Steel Blue, aufgehellt, damit der Kontrast auf #080F19 reicht) und #8DB0D6 (Icons und Links auf Dunkel).

**Verboten:** Gold, Rot, Lila, Neon, Verläufe als Flächenfarbe. `scripts/check.mjs` prüft das bei jedem Build. Die Ausnahme sind die App-Screenshots, die die App so zeigen, wie sie ist.

## Typografie
- Überschriften: **Barlow Condensed ExtraBold Italic**, in Großbuchstaben (`.display`, `.h2`). Das ist dieselbe Schrift wie die FIGHTER-Wortmarke.
- Fließtext und UI: **Inter** 400/500/600/700.
- Beide Schriften sind selbst gehostet (`assets/fonts`, Lizenz OFL, Dateien beiliegend). Es gibt keine Anfragen an Google Fonts.
- Skala: Display `clamp(46px, 9.2vw, 116px)`, H2 `clamp(34px, 5vw, 60px)`, Lead 17–20px, Text 16px, klein 13.5px.

## Abstände, Radien, Raster
- Abstände `--s1`…`--s9`: 4, 8, 12, 16, 24, 32, 48, 72, 112 px.
- Radien: 10 (Felder), 16 (Karten), 24 (Panels), Pill (Buttons, Navigation).
- Container 1200px, seitlicher Innenabstand `clamp(20px, 5vw, 40px)`.
- Abschnitte wechseln zwischen dunkel (`.dark`, `.deep`) und hell (`.light`), damit der Wechsel von Navy und Weiß das Bild prägt.

## Komponenten
| Klasse | Beschreibung |
|---|---|
| `.btn-primary / -secondary / -ghost / -outline`, `.btn-sm` | Buttons, mindestens 44–48px hoch |
| `.cta-group` | Download-Gruppe. Die Reihenfolge richtet sich nach dem Gerät (`html[data-device]`) |
| `.nav-wrap .nav` | schwebende, abgerundete Navigation mit Blur. Unter 1060px Hamburger-Menü |
| `.appbar` | schwebende App-Leiste: Safe Area, erst nach dem Hero sichtbar, über dem Footer ausgeblendet, schließbar |
| `.phone` | Gerätrahmen für echte Screenshots. Bei Demo-Daten immer `.demo-note` darunter |
| `.card`, `.cards(-2/-3)` | Feature- und Wertkarten |
| `.steps .step` | Drei-Schritte-Karten |
| `.checks` + `.pill-ok / .pill-plan` | Feature-Liste mit Status **Verfügbar / Geplant** |
| `.badge` | Status: „Coming Soon“, „In Entwicklung“, „Konzept“ |
| `.faq` | barrierefreies Akkordeon (`aria-expanded`, `aria-controls`, `region`) |
| `.form .field` | Formular mit Fehlertexten (`aria-invalid`, `aria-describedby`, Zusammenfassung als `role=alert`) |

## Icons
Eigene Linien-Icons (24px, Strich 1,7, `currentColor`) in `build.mjs`. Es gibt keine Icon-Bibliothek. Das Apple-Logo und das offizielle App-Store-Badge werden **nicht** nachgebaut, siehe Blocker in `WEBSITE_DEPLOYMENT.md`.

## Bewegung
- Hero: kurzes Einblenden per CSS. Die H1 bewegt sich nur, ohne Opacity-Animation, damit LCP nicht verzögert wird.
- Das App-Icon schwebt leicht (6s), das Hintergrundraster bewegt sich sehr langsam (40s).
- Abschnitte werden beim Scrollen eingeblendet (IntersectionObserver). Ohne JavaScript ist alles sofort sichtbar (`.js .reveal`).
- Showcase: Überblendung der Screens; Wischen, Pfeile und Pfeiltasten.
- `prefers-reduced-motion: reduce` schaltet alle Animationen ab.
