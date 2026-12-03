# Aufgeteilte Kopie von index.html

**Nur zum Lesen und Nachschlagen.** Die App lädt diese Dateien nicht. Maßgeblich bleibt `index.html`.
Änderungen gehören weiterhin in `index.html`; danach die Kopie neu erzeugen:

```
node werkzeuge/code-aufteilen.mjs            # neu erzeugen
node werkzeuge/code-aufteilen.mjs --pruefen  # prüfen, ob die Kopie aktuell ist
```

Die Teile sind verlustfrei: In der Reihenfolge aus `teile.json` aneinandergehängt ergeben sie exakt `index.html`
(SHA-256 `9dca399d202368f6…`). Die Nummern im Dateinamen geben diese Reihenfolge an.

- `css/`: Gestaltung, nach Themen (32 Teile)
- `js/`: Programmlogik, nach Funktionsbereichen (36 Teile)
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
| `css/0350-kopfzeile-im-querformat-wie-die-fusszeile.css` | Kopfzeile im Querformat wie die Fußzeile | 1698 | 26 |
| `css/0360-handy-hochkant.css` | Handy hochkant | 1724 | 19 |
| `html/0370-oberflaeche-rahmen.html` | oberflaeche-rahmen | 1743 | 7 |
| `js/0380-sperre-sofort-aktivieren.js` | sperre-sofort-aktivieren | 1750 | 0 |
| `html/0390-oberflaeche-body-applock.html` | oberflaeche-body-applock | 1750 | 13 |
| `js/0400-speicher-mit-verpflichtender-verschluesselung.js` | Speicher mit verpflichtender Verschlüsselung  | 1763 | 339 |
| `html/0410-oberflaeche-header-btn-kalender.html` | oberflaeche-header-btn-kalender | 2102 | 17 |
| `html/0420-handy-hochkant-hauptnavigation-unten-daumenreich.html` | Handy hochkant: Hauptnavigation unten (Daumenreichweite); Tablet und Querformat behalten die Reiter oben | 2119 | 28 |
| `html/0430-seite-start.html` | seite START | 2147 | 47 |
| `html/0440-seite-patienten.html` | seite PATIENTEN | 2194 | 28 |
| `html/0450-seite-rechnungen.html` | seite RECHNUNGEN | 2222 | 30 |
| `html/0460-seite-leistungen.html` | seite LEISTUNGEN | 2252 | 29 |
| `html/0470-seite-dokumente.html` | seite DOKUMENTE | 2281 | 19 |
| `html/0480-seite-zahlungen.html` | seite ZAHLUNGEN | 2300 | 22 |
| `html/0490-seite-praxisdaten.html` | seite PRAXISDATEN | 2322 | 47 |
| `html/0500-seite-nachrichtenvorlagen.html` | seite NACHRICHTENVORLAGEN | 2369 | 15 |
| `html/0510-seite-webformulare.html` | seite WEBFORMULARE | 2384 | 18 |
| `html/0520-seite-handy-verbindung-test.html` | seite HANDY-VERBINDUNG (Test) | 2402 | 9 |
| `html/0530-seite-sicherung.html` | seite SICHERUNG | 2411 | 19 |
| `html/0540-seite-geraete-abgleich.html` | seite GERÄTE-ABGLEICH | 2430 | 64 |
| `html/0550-seite-textbausteine.html` | seite TEXTBAUSTEINE | 2494 | 9 |
| `html/0560-seite-todos.html` | seite TODOS | 2503 | 16 |
| `html/0570-seite-statistik.html` | seite STATISTIK | 2519 | 34 |
| `html/0580-seite-lager.html` | seite LAGER | 2553 | 20 |
| `html/0590-fenster-neuer-patient.html` | fenster NEUER PATIENT | 2573 | 25 |
| `html/0600-fenster-neuer-termin.html` | fenster NEUER TERMIN | 2598 | 43 |
| `html/0610-fenster-patientenakte.html` | fenster PATIENTENAKTE | 2641 | 73 |
| `html/0620-schwebender-aktionsknopf-der-akte-eigene-ebene-v.html` | Schwebender Aktionsknopf der Akte (eigene Ebene, verschiebt das Layout nicht) | 2714 | 10 |
| `html/0630-fenster-termin-ansehen.html` | fenster TERMIN ANSEHEN | 2724 | 7 |
| `html/0640-fenster-rechnungen-importieren.html` | fenster RECHNUNGEN IMPORTIEREN | 2731 | 17 |
| `html/0650-fenster-dokumentation-zu-termin.html` | fenster DOKUMENTATION ZU TERMIN | 2748 | 10 |
| `html/0660-fenster-rezept.html` | fenster REZEPT | 2758 | 23 |
| `html/0670-fenster-rechnung-erstellen.html` | fenster RECHNUNG ERSTELLEN | 2781 | 54 |
| `html/0680-fenster-leistungskategorie.html` | fenster LEISTUNGSKATEGORIE | 2835 | 27 |
| `html/0690-fenster-leistung.html` | fenster LEISTUNG | 2862 | 31 |
| `html/0700-fenster-altsystem-import.html` | fenster ALTSYSTEM-IMPORT | 2893 | 20 |
| `html/0710-fenster-unterschrift.html` | fenster UNTERSCHRIFT | 2913 | 15 |
| `html/0720-fenster-ausgabe.html` | fenster AUSGABE | 2928 | 18 |
| `html/0730-fenster-nachrichtenvorlage.html` | fenster NACHRICHTENVORLAGE | 2946 | 37 |
| `html/0740-fenster-platzhalter.html` | fenster PLATZHALTER | 2983 | 15 |
| `html/0750-fenster-anrede.html` | fenster ANREDE | 2998 | 16 |
| `html/0760-fenster-textbaustein.html` | fenster TEXTBAUSTEIN | 3014 | 15 |
| `html/0770-fenster-vorlage.html` | fenster VORLAGE | 3029 | 52 |
| `html/0780-fenster-rechnungen-pruefen.html` | fenster RECHNUNGEN PRÜFEN | 3081 | 9 |
| `html/0790-fenster-rechnung-ansehen.html` | fenster RECHNUNG ANSEHEN | 3090 | 18 |
| `html/0800-fenster-zahlung.html` | fenster ZAHLUNG | 3108 | 15 |
| `html/0810-fenster-sicherung.html` | fenster SICHERUNG | 3123 | 15 |
| `html/0820-fenster-fortschritt.html` | fenster FORTSCHRITT | 3138 | 11 |
| `html/0830-fenster-sicherung-entschluesseln.html` | fenster SICHERUNG ENTSCHLÜSSELN | 3149 | 10 |
| `html/0840-fenster-dokumentation.html` | fenster DOKUMENTATION | 3159 | 12 |
| `html/0850-fenster-todo.html` | fenster TODO | 3171 | 19 |
| `html/0860-fenster-webformular-texte.html` | fenster WEBFORMULAR-TEXTE | 3190 | 14 |
| `html/0870-fenster-webformular-felder.html` | fenster WEBFORMULAR-FELDER | 3204 | 12 |
| `html/0880-fenster-webformular-visuell-bearbeiten.html` | fenster WEBFORMULAR VISUELL BEARBEITEN | 3216 | 12 |
| `html/0890-fenster-produkt.html` | fenster PRODUKT | 3228 | 48 |
| `html/0900-fenster-ausbuchen.html` | fenster AUSBUCHEN | 3276 | 13 |
| `html/0910-fenster-wareneingang.html` | fenster WARENEINGANG | 3289 | 20 |
| `html/0920-fenster-produkt-verwenden.html` | fenster PRODUKT VERWENDEN | 3309 | 16 |
| `html/0930-fenster-akten-zusammenlegen.html` | fenster AKTEN ZUSAMMENLEGEN | 3325 | 12 |
| `html/0940-fenster-datum-und-uhrzeit.html` | fenster DATUM UND UHRZEIT | 3337 | 9 |
| `html/0950-fenster-produktbuchung-bearbeiten.html` | fenster PRODUKTBUCHUNG BEARBEITEN | 3346 | 19 |
| `html/0960-fenster-e-mail.html` | fenster E-MAIL | 3365 | 14 |
| `html/0970-fenster-bild-gross.html` | fenster BILD GROSS | 3379 | 13 |
| `html/0980-fenster-zuordnen.html` | fenster ZUORDNEN | 3392 | 10 |
| `js/0990-app-grundlagen-und-navigation.js` | app-grundlagen-und-navigation | 3402 | 254 |
| `js/1000-hinweise-an-patienten.js` | Hinweise an Patienten | 3656 | 358 |
| `js/1010-globale-suche-im-kopfbereich.js` | Globale Suche im Kopfbereich | 4014 | 167 |
| `js/1020-kalender.js` | Kalender | 4181 | 301 |
| `js/1030-startseite.js` | Startseite | 4482 | 282 |
| `js/1040-patienten-termine-doku.js` | Patienten, Termine, Doku | 4764 | 84 |
| `js/1050-dateispeicher.js` | Dateispeicher  | 4848 | 60 |
| `js/1060-rechnungen.js` | Rechnungen | 4908 | 54 |
| `js/1070-leistungskategorien.js` | Leistungskategorien  | 4962 | 145 |
| `js/1080-goae.js` | GOÄ | 5107 | 832 |
| `js/1090-alle-tabellen.js` | Alle Tabellen | 5939 | 160 |
| `js/1100-aufraeum-version.js` | AUFRÄUM-VERSION  | 6099 | 120 |
| `js/1110-pdf-erzeugung.js` | PDF-Erzeugung  | 6219 | 48 |
| `js/1120-qr-code-erzeugung.js` | QR-Code-Erzeugung  | 6267 | 280 |
| `js/1130-briefumschlag-c6.js` | Briefumschlag C6  | 6547 | 545 |
| `js/1140-doppelte-akten-zusammenlegen.js` | Doppelte Akten zusammenlegen | 7092 | 737 |
| `js/1150-dokumentation-eines-termins.js` | Dokumentation eines Termins  | 7829 | 269 |
| `js/1160-statistik.js` | Statistik | 8098 | 74 |
| `js/1170-zahlungen-und-ausgaben.js` | Zahlungen und Ausgaben | 8172 | 108 |
| `js/1180-nachrichtenvorlagen-und-textbausteine.js` | Nachrichtenvorlagen und Textbausteine | 8280 | 359 |
| `js/1190-kategorien-und-vorlagen.js` | Kategorien und Vorlagen | 8639 | 340 |
| `js/1200-unterschrift-am-tablet-in-die-original-pdf-geste.js` | Unterschrift am Tablet, in die Original-PDF gestempelt | 8979 | 240 |
| `js/1210-medien.js` | Medien | 9219 | 474 |
| `js/1220-webformulare.js` | Webformulare | 9693 | 278 |
| `js/1230-rechnungen-aus-pdf-importieren.js` | Rechnungen aus PDF importieren  | 9971 | 198 |
| `js/1240-produktlager.js` | Produktlager | 10169 | 549 |
| `js/1250-import-von-patienten-zips-aus-dem-altsystem.js` | Import von Patienten-ZIPs aus dem Altsystem  | 10718 | 242 |
| `js/1260-sicherung.js` | Sicherung  | 10960 | 219 |
| `js/1270-sicherung-als-zip.js` | Sicherung als ZIP | 11179 | 319 |
| `js/1280-geraete-abgleich.js` | Geräte-Abgleich | 11498 | 256 |
| `js/1290-eingangskorb.js` | Eingangskorb | 11754 | 140 |
| `html/1300-oberflaeche-rahmen.html` | oberflaeche-rahmen | 11894 | 1 |
| `js/1310-app-start.js` | app-start | 11895 | 0 |
| `html/1320-oberflaeche-bk-bar.html` | oberflaeche-bk-bar | 11895 | 8 |
| `js/1330-offline-speicher-mit-update-bestaetigung.js` | Offline-Speicher mit Update-Bestätigung | 11903 | 12 |
| `html/1340-dokument-ende.html` | dokument-ende | 11915 | 2 |
