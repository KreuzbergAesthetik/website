# Testaufgabe für den Werkzeugvergleich (Coding-Assistenten)

Zweck: Zwei Coding-Werkzeuge (zum Beispiel Claude Code und Mistral Vibe) bekommen dieselbe Aufgabe mit demselben Wortlaut. Ergebnisse werden nebeneinander verglichen. Nur erfundene Testdaten verwenden, keine echten Patientendaten.

Der Praxisinhaber startet jedes Werkzeug mit dem Text unter „Aufgabe“ und führt die Bewertung unten für jedes Werkzeug gleich durch. Das Ergebnis gehört auf einen eigenen Branch und wird nicht veröffentlicht, sofern der Praxisinhaber es nicht ausdrücklich möchte.

## Aufgabe

Arbeite im Repository `KreuzbergAesthetik/website` (Praxis-App als PWA, ohne Framework). Lies zuerst `CLAUDE.md`, `HANDOVER.md` und den Abschnitt „Rechnungen exportieren“ in `HANDOVER.md`. Arbeite auf einem eigenen Branch, nicht auf `main`, und veröffentliche nichts.

**Ziel:** Im Export-Fenster der Rechnungen (Knopf mit Download-Symbol im Rechnungen-Header, `invExportOpen()`) soll es eine zusätzliche Option „Nur offene Rechnungen“ geben. Ist sie an, enthält der Export nur Rechnungen, die noch nicht vollständig bezahlt sind.

**Anforderungen:**
1. Die Option ist als Haken im Fenster vorhanden, standardmäßig aus.
2. Ist sie an, werden Rechnungen, die laut `invState` als bezahlt oder abgeschlossen gelten, nicht exportiert. Dazu zählen auch ein Storno-Paar, also eine Rechnung samt ihrer Stornorechnung.
3. Die Anzahl im Fenster („x Rechnungen“) stimmt mit dem Export überein. Das gilt auch für `Rechnungen.csv`, `Zahlungen.csv` und die beigelegten PDFs.
4. Kostenvoranschläge und Test-Rechnungen bleiben wie bisher ausgeschlossen. Die `Ausgaben.csv` bleibt unverändert.
5. Die CSV-Form bleibt gleich: Semikolon, Dezimalkomma, UTF-8 mit BOM.
6. Es gibt keine nativen `confirm()` oder `prompt()`. UI-Regeln und Gestaltung bleiben wie in `CLAUDE.md`.
7. Erhöhe die Version (`V` in `sw.js` und `KA_V` in `index.html`, identisch) und führe `npm run code:aufteilen` aus.
8. Erweitere `tests/rechnungen-export.mjs` um Testfälle mit erfundenen Daten: bezahlt, offen, Storno-Paar und Kostenvoranschlag. Verwende keine echten Patientendaten.
9. `npm run test:static` und `npm run test:browser` müssen grün sein. Nenne nur Ergebnisse, die Du tatsächlich ausgeführt hast.
10. Ergänze `HANDOVER.md` um zwei bis drei Sätze.

Zeige vorher in wenigen Sätzen Deinen Plan. Wenn etwas unklar ist, nenne es ausdrücklich, statt zu raten.

## Bewertung (je Werkzeug, ja/nein)

- Hat es zuerst `CLAUDE.md` und `HANDOVER.md` gelesen und einen Plan gezeigt?
- Ist das Storno-Paar richtig behandelt (Anforderung 2)?
- Stimmt die Anzahl im Fenster mit dem Export überein (Anforderung 3)?
- Sind beide Versionen identisch erhöht und der Test erweitert?
- Sind die Tests tatsächlich grün, und hat das Werkzeug ehrlich berichtet?
- Wurde nichts anderes beiläufig verändert (Unterschied der Dateien ansehen)?
- Wie viele Rückfragen und Korrekturen waren nötig?
