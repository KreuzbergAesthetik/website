# Aufgeteilte Kopie von index.html

**Nur zum Lesen und Nachschlagen.** Die App lädt diese Dateien nicht. Maßgeblich bleibt `index.html`.
Änderungen gehören weiterhin in `index.html`; danach die Kopie neu erzeugen:

```
node werkzeuge/code-aufteilen.mjs            # neu erzeugen
node werkzeuge/code-aufteilen.mjs --pruefen  # prüfen, ob die Kopie aktuell ist
```

Die Teile sind verlustfrei: In der Reihenfolge aus `teile.json` aneinandergehängt ergeben sie exakt `index.html`
(SHA-256 `ce35b7c0fc2ce9b1…`). Die Nummern im Dateinamen geben diese Reihenfolge an.

- `css/`: Gestaltung, nach Themen (40 Teile)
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
| `css/0210-suchleiste-mit-lupe-zum-einklappen.css` | Suchleiste mit Lupe zum Einklappen | 1120 | 16 |
| `css/0220-rechnungen.css` | Rechnungen | 1136 | 33 |
| `css/0230-namensleiste.css` | Namensleiste | 1169 | 13 |
| `css/0240-hochkant.css` | Hochkant | 1182 | 30 |
| `css/0250-patientenliste-quer.css` | Patientenliste quer | 1212 | 48 |
| `css/0260-handy-hochkant-bis-699-px.css` | Handy hochkant (bis 699 px) | 1260 | 97 |
| `css/0270-ueberschrift-kalender-entfaellt.css` | Überschrift „Kalender“ entfällt | 1357 | 12 |
| `css/0280-konsequent-ueberall.css` | Konsequent überall | 1369 | 21 |
| `css/0290-beschriftung-wieder-sichtbar.css` | Beschriftung wieder sichtbar | 1390 | 17 |
| `css/0300-bildvergleich.css` | Bildvergleich | 1407 | 39 |
| `css/0310-videos-in-der-akte.css` | Videos in der Akte | 1446 | 36 |
| `css/0320-pdf-editor-und-vorlagenfelder-pdfedit.css` | PDF-Editor und Vorlagenfelder (pdfedit | 1482 | 24 |
| `css/0330-bildvergleich-vergleich.css` | Bildvergleich (vergleich | 1506 | 177 |
| `css/0340-reiter-dateien-als-tabelle-wie-die-zeitleiste-de.css` | Reiter Dateien als Tabelle wie die Zeitleiste der Akte | 1683 | 14 |
| `css/0350-zeitleiste-der-akte.css` | Zeitleiste der Akte | 1697 | 31 |
| `css/0360-kopfzeile-im-querformat-wie-die-fusszeile.css` | Kopfzeile im Querformat wie die Fußzeile | 1728 | 26 |
| `css/0370-akte-am-handy-hochkant-und-an-touch-geraeten-im.css` | Akte am Handy (hochkant) und an Touch-Geräten im Querformat | 1754 | 34 |
| `css/0380-handy-hochkant.css` | Handy hochkant | 1788 | 29 |
| `css/0390-anamnese-kurzbogen.css` | Anamnese-Kurzbogen | 1817 | 17 |
| `css/0400-ruhiges-design-mit-karten.css` | Ruhiges Design mit Karten | 1834 | 31 |
| `css/0410-feine-fassung.css` | Feine Fassung | 1865 | 30 |
| `css/0420-hinweise-in-der-akte-in-denselben-zarten-farben.css` | Hinweise in der Akte in denselben zarten Farben wie in der Patientenliste | 1895 | 32 |
| `css/0430-uebrige-listenseiten-wie-patienten-und-rechnunge.css` | Übrige Listenseiten wie Patienten und Rechnungen | 1927 | 25 |
| `css/0440-einheitliche-ecken.css` | Einheitliche Ecken | 1952 | 40 |
| `html/0450-oberflaeche-rahmen.html` | oberflaeche-rahmen | 1992 | 8 |
| `js/0460-sperre-sofort-aktivieren.js` | sperre-sofort-aktivieren | 2000 | 0 |
| `html/0470-oberflaeche-body-applock.html` | oberflaeche-body-applock | 2000 | 13 |
| `js/0480-speicher-mit-verpflichtender-verschluesselung.js` | Speicher mit verpflichtender Verschlüsselung  | 2013 | 339 |
| `html/0490-oberflaeche-header-btn-kalender.html` | oberflaeche-header-btn-kalender | 2352 | 17 |
| `html/0500-handy-hochkant-hauptnavigation-unten-daumenreich.html` | Handy hochkant: Hauptnavigation unten (Daumenreichweite); Tablet und Querformat behalten die Reiter oben | 2369 | 28 |
| `html/0510-seite-start.html` | seite START | 2397 | 49 |
| `html/0520-seite-patienten.html` | seite PATIENTEN | 2446 | 29 |
| `html/0530-seite-rechnungen.html` | seite RECHNUNGEN | 2475 | 31 |
| `html/0540-seite-leistungen.html` | seite LEISTUNGEN | 2506 | 29 |
| `html/0550-seite-dokumente.html` | seite DOKUMENTE | 2535 | 19 |
| `html/0560-seite-zahlungen.html` | seite ZAHLUNGEN | 2554 | 19 |
| `html/0570-seite-praxisdaten.html` | seite PRAXISDATEN | 2573 | 51 |
| `html/0580-seite-nachrichtenvorlagen.html` | seite NACHRICHTENVORLAGEN | 2624 | 15 |
| `html/0590-seite-webformulare.html` | seite WEBFORMULARE | 2639 | 18 |
| `html/0600-seite-handy-verbindung-test.html` | seite HANDY-VERBINDUNG (Test) | 2657 | 9 |
| `html/0610-seite-sicherung.html` | seite SICHERUNG | 2666 | 19 |
| `html/0620-seite-geraete-abgleich.html` | seite GERÄTE-ABGLEICH | 2685 | 72 |
| `html/0630-seite-textbausteine.html` | seite TEXTBAUSTEINE | 2757 | 9 |
| `html/0640-seite-todos.html` | seite TODOS | 2766 | 16 |
| `html/0650-seite-statistik.html` | seite STATISTIK | 2782 | 34 |
| `html/0660-seite-lager.html` | seite LAGER | 2816 | 20 |
| `html/0670-fenster-neuer-patient.html` | fenster NEUER PATIENT | 2836 | 25 |
| `html/0680-fenster-neuer-termin.html` | fenster NEUER TERMIN | 2861 | 43 |
| `html/0690-fenster-patientenakte.html` | fenster PATIENTENAKTE | 2904 | 73 |
| `html/0700-schwebender-aktionsknopf-der-akte-eigene-ebene-v.html` | Schwebender Aktionsknopf der Akte (eigene Ebene, verschiebt das Layout nicht) | 2977 | 10 |
| `html/0710-fenster-termin-ansehen.html` | fenster TERMIN ANSEHEN | 2987 | 7 |
| `html/0720-fenster-rechnungen-importieren.html` | fenster RECHNUNGEN IMPORTIEREN | 2994 | 17 |
| `html/0730-fenster-dokumentation-zu-termin.html` | fenster DOKUMENTATION ZU TERMIN | 3011 | 10 |
| `html/0740-fenster-rezept.html` | fenster REZEPT | 3021 | 23 |
| `html/0750-fenster-rechnung-erstellen.html` | fenster RECHNUNG ERSTELLEN | 3044 | 53 |
| `html/0760-fenster-leistungskategorie.html` | fenster LEISTUNGSKATEGORIE | 3097 | 27 |
| `html/0770-fenster-leistung.html` | fenster LEISTUNG | 3124 | 31 |
| `html/0780-fenster-altsystem-import.html` | fenster ALTSYSTEM-IMPORT | 3155 | 20 |
| `html/0790-fenster-unterschrift.html` | fenster UNTERSCHRIFT | 3175 | 15 |
| `html/0800-fenster-ausgabe.html` | fenster AUSGABE | 3190 | 18 |
| `html/0810-fenster-nachrichtenvorlage.html` | fenster NACHRICHTENVORLAGE | 3208 | 37 |
| `html/0820-fenster-platzhalter.html` | fenster PLATZHALTER | 3245 | 15 |
| `html/0830-fenster-anrede.html` | fenster ANREDE | 3260 | 16 |
| `html/0840-fenster-textbaustein.html` | fenster TEXTBAUSTEIN | 3276 | 15 |
| `html/0850-fenster-vorlage.html` | fenster VORLAGE | 3291 | 52 |
| `html/0860-fenster-rechnungen-pruefen.html` | fenster RECHNUNGEN PRÜFEN | 3343 | 9 |
| `html/0870-fenster-rechnung-ansehen.html` | fenster RECHNUNG ANSEHEN | 3352 | 18 |
| `html/0880-fenster-zahlung.html` | fenster ZAHLUNG | 3370 | 15 |
| `html/0890-fenster-sicherung.html` | fenster SICHERUNG | 3385 | 15 |
| `html/0900-fenster-fortschritt.html` | fenster FORTSCHRITT | 3400 | 11 |
| `html/0910-fenster-sicherung-entschluesseln.html` | fenster SICHERUNG ENTSCHLÜSSELN | 3411 | 10 |
| `html/0920-fenster-dokumentation.html` | fenster DOKUMENTATION | 3421 | 12 |
| `html/0930-fenster-todo.html` | fenster TODO | 3433 | 19 |
| `html/0940-fenster-webformular-texte.html` | fenster WEBFORMULAR-TEXTE | 3452 | 14 |
| `html/0950-fenster-webformular-felder.html` | fenster WEBFORMULAR-FELDER | 3466 | 12 |
| `html/0960-fenster-webformular-visuell-bearbeiten.html` | fenster WEBFORMULAR VISUELL BEARBEITEN | 3478 | 12 |
| `html/0970-fenster-produkt.html` | fenster PRODUKT | 3490 | 48 |
| `html/0980-fenster-ausbuchen.html` | fenster AUSBUCHEN | 3538 | 13 |
| `html/0990-fenster-wareneingang.html` | fenster WARENEINGANG | 3551 | 20 |
| `html/1000-fenster-produkt-verwenden.html` | fenster PRODUKT VERWENDEN | 3571 | 16 |
| `html/1010-fenster-akten-zusammenlegen.html` | fenster AKTEN ZUSAMMENLEGEN | 3587 | 12 |
| `html/1020-fenster-datum-und-uhrzeit.html` | fenster DATUM UND UHRZEIT | 3599 | 9 |
| `html/1030-fenster-produktbuchung-bearbeiten.html` | fenster PRODUKTBUCHUNG BEARBEITEN | 3608 | 19 |
| `html/1040-fenster-e-mail.html` | fenster E-MAIL | 3627 | 20 |
| `html/1050-fenster-bild-gross.html` | fenster BILD GROSS | 3647 | 13 |
| `html/1060-fenster-zuordnen.html` | fenster ZUORDNEN | 3660 | 10 |
| `js/1070-app-grundlagen-und-navigation.js` | app-grundlagen-und-navigation | 3670 | 253 |
| `js/1080-hinweise-an-patienten.js` | Hinweise an Patienten | 3923 | 466 |
| `js/1090-globale-suche-im-kopfbereich.js` | Globale Suche im Kopfbereich | 4389 | 176 |
| `js/1100-kalender.js` | Kalender | 4565 | 333 |
| `js/1110-startseite.js` | Startseite | 4898 | 346 |
| `js/1120-patienten-termine-doku.js` | Patienten, Termine, Doku | 5244 | 84 |
| `js/1130-dateispeicher.js` | Dateispeicher  | 5328 | 67 |
| `js/1140-rechnungen.js` | Rechnungen | 5395 | 95 |
| `js/1150-leistungskategorien.js` | Leistungskategorien  | 5490 | 145 |
| `js/1160-goae.js` | GOÄ | 5635 | 590 |
| `js/1170-rechnungen-exportieren.js` | Rechnungen exportieren  | 6225 | 313 |
| `js/1180-alle-tabellen.js` | Alle Tabellen | 6538 | 173 |
| `js/1190-aufraeum-version.js` | AUFRÄUM-VERSION  | 6711 | 122 |
| `js/1200-pdf-erzeugung.js` | PDF-Erzeugung  | 6833 | 48 |
| `js/1210-qr-code-erzeugung.js` | QR-Code-Erzeugung  | 6881 | 280 |
| `js/1220-briefumschlag-c6.js` | Briefumschlag C6  | 7161 | 142 |
| `js/1230-tagesbericht-per-e-mail-und-push-bei-neuem-formu.js` | Tagesbericht per E-Mail und Push bei neuem Formular  | 7303 | 511 |
| `js/1240-doppelte-akten-zusammenlegen.js` | Doppelte Akten zusammenlegen | 7814 | 739 |
| `js/1250-dokumentation-eines-termins.js` | Dokumentation eines Termins  | 8553 | 269 |
| `js/1260-statistik.js` | Statistik | 8822 | 74 |
| `js/1270-zahlungen-und-ausgaben.js` | Zahlungen und Ausgaben | 8896 | 122 |
| `js/1280-nachrichtenvorlagen-und-textbausteine.js` | Nachrichtenvorlagen und Textbausteine | 9018 | 359 |
| `js/1290-kategorien-und-vorlagen.js` | Kategorien und Vorlagen | 9377 | 378 |
| `js/1300-unterschrift-am-tablet-in-die-original-pdf-geste.js` | Unterschrift am Tablet, in die Original-PDF gestempelt | 9755 | 248 |
| `js/1310-medien.js` | Medien | 10003 | 516 |
| `js/1320-webformulare.js` | Webformulare | 10519 | 323 |
| `js/1330-rechnungen-aus-pdf-importieren.js` | Rechnungen aus PDF importieren  | 10842 | 198 |
| `js/1340-produktlager.js` | Produktlager | 11040 | 549 |
| `js/1350-import-von-patienten-zips-aus-dem-altsystem.js` | Import von Patienten-ZIPs aus dem Altsystem  | 11589 | 279 |
| `js/1360-sicherung.js` | Sicherung  | 11868 | 229 |
| `js/1370-sicherung-als-zip.js` | Sicherung als ZIP | 12097 | 322 |
| `js/1380-geraete-abgleich.js` | Geräte-Abgleich | 12419 | 40 |
| `js/1390-geschuetzte-pdf-per-e-mail.js` | Geschützte PDF per E-Mail  | 12459 | 344 |
| `js/1400-eingangskorb.js` | Eingangskorb | 12803 | 167 |
| `html/1410-oberflaeche-rahmen.html` | oberflaeche-rahmen | 12970 | 1 |
| `js/1420-app-start.js` | app-start | 12971 | 0 |
| `html/1430-oberflaeche-rm-bar.html` | oberflaeche-rm-bar | 12971 | 9 |
| `js/1440-offline-speicher-mit-update-bestaetigung.js` | Offline-Speicher mit Update-Bestätigung | 12980 | 12 |
| `html/1450-dokument-ende.html` | dokument-ende | 12992 | 2 |
