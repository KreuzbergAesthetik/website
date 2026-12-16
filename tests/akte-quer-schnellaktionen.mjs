import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Akte quer (Tablet, Handy): Die Schnellaktionen (Dokumentation, Termin, Rechnung, Mehr) mit Beschriftung sitzen wie im Hochformat in der Namensleiste.
// Am Computer mit Maus bleibt die schwebende Leiste. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
const fall = async (w, h, touch) => {
  const context = await browser.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {}; document.querySelectorAll('.toast,#bk-bar,#cu-tag').forEach(x => x.remove());
    patients.length = 0; patients.push({ id: 'qs1', nr: 5, anrede: 'Frau', vorname: 'Erika', nachname: 'Mustermann', dob: '01.02.1990', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now() });
    events.length = 0; FLC = null; viewAkte(patients[0]); await wait(700);
    const f = document.querySelector('.a-fab'), top = document.querySelector('.a-top'), out = { inTop: f.classList.contains('in-top') && f.parentNode === top };
    const rt = top.getBoundingClientRect(), fr = f.getBoundingClientRect();
    out.imKopf = fr.left >= rt.left - 1 && fr.right <= rt.right + 1 && fr.top >= rt.top - 1 && fr.bottom <= rt.bottom + 1;
    const lb = [...f.querySelectorAll('.a-lb')].filter(x => getComputedStyle(x).display !== 'none' && x.getBoundingClientRect().width > 0).map(x => x.textContent.trim());
    out.beschriftungen = lb.join('|');
    return out;
  });
  await context.close(); return r;
};
try {
  for (const [w, h] of [[1280, 800], [1024, 700], [844, 390]]) {
    const r = await fall(w, h, true);
    assert.equal(r.inTop, true, 'quer ' + w + ': Schnellaktionen nicht in der Namensleiste ' + JSON.stringify(r));
    assert.equal(r.imKopf, true, 'quer ' + w + ': Schnellaktionen ragen aus der Namensleiste ' + JSON.stringify(r));
    assert.match(r.beschriftungen, /Dokumentation\|Termin\|Rechnung\|Mehr/, 'quer ' + w + ': Beschriftungen ' + JSON.stringify(r));
  }
  const pc = await fall(1280, 800, false);
  assert.equal(pc.inTop, false, 'Computer mit Maus: Leiste bleibt schwebend');
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Akte quer Schnellaktionen OK (Tablet, Handy quer in der Namensleiste, Computer unverändert)');
} finally { await browser.close(); }
