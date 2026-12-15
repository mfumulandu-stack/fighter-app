# FIGHTER Website – Inhalte und Faktenprüfung

Alle Texte stehen in `website/src/i18n/de.mjs` und `en.mjs`. Neue Aussagen nur aufnehmen, wenn sie in der App nachweisbar sind.

## Als „verfügbar“ beschriebene Funktionen (im Code geprüft, Stand 14.12.2026)
| Aussage | Nachweis im Repo |
|---|---|
| Matching nach Kampfstil, Gewichtsklasse, Entfernung; Match bei gegenseitigem Like | Fight-Tab in `App.js` |
| Chat, Fight Requests, Alternativtermin | Chat-Protokoll `⚔️ FIGHT REQUEST`, `🔄 ALTERNATIVTERMIN` |
| Kampfrekord-Verifizierung | `record_verified`, Admin-Bestätigung, `recordPush.js` |
| Ranglisten Amateure/Profis, nach Geschlecht, Land/weltweit, Trainer-Rangliste | `rankOrder.js`, `coachOrder.js` |
| Gym-Verzeichnis, Bewertungen/Rezensionen, Gym-Rangliste nach Bewertungen | Gyms-Tab, Gym-Detail |
| Route in Apple Karten / Google Maps | Routen-Auswahl im Gym-Detail |
| Gym-Mitgliedschaft per Gym-Code verifizieren | `gym_verified`, Gym-Code |
| Events + Hinweis in der Nähe | Events-Tab, Edge Function `nearby-event-push` |
| Equipment-Rabattcodes, freigeschaltet über Einladungen | Equipment-Bereich, `growth.js` |
| Gastmodus: Rangliste, Gyms, Events ohne Konto | `GuestPreview.js` |
| Kostenlos; einzelne Event-Tickets kostenpflichtig | Event-Tickets über Stripe in `App.js` |
| Kampfsportarten (12) | `STYLES` in `src/appData.js` |

## Als „geplant“ oder „Coming Soon“ markiert
- Interaktive Kartenansicht aller Gyms → **Geplant**
- FIGHTER Benefits (Mobilität, Gym-Angebote, Ausrüstung, Events) → **Coming Soon**. Es werden **keine** Partnernamen oder Logos genannt.
- FIGHTER GLOBAL – Earth at Night → **In Entwicklung**. Als Vorschau dient ein statisches Bild, kein 3D. Es gibt keine Standorte und keine Zahlen.
- Vision-Seite (Sportswear, Hydration, Experience, Facilities, Academy) → **Konzept**, `noindex`. Ein Hinweis sagt, dass es sich nicht um bestehende Produkte oder Gesellschaften handelt.

## Bewusst NICHT verwendet
- Nutzerzahlen, Gym-Anzahl („über 50 Gyms“ aus der alten App-Store-Beschreibung), Bewertungen, Testimonials
- Google-Play-Badge oder -Link (Feature-Flag `false`)
- Namen und Logos möglicher Partner (Uber, Dott, TIER, ÖPNV, Marken)
- Finanzkennzahlen, Bewertung, Cap Table
- Fotos von Personen: Es gibt im Repo keine lizenzierten Athletenfotos
- Social-Media: Instagram @fighterapq vom Inhaber bestätigt (14.12.2026), weitere Profile erst nach Bestätigung

## Interne Liste möglicher Benefit-Partner (nicht veröffentlichen)
Uber · Dott · TIER bzw. Nachfolger · ÖPNV-Anbieter · Sportbekleidung · Ernährung · lokale Geschäfte.
Erst nach unterschriebener Vereinbarung **und** Markenfreigabe auf der Website nennen.

## Screenshots
`src/assets/img/screens/*.webp` sind echte Screenshots aus der Live-App (Dezember 2026). Abgebildete Personen (Deniel Krotter, Rangliste) und Gyms haben laut Junior der Verwendung zugestimmt. Im Chat-Screen sind Profilbilder, Nachrichten und Nachnamen unkenntlich gemacht. Unter jedem Gerät steht „Echte Ansichten aus der App · Chat-Inhalte unkenntlich gemacht“.
**Empfehlung:** vor dem Livegang durch Ansichten mit echten Daten ersetzen, mit Einwilligung der Abgebildeten. Das gilt besonders für die Gyms-Ansicht (Demo-Gyms mit Sternwerten).

## Fehlende Assets
- Offizielles Apple-Badge „Download on the App Store“ (Apple Marketing Tools; Nutzungsbedingungen beachten)
- Lizenzierte Kampfsport-Fotografie (analoger Look), optional für Hero und Über uns
- Gründerfoto (optional, About/Investors)
- Screenshots mit echten Daten (siehe oben)
- Verifizierte Social-Media-Profile
- GUARDY-Referenz-Screenshot: Er war in der Anfrage nicht angehängt. Das Layout folgt deshalb nur der schriftlichen Beschreibung (schwebende Navigation, zentrierter Hero, schwebende App-Leiste)
- Bildquelle `public/earth-night-4k.jpg`: vermutlich NASA „Black Marble“ (gemeinfrei). Die Quelle sollte vor dem Livegang bestätigt und als Credit ergänzt werden
