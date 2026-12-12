# Aufgeteilte Kopie von index.html

**Nur zum Lesen und Nachschlagen.** Die App lädt diese Dateien nicht. Maßgeblich bleibt `index.html`.
Änderungen gehören weiterhin in `index.html`; danach die Kopie neu erzeugen:

```
node werkzeuge/code-aufteilen.mjs            # neu erzeugen
node werkzeuge/code-aufteilen.mjs --pruefen  # prüfen, ob die Kopie aktuell ist
```

Die Teile sind verlustfrei: In der Reihenfolge aus `teile.json` aneinandergehängt ergeben sie exakt `index.html`
(SHA-256 `eb2462013ebedb82…`). Die Nummern im Dateinamen geben diese Reihenfolge an.

- `css/`: Gestaltung, nach Themen (34 Teile)
- `js/`: Programmlogik, nach Funktionsbereichen (37 Teile)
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
| `css/0060-kalender.css` | Kalender | 163 | 132 |
| `css/0070-bearbeiten-knoepfe-und-felder-in-kacheln-brechen.css` | Bearbeiten-Knöpfe und Felder in Kacheln brechen um | 295 | 238 |
| `css/0080-terminansicht.css` | Terminansicht | 533 | 55 |
| `css/0090-masken.css` | Masken | 588 | 24 |
| `css/0100-uhrzeitfelder-zum-eintippen-z.css` | Uhrzeitfelder zum Eintippen (z | 612 | 41 |
| `css/0110-akten-optisch-voneinander-trennen.css` | Akten optisch voneinander trennen | 653 | 91 |
| `css/0120-patientenliste.css` | Patientenliste | 744 | 92 |
| `css/0130-zeilen-buttons-erst-bei-hover-maus-oder-nach-tip.css` | Zeilen-Buttons erst bei Hover (Maus) oder nach Tipp auf die Zeile zeigen | 836 | 36 |
| `css/0140-markierte-layoutkorrekturen.css` | Markierte Layoutkorrekturen | 872 | 33 |
| `css/0150-handy-quer.css` | Handy quer | 905 | 33 |
| `css/0160-rechnungen.css` | Rechnungen | 938 | 41 |
| `css/0170-querformat-und-desktop.css` | Querformat und Desktop | 979 | 14 |
| `css/0180-rechnungen-in-queransicht-und-am-desktop.css` | Rechnungen in Queransicht und am Desktop | 993 | 48 |
| `css/0190-reihenfolge.css` | Reihenfolge | 1041 | 29 |
| `css/0200-patientenliste-kompakt.css` | Patientenliste kompakt | 1070 | 47 |
| `css/0210-suchleiste-mit-lupe-zum-einklappen.css` | Suchleiste mit Lupe zum Einklappen | 1117 | 21 |
| `css/0220-rechnungen.css` | Rechnungen | 1138 | 33 |
| `css/0230-namensleiste.css` | Namensleiste | 1171 | 13 |
| `css/0240-hochkant.css` | Hochkant | 1184 | 30 |
| `css/0250-patientenliste-quer.css` | Patientenliste quer | 1214 | 48 |
| `css/0260-handy-hochkant-bis-699-px.css` | Handy hochkant (bis 699 px) | 1262 | 97 |
| `css/0270-ueberschrift-kalender-entfaellt.css` | Überschrift „Kalender“ entfällt | 1359 | 12 |
| `css/0280-konsequent-ueberall.css` | Konsequent überall | 1371 | 23 |
| `css/0290-beschriftung-wieder-sichtbar.css` | Beschriftung wieder sichtbar | 1394 | 16 |
| `css/0300-bildvergleich.css` | Bildvergleich | 1410 | 39 |
| `css/0310-videos-in-der-akte.css` | Videos in der Akte | 1449 | 36 |
| `css/0320-pdf-editor-und-vorlagenfelder-pdfedit.css` | PDF-Editor und Vorlagenfelder (pdfedit | 1485 | 24 |
| `css/0330-bildvergleich-vergleich.css` | Bildvergleich (vergleich | 1509 | 177 |
| `css/0340-reiter-dateien-als-tabelle-wie-die-zeitleiste-de.css` | Reiter Dateien als Tabelle wie die Zeitleiste der Akte | 1686 | 14 |
| `css/0350-zeitleiste-der-akte.css` | Zeitleiste der Akte | 1700 | 31 |
| `css/0360-kopfzeile-im-querformat-wie-die-fusszeile.css` | Kopfzeile im Querformat wie die Fußzeile | 1731 | 26 |
| `css/0370-akte-am-handy-hochkant.css` | Akte am Handy (hochkant) | 1757 | 32 |
| `css/0380-handy-hochkant.css` | Handy hochkant | 1789 | 28 |
| `html/0390-oberflaeche-rahmen.html` | oberflaeche-rahmen | 1817 | 8 |
| `js/0400-sperre-sofort-aktivieren.js` | sperre-sofort-aktivieren | 1825 | 0 |
| `html/0410-oberflaeche-body-applock.html` | oberflaeche-body-applock | 1825 | 13 |
| `js/0420-speicher-mit-verpflichtender-verschluesselung.js` | Speicher mit verpflichtender Verschlüsselung  | 1838 | 339 |
| `html/0430-oberflaeche-header-btn-kalender.html` | oberflaeche-header-btn-kalender | 2177 | 17 |
| `html/0440-handy-hochkant-hauptnavigation-unten-daumenreich.html` | Handy hochkant: Hauptnavigation unten (Daumenreichweite); Tablet und Querformat behalten die Reiter oben | 2194 | 28 |
| `html/0450-seite-start.html` | seite START | 2222 | 48 |
| `html/0460-seite-patienten.html` | seite PATIENTEN | 2270 | 28 |
| `html/0470-seite-rechnungen.html` | seite RECHNUNGEN | 2298 | 30 |
| `html/0480-seite-leistungen.html` | seite LEISTUNGEN | 2328 | 29 |
| `html/0490-seite-dokumente.html` | seite DOKUMENTE | 2357 | 19 |
| `html/0500-seite-zahlungen.html` | seite ZAHLUNGEN | 2376 | 22 |
| `html/0510-seite-praxisdaten.html` | seite PRAXISDATEN | 2398 | 51 |
| `html/0520-seite-nachrichtenvorlagen.html` | seite NACHRICHTENVORLAGEN | 2449 | 15 |
| `html/0530-seite-webformulare.html` | seite WEBFORMULARE | 2464 | 18 |
| `html/0540-seite-handy-verbindung-test.html` | seite HANDY-VERBINDUNG (Test) | 2482 | 9 |
| `html/0550-seite-sicherung.html` | seite SICHERUNG | 2491 | 19 |
| `html/0560-seite-geraete-abgleich.html` | seite GERÄTE-ABGLEICH | 2510 | 64 |
| `html/0570-seite-textbausteine.html` | seite TEXTBAUSTEINE | 2574 | 9 |
| `html/0580-seite-todos.html` | seite TODOS | 2583 | 16 |
| `html/0590-seite-statistik.html` | seite STATISTIK | 2599 | 34 |
| `html/0600-seite-lager.html` | seite LAGER | 2633 | 20 |
| `html/0610-fenster-neuer-patient.html` | fenster NEUER PATIENT | 2653 | 25 |
| `html/0620-fenster-neuer-termin.html` | fenster NEUER TERMIN | 2678 | 43 |
| `html/0630-fenster-patientenakte.html` | fenster PATIENTENAKTE | 2721 | 73 |
| `html/0640-schwebender-aktionsknopf-der-akte-eigene-ebene-v.html` | Schwebender Aktionsknopf der Akte (eigene Ebene, verschiebt das Layout nicht) | 2794 | 10 |
| `html/0650-fenster-termin-ansehen.html` | fenster TERMIN ANSEHEN | 2804 | 7 |
| `html/0660-fenster-rechnungen-importieren.html` | fenster RECHNUNGEN IMPORTIEREN | 2811 | 17 |
| `html/0670-fenster-dokumentation-zu-termin.html` | fenster DOKUMENTATION ZU TERMIN | 2828 | 10 |
| `html/0680-fenster-rezept.html` | fenster REZEPT | 2838 | 23 |
| `html/0690-fenster-rechnung-erstellen.html` | fenster RECHNUNG ERSTELLEN | 2861 | 54 |
| `html/0700-fenster-leistungskategorie.html` | fenster LEISTUNGSKATEGORIE | 2915 | 27 |
| `html/0710-fenster-leistung.html` | fenster LEISTUNG | 2942 | 31 |
| `html/0720-fenster-altsystem-import.html` | fenster ALTSYSTEM-IMPORT | 2973 | 20 |
| `html/0730-fenster-unterschrift.html` | fenster UNTERSCHRIFT | 2993 | 15 |
| `html/0740-fenster-ausgabe.html` | fenster AUSGABE | 3008 | 18 |
| `html/0750-fenster-nachrichtenvorlage.html` | fenster NACHRICHTENVORLAGE | 3026 | 37 |
| `html/0760-fenster-platzhalter.html` | fenster PLATZHALTER | 3063 | 15 |
| `html/0770-fenster-anrede.html` | fenster ANREDE | 3078 | 16 |
| `html/0780-fenster-textbaustein.html` | fenster TEXTBAUSTEIN | 3094 | 15 |
| `html/0790-fenster-vorlage.html` | fenster VORLAGE | 3109 | 52 |
| `html/0800-fenster-rechnungen-pruefen.html` | fenster RECHNUNGEN PRÜFEN | 3161 | 9 |
| `html/0810-fenster-rechnung-ansehen.html` | fenster RECHNUNG ANSEHEN | 3170 | 18 |
| `html/0820-fenster-zahlung.html` | fenster ZAHLUNG | 3188 | 15 |
| `html/0830-fenster-sicherung.html` | fenster SICHERUNG | 3203 | 15 |
| `html/0840-fenster-fortschritt.html` | fenster FORTSCHRITT | 3218 | 11 |
| `html/0850-fenster-sicherung-entschluesseln.html` | fenster SICHERUNG ENTSCHLÜSSELN | 3229 | 10 |
| `html/0860-fenster-dokumentation.html` | fenster DOKUMENTATION | 3239 | 12 |
| `html/0870-fenster-todo.html` | fenster TODO | 3251 | 19 |
| `html/0880-fenster-webformular-texte.html` | fenster WEBFORMULAR-TEXTE | 3270 | 14 |
| `html/0890-fenster-webformular-felder.html` | fenster WEBFORMULAR-FELDER | 3284 | 12 |
| `html/0900-fenster-webformular-visuell-bearbeiten.html` | fenster WEBFORMULAR VISUELL BEARBEITEN | 3296 | 12 |
| `html/0910-fenster-produkt.html` | fenster PRODUKT | 3308 | 48 |
| `html/0920-fenster-ausbuchen.html` | fenster AUSBUCHEN | 3356 | 13 |
| `html/0930-fenster-wareneingang.html` | fenster WARENEINGANG | 3369 | 20 |
| `html/0940-fenster-produkt-verwenden.html` | fenster PRODUKT VERWENDEN | 3389 | 16 |
| `html/0950-fenster-akten-zusammenlegen.html` | fenster AKTEN ZUSAMMENLEGEN | 3405 | 12 |
| `html/0960-fenster-datum-und-uhrzeit.html` | fenster DATUM UND UHRZEIT | 3417 | 9 |
| `html/0970-fenster-produktbuchung-bearbeiten.html` | fenster PRODUKTBUCHUNG BEARBEITEN | 3426 | 19 |
| `html/0980-fenster-e-mail.html` | fenster E-MAIL | 3445 | 20 |
| `html/0990-fenster-bild-gross.html` | fenster BILD GROSS | 3465 | 13 |
| `html/1000-fenster-zuordnen.html` | fenster ZUORDNEN | 3478 | 10 |
| `js/1010-app-grundlagen-und-navigation.js` | app-grundlagen-und-navigation | 3488 | 254 |
| `js/1020-hinweise-an-patienten.js` | Hinweise an Patienten | 3742 | 378 |
| `js/1030-globale-suche-im-kopfbereich.js` | Globale Suche im Kopfbereich | 4120 | 175 |
| `js/1040-kalender.js` | Kalender | 4295 | 302 |
| `js/1050-startseite.js` | Startseite | 4597 | 335 |
| `js/1060-patienten-termine-doku.js` | Patienten, Termine, Doku | 4932 | 84 |
| `js/1070-dateispeicher.js` | Dateispeicher  | 5016 | 60 |
| `js/1080-rechnungen.js` | Rechnungen | 5076 | 95 |
| `js/1090-leistungskategorien.js` | Leistungskategorien  | 5171 | 145 |
| `js/1100-goae.js` | GOÄ | 5316 | 835 |
| `js/1110-alle-tabellen.js` | Alle Tabellen | 6151 | 173 |
| `js/1120-aufraeum-version.js` | AUFRÄUM-VERSION  | 6324 | 120 |
| `js/1130-pdf-erzeugung.js` | PDF-Erzeugung  | 6444 | 48 |
| `js/1140-qr-code-erzeugung.js` | QR-Code-Erzeugung  | 6492 | 280 |
| `js/1150-briefumschlag-c6.js` | Briefumschlag C6  | 6772 | 570 |
| `js/1160-doppelte-akten-zusammenlegen.js` | Doppelte Akten zusammenlegen | 7342 | 737 |
| `js/1170-dokumentation-eines-termins.js` | Dokumentation eines Termins  | 8079 | 269 |
| `js/1180-statistik.js` | Statistik | 8348 | 74 |
| `js/1190-zahlungen-und-ausgaben.js` | Zahlungen und Ausgaben | 8422 | 108 |
| `js/1200-nachrichtenvorlagen-und-textbausteine.js` | Nachrichtenvorlagen und Textbausteine | 8530 | 359 |
| `js/1210-kategorien-und-vorlagen.js` | Kategorien und Vorlagen | 8889 | 361 |
| `js/1220-unterschrift-am-tablet-in-die-original-pdf-geste.js` | Unterschrift am Tablet, in die Original-PDF gestempelt | 9250 | 240 |
| `js/1230-medien.js` | Medien | 9490 | 515 |
| `js/1240-webformulare.js` | Webformulare | 10005 | 278 |
| `js/1250-rechnungen-aus-pdf-importieren.js` | Rechnungen aus PDF importieren  | 10283 | 198 |
| `js/1260-produktlager.js` | Produktlager | 10481 | 549 |
| `js/1270-import-von-patienten-zips-aus-dem-altsystem.js` | Import von Patienten-ZIPs aus dem Altsystem  | 11030 | 254 |
| `js/1280-sicherung.js` | Sicherung  | 11284 | 219 |
| `js/1290-sicherung-als-zip.js` | Sicherung als ZIP | 11503 | 319 |
| `js/1300-geraete-abgleich.js` | Geräte-Abgleich | 11822 | 40 |
| `js/1310-geschuetzte-pdf-per-e-mail.js` | Geschützte PDF per E-Mail  | 11862 | 344 |
| `js/1320-eingangskorb.js` | Eingangskorb | 12206 | 164 |
| `html/1330-oberflaeche-rahmen.html` | oberflaeche-rahmen | 12370 | 1 |
| `js/1340-app-start.js` | app-start | 12371 | 0 |
| `html/1350-oberflaeche-rm-bar.html` | oberflaeche-rm-bar | 12371 | 9 |
| `js/1360-offline-speicher-mit-update-bestaetigung.js` | Offline-Speicher mit Update-Bestätigung | 12380 | 12 |
| `html/1370-dokument-ende.html` | dokument-ende | 12392 | 2 |
