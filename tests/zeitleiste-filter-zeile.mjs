import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Zeitleiste: Filter-Symbole füllen die ganze Zeile (gleichmäßig verteilt); im Querformat steht die Beschriftung dabei, wenn alles passt,
// sonst nur die Symbole (schmales Querformat, Handy hochkant). Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
async function pruefe(vp, extra) {
  const context = await browser.newContext({ viewport: vp, ...extra });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    window.alert = () => {}; patients.length = 0; events.length = 0; const now = Date.now();
    const p = { id: 'f1', nr: 1, anrede: 'Herr', vorname: 'Max', nachname: 'Muster', dob: '13.01.1992', medikation: [], doku: [{ ts: now - 6000, text: 'Erfundene Behandlung' }], bilder: [], erstellt: now - 864e6,
      log: [{ ts: now - 1000, type: 'notiz', text: 'Notiz A' }, { ts: now - 2000, type: 'rezept', text: 'Rezept A' }, { ts: now - 4000, type: 'mail', text: 'Mail A' }],
      dokumente: [{ id: 'dx', ts: now - 5000, name: 'Anamnese_Test.pdf', kat: 'Sonstiges' }] };
    events.push({ id: 'e1', patientId: 'f1', patient: 'x', date: iso(new Date(now - 7000)), time: '09:00', dauer: 30, title: 'Erfundener Termin', typ: 'Behandlung' });
    patients.push(p); FLC = null; viewAkte(p); await new Promise(r => setTimeout(r, 900));
    const sl = document.getElementById('a-audit-filter'), chips = [...sl.querySelectorAll('.tl-fbtn')].map(b => b.getBoundingClientRect()), cr = sl.getBoundingClientRect();
    const gaps = chips.slice(1).map((c, i) => Math.round(c.left - chips[i].right));
    return { lbl: sl.classList.contains('lbl'), n: chips.length, ueber: sl.scrollWidth > sl.clientWidth + 1, gaps, textSichtbar: getComputedStyle(sl.querySelector('.tl-fl')).display !== 'none', ende: Math.round(cr.right - [...sl.children].pop().getBoundingClientRect().right) };
  });
  await context.close(); return r;
}
try {
  const breit = await pruefe({ width: 1280, height: 700 });
  assert.ok(breit.n >= 5 && breit.lbl && breit.textSichtbar, 'Breites Querformat: keine Beschriftung ' + JSON.stringify(breit));
  assert.ok(!breit.ueber, 'Breites Querformat: Zeile läuft über');
  assert.ok(breit.gaps.every(g => g >= 12) && Math.max(...breit.gaps) - Math.min(...breit.gaps) <= 14, 'Abstände nicht gleichmäßig: ' + breit.gaps);
  const schmal = await pruefe({ width: 915, height: 412 });
  assert.ok(!schmal.lbl && !schmal.textSichtbar && !schmal.ueber, 'Schmales Querformat: nur Symbole erwartet ' + JSON.stringify(schmal));
  const handy = await pruefe({ width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  assert.ok(!handy.lbl && !handy.ueber && handy.gaps.every(g => g >= 8), 'Handy hochkant: nur Symbole, verteilt ' + JSON.stringify(handy));
  assert.deepEqual(pageErrors, []);
  console.log('Zeitleiste Filter-Zeile OK (verteilt, Beschriftung nur im breiten Querformat)');
} finally { await browser.close(); }
