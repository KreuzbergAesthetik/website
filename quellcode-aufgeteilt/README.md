# Aufgeteilte Kopie von index.html

**Nur zum Lesen und Nachschlagen.** Die App lädt diese Dateien nicht. Maßgeblich bleibt `index.html`.
Änderungen gehören weiterhin in `index.html`; danach die Kopie neu erzeugen:

```
node werkzeuge/code-aufteilen.mjs            # neu erzeugen
node werkzeuge/code-aufteilen.mjs --pruefen  # prüfen, ob die Kopie aktuell ist
```

Die Teile sind verlustfrei: In der Reihenfolge aus `teile.json` aneinandergehängt ergeben sie exakt `index.html`
(SHA-256 `765032e52f87bc4d…`). Die Nummern im Dateinamen geben diese Reihenfolge an.

- `css/`: Gestaltung, nach Themen (35 Teile)
- `js/`: Programmlogik, nach Funktionsbereichen (39 Teile)
- `html/`: Oberfläche, nach Seiten und Fenstern (66 Teile)

Bereits vorher eigenständige Dateien (nicht kopiert): `dialoge.js` (Hinweise, Rückfragen, Passkey), `docs.js` (Dokumente, Vorlagen),
`sync.js` (Geräte-Abgleich, Postfach), `extcal.js` (privater Kalender), `forms.js`, `ftexte.js`, `forms.css` (Webformulare),
`sw.js` (Offline-Speicher, Updates).

| Datei | Inhalt | ab Zeile in index.html | Zeilen |
|---|---|---|---|
| `html/0010-dokumentkopf.html` | dokumentkopf | 1 | 4 |
| `html/0020-sicherheitsrichtlinie-verbindungen-und-bilder-nu.html` | Sicherheitsrichtlinie: Verbindungen und Bilder nur zur eigenen Seite und zum Praxis-Server (verhindert Datenabfluss an fremde Server) | 5 | 3 |
| `js/0030-passkey-so-frueh-wie-moeglich-anfordern.js` | Passkey so früh wie möglich anfordern | 8 | 16 |
| `html/0040-oberflaeche-rahmen.html` | oberflaeche-rahmen | 24 | 7 |
| `css/0050-grundlagen.css` | grundlagen | 31 | 132 |
| `css/0060-kalender.css` | Kalender | 163 | 135 |
| `css/0070-bearbeiten-knoepfe-und-felder-in-kacheln-brechen.css` | Bearbeiten-Knöpfe und Felder in Kacheln brechen um | 298 | 238 |
| `css/0080-terminansicht.css` | Terminansicht | 536 | 55 |
| `css/0090-masken.css` | Masken | 591 | 24 |
| `css/0100-uhrzeitfelder-zum-eintippen-z.css` | Uhrzeitfelder zum Eintippen (z | 615 | 41 |
| `css/0110-akten-optisch-voneinander-trennen.css` | Akten optisch voneinander trennen | 656 | 91 |
| `css/0120-patientenliste.css` | Patientenliste | 747 | 92 |
| `css/0130-zeilen-buttons-erst-bei-hover-maus-oder-nach-tip.css` | Zeilen-Buttons erst bei Hover (Maus) oder nach Tipp auf die Zeile zeigen | 839 | 36 |
| `css/0140-markierte-layoutkorrekturen.css` | Markierte Layoutkorrekturen | 875 | 33 |
| `css/0150-handy-quer.css` | Handy quer | 908 | 33 |
| `css/0160-rechnungen.css` | Rechnungen | 941 | 41 |
| `css/0170-querformat-und-desktop.css` | Querformat und Desktop | 982 | 14 |
| `css/0180-rechnungen-in-queransicht-und-am-desktop.css` | Rechnungen in Queransicht und am Desktop | 996 | 48 |
| `css/0190-reihenfolge.css` | Reihenfolge | 1044 | 29 |
| `css/0200-patientenliste-kompakt.css` | Patientenliste kompakt | 1073 | 47 |
| `css/0210-suchleiste-mit-lupe-zum-einklappen.css` | Suchleiste mit Lupe zum Einklappen | 1120 | 21 |
| `css/0220-rechnungen.css` | Rechnungen | 1141 | 33 |
| `css/0230-namensleiste.css` | Namensleiste | 1174 | 13 |
| `css/0240-hochkant.css` | Hochkant | 1187 | 30 |
| `css/0250-patientenliste-quer.css` | Patientenliste quer | 1217 | 48 |
| `css/0260-handy-hochkant-bis-699-px.css` | Handy hochkant (bis 699 px) | 1265 | 97 |
| `css/0270-ueberschrift-kalender-entfaellt.css` | Überschrift „Kalender“ entfällt | 1362 | 12 |
| `css/0280-konsequent-ueberall.css` | Konsequent überall | 1374 | 23 |
| `css/0290-beschriftung-wieder-sichtbar.css` | Beschriftung wieder sichtbar | 1397 | 17 |
| `css/0300-bildvergleich.css` | Bildvergleich | 1414 | 39 |
| `css/0310-videos-in-der-akte.css` | Videos in der Akte | 1453 | 36 |
| `css/0320-pdf-editor-und-vorlagenfelder-pdfedit.css` | PDF-Editor und Vorlagenfelder (pdfedit | 1489 | 24 |
| `css/0330-bildvergleich-vergleich.css` | Bildvergleich (vergleich | 1513 | 177 |
| `css/0340-reiter-dateien-als-tabelle-wie-die-zeitleiste-de.css` | Reiter Dateien als Tabelle wie die Zeitleiste der Akte | 1690 | 14 |
| `css/0350-zeitleiste-der-akte.css` | Zeitleiste der Akte | 1704 | 31 |
| `css/0360-kopfzeile-im-querformat-wie-die-fusszeile.css` | Kopfzeile im Querformat wie die Fußzeile | 1735 | 26 |
| `css/0370-akte-am-handy-hochkant-und-an-touch-geraeten-im.css` | Akte am Handy (hochkant) und an Touch-Geräten im Querformat | 1761 | 34 |
| `css/0380-handy-hochkant.css` | Handy hochkant | 1795 | 29 |
| `css/0390-anamnese-kurzbogen.css` | Anamnese-Kurzbogen | 1824 | 17 |
| `html/0400-oberflaeche-rahmen.html` | oberflaeche-rahmen | 1841 | 8 |
| `js/0410-sperre-sofort-aktivieren.js` | sperre-sofort-aktivieren | 1849 | 0 |
| `html/0420-oberflaeche-body-applock.html` | oberflaeche-body-applock | 1849 | 13 |
| `js/0430-speicher-mit-verpflichtender-verschluesselung.js` | Speicher mit verpflichtender Verschlüsselung  | 1862 | 339 |
| `html/0440-oberflaeche-header-btn-kalender.html` | oberflaeche-header-btn-kalender | 2201 | 17 |
| `html/0450-handy-hochkant-hauptnavigation-unten-daumenreich.html` | Handy hochkant: Hauptnavigation unten (Daumenreichweite); Tablet und Querformat behalten die Reiter oben | 2218 | 28 |
| `html/0460-seite-start.html` | seite START | 2246 | 49 |
| `html/0470-seite-patienten.html` | seite PATIENTEN | 2295 | 28 |
| `html/0480-seite-rechnungen.html` | seite RECHNUNGEN | 2323 | 31 |
| `html/0490-seite-leistungen.html` | seite LEISTUNGEN | 2354 | 29 |
| `html/0500-seite-dokumente.html` | seite DOKUMENTE | 2383 | 19 |
| `html/0510-seite-zahlungen.html` | seite ZAHLUNGEN | 2402 | 22 |
| `html/0520-seite-praxisdaten.html` | seite PRAXISDATEN | 2424 | 51 |
| `html/0530-seite-nachrichtenvorlagen.html` | seite NACHRICHTENVORLAGEN | 2475 | 15 |
| `html/0540-seite-webformulare.html` | seite WEBFORMULARE | 2490 | 18 |
| `html/0550-seite-handy-verbindung-test.html` | seite HANDY-VERBINDUNG (Test) | 2508 | 9 |
| `html/0560-seite-sicherung.html` | seite SICHERUNG | 2517 | 19 |
| `html/0570-seite-geraete-abgleich.html` | seite GERÄTE-ABGLEICH | 2536 | 72 |
| `html/0580-seite-textbausteine.html` | seite TEXTBAUSTEINE | 2608 | 9 |
| `html/0590-seite-todos.html` | seite TODOS | 2617 | 16 |
| `html/0600-seite-statistik.html` | seite STATISTIK | 2633 | 34 |
| `html/0610-seite-lager.html` | seite LAGER | 2667 | 20 |
| `html/0620-fenster-neuer-patient.html` | fenster NEUER PATIENT | 2687 | 25 |
| `html/0630-fenster-neuer-termin.html` | fenster NEUER TERMIN | 2712 | 43 |
| `html/0640-fenster-patientenakte.html` | fenster PATIENTENAKTE | 2755 | 73 |
| `html/0650-schwebender-aktionsknopf-der-akte-eigene-ebene-v.html` | Schwebender Aktionsknopf der Akte (eigene Ebene, verschiebt das Layout nicht) | 2828 | 10 |
| `html/0660-fenster-termin-ansehen.html` | fenster TERMIN ANSEHEN | 2838 | 7 |
| `html/0670-fenster-rechnungen-importieren.html` | fenster RECHNUNGEN IMPORTIEREN | 2845 | 17 |
| `html/0680-fenster-dokumentation-zu-termin.html` | fenster DOKUMENTATION ZU TERMIN | 2862 | 10 |
| `html/0690-fenster-rezept.html` | fenster REZEPT | 2872 | 23 |
| `html/0700-fenster-rechnung-erstellen.html` | fenster RECHNUNG ERSTELLEN | 2895 | 53 |
| `html/0710-fenster-leistungskategorie.html` | fenster LEISTUNGSKATEGORIE | 2948 | 27 |
| `html/0720-fenster-leistung.html` | fenster LEISTUNG | 2975 | 31 |
| `html/0730-fenster-altsystem-import.html` | fenster ALTSYSTEM-IMPORT | 3006 | 20 |
| `html/0740-fenster-unterschrift.html` | fenster UNTERSCHRIFT | 3026 | 15 |
| `html/0750-fenster-ausgabe.html` | fenster AUSGABE | 3041 | 18 |
| `html/0760-fenster-nachrichtenvorlage.html` | fenster NACHRICHTENVORLAGE | 3059 | 37 |
| `html/0770-fenster-platzhalter.html` | fenster PLATZHALTER | 3096 | 15 |
| `html/0780-fenster-anrede.html` | fenster ANREDE | 3111 | 16 |
| `html/0790-fenster-textbaustein.html` | fenster TEXTBAUSTEIN | 3127 | 15 |
| `html/0800-fenster-vorlage.html` | fenster VORLAGE | 3142 | 52 |
| `html/0810-fenster-rechnungen-pruefen.html` | fenster RECHNUNGEN PRÜFEN | 3194 | 9 |
| `html/0820-fenster-rechnung-ansehen.html` | fenster RECHNUNG ANSEHEN | 3203 | 18 |
| `html/0830-fenster-zahlung.html` | fenster ZAHLUNG | 3221 | 15 |
| `html/0840-fenster-sicherung.html` | fenster SICHERUNG | 3236 | 15 |
| `html/0850-fenster-fortschritt.html` | fenster FORTSCHRITT | 3251 | 11 |
| `html/0860-fenster-sicherung-entschluesseln.html` | fenster SICHERUNG ENTSCHLÜSSELN | 3262 | 10 |
| `html/0870-fenster-dokumentation.html` | fenster DOKUMENTATION | 3272 | 12 |
| `html/0880-fenster-todo.html` | fenster TODO | 3284 | 19 |
| `html/0890-fenster-webformular-texte.html` | fenster WEBFORMULAR-TEXTE | 3303 | 14 |
| `html/0900-fenster-webformular-felder.html` | fenster WEBFORMULAR-FELDER | 3317 | 12 |
| `html/0910-fenster-webformular-visuell-bearbeiten.html` | fenster WEBFORMULAR VISUELL BEARBEITEN | 3329 | 12 |
| `html/0920-fenster-produkt.html` | fenster PRODUKT | 3341 | 48 |
| `html/0930-fenster-ausbuchen.html` | fenster AUSBUCHEN | 3389 | 13 |
| `html/0940-fenster-wareneingang.html` | fenster WARENEINGANG | 3402 | 20 |
| `html/0950-fenster-produkt-verwenden.html` | fenster PRODUKT VERWENDEN | 3422 | 16 |
| `html/0960-fenster-akten-zusammenlegen.html` | fenster AKTEN ZUSAMMENLEGEN | 3438 | 12 |
| `html/0970-fenster-datum-und-uhrzeit.html` | fenster DATUM UND UHRZEIT | 3450 | 9 |
| `html/0980-fenster-produktbuchung-bearbeiten.html` | fenster PRODUKTBUCHUNG BEARBEITEN | 3459 | 19 |
| `html/0990-fenster-e-mail.html` | fenster E-MAIL | 3478 | 20 |
| `html/1000-fenster-bild-gross.html` | fenster BILD GROSS | 3498 | 13 |
| `html/1010-fenster-zuordnen.html` | fenster ZUORDNEN | 3511 | 10 |
| `js/1020-app-grundlagen-und-navigation.js` | app-grundlagen-und-navigation | 3521 | 255 |
| `js/1030-hinweise-an-patienten.js` | Hinweise an Patienten | 3776 | 461 |
| `js/1040-globale-suche-im-kopfbereich.js` | Globale Suche im Kopfbereich | 4237 | 176 |
| `js/1050-kalender.js` | Kalender | 4413 | 333 |
| `js/1060-startseite.js` | Startseite | 4746 | 346 |
| `js/1070-patienten-termine-doku.js` | Patienten, Termine, Doku | 5092 | 84 |
| `js/1080-dateispeicher.js` | Dateispeicher  | 5176 | 67 |
| `js/1090-rechnungen.js` | Rechnungen | 5243 | 95 |
| `js/1100-leistungskategorien.js` | Leistungskategorien  | 5338 | 145 |
| `js/1110-goae.js` | GOÄ | 5483 | 582 |
| `js/1120-rechnungen-exportieren.js` | Rechnungen exportieren  | 6065 | 316 |
| `js/1130-alle-tabellen.js` | Alle Tabellen | 6381 | 173 |
| `js/1140-aufraeum-version.js` | AUFRÄUM-VERSION  | 6554 | 122 |
| `js/1150-pdf-erzeugung.js` | PDF-Erzeugung  | 6676 | 48 |
| `js/1160-qr-code-erzeugung.js` | QR-Code-Erzeugung  | 6724 | 280 |
| `js/1170-briefumschlag-c6.js` | Briefumschlag C6  | 7004 | 142 |
| `js/1180-tagesbericht-per-e-mail-und-push-bei-neuem-formu.js` | Tagesbericht per E-Mail und Push bei neuem Formular  | 7146 | 511 |
| `js/1190-doppelte-akten-zusammenlegen.js` | Doppelte Akten zusammenlegen | 7657 | 739 |
| `js/1200-dokumentation-eines-termins.js` | Dokumentation eines Termins  | 8396 | 269 |
| `js/1210-statistik.js` | Statistik | 8665 | 74 |
| `js/1220-zahlungen-und-ausgaben.js` | Zahlungen und Ausgaben | 8739 | 108 |
| `js/1230-nachrichtenvorlagen-und-textbausteine.js` | Nachrichtenvorlagen und Textbausteine | 8847 | 359 |
| `js/1240-kategorien-und-vorlagen.js` | Kategorien und Vorlagen | 9206 | 378 |
| `js/1250-unterschrift-am-tablet-in-die-original-pdf-geste.js` | Unterschrift am Tablet, in die Original-PDF gestempelt | 9584 | 248 |
| `js/1260-medien.js` | Medien | 9832 | 516 |
| `js/1270-webformulare.js` | Webformulare | 10348 | 323 |
| `js/1280-rechnungen-aus-pdf-importieren.js` | Rechnungen aus PDF importieren  | 10671 | 198 |
| `js/1290-produktlager.js` | Produktlager | 10869 | 549 |
| `js/1300-import-von-patienten-zips-aus-dem-altsystem.js` | Import von Patienten-ZIPs aus dem Altsystem  | 11418 | 279 |
| `js/1310-sicherung.js` | Sicherung  | 11697 | 229 |
| `js/1320-sicherung-als-zip.js` | Sicherung als ZIP | 11926 | 322 |
| `js/1330-geraete-abgleich.js` | Geräte-Abgleich | 12248 | 40 |
| `js/1340-geschuetzte-pdf-per-e-mail.js` | Geschützte PDF per E-Mail  | 12288 | 344 |
| `js/1350-eingangskorb.js` | Eingangskorb | 12632 | 167 |
| `html/1360-oberflaeche-rahmen.html` | oberflaeche-rahmen | 12799 | 1 |
| `js/1370-app-start.js` | app-start | 12800 | 0 |
| `html/1380-oberflaeche-rm-bar.html` | oberflaeche-rm-bar | 12800 | 9 |
| `js/1390-offline-speicher-mit-update-bestaetigung.js` | Offline-Speicher mit Update-Bestätigung | 12809 | 12 |
| `html/1400-dokument-ende.html` | dokument-ende | 12821 | 2 |
