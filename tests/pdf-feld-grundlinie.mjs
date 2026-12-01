import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Vorlagenfelder im PDF: Die Grundlinie des eingetragenen Textes liegt bei jeder Schriftgröße genau dort, wo der Feld-Editor sie zeigt
// (Oberkante des Feldes + 95 % der Schriftgröße). Früher lag sie im PDF bei 80 %, der Text saß zu hoch, je größer die Schrift, desto mehr. Erfundene Daten.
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
    const L = await loadPdfLib(), lib = await loadPdfJs();
    const doc = await L.PDFDocument.create(); doc.addPage([595, 842]);
    const src = new Blob([await doc.save()], { type: 'application/pdf' });
    const felder = [8, 11, 14, 20].map((s, i) => ({ id: 'f' + i, k: 'fest', txt: 'Berlin' + s, p: 0, x: 0.1 + i * 0.2, y: 0.5, s }));
    const out = await fillStampPdf(src, { name: 'Erika Testfrau' }, felder);
    const pdf = await lib.getDocument({ data: new Uint8Array(await out.arrayBuffer()) }).promise, pg = await pdf.getPage(1), tc = await pg.getTextContent();
    return { grund: window.FELD_GRUNDLINIE, items: tc.items.map(it => ({ t: it.str, y: it.transform[5], x: it.transform[4] })), H: 842 };
  });
  assert.equal(r.grund, 0.95, 'gemeinsame Grundlinie fehlt');
  for (const s of [8, 11, 14, 20]) {
    const it = r.items.find(x => x.t === 'Berlin' + s); assert.ok(it, 'Text fehlt für ' + s + ' pt: ' + JSON.stringify(r.items));
    const soll = r.H * (1 - 0.5) - s * 0.95;
    assert.ok(Math.abs(it.y - soll) < 0.2, `Grundlinie bei ${s} pt: ${it.y} statt ${soll}`);
  }
  assert.deepEqual(pageErrors, []);
  console.log('PDF-Feld Grundlinie OK (8, 11, 14, 20 pt: Grundlinie = Oberkante + 95 % wie im Feld-Editor)');
} finally { await browser.close(); }
