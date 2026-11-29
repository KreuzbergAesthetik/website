# Aufgeteilte Kopie von index.html

**Nur zum Lesen und Nachschlagen.** Die App lädt diese Dateien nicht. Maßgeblich bleibt `index.html`.
Änderungen gehören weiterhin in `index.html`; danach die Kopie neu erzeugen:

```
node werkzeuge/code-aufteilen.mjs            # neu erzeugen
node werkzeuge/code-aufteilen.mjs --pruefen  # prüfen, ob die Kopie aktuell ist
```

Die Teile sind verlustfrei: In der Reihenfolge aus `teile.json` aneinandergehängt ergeben sie exakt `index.html`
(SHA-256 `a42b09715271fb6b…`). Die Nummern im Dateinamen geben diese Reihenfolge an.

- `css/`: Gestaltung, nach Themen (29 Teile)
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
| `css/0090-masken.css` | Masken | 585 | 61 |
| `css/0100-akten-optisch-voneinander-trennen.css` | Akten optisch voneinander trennen | 646 | 91 |
| `css/0110-patientenliste.css` | Patientenliste | 737 | 92 |
| `css/0120-zeilen-buttons-erst-bei-hover-maus-oder-nach-tip.css` | Zeilen-Buttons erst bei Hover (Maus) oder nach Tipp auf die Zeile zeigen | 829 | 36 |
| `css/0130-markierte-layoutkorrekturen.css` | Markierte Layoutkorrekturen | 865 | 33 |
| `css/0140-handy-quer.css` | Handy quer | 898 | 33 |
| `css/0150-rechnungen.css` | Rechnungen | 931 | 41 |
| `css/0160-querformat-und-desktop.css` | Querformat und Desktop | 972 | 14 |
| `css/0170-rechnungen-in-queransicht-und-am-desktop.css` | Rechnungen in Queransicht und am Desktop | 986 | 48 |
| `css/0180-reihenfolge.css` | Reihenfolge | 1034 | 29 |
| `css/0190-patientenliste-kompakt.css` | Patientenliste kompakt | 1063 | 47 |
| `css/0200-suchleiste-mit-lupe-zum-einklappen.css` | Suchleiste mit Lupe zum Einklappen | 1110 | 21 |
| `css/0210-rechnungen.css` | Rechnungen | 1131 | 33 |
| `css/0220-namensleiste.css` | Namensleiste | 1164 | 13 |
| `css/0230-hochkant.css` | Hochkant | 1177 | 30 |
| `css/0240-patientenliste-quer.css` | Patientenliste quer | 1207 | 48 |
| `css/0250-handy-hochkant-bis-699-px.css` | Handy hochkant (bis 699 px) | 1255 | 88 |
| `css/0260-ueberschrift-kalender-entfaellt.css` | Überschrift „Kalender“ entfällt | 1343 | 12 |
| `css/0270-konsequent-ueberall.css` | Konsequent überall | 1355 | 15 |
| `css/0280-werkzeug-knoepfe.css` | Werkzeug-Knöpfe | 1370 | 15 |
| `css/0290-bildvergleich.css` | Bildvergleich | 1385 | 39 |
| `css/0300-videos-in-der-akte.css` | Videos in der Akte | 1424 | 33 |
| `css/0310-pdf-editor-und-vorlagenfelder-pdfedit.css` | PDF-Editor und Vorlagenfelder (pdfedit | 1457 | 24 |
| `css/0320-bildvergleich-vergleich.css` | Bildvergleich (vergleich | 1481 | 176 |
| `css/0330-zeitleiste-der-akte.css` | Zeitleiste der Akte | 1657 | 27 |
| `html/0340-oberflaeche-rahmen.html` | oberflaeche-rahmen | 1684 | 7 |
| `js/0350-sperre-sofort-aktivieren.js` | sperre-sofort-aktivieren | 1691 | 0 |
| `html/0360-oberflaeche-body-applock.html` | oberflaeche-body-applock | 1691 | 13 |
| `js/0370-speicher-mit-verpflichtender-verschluesselung.js` | Speicher mit verpflichtender Verschlüsselung  | 1704 | 339 |
| `html/0380-oberflaeche-header-btn-kalender.html` | oberflaeche-header-btn-kalender | 2043 | 17 |
| `html/0390-handy-hochkant-hauptnavigation-unten-daumenreich.html` | Handy hochkant: Hauptnavigation unten (Daumenreichweite); Tablet und Querformat behalten die Reiter oben | 2060 | 28 |
| `html/0400-seite-start.html` | seite START | 2088 | 47 |
| `html/0410-seite-patienten.html` | seite PATIENTEN | 2135 | 28 |
| `html/0420-seite-rechnungen.html` | seite RECHNUNGEN | 2163 | 30 |
| `html/0430-seite-leistungen.html` | seite LEISTUNGEN | 2193 | 29 |
| `html/0440-seite-dokumente.html` | seite DOKUMENTE | 2222 | 19 |
| `html/0450-seite-zahlungen.html` | seite ZAHLUNGEN | 2241 | 22 |
| `html/0460-seite-praxisdaten.html` | seite PRAXISDATEN | 2263 | 47 |
| `html/0470-seite-nachrichtenvorlagen.html` | seite NACHRICHTENVORLAGEN | 2310 | 15 |
| `html/0480-seite-webformulare.html` | seite WEBFORMULARE | 2325 | 18 |
| `html/0490-seite-handy-verbindung-test.html` | seite HANDY-VERBINDUNG (Test) | 2343 | 9 |
| `html/0500-seite-sicherung.html` | seite SICHERUNG | 2352 | 19 |
| `html/0510-seite-geraete-abgleich.html` | seite GERÄTE-ABGLEICH | 2371 | 64 |
| `html/0520-seite-textbausteine.html` | seite TEXTBAUSTEINE | 2435 | 9 |
| `html/0530-seite-todos.html` | seite TODOS | 2444 | 16 |
| `html/0540-seite-statistik.html` | seite STATISTIK | 2460 | 34 |
| `html/0550-seite-lager.html` | seite LAGER | 2494 | 20 |
| `html/0560-fenster-neuer-patient.html` | fenster NEUER PATIENT | 2514 | 25 |
| `html/0570-fenster-neuer-termin.html` | fenster NEUER TERMIN | 2539 | 43 |
| `html/0580-fenster-patientenakte.html` | fenster PATIENTENAKTE | 2582 | 72 |
| `html/0590-schwebender-aktionsknopf-der-akte-eigene-ebene-v.html` | Schwebender Aktionsknopf der Akte (eigene Ebene, verschiebt das Layout nicht) | 2654 | 10 |
| `html/0600-fenster-termin-ansehen.html` | fenster TERMIN ANSEHEN | 2664 | 7 |
| `html/0610-fenster-rechnungen-importieren.html` | fenster RECHNUNGEN IMPORTIEREN | 2671 | 17 |
| `html/0620-fenster-dokumentation-zu-termin.html` | fenster DOKUMENTATION ZU TERMIN | 2688 | 10 |
| `html/0630-fenster-rezept.html` | fenster REZEPT | 2698 | 23 |
| `html/0640-fenster-rechnung-erstellen.html` | fenster RECHNUNG ERSTELLEN | 2721 | 54 |
| `html/0650-fenster-leistungskategorie.html` | fenster LEISTUNGSKATEGORIE | 2775 | 27 |
| `html/0660-fenster-leistung.html` | fenster LEISTUNG | 2802 | 31 |
| `html/0670-fenster-altsystem-import.html` | fenster ALTSYSTEM-IMPORT | 2833 | 20 |
| `html/0680-fenster-unterschrift.html` | fenster UNTERSCHRIFT | 2853 | 15 |
| `html/0690-fenster-ausgabe.html` | fenster AUSGABE | 2868 | 18 |
| `html/0700-fenster-nachrichtenvorlage.html` | fenster NACHRICHTENVORLAGE | 2886 | 37 |
| `html/0710-fenster-platzhalter.html` | fenster PLATZHALTER | 2923 | 15 |
| `html/0720-fenster-anrede.html` | fenster ANREDE | 2938 | 16 |
| `html/0730-fenster-textbaustein.html` | fenster TEXTBAUSTEIN | 2954 | 14 |
| `html/0740-fenster-vorlage.html` | fenster VORLAGE | 2968 | 52 |
| `html/0750-fenster-rechnungen-pruefen.html` | fenster RECHNUNGEN PRÜFEN | 3020 | 9 |
| `html/0760-fenster-rechnung-ansehen.html` | fenster RECHNUNG ANSEHEN | 3029 | 18 |
| `html/0770-fenster-zahlung.html` | fenster ZAHLUNG | 3047 | 15 |
| `html/0780-fenster-sicherung.html` | fenster SICHERUNG | 3062 | 15 |
| `html/0790-fenster-fortschritt.html` | fenster FORTSCHRITT | 3077 | 11 |
| `html/0800-fenster-sicherung-entschluesseln.html` | fenster SICHERUNG ENTSCHLÜSSELN | 3088 | 10 |
| `html/0810-fenster-dokumentation.html` | fenster DOKUMENTATION | 3098 | 12 |
| `html/0820-fenster-todo.html` | fenster TODO | 3110 | 19 |
| `html/0830-fenster-webformular-texte.html` | fenster WEBFORMULAR-TEXTE | 3129 | 14 |
| `html/0840-fenster-webformular-felder.html` | fenster WEBFORMULAR-FELDER | 3143 | 12 |
| `html/0850-fenster-webformular-visuell-bearbeiten.html` | fenster WEBFORMULAR VISUELL BEARBEITEN | 3155 | 12 |
| `html/0860-fenster-produkt.html` | fenster PRODUKT | 3167 | 48 |
| `html/0870-fenster-ausbuchen.html` | fenster AUSBUCHEN | 3215 | 13 |
| `html/0880-fenster-wareneingang.html` | fenster WARENEINGANG | 3228 | 20 |
| `html/0890-fenster-produkt-verwenden.html` | fenster PRODUKT VERWENDEN | 3248 | 16 |
| `html/0900-fenster-akten-zusammenlegen.html` | fenster AKTEN ZUSAMMENLEGEN | 3264 | 12 |
| `html/0910-fenster-datum-und-uhrzeit.html` | fenster DATUM UND UHRZEIT | 3276 | 9 |
| `html/0920-fenster-produktbuchung-bearbeiten.html` | fenster PRODUKTBUCHUNG BEARBEITEN | 3285 | 19 |
| `html/0930-fenster-e-mail.html` | fenster E-MAIL | 3304 | 14 |
| `html/0940-fenster-bild-gross.html` | fenster BILD GROSS | 3318 | 13 |
| `html/0950-fenster-zuordnen.html` | fenster ZUORDNEN | 3331 | 10 |
| `js/0960-app-grundlagen-und-navigation.js` | app-grundlagen-und-navigation | 3341 | 239 |
| `js/0970-hinweise-an-patienten.js` | Hinweise an Patienten | 3580 | 358 |
| `js/0980-globale-suche-im-kopfbereich.js` | Globale Suche im Kopfbereich | 3938 | 167 |
| `js/0990-kalender.js` | Kalender | 4105 | 301 |
| `js/1000-startseite.js` | Startseite | 4406 | 281 |
| `js/1010-patienten-termine-doku.js` | Patienten, Termine, Doku | 4687 | 84 |
| `js/1020-dateispeicher.js` | Dateispeicher  | 4771 | 60 |
| `js/1030-rechnungen.js` | Rechnungen | 4831 | 54 |
| `js/1040-leistungskategorien.js` | Leistungskategorien  | 4885 | 145 |
| `js/1050-goae.js` | GOÄ | 5030 | 832 |
| `js/1060-alle-tabellen.js` | Alle Tabellen | 5862 | 239 |
| `js/1070-pdf-erzeugung.js` | PDF-Erzeugung  | 6101 | 48 |
| `js/1080-qr-code-erzeugung.js` | QR-Code-Erzeugung  | 6149 | 280 |
| `js/1090-briefumschlag-c6.js` | Briefumschlag C6  | 6429 | 544 |
| `js/1100-doppelte-akten-zusammenlegen.js` | Doppelte Akten zusammenlegen | 6973 | 706 |
| `js/1110-dokumentation-eines-termins.js` | Dokumentation eines Termins  | 7679 | 263 |
| `js/1120-statistik.js` | Statistik | 7942 | 74 |
| `js/1130-zahlungen-und-ausgaben.js` | Zahlungen und Ausgaben | 8016 | 108 |
| `js/1140-nachrichtenvorlagen-und-textbausteine.js` | Nachrichtenvorlagen und Textbausteine | 8124 | 305 |
| `js/1150-kategorien-und-vorlagen.js` | Kategorien und Vorlagen | 8429 | 340 |
| `js/1160-unterschrift-am-tablet-in-die-original-pdf-geste.js` | Unterschrift am Tablet, in die Original-PDF gestempelt | 8769 | 240 |
| `js/1170-medien.js` | Medien | 9009 | 472 |
| `js/1180-webformulare.js` | Webformulare | 9481 | 278 |
| `js/1190-rechnungen-aus-pdf-importieren.js` | Rechnungen aus PDF importieren  | 9759 | 198 |
| `js/1200-produktlager.js` | Produktlager | 9957 | 549 |
| `js/1210-import-von-patienten-zips-aus-dem-altsystem.js` | Import von Patienten-ZIPs aus dem Altsystem  | 10506 | 242 |
| `js/1220-sicherung.js` | Sicherung  | 10748 | 219 |
| `js/1230-sicherung-als-zip.js` | Sicherung als ZIP | 10967 | 319 |
| `js/1240-geraete-abgleich.js` | Geräte-Abgleich | 11286 | 254 |
| `js/1250-eingangskorb.js` | Eingangskorb | 11540 | 97 |
| `html/1260-oberflaeche-rahmen.html` | oberflaeche-rahmen | 11637 | 1 |
| `js/1270-app-start.js` | app-start | 11638 | 0 |
| `html/1280-oberflaeche-bk-bar.html` | oberflaeche-bk-bar | 11638 | 8 |
| `js/1290-offline-speicher-mit-update-bestaetigung.js` | Offline-Speicher mit Update-Bestätigung | 11646 | 12 |
| `html/1300-dokument-ende.html` | dokument-ende | 11658 | 2 |
