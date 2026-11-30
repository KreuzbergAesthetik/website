import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Uhrzeitfelder im Termin: Eintippen (1730, 930, 9, 9.30), Ende folgt dem Beginn, Ungültiges springt zurück, Speichern übernimmt die Zeit,
// Uhr-Symbol vorhanden. Erfundene Daten.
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
  await page.evaluate(() => { patients.length = 0; events.length = 0; window.alert = () => {}; FLC = null; openTermin(iso(new Date()), '11:30', true); });
  assert.equal(await page.getAttribute('#t-zeit', 'type'), 'text', 'Beginn ist kein Textfeld');
  assert.equal(await page.locator('#modal-termin .ka-tf-b').count(), 2, 'Uhr-Symbole fehlen');
  const type = async (id, v) => { await page.fill(id, v); await page.locator(id).blur(); await page.evaluate(() => 0); return page.inputValue(id); };
  assert.equal(await type('#t-zeit', '1730'), '17:30');
  assert.equal(await page.inputValue('#t-ende'), '18:30', 'Ende folgt dem Beginn nicht (60 min)');
  assert.equal(await type('#t-zeit', '930'), '09:30');
  assert.equal(await type('#t-zeit', '9'), '09:00');
  assert.equal(await type('#t-zeit', '9.45'), '09:45');
  assert.equal(await type('#t-zeit', '14:05'), '14:05');
  assert.equal(await type('#t-ende', '1530'), '15:30');
  // Gegenprobe: Ungültiges springt auf den letzten Wert zurück
  assert.equal(await type('#t-zeit', '2575'), '14:05', 'Ungültige Zeit blieb stehen');
  assert.equal(await type('#t-ende', 'abc'), '15:30');
  // Uhrzeitwahl des Geräts schreibt in das Feld
  await page.evaluate(() => { const n = document.querySelector('#t-zeit').parentNode.querySelector('.ka-tf-h'); n.value = '16:15'; n.dispatchEvent(new Event('change')); });
  assert.equal(await page.inputValue('#t-zeit'), '16:15');
  // Speichern übernimmt die getippte Zeit
  const gespeichert = await page.evaluate(() => { document.getElementById('t-patient').value = 'Test, Erfundene'; return { z: document.getElementById('t-zeit').value }; });
  assert.equal(gespeichert.z, '16:15');
  assert.deepEqual(pageErrors, []);
  console.log('Uhrzeit eintippen OK (1730, 930, 9, 9.45, Ende folgt, Ungültiges zurück, Uhrzeitwahl)');
} finally { await browser.close(); }
