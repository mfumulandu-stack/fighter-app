# FIGHTER 2.0 – Original Wordmark App Icon (Midnight Navy)

Stand: freigegeben und eingebaut (13.12.2026, Branch `fighter-2-design`). iOS-AppIcon, Android-Mipmaps und Hintergrundfarbe, alle Web-Icons unter `public/icons/`, Favicons, `manifest.json` (any + maskable) und `index.html` (Cache-Buster `?v=3`) sind umgestellt. Splash-Bilder sind unverändert.

- Schrift: Barlow Condensed ExtraBold Italic (Wortmarke des 2.0-Designs, `.fwm` in `src/styles.js`). Im Repository gab es keine eigene Logo-Datei; der Schriftzug wird dort als Text gesetzt.
- Farben: Hintergrund #080F1B, Schrift #F5F6F8. Keine Verläufe, Schatten, Symbole oder Untertitel.
- Schriftzug: horizontal und vertikal zentriert, 80 % der Icon-Breite (Master, iOS, PWA „any“, Apple Touch).

## Dateien
| Datei | Zweck | Ziel bei Freigabe |
|---|---|---|
| `fighter-wordmark-icon.svg` | skalierbares Master-Icon | Quelle für alle Größen |
| `fighter-wordmark.svg` | Schriftzug allein, transparent | Logo-Einsatz in Web/Print |
| `icon-1024.png` | Master 1024 × 1024, RGB, keine Transparenz, keine Rundung | App Store |
| `ios/AppIcon-512@2x.png` | iOS App Icon 1024 | `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png` |
| `android/mipmap-*/ic_launcher.png` | Android Legacy (74 % Breite) | `android/app/src/main/res/mipmap-*/` |
| `android/mipmap-*/ic_launcher_round.png` | Android Legacy rund (66 %) | `android/app/src/main/res/mipmap-*/` |
| `android/mipmap-*/ic_launcher_foreground.png` | Android Adaptive Vordergrund, transparent, 54 % (in der 66-dp-Sicherheitszone) | `android/app/src/main/res/mipmap-*/` |
| `android/values/ic_launcher_background.xml` | Adaptive Hintergrund #080F1B | `android/app/src/main/res/values/` |
| `android/mipmap-anydpi-v26/*.xml` | Adaptive-Definition (unverändert zum Bestand) | `android/app/src/main/res/mipmap-anydpi-v26/` |
| `web/icon-192.png`, `web/icon-512.png` | PWA „any“ | `public/icons/wordmark-navy/` |
| `web/icon-*-maskable.png` | PWA maskable (68 %, innerhalb der 80-%-Sicherheitszone) | `public/icons/wordmark-navy/` |
| `web/apple-touch-icon.png` | Apple Touch 180 | `public/icons/wordmark-navy/` |
| `web/favicon-32.png`, `web/favicon-16.png`, `web/favicon.ico` | Favicons | `public/` bzw. `public/icons/wordmark-navy/` |
| `web/manifest-icons.json` | Icon-Einträge für `public/manifest.json` | in `icons` übernehmen |

## Hinweis
Bei 16 und 32 px ist der volle Schriftzug „FIGHTER“ technisch kaum lesbar (7 Buchstaben auf wenigen Pixeln). Die Vorgabe „kein separates F-Monogramm“ ist eingehalten; falls gewünscht, kann für Favicons später eine Ausnahme freigegeben werden.

## Integration nach Freigabe (Schritte)
1. Web/PWA: `web/*` nach `public/icons/wordmark-navy/` kopieren, `public/index.html` (apple-touch-icon, icon) und `public/manifest.json` (icons, theme_color, background_color) auf die neuen Pfade umstellen; Cache-Buster `?v=3` setzen.
2. IONOS/Vercel: wird mit dem normalen Deploy ausgeliefert; keine Server-Konfiguration nötig.
3. iOS: `ios/AppIcon-512@2x.png` in das AppIcon-Set kopieren, in Xcode prüfen, neuen Build hochladen.
4. Android: `android/*` in `android/app/src/main/res/` übernehmen, `npx cap sync android`, neuen Build erstellen.
