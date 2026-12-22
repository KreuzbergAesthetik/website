# Sicherheitsreview: Stellen mit Daten von außen (21.12.2026)

Gehört zu `BEDROHUNGSMODELL.md` (T2 und T6). Stand der Code-Basis beim Review: Version 2026-12-20-a, dabei wurde nichts am Code geändert. **F1 und F2 sind seit Version 2026-12-21-a behoben, F3 seit 2026-12-22-a, F5 seit 2026-12-22-b** (siehe unten). Alle Versuche liefen lokal mit erfundenen Daten in einem Testbrowser, nichts davon auf dem echten Server. Kein Penetrationstest.

## Vorgehen
1. Alle Stellen gesucht, an denen Text als HTML eingesetzt wird (`innerHTML` u. ä.): 206 im Hauptskript, dazu die Hilfsdateien und Patientenseiten. Zusammengesetzte HTML-Zeichenketten auf nicht maskierte Werte geprüft.
2. Eingabewege durchgegangen: Webformulare über das Postfach, Sicherung und ZIP-Import, Geräte-Abgleich, iCal-Kalender, Teilen-an-die-App, URL-Parameter.
3. Praxis-Ansichten mit Schadcode-Texten gefüllt und geprüft, ob Code ausgeführt wird (Startseite, Kalender in Tag, Woche und Monat, Patientenliste, Akte mit Zeitleiste, To-Dos, Rechnungen, Rechnungsansicht, Terminansicht, Dialoge, Anamnese-Kurzbogen-Prüfung, iCal-Titel). Zusätzlich das Verhalten bei fehlerhaft aufgebauten Formularpaketen.

## Ergebnis in Kürze
- **Gut:** Die Oberfläche baut Inhalte überwiegend mit `textContent` (`mk()`) oder mit `esc()`, das auch Anführungszeichen maskiert. Keine Ausführung von Schadcode bei Formularangaben, Patientendaten, Rechnungs- und Terminfeldern, Dialogen, iCal-Titeln. Patientenseiten werten URL-Parameter streng aus (Code nur `[A-Z2-9]{6}`, Blätter nur aus einer festen Liste). `docs.js` maskiert Text. Das Hauptprogramm liest keine Daten aus URL oder `postMessage`.
- **Bestätigter Mangel (mittel):** ein einzelnes fehlerhaftes Formularpaket blockiert den Abruf des Postfachs (F1).
- **Bestätigte Härtungsstellen (niedrig):** Terminzeit, Terminnummer und Farben werden unmaskiert in HTML eingesetzt (F2). Erreichbar nur über manipulierte Sicherungs- oder Abgleichsdaten.
- **Weitere Beobachtungen:** F3 bis F5.

## Befunde

### F1: Ein fehlerhaftes Formularpaket blockiert den Abruf (mittel, bestätigt) – BEHOBEN 2026-12-21-a
Behebung: `formularPruefen()` plus `try/catch` je Eintrag, fehlerhafte Pakete werden gemeldet und nur auf Rückfrage gelöscht. Test `tests/eingaenge-robust.mjs`.
Der öffentliche Schlüssel der Praxis ist öffentlich. Jeder kann damit gültig verschlüsselte Pakete an das Postfach schicken, deren Inhalt falsch aufgebaut ist. `abrufen()` in `sync.js` reicht den entschlüsselten Inhalt an `formularImport()` weiter, ohne ihn zu prüfen. Dort lösen zum Beispiel diese Pakete einen Fehler aus (im Test nachgestellt):
- Paket ohne `daten`
- `daten` ohne `patient`
- Anamnese mit Textfeld statt Liste bei `diagnosen` oder `hinweise`

Folge: Der ganze Abruf bricht ab („Abrufen nicht möglich“). Bereits verarbeitete Pakete davor werden nicht aus dem Postfach gelöscht und beim nächsten Abruf erneut eingelesen (doppelte Einträge im Verlauf). Das schlechte Paket bleibt im Postfach und blockiert jeden weiteren Abruf. Mit dem 300er-Limit des Postfachs und der Mailbenachrichtigung je Eingang kann ein Angreifer außerdem den Eingang füllen oder Mails auslösen (10 Pakete pro Stunde und IP-Adresse). Unverschlüsselte Fantasiepakete (≥ 300 Byte) gelten als „nicht entschlüsselbar“ und lösen nur die Rückfrage zum Löschen aus.
Vorschlag: Jedes Paket einzeln prüfen (Aufbau, Typen) und einzeln abfangen, fehlerhafte Pakete melden und separat löschen lassen, nur erfolgreiche Pakete löschen. Kein Eingriff in Verschlüsselung oder Serverformat.

### F2: Terminzeit, Terminnummer, Farben unmaskiert in HTML (niedrig, bestätigt) – BEHOBEN 2026-12-21-a
Behebung: `cssCol()`, `evNum()`, `esc()` an den HTML-Stellen im Kalender und in der Terminübersicht. Test `tests/eingaenge-robust.mjs`.
Im Kalender (`evBlock()`, `monthGrid()`, `timeGrid()`) werden `e.time`, `e.id` und `c.color` bzw. die Termin-Farbe ohne Maskierung eingesetzt (im Test führte Schadcode in `time`, `color` und in einer Textnummer `id` zur Ausführung). Die Felder stammen normalerweise aus der App selbst (Zeitfeld, Zähler, Farbwähler). Nur Sicherung laden, Abgleich und ZIP-Import könnten manipulierte Werte liefern. Die Sicherheitsrichtlinie begrenzt Verbindungen nach außen, aber `unsafe-inline` erlaubt die Ausführung. Beim ZIP-Import (Altsystem) werden Zeit und Nummer neu erzeugt und sind unkritisch.
Vorschlag: Diese Felder beim Rendern maskieren bzw. prüfen (Uhrzeit-Muster, nur Ziffern bei Nummern, Farbe nur als `#rrggbb`).

### F3: Fotos aus „Teilen“ liegen vor dem Import unverschlüsselt (mittel, bestätigt) – BEHOBEN 2026-12-22-a
Behebung: Teilen an die App abgeschaltet (`share_target` aus dem Manifest entfernt, `sw.js` speichert nichts mehr und leitet nur mit Hinweis zur App). Test `tests/teilen-aus.mjs`, gegen den alten Stand schlägt er an. Beschreibung des alten Verhaltens:
`sw.js` legt geteilte Bilder (`share_target`) im Cache `ka-eingang` ab. Erst `egCheck()` übernimmt sie nach dem Entsperren in den verschlüsselten Speicher und leert den Cache. Solange die App nicht geöffnet und entsperrt wurde, liegen die Bilder unverschlüsselt im Browser-Cache des Geräts. Außerdem prüft der Service Worker bei der Annahme nicht, woher die Anfrage kommt.
Vorschlag: Prüfen, wie lange die Bilder dort liegen können, und ob ein Hinweis in der App oder eine frühere Übernahme nötig ist.

### F4: Kein Serverschutz gegen Missbrauch außerhalb des Browsers (niedrig bis mittel, aus dem Code gelesen)
Die Herkunftsprüfung gilt nur, wenn ein `Origin`-Header mitkommt (`ka_origin_ok`). Skripte ohne Header gehen durch. Das Limit (10 pro Stunde und IP) hilft nur gegen einzelne Absender.

**Vorlage geändert am 22.12.2026, auf dem Server erst wirksam, wenn der Praxisinhaber die Zeile in WPCode ändert** (siehe `HANDOVER.md`). Anfragen ohne Herkunft werden jetzt abgewiesen, Test `tests/formular-snippet.mjs`. Restrisiko: Ein Skript kann die Herkunft fälschen. Die Änderung hält einfache Bots ab, keinen gezielten Angriff. Dagegen wirken weiter Mengenlimit, Postfachgrenze und beim Abgleich der Zugangsschlüssel.

### F5: Restliche Eingabewege (geprüft 22.12.2026, Funde BEHOBEN 2026-12-22-b)
Geprüft mit erfundenen, präparierten Dateien, Test `tests/dateien-von-aussen.mjs`:
- **F5a (mittel bis hoch, bestätigt): getarnte Dateien.** Eine als „Befund.pdf“ oder „Bild.png“ gespeicherte HTML- oder SVG-Datei führte beim Öffnen Code unter der Adresse der App aus. Erreichbar über Sicherung, Abgleich und Handy-Verbindung, nicht über das Postfach (dort war der Typ schon fest PDF). Behebung: `blobSafe()` in `fileURL()`, `vURL()` und im Logbuch, nur harmlose Dateitypen; `dataUrl` nur mit `data:`.
- **F5b (mittel, bestätigt): Patienten-Import (eigenes ZIP-/JSON-Format).** Ein fehlerhaftes Paket löschte beim Ersetzen die Dateien der vorhandenen Akte und brach dann ohne Meldung ab. Behebung: `patImportPruefen()` vor jeder Änderung, alte Dateien werden erst nach dem Speichern gelöscht. Beim Import aus dem Altsystem (`biOne`) wird eine vorhandene Akte erst ersetzt, wenn alle neuen Dateien gespeichert sind.
- **F5c (mittel, bestätigt): Sicherung laden.** Eine fehlerhaft aufgebaute Sicherung wurde übernommen, danach liefen Teile der App nicht mehr. Behebung: `validateBackupData()` prüft die Listen vor dem Ersetzen.
- **F5d (niedrig, bestätigt): Postfach-Anhang.** Dateiname und Inhalt wurden ungeprüft übernommen (z. B. Endung `.html`). Behebung: nur echte PDF, immer Endung `.pdf`, sonst gilt das Paket als fehlerhaft.
- **F5e (niedrig): Handy-Verbindung.** SVG wurde als Foto angenommen, eine Zahl auf der Handy-Seite unmaskiert eingesetzt. Beides behoben.
- **F5f (niedrig): CSV-Export.** Namen mit `=`, `+`, `-` oder `@` am Anfang wirken in Excel als Formel. Behebung in `exCsv()`.
- **pdf.js 3.11.174 (CVE-2024-4367, Code-Ausführung durch präparierte PDF, behoben ab 4.2.67):** Die Sicherheitsrichtlinie der App (kein `unsafe-eval`) blockiert die betroffene Funktion, im Browser nachgemessen. Zusätzlich jetzt `isEvalSupported: false` an allen Stellen. Kein echter Angriffs-PDF ausprobiert. **Seit 2026-12-22-c durch pdf.js 6.5.438 ersetzt**, das zur Laufzeit keinen Code mehr erzeugt (Test `tests/pdf-anzeiger.mjs`).
- **Rechnungsimport aus PDF:** keine Auffälligkeit. Alle Werte gehen durch feste Muster und `textContent`, Fehler werden je Datei abgefangen.
- **PDF-Bearbeitung:** keine unmaskierte Stelle mit Fremdinhalt gefunden (Code gelesen, Anzeige als Bild).
- **Nicht geprüft:** sehr große, absichtlich aufgeblähte ZIP-Dateien (nur nach eigener Auswahl der Datei möglich).

## Reihenfolge der Behebung (Vorschlag)
1. ~~F1 (Postfach robust machen)~~ erledigt.
2. ~~F2 (maskieren und prüfen)~~ erledigt.
3. ~~F3 (Teilen an die App abgeschaltet)~~ erledigt.
4. ~~F5 (restliche Wege prüfen)~~ erledigt, 2026-12-22-b.
5. F4 (Herkunftsprüfung am Server): Vorlage fertig, Änderung in WPCode durch den Praxisinhaber offen.
6. ~~pdf.js erneuern~~ erledigt, 2026-12-22-c.
