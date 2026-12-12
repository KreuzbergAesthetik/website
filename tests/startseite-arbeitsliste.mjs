import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Startseite als Arbeitsliste: Filter (Heute, Doku fehlt, Rechnung fehlt, To-Dos) mit Zählern, Status je Termin und grüner Knopf zum nächsten Schritt. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const wait = ms => new Promise(x => setTimeout(x, ms)); window.alert = () => {};
    const out = {}, D = 864e5, now = Date.now();
    const p = { id: 'a1', nr: 1, anrede: 'Frau', vorname: 'Anna', nachname: 'Beispiel', dob: '01.03.1980', allergien: '', medikation: [], doku: [], bilder: [], dokumente: [], erstellt: now - 90 * D };
    const q = { id: 'a2', nr: 2, anrede: 'Herr', vorname: 'Bernd', nachname: 'Muster', dob: '02.04.1975', allergien: '', medikation: [], doku: [], bilder: [], dokumente: [], erstellt: now - 90 * D };
    patients.length = 0; patients.push(p, q); events.length = 0; invoices.length = 0; todos.length = 0;
    events.push({ id: 11, patientId: 'a1', patient: 'x', date: iso(new Date(now - 3 * D)), time: '10:00', dur: 30, title: 'Alt', behandlung: 'Botulinumtoxin', typ: 'Behandlung' });
    events.push({ id: 12, patientId: 'a2', patient: 'x', date: iso(new Date(now - 2 * D)), time: '11:00', dur: 30, title: 'Alt2', behandlung: 'Hyaluronsäure', typ: 'Behandlung', dok: { befund: 'Erfundener Befund' } });
    events.push({ id: 13, patientId: 'a1', patient: 'x', date: iso(new Date()), time: '23:30', dur: 15, title: 'Heute', behandlung: 'Beratungsgespräch', typ: 'Behandlung' });
    FLC = null; switchTab('start'); renderHome(); await wait(200);
    const chips = () => [...document.querySelectorAll('#hm-filter .hm-fchip')].map(b => b.textContent);
    const rows = () => [...document.querySelectorAll('#hm-today .hm-row')];
    out.chips = chips(); out.heuteRows = rows().length;
    out.heuteTexte = rows()[0].textContent; out.heuteBtn = [...rows()[0].querySelectorAll('.hm-acts button')].map(b => b.textContent);
    [...document.querySelectorAll('#hm-filter .hm-fchip')].find(b => /^Doku fehlt/.test(b.textContent)).click(); await wait(100);
    out.dokuRows = rows().length; out.dokuBtn = rows().map(x => [...x.querySelectorAll('.hm-acts .btn-save')].map(b => b.textContent).join());
    [...document.querySelectorAll('#hm-filter .hm-fchip')].find(b => /^Rechnung fehlt/.test(b.textContent)).click(); await wait(100);
    out.rechRows = rows().length; out.rechBtn = rows().map(x => [...x.querySelectorAll('.hm-acts .btn-save')].map(b => b.textContent).join());
    // Dokumentieren: öffnet die Dokumentation des Termins
    [...document.querySelectorAll('#hm-filter .hm-fchip')].find(b => /^Doku fehlt/.test(b.textContent)).click(); await wait(100);
    rows()[0].querySelector('.btn-save').click(); await wait(500);
    out.dokOffen = document.getElementById('modal-dok') && document.getElementById('modal-dok').classList.contains('active');
    try { closeModal('modal-dok'); } catch (x) {} try { closeModal('modal-akte'); } catch (x) {}
    // Rechnung: öffnet die Rechnung zum Termin
    switchTab('start'); HM_F = 'rech'; renderHome(); await wait(100);
    const rb = rows().map(x => x.querySelector('.btn-save')).find(b => b && b.textContent === 'Rechnung'); rb.click(); await wait(500);
    out.rechOffen = document.getElementById('modal-invoice') ? document.getElementById('modal-invoice').classList.contains('active') : !!document.querySelector('.modal-overlay.active');
    return out;
  });
  assert.deepEqual(r.chips, ['Heute 1', 'Doku fehlt 1', 'Rechnung fehlt 2', 'To-Dos 0'], 'Zähler: ' + JSON.stringify(r.chips));
  assert.equal(r.heuteRows, 1); assert.deepEqual(r.heuteBtn, ['Akte'], 'Heute (noch nicht vorbei): nur Akte');
  assert.equal(r.dokuRows, 1); assert.deepEqual(r.dokuBtn, ['Dokumentieren']);
  assert.equal(r.rechRows, 2); assert.ok(r.rechBtn.every(t => t === 'Rechnung' || t === 'Dokumentieren'), JSON.stringify(r.rechBtn));
  assert.ok(r.dokOffen, 'Dokumentieren öffnet die Dokumentation nicht'); assert.ok(r.rechOffen, 'Rechnung öffnet sich nicht');
  assert.deepEqual(pageErrors, []);
  console.log('Startseite Arbeitsliste OK (Zähler, Filter, nächster Schritt je Termin)');
} finally { await browser.close(); }
