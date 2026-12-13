# FIGHTER 2.0 – Implementierungsbericht

Branch: `fighter-2-design` (kein Merge in main, kein Deployment, App-Icon unveraendert).

## Phase 1 – Tokens, Header, Light Mode
- `src/designTokens.js` + Test, CSS-Variablen in `src/styles.js`
- Farben aller Screens exakt auf die Spezifikation (Dark + Light) umgestellt
- Header: Menue links, Wortmarke mittig, rechts Likes (bestehende "Wer hat mich geliket"-Funktion, nur sichtbar wenn Likes vorhanden)
- Screenshots: `design-review/phase1/` (Testumgebung mit abgefangenen Supabase-Aufrufen, Platzhalter-Fotos, keine Schreiboperationen)

## Phase 2 – Chat-Fenster und Fremdprofile
- `src/ChatOverlay.js`: Dark/Light nach Tokens, eigene Nachrichten Steel Blue, empfangene auf Surface mit Rahmen, Zeitstempel, Zurueck-/Kamera-/Senden-Icons, Eingabe 16 px (kein iOS-Zoom), Safe Area unten
- Fight-Request-Praefixe (⚔️ / ✅ / ❌) unveraendert – die App erkennt Anfragen daran
- Fremdprofil: runder Zurueck-Knopf, Name mit Alter, Kampfstatistik als ruhige Zeile
- Screenshots: `design-review/phase2/`

## Phase 3 – Login, Registrierung, Onboarding
- `src/AuthScreen.js`: Login/Registrierung, Passwort vergessen, Login per Code, Datenschutz/AGB in Dark und Light ueber die CSS-Variablen `--fx-*`; Fehler in Fehlerfarbe, Links lesbar auf dunkler Flaeche
- `src/uiHelpers.js`: Eingabefelder (`Inp`) und Labels (`Lbl`) folgen dem Theme, 16 px Schrift (kein iOS-Zoom), 46 px Hoehe
- `src/App.js`: Passwort-Reset-Bildschirm, Marken-Start und Profil-Einrichtung (Schritte 1–4) in Dark/Light; Onboarding-Knopf „Ueberspringen“ lesbar und 44 px hoch
- Auth-Aufrufe, Apple/Google-Login, OTP, Pflichtfelder und Speichern unveraendert
- Screenshots: `design-review/phase3/`

## Gastmodus
- Login: Knopf „Als Gast umsehen“. Gaeste sehen Gyms (Stadt, Suche, Detail) und anstehende Events – dieselben Daten, die die App schon heute ohne Anmeldung laedt (oeffentlicher Schluessel)
- Profile anderer Kaempfer, Rangliste und Chat bleiben fuer Gaeste gesperrt (Datenschutz); jede Aktion fuehrt zur Registrierung, der Login oeffnet dann direkt im Reiter „Registrieren“
- Keine Schreibzugriffe, kein Gast-Konto, keine Aenderung an Supabase/RLS; Gastmodus wird nicht gespeichert
- `src/GuestPreview.js` + Test, Screenshots `design-review/guest/`

## Erhaltene Funktionen
Keine Aenderung an Supabase-Aufrufen, Auth, Matching, Ranglisten-Berechnung (`rankOrder.js`), Stripe, Push, Events, Admin.

## Bekannte Einschraenkungen
- Trainingsziele (Sparring/Training/Technik) existieren als Datenfeld nicht – nicht angezeigt
- Ungelesen-Zaehler pro Chat: aktuelle Logik markiert beim Oeffnen des Chat-Reiters alles als gelesen
- Keine lizenzierten Sportfotos im Repository – Onboarding ohne Foto
- Desktop: weiterhin zentrierte Mobilspalte
- Webfonts laden in der Testumgebung nicht (Screenshots mit Ersatzschrift)

## Offene Phasen
4: Events, Zahlung, Modals, Admin

## Lokal starten
`npm install` → `npm start` (Branch `fighter-2-design` ausgecheckt). Tests: `CI=true npm test -- --watchAll=false`, `npm run check:undef`, `CI=true npm run build`, `npm run check:integrity`.
