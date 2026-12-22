import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Teilen an die App ist abgeschaltet: Kein geteiltes Foto darf (auch nicht kurz) unverschlüsselt im Zwischenspeicher landen.
// Ältere installierte Fassungen schicken trotzdem noch Fotos an ./share-target. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', err => pageErrors.push(String(err?.stack || err)));

try {
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForSelector('#al-pw2', { state: 'visible', timeout: 10000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!');
  await page.fill('#al-pw2', 'CiAppPasswort-123!');
  await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true, null, { timeout: 15000 });
  const mf = await page.evaluate(async () => (await fetch('./manifest.webmanifest', { cache: 'no-store' })).json());
  assert.equal(mf.share_target, undefined, 'App steht noch im Teilen-Menü');

  await page.evaluate(() => { alSessSet(false); });
  // Die App meldet den Service Worker nur über https an, im Test hier von Hand
  await page.evaluate(() => navigator.serviceWorker.register('sw.js').then(() => true));
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 20000 });

  // Foto so abschicken, wie es das Teilen-Menü einer älteren Installation tut
  await page.evaluate(() => {
    const f = document.createElement('form'); f.method = 'POST'; f.enctype = 'multipart/form-data'; f.action = './share-target'; f.id = 'tst-share';
    const i = document.createElement('input'); i.type = 'file'; i.name = 'bilder'; i.id = 'tst-file'; f.appendChild(i); document.body.appendChild(f);
  });
  await page.setInputFiles('#tst-file', { name: 'Probe.png', mimeType: 'image/png', buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]) });
  await Promise.all([page.waitForURL(/teilen=aus/, { timeout: 15000 }), page.evaluate(() => document.getElementById('tst-share').submit())]);
  await page.waitForSelector('#al-pw', { state: 'visible', timeout: 10000 });
  const gesperrt = await page.evaluate(async () => (await (await caches.open('ka-eingang')).keys()).length);
  assert.equal(gesperrt, 0, 'Geteiltes Foto liegt im Zwischenspeicher');

  // Nach dem Entsperren: Hinweis, Adresse bereinigt, weiterhin nichts gespeichert
  await page.fill('#al-pw', 'CiAppPasswort-123!');
  await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  await page.waitForFunction(() => /Teilen an die App ist abgeschaltet/.test(document.body.innerText), null, { timeout: 10000 });
  assert.equal(await page.evaluate(() => location.search), '', 'Adresse nicht bereinigt');
  assert.equal(await page.evaluate(async () => (await (await caches.open('ka-eingang')).keys()).length), 0, 'Foto nach dem Entsperren im Zwischenspeicher');
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Teilen abgeschaltet OK (nicht im Teilen-Menü, nichts gespeichert, Hinweis nach dem Entsperren)');
} finally {
  await browser.close();
}
