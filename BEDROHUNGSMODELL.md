# Bedrohungsmodell (Skizze, Stand 21.12.2026)

**Status:** Entwurf zur Besprechung. Erstellt aus dem Lesen von `CLAUDE.md`, `HANDOVER.md`, `LIESMICH.txt`, `sync.js`, `forms.js`, `formular-empfang-wordpress.txt` und Teilen von `index.html`. Es ist kein Sicherheitsgutachten, kein Penetrationstest und keine rechtliche oder datenschutzrechtliche Bewertung. Alles, was hier als „Lücke“ oder „prüfen“ steht, ist eine Arbeitsannahme aus dem Code, nicht als Fehler bestätigt. Bei „vorhanden“ ist die Stelle im Code benannt.

Zweck: festhalten, was geschützt werden soll, wer oder was es bedrohen kann, was schon dagegen getan wird und was als Nächstes geprüft werden sollte. Grundlage für spätere Sicherheits-Reviews.

## 1. Was geschützt werden soll

| Schutzgut | Warum | Wichtigstes Ziel |
|---|---|---|
| Patientenakten (Anamnese, Diagnosen, Dokumentation, Fotos, Dokumente) | Gesundheitsdaten | Vertraulichkeit, Integrität, Nachvollziehbarkeit |
| Stammdaten, Termine, Rechnungen, Zahlungen | personenbezogen, steuerrelevant | Vertraulichkeit, Vollständigkeit |
| Schlüssel und Passwörter (App-Passwort, Abgleich-Passwort, Einrichtungspasswort, private Schlüssel) | öffnen alles andere | Vertraulichkeit |
| Verfügbarkeit der Praxisdaten | Praxisbetrieb | Datenverlust vermeiden (Sicherung, Abgleich) |
| Auslieferung der App (Code) | Wer den Code ändert, sieht alles | Integrität |

## 2. Systemübersicht und Datenflüsse

1. **Gerät (Tablet, Handy):** PWA. Strukturierte Daten im Browser-Speicher, Dateien und Bilder in IndexedDB. Speicherung verschlüsselt (AES-GCM), App-Sperre verpflichtend (`index.html`, Abschnitt „Speicher mit verpflichtender Verschlüsselung“). Nach dem Entsperren bleibt ein nicht exportierbarer Schlüssel bis 20 Minuten nach der letzten Nutzung im IndexedDB (Sitzung merken).
2. **Praxis-Server (WordPress bei IONOS, Snippet `formular-empfang-wordpress.txt`):** Postfach für Webformulare, Geräte-Abgleich, Text-E-Mails, Kalenderabruf. Ablage in `wp-content/ka-daten` (von außen gesperrt).
3. **Patienten-Webformulare** (`anmeldung.html`, `anamnese.html`, …): derzeit auf GitHub Pages, künftig `app.kreuzberg-aesthetik.de`. Verschlüsselung im Browser des Patienten mit dem öffentlichen Schlüssel der Praxis (RSA-OAEP + AES-GCM, `forms.js`).
4. **Geräte-Abgleich:** Ende-zu-Ende-verschlüsselt. Schlüssel entsteht aus dem Abgleich-Passwort (PBKDF2, 250.000 Durchläufe, SHA-256, `sync.js`). Der Server sieht nur verschlüsselte Daten.
5. **E-Mail:** Terminbestätigung und -erinnerung als passwortgeschützte PDF (AES, Passwort aus Geburtsdatum, PLZ und Handynummer), Mailtext nur mit Vornamen. Text-Mails laufen über den Server im Klartext (nur HTTPS), laut `HANDOVER.md` ohne Anhang, außer geschützter PDF.
6. **Externe Kalender (Google, Apple, Outlook):** Der Server holt die iCal-Datei (Host-Liste, `wp_safe_remote_get`). Gegenrichtung: Kalender ohne Namen unter einem geheimen 32-stelligen Code.
7. **Sicherung und Export:** ZIP-Sicherung, mit Passwort AES-256 (`LIESMICH.txt`). Rechnungs-Export für die Buchhaltung ist unverschlüsselt (Hinweis im Fenster).
8. **Handy-Verbindung:** WebRTC im lokalen Netz, bisher nur Verbindungstest.
9. **Entwicklung:** GitHub (Code, kein Patientendatenfluss), CI mit Leserechten, Auslieferung über GitHub Pages bzw. künftig IONOS.

## 3. Vertrauensgrenzen

- Zwischen Gerät und Server: Der Server wird nicht als vertrauenswürdig für Inhalte behandelt (er sieht nur Verschlüsseltes), wohl aber für die Auslieferung des öffentlichen Schlüssels und der Text-Mails.
- Zwischen Patient und Praxis: Patienten-Browser und Eingaben sind nicht vertrauenswürdig (Formulare können missbraucht werden).
- Zwischen App und importierten Daten: Formulare aus dem Postfach, ZIP-Importe, PDFs, iCal-Dateien und Rechnungen aus PDF kommen von außen.
- Zwischen Praxis und Dritten: Buchhaltungsprogramm, Mail-Anbieter, externe Kalender.

## 4. Annahmen und Nicht-Ziele

- Der Praxisinhaber ist vertrauenswürdig. Angreifer mit entsperrtem Gerät und Praxispasswort sind nicht Teil des Modells.
- Schutz gegen staatliche Angreifer und gegen Schwachstellen im Betriebssystem oder Browser des Tablets sind nicht Ziel.
- Die App läuft auf einem aktuellen Android-Tablet mit Geräteverschlüsselung und Bildschirmsperre. Das ist eine Annahme, keine Prüfung.

## 5. Bedrohungen, Gegenmaßnahmen, Prüfaufträge

Priorität ist eine grobe Einschätzung (hoch, mittel, niedrig) nach Schaden und Wahrscheinlichkeit.

| Nr | Bedrohung | Vorhanden (Beleg) | Lücke oder Prüfauftrag | Prio |
|---|---|---|---|---|
| T1 | **Austausch des öffentlichen Schlüssels:** Wer den Praxis-Server (WordPress) kontrolliert, kann den ausgelieferten Schlüssel ersetzen. Patienten verschlüsseln ihre Formulare dann für den Angreifer. | Schlüssel kommt von `/schluessel` (`forms.js`, `praxisKey()`). Datenablage verschlüsselt, Ordner gesperrt. | Im Code ist kein festgelegter Fingerabdruck des Schlüssels in den Formularen zu sehen. Prüfen, ob die Formulare den Schlüssel gegen einen fest eingebauten Fingerabdruck prüfen können. Eine Änderung hier betrifft Verschlüsselung und Serverformat und braucht Vorabsprache. | hoch |
| T2 | **Cross-Site-Scripting in der App:** Eingaben aus Formularen, importierten ZIPs, PDFs oder Kalendern werden unmaskiert in die Oberfläche eingesetzt. Wegen `unsafe-inline` in der Sicherheitsrichtlinie würde das Schadcode ausführen können. | Die Sicherheitsrichtlinie erlaubt Verbindungen nur zu eigener Herkunft und dem Praxis-Server (`index.html`, `tests/csp.mjs`). Das begrenzt Abfluss. Es gibt eine Maskierungsfunktion `esc()`. | Stand 21.12.2026: Review erfolgt, siehe `SICHERHEITSREVIEW-EINGABEN.md`. Keine Ausführung bei Formular-, Patienten-, Rechnungs- und iCal-Daten. F2 (Terminzeit, Nummer, Farben) seit 2026-12-21-a behoben. Rest-Prüfung (F5) am 22.12.2026 erfolgt: getarnte Dateien führten beim Öffnen Code aus, seit 2026-12-22-b behoben (`blobSafe`, Test `dateien-von-aussen`). `unsafe-inline` bleibt ein größerer Umbau. | hoch |
| T3 | **Gerät verloren oder gestohlen:** Zugriff auf Daten im Gerät. | Verpflichtende Verschlüsselung und App-Sperre, automatische Sperre, Schlüssel nicht exportierbar, Sitzung höchstens 20 Minuten. Seit 2026-12-23-a kann mit entsperrter App und Passkey ein neues App-Passwort gesetzt werden (ohne das alte); wer die Gerätesperre kennt, konnte per Passkey schon vorher entsperren. | Prüfen: Begrenzung von Fehlversuchen, Mindeststärke des App-Passworts, Verhalten beim Wiederöffnen. Ablauf bei Verlust (Abgleich-Zugang sperren) nicht dokumentiert. | mittel |
| T4 | **Schwaches Abgleich-Passwort:** Wer Server-Daten erbeutet, kann Passwörter offline raten. | PBKDF2 mit 250.000 Durchläufen, AES-GCM. Der Zugangs-Token wird vom Schlüssel getrennt abgeleitet. | Die Ableitung nutzt einen festen Salt (`ka-abgleich-v1`). Prüfen: Mindestlänge, Stärkeanzeige, ob ein anderes Verfahren oder ein zufälliger Salt sinnvoll wäre. Ableitung und Format zu ändern ist ein Fall für Vorabsprache. | mittel |
| T5 | **Server kompromittiert oder Hosting-Wechsel:** Zugriff auf Ablage, Mails, Konfiguration. | Nur verschlüsselte Daten im Abgleich und Postfach, Benachrichtigungen ohne Namen und PDF. Fehlversuch-Zähler, Größen- und Mengengrenzen, `hash_equals`, Herkunftsprüfung. | Text-Mails liegen auf dem Server im Klartext vor. Das Einrichtungspasswort ist im Snippet leer lieferbar („leer = keine Prüfung“). Prüfen, ob es gesetzt ist. Bei Umzug auf `app.kreuzberg-aesthetik.de` die Liste `ERLAUBT` anpassen. Die Herkunftsprüfung ist kein Schutz gegen Skripte außerhalb des Browsers. | mittel |
| T6 | **Missbrauch der Formular-Eingänge:** Spam, Datenflut, manipulierte Pakete. | Größenlimit (12 MB), höchstens 300 Formulare, Rate-Limit pro IP, Herkunftsprüfung. | Geprüft am 21.12.2026: Ein fehlerhaft aufgebautes, aber gültig verschlüsseltes Paket blockierte den Abruf des Postfachs (F1 in `SICHERHEITSREVIEW-EINGABEN.md`). Seit 2026-12-21-a behoben (Prüfung je Paket, fehlerhafte werden gemeldet, Test `eingaenge-robust`). Offen: Herkunftsprüfung nur mit `Origin`-Header (F4). | niedrig bis mittel |
| T7 | **Lieferkette:** Veränderter Code oder veränderte Bibliotheken. | Service Worker lädt Updates im Hintergrund und aktiviert erst nach Tipp („Jetzt aktualisieren“). CI mit Leserechten. Zwei-Faktor-Regeln in `CLAUDE.md`. | Eingebundene Bibliotheken (`pdf-lib.min.js`, `pdfjs`, `lib-jsqr.js`, `lib-qrcode.js`) ohne dokumentierte Version und Prüfsumme. `pdfjs` seit 2026-12-22-c auf 6.5.438 (vorher 3.11.174 mit CVE-2024-4367), Fassung und Herkunft in `HANDOVER.md`. Keine `package-lock.json`. Keine automatische Prüfung auf bekannte Schwachstellen und auf versehentliche Zugangsdaten. Wer die Auslieferung (GitHub, später IONOS) kontrolliert, kontrolliert den Code. | mittel |
| T8 | **E-Mail an Falsche oder Mitleser:** Terminbestätigung, Erinnerung. | Termindaten nur in geschützter PDF (R6/AES-256), Mailtext nur mit Vornamen, kein Versand ohne Einwilligung. | Das PDF-Passwort besteht aus Daten, die dem Patienten bekannt sind. Das ist eine bewusste Entscheidung des Praxisinhabers. Restrisiko dokumentieren. | niedrig bis mittel |
| T9 | **Sicherungen und Exporte gelangen in falsche Hände.** | Sicherung mit Passwort AES-256. Hinweis im Export-Fenster, dass Exportdateien unverschlüsselt sind. | Ablage der Sicherungen (Tablet, Quick Share, Cloud) und Wiederherstellungstest regelmäßig festlegen. Exporte (Rechnungen) enthalten Namen und Leistungen. | mittel |
| T10 | **Datenverlust:** Gerätedefekt, Passwort vergessen, Abgleichkonflikt. | Sicherung (ZIP), Abgleich, Rückwärtskompatibilität. | Passwort vergessen heißt Daten unlesbar (gewollt). Prüfen: regelmäßiger Wiederherstellungstest, Konfliktauflösung (laut `HANDOVER.md` global, nicht pro Akte). | mittel |
| T11 | **Manipulierte Änderungshistorie:** Medizinische Dokumentation nachträglich unbemerkt ändern. | Änderungshistorie (`auditOne`, `auditPush`, `auditDiff`), Hinweis auf Nachvollziehbarkeit in `CLAUDE.md`. | Die Historie liegt im selben Datenbestand. Gegen jemanden mit Zugriff auf die Daten ist sie nicht manipulationssicher. Ob das fachlich oder rechtlich nötig ist, entscheidet der Praxisinhaber mit seiner Rechtsberatung. | niedrig bis mittel |
| T12 | **Geheimer Kalender-Link gelangt nach außen.** | 32-stelliger Zufallscode, Kalender ohne Namen. | Hinweis, den Link nicht weiterzugeben, und Möglichkeit, ihn zu ersetzen, prüfen. | niedrig |
| T13 | **Kalenderabruf als Umweg (SSRF).** | Feste Host-Liste (Google, Microsoft, iCloud), nur HTTPS, `wp_safe_remote_get`, 2 Weiterleitungen, Größenlimit. | Keine. Bei Änderungen an der Liste erneut prüfen. | niedrig |
| T14 | **Drittanbieter (Buchhaltungsprogramm, Mail).** | Hinweise im Export-Fenster, Option ohne Namen und ohne PDF. | Auftragsverarbeitungsvertrag und Unterauftragsverarbeiter mit Rechtsberatung klären (Accountable: KI-Anbieter in den USA, Schweigepflicht nach § 203 StGB). | mittel |
| T15 | **Einsehen durch Dritte am Bildschirm, Screenshots.** | Automatische Sperre, Ausblenden der Namen im Kalender (Auge-Symbol). | Ausweiten auf weitere Ansichten nur auf Wunsch. | niedrig |
| T16 | **Handy-Verbindung (WebRTC):** noch nicht ausgebaut. | Nur lokales Netz, nur Test. | Vor dem Ausbau zur Fotoübertragung neu bewerten (Wer darf sich verbinden, Zuordnung zur Akte, Speicherung). | später |

## 6. Vorschlag für die Reihenfolge der Prüfungen

1. **T2:** Prüfung aller Stellen, an denen Daten von außen in die Oberfläche gelangen. Eher Review als Umbau.
2. **T1:** Bewertung, ob und wie der Schlüssel der Praxis in den Formularen festgelegt werden kann. Berührt Verschlüsselung und Serverformat.
3. **T3 und T4:** Passwortregeln, Fehlversuche, Salt. Berührt Verschlüsselung.
4. **T7:** Liste der Bibliotheken mit Version und Prüfsumme anlegen, Abhängigkeits- und Geheimnis-Prüfung in der CI ergänzen.
5. **T5:** Einrichtungspasswort gesetzt? Herkunftsliste beim Umzug anpassen.
6. **T9 und T10:** Wiederherstellungstest und Ablage der Sicherungen festlegen.
7. **Vor dem Launch:** Prüfung durch eine unabhängige Fachperson. Die rechtliche Einordnung (DSGVO, Schweigepflicht) liegt beim Praxisinhaber und seiner Rechtsberatung.

Punkte 1 bis 3 betreffen Verschlüsselung und Datenformate. Dafür sind ein stärkeres Modell und mehr Aufwand sinnvoll (siehe `CLAUDE.md`). Der Praxisinhaber entscheidet.
