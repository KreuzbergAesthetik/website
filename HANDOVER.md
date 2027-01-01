# Übergabe an Claude

Stand: 16.11.2026 (Abschnitt 0 ist aktuell, die Abschnitte 1 bis 9 stammen teils vom 01.11.2026)
Repository: `KreuzbergAesthetik/website`
Produktiver Branch: `main`

## 0. Stand 16.11.2026 (aktuellste Übergabe, hat Vorrang vor den älteren Abschnitten)

**Wer, wie arbeiten:** Praxisinhaber Manuel Fella. Auf Deutsch, per Du, **sehr kurz antworten** („Frage nicht so viel und mach einfach“, „kürzere Antworten“). Bei Design-Wünschen **Screenshots mit erfundenen Daten** schicken (SendUserFile), erst als Vorschau, dann auf „Veröffentliche“ als Pull Request durch die CI bringen und mergen. Er schickt oft Handy-Screenshots mit roter Handzeichnung: Die Zeichnung ist eine Markierung („hier“), nie ein gewünschter roter Rahmen. Rechts-/Abrechnungsfragen direkt mit Quellen beantworten (siehe `CLAUDE.md`). Keine echten Patientendaten, nie. Kein Passwort in den Chat, nur ins Server-Snippet. **Modellwahl:** Der Praxisinhaber arbeitet normalerweise mit Sonnet bei mittlerem Aufwand und möchte, dass Claude **vorher darauf hinweist**, wenn eine Aufgabe nach seiner Einschätzung ein stärkeres Modell oder mehr Aufwand verdient (Verschlüsselung, Geräte-Abgleich, Datenformate und Migrationen, größere Umbauten in `index.html`, schwer auffindbare Fehler), mit kurzer Begründung. Die Entscheidung trifft er.

**Veröffentlichungsrhythmus (17.11.2026):** höchstens einmal am Tag oder wenn Claude vorschlägt, dass es sich lohnt; sonst nur auf ausdrückliche Aufforderung. Keine Git-Fachbegriffe in Antworten (siehe `CLAUDE.md`).

**Git-Stand:**
- `main` = Merge von PR #297 (`e3e47d9`), App-Version `2026-11-16-a` (`V` in `sw.js` = `KA_V` in `index.html`). Es gibt keine offenen Pull Requests von dieser Sitzung. **PR #265 (Wiedervorstellung) ist erledigt** (über #283 und #284 in `main`), nicht mehr mergen.
- Es gibt zwei Claude-Sitzungen mit eigenen Branches: `ccr-39a25d4d-a2wha6` (andere Sitzung) und `claude/vibrant-faraday-ff1gfb` (diese). Die andere hat einmal meinen PR in ihren Branch gemergt und ihren PR vor meinem Push gemergt. **Vor jedem Push `git fetch`, offene Pull Requests und Branch-Stand prüfen.** Nach jedem Merge den eigenen Branch neu von `origin/main` aufsetzen (`git checkout -B <branch> origin/main`, danach `git push -f`; erlaubt, weil der Branch nur schon gemergte Commits enthält). Nie auf einen fremden Branch pushen, ohne zu fragen.
- **Vorsicht mit `git add -A`:** Ein Screenshot (`fz.png`) kam so versehentlich in `main` (PR #286 hat ihn entfernt). Vor dem Commit `git status` ansehen, Screenshots nur im Scratchpad ablegen.

**Arbeitsablauf, der sich bewährt hat:**
1. Änderung in `index.html` (und ggf. `sw.js`/Tests). **`V` in `sw.js` und `KA_V` in `index.html` identisch erhöhen** (Schema `JJJJ-MM-TT-x`). Reine Doku (Markdown/TXT) braucht keinen Versionssprung.
2. **Tests nur auf Zuruf:** Der Praxisinhaber will nicht bei jeder Änderung testen lassen (dauert lange, kostet Ressourcen). Zwischendurch nur Screenshots ansehen. Erst wenn er „Veröffentliche“ oder „bereit für eine Version“ sagt: einmal alles (`npm run code:aufteilen`, `npm run test:static`, `npm run test:browser`), nötige Tests anpassen, dann PR und merge. Playwright ist global installiert: `mkdir -p node_modules && ln -sfn "$(npm root -g)/playwright" node_modules/playwright` (ist in `.gitignore`), lokal `python3 -m http.server 4173 --bind 127.0.0.1` im Repo starten, danach beenden (`pkill -f "http.server 4173"`).
3. Screenshots mit Playwright (Handy 390x844 mit `isMobile`, Querformat 915x412 oder 1000x412, Desktop 1280x700, `deviceScaleFactor` 2) mit erfundenen Daten erzeugen und schicken. Hinweis-Einblendung („13 Vorlagen wurden angelegt …“) vorher entfernen. Nach Änderungen an `patients`/`events` im Test `FLC = null` setzen (Hinweis-Zwischenspeicher).
4. Commit mit den Co-Authored-By-Zeilen aus dem System-Hinweis, push, PR (Beschreibung wie die letzten PRs), `subscribe_pr_activity`, bei grüner CI (`get_check_runs`, etwa 2 Minuten) `merge_pull_request`. Benachrichtigungen mit `ReadNotifications` lesen; ein `check_suite.completed` kann zu einem älteren Commit gehören, dann `get_check_runs` und Kopf-SHA prüfen.
5. Änderungen bündeln (GitHub-Konto war am 08.11.2026 vorübergehend gesperrt, siehe 6a).

**Tests (alle mit erfundenen Daten):** `npm run test:browser` führt 22 Skripte aus: browser-smoke, layout-smoke, formular-zuordnung, xss-formulare, eingang-verschluesselt, csp, rechnung-sperre, goae, rechtslinks, umschlag, weiterleitung, akte-querformat, verlauf-strich, untere-leiste, suche, rechnungen-liste, patienten-liste, **einrichtungspasswort**, **akte-rand**, **patienten-quer**. Neue Funktionen bekommen einen Test mit Gegenprobe. **Namensleiste der Akte (Version `2026-11-17-a`, Entwurf des Praxisinhabers):** Rahmen immer dunkles Patientenblau `#1e3a8a`, nur der Zurück-Pfeil trägt die Farbe der Anrede (seit Version `2026-11-19-b`: Frau Rosa `#e879a9`, Herr Blau `#5b87d6`, Divers Grün `#7cc38a`; Alter und Nummer `#718096`), Name einzeilig wenn er passt, sonst zweizeilig (Nachname oben, Vorname darunter, nie dreizeilig, JS `akteNameFit`), rechts Stift, Alter und Nummer untereinander, ♀/♂-Symbol entfällt (Anrede als Tooltip), Test `tests/akte-namensleiste.mjs` (Nr. 22). Seit Version `2026-11-16-b` deckt `tests/zeitleiste-termin-zahlungen.mjs` (Nr. 21) Zeitleiste, Termin-Ansicht (Bestätigung, Absage) und Zahlungen ab.

**Was seit dem 11.11.2026 dazukam (PR #283 bis #294):**
- **Einrichtungspasswort (PR #287, wichtig):** Die Einrichtungsmaske der App verlangt zusätzlich ein Einrichtungspasswort. Es steht nur im Server-Snippet bei `EINRICHTUNG` (WPCode) und wird über die neue Route `/ka/v1/zugang` geprüft (Antwort nur ja/nein, ab 10 Fehlversuchen je Stunde gesperrt). Ohne Verbindung oder mit altem Snippet wird nicht eingerichtet. Lokal (`localhost`, `127.0.0.1`) entfällt die Prüfung, `?zugang=1` erzwingt sie (Test). Der Praxisinhaber hat laut eigener Aussage das neue Snippet mit Passwort in WPCode eingetragen, auf dem echten Server ungetestet. Beim Ändern von `formular-empfang-wordpress.txt` immer das ganze Snippet ersetzen lassen (altes `ka_cfg` würde sonst gewinnen). Details in `LIESMICH.txt`.
- **Kopfzeile:** Querformat/Desktop: Suche und schwarzes Plus rechts, beide ohne Schatten; „Praxis“ nur als Pfeil; schmalere Reiter und Suche, damit „Rechnungen“ sichtbar bleibt; aktiver Reiter hat schwarze Schrift und Unterstreichung in der Bereichsfarbe, nur so breit wie die Schrift. Hochkant: Plus-Knopf schwarz **rechts** neben der Suchleiste (nicht mehr links).
- **Überschriften der Seiten:** schwarz, davor ein kleiner Strich in der Bereichsfarbe (wie in den Fenstern); der farbige Streifen links an den Seitenkarten ist entfernt. Rechnungen hat jetzt eine Überschrift, Umschalter, Suche und Knöpfe stehen breit in einer Zeile.
- **Zahlungen:** offene und überfällige Rechnungen oben wie in Rechnungen (gemeinsame Funktion `invRowBuild(tb, i, zl)`, Tabelle `#zl-open-t`, CSS-Regeln für `#inv-table` sind dafür zeilenweise kopiert), Euro-Symbol statt Text-Knopf „Zahlung“.
- **Akte:** Hochkant liegen die Akte-Aktionen als schmale farbige Streifen am rechten Rand (Antippen, Herausziehen oder Pfeil `.a-fab-tog` klappen aus, JS `aFabOut`). Linke Karte mit grauem Rahmen, Zurück-Pfeil größer, Alter als Zahl neben dem Namen. **Zeitleiste** (PR #290/#291): eine Karte für alles, Datum (erster Eintrag des Tages) und Uhrzeit rechtsbündig links vom durchgehenden Farbstrich, Tageslinie dünn dunkelgrau über die ganze Zeile und über den Strich, Ereignisse mit dünner hellgrauer Linie nur rechts vom Strich, kleiner Abstand zwischen umrandeten Karten.
- **Termin-Ansicht:** Knopf „Bestätigung“ (Vorlage „Terminbestätigung (E-Mail)“ mit Datum/Uhrzeit **dieses** Termins über `phEvent` in `fillPlatzhalter`), Kopieren und Bearbeiten oben neben Schließen, alle Knöpfe einfarbig (nur Löschen rot). Die Absagebestätigung (`tvCancel`) nutzt ebenfalls `phEvent` (Version `2026-11-16-b`).
- **Popups und Menüs:** Suchergebnis-Popup scrollbar und über den Akte-Knöpfen; Praxis-Menü auch am Desktop und im Querformat in Spalten, scrollbar.
- **Patientenliste (Stand 15.11.2026, Version `2026-11-15-a`):** Strich zwischen ID und Name überall **durchgehend blau**. Die Hinweise (Allergie, To-Do, Rechnung offen, Anamnese, Erinnerung, nächster Termin, nicht versendet) sind kleine farbige Punkte senkrecht **zwischen Strich und Name** (hochkant und quer); **Allergie** ist ein etwas größerer dunkelroter Punkt mit Tooltip „Allergie: …“, die Legende schwebt im Querformat unten links (ⓘ-Knopf dort ausgeblendet). Vorname schwarz. Querformat (ab 700 px): Spalten ID, Name, Geburtsdatum (sortierbar), Informationen (Telefon und E-Mail mit Symbol untereinander) und Aktionen; ganze linke Zone (Name, Geburtsdatum, Punkte) öffnet die Akte; beim Überfahren der rechten Zone blenden die Schnellaktionen ein; das Erstelldatum-Symbol steht klein, ohne Fläche, rechts in der Tabellenkopfzeile. **Import** (und Abrufen) stehen oben in der Kopfzeile der Karte. Hochkant: Geburtsdatum unter dem Namen.

- **Neues App-Logo „Praxis Flow“ (PR #297, 16.11.2026):** Nur für die App des Praxisinhabers: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (mit Schutzrand), `apple-touch-icon.png`, eingebettetes Kopf-Logo (`img.hd-logo`) und Favicon (Data-URIs in `index.html`), Sperrmaske. **Das alte runde Praxis-Logo (Kreuzberg Ästhetik) bleibt** auf den Patientenseiten, im PDF-Kopf der Formulare (`forms.js`), auf Rechnungen (`#inv-logo`) und Briefumschlag (`logo-umschlag.png`). Das alte Symbol liegt dafür als `logo-praxis.png` im Hauptordner und steht in der Offline-Liste von `sw.js`. Beim Austauschen von Symbolen die Quelldatei (PNG mit transparenten Ecken, 5000 px) mit Pillow zuschneiden (Logo füllt 94 % bei den normalen Symbolen, 64 % bei `maskable`). Auf dem Handy wechselt das Startbildschirm-Symbol oft erst nach Neu-Hinzufügen der App.

**Neue Navigation am Handy hochkant (Version `2026-11-18-b`, 18.11.2026):** Nur bei `(max-width:699px) and (orientation:portrait)` (JS `KA_PH`): Reiter oben ausgeblendet, unten Leiste `#bnav` (Kalender, Patienten, To-Dos mit Zähler `#bnav-todo-badge`, Rechnungen, „Mehr“ öffnet das Praxis-Menü nach oben), aktiver Reiter per `bnavSync()` in der Bereichsfarbe. Oben in der Kopfzeile: Logo, Suche (immer offen, `gsCollapse` klappt hier nicht ein) und Plus-Knopf (Pop-up nach unten). Tablet hochkant behält die schwebende Suche unten, Querformat/Desktop unverändert. **Akte-Streifen:** `AM_DOCK` enthält jetzt alle Aktionen (auch Termin und Rechnung); als Streifen (hochkant) zeigt `aFabFit()` so viele, wie die Höhe hergibt, der Rest unter „…“. Breit bleiben es die fünf Grundaktionen. **Allergie** in der Patientenliste: roter Kreis mit weißem Ausrufezeichen. Wunsch (3) aus der Liste unten ist damit erledigt.

**Hinweis-Punkte (Version `2026-11-19-b`):** In der Patientenliste höchstens drei Punkte untereinander, Allergie oben, die anderen mittig darunter; ab vier wird der dritte zum grauen Plus (`.d-more`) mit Pop-up `#pt-hintpop` (alle Hinweise). Spalte „Informationen“ im Querformat linksbündig. Test `tests/punkte-limit.mjs` (Nr. 24). **Kalenderfarbe** Türkis (`--c-kal`), Termine ohne eigene Farbe Schiefergrau (`.ev`, `.mp`). **Startseite:** Strich vor der Überschrift in der Bereichsfarbe statt Seitenstreifen. **Tageskalender** am Handy hochkant passt auf eine Seite (`H` dynamisch in `renderCal`). **Legende** schwebend (`#lg-float`).

**Design-Konventionen (Stand jetzt):**
- Listen (Rechnungen, Patienten, Zahlungen, Leistungen, Lager, Statistik): weiße Seitenkarte, darunter die Zeilen in einer **grauen abgerundeten Karte** (`#f1f4f8`, Rand `#d5dde7`, Radius 16), feine eingerückte Trennlinien, **durchgehender Farbstrich** (3 px) zwischen den ersten Spalten, keine Lücken. Kartenrahmen als eigene Ebene (`listFrames()`, `invPairFrames()`). Die Akte ist die Vorlage für alles.
- Rechnungen: Handy zweizeilig, ab 700 px einzeilig mit Spalten Datum, Versendet, Status. Storno und Original mit grauem Strich, gemeinsamem Rahmen und Kettensymbol. Offen mit Warndreieck, storniert mit rotem X. Briefsymbol schaltet den Versandfilter.
- Farben bewusst leuchtend (Rot `#ef4444`, Blau `#3b82f6`, Türkis `#06b6d4`, Orange `#f97316`, Grün `#22c55e`, Gelb `#eab308`). Buttons möglichst einfarbig/neutral; Grün nur für Speichern/Senden, Löschen als kleines rotes Umriss-Symbol (`CLAUDE.md`).
- Untere schwebende Leiste (Hochkant): Suchleiste mit schwarzem Plus rechts (Pop-up Termin/Patient/Rechnung), Lupe klappt sie ein (`gsCollapse`, `ka_gs_zu`). Suche (`gsRun`): Patienten, Rechnungen, Termine, To-Dos, Lager, Anlagen, Leistungen.

**Noch offen / Entscheidungen beim Praxisinhaber:**
- **Serverpasswort vor die App (nach dem IONOS-Umzug):** Die Sperrmaske allein verhindert nicht, dass ein Fremder auf der öffentlichen Adresse eine eigene App einrichtet (seine Daten bleiben leer, Deine sieht er nicht). Das Einrichtungspasswort (oben) sperrt das jetzt. Zusätzlich ginge ein Apache-Verzeichnisschutz (`.htaccess` mit Basic-Auth, `.htpasswd` außerhalb des Webordners, Passwort nie ins Repository) auf der Subdomain. **Frei bleiben müssen** die Patientenseiten: `anmeldung.html`, `anamnese.html`, `erinnerung.html`, `aufklaerung.html`, `info.html`, `postfachtest.html` und ihre Bausteine `forms.js`, `ftexte.js`, `docs.js`, `pdf-lib.min.js`, `forms.css`, `icon-192.png`, `manifest.webmanifest` (Manifest wird ohne Anmeldedaten abgerufen). Der Praxisinhaber hat gesagt, ihm reicht ein Passwort in der Maske; der Serverschutz ist ein späterer Zusatz, bisher nicht gebaut. Auf GitHub Pages nicht möglich.
- **App auf eigenen Webspace:** Entwurf `WEBSPACE-UMZUG.md`, Anleitung `WEBSPACE-ANLEITUNG.md`, Paket `npm run webspace:paket` (enthält alle `.png` im Hauptordner, daher keine Screenshots dort ablegen), Weiterleitungen `npm run webspace:weiterleitungen -- https://app.kreuzberg-aesthetik.de`. Stand: Subdomain `app.kreuzberg-aesthetik.de` bei IONOS angelegt, aber der Vertrag „WordPress Hosting Grow“ erlaubt vermutlich keinen eigenen Ordner dafür („Webspace verbinden“ nicht verfügbar). Plan: kleinen zusätzlichen IONOS-Webhosting-Tarif buchen und die Subdomain per A-Record darauf zeigen lassen. **Nicht** die Domain umziehen und nicht „Ersetzen/Zurücksetzen“ klicken (würde die Praxis-Website trennen). Danach `ERLAUBT` im Server-Snippet um die Subdomain ergänzen und neu in WPCode einfügen, Sicherung pro Gerät laden (neue Adresse = neuer Browser-Speicher, Passkey und Abgleich neu), erst dann Weiterleitungen auf GitHub Pages.
- **Unsicher gedeutete Wünsche (bei Gelegenheit nachfragen):** (1) Die Pfeile am Reiter „Patienten“ wurden als „Unterstreichung schmaler“ gelesen. (2) „Rechnungen immer ausgeklappt als Standard“ als „Reiter immer sichtbar“ gelesen. (3) Hochkant liegen bei eingeklappter Suche zwei Knöpfe (Plus, Lupe) unten rechts und können die Drei-Punkte der Liste überdecken, Wunsch war wohl Randstreifen wie in der Akte, nicht umgesetzt. (5) To-Do (`#ef4444`) und Allergie (`#b91c1c`) sind zwei ähnliche Rottöne in der Patientenliste; bei Verwechslung das To-Do-Rot ändern. (4) Die Tageslinie (1,5 px) wird auf manchen Bildschirmen unterschiedlich dick dargestellt; Alternative: 1 px in dunklerer Farbe.
- **GitHub-Absicherung (Praxisinhaber selbst):** Wiederherstellungscodes ablegen, zweiter Passkey, Apps von OpenAI/Codex widerrufen. Pro Repository nur ein KI-Assistent. Details in `CLAUDE.md`.
- **Honorarvereinbarung-Generator:** erst bauen, wenn die Anwältin die Struktur festgelegt hat.
- Backups liegen beim Praxisinhaber (Git-Bundle `git bundle create praxis-app.bundle --all`, `npm run webspace:paket`); nach größeren Merges neu erzeugen.

## 1. Source of Truth

Der aktuelle produktive Stand ist `main`. Zum Zeitpunkt dieser Übergabe zeigt `main` auf Commit `ab2f88b54acfbe63a5105abd38f275d3670959cd`.

Die App-Version in `sw.js` ist zu diesem Zeitpunkt `2026-11-01-z`.

Wichtig: `LIESMICH.txt` enthält viel wertvolle Fach- und Architekturhistorie, nennt aber im Abschnitt „Stand und offene Wünsche“ noch einen älteren Stand vom 29.10.2026 und einen früheren Claude-Branch. Diese Angaben nicht als aktuellen Git-Stand behandeln.

## 2. Was zuletzt geändert wurde

Die jüngsten Änderungen auf `main` betreffen insbesondere:
- Rechnungsübersicht, Eingabedialog und Praxismenü
- gemeinsame Darstellung von Rechnungen und Kostenvoranschlägen
- Ordnung von Testbereich und Formularen
- schnelleren bzw. deterministischeren Passkey-Start
- Synchronisierung des Sicherheitsbereichs mit dem Praxis-Menü

Vor einer Änderung an diesen Bereichen die jüngsten Commits und den aktuellen Code ansehen, statt ältere Beschreibungen zu reproduzieren.

## 3. Technischer Zustand

Die App ist eine installierbare PWA auf Basis von HTML, CSS und JavaScript ohne klassisches Frontend-Framework. `index.html` ist sehr groß und enthält einen erheblichen Teil der Oberfläche und Logik. Ergänzende Module übernehmen Dokumente, Dialoge, Sync, Kalender und Webformulare.

Die App besitzt automatisierte Regressionstests:
- `npm run test:static`
- `npm run test:browser`

CI läuft über `.github/workflows/app-ci.yml` bei Pushes und Pull Requests gegen `main`.

## 4. Sicherheitsmodell

Die App verarbeitet Gesundheitsdaten. Patientendaten dürfen nicht in GitHub landen. Für Entwicklung und Tests nur fiktive Daten verwenden.

Der Geräte-Abgleich und das Formular-Postfach sind auf Ende-zu-Ende-Verschlüsselung ausgelegt. Änderungen an `sync.js`, Schlüsselableitung, Serverformaten, Backups oder Migrationen sind Hochrisikoänderungen. Vor solchen Änderungen Datenfluss und Rückwärtskompatibilität vollständig nachvollziehen.

Der Serverteil für den aktuellen verschlüsselten Weg steckt im Wesentlichen in `formular-empfang-wordpress.txt`. `formular-empfang.php` und `sendmail.php` dokumentieren ältere bzw. alternative Wege und dürfen nicht versehentlich als aktuelle Sicherheitsarchitektur behandelt werden.

## 5. Dokumentation und Änderungshistorie

Für die weitere Entwicklung gilt fachlich:
- Medizinische Daten wie Anamnese, Diagnosen, Befunde, Behandlungsdokumentation sowie relevante Dokumente und Bilder benötigen nachvollziehbare Änderungsmechanismen.
- Persönliche interne Notizen des Praxisinhabers sollen nicht automatisch wie medizinische Dokumentation behandelt werden.
- Statt fachlich relevante Historieneinträge einfach zu löschen, ist eine ausblendbare Darstellung mit Möglichkeit zum späteren Wiedereinblenden grundsätzlich vorzuziehen. Die konkrete Umsetzung muss am aktuellen Code geprüft werden.

Diese Punkte sind Produktanforderungen, keine Aussage, dass sie im aktuellen Code bereits vollständig umgesetzt sind.

## 6. Noch offene bzw. zu prüfende Themen

Aus der bisherigen Projektdokumentation bleiben unter anderem:
- Eingabemaske für den Abstand der Terminerinnerung
- mögliche Kennzeichnung „Wiedervorstellung fehlt“
- fehlende Stammdaten bei importierten Patienten
- Import alter Termine
- ggf. manuelle Ausgaben unter Zahlungen
- weitere Nachsorge-Hinweise, sobald fachliche Regeln feststehen
- langfristig feinere Konfliktauflösung beim Geräte-Abgleich pro Akte/Objekt statt globaler Bestandsentscheidung

Vor Umsetzung prüfen, ob einer dieser Punkte seit dem letzten Dokumentationsstand bereits erledigt wurde.

## 6a. Betrieb und Kontosicherheit (Stand 09.11.2026)
- GitHub-Konto war am 08.11.2026 vorübergehend gesperrt (automatische Missbrauchserkennung), danach freigegeben. Regeln zur Vorbeugung stehen in `CLAUDE.md`, Abschnitt „Betrieb und Kontosicherheit (GitHub)“. Kern: ein KI-Assistent pro Repository, ein Branch je Pull Request, wenig Aktivität, Sicherung außerhalb von GitHub.
- Geplant: App auf IONOS-Subdomain `app.kreuzberg-aesthetik.de` (Entwurf `WEBSPACE-UMZUG.md`, Anleitung `WEBSPACE-ANLEITUNG.md`, Paket `npm run webspace:paket`, Weiterleitungen alter Links `npm run webspace:weiterleitungen`). Offen: IONOS-Tarif mit Webspace (WordPress Hosting Grow erlaubt wahrscheinlich keinen eigenen Ordner für die Subdomain), danach Server-Snippet mit neuer Adresse in `ERLAUBT` neu einfügen.
- Briefumschlag C6 (162 × 114 mm quer, mit Logo `logo-umschlag.png`, ab Version `2026-11-10-a`; vorher B6): Aktion in der Patientenakte, Menü Nachrichten.

## 7. Arbeitsweise für Claude

1. `CLAUDE.md` lesen.
2. `HANDOVER.md` lesen.
3. Für Detailhistorie `LIESMICH.txt` lesen.
4. Aktuellen `main` und offene Pull Requests prüfen.
5. Bei der konkreten Aufgabe die betroffenen Dateien und jüngsten Commits ansehen.
6. Eigenen Branch vom aktuellen `main` erstellen.
7. Änderung minimal und kompatibel umsetzen.
8. Statische Tests und Browser-Smoke-Tests ausführen.
9. Bei App-Code `V` in `sw.js` und `KA_V` in `index.html` identisch erhöhen.
10. Pull Request nach `main` erstellen und erst nach erfolgreicher Prüfung mergen.

## 8. Startprompt für eine neue Claude-Sitzung (Stand 16.11.2026)

Kopiere bei Bedarf folgenden Text als erste Nachricht an Claude:

```text
Übernimm die Weiterentwicklung meiner Praxis-App „Kreuzberg Ästhetik“ aus dem GitHub-Repository KreuzbergAesthetik/website. Der aktuelle produktive Stand liegt auf main.

Lies zuerst vollständig CLAUDE.md und in HANDOVER.md den Abschnitt 0 (er hat Vorrang vor den älteren Abschnitten). Bei Bedarf danach LIESMICH.txt. Prüfe dann den aktuellen Code, die jüngsten Commits und die offenen Pull Requests. Bei Widersprüchen gelten Code und Git-Historie, nicht veraltete Dokumentation.

So arbeiten wir:
- Antworte auf Deutsch, per Du, sehr kurz. Frage nur, wenn eine fachlich relevante Entscheidung wirklich offen ist.
- Bei Design-Wünschen zuerst eine Vorschau mit Screenshots (erfundene Daten, per SendUserFile), erst nach meinem „Veröffentliche“ als Pull Request mit CI und Merge.
- Tests nur auf Zuruf: Zwischendurch nur Screenshots ansehen. Erst wenn ich „Veröffentliche“ oder „bereit für eine Version“ sage, einmal alles testen (test:static, test:browser), nötige Tests anpassen, dann PR und merge.
- Eigenen Branch vom aktuellen main, vor jedem Push git fetch (es kann eine zweite Claude-Sitzung geben). V in sw.js und KA_V in index.html bei App-Änderungen identisch erhöhen. Vor dem Commit git status ansehen, keine Screenshots einchecken.
- Erhalte bestehende Funktionen und das Design, sofern ich keine Änderung verlange. Erfinde keine Funktionen, Texte oder Datenfelder.
- Niemals echte Patientendaten in Repository, Tests, Issues oder Pull Requests. Passwörter nie in den Chat, nur ins Server-Snippet.
- Weise mich vorher kurz mit Begründung darauf hin, wenn eine Aufgabe ein stärkeres Modell oder mehr Aufwand verdient (Verschlüsselung, Geräte-Abgleich, Datenformate, Migrationen, größere Umbauten, schwer auffindbare Fehler). Ich entscheide.

Offene Punkte stehen in HANDOVER.md Abschnitt 0 (Serverpasswort nach dem IONOS-Umzug, unsicher gedeutete Wünsche, fehlende Tests für Zeitleiste, Termin-Ansicht und Zahlungen). Frag mich zu Beginn, was ich als Nächstes möchte.
```

## 9. Nicht automatisch tun

- Kein Framework-Wechsel.
- Keine Komplett-Neustrukturierung von `index.html` nur aus Gründen der Codeästhetik.
- Keine Entfernung alter Datenfelder oder Migrationen ohne Kompatibilitätsplan.
- Keine externen Cloud-Dienste für Patientendaten ergänzen.
- Keine rechtlichen oder medizinischen Texte als geprüft kennzeichnen, wenn keine entsprechende Freigabe vorliegt.
- Keine UI-„Verbesserungen“ außerhalb des konkreten Auftrags.


## Schnellzugriffe der Akte (2026-11-21-g)
- Höchstens drei runde, durchsichtige Knöpfe schweben dauerhaft am Rand (kein Ein-/Ausklappen mehr). Auswahl in `settings.akteDock` (Aktions-Kennungen aus `AM_DOCK`), Standard Dokumentation, Termin, Rechnung. Anpassen über das „…“-Menü → „Schnellzugriffe anpassen“ (`aDockEdit`/`aDockSave`).
- Zeitleisten-Zeilen zeigen beim Überfahren (Maus) bzw. Antippen des Pfeils (Touch) dieselben Symbole plus „…“ für die Aktionen des Eintrags (`tlPlus`, `.tl-quick`).

## Sitzung merken und Videos (2026-11-21-e/f)
- Sitzung merken: nach dem Entsperren liegt der nicht exportierbare Datenschlüssel bis 20 Minuten nach der letzten Nutzung in IndexedDB `ka-sitzung`; „App sperren“, Ablauf und Abschalten (Menü Sicherheit) löschen ihn. Tests, die einen gesperrten Neustart brauchen, müssen `alSessSet(false)` aufrufen.
- Videos: nur auf dem Gerät (IndexedDB `ka-videos`, verschlüsselt, höchstens 100 MB), Angaben in `p.videos`; nicht in der normalen Sicherung und nicht im Abgleich. Eigene verschlüsselte Videosicherung unter Sicherung → Videos (`vbkExport`/`vbkImport`).


## PDF bearbeiten und Vorlagenfelder (2026-11-21-q, `pdfedit.js`)
- `pdfEdit(p, rec)`: Arbeitsdokument bearbeiten (Stift, Textmarker, Text, Haken, Kreuz, Radierer, Rückgängig). Erstes Speichern legt die vorige Fassung als ausgeblendetes Dokument an (`vonDok`, `rec.annoBase`), Einträge liegen in `rec.anno` und bleiben bearbeitbar, bis neu unterschrieben wird (`rec.annoSig`). Jede Speicherung im Änderungsprotokoll.
- `tplFields(t)`: Felder der Vorlage (`t.fields`: k, p, x, y, s, txt, w); vorbelegt aus der Akte, fester Text, freies Feld (bleibt leer, im Editor als Platzhalter). `fillStampPdf` nutzt `t.fields`, sonst die alten festen Positionen `FILL_POS` (werden beim ersten Öffnen der Felder übernommen).
- Zweite Unterschrift (Arzt): `t.sig2` (x, y; Seite und Breite wie `t.sig`), `rec.sig2`.

- Kästchen (2026-11-21-r): Feldart `kasten` in `t.fields` (x, y, s, optional `r` = Rahmen mitdrucken). Im Editor setzt ein Tippen mit jedem Werkzeug außer Stift/Textmarker einen Haken (Eintrag `mark` mit `fid`), nochmal Tippen nimmt ihn weg; Blättern-Werkzeug: Fingertipp.

## Unterschrift im Dokument, Nachweis, Logbuch (2026-11-21-u)
- Unterschreiben (`openSign`): Hat die Vorlage ein festes Feld (`t.sig` ohne `free`), wird dort gestempelt (alt). Sonst öffnet der Editor das Unterschriftsfenster (`openSignPad`), danach tippt man ins Dokument (Werkzeuge P/A im Editor, `pdfedit.js`). Vorlagenoption "frei im Dokument platzieren" (`t.sig.free`).
- Nachweis je Unterschrift (`sigRecord`): Zeit, Name, SHA-256 der unterschriebenen Datei und der Fassung davor, Schreibdauer, Punkte. `sigCheck` prüft die Datei gegen die letzte Prüfsumme (Menü "Unterschrift prüfen"). Einfache elektronische Unterschrift, keine qualifizierte Signatur.
- Logbuch (PDF) je Dokument: `logbuchQueue/logbuchOpen` in `pdfedit.js`, liegt im Dateispeicher (`rec.logId`, nicht als eigenes Dokument), wird bei jeder Änderung neu geschrieben, Menü "Logbuch (PDF)". Bewusst nicht an das Dokument angehängt, damit die Prüfsumme der unterschriebenen Datei stabil bleibt.

## Bildvergleich in der Akte (2026-11-21-v, `vergleich.js`)
- Bereich `#md-cmp` im Reiter Anlagen → Bilder: bis zu drei Plätze (A, B, C), Bilder per Ziehen oder Symbol ⇄ am Bild (`cmpAdd`), aus der Bildansicht `cmpPair`. Übereinander (Teilen mit Kante(n) oder Überblenden mit Deckkraft je Bild, jedes Bild einzeln skalier- und verschiebbar) oder Nebeneinander (gemeinsamer Zoom und Verschieben). Der frühere Vergleich als Vollbild-Fenster (`modal-cmp`) entfällt. Bilder und Dateien stehen im Reiter Anlagen jetzt vor den Unterlagen.

## Abgleich-Modus (2026-11-21-x)
- `settings.syncMode`: `taeglich` (Standard: automatischer Abgleich und Postfach höchstens einmal pro Tag beim Öffnen), `manuell` (nur über Knopf), `auto` (wie früher, 6 s nach jeder Änderung). Auswahl im Abgleich-Bereich (`KS.setMode`), `base.conn` = letzte erfolgreiche Verbindung. Zielbild des Praxisinhabers: Tablet als Hauptgerät, Server nur als verschlüsseltes Postfach, einmal täglich abrufen und sichern; direkter Abgleich im lokalen Netz (WebRTC) ist später ein eigenes Vorhaben. Geräte, die weiterhin ständig am Server hängen: Kalender-Feed (`settings.calOn`) und privater Kalender (`settings.extUrl`), wenn eingeschaltet.

- Abgleich und Dateigröße (2026-11-21-z): Der Praxis-Server nimmt je Anfrage nur etwa 6-7 MB an (PHP `post_max_size` 8M, gemessen am 22.11.2026: bis 6 MB Antwort 404, ab 8 MB 400 "Ungültige Anfrage", weil PHP bei Überschreitung den ganzen Body verwirft). Größere Dateien werden im Abgleich übersprungen und in der Statuszeile genannt (`S.skipped`); `KS.diagnose()` testet 1/2/4/8 MB. Dauerhafte Lösung: `post_max_size` und `upload_max_filesize` beim Hoster auf mindestens 64M erhöhen, oder Dateien in Teile zerlegen (eigenes Vorhaben, Datenformat des Abgleichs).

## Felder, Unterschrift-Größe, Senden (2026-11-22-b)
- Neue Feldarten in `TF_KINDS` (`pdfedit.js`) mit Werten aus `fillExtra(p, termin)` (index.html): Datum heute, nächster Termin, letzte Anamnese (`anamInfo`), Honorarvereinbarung (`p.honorarVom`), Ort der Praxis, Ort und Datum, Telefon, E-Mail, Allergien, Akte-Nr., Behandlung des Termins, PLZ/Ort, Alter.
- Unterschrift im Editor: Standardbreite 16 %, nach dem Platzieren per Regler 6-45 % skalierbar, "Neu platzieren", "Entfernen"; antippen mit Text-, Haken- oder Kreuz-Werkzeug wählt sie wieder aus.
- `sendDokument(p, rec)`: Teilen-Menü bzw. Datei laden und Mail vorbereiten, Vermerk im Verlauf und Änderungsprotokoll. Im Editor "Speichern und senden", im Dateimenü "Senden (E-Mail, Teilen)".

## Handy-Verbindung (Test, 23.11.2026)
Ziel: Fotos vom Handy direkt im WLAN zum Tablet übertragen, ohne Server und ohne Größenlimit (Alternative zum verschlüsselten Postfach). Stand: nur der **Verbindungstest**, noch keine Fotoübertragung.
- Praxis → Handy-Verbindung → „Verbindungstest starten“ (`kvOpen()` in `index.html`, lädt `lib-qrcode.js`, `lib-jsqr.js`, `verbindung.js` erst beim Öffnen).
- Ablauf: Tablet erzeugt WebRTC-Angebot (ohne STUN/TURN, nur lokales Netz), zeigt es als QR-Link auf `verbindung.html#o=…`; das Handy öffnet den Link, zeigt die Antwort als QR; das Tablet scannt sie (Kamera, jsQR) oder nimmt sie als eingefügten Code. Danach: 8 Pings (Laufzeit) und 4 MB Prüfdaten mit Prüfsumme; Anzeige von Laufzeit, MBit/s und Verbindungsweg (`host / host` = direkt im lokalen Netz).
- SDP wird per deflate-raw + base64url verkürzt (ca. 600 Zeichen); Kamera-Erlaubnis wird vorab angefragt, damit Browser echte lokale Adressen statt mDNS-Namen verwenden.
- Grenzen: gleiches WLAN nötig (kein Gäste-WLAN / Geräteisolation), beide Geräte gleichzeitig online, WebRTC ohne Relay.
- Test: `tests/handy-verbindung.mjs` (zwei Seiten im selben Chromium; QR wird mit jsQR zurückgelesen). Ob das echte WLAN der Praxis mitspielt, zeigt nur der Test mit den echten Geräten.
- Nächste Schritte (nicht gebaut): Aufnahme-Seite am Handy, Zuordnung zur Akte (QR enthält Patienten-Bezug), Speichern verschlüsselt in `ka-files` mit Audit; optional Antwort über das Postfach für nur einen Scan.

## Text-E-Mails über den Server (25.11.2026)
- Server: **eigenes kleines Zusatz-Snippet** `mail-snippet-wordpress.txt` (WPCode, PHP, überall ausführen; das große Snippet `formular-empfang-wordpress.txt` bleibt unverändert, damit das Einrichtungspasswort dort nicht neu eingetragen werden muss). Route `POST /wp-json/ka/v1/mail` mit Feldern `t` (Zugangsschlüssel des Abgleichs, geprüft über das Vorhandensein des Bereichs in `ka-daten/v/`), `an`, `b` (Betreff), `x` (Text). Nur Text, ein Empfänger, Betreff ohne Zeilenumbrüche (gegen Header-Einschleusung), Text höchstens 20.000 Zeichen, höchstens `PRO_TAG` (40) Mails pro Tag, Absender `ABSENDER` info@kreuzberg-aesthetik.de, `AN` schaltet ab, 40 Fehlversuche pro Stunde und IP. Nichts wird gespeichert. Getestet mit einer kleinen WordPress-Nachbildung (PHP), nicht auf dem echten Server.
- Eine erste Fassung als Teil des großen Snippets (`a=mail`) ließ sich im WPCode des Praxisinhabers nicht aktivieren (Syntaxfehler beim Einfügen, Ursache nicht eindeutig) und wurde deshalb in das Zusatz-Snippet verlegt.
- App: `KS.mail()` in `sync.js` (EP `/abgleich` → `/mail`); `sendViaServer()` nutzt den Server, wenn `settings.mailServer` an ist und der Abgleich eingerichtet ist, sonst das Mailprogramm. Bei Fehlern fragt die App, ob das Mailprogramm geöffnet werden soll. Schalter und „Test-E-Mail an die Praxis senden“ unter Praxis → Geräte-Abgleich. Mails mit Anhang laufen unverändert über Teilen bzw. Mailprogramm.
- Datenschutz: Der Text liegt auf dem Weg über den Server unverschlüsselt vor (nur HTTPS). Mit Anhängen erst nach Rücksprache mit der Datenschutzberatung.
- Test: `tests/mail-server.mjs` (nachgebauter Server).
- Einrichtung beim Praxisinhaber: neues, zweites Snippet in WPCode; der Webhoster muss Mails mit dem Absender info@kreuzberg-aesthetik.de senden dürfen. Stand 16.12.2026: Der Absender („Von“) wird vom Plugin WP Mail SMTP gesetzt und steht dort auf manuel.fella@kreuzberg-aesthetik.de (vorher noch die alte Domain xberg-aesthetik.de, die es nicht mehr gibt). Die Antwort-Adresse im Snippet bleibt bewusst info@kreuzberg-aesthetik.de (leitet bei IONOS an manuel.fella@ weiter).

## Geschützte PDF für Terminbestätigung und Terminerinnerung (07.12.2026)
- Entscheidung des Praxisinhabers: Termindaten nur in einer passwortgeschützten PDF; Betreff und Mailtext nur mit Vornamen, ohne Termin. Passwort = Geburtsdatum TTMMJJJJ + PLZ + letzte 4 Ziffern der Handynummer. Fehlt eines davon, E-Mail oder Einwilligung (Feld „Terminerinnerung“ in der Info, `p.erinnerung`), wird nichts gesendet und der Grund angezeigt.
- `pdfschutz.js`: `KaSchutz.encryptPdf()` (PDF 2.0 Standard-Sicherheit R6/AESV3, alle Strings und Streams, zufälliger Dateischlüssel, WebCrypto) und `KaSchutz.passwort(p)`. Test `tests/pdf-schutz.mjs` (öffnet mit pdf.js: ohne/falsches/richtiges Passwort).
- Inhalt der PDF: Vorlagen „Terminbestätigung (E-Mail)“ / „Terminerinnerung (E-Mail)“ (eigene Kopie in `settings.nachrichten` hat Vorrang), über `vlPdf()`; Mailtext `SCHUTZ_TXT`.
- Terminerinnerung: weiter auf Bestätigung (Hinweisleiste/`flagItems`), jetzt `schutzSenden()`: mit Server-Schalter direkt, sonst Teilen-Menü bzw. Download + Mailprogramm und Rückfrage „als gesendet vermerken“.
- Terminbestätigung automatisch (Schalter `settings.autoBest`, Einstellungen → Terminerinnerung, zuerst aus): `bestPlan()` beim Anlegen, Versand 30 Minuten später über den Server (`um`); `settings.mailQ` merkt die Server-ID und eine Signatur (Datum, Uhrzeit, Patient, Phase). `bestAbgleich()` nach Ändern/Löschen/Absagen und jede Minute: zurücknehmen (`/mail/storno`), bei Änderung neu planen. Liste „Geplante Mails“ mit Stand (`/mail/status`) und Zurücknehmen.
- Server: `mail-snippet-wordpress.txt` Version 2 (ersetzt Version 1 im selben WPCode-Snippet). Anhang nur, wenn die Datei eine PDF mit `/Encrypt` und `/AESV3` ist. Geplante Mails in `wp-content/ka-daten/mailq` (gesperrt per .htaccess), Versand per WP-Cron und bei jedem Aufruf, danach sofort gelöscht; Vermerk ohne Inhalt 3 Tage. Zurücknehmen/abfragen nur mit demselben Zugangsschlüssel. Test `tests/mail-snippet.mjs` mit WordPress-Nachbildung (`tests/php/wp-stub-router.php`, braucht PHP), nicht auf dem echten Server geprüft.
- Tests: `tests/termin-bestaetigung-auto.mjs`, `tests/erinnerung-aufforderung.mjs`.

## Überarbeitung Startseite, Akte, Rechnungen (12.12.2026, Versionen 2026-12-12-a bis -i)
- **Startseite „Deine Termine“** (`renderHome`, `HM_F`): Filter Heute / Doku fehlt / Rechnung fehlt / To-Dos mit Zählern; je Termin Status (Doku fehlt, Dokumentiert, Rechnung fehlt, Bestätigt, Abgesagt) und grüner Knopf zum nächsten Schritt („Dokumentieren“ → `openDokuFromTermin`, „Rechnung“ → `invFromEvent`). Karte **Warteliste** nur sichtbar, wenn Einträge existieren.
- **Akte am Handy (hochkant)**: `aFabPlace()` verschiebt die Schnellaktionen (`.a-fab`) in den festen Kopf `.a-top` (Klasse `in-top`); Info-Karte ist anfangs zugeklappt, `aInfoSum()` zeigt Allergie und Medikation in einer Zeile. Tablet und Querformat unverändert. Die schwebende Legende wird in der Akte ausgeblendet.
- **Patientenliste**: Hinweise als Tags (`ptTagLabel`, weiterhin Elemente `.pt-dot` mit Klassen `d-…`); höchstens drei Stellen, dritte wird „+N“ mit Liste (`ptHintPop`).
- **Termin-Ansicht**: Beschriftungen unter den Symbolen, „Absagen“ als Pille. 30-Minuten-Termine im Kalender einzeilig (`ev-1l`). Doku „Leistung“ fällt auf `e.behandlung` zurück. Festgelegt (Praxisinhaber): Im Kalender öffnet ein Termin die Terminübersicht (`openTerminView`). In der Akte öffnet nur das Wort „Termin“ oben die Terminübersicht; ein Tipp in die Zeile öffnet gleich die Dokumentation. Auf der Startseite („Doku fehlt“) öffnet die Zeile die Dokumentation. Nicht umstellen.
- **Rechnung**: „Gesamtpreis festlegen“ (`invFestpreis`, `invScaleTo`, Rückgängig); „Rechnung fehlt“ statt „Rechnung offen“; Zahlungserinnerung und Mahnung über `sendInvoice(true | 'mahn')` (Felder `inv.remindedAt`, `inv.mahnAt`, Vermerk in der Zeitleiste). Mahntext: Frist 14 Tage, Hinweis auf gesetzliche Verzugszinsen (§ 286, § 288 BGB), keine Pauschale; Text nicht rechtlich freigegeben.
- **Rückruf** (`akRueckruf`): To-Do mit `kind: 'rueckruf'`, heute fällig. **Warteliste** (`akWarteliste`, `wlEntfernen`): `settings.warteliste = [{ id, pid, wunsch, created }]`; Hinweis beim Absagen eines Termins.
- **Import** ohne ZIP: einzelne Akten als PDF („Nachname, Vorname.pdf“) werden eingelesen.
- **Aufräum-Version** bleibt aktiv bis zum Launch (`KA_AUFRAEUMEN = true`, nur kleiner roter Punkt oben rechts).
- **Design**: Umrisse grau statt navy (Block am Ende des `<style>`), Navy nur für Auswahl; Abbrechen grau; Rechnungsliste blendet leere Sonderfilter aus.
- Neue Tests: `startseite-arbeitsliste`, `verbesserungen-1212e`, `mahnung-rueckruf-warteliste`, `rechnung-gesamtpreis`, `import-ohne-zip`.

## Fotos vom Handy ohne Scan (13.12.2026, Version 2026-12-13-b)
- Menü „Hinzufügen“ in Anlagen (`medAddMenu`): **„Fotos vom Handy“** öffnet die Fotoauswahl (`#a-img-in`, mehrere Fotos). Gedacht für Android: am Handy Teilen → Quick Share → Tablet, am Tablet die empfangenen Fotos (Ordner Download/Bilder) wählen. Kein Server, kein Scan; Android übernimmt die Übertragung, die App nur den Import. Auf echten Geräten noch nicht geprüft.
- Der bisherige Weg mit zwei QR-Codes heißt jetzt „Fotos vom Handy per QR-Code“ (`kvOpen('foto')`, `verbindung.js`) und bleibt als Reserve.
- Termin-Ansicht: Farbband links 3 statt 6 Pixel (`.tv-hd`), Tönung 9 %.

## Anamnese: Unterschrift fehlt, Eingang auf der Startseite (15.12.2026, Version 2026-12-15-a)
- Kommt ein ausgefüllter Anamnesebogen zurück (`formularImport`, Typ `anamnese`), wird zusätzlich `bestAdd(p, 'anamnese', 'offen')` vermerkt (nur neuer Eintrag in `p.best`, ältere Akten bleiben unberührt, keine Migration).
- `anamOffen(p)`: offen, solange kein `vorOrt` (Knopf „Unterschrieben“ / `anamConfirm`) oder keine Unterschrift auf dem Anamnese-PDF (`d.form === 'anamnese'`, `d.sig`) neuer ist. Eine neue Rücksendung macht sie wieder offen.
- Angezeigt: Startseite „Heute wichtig“ (Zeile mit „Ansehen“ = PDF, „Unterschrieben“), Patientenliste (Tag „Anamnese unterschreiben“, `d-sign`), Akte (Hinweise `flagPills`/`flagItems`, Zeile im Reiter Anlagen).
- Test: `anamnese-unterschrift`.
- Zeitleiste (Version 2026-12-15-b): Dokumente mit offener Unterschrift tragen an ihrer Stelle die gelbe Marke „Unterschrift fehlt“ / „Arzt-Unterschrift fehlt“ und einen gelben Streifen (`docTodo(dd)`, Klasse `tl-todo`). Gilt für alle unterschreibbaren PDFs (Aufnahme/Anamnese, Aufklärung, Einwilligung). „Unterschrieben“ bei der Anamnese (`anamConfirm`) setzt `dd.vorOrt` an den Anamnese-PDFs; sie zeigen dann „vor Ort bestätigt“. Für „editierbar“ gibt es keinen eigenen Erledigt-Zustand, nur die Unterschrift wird verfolgt.
- Korrektur (Version 2026-12-15-c): „Unterschrift fehlt“ (Zeitleiste und Anlagen, `docTodo`) gilt **nur** für die Anamnese (`form: 'anamnese'`, wird in der Praxis unterschrieben) und für Vorlagen mit eingerichtetem Unterschriftsfeld. Aufklärung, Einwilligung und Datenschutz kommen vom Patienten unterschrieben zurück und werden nicht mehr als offen gekennzeichnet (vorher galt jedes PDF dieser Kategorien ohne Unterschrift als offen; `signable` entfernt).

## Sicherung stürzt am Tablet ab (15.12.2026, Version 2026-12-15-d)
- Vermutete Ursache (aus dem Code, am Tablet noch nicht bestätigt): `doExport` rief `fAll()` auf. Das liest und entschlüsselt **alle** Dateien auf einmal (Dateien liegen verschlüsselt als ArrayBuffer in IndexedDB), der Arbeitsspeicher reicht am Tablet bei vielen Fotos/PDFs nicht.
- Jetzt: `fKeys()` und je Datei `fGet()` nacheinander; schlägt das Lesen einer Datei fehl, bricht die Sicherung mit Fehlermeldung ab (keine stille Lücke). Format der Sicherung unverändert, ältere Sicherungen bleiben ladbar.
- Test `sicherung-dateien` (prüft u. a., dass `fAll` nicht mehr benutzt wird). Hinweis: Die Teile sind bis 400 MB groß (`BK_PART`); falls es beim Speichern weiter abstürzt, Teilgröße verkleinern (Laden unterstützt beliebig viele Teile).

## Akte quer: Schnellaktionen in der Namensleiste (16.12.2026, Version 2026-12-15-e)
- An Touch-Geräten im Querformat (`(orientation:landscape) and (pointer:coarse)`, zusätzlich zum Handy hochkant) sitzen die Schnellaktionen mit Beschriftung (Dokumentation, Termin, Rechnung, Mehr) wie im Hochformat in der Namensleiste (`aFabTopMq`, `aFabPlace`). Am Computer mit Maus bleibt die schwebende Leiste.
- Die zugeklappte Info-Zeile bleibt nur hochkant am Handy (`aTopMq`); im Querformat steht die Info-Karte wie bisher links.
- Test: `akte-quer-schnellaktionen`.

## Anamnese-Kurzbogen (16.12.2026, Versionen 2026-12-16-a und -b)
- **Link:** `{LinkAnamnese}` (`anamLink`) hängt `&k=JJJJ-MM-TT` an, sobald schon eine Anamnese vorliegt (`anamInfo(p).ts`). Sonst voller Bogen. Der Link enthält nur Code und Datum, keine Gesundheitsdaten. „Per E-Mail senden“ bei „läuft ab/älter als 1 Jahr“, Patientenliste, Erneuern und Aktionsmenü nutzen `anamMailTxt(p)` (Text „bestätige oder aktualisiere“ für den Kurzbogen).
- **Patientenseite (`anamnese.html`):** Mit gültigem `k` (kein Datum in der Zukunft) erscheint `#kurz` statt der 21 Fragen: Sammelfrage „Hat sich seitdem etwas geändert?“, bei Ja vier Fragen (Schwangerschaft/Stillzeit, Medikamente als vollständige aktuelle Liste, Allergien als aktueller Stand, neue Erkrankungen/Operationen/Behandlungen). Bei Ja ist der Text Pflicht. Die Texte stehen fest im HTML, damit sie über die Formulartexte der App anpassbar sind. Zusatzfelder (`KF.extras`) werden im Kurzbogen nicht abgefragt.
- **Paket:** Transport wie der volle Bogen (`deliver('anamnese', ...)`), Daten `{ typ:'anamnese', variante:'kurz', seit, kurz:{ geaendert, schwanger, medikamente:{ja,text}, allergien:{ja,text}, neu:{ja,text} } }`, ohne `zusammenfassung`. Ältere App-Stände übernehmen dadurch nichts automatisch.
- **Eingang (`formularImport`):** ändert Medikation, Allergien und Diagnosen nicht. Speichert `p.anamKurz = { ts, seit, docId, kurz, erledigt }` (neues, additives Feld), setzt `best` „offen“, aber kein „got“: Die Anamnese gilt erst nach „Unterschrieben“ (vorOrt) wieder ein Jahr. PDF mit `form:'anamnese'`, also Marke „Unterschrift fehlt“.
- **Änderungen prüfen (`anamKurzReview`):** `anamKurzItems(p)` liefert nur Bereiche, die von der Akte abweichen und noch nicht entschieden sind. Je Bereich „Bisher in der Akte“ / „Angabe des Patienten“ (editierbar), Übernehmen (grün) oder Ignorieren (grau). Übernehmen ersetzt Medikation bzw. Allergien oder ergänzt eine Zeile bei Erkrankungen/Diagnosen (Schwangerschaft, Neues), jeweils mit Eintrag in der Änderungshistorie „(aus Anamnese-Kurzbogen vom …)“.
- **Anzeige:** Startseite „Heute wichtig“ gelb mit „Änderungen prüfen“ und „Unterschrieben“, ohne Änderungen „Ansehen“ und „Unterschrieben“. Akte-Hinweiskarte und Unterlagen-Zeile entsprechend. „Unterschrieben“ fragt nach, solange Änderungen ungeprüft sind („Erst prüfen“ öffnet das Fenster).
- Fragetexte und Bestätigungssatz sind nicht medizinisch oder rechtlich freigegeben.
- Test: `tests/anamnese-kurzbogen.mjs`.
- **Voller Bogen bleibt erreichbar:** Platzhalter `{LinkAnamneseVoll}` (immer ohne Kurzbogen), Menüpunkt „Vollen Anamnesebogen per E-Mail senden“ (`anamVollItem`) in Hinweiskarte der Akte, Patientenliste, „Erneuern“ in den Unterlagen und im Formular-Menü, Schnellaktion „Anamnese E-Mail (voller Bogen)“. Die Schnellaktion „Anamnese-Link“ kopiert weiterhin den vollen Link.

## Rechnungen exportieren für die Buchhaltung (17.12.2026, Version 2026-12-17-a)
- Rechnungen-Seite: neuer Knopf „Rechnungen exportieren“ (Download-Symbol, links neben dem Plus). `invExportOpen()` öffnet einen Dialog mit Zeitraum (nach Rechnungsdatum; Standard letzter Monat; Dieser Monat, Dieses Quartal, Dieses/Letztes Jahr, Alle, Eigener Zeitraum) und Anzahl (davon Stornorechnungen, noch nicht bezahlt).
- Ergebnis: ZIP `Rechnungen-<von>-bis-<bis>.zip` (bei „Alle“: `Rechnungen-alle-<Datum>.zip`) mit `Rechnungen/Rechnung-<Nr>.pdf` (je Rechnung, gleiche PDF wie „PDF speichern“), `Rechnungen.csv` (Nr., Datum, Leistungsdatum, Empfänger, Netto, USt 7 %, USt 19 %, USt sonstige, Brutto, Status, Bezahlt, Offen, Storno zu, Datei) `Zahlungen.csv` (Rechnung, Zahlungsnummer, Datum, Betrag, Zahlart, Empfänger) und `Ausgaben.csv` (Datum, Beschreibung, Kategorie, Betrag netto, Herkunft; erfasste Ausgaben und automatische Wareneingänge aus dem Lager, nach Datum im selben Zeitraum; der Export geht auch, wenn es im Zeitraum nur Ausgaben gibt). CSV: Semikolon, Komma als Dezimalzeichen, UTF-8 mit BOM (öffnet in Excel). Kostenvoranschläge und Test-Rechnungen (`kind`) sind nicht enthalten; Storno- und stornierte Rechnungen schon.
- Zwei Haken im Dialog (beide standardmäßig an): „Rechnungs-PDFs beilegen“ und „Namen der Patienten in den Tabellen“. Ohne PDFs enthält die ZIP nur die drei Tabellen (Spalte „Datei“ leer); ohne Namen bleibt die Spalte „Empfänger“ leer. Die Beträge und Nummern bleiben in jedem Fall.
- Netto/USt werden wie im Rechnungs-PDF aus den Positionen berechnet (Brutto-Preise, `invCalc`-Logik).
- Zielprogramm laut Praxisinhaber: Accountable. Laut deren Hilfe lädt man Rechnungen dort als PDF hoch („Rechnung importieren“, Drag and Drop oder E-Mail); ein CSV-Import für Ausgangsrechnungen ist dort nicht dokumentiert. Die CSV-Dateien sind deshalb eine Übersicht und kein garantiertes Importformat. DATEV-Format nicht gebaut.
- Datenschutz: Die Dateien enthalten Namen und Anschriften der Patienten und sind unverschlüsselt (Hinweis im Dialog). Ob die Übermittlung an das Buchhaltungsprogramm datenschutzrechtlich passt (Auftragsverarbeitung), klärt die Praxisinhaberin bzw. der Praxisinhaber mit der Datenschutzberatung.
- Accountable-AVV: Accountable bietet laut eigener Seite einen Auftragsverarbeitungsvertrag nach Art. 28 DSGVO an (https://www.accountable.de/avv/, Vertragspartner Accountable SA, Brüssel). Abschluss und Prüfung (Unterauftragsverarbeiter, Verarbeitung zur Produktentwicklung) liegen beim Praxisinhaber.
- Test: `tests/rechnungen-export.mjs` (erfundene Rechnungen und Ausgaben, ZIP wird mit `readZipBlob` zurückgelesen).

## Kalender: Wischen und Patientendaten ausblenden (17.12.2026, Version 2026-12-17-b)
- Wischen im Kalender (`index.html`, Block nach `goToday()`): nach links = weiter, nach rechts = zurück, je nach Ansicht Tag, Woche oder Monat (ruft `step(±1)`). Mindestens 70 px waagerecht, deutlich mehr waagerecht als senkrecht. Läuft die Ansicht seitlich über, zählt nur ein Wisch am Rand; beim Verschieben eines Termins (langes Drücken) wird nicht geblättert.
- Knopf (`#cal-hide`, `calHideTog()`; seit 2026-12-20-a nur ein Auge-Symbol rechts neben „Heute“: offenes Auge = Namen sichtbar, geschlossenes Auge mit Wimpern = ausgeblendet; vorher Text „Patientendaten ausblenden“): zeigt in Tag, Woche und Monat nur Zeit und „belegt“ (kein Name, keine Behandlung, keine Kategorienamen, kein To-Do-Zeichen); externe Kalendertitel erscheinen als „Privat“ (`extcal.js`, `window.calHide`). Gilt nur bis zum Neuladen, wird nicht gespeichert. Termine lassen sich weiter antippen.
- Annahme: Die Sprachnachricht war undeutlich; umgesetzt ist „nur Belegung/Zeiten sichtbar“. Test: `tests/kalender-wischen.mjs`.

## Eingänge von außen härten (21.12.2026, Version 2026-12-21-a)
Folge aus `SICHERHEITSREVIEW-EINGABEN.md` (F1 und F2). Kein Eingriff in Verschlüsselung oder Serverformat.
- F1, Postfach: `formularPruefen(d)` (vor `formularImport`) prüft jedes entschlüsselte Paket auf Aufbau (`format` falls angegeben = `ka-formular`, bekannter `typ`, `patient` als Objekt, Patientencode bei Anamnese und Aufklärung, Arrays bei `extra`, `diagnosen`, `hinweise`). Jeder Eintrag läuft zusätzlich in `try/catch`. Fehlerhafte Pakete landen in `okIdx.bad`, werden nicht übernommen und nicht automatisch gelöscht. `sync.js` `abrufen()` bietet sie per `kaConfirm` zum Löschen an (automatisch nur Hinweis). Gute Pakete im selben Abruf werden weiter verarbeitet.
- F2, Kalender: `cssCol()` (nur `#rgb` bis `#rrggbbaa`), `evNum()` (nur Zahl) und `esc()` für Terminzeit und Dauer an den HTML-Stellen in `evBlock`, `monthGrid` und der Terminübersicht.
- Test: `tests/eingaenge-robust.mjs` (erfundene, böswillig aufgebaute Pakete und Termine; in der `test:browser`-Kette).
- F3, F4 und F5 siehe nächste Abschnitte.

## Teilen an die App abgeschaltet (22.12.2026, Version 2026-12-22-a)
Entscheidung des Praxisinhabers zu F3: Geteilte Fotos lagen bis zum Entsperren unverschlüsselt im Cache `ka-eingang`.
- `share_target` aus `manifest.webmanifest` entfernt. Fotos kommen über „Fotos vom Handy“ (Quick Share) oder den QR-Weg in die Akte.
- Ältere installierte Fassungen zeigen die App im Teilen-Menü noch, bis das Gerät die App-Angaben aktualisiert. `sw.js` nimmt solche Fotos nicht mehr an und leitet auf `index.html?teilen=aus`; nach dem Entsperren erscheint ein Hinweis mit dem neuen Weg.
- Der Eingangskorb (`egSeal`, `egList`, `egCheck`) bleibt, damit früher abgelegte Fotos nach dem Entsperren verschlüsselt und zugeordnet werden können.
- Test: `tests/teilen-aus.mjs` (in der `test:browser`-Kette). Alternative für später: Verschlüsselung im Service Worker mit öffentlichem Schlüssel.

## Dateien von außen (22.12.2026, Version 2026-12-22-b)
Folge aus `SICHERHEITSREVIEW-EINGABEN.md`, F5. Keine Änderung an Verschlüsselung, Serverformat oder gespeicherten Daten.
- `blobSafe(blob, name)`: Gespeicherte Dateien werden nur mit harmlosem Typ geöffnet (PDF, Rasterbilder, Video, Ton), sonst nach Dateiendung bzw. als Download. **Neue Stellen, die eine gespeicherte Datei per `blob:`-Adresse öffnen, müssen `fileURL()` oder `blobSafe()` nutzen.**
- `patImportPruefen()` und `validateBackupData()` prüfen Importpaket bzw. Sicherung vollständig, bevor etwas ersetzt wird. Bei `doImportPatienten` und `biOne` werden alte Dateien erst am Ende gelöscht.
- `sync.js` `abrufen()`: Anhang nur als echte PDF, Name über `pdfNm()` immer mit `.pdf`. `formularDateien()` meldet fehlerhafte Formulare auch beim Einlesen aus Dateien.
- `verbindung.js`: nur Rasterbilder. `exCsv()`: keine Excel-Formeln aus Texten.
- Test: `tests/dateien-von-aussen.mjs`.

## PDF-Anzeiger erneuert (22.12.2026, Version 2026-12-22-c)
pdf.js 3.11.174 durch 6.5.438 ersetzt (Anlass: CVE-2024-4367). Quelle: npm-Paket `pdfjs-dist@6.5.438`, Signatur geprüft.
- Dateien: `legacy/build/pdf.min.mjs` → `pdfjs.min.js`, `legacy/build/pdf.worker.min.mjs` → `pdfjs.worker.min.js`, `wasm/jbig2.wasm`, `wasm/openjpeg.wasm`. Unverändert, nur umbenannt (`.js`, damit jeder Webspace den richtigen Dateityp sendet). Beim Erneuern alle vier Dateien und `PJS_V` in `index.html` zusammen ändern.
- Die wasm-Dateien sind nötig für eingescannte PDFs (Fax, JBIG2, JPEG 2000). Beide stehen im Offline-Speicher (`sw.js`) und im Webspace-Paket.
- **PDFs in der App nur über `pdfOpen(blob)` öffnen und mit `pdfClose(doc)` schließen.** `doc.destroy()` gibt es in pdf.js nicht mehr. Anhänge kommen als `Map`, der Inhalt über `getAttachmentContent()` (siehe `pdfEmbeddedJson`).
- Vergleich alt/neu mit sieben erfundenen Muster-PDFs: Bild ohne sichtbare Abweichung, Textlage gleich (nur leere Textstücke entfallen).
- Test: `tests/pdf-anzeiger.mjs`. Auf dem Praxis-Tablet noch nicht geprüft.

## Herkunftsprüfung am Server, F4 (22.12.2026)
- `ka_origin_ok()` in `formular-empfang-wordpress.txt` weist Anfragen **ohne** `Origin` jetzt ab (vorher durchgelassen). Betrifft `/formular`, `/zugang`, `/abgleich`. Die reinen Abrufe `/schluessel`, `/texte`, `/kalender` bleiben ohne Prüfung (Google und Apple holen den Kalender ohne Herkunft).
- **Auf dem Server noch nicht aktiv.** Der Praxisinhaber ändert in WPCode nur eine Zeile, damit `EINRICHTUNG` erhalten bleibt: aus `return !$origin || in_array($origin, $c['ERLAUBT'], true);` wird `return in_array($origin, $c['ERLAUBT'], true);`
- Beim Umzug muss `https://app.kreuzberg-aesthetik.de` in `ERLAUBT` stehen, sonst wird die App abgewiesen (galt schon vorher).
- `mail-snippet-wordpress.txt` ist unverändert: jede Anfrage braucht dort den Zugangsschlüssel.
- Test: `tests/formular-snippet.mjs` (PHP mit nachgebautem WordPress, dazu ein echter Browser).

## Neues App-Passwort mit Passkey (23.12.2026, Version 2026-12-23-a)
Anlass: Der Passwort-Manager des Praxisinhabers hatte nach einem Test im Inkognito-Tab (gleiche Adresse) vermutlich ein falsches Passwort gespeichert, nur der Passkey ging noch.
- Menü → Sicherheit → „Neues Passwort mit Passkey“ (nur mit eingerichtetem Passkey). `pkSetPassword()` in `dialoge.js`: Passkey gibt den Datenschlüssel frei, er wird mit dem neuen Passwort neu verpackt (`salt`, `wrap` in `ka_lock`). Daten bleiben unverändert, gilt nur für dieses Gerät, nicht für Abgleich oder Sicherungen.
- Vor dem Speichern: Schlüssel passt zu den geöffneten Daten, neues Passwort lässt sich wieder auspacken. Sonst bleibt alles wie vorher.
- Sicherheitsfolge: Wer die entsperrte App und den Passkey (Fingerabdruck oder Gerätesperre) hat, kann das Passwort ersetzen.
- Nebenbei behoben: Antwortete der Passkey noch während des Ladens, startete die App unvollständig (`pkFinishUnlock` wartet jetzt).
- **Bei Tests mit eigenem Passwort nie zur Adresse der echten App schicken, ohne vor dem Passwort-Manager zu warnen.**
- Test: `tests/passwort-mit-passkey.mjs` (virtueller Passkey in Chromium). Mit dem Passkey-Anbieter des Tablets noch nicht geprüft.

## Tagesbericht und Push (2026-12-26-a)
- Server: eigenes Snippet `melde-snippet-wordpress.txt` (WPCode, die anderen Snippets bleiben unverändert). Route `POST /wp-json/ka/v1/melden`, Zugangsschlüssel des Abgleichs, nur eigene Herkunft.
- Tagesbericht: Die App schickt für 14 Tage nur Datum und Anzahlen (Termine, Geburtstage, unter Mindestmenge, fällige To-dos, Doku fehlt). Versand 7 Uhr Berlin an `AN_MAIL` per WP-Cron; pünktlich nur mit Cron-Job beim Hoster. Leere Tage heißen „leerer Tag“, fehlende Zahlen „keine Zahlen“.
- Push: nur bei neuem Webformular, ohne Inhalt (VAPID, Schlüsselpaar liegt in `ka-daten/melden`, gesperrt). Anzeigetext steht in `sw.js`. Der Haken ist `rest_post_dispatch` auf `/ka/v1/formular`.
- Beide Schalter gelten je Gerät (`localStorage`), damit ein Gerät mit altem Stand die Zahlen nicht überschreibt.
- Tests `tests/melde-snippet.mjs` (PHP-Nachbildung) und `tests/melde-app.mjs`. Nicht auf dem echten Server und nicht auf dem Tablet geprüft.

## Bargeld außerhalb der App (2026-12-29-a)
- Entscheidung des Praxisinhabers: Bargeld läuft über ein Kassenbuch auf Papier, „Bar“ ist in der App nicht mehr wählbar (Grund: § 146a AO / TSE). Alte „Bar“-Zahlungen bleiben unverändert sichtbar. Test `tests/kein-bargeld.mjs`.
- Offen (Frage an den Steuerberater): ob das genügt und wie eine bar bezahlte Rechnung in der App gekennzeichnet werden soll. Auf Wunsch des Praxisinhabers gibt es bei der Zahlung die Art „Ohne Angabe“, um eine Rechnung als bezahlt zu setzen.

## Ruhiges Design mit Karten (2026-12-29-f)
- Auftrag des Praxisinhabers nach Vorlagen: blass graublauer Hintergrund (`#eff3f8`), weiße Karten, dünne Symbole, leichte Schrift, gedecktes Blaugrau (`--pf-navy:#2f3a50`) statt Dunkelblau. Die untere Leiste bleibt.
- Alle Regeln stehen gesammelt am Ende des CSS in `index.html` ab dem Kommentar „Ruhiges Design mit Karten“ und überschreiben die älteren Regeln.
- Akte: jeder Eintrag eine Karte. Der Kartenrahmen ist ein innerer Schatten, kein `border`, damit der Farbstrich pixelgenau bleibt (`tests/verlauf-strich.mjs`). Schriftgröße des Namens nicht fest setzen, die App passt sie bei langen Namen selbst an.
- Patientenliste: Kopfzeile ausgeblendet, sortiert wird über den Knopf `#pt-sort` (`ptSortMenu`): ID, Name, Geburtsdatum, Erstellt am; ab 700 px dort auch die Spalte „Erstellt am“.
- Rechnungsliste: jede Rechnung eine Karte, der Rahmen um Storno und Original liegt außen um beide Karten (`invPairFrames`).

## Design vereinheitlicht (2026-12-29-g)
- Listenseiten (Zahlungen, Leistungen, Vorlagen, Nachrichten, Webformulare, Lager, Textbausteine) wie Patienten und Rechnungen: Seite ohne Fläche, jede Zeile eine weiße Karte. Bei Tabellen liegt die Karte an der Zeile (`tr`, `clip-path`), damit ausgeblendete Spalten keine Rolle spielen. Zeilen innerhalb einer weißen Karte (Startseite, To-Dos, Sicherung, Statistik) behalten die hellblaue Fläche.
- Alle Umschalter (`.seg`) sind Pillen-Reiter, die Dringlichkeit im To-Do-Filter behält ihre Farbe.
- Hinweise in der Akte (`#a-flagcard`, `#a-flagpop`) in den zarten Farben der Patientenliste.
- Dialogtitel ohne Balken und in mittlerer Schriftstärke; der Farbbalken im Termin zeigt die Terminfarbe und bleibt.
- Kartenecken einheitlich 10 px, Rahmen um Storno und Original 13 px.

## Rückmeldungen zum Design vom Handy (2026-12-29-h)
- Untere Leiste nur mit Symbolen (Namen als `aria-label`), Logo größer, Info-Knopf (Legende) nur noch im Kalender.
- To-Dos ohne farbige Fläche, die Dringlichkeit zeigt das Label.
- Rechnungen und Zahlungen: zwei Titel (`.fin-t`) zum Wechseln. Farbstriche und Farbpunkte der Zahlungsarten entfallen.
- Zahlungen: Monat hinter dem Filter-Knopf `#zl-flt` (`zlPerMenu`), der gewählte Zeitraum steht neben „Einnahmen“.
- Zahlungen: kein €-Knopf mehr bei offenen Posten, ein Tipp auf „Offen“ bzw. den Betrag erfasst die Zahlung. Leistungen: keine Farbstriche, der Gruppenpunkt bleibt.
- Rechnungen und Zahlungen ohne Spaltenzeile. Sortieren (Nummer, Patient, Betrag) und Versandfilter liegen im Filter-Menü der Rechnungen.
- Feine Schrift in der ganzen App (nur `@media screen`): normal 300, Knöpfe und Chips 400, Namen, Titel und Beträge 500.

## Patientenakte einzeilig (2026-12-29-i)
- Akte: nur Termin und Dokumentation sind ausgeklappt, alle anderen Einträge sind eine Zeile (Pfeil rechts); Antippen klappt auf, bei Dokumenten öffnet der zweite Tipp die Datei.
- Farbstrich mit Abstand zum Kartenrand, Symbol und Uhrzeit mittig, Filter-Symbole ohne Fläche, Aktionen oben gleich breit.
- Anlagen als weiße Karten wie die Akte, Formulare und Finanzen einzeilig. Terminfenster ohne Farbstreifen links.

## Symbole in der Akte (2026-12-30-a)
- Reihenfolge je Zeile: Uhrzeit, Kategorie-Symbol, Farbstrich; in festen Spalten untereinander, in Akte und Anlagen gleich. Medikamente haben das Pillen-Symbol jetzt in der Spalte und das Wort „Medikament“ als Beschriftung.

## Rückmeldungen vom Tablet (2026-12-31-a)
- Touch-Geräte: Akte-Aktionen stehen auch am Tablet hochkant unter dem Namen; hochkant bleiben Reiter und Filter darunter stehen.
- Quer: Menü „Mehr“ fest links unter der Namensleiste (war abgeschnitten). Gegen das Hängenbleiben beim Scrollen: Spalten geben das Wischen an die Seite weiter, eine verrutschte Seite wird zurückgesetzt. Der Fehler ließ sich im Testbrowser nicht nachstellen.
- Datumszeilen ohne Pfeil (Antippen klappt weiter ein), Tage enger. Knopf „Rezept“ bündig in der Überschriftzeile.
