# Aufgeteilte Kopie von index.html

**Nur zum Lesen und Nachschlagen.** Die App lädt diese Dateien nicht. Maßgeblich bleibt `index.html`.
Änderungen gehören weiterhin in `index.html`; danach die Kopie neu erzeugen:

```
node werkzeuge/code-aufteilen.mjs            # neu erzeugen
node werkzeuge/code-aufteilen.mjs --pruefen  # prüfen, ob die Kopie aktuell ist
```

Die Teile sind verlustfrei: In der Reihenfolge aus `teile.json` aneinandergehängt ergeben sie exakt `index.html`
(SHA-256 `90977958f3598830…`). Die Nummern im Dateinamen geben diese Reihenfolge an.

- `css/`: Gestaltung, nach Themen (33 Teile)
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
| `css/0060-kalender.css` | Kalender | 163 | 131 |
| `css/0070-bearbeiten-knoepfe-und-felder-in-kacheln-brechen.css` | Bearbeiten-Knöpfe und Felder in Kacheln brechen um | 294 | 238 |
| `css/0080-terminansicht.css` | Terminansicht | 532 | 55 |
| `css/0090-masken.css` | Masken | 587 | 24 |
| `css/0100-uhrzeitfelder-zum-eintippen-z.css` | Uhrzeitfelder zum Eintippen (z | 611 | 41 |
| `css/0110-akten-optisch-voneinander-trennen.css` | Akten optisch voneinander trennen | 652 | 91 |
| `css/0120-patientenliste.css` | Patientenliste | 743 | 92 |
| `css/0130-zeilen-buttons-erst-bei-hover-maus-oder-nach-tip.css` | Zeilen-Buttons erst bei Hover (Maus) oder nach Tipp auf die Zeile zeigen | 835 | 36 |
| `css/0140-markierte-layoutkorrekturen.css` | Markierte Layoutkorrekturen | 871 | 33 |
| `css/0150-handy-quer.css` | Handy quer | 904 | 33 |
| `css/0160-rechnungen.css` | Rechnungen | 937 | 41 |
| `css/0170-querformat-und-desktop.css` | Querformat und Desktop | 978 | 14 |
| `css/0180-rechnungen-in-queransicht-und-am-desktop.css` | Rechnungen in Queransicht und am Desktop | 992 | 48 |
| `css/0190-reihenfolge.css` | Reihenfolge | 1040 | 29 |
| `css/0200-patientenliste-kompakt.css` | Patientenliste kompakt | 1069 | 47 |
| `css/0210-suchleiste-mit-lupe-zum-einklappen.css` | Suchleiste mit Lupe zum Einklappen | 1116 | 21 |
| `css/0220-rechnungen.css` | Rechnungen | 1137 | 33 |
| `css/0230-namensleiste.css` | Namensleiste | 1170 | 13 |
| `css/0240-hochkant.css` | Hochkant | 1183 | 30 |
| `css/0250-patientenliste-quer.css` | Patientenliste quer | 1213 | 48 |
| `css/0260-handy-hochkant-bis-699-px.css` | Handy hochkant (bis 699 px) | 1261 | 88 |
| `css/0270-ueberschrift-kalender-entfaellt.css` | Überschrift „Kalender“ entfällt | 1349 | 12 |
| `css/0280-konsequent-ueberall.css` | Konsequent überall | 1361 | 15 |
| `css/0290-werkzeug-knoepfe.css` | Werkzeug-Knöpfe | 1376 | 15 |
| `css/0300-bildvergleich.css` | Bildvergleich | 1391 | 39 |
| `css/0310-videos-in-der-akte.css` | Videos in der Akte | 1430 | 36 |
| `css/0320-pdf-editor-und-vorlagenfelder-pdfedit.css` | PDF-Editor und Vorlagenfelder (pdfedit | 1466 | 24 |
| `css/0330-bildvergleich-vergleich.css` | Bildvergleich (vergleich | 1490 | 177 |
| `css/0340-reiter-dateien-als-tabelle-wie-die-zeitleiste-de.css` | Reiter Dateien als Tabelle wie die Zeitleiste der Akte | 1667 | 14 |
| `css/0350-zeitleiste-der-akte.css` | Zeitleiste der Akte | 1681 | 31 |
| `css/0360-kopfzeile-im-querformat-wie-die-fusszeile.css` | Kopfzeile im Querformat wie die Fußzeile | 1712 | 26 |
| `css/0370-handy-hochkant.css` | Handy hochkant | 1738 | 18 |
| `html/0380-oberflaeche-rahmen.html` | oberflaeche-rahmen | 1756 | 8 |
| `js/0390-sperre-sofort-aktivieren.js` | sperre-sofort-aktivieren | 1764 | 0 |
| `html/0400-oberflaeche-body-applock.html` | oberflaeche-body-applock | 1764 | 13 |
| `js/0410-speicher-mit-verpflichtender-verschluesselung.js` | Speicher mit verpflichtender Verschlüsselung  | 1777 | 339 |
| `html/0420-oberflaeche-header-btn-kalender.html` | oberflaeche-header-btn-kalender | 2116 | 17 |
| `html/0430-handy-hochkant-hauptnavigation-unten-daumenreich.html` | Handy hochkant: Hauptnavigation unten (Daumenreichweite); Tablet und Querformat behalten die Reiter oben | 2133 | 28 |
| `html/0440-seite-start.html` | seite START | 2161 | 47 |
| `html/0450-seite-patienten.html` | seite PATIENTEN | 2208 | 28 |
| `html/0460-seite-rechnungen.html` | seite RECHNUNGEN | 2236 | 30 |
| `html/0470-seite-leistungen.html` | seite LEISTUNGEN | 2266 | 29 |
| `html/0480-seite-dokumente.html` | seite DOKUMENTE | 2295 | 19 |
| `html/0490-seite-zahlungen.html` | seite ZAHLUNGEN | 2314 | 22 |
| `html/0500-seite-praxisdaten.html` | seite PRAXISDATEN | 2336 | 51 |
| `html/0510-seite-nachrichtenvorlagen.html` | seite NACHRICHTENVORLAGEN | 2387 | 15 |
| `html/0520-seite-webformulare.html` | seite WEBFORMULARE | 2402 | 18 |
| `html/0530-seite-handy-verbindung-test.html` | seite HANDY-VERBINDUNG (Test) | 2420 | 9 |
| `html/0540-seite-sicherung.html` | seite SICHERUNG | 2429 | 19 |
| `html/0550-seite-geraete-abgleich.html` | seite GERÄTE-ABGLEICH | 2448 | 64 |
| `html/0560-seite-textbausteine.html` | seite TEXTBAUSTEINE | 2512 | 9 |
| `html/0570-seite-todos.html` | seite TODOS | 2521 | 16 |
| `html/0580-seite-statistik.html` | seite STATISTIK | 2537 | 34 |
| `html/0590-seite-lager.html` | seite LAGER | 2571 | 20 |
| `html/0600-fenster-neuer-patient.html` | fenster NEUER PATIENT | 2591 | 25 |
| `html/0610-fenster-neuer-termin.html` | fenster NEUER TERMIN | 2616 | 43 |
| `html/0620-fenster-patientenakte.html` | fenster PATIENTENAKTE | 2659 | 73 |
| `html/0630-schwebender-aktionsknopf-der-akte-eigene-ebene-v.html` | Schwebender Aktionsknopf der Akte (eigene Ebene, verschiebt das Layout nicht) | 2732 | 10 |
| `html/0640-fenster-termin-ansehen.html` | fenster TERMIN ANSEHEN | 2742 | 7 |
| `html/0650-fenster-rechnungen-importieren.html` | fenster RECHNUNGEN IMPORTIEREN | 2749 | 17 |
| `html/0660-fenster-dokumentation-zu-termin.html` | fenster DOKUMENTATION ZU TERMIN | 2766 | 10 |
| `html/0670-fenster-rezept.html` | fenster REZEPT | 2776 | 23 |
| `html/0680-fenster-rechnung-erstellen.html` | fenster RECHNUNG ERSTELLEN | 2799 | 54 |
| `html/0690-fenster-leistungskategorie.html` | fenster LEISTUNGSKATEGORIE | 2853 | 27 |
| `html/0700-fenster-leistung.html` | fenster LEISTUNG | 2880 | 31 |
| `html/0710-fenster-altsystem-import.html` | fenster ALTSYSTEM-IMPORT | 2911 | 20 |
| `html/0720-fenster-unterschrift.html` | fenster UNTERSCHRIFT | 2931 | 15 |
| `html/0730-fenster-ausgabe.html` | fenster AUSGABE | 2946 | 18 |
| `html/0740-fenster-nachrichtenvorlage.html` | fenster NACHRICHTENVORLAGE | 2964 | 37 |
| `html/0750-fenster-platzhalter.html` | fenster PLATZHALTER | 3001 | 15 |
| `html/0760-fenster-anrede.html` | fenster ANREDE | 3016 | 16 |
| `html/0770-fenster-textbaustein.html` | fenster TEXTBAUSTEIN | 3032 | 15 |
| `html/0780-fenster-vorlage.html` | fenster VORLAGE | 3047 | 52 |
| `html/0790-fenster-rechnungen-pruefen.html` | fenster RECHNUNGEN PRÜFEN | 3099 | 9 |
| `html/0800-fenster-rechnung-ansehen.html` | fenster RECHNUNG ANSEHEN | 3108 | 18 |
| `html/0810-fenster-zahlung.html` | fenster ZAHLUNG | 3126 | 15 |
| `html/0820-fenster-sicherung.html` | fenster SICHERUNG | 3141 | 15 |
| `html/0830-fenster-fortschritt.html` | fenster FORTSCHRITT | 3156 | 11 |
| `html/0840-fenster-sicherung-entschluesseln.html` | fenster SICHERUNG ENTSCHLÜSSELN | 3167 | 10 |
| `html/0850-fenster-dokumentation.html` | fenster DOKUMENTATION | 3177 | 12 |
| `html/0860-fenster-todo.html` | fenster TODO | 3189 | 19 |
| `html/0870-fenster-webformular-texte.html` | fenster WEBFORMULAR-TEXTE | 3208 | 14 |
| `html/0880-fenster-webformular-felder.html` | fenster WEBFORMULAR-FELDER | 3222 | 12 |
| `html/0890-fenster-webformular-visuell-bearbeiten.html` | fenster WEBFORMULAR VISUELL BEARBEITEN | 3234 | 12 |
| `html/0900-fenster-produkt.html` | fenster PRODUKT | 3246 | 48 |
| `html/0910-fenster-ausbuchen.html` | fenster AUSBUCHEN | 3294 | 13 |
| `html/0920-fenster-wareneingang.html` | fenster WARENEINGANG | 3307 | 20 |
| `html/0930-fenster-produkt-verwenden.html` | fenster PRODUKT VERWENDEN | 3327 | 16 |
| `html/0940-fenster-akten-zusammenlegen.html` | fenster AKTEN ZUSAMMENLEGEN | 3343 | 12 |
| `html/0950-fenster-datum-und-uhrzeit.html` | fenster DATUM UND UHRZEIT | 3355 | 9 |
| `html/0960-fenster-produktbuchung-bearbeiten.html` | fenster PRODUKTBUCHUNG BEARBEITEN | 3364 | 19 |
| `html/0970-fenster-e-mail.html` | fenster E-MAIL | 3383 | 20 |
| `html/0980-fenster-bild-gross.html` | fenster BILD GROSS | 3403 | 13 |
| `html/0990-fenster-zuordnen.html` | fenster ZUORDNEN | 3416 | 10 |
| `js/1000-app-grundlagen-und-navigation.js` | app-grundlagen-und-navigation | 3426 | 254 |
| `js/1010-hinweise-an-patienten.js` | Hinweise an Patienten | 3680 | 378 |
| `js/1020-globale-suche-im-kopfbereich.js` | Globale Suche im Kopfbereich | 4058 | 167 |
| `js/1030-kalender.js` | Kalender | 4225 | 302 |
| `js/1040-startseite.js` | Startseite | 4527 | 282 |
| `js/1050-patienten-termine-doku.js` | Patienten, Termine, Doku | 4809 | 84 |
| `js/1060-dateispeicher.js` | Dateispeicher  | 4893 | 60 |
| `js/1070-rechnungen.js` | Rechnungen | 4953 | 54 |
| `js/1080-leistungskategorien.js` | Leistungskategorien  | 5007 | 145 |
| `js/1090-goae.js` | GOÄ | 5152 | 834 |
| `js/1100-alle-tabellen.js` | Alle Tabellen | 5986 | 160 |
| `js/1110-aufraeum-version.js` | AUFRÄUM-VERSION  | 6146 | 120 |
| `js/1120-pdf-erzeugung.js` | PDF-Erzeugung  | 6266 | 48 |
| `js/1130-qr-code-erzeugung.js` | QR-Code-Erzeugung  | 6314 | 280 |
| `js/1140-briefumschlag-c6.js` | Briefumschlag C6  | 6594 | 559 |
| `js/1150-doppelte-akten-zusammenlegen.js` | Doppelte Akten zusammenlegen | 7153 | 737 |
| `js/1160-dokumentation-eines-termins.js` | Dokumentation eines Termins  | 7890 | 269 |
| `js/1170-statistik.js` | Statistik | 8159 | 74 |
| `js/1180-zahlungen-und-ausgaben.js` | Zahlungen und Ausgaben | 8233 | 108 |
| `js/1190-nachrichtenvorlagen-und-textbausteine.js` | Nachrichtenvorlagen und Textbausteine | 8341 | 359 |
| `js/1200-kategorien-und-vorlagen.js` | Kategorien und Vorlagen | 8700 | 361 |
| `js/1210-unterschrift-am-tablet-in-die-original-pdf-geste.js` | Unterschrift am Tablet, in die Original-PDF gestempelt | 9061 | 240 |
| `js/1220-medien.js` | Medien | 9301 | 491 |
| `js/1230-webformulare.js` | Webformulare | 9792 | 278 |
| `js/1240-rechnungen-aus-pdf-importieren.js` | Rechnungen aus PDF importieren  | 10070 | 198 |
| `js/1250-produktlager.js` | Produktlager | 10268 | 549 |
| `js/1260-import-von-patienten-zips-aus-dem-altsystem.js` | Import von Patienten-ZIPs aus dem Altsystem  | 10817 | 254 |
| `js/1270-sicherung.js` | Sicherung  | 11071 | 219 |
| `js/1280-sicherung-als-zip.js` | Sicherung als ZIP | 11290 | 319 |
| `js/1290-geraete-abgleich.js` | Geräte-Abgleich | 11609 | 40 |
| `js/1300-geschuetzte-pdf-per-e-mail.js` | Geschützte PDF per E-Mail  | 11649 | 344 |
| `js/1310-eingangskorb.js` | Eingangskorb | 11993 | 140 |
| `html/1320-oberflaeche-rahmen.html` | oberflaeche-rahmen | 12133 | 1 |
| `js/1330-app-start.js` | app-start | 12134 | 0 |
| `html/1340-oberflaeche-rm-bar.html` | oberflaeche-rm-bar | 12134 | 9 |
| `js/1350-offline-speicher-mit-update-bestaetigung.js` | Offline-Speicher mit Update-Bestätigung | 12143 | 12 |
| `html/1360-dokument-ende.html` | dokument-ende | 12155 | 2 |
