# Aufgeteilte Kopie von index.html

**Nur zum Lesen und Nachschlagen.** Die App lädt diese Dateien nicht. Maßgeblich bleibt `index.html`.
Änderungen gehören weiterhin in `index.html`; danach die Kopie neu erzeugen:

```
node werkzeuge/code-aufteilen.mjs            # neu erzeugen
node werkzeuge/code-aufteilen.mjs --pruefen  # prüfen, ob die Kopie aktuell ist
```

Die Teile sind verlustfrei: In der Reihenfolge aus `teile.json` aneinandergehängt ergeben sie exakt `index.html`
(SHA-256 `15f3c33116855bbc…`). Die Nummern im Dateinamen geben diese Reihenfolge an.

- `css/`: Gestaltung, nach Themen (37 Teile)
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
| `css/0400-ruhiges-design-mit-karten.css` | Ruhiges Design mit Karten | 1841 | 31 |
| `css/0410-feine-fassung.css` | Feine Fassung | 1872 | 55 |
| `html/0420-oberflaeche-rahmen.html` | oberflaeche-rahmen | 1927 | 8 |
| `js/0430-sperre-sofort-aktivieren.js` | sperre-sofort-aktivieren | 1935 | 0 |
| `html/0440-oberflaeche-body-applock.html` | oberflaeche-body-applock | 1935 | 13 |
| `js/0450-speicher-mit-verpflichtender-verschluesselung.js` | Speicher mit verpflichtender Verschlüsselung  | 1948 | 339 |
| `html/0460-oberflaeche-header-btn-kalender.html` | oberflaeche-header-btn-kalender | 2287 | 17 |
| `html/0470-handy-hochkant-hauptnavigation-unten-daumenreich.html` | Handy hochkant: Hauptnavigation unten (Daumenreichweite); Tablet und Querformat behalten die Reiter oben | 2304 | 28 |
| `html/0480-seite-start.html` | seite START | 2332 | 49 |
| `html/0490-seite-patienten.html` | seite PATIENTEN | 2381 | 29 |
| `html/0500-seite-rechnungen.html` | seite RECHNUNGEN | 2410 | 31 |
| `html/0510-seite-leistungen.html` | seite LEISTUNGEN | 2441 | 29 |
| `html/0520-seite-dokumente.html` | seite DOKUMENTE | 2470 | 19 |
| `html/0530-seite-zahlungen.html` | seite ZAHLUNGEN | 2489 | 22 |
| `html/0540-seite-praxisdaten.html` | seite PRAXISDATEN | 2511 | 51 |
| `html/0550-seite-nachrichtenvorlagen.html` | seite NACHRICHTENVORLAGEN | 2562 | 15 |
| `html/0560-seite-webformulare.html` | seite WEBFORMULARE | 2577 | 18 |
| `html/0570-seite-handy-verbindung-test.html` | seite HANDY-VERBINDUNG (Test) | 2595 | 9 |
| `html/0580-seite-sicherung.html` | seite SICHERUNG | 2604 | 19 |
| `html/0590-seite-geraete-abgleich.html` | seite GERÄTE-ABGLEICH | 2623 | 72 |
| `html/0600-seite-textbausteine.html` | seite TEXTBAUSTEINE | 2695 | 9 |
| `html/0610-seite-todos.html` | seite TODOS | 2704 | 16 |
| `html/0620-seite-statistik.html` | seite STATISTIK | 2720 | 34 |
| `html/0630-seite-lager.html` | seite LAGER | 2754 | 20 |
| `html/0640-fenster-neuer-patient.html` | fenster NEUER PATIENT | 2774 | 25 |
| `html/0650-fenster-neuer-termin.html` | fenster NEUER TERMIN | 2799 | 43 |
| `html/0660-fenster-patientenakte.html` | fenster PATIENTENAKTE | 2842 | 73 |
| `html/0670-schwebender-aktionsknopf-der-akte-eigene-ebene-v.html` | Schwebender Aktionsknopf der Akte (eigene Ebene, verschiebt das Layout nicht) | 2915 | 10 |
| `html/0680-fenster-termin-ansehen.html` | fenster TERMIN ANSEHEN | 2925 | 7 |
| `html/0690-fenster-rechnungen-importieren.html` | fenster RECHNUNGEN IMPORTIEREN | 2932 | 17 |
| `html/0700-fenster-dokumentation-zu-termin.html` | fenster DOKUMENTATION ZU TERMIN | 2949 | 10 |
| `html/0710-fenster-rezept.html` | fenster REZEPT | 2959 | 23 |
| `html/0720-fenster-rechnung-erstellen.html` | fenster RECHNUNG ERSTELLEN | 2982 | 53 |
| `html/0730-fenster-leistungskategorie.html` | fenster LEISTUNGSKATEGORIE | 3035 | 27 |
| `html/0740-fenster-leistung.html` | fenster LEISTUNG | 3062 | 31 |
| `html/0750-fenster-altsystem-import.html` | fenster ALTSYSTEM-IMPORT | 3093 | 20 |
| `html/0760-fenster-unterschrift.html` | fenster UNTERSCHRIFT | 3113 | 15 |
| `html/0770-fenster-ausgabe.html` | fenster AUSGABE | 3128 | 18 |
| `html/0780-fenster-nachrichtenvorlage.html` | fenster NACHRICHTENVORLAGE | 3146 | 37 |
| `html/0790-fenster-platzhalter.html` | fenster PLATZHALTER | 3183 | 15 |
| `html/0800-fenster-anrede.html` | fenster ANREDE | 3198 | 16 |
| `html/0810-fenster-textbaustein.html` | fenster TEXTBAUSTEIN | 3214 | 15 |
| `html/0820-fenster-vorlage.html` | fenster VORLAGE | 3229 | 52 |
| `html/0830-fenster-rechnungen-pruefen.html` | fenster RECHNUNGEN PRÜFEN | 3281 | 9 |
| `html/0840-fenster-rechnung-ansehen.html` | fenster RECHNUNG ANSEHEN | 3290 | 18 |
| `html/0850-fenster-zahlung.html` | fenster ZAHLUNG | 3308 | 15 |
| `html/0860-fenster-sicherung.html` | fenster SICHERUNG | 3323 | 15 |
| `html/0870-fenster-fortschritt.html` | fenster FORTSCHRITT | 3338 | 11 |
| `html/0880-fenster-sicherung-entschluesseln.html` | fenster SICHERUNG ENTSCHLÜSSELN | 3349 | 10 |
| `html/0890-fenster-dokumentation.html` | fenster DOKUMENTATION | 3359 | 12 |
| `html/0900-fenster-todo.html` | fenster TODO | 3371 | 19 |
| `html/0910-fenster-webformular-texte.html` | fenster WEBFORMULAR-TEXTE | 3390 | 14 |
| `html/0920-fenster-webformular-felder.html` | fenster WEBFORMULAR-FELDER | 3404 | 12 |
| `html/0930-fenster-webformular-visuell-bearbeiten.html` | fenster WEBFORMULAR VISUELL BEARBEITEN | 3416 | 12 |
| `html/0940-fenster-produkt.html` | fenster PRODUKT | 3428 | 48 |
| `html/0950-fenster-ausbuchen.html` | fenster AUSBUCHEN | 3476 | 13 |
| `html/0960-fenster-wareneingang.html` | fenster WARENEINGANG | 3489 | 20 |
| `html/0970-fenster-produkt-verwenden.html` | fenster PRODUKT VERWENDEN | 3509 | 16 |
| `html/0980-fenster-akten-zusammenlegen.html` | fenster AKTEN ZUSAMMENLEGEN | 3525 | 12 |
| `html/0990-fenster-datum-und-uhrzeit.html` | fenster DATUM UND UHRZEIT | 3537 | 9 |
| `html/1000-fenster-produktbuchung-bearbeiten.html` | fenster PRODUKTBUCHUNG BEARBEITEN | 3546 | 19 |
| `html/1010-fenster-e-mail.html` | fenster E-MAIL | 3565 | 20 |
| `html/1020-fenster-bild-gross.html` | fenster BILD GROSS | 3585 | 13 |
| `html/1030-fenster-zuordnen.html` | fenster ZUORDNEN | 3598 | 10 |
| `js/1040-app-grundlagen-und-navigation.js` | app-grundlagen-und-navigation | 3608 | 255 |
| `js/1050-hinweise-an-patienten.js` | Hinweise an Patienten | 3863 | 466 |
| `js/1060-globale-suche-im-kopfbereich.js` | Globale Suche im Kopfbereich | 4329 | 176 |
| `js/1070-kalender.js` | Kalender | 4505 | 333 |
| `js/1080-startseite.js` | Startseite | 4838 | 346 |
| `js/1090-patienten-termine-doku.js` | Patienten, Termine, Doku | 5184 | 84 |
| `js/1100-dateispeicher.js` | Dateispeicher  | 5268 | 67 |
| `js/1110-rechnungen.js` | Rechnungen | 5335 | 95 |
| `js/1120-leistungskategorien.js` | Leistungskategorien  | 5430 | 145 |
| `js/1130-goae.js` | GOÄ | 5575 | 582 |
| `js/1140-rechnungen-exportieren.js` | Rechnungen exportieren  | 6157 | 316 |
| `js/1150-alle-tabellen.js` | Alle Tabellen | 6473 | 173 |
| `js/1160-aufraeum-version.js` | AUFRÄUM-VERSION  | 6646 | 122 |
| `js/1170-pdf-erzeugung.js` | PDF-Erzeugung  | 6768 | 48 |
| `js/1180-qr-code-erzeugung.js` | QR-Code-Erzeugung  | 6816 | 280 |
| `js/1190-briefumschlag-c6.js` | Briefumschlag C6  | 7096 | 142 |
| `js/1200-tagesbericht-per-e-mail-und-push-bei-neuem-formu.js` | Tagesbericht per E-Mail und Push bei neuem Formular  | 7238 | 511 |
| `js/1210-doppelte-akten-zusammenlegen.js` | Doppelte Akten zusammenlegen | 7749 | 739 |
| `js/1220-dokumentation-eines-termins.js` | Dokumentation eines Termins  | 8488 | 269 |
| `js/1230-statistik.js` | Statistik | 8757 | 74 |
| `js/1240-zahlungen-und-ausgaben.js` | Zahlungen und Ausgaben | 8831 | 108 |
| `js/1250-nachrichtenvorlagen-und-textbausteine.js` | Nachrichtenvorlagen und Textbausteine | 8939 | 359 |
| `js/1260-kategorien-und-vorlagen.js` | Kategorien und Vorlagen | 9298 | 378 |
| `js/1270-unterschrift-am-tablet-in-die-original-pdf-geste.js` | Unterschrift am Tablet, in die Original-PDF gestempelt | 9676 | 248 |
| `js/1280-medien.js` | Medien | 9924 | 516 |
| `js/1290-webformulare.js` | Webformulare | 10440 | 323 |
| `js/1300-rechnungen-aus-pdf-importieren.js` | Rechnungen aus PDF importieren  | 10763 | 198 |
| `js/1310-produktlager.js` | Produktlager | 10961 | 549 |
| `js/1320-import-von-patienten-zips-aus-dem-altsystem.js` | Import von Patienten-ZIPs aus dem Altsystem  | 11510 | 279 |
| `js/1330-sicherung.js` | Sicherung  | 11789 | 229 |
| `js/1340-sicherung-als-zip.js` | Sicherung als ZIP | 12018 | 322 |
| `js/1350-geraete-abgleich.js` | Geräte-Abgleich | 12340 | 40 |
| `js/1360-geschuetzte-pdf-per-e-mail.js` | Geschützte PDF per E-Mail  | 12380 | 344 |
| `js/1370-eingangskorb.js` | Eingangskorb | 12724 | 167 |
| `html/1380-oberflaeche-rahmen.html` | oberflaeche-rahmen | 12891 | 1 |
| `js/1390-app-start.js` | app-start | 12892 | 0 |
| `html/1400-oberflaeche-rm-bar.html` | oberflaeche-rm-bar | 12892 | 9 |
| `js/1410-offline-speicher-mit-update-bestaetigung.js` | Offline-Speicher mit Update-Bestätigung | 12901 | 12 |
| `html/1420-dokument-ende.html` | dokument-ende | 12913 | 2 |
