# Aufgeteilte Kopie von index.html

**Nur zum Lesen und Nachschlagen.** Die App lädt diese Dateien nicht. Maßgeblich bleibt `index.html`.
Änderungen gehören weiterhin in `index.html`; danach die Kopie neu erzeugen:

```
node werkzeuge/code-aufteilen.mjs            # neu erzeugen
node werkzeuge/code-aufteilen.mjs --pruefen  # prüfen, ob die Kopie aktuell ist
```

Die Teile sind verlustfrei: In der Reihenfolge aus `teile.json` aneinandergehängt ergeben sie exakt `index.html`
(SHA-256 `090673548a016f7f…`). Die Nummern im Dateinamen geben diese Reihenfolge an.

- `css/`: Gestaltung, nach Themen (31 Teile)
- `js/`: Programmlogik, nach Funktionsbereichen (35 Teile)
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
| `css/0060-kalender.css` | Kalender | 163 | 129 |
| `css/0070-bearbeiten-knoepfe-und-felder-in-kacheln-brechen.css` | Bearbeiten-Knöpfe und Felder in Kacheln brechen um | 292 | 238 |
| `css/0080-terminansicht.css` | Terminansicht | 530 | 55 |
| `css/0090-masken.css` | Masken | 585 | 24 |
| `css/0100-uhrzeitfelder-zum-eintippen-z.css` | Uhrzeitfelder zum Eintippen (z | 609 | 41 |
| `css/0110-akten-optisch-voneinander-trennen.css` | Akten optisch voneinander trennen | 650 | 91 |
| `css/0120-patientenliste.css` | Patientenliste | 741 | 92 |
| `css/0130-zeilen-buttons-erst-bei-hover-maus-oder-nach-tip.css` | Zeilen-Buttons erst bei Hover (Maus) oder nach Tipp auf die Zeile zeigen | 833 | 36 |
| `css/0140-markierte-layoutkorrekturen.css` | Markierte Layoutkorrekturen | 869 | 33 |
| `css/0150-handy-quer.css` | Handy quer | 902 | 33 |
| `css/0160-rechnungen.css` | Rechnungen | 935 | 41 |
| `css/0170-querformat-und-desktop.css` | Querformat und Desktop | 976 | 14 |
| `css/0180-rechnungen-in-queransicht-und-am-desktop.css` | Rechnungen in Queransicht und am Desktop | 990 | 48 |
| `css/0190-reihenfolge.css` | Reihenfolge | 1038 | 29 |
| `css/0200-patientenliste-kompakt.css` | Patientenliste kompakt | 1067 | 47 |
| `css/0210-suchleiste-mit-lupe-zum-einklappen.css` | Suchleiste mit Lupe zum Einklappen | 1114 | 21 |
| `css/0220-rechnungen.css` | Rechnungen | 1135 | 33 |
| `css/0230-namensleiste.css` | Namensleiste | 1168 | 13 |
| `css/0240-hochkant.css` | Hochkant | 1181 | 30 |
| `css/0250-patientenliste-quer.css` | Patientenliste quer | 1211 | 48 |
| `css/0260-handy-hochkant-bis-699-px.css` | Handy hochkant (bis 699 px) | 1259 | 88 |
| `css/0270-ueberschrift-kalender-entfaellt.css` | Überschrift „Kalender“ entfällt | 1347 | 12 |
| `css/0280-konsequent-ueberall.css` | Konsequent überall | 1359 | 15 |
| `css/0290-werkzeug-knoepfe.css` | Werkzeug-Knöpfe | 1374 | 15 |
| `css/0300-bildvergleich.css` | Bildvergleich | 1389 | 39 |
| `css/0310-videos-in-der-akte.css` | Videos in der Akte | 1428 | 36 |
| `css/0320-pdf-editor-und-vorlagenfelder-pdfedit.css` | PDF-Editor und Vorlagenfelder (pdfedit | 1464 | 24 |
| `css/0330-bildvergleich-vergleich.css` | Bildvergleich (vergleich | 1488 | 180 |
| `css/0340-zeitleiste-der-akte.css` | Zeitleiste der Akte | 1668 | 30 |
| `css/0350-kopfzeile-im-querformat-wie-die-fusszeile.css` | Kopfzeile im Querformat wie die Fußzeile | 1698 | 33 |
| `html/0360-oberflaeche-rahmen.html` | oberflaeche-rahmen | 1731 | 7 |
| `js/0370-sperre-sofort-aktivieren.js` | sperre-sofort-aktivieren | 1738 | 0 |
| `html/0380-oberflaeche-body-applock.html` | oberflaeche-body-applock | 1738 | 13 |
| `js/0390-speicher-mit-verpflichtender-verschluesselung.js` | Speicher mit verpflichtender Verschlüsselung  | 1751 | 339 |
| `html/0400-oberflaeche-header-btn-kalender.html` | oberflaeche-header-btn-kalender | 2090 | 17 |
| `html/0410-handy-hochkant-hauptnavigation-unten-daumenreich.html` | Handy hochkant: Hauptnavigation unten (Daumenreichweite); Tablet und Querformat behalten die Reiter oben | 2107 | 28 |
| `html/0420-seite-start.html` | seite START | 2135 | 47 |
| `html/0430-seite-patienten.html` | seite PATIENTEN | 2182 | 28 |
| `html/0440-seite-rechnungen.html` | seite RECHNUNGEN | 2210 | 30 |
| `html/0450-seite-leistungen.html` | seite LEISTUNGEN | 2240 | 29 |
| `html/0460-seite-dokumente.html` | seite DOKUMENTE | 2269 | 19 |
| `html/0470-seite-zahlungen.html` | seite ZAHLUNGEN | 2288 | 22 |
| `html/0480-seite-praxisdaten.html` | seite PRAXISDATEN | 2310 | 47 |
| `html/0490-seite-nachrichtenvorlagen.html` | seite NACHRICHTENVORLAGEN | 2357 | 15 |
| `html/0500-seite-webformulare.html` | seite WEBFORMULARE | 2372 | 18 |
| `html/0510-seite-handy-verbindung-test.html` | seite HANDY-VERBINDUNG (Test) | 2390 | 9 |
| `html/0520-seite-sicherung.html` | seite SICHERUNG | 2399 | 19 |
| `html/0530-seite-geraete-abgleich.html` | seite GERÄTE-ABGLEICH | 2418 | 64 |
| `html/0540-seite-textbausteine.html` | seite TEXTBAUSTEINE | 2482 | 9 |
| `html/0550-seite-todos.html` | seite TODOS | 2491 | 16 |
| `html/0560-seite-statistik.html` | seite STATISTIK | 2507 | 34 |
| `html/0570-seite-lager.html` | seite LAGER | 2541 | 20 |
| `html/0580-fenster-neuer-patient.html` | fenster NEUER PATIENT | 2561 | 25 |
| `html/0590-fenster-neuer-termin.html` | fenster NEUER TERMIN | 2586 | 43 |
| `html/0600-fenster-patientenakte.html` | fenster PATIENTENAKTE | 2629 | 73 |
| `html/0610-schwebender-aktionsknopf-der-akte-eigene-ebene-v.html` | Schwebender Aktionsknopf der Akte (eigene Ebene, verschiebt das Layout nicht) | 2702 | 10 |
| `html/0620-fenster-termin-ansehen.html` | fenster TERMIN ANSEHEN | 2712 | 7 |
| `html/0630-fenster-rechnungen-importieren.html` | fenster RECHNUNGEN IMPORTIEREN | 2719 | 17 |
| `html/0640-fenster-dokumentation-zu-termin.html` | fenster DOKUMENTATION ZU TERMIN | 2736 | 10 |
| `html/0650-fenster-rezept.html` | fenster REZEPT | 2746 | 23 |
| `html/0660-fenster-rechnung-erstellen.html` | fenster RECHNUNG ERSTELLEN | 2769 | 54 |
| `html/0670-fenster-leistungskategorie.html` | fenster LEISTUNGSKATEGORIE | 2823 | 27 |
| `html/0680-fenster-leistung.html` | fenster LEISTUNG | 2850 | 31 |
| `html/0690-fenster-altsystem-import.html` | fenster ALTSYSTEM-IMPORT | 2881 | 20 |
| `html/0700-fenster-unterschrift.html` | fenster UNTERSCHRIFT | 2901 | 15 |
| `html/0710-fenster-ausgabe.html` | fenster AUSGABE | 2916 | 18 |
| `html/0720-fenster-nachrichtenvorlage.html` | fenster NACHRICHTENVORLAGE | 2934 | 37 |
| `html/0730-fenster-platzhalter.html` | fenster PLATZHALTER | 2971 | 15 |
| `html/0740-fenster-anrede.html` | fenster ANREDE | 2986 | 16 |
| `html/0750-fenster-textbaustein.html` | fenster TEXTBAUSTEIN | 3002 | 14 |
| `html/0760-fenster-vorlage.html` | fenster VORLAGE | 3016 | 52 |
| `html/0770-fenster-rechnungen-pruefen.html` | fenster RECHNUNGEN PRÜFEN | 3068 | 9 |
| `html/0780-fenster-rechnung-ansehen.html` | fenster RECHNUNG ANSEHEN | 3077 | 18 |
| `html/0790-fenster-zahlung.html` | fenster ZAHLUNG | 3095 | 15 |
| `html/0800-fenster-sicherung.html` | fenster SICHERUNG | 3110 | 15 |
| `html/0810-fenster-fortschritt.html` | fenster FORTSCHRITT | 3125 | 11 |
| `html/0820-fenster-sicherung-entschluesseln.html` | fenster SICHERUNG ENTSCHLÜSSELN | 3136 | 10 |
| `html/0830-fenster-dokumentation.html` | fenster DOKUMENTATION | 3146 | 12 |
| `html/0840-fenster-todo.html` | fenster TODO | 3158 | 19 |
| `html/0850-fenster-webformular-texte.html` | fenster WEBFORMULAR-TEXTE | 3177 | 14 |
| `html/0860-fenster-webformular-felder.html` | fenster WEBFORMULAR-FELDER | 3191 | 12 |
| `html/0870-fenster-webformular-visuell-bearbeiten.html` | fenster WEBFORMULAR VISUELL BEARBEITEN | 3203 | 12 |
| `html/0880-fenster-produkt.html` | fenster PRODUKT | 3215 | 48 |
| `html/0890-fenster-ausbuchen.html` | fenster AUSBUCHEN | 3263 | 13 |
| `html/0900-fenster-wareneingang.html` | fenster WARENEINGANG | 3276 | 20 |
| `html/0910-fenster-produkt-verwenden.html` | fenster PRODUKT VERWENDEN | 3296 | 16 |
| `html/0920-fenster-akten-zusammenlegen.html` | fenster AKTEN ZUSAMMENLEGEN | 3312 | 12 |
| `html/0930-fenster-datum-und-uhrzeit.html` | fenster DATUM UND UHRZEIT | 3324 | 9 |
| `html/0940-fenster-produktbuchung-bearbeiten.html` | fenster PRODUKTBUCHUNG BEARBEITEN | 3333 | 19 |
| `html/0950-fenster-e-mail.html` | fenster E-MAIL | 3352 | 14 |
| `html/0960-fenster-bild-gross.html` | fenster BILD GROSS | 3366 | 13 |
| `html/0970-fenster-zuordnen.html` | fenster ZUORDNEN | 3379 | 10 |
| `js/0980-app-grundlagen-und-navigation.js` | app-grundlagen-und-navigation | 3389 | 253 |
| `js/0990-hinweise-an-patienten.js` | Hinweise an Patienten | 3642 | 358 |
| `js/1000-globale-suche-im-kopfbereich.js` | Globale Suche im Kopfbereich | 4000 | 167 |
| `js/1010-kalender.js` | Kalender | 4167 | 301 |
| `js/1020-startseite.js` | Startseite | 4468 | 282 |
| `js/1030-patienten-termine-doku.js` | Patienten, Termine, Doku | 4750 | 84 |
| `js/1040-dateispeicher.js` | Dateispeicher  | 4834 | 60 |
| `js/1050-rechnungen.js` | Rechnungen | 4894 | 54 |
| `js/1060-leistungskategorien.js` | Leistungskategorien  | 4948 | 145 |
| `js/1070-goae.js` | GOÄ | 5093 | 832 |
| `js/1080-alle-tabellen.js` | Alle Tabellen | 5925 | 239 |
| `js/1090-pdf-erzeugung.js` | PDF-Erzeugung  | 6164 | 48 |
| `js/1100-qr-code-erzeugung.js` | QR-Code-Erzeugung  | 6212 | 280 |
| `js/1110-briefumschlag-c6.js` | Briefumschlag C6  | 6492 | 545 |
| `js/1120-doppelte-akten-zusammenlegen.js` | Doppelte Akten zusammenlegen | 7037 | 729 |
| `js/1130-dokumentation-eines-termins.js` | Dokumentation eines Termins  | 7766 | 263 |
| `js/1140-statistik.js` | Statistik | 8029 | 74 |
| `js/1150-zahlungen-und-ausgaben.js` | Zahlungen und Ausgaben | 8103 | 108 |
| `js/1160-nachrichtenvorlagen-und-textbausteine.js` | Nachrichtenvorlagen und Textbausteine | 8211 | 305 |
| `js/1170-kategorien-und-vorlagen.js` | Kategorien und Vorlagen | 8516 | 340 |
| `js/1180-unterschrift-am-tablet-in-die-original-pdf-geste.js` | Unterschrift am Tablet, in die Original-PDF gestempelt | 8856 | 240 |
| `js/1190-medien.js` | Medien | 9096 | 473 |
| `js/1200-webformulare.js` | Webformulare | 9569 | 278 |
| `js/1210-rechnungen-aus-pdf-importieren.js` | Rechnungen aus PDF importieren  | 9847 | 198 |
| `js/1220-produktlager.js` | Produktlager | 10045 | 549 |
| `js/1230-import-von-patienten-zips-aus-dem-altsystem.js` | Import von Patienten-ZIPs aus dem Altsystem  | 10594 | 242 |
| `js/1240-sicherung.js` | Sicherung  | 10836 | 219 |
| `js/1250-sicherung-als-zip.js` | Sicherung als ZIP | 11055 | 319 |
| `js/1260-geraete-abgleich.js` | Geräte-Abgleich | 11374 | 256 |
| `js/1270-eingangskorb.js` | Eingangskorb | 11630 | 140 |
| `html/1280-oberflaeche-rahmen.html` | oberflaeche-rahmen | 11770 | 1 |
| `js/1290-app-start.js` | app-start | 11771 | 0 |
| `html/1300-oberflaeche-bk-bar.html` | oberflaeche-bk-bar | 11771 | 8 |
| `js/1310-offline-speicher-mit-update-bestaetigung.js` | Offline-Speicher mit Update-Bestätigung | 11779 | 12 |
| `html/1320-dokument-ende.html` | dokument-ende | 11791 | 2 |
