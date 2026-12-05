import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Akte → Anlagen → Dateien, Block „Formulare und Vorlagen“: Vorschläge (Patientenanmeldung, Anamnese, Terminerinnerung, Vorlagen …) lassen sich je Patient entfernen
// (rotes Papierkorb-Symbol links) und über „… wieder anzeigen“ zurückholen. Die Dateien selbst bleiben. Erfundene Daten.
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
    const now = Date.now(), D = 864e5, p = { id: 'vs1', nr: 1, anrede: 'Frau', vorname: 'Vera', nachname: 'Vorschlag', dob: '01.02.1990', medikation: [], doku: [], bilder: [], erstellt: now - 9 * D, log: [], dokumente: [] };
    patients.length = 0; patients.push(p); events.length = 0; FLC = null; persist(); viewAkte(p); await wait(700); setAkTab('anl'); setMedFilter('dok', ''); await wait(600);
    const zeilen = () => [...document.querySelectorAll('#a-unt .un-row')], titel = () => zeilen().map(x => x.querySelector('.un-t').textContent);
    const n0 = zeilen().length; out.mehrere = n0 >= 2 && titel().some(t => /anmeldung/i.test(t));
    out.jedeMitKnopf = zeilen().every(x => !!x.querySelector('.un-x'));
    const erste = titel()[0]; zeilen()[0].querySelector('.un-x').click(); await wait(200);
    out.weg = zeilen().length === n0 - 1 && !titel().includes(erste);
    out.gespeichert = Array.isArray(p.unAus) && p.unAus.length === 1;
    const zurueck = document.querySelector('#a-unt .un-back'); out.zurueckLink = !!zurueck && /1 entfernte/.test(zurueck.textContent);
    zurueck.click(); await wait(200);
    out.wieder = zeilen().length === n0 && titel().includes(erste) && !p.unAus.length;
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Vorschläge entfernen: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Vorschläge entfernen OK (Papierkorb je Zeile, wieder anzeigen)');
} finally { await browser.close(); }
