# Aufgeteilte Kopie von index.html

**Nur zum Lesen und Nachschlagen.** Die App lädt diese Dateien nicht. Maßgeblich bleibt `index.html`.
Änderungen gehören weiterhin in `index.html`; danach die Kopie neu erzeugen:

```
node werkzeuge/code-aufteilen.mjs            # neu erzeugen
node werkzeuge/code-aufteilen.mjs --pruefen  # prüfen, ob die Kopie aktuell ist
```

Die Teile sind verlustfrei: In der Reihenfolge aus `teile.json` aneinandergehängt ergeben sie exakt `index.html`
(SHA-256 `f98c5fa3ebbd1385…`). Die Nummern im Dateinamen geben diese Reihenfolge an.

- `css/`: Gestaltung, nach Themen (35 Teile)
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
| `css/0380-handy-hochkant.css` | Handy hochkant | 1789 | 20 |
| `css/0390-ruhigere-umrisse.css` | Ruhigere Umrisse | 1809 | 12 |
| `html/0400-oberflaeche-rahmen.html` | oberflaeche-rahmen | 1821 | 8 |
| `js/0410-sperre-sofort-aktivieren.js` | sperre-sofort-aktivieren | 1829 | 0 |
| `html/0420-oberflaeche-body-applock.html` | oberflaeche-body-applock | 1829 | 13 |
| `js/0430-speicher-mit-verpflichtender-verschluesselung.js` | Speicher mit verpflichtender Verschlüsselung  | 1842 | 339 |
| `html/0440-oberflaeche-header-btn-kalender.html` | oberflaeche-header-btn-kalender | 2181 | 17 |
| `html/0450-handy-hochkant-hauptnavigation-unten-daumenreich.html` | Handy hochkant: Hauptnavigation unten (Daumenreichweite); Tablet und Querformat behalten die Reiter oben | 2198 | 28 |
| `html/0460-seite-start.html` | seite START | 2226 | 48 |
| `html/0470-seite-patienten.html` | seite PATIENTEN | 2274 | 28 |
| `html/0480-seite-rechnungen.html` | seite RECHNUNGEN | 2302 | 30 |
| `html/0490-seite-leistungen.html` | seite LEISTUNGEN | 2332 | 29 |
| `html/0500-seite-dokumente.html` | seite DOKUMENTE | 2361 | 19 |
| `html/0510-seite-zahlungen.html` | seite ZAHLUNGEN | 2380 | 22 |
| `html/0520-seite-praxisdaten.html` | seite PRAXISDATEN | 2402 | 51 |
| `html/0530-seite-nachrichtenvorlagen.html` | seite NACHRICHTENVORLAGEN | 2453 | 15 |
| `html/0540-seite-webformulare.html` | seite WEBFORMULARE | 2468 | 18 |
| `html/0550-seite-handy-verbindung-test.html` | seite HANDY-VERBINDUNG (Test) | 2486 | 9 |
| `html/0560-seite-sicherung.html` | seite SICHERUNG | 2495 | 19 |
| `html/0570-seite-geraete-abgleich.html` | seite GERÄTE-ABGLEICH | 2514 | 64 |
| `html/0580-seite-textbausteine.html` | seite TEXTBAUSTEINE | 2578 | 9 |
| `html/0590-seite-todos.html` | seite TODOS | 2587 | 16 |
| `html/0600-seite-statistik.html` | seite STATISTIK | 2603 | 34 |
| `html/0610-seite-lager.html` | seite LAGER | 2637 | 20 |
| `html/0620-fenster-neuer-patient.html` | fenster NEUER PATIENT | 2657 | 25 |
| `html/0630-fenster-neuer-termin.html` | fenster NEUER TERMIN | 2682 | 43 |
| `html/0640-fenster-patientenakte.html` | fenster PATIENTENAKTE | 2725 | 73 |
| `html/0650-schwebender-aktionsknopf-der-akte-eigene-ebene-v.html` | Schwebender Aktionsknopf der Akte (eigene Ebene, verschiebt das Layout nicht) | 2798 | 10 |
| `html/0660-fenster-termin-ansehen.html` | fenster TERMIN ANSEHEN | 2808 | 7 |
| `html/0670-fenster-rechnungen-importieren.html` | fenster RECHNUNGEN IMPORTIEREN | 2815 | 17 |
| `html/0680-fenster-dokumentation-zu-termin.html` | fenster DOKUMENTATION ZU TERMIN | 2832 | 10 |
| `html/0690-fenster-rezept.html` | fenster REZEPT | 2842 | 23 |
| `html/0700-fenster-rechnung-erstellen.html` | fenster RECHNUNG ERSTELLEN | 2865 | 54 |
| `html/0710-fenster-leistungskategorie.html` | fenster LEISTUNGSKATEGORIE | 2919 | 27 |
| `html/0720-fenster-leistung.html` | fenster LEISTUNG | 2946 | 31 |
| `html/0730-fenster-altsystem-import.html` | fenster ALTSYSTEM-IMPORT | 2977 | 20 |
| `html/0740-fenster-unterschrift.html` | fenster UNTERSCHRIFT | 2997 | 15 |
| `html/0750-fenster-ausgabe.html` | fenster AUSGABE | 3012 | 18 |
| `html/0760-fenster-nachrichtenvorlage.html` | fenster NACHRICHTENVORLAGE | 3030 | 37 |
| `html/0770-fenster-platzhalter.html` | fenster PLATZHALTER | 3067 | 15 |
| `html/0780-fenster-anrede.html` | fenster ANREDE | 3082 | 16 |
| `html/0790-fenster-textbaustein.html` | fenster TEXTBAUSTEIN | 3098 | 15 |
| `html/0800-fenster-vorlage.html` | fenster VORLAGE | 3113 | 52 |
| `html/0810-fenster-rechnungen-pruefen.html` | fenster RECHNUNGEN PRÜFEN | 3165 | 9 |
| `html/0820-fenster-rechnung-ansehen.html` | fenster RECHNUNG ANSEHEN | 3174 | 18 |
| `html/0830-fenster-zahlung.html` | fenster ZAHLUNG | 3192 | 15 |
| `html/0840-fenster-sicherung.html` | fenster SICHERUNG | 3207 | 15 |
| `html/0850-fenster-fortschritt.html` | fenster FORTSCHRITT | 3222 | 11 |
| `html/0860-fenster-sicherung-entschluesseln.html` | fenster SICHERUNG ENTSCHLÜSSELN | 3233 | 10 |
| `html/0870-fenster-dokumentation.html` | fenster DOKUMENTATION | 3243 | 12 |
| `html/0880-fenster-todo.html` | fenster TODO | 3255 | 19 |
| `html/0890-fenster-webformular-texte.html` | fenster WEBFORMULAR-TEXTE | 3274 | 14 |
| `html/0900-fenster-webformular-felder.html` | fenster WEBFORMULAR-FELDER | 3288 | 12 |
| `html/0910-fenster-webformular-visuell-bearbeiten.html` | fenster WEBFORMULAR VISUELL BEARBEITEN | 3300 | 12 |
| `html/0920-fenster-produkt.html` | fenster PRODUKT | 3312 | 48 |
| `html/0930-fenster-ausbuchen.html` | fenster AUSBUCHEN | 3360 | 13 |
| `html/0940-fenster-wareneingang.html` | fenster WARENEINGANG | 3373 | 20 |
| `html/0950-fenster-produkt-verwenden.html` | fenster PRODUKT VERWENDEN | 3393 | 16 |
| `html/0960-fenster-akten-zusammenlegen.html` | fenster AKTEN ZUSAMMENLEGEN | 3409 | 12 |
| `html/0970-fenster-datum-und-uhrzeit.html` | fenster DATUM UND UHRZEIT | 3421 | 9 |
| `html/0980-fenster-produktbuchung-bearbeiten.html` | fenster PRODUKTBUCHUNG BEARBEITEN | 3430 | 19 |
| `html/0990-fenster-e-mail.html` | fenster E-MAIL | 3449 | 20 |
| `html/1000-fenster-bild-gross.html` | fenster BILD GROSS | 3469 | 13 |
| `html/1010-fenster-zuordnen.html` | fenster ZUORDNEN | 3482 | 10 |
| `js/1020-app-grundlagen-und-navigation.js` | app-grundlagen-und-navigation | 3492 | 254 |
| `js/1030-hinweise-an-patienten.js` | Hinweise an Patienten | 3746 | 391 |
| `js/1040-globale-suche-im-kopfbereich.js` | Globale Suche im Kopfbereich | 4137 | 176 |
| `js/1050-kalender.js` | Kalender | 4313 | 302 |
| `js/1060-startseite.js` | Startseite | 4615 | 343 |
| `js/1070-patienten-termine-doku.js` | Patienten, Termine, Doku | 4958 | 84 |
| `js/1080-dateispeicher.js` | Dateispeicher  | 5042 | 60 |
| `js/1090-rechnungen.js` | Rechnungen | 5102 | 95 |
| `js/1100-leistungskategorien.js` | Leistungskategorien  | 5197 | 145 |
| `js/1110-goae.js` | GOÄ | 5342 | 835 |
| `js/1120-alle-tabellen.js` | Alle Tabellen | 6177 | 173 |
| `js/1130-aufraeum-version.js` | AUFRÄUM-VERSION  | 6350 | 120 |
| `js/1140-pdf-erzeugung.js` | PDF-Erzeugung  | 6470 | 48 |
| `js/1150-qr-code-erzeugung.js` | QR-Code-Erzeugung  | 6518 | 280 |
| `js/1160-briefumschlag-c6.js` | Briefumschlag C6  | 6798 | 570 |
| `js/1170-doppelte-akten-zusammenlegen.js` | Doppelte Akten zusammenlegen | 7368 | 739 |
| `js/1180-dokumentation-eines-termins.js` | Dokumentation eines Termins  | 8107 | 269 |
| `js/1190-statistik.js` | Statistik | 8376 | 74 |
| `js/1200-zahlungen-und-ausgaben.js` | Zahlungen und Ausgaben | 8450 | 108 |
| `js/1210-nachrichtenvorlagen-und-textbausteine.js` | Nachrichtenvorlagen und Textbausteine | 8558 | 359 |
| `js/1220-kategorien-und-vorlagen.js` | Kategorien und Vorlagen | 8917 | 368 |
| `js/1230-unterschrift-am-tablet-in-die-original-pdf-geste.js` | Unterschrift am Tablet, in die Original-PDF gestempelt | 9285 | 242 |
| `js/1240-medien.js` | Medien | 9527 | 515 |
| `js/1250-webformulare.js` | Webformulare | 10042 | 279 |
| `js/1260-rechnungen-aus-pdf-importieren.js` | Rechnungen aus PDF importieren  | 10321 | 198 |
| `js/1270-produktlager.js` | Produktlager | 10519 | 549 |
| `js/1280-import-von-patienten-zips-aus-dem-altsystem.js` | Import von Patienten-ZIPs aus dem Altsystem  | 11068 | 254 |
| `js/1290-sicherung.js` | Sicherung  | 11322 | 219 |
| `js/1300-sicherung-als-zip.js` | Sicherung als ZIP | 11541 | 319 |
| `js/1310-geraete-abgleich.js` | Geräte-Abgleich | 11860 | 40 |
| `js/1320-geschuetzte-pdf-per-e-mail.js` | Geschützte PDF per E-Mail  | 11900 | 344 |
| `js/1330-eingangskorb.js` | Eingangskorb | 12244 | 164 |
| `html/1340-oberflaeche-rahmen.html` | oberflaeche-rahmen | 12408 | 1 |
| `js/1350-app-start.js` | app-start | 12409 | 0 |
| `html/1360-oberflaeche-rm-bar.html` | oberflaeche-rm-bar | 12409 | 9 |
| `js/1370-offline-speicher-mit-update-bestaetigung.js` | Offline-Speicher mit Update-Bestätigung | 12418 | 12 |
| `html/1380-dokument-ende.html` | dokument-ende | 12430 | 2 |
