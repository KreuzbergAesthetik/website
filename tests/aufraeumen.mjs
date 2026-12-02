import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Aufräum-Version (kurzfristig, nur zum Löschen von Testdaten): gesperrte Rechnungen samt Storno-Partner und PDF, Termine, Dokumentation,
// Verlaufseinträge, Produktbuchungen und Dateien lassen sich endgültig löschen; ohne den Schalter bleiben die Sperren. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {}; let gefragt = 0; window.kaConfirm = async () => { gefragt++; return true; };
    out.markeDa = KA_AUFRAEUMEN === true && !!document.getElementById('cu-tag') && /Aufräum-Version/.test(kaVersion());
    const L = await loadPdfLib(), doc = await L.PDFDocument.create(); doc.addPage([300, 300]); const bl = async () => new Blob([await doc.save()], { type: 'application/pdf' });
    const now = Date.now(), D = 864e5;
    const p = { id: 'a1', nr: 1, anrede: 'Frau', vorname: 'Erika', nachname: 'Aufraeum', dob: '01.02.1990', medikation: [], doku: [{ ts: now - 3 * D, text: 'Erfundene Dokumentation' }], bilder: [], erstellt: now - 9 * D,
      log: [{ ts: now - 2 * D, type: 'notiz', text: 'Notiz A' }, { ts: now - D, type: 'rezept', text: 'Rezept A' }], dokumente: [] };
    await fPut('f1', 'Anlage.pdf', await bl()); await fPut('f1v', 'Anlage-alt.pdf', await bl()); await fPut('f2', 'Rechnung-2026-00001.pdf', await bl()); await fPut('f3', 'Behandlung.pdf', await bl());
    p.dokumente.push({ id: 'f1', ts: now - D, name: 'Anlage.pdf', kat: 'Sonstiges' }, { id: 'f1v', ts: now - D, name: 'Anlage-alt.pdf', kat: 'Sonstiges', vonDok: 'f1', hiddenFromView: true },
      { id: 'f2', ts: now - D, name: 'Rechnung-2026-00001.pdf', kat: 'Sonstiges' }, { id: 'f3', ts: now - D, name: 'Behandlung.pdf', kat: 'Sonstiges', zu: 'e77' });
    patients.length = 0; patients.push(p); events.length = 0; events.push({ id: 77, patientId: 'a1', patient: 'x', date: iso(new Date(now - 4 * D)), time: '09:00', dauer: 30, title: 'Erfundener Termin', typ: 'Behandlung' });
    invoices.length = 0; invoices.push({ id: 'i1', pid: 'a1', name: 'Erika Aufraeum', nr: '2026-00001', created: now - 5 * D, date: iso(new Date(now - 5 * D)), total: 100, items: [], payments: [{ amount: 100, date: iso(new Date()) }], paid: true, sentAt: now - 5 * D, storniert: true, stornoRef: '2026-00002' },
      { id: 'i2', pid: 'a1', name: 'Erika Aufraeum', nr: '2026-00002', created: now - 4 * D, date: iso(new Date(now - 4 * D)), total: -100, items: [], payments: [], stornoFor: '2026-00001', sentAt: now - 4 * D });
    lager.verbrauch = lager.verbrauch || []; lager.verbrauch.push({ id: 'v1', pid: 'a1', ts: now - 2 * D, name: 'Probe', menge: 1 });
    FLC = null; persist(); viewAkte(p); await wait(800);
    const stand = () => ({ rech: invoices.length, ev: events.length, dok: p.doku.length, log: p.log.length, files: p.dokumente.map(x => x.id).join(','), verb: lager.verbrauch.filter(v => v.pid === 'a1').length });
    // Gesperrte Rechnung samt Storno-Partner und Rechnungs-PDF
    const rec = it => ({ t: it.t, ...it });
    const items = () => [...document.querySelectorAll('.tl-item')].length;
    await cuDelete({ t: 'rechnung', k: now - 5 * D, inv: invoices[0] }); await wait(100);
    let s = stand(); out.rechnungWeg = s.rech === 0 && !/f2/.test(s.files) && await fGet('f2') == null;
    // Termin samt Anhang
    await cuDelete({ t: 'termin', k: now - 4 * D, e: events[0] }); await wait(100);
    s = stand(); out.terminWeg = s.ev === 0 && !/f3/.test(s.files) && await fGet('f3') == null;
    // Dokumentation, Eintrag, Rezept, Produktbuchung
    await cuDelete({ t: 'doku', k: now - 3 * D, d: p.doku[0] }); await cuDelete({ t: 'notiz', k: now - 2 * D, l: p.log[0] }); await cuDelete({ t: 'rezept', k: now - D, l: p.log[0] }); await cuDelete({ t: 'verbrauch', k: now - 2 * D, v: lager.verbrauch.filter(v => v.pid === 'a1')[0] }); await wait(100);
    s = stand(); out.dokuLogVerbrauchWeg = s.dok === 0 && s.log === 0 && s.verb === 0;
    // Datei samt frueherer Fassung
    await cuDelete({ t: 'dokument', k: now - D, dd: p.dokumente.find(x => x.id === 'f1') }); await wait(100);
    s = stand(); out.dateiMitFassungWeg = !/f1/.test(s.files) && await fGet('f1') == null && await fGet('f1v') == null;
    out.nachgefragt = gefragt === 7;
    // Abbrechen löscht nichts
    p.log.push({ ts: now, type: 'notiz', text: 'bleibt' }); window.kaConfirm = async () => false; await cuDelete({ t: 'notiz', k: now, l: p.log[0] }); out.abbrechenBehaeltAlles = p.log.length === 1;
    // Menü der Zeitleiste enthält die Aktion
    window.kaConfirm = async () => true; renderVerlauf(); await wait(200);
    const zeile = [...document.querySelectorAll('.tl-item.tl-notiz')][0], qb = zeile && [...zeile.querySelectorAll('.tl-qb')].pop();
    if (qb) qb.dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(100);
    out.menueAktion = !!qb && /Endgültig löschen/.test((document.getElementById('tl-menu') || {}).textContent || '');
    // Löschknopf in der Rechnungsansicht: gesperrte (versendete) Rechnung wird gelöscht statt abgelehnt
    invoices.push({ id: 'i3', pid: 'a1', name: 'Erika Aufraeum', nr: '2026-00003', created: now, date: iso(new Date()), total: 50, items: [], payments: [], sentAt: now });
    viewInvId = 'i3'; await deleteInvoice(); await wait(100);
    out.ansichtLoeschen = !invoices.some(i => i.id === 'i3');
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Aufräumen: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Aufräum-Version OK (Rechnung mit Storno und PDF, Termin mit Anhang, Dokumentation, Einträge, Produktbuchung, Datei mit Fassung, Abbrechen)');
} finally { await browser.close(); }
