import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Akte quer am Tablet: Auch beim Bearbeiten einer Kachel (Wiedervorstellung, Notiz, Anschrift) bleibt der linke Bereich in seiner Breite,
// nichts wird rechts abgeschnitten und es gibt keinen waagerechten Bildlauf. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 960, height: 600 }, hasTouch: true });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    patients.length = 0; const p = { id: 'k1', nr: 1, anrede: 'Frau', vorname: 'Erika', nachname: 'Musterfrau', dob: '06.09.1992', telefon: '+49 170 0000000', email: 'erika@example.org', adresse: 'Teststraße 33\n10999 Berlin', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now() };
    patients.push(p); FLC = null; viewAkte(p); await new Promise(r => setTimeout(r, 500));
    const out = {};
    for (const k of ['', 'wiedervorstellung', 'notizen', 'adresse']) {
      tileEdit = k; stammEdit = false; renderHead(); await new Promise(r => setTimeout(r, 250));
      const sc = document.querySelector('.a-sidecol'), w = sc.getBoundingClientRect();
      const ueber = [...sc.querySelectorAll('.a-tile, .a-tile .btn, .a-tile input, .a-tile textarea')].filter(e => e.getBoundingClientRect().right > w.right - 4).length;
      out[k || 'ohne'] = { sw: sc.scrollWidth, cw: sc.clientWidth, ueber };
    }
    return out;
  });
  for (const [k, v] of Object.entries(r)) { assert.ok(v.sw <= v.cw + 1, `Linker Bereich zu breit bei „${k}“: ${JSON.stringify(v)}`); assert.equal(v.ueber, 0, `Element ragt rechts hinaus bei „${k}“`); }
  assert.deepEqual(pageErrors, []);
  console.log('Akte-Kacheln Rand OK (Wiedervorstellung, Notiz, Anschrift im Querformat)');
} finally { await browser.close(); }
