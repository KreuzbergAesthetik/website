import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Zeitleiste: Tippen auf die Datumszeile klappt den Tag ein (nur Datum und Anzahl), noch einmal tippen klappt ihn wieder auf. Andere Tage bleiben offen. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  await page.evaluate(async () => {
    patients.length = 0; events.length = 0; const D = 86400000, now = new Date(2026, 10, 20, 12).getTime();
    const p = { id: 'z1', nr: 1, anrede: 'Herr', vorname: 'Max', nachname: 'Muster', dob: '13.01.1992', medikation: [], doku: [], dokumente: [], bilder: [], erstellt: now - 9 * D,
      log: [{ ts: now, type: 'notiz', text: 'Notiz A' }, { ts: now - 1000, type: 'mail', text: 'Mail A' }, { ts: now - 3 * D, type: 'notiz', text: 'Notiz B' }, { ts: now - 3 * D - 5000, type: 'rezept', text: 'Rezept B' }, { ts: now - 3 * D - 9000, type: 'mail', text: 'Mail B' }] };
    patients.push(p); FLC = null; viewAkte(p); await new Promise(r => setTimeout(r, 500));
  });
  const state = () => page.evaluate(() => [...document.querySelectorAll('.tl-dg')].map(g => ({ zu: g.classList.contains('tl-zu'), sicht: [...g.querySelectorAll(':scope > .tl-item')].filter(i => i.offsetHeight > 0).length, n: getComputedStyle(g.querySelector('.tl-dh-n')).display !== 'none' ? g.querySelector('.tl-dh-n').textContent : '' })));
  let s = await state();
  assert.deepEqual(s.map(x => x.sicht), [2, 3, 1], 'Anfangs alle Tage offen: ' + JSON.stringify(s));
  await page.locator('.tl-dh').nth(1).click();
  s = await state();
  assert.deepEqual(s.map(x => x.sicht), [2, 0, 1], 'Tag nicht eingeklappt: ' + JSON.stringify(s));
  assert.equal(s[1].n, '3 Einträge'); assert.equal(s[0].n, '');
  assert.equal(await page.locator('.tl-dh').nth(1).getAttribute('aria-expanded'), 'false');
  // Zustand bleibt beim Neuzeichnen der Zeitleiste erhalten
  await page.evaluate(() => renderVerlauf()); s = await state(); assert.equal(s[1].sicht, 0, 'Zustand nach Neuzeichnen verloren');
  await page.locator('.tl-dh').nth(1).click();
  s = await state(); assert.deepEqual(s.map(x => x.sicht), [2, 3, 1], 'Tag nicht wieder aufgeklappt: ' + JSON.stringify(s));
  assert.deepEqual(pageErrors, []);
  console.log('Zeitleiste einklappen OK (Datumszeile, Anzahl, Neuzeichnen, Aufklappen)');
} finally { await browser.close(); }
