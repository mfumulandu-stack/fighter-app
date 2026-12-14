# FTR-MEDIA-001 – Profile Photo & Video Support

| Feld | Wert |
|---|---|
| Feature-ID | FTR-MEDIA-001 |
| Name | Profile Photo & Video Support |
| Status | Planned (nicht umsetzen ohne Freigabe) |
| Prioritaet | P2 – High |
| Bereich | Product & Engineering |
| Ziel-Release | FIGHTER 2.1 |
| Zeitraum | Maerz 2027, abhaengig von den Voraussetzungen |
| Erfasst | 14.12.2026 |

## Ziel
Die bestehende Profil-Galerie so erweitern, dass Nutzer Fotos **und** Videos hochladen koennen. Videos erscheinen in derselben Galerie, kein separater Video-Bereich.

## Funktionale Anforderungen
- Fotos und Videos ueber die bestehende Upload-Oberflaeche hochladen; Auswahl aus der Geraete-Galerie; Aufnahme mit der Kamera, wo unterstuetzt.
- Fotos und Videos gemeinsam in der Galerie; Video-Vorschaubild mit Play-Symbol und Dauer.
- Vollbild-Wiedergabe; Play, Pause, Ton an/aus.
- Medien umsortieren; eigene Videos ersetzen und loeschen.
- Upload-Fortschritt; Umgang mit abgebrochenen Uploads und Netzwerkfehlern.
- Alle bestehenden Profilfotos bleiben erhalten.
- Fuer Athleten-, Trainer- und Gym-Profile; iOS, Android und Web; Dark und Light Mode.

## MVP-Grenzen (Hypothesen, vor Umsetzung pruefen)
- max. 3 Videos pro Profil, max. 60 Sekunden, max. 50 MB pro Original
- Upload MP4 und MOV; bei Bedarf in kompatible, optimierte Wiedergabeformate umwandeln
- automatische Vorschaubilder; Wiedergabe max. 720p
- kein automatisches Abspielen mit Ton; Videos erst laden, wenn noetig

## Technische Anforderungen – vor Beginn pruefen
Profil-Medien-Architektur, Supabase-Storage-Konfiguration, bestehender Bild-Upload, Datenbankschema, RLS- und Storage-Policies, Capacitor-Kamera-/Medienrechte, Kompressions- und Transcoding-Optionen, CDN/Caching, Speicher- und Bandbreitenkosten.
Bestehende Infrastruktur wiederverwenden, wo technisch und wirtschaftlich sinnvoll. Pruefen, ob Supabase Storage reicht oder eine Video-Infrastruktur (z. B. Mux, Cloudflare Stream, Bunny Stream) besser passt. **Kein neuer kostenpflichtiger Dienst ohne Freigabe.**

## Sicherheit und Moderation
- Dateityp und -groesse serverseitig pruefen; unbefugtes Hochladen/Loeschen verhindern; Schutz vor schaedlichen Dateien.
- Melden und Moderation von Videos; Sichtbarkeitseinstellungen, Urheber- und Persoenlichkeitsrechte, Jugendschutz beachten.
- Standort-Metadaten aus Videos entfernen.
- Videos in Konto-Loeschung (`delete_account_data`, Edge Function `delete-account`) und Datenexport aufnehmen.
- Unkontrollierten Speicher- und Bandbreitenverbrauch verhindern.

## Spaetere Erweiterungen (nur dokumentiert)
Sparring-Highlights, Kampf-Highlights, Technik-Demos, Trainer-Vorstellungsvideos, Gym-Praesentationen, videobasierte Athleten-Portfolios, verifizierte Wettkampfaufnahmen, optionale Videos auf den Matching-Karten.

## Voraussetzungen (alle erfuellt, bevor begonnen wird)
1. FIGHTER 2.0 Redesign stabil
2. Technisches und Sicherheits-Audit abgeschlossen
3. Profil-Medien-Architektur modularisiert
4. Supabase Storage und RLS verifiziert
5. Fehler-Monitoring aktiv (OPS-001)
6. Entwicklungs- und Staging-Umgebung vorhanden (OPS-002)
7. Moderationsprozess fuer Medien festgelegt
8. Kosten der Video-Infrastruktur bewertet

## Zeitplan (Vorschlag, Maerz 2027)
- **Woche 1:** Architektur, Storage-Bewertung, Migrationsvorschlag, UI/UX
- **Woche 2:** Video-Upload, Kompression/Transcoding, Vorschaubilder, Galerie-Integration
- **Woche 3:** Wiedergabe, Medienverwaltung, Sicherheit/Moderation, mobile Optimierung
- **Woche 4:** automatische Tests, iOS/Android-Tests, Performance-Tests, Staging-Release, Vorbereitung Produktion

## Abnahmekriterien
- bestehende Profilbilder funktionieren unveraendert
- unterstuetzte Videos lassen sich hochladen und abspielen
- unbefugter Medienzugriff ist verhindert; Upload-Grenzen serverseitig durchgesetzt
- Matching und Profilaufbau werden nicht spuerbar langsamer
- Speicher- und Bandbreitenkosten messbar
- alle bestehenden Regressionstests gruen, Produktions-Build erfolgreich
- keine produktiven Datenbankaenderungen ohne ausdrueckliche Freigabe

## Bekannter Stand im Code (14.12.2026)
- `profiles.videos` (jsonb) existiert bereits; eine fruehere Video-Funktion (3 Profilvideos) wurde gebaut, aber wegen fehlender Browser-Kompatibilitaet von iPhone-Videos (.mov/HEVC) zurueckgestellt und durch 3 weitere Fotoplaetze ersetzt. Genau dieses Problem (Transcoding in ein kompatibles Format) ist der Kern der Infrastruktur-Entscheidung.
- Fotos liegen im oeffentlichen Bucket `avatars`; Storage-Regeln seit Migration 20: Upload nur eingeloggt, Ueberschreiben/Loeschen nur eigene Dateien oder Admin.

## Einschaetzung
- **Aufwand:** hoch (ca. 4 Wochen fuer eine Person laut Zeitplan; groesstes Risiko Transcoding und Wiedergabe auf allen Plattformen).
- **Benoetigte Infrastruktur:** Speicher fuer Originale und optimierte Versionen, Transcoding (Dienst oder eigene Edge-/Server-Verarbeitung), CDN-Auslieferung, Moderations-Workflow im Admin, ggf. Capacitor-Kamera-Plugin.
- **Moegliche Blocker:** Transcoding nicht in Supabase Edge Functions machbar (Laufzeit/Ressourcen) -> externer Dienst mit laufenden Kosten; Bandbreitenkosten bei oeffentlichem Bucket; App-Store-Pruefung (Moderation nutzergenerierter Videos, Melden/Blockieren Pflicht); Jugendschutz; fehlende Staging-Umgebung.
