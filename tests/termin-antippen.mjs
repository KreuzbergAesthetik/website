import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Zeitleiste in der Akte, Termin: Antippen öffnet die Dokumentation (nicht die Termin-Maske, nicht den Kalender); Anhänge antippen öffnet sie nicht. Die Termin-Maske gehört in den Kalender.
// Der Knopf bei „Anhang“ ist ein Menü (⋯, kein Stift). In Anhangs-Zeilen steht die Vorschau ganz rechts oben, links davon das Menü. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 420, height: 900 }, isMobile: true, hasTouch: true });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {}; document.querySelectorAll('.toast,#bk-bar,#cu-tag').forEach(x => x.remove());
    const L = await loadPdfLib(), doc = await L.PDFDocument.create(); doc.addPage([300, 300]); await fPut('t1', 'Anamnese_Probe_mit_langem_Namen.pdf', new Blob([await doc.save()], { type: 'application/pdf' }));
    const now = Date.now(), D = 864e5, p = { id: 'tp1', nr: 1, anrede: 'Frau', vorname: 'Erika', nachname: 'Terminprobe', dob: '01.02.1990', medikation: [], doku: [], bilder: [], erstellt: now - 9 * D, log: [],
      dokumente: [{ id: 't1', ts: now - 3 * D, name: 'Anamnese_Probe_mit_langem_Namen.pdf', kat: 'Sonstiges', zu: 'e55' }] };
    patients.length = 0; patients.push(p); events.length = 0;
    events.push({ id: 55, patientId: 'tp1', patient: 'x', date: iso(new Date(now - 3 * D)), time: '14:00', dauer: 30, title: 'Erfundener Termin', typ: 'Behandlung', dok: { befund: 'Erfundener Befund', behandlung: 'Erfundene Behandlung' } });
    FLC = null; viewAkte(p); await wait(900);
    const tv = () => document.getElementById('modal-tview').classList.contains('active'), dk = () => document.getElementById('modal-dok') && document.getElementById('modal-dok').classList.contains('active');
    const schliessen = () => { closeModal('modal-tview'); try { closeModal('modal-dok'); } catch (x) {} };
    const karte = document.querySelector('.tl-item.tl-termin');
    out.karteDa = !!karte;
    // Menü statt Stift
    const ab = karte.querySelector('.tl-att .md-dots'); out.menueKnopf = !!ab && ab.textContent === '⋯' && !karte.querySelector('.tl-att .md-edit');
    // Antippen: Beschriftung, Zusammenfassung, freie Fläche
    const klick = el => { el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); };
    klick(karte.querySelector('.tl-label')); await wait(250); out.labelOeffnetDoku = dk() && !tv() && document.querySelector('.tab-content.active').id !== 'tab-kalender'; schliessen(); await wait(100);
    klick(karte.querySelector('.tl-first') || karte.querySelector('.tl-body > div:nth-child(2)')); await wait(250); out.zusammenfassungOeffnetDoku = dk() && !tv(); schliessen(); await wait(100);
    klick(karte.querySelector('.tl-body')); await wait(250); out.flaecheOeffnetDoku = dk() && !tv(); schliessen(); await wait(100);
    // Anhang antippen öffnet die Übersicht nicht
    klick(karte.querySelector('.md-doc .md-nm')); await wait(200); out.anhangNichtUebersicht = !tv() && !dk(); schliessen();
    klick(ab); await wait(150); out.menueOeffnet = /Dokument hinzufügen|Alle einem anderen Eintrag zuordnen/.test((document.getElementById('tl-menu') || {}).textContent || ''); document.getElementById('tl-menu').style.display = 'none';
    // Touch: Antippen der Uhrzeit/des Symbols links öffnet die Übersicht nicht (zeigt die Schnellaktionen)
    if (!window.matchMedia('(any-hover:hover)').matches) { klick(karte.querySelector('.tl-date')); await wait(200); out.linksNichtUebersicht = !tv() && !dk(); schliessen(); } else out.linksNichtUebersicht = true;
    // Anordnung der Anhangs-Zeile: Vorschau ganz rechts oben, Menü links davon
    const md = karte.querySelector('.md-doc'), th = md.querySelector('.md-ic').getBoundingClientRect(), dots = md.querySelector('.md-l2 .md-dots').getBoundingClientRect(), row = md.getBoundingClientRect(), nm = md.querySelector('.md-nm').getBoundingClientRect();
    out.vorschauRechts = row.right - th.right < 14 && th.left > nm.left;
    out.vorschauOben = th.top - row.top < 10;
    out.menueNebenVorschau = dots.right <= th.left + 1 && th.left - dots.right < 40;
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Termin antippen: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Termin antippen OK (Übersicht, Menü statt Stift, Vorschau rechts oben mit Menü daneben)');
} finally { await browser.close(); }
