// Datenschutzerklaerung FIGHTER (App, Web-App, Website) – Fassung 2.0.
// Grundlage: Entwurf des Inhabers vom 14.12.2026, ergaenzt um die im Code und in
// Supabase/Vercel geprueften Fakten (siehe docs/website/DATENSCHUTZ_PRUEFNOTIZEN.md).
// Keine Platzhalter veroeffentlichen: Unbestaetigtes wird allgemein formuliert.
// Bloecke: ['h', Titel] | ['p', Text] | ['ul', [..]] | ['addr', [Zeilen]] | ['b', Fett-Zwischentitel]
export default {
  title: 'Datenschutzerklärung',
  subtitle: 'FIGHTER – Combat & Sparring',
  version: 'Stand: 14. Dezember 2026 · Version 2.0',
  blocks: [
    ['h', '1. Geltungsbereich'],
    ['p', 'Diese Datenschutzerklärung informiert dich darüber, wie personenbezogene Daten im Zusammenhang mit der Nutzung von FIGHTER verarbeitet werden. FIGHTER ist eine digitale Plattform zur Vernetzung von Sportlern, Trainern, Gyms und weiteren Akteuren des Kampfsports.'],
    ['p', 'Diese Datenschutzerklärung gilt für:'],
    ['ul', ['die FIGHTER iOS-App,', 'die FIGHTER Web-App unter app.fighterapp.de,', 'die Website fighterapp.de,', 'die damit verbundenen digitalen Dienste und Kommunikationskanäle.']],
    ['p', 'Android-Nutzer können FIGHTER derzeit über die Web-App nutzen.'],

    ['h', '2. Verantwortlicher'],
    ['p', 'Verantwortlich für die Verarbeitung personenbezogener Daten im Sinne der Datenschutz-Grundverordnung (DSGVO) ist:'],
    ['addr', ['Junior Landu Mfumu', 'FIGHTER – Combat & Sparring', '{street}', '{zipCity}', 'Deutschland', '', 'E-Mail: {support}', 'Website: https://fighterapp.de']],

    ['h', '3. Grundsätze der Datenverarbeitung'],
    ['p', 'Personenbezogene Daten werden zweckgebunden und auf Grundlage der geltenden datenschutzrechtlichen Bestimmungen verarbeitet. Wir berücksichtigen insbesondere die Grundsätze der Datenminimierung, Transparenz, Speicherbegrenzung und Datensicherheit.'],
    ['p', 'Wir verkaufen keine personenbezogenen Daten.'],

    ['h', '4. Kategorien personenbezogener Daten'],
    ['p', 'Abhängig von deiner Nutzung von FIGHTER können folgende Daten verarbeitet werden:'],
    ['b', 'Registrierungs- und Kontodaten'],
    ['ul', ['E-Mail-Adresse', 'Benutzerkennung', 'Authentifizierungsinformationen (Passwort ausschließlich als Hash beim Authentifizierungsdienst bzw. Kennung des Anmeldedienstes Apple oder Google)', 'Registrierungsdatum, Kontostatus, Anmeldeaktivitäten']],
    ['b', 'Profil- und Sportdaten'],
    ['ul', ['Name, Alter, Geschlecht', 'Profilbilder, Biografie, verknüpfter Instagram- oder YouTube-Link (freiwillig)', 'Kampfsportarten, Gewichtsklasse, Größe und Gewicht (freiwillig), Gürtelgrad, Amateur- oder Profistatus, Trainingsziele', 'Stadt, Land und Region', 'Gym-Zugehörigkeit und deren Verifizierung', 'Kampfrekord (Siege, Niederlagen, Unentschieden, KOs) sowie hochgeladene Nachweise zur Verifizierung']],
    ['b', 'Interaktionsdaten'],
    ['ul', ['Swipes (Likes), Matches, blockierte Nutzer', 'Fight Requests, Trainings- und Terminanfragen', 'Chat-Nachrichten', 'Kampf- und Trainingshistorie, Ranglistenpunkte', 'Bewertungen und Kommentare zu Gyms und Trainern', 'Teilnahmen an Events, Meldungen und Feedback']],
    ['b', 'Standortdaten'],
    ['ul', ['bei Freigabe der Gerätestandort (GPS), sonst ein aus der IP-Adresse ungefähr ermittelter Ort oder die von dir gewählte Stadt (siehe Abschnitt 9)']],
    ['b', 'Technische Daten'],
    ['ul', ['IP-Adresse, Browser- und Betriebssysteminformationen, Zugriffszeitpunkte (Server-Protokolle der Hosting-Dienstleister)', 'Sitzungsinformationen (Anmeldetoken auf deinem Gerät)', 'Gerätekennung für Push-Benachrichtigungen (iOS), wenn du Benachrichtigungen erlaubst', 'technische Fehlerprotokolle']],
    ['b', 'Zahlungsdaten'],
    ['ul', ['bei kostenpflichtigen Event-Tickets oder Mitgliedschaften: Zahlungsstatus, Betrag und Zeitpunkt. Karten- und Kontodaten gibst du direkt beim Zahlungsdienstleister Stripe ein; FIGHTER erhält sie nicht.']],

    ['h', '5. Zwecke und Rechtsgrundlagen'],
    ['b', 'Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO)'],
    ['ul', ['Erstellung und Verwaltung deines Benutzerkontos', 'Bereitstellung der Plattform und ihrer Funktionen', 'Vermittlung geeigneter Trainings- und Sparringspartner', 'Bereitstellung von Chat und Fight Requests', 'Verwaltung von Profilen, Kampfrekorden und Ranglisten', 'Abwicklung von Event-Tickets und Mitgliedschaften', 'Bearbeitung nutzungsbezogener Supportanfragen']],
    ['b', 'Einwilligung (Art. 6 Abs. 1 lit. a DSGVO)'],
    ['p', 'Die Nutzung des genauen Gerätestandorts und Push-Benachrichtigungen erfolgen nur, wenn du sie in deinem Gerät oder Browser erlaubst. Du kannst die Einwilligung jederzeit in den Einstellungen deines Geräts oder Browsers widerrufen.'],
    ['b', 'Berechtigte Interessen (Art. 6 Abs. 1 lit. f DSGVO)'],
    ['p', 'Soweit unsere berechtigten Interessen deine Rechte und Freiheiten nicht überwiegen, verarbeiten wir Daten für:'],
    ['ul', ['Gewährleistung der IT-Sicherheit', 'Verhinderung von Betrug und Missbrauch (z. B. Erkennung doppelt verwendeter Profilbilder)', 'Durchsetzung der Nutzungsbedingungen und Schutz der Community', 'Fehleranalyse', 'Geltendmachung und Abwehr von Rechtsansprüchen']],
    ['b', 'Rechtliche Verpflichtungen (Art. 6 Abs. 1 lit. c DSGVO)'],
    ['p', 'Eine Verarbeitung kann erforderlich sein, um gesetzlichen Auskunfts-, Aufbewahrungs- oder sonstigen Pflichten nachzukommen, insbesondere steuer- und handelsrechtlichen Aufbewahrungspflichten bei Zahlungen.'],

    ['h', '6. Registrierung und Authentifizierung'],
    ['p', 'Für die Nutzung kontobezogener Funktionen ist eine Registrierung erforderlich. Du kannst dich mit E-Mail-Adresse und Passwort registrieren oder mit „Mit Apple anmelden“ bzw. „Mit Google anmelden“.'],
    ['p', 'Die Anmeldung wird über den Authentifizierungsdienst von Supabase abgewickelt. Passwörter werden dort ausschließlich als kryptografischer Hash gespeichert; wir können sie nicht einsehen. Bei der Anmeldung über Apple oder Google erhalten wir von diesen Anbietern deine E-Mail-Adresse und eine Benutzerkennung; es gelten zusätzlich deren Datenschutzbestimmungen. Nach der Anmeldung wird ein Sitzungstoken auf deinem Gerät gespeichert, damit du angemeldet bleibst.'],
    ['p', 'Ohne die erforderlichen Registrierungsdaten können bestimmte Funktionen von FIGHTER nicht bereitgestellt werden. Ohne Konto kannst du im Gastmodus die Rangliste, Gyms und Events ansehen.'],

    ['h', '7. Benutzerprofile und Sichtbarkeit'],
    ['p', 'FIGHTER ermöglicht es dir, ein sportbezogenes Profil zu erstellen. Dein Profil (Name, Alter, Profilbilder, Biografie, Kampfsport, Gewichtsklasse, Stadt, Gym, Kampfrekord, Status und Verifizierungen) ist für andere registrierte Nutzer sichtbar, insbesondere in der Matching-Ansicht, in Profilansichten und in den Ranglisten.'],
    ['p', 'Ohne Anmeldung (Gastmodus) zeigt die Rangliste ausgewählte Angaben: Vorname, Kampfsport, Stadt, Bilanz und Ranglistenpunkte. Profilbilder werden über öffentlich abrufbare Bildadressen ausgeliefert.'],
    ['p', 'Bitte berücksichtige, dass andere Nutzer sichtbare Profilinformationen wahrnehmen und gegebenenfalls außerhalb der Plattform speichern können. Du kannst andere Nutzer blockieren; blockierte Nutzer werden dir nicht mehr angezeigt und können dich nicht mehr kontaktieren.'],

    ['h', '8. Matching und Empfehlungen'],
    ['p', 'FIGHTER verarbeitet sportbezogene Profilinformationen, um dir passende Trainingspartner vorzuschlagen. Berücksichtigt werden insbesondere Kampfsportart, Gewichtsklasse, Amateur- oder Profistatus, Entfernung bzw. Region sowie bisherige Interaktionen (z. B. bereits geswipte oder blockierte Profile).'],
    ['p', 'Ranglisten werden nach festen, für alle gleichen Regeln aus Kampfrekord, Gürtelgrad und Verifizierungsstatus berechnet. Eine automatisierte Entscheidung im Sinne von Art. 22 DSGVO, die dir gegenüber rechtliche Wirkung entfaltet oder dich in ähnlicher Weise erheblich beeinträchtigt, findet nicht statt.'],

    ['h', '9. Standortdaten'],
    ['p', 'FIGHTER nutzt Standortinformationen, um Sportler, Gyms und Events in deiner Umgebung zu finden und Entfernungen anzuzeigen.'],
    ['ul', ['Gerätestandort: nur, wenn du die Standortfreigabe in iOS bzw. im Browser erteilst (Einwilligung). Die Freigabe kannst du jederzeit in den Einstellungen widerrufen.', 'Ungefähre Ermittlung über die IP-Adresse: Ist kein Gerätestandort verfügbar, wird deine IP-Adresse an die Dienste ipapi.co bzw. ip-api.com übermittelt, um die ungefähre Stadt zu bestimmen (berechtigtes Interesse an einer sinnvollen Voreinstellung). Du kannst die Stadt jederzeit manuell ändern.', 'Gewählte Stadt: Du kannst deine Stadt auch selbst auswählen.']],
    ['p', 'Anderen Nutzern wird dein genauer Standort nicht angezeigt, sondern nur deine Stadt, die ungefähre Entfernung und auf Karten ein gerundeter Standort (Raster von etwa 5 km). Für Hinweise auf Events in deiner Nähe wird dein gespeicherter Standort serverseitig mit dem Ort des Events abgeglichen.'],
    ['p', 'Eine Deaktivierung der Standortfreigabe kann die Verfügbarkeit standortbezogener Funktionen einschränken.'],

    ['h', '10. Chat und Kommunikation'],
    ['p', 'FIGHTER ermöglicht nach einem Match die Kommunikation zwischen Nutzern. Nachrichten werden in unserer Datenbank gespeichert, um die Chatfunktion bereitzustellen. Die Übertragung ist transportverschlüsselt (HTTPS); eine Ende-zu-Ende-Verschlüsselung findet nicht statt. Zugriff haben die beteiligten Nutzer; durch Zugriffsregeln in der Datenbank ist sichergestellt, dass andere Nutzer Nachrichten nicht lesen können.'],
    ['p', 'Wenn Inhalte gemeldet werden oder konkrete Hinweise auf Missbrauch bestehen, kann eine Prüfung durch den Betreiber erforderlich sein. Nachrichten werden gespeichert, solange das Match bzw. die Konten der Beteiligten bestehen.'],
    ['p', 'Bitte teile keine vertraulichen oder besonders sensiblen Informationen, sofern dies für die Nutzung der Plattform nicht erforderlich ist.'],

    ['h', '11. Kampfrekorde und Ranglisten'],
    ['p', 'Freiwillig hinterlegte sportliche Ergebnisse (Siege, Niederlagen, Unentschieden, KOs) werden verarbeitet, um Kampfrekorde, Profile und Ranglisten bereitzustellen. Zur Verifizierung kannst du Nachweise hochladen, die ausschließlich der Prüfung durch den Betreiber dienen. Ranglisten sind für registrierte Nutzer und in eingeschränktem Umfang (siehe Abschnitt 7) auch ohne Anmeldung sichtbar.'],

    ['h', '12. Gyms, Trainer und Mitgliedschaften'],
    ['p', 'FIGHTER verarbeitet Informationen zu Gyms und Trainern, insbesondere Namen, Adressen, Kontaktdaten, Öffnungszeiten, sportliche Angebote sowie die Zuordnung von Sportlern zu Gyms. Gym-Mitgliedschaften können über einen Gym-Code verifiziert werden. Nutzer können Gyms und Trainer bewerten und kommentieren; Bewertungen sind für andere Nutzer sichtbar.'],
    ['p', 'Angaben zu Gyms stammen aus öffentlich zugänglichen Quellen, von den Gyms selbst oder von Nutzern. Soweit dabei personenbezogene Daten (z. B. von Inhabern oder Trainern) verarbeitet werden, die nicht bei der betroffenen Person erhoben wurden, gelten die Informationen dieser Erklärung im Sinne von Art. 14 DSGVO; Betroffene können sich jederzeit an uns wenden.'],

    ['h', '13. Fotos und Medien'],
    ['p', 'Profilbilder und andere von dir hochgeladene Medien werden verarbeitet und gespeichert, um dein Profil und die Plattformfunktionen bereitzustellen. Hochgeladene Bilder werden zur Speicherplatzersparnis verkleinert. Zum Schutz vor gefälschten Profilen werden Profilbilder serverseitig auf Duplikate geprüft (Vergleich eines Bild-Fingerabdrucks); auffällige Bilder können ausgeblendet und vom Betreiber geprüft werden. Biometrische Verfahren werden nicht eingesetzt.'],
    ['p', 'Du solltest ausschließlich Inhalte hochladen, zu deren Nutzung und Veröffentlichung du berechtigt bist. Eine künftige Einführung von Video-Uploads erfolgt erst nach gesonderter datenschutzrechtlicher Prüfung.'],

    ['h', '14. Besondere Kategorien personenbezogener Daten'],
    ['p', 'FIGHTER ist keine medizinische Plattform. Bitte veröffentliche keine medizinischen Unterlagen, Diagnosen oder sonstigen besonders sensiblen Informationen. Wir fordern keine besonderen Kategorien personenbezogener Daten im Sinne von Art. 9 DSGVO an.'],

    ['h', '15. Sicherheit, Moderation und administrative Zugriffe'],
    ['p', 'Personenbezogene Daten werden verarbeitet, um die Sicherheit der Plattform zu gewährleisten, Missbrauch zu verhindern und Meldungen zu bearbeiten. Hierzu gehören Kontoinformationen, gemeldete Inhalte, Nachweise zu Kampfrekorden und Gym-Mitgliedschaften sowie Informationen zu Sperrungen.'],
    ['p', 'Administrative Zugriffe sind auf den Betreiber beschränkt und erfolgen nur, soweit dies für den jeweiligen Zweck erforderlich ist (z. B. Verifizierung, Moderation, Support).'],

    ['h', '16. Hosting und technische Dienstleister'],
    ['p', 'Für den Betrieb von FIGHTER setzen wir folgende Dienstleister ein. Soweit sie als Auftragsverarbeiter tätig sind, erfolgt dies auf Grundlage eines Vertrags nach Art. 28 DSGVO.'],
    ['b', 'Supabase'],
    ['p', 'Zweck: Datenbank, Dateispeicher (Profilbilder), Authentifizierung und serverseitige Funktionen. Anbieter: Supabase Inc., USA. Die Datenbank wird in der Region EU-West (Irland) betrieben. Datenschutzhinweise: https://supabase.com/privacy'],
    ['b', 'Vercel'],
    ['p', 'Zweck: Hosting und Auslieferung der Web-App und der Website. Dabei werden technisch notwendige Zugriffsdaten (z. B. IP-Adresse, Zeitpunkt, aufgerufene Seite) in Server-Protokollen verarbeitet. Anbieter: Vercel Inc., USA. Datenschutzhinweise: https://vercel.com/legal/privacy-policy'],
    ['b', 'Resend'],
    ['p', 'Zweck: Versand konto- und nutzungsbezogener E-Mails (z. B. Hinweise zu deinem Profil). Verarbeitet werden E-Mail-Adresse, Name und Inhalt der Nachricht. Anbieter: Resend Inc., USA. Datenschutzhinweise: https://resend.com/legal/privacy-policy'],
    ['b', 'Stripe'],
    ['p', 'Zweck: Abwicklung von Zahlungen für Event-Tickets und Mitgliedschaften. Stripe verarbeitet die von dir eingegebenen Zahlungsdaten als eigener Verantwortlicher bzw. als Zahlungsdienstleister. Anbieter: Stripe Payments Europe Ltd., Irland. Datenschutzhinweise: https://stripe.com/de/privacy'],
    ['b', 'Apple Push Notification Service'],
    ['p', 'Zweck: Zustellung von Push-Benachrichtigungen in der iOS-App (z. B. neue Nachrichten, Matches, Events in deiner Nähe), sofern du Benachrichtigungen erlaubst. Verarbeitet werden eine Gerätekennung und der Inhalt der Benachrichtigung. Anbieter: Apple Inc. Datenschutzhinweise: https://www.apple.com/legal/privacy/'],
    ['b', 'IP-basierte Standortermittlung'],
    ['p', 'ipapi.co (Kloudend Inc., USA) und ip-api.com (Deutschland/USA), siehe Abschnitt 9.'],
    ['b', 'Google Fonts (Web-App)'],
    ['p', 'Die Web-App lädt Schriftarten von Servern der Google Ireland Limited. Dabei wird deine IP-Adresse an Google übermittelt. Rechtsgrundlage ist unser berechtigtes Interesse an einer einheitlichen Darstellung. Die Website fighterapp.de verwendet selbst gehostete Schriften. Datenschutzhinweise: https://policies.google.com/privacy'],
    ['b', 'Karten'],
    ['p', 'Wenn du eine Route zu einem Gym öffnest, wirst du zu Apple Karten oder Google Maps weitergeleitet. Erst dann werden Daten an den jeweiligen Anbieter übermittelt; es gelten dessen Datenschutzbestimmungen.'],

    ['h', '17. Empfänger personenbezogener Daten'],
    ['p', 'Personenbezogene Daten können im erforderlichen Umfang an folgende Empfängerkategorien übermittelt werden:'],
    ['ul', ['technische Dienstleister, Hosting- und Infrastrukturanbieter', 'E-Mail- und Zahlungsdienstleister', 'andere Nutzer im Rahmen der jeweiligen Plattformfunktion', 'Gyms und Event-Veranstalter, soweit du an deren Angeboten teilnimmst', 'Behörden und Gerichte, soweit eine gesetzliche Verpflichtung besteht']],

    ['h', '18. Internationale Datenübermittlungen'],
    ['p', 'Einige der eingesetzten Dienstleister haben ihren Sitz in den USA oder können von dort auf Daten zugreifen (Supabase, Vercel, Resend, Apple, Google, ipapi.co). Übermittlungen in die USA erfolgen auf Grundlage des Angemessenheitsbeschlusses der EU-Kommission zum EU-US Data Privacy Framework, soweit der Empfänger danach zertifiziert ist, andernfalls auf Grundlage von EU-Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO). Informationen zu den jeweiligen Garantien erhältst du auf Anfrage über die unten genannte Kontaktadresse.'],

    ['h', '19. Cookies und lokale Speicherung'],
    ['p', 'Die App und die Web-App speichern Informationen auf deinem Gerät (Local Storage), die für den Betrieb erforderlich sind: deine Anmeldesitzung, Sprache, Design (hell/dunkel), zuletzt geöffneter Bereich, blockierte Nutzer, gesehene Hinweise und ein Einladungscode. Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG, da diese Speicherungen für den von dir gewünschten Dienst unbedingt erforderlich sind.'],
    ['p', 'Die Website fighterapp.de setzt keine Cookies. Sie speichert nur deine Sprachauswahl lokal in deinem Browser. Wenn auf diesem Gerät noch eine Anmeldung aus der früheren Web-App unter fighterapp.de gespeichert ist, wird sie einmalig an die Web-App unter app.fighterapp.de übergeben, damit du angemeldet bleibst, und anschließend auf der Website gelöscht.'],
    ['p', 'Wir setzen keine Analyse-, Tracking- oder Werbe-Cookies ein.'],

    ['h', '20. Marketing und Reichweitenmessung'],
    ['p', 'FIGHTER nutzt soziale Medien, insbesondere TikTok und Instagram, zur Bekanntmachung der Plattform. Beim Aufruf unserer Social-Media-Profile gelten die Datenschutzbestimmungen der jeweiligen Plattformbetreiber.'],
    ['p', 'In App, Web-App und Website setzen wir derzeit keine Tracking-Pixel, Werbe-SDKs oder Analysedienste ein. Sollte sich das ändern, informieren wir in dieser Erklärung darüber und holen erforderliche Einwilligungen vorher ein.'],
    ['p', 'Die Nutzung von FIGHTER setzt keine Einwilligung zur Teilnahme an Marketingvideos oder öffentlichen Trainingsaufnahmen voraus.'],

    ['h', '21. Kontaktaufnahme und Kundenservice'],
    ['p', 'Wenn du uns per E-Mail oder über das Partnerformular der Website kontaktierst, verarbeiten wir deine Angaben zur Bearbeitung der Anfrage. Das Formular öffnet dein eigenes E-Mail-Programm; es werden keine Daten über die Website selbst übertragen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO bei vertragsbezogenen Anfragen bzw. Art. 6 Abs. 1 lit. f DSGVO bei sonstigen Anfragen; unser berechtigtes Interesse liegt in der sachgerechten Bearbeitung deiner Anfrage. Anfragen werden gelöscht, wenn sie abschließend bearbeitet sind und keine Aufbewahrungspflichten bestehen.'],

    ['h', '22. Speicherdauer'],
    ['p', 'Personenbezogene Daten werden nur so lange gespeichert, wie dies für den jeweiligen Zweck erforderlich ist. Kontodaten, Profile, Nachrichten und Medien speichern wir grundsätzlich, solange dein Konto besteht. Mit der Löschung deines Kontos werden sie gelöscht (siehe Abschnitt 23).'],
    ['p', 'Eine längere Speicherung kann aufgrund gesetzlicher Aufbewahrungspflichten (z. B. Zahlungsbelege bis zu zehn Jahre), laufender Rechtsstreitigkeiten oder zur Aufklärung von Missbrauch erforderlich sein. Server-Protokolle werden von den Hosting-Dienstleistern nach deren Fristen automatisch gelöscht.'],

    ['h', '23. Kontolöschung'],
    ['p', 'Du kannst dein Konto jederzeit in der App unter Einstellungen → „Account löschen“ löschen oder dich an {support} wenden.'],
    ['p', 'Bei der Löschung werden dein Profil, deine Profilbilder, deine Anmeldedaten, Likes, Matches, Chats (einschließlich der Nachrichten im jeweiligen Chat), Kampf- und Trainingshistorie, Bewertungen und Kommentare sowie Event-Anmeldungen gelöscht. Bezahlte Event-Teilnahmen bleiben ohne Personenbezug für gesetzliche Aufbewahrungspflichten erhalten; von dir eingereichte Meldungen und Feedback werden anonymisiert.'],

    ['h', '24. Minderjährige'],
    ['p', 'FIGHTER richtet sich ausschließlich an Personen ab 18 Jahren. Sollten wir feststellen, dass Daten einer Person verarbeitet werden, die diese Voraussetzung nicht erfüllt, löschen wir das Konto und die Daten.'],

    ['h', '25. Deine Datenschutzrechte'],
    ['p', 'Nach Maßgabe der gesetzlichen Voraussetzungen hast du insbesondere folgende Rechte:'],
    ['ul', ['Auskunft (Art. 15 DSGVO)', 'Berichtigung (Art. 16 DSGVO)', 'Löschung (Art. 17 DSGVO)', 'Einschränkung der Verarbeitung (Art. 18 DSGVO)', 'Datenübertragbarkeit (Art. 20 DSGVO)', 'Widerspruch (Art. 21 DSGVO)', 'Widerruf einer erteilten Einwilligung (Art. 7 Abs. 3 DSGVO)']],
    ['p', 'Eine erteilte Einwilligung kannst du jederzeit mit Wirkung für die Zukunft widerrufen. Die Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung bleibt unberührt.'],

    ['h', '26. Widerspruchsrecht'],
    ['p', 'Du hast das Recht, aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit gegen eine Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. e oder f DSGVO Widerspruch einzulegen. Bei einer Verarbeitung zum Zweck der Direktwerbung kannst du jederzeit ohne Angabe von Gründen widersprechen. Zur Ausübung deiner Rechte wende dich an {support}.'],

    ['h', '27. Beschwerderecht'],
    ['p', 'Du hast gemäß Art. 77 DSGVO das Recht, dich bei einer Datenschutzaufsichtsbehörde zu beschweren. Für uns zuständig ist:'],
    ['addr', ['Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen (LDI NRW)', 'Kavalleriestraße 2–4', '40213 Düsseldorf', 'E-Mail: poststelle@ldi.nrw.de', 'Website: https://www.ldi.nrw.de']],

    ['h', '28. Datensicherheit'],
    ['p', 'Wir treffen dem Risiko angemessene technische und organisatorische Maßnahmen nach Art. 32 DSGVO, insbesondere: Transportverschlüsselung (HTTPS/TLS) für alle Verbindungen, Zugriffsregeln auf Datenbankebene (Row Level Security), sodass Nutzer nur auf die für sie bestimmten Daten zugreifen können, Beschränkung administrativer Zugriffe auf den Betreiber, sowie gerundete Standortangaben gegenüber anderen Nutzern.'],

    ['h', '29. Änderungen dieser Datenschutzerklärung'],
    ['p', 'Diese Datenschutzerklärung wird angepasst, wenn sich rechtliche Anforderungen, technische Systeme oder Datenverarbeitungen ändern. Die jeweils gültige Fassung ist auf der Website und in der App abrufbar. Soweit für neue Verarbeitungszwecke eine Einwilligung erforderlich ist, wird diese gesondert eingeholt.'],

    ['h', '30. Datenschutzkontakt'],
    ['p', 'Bei Fragen zum Datenschutz erreichst du uns unter {support}.'],
    ['p', 'FIGHTER – Combat & Sparring · Connecting the world of combat sports.'],
  ],
};
