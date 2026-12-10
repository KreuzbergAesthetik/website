import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Import ohne ZIP: eine Akte als PDF (Nachname, Vorname.pdf) mit losen Dateien öffnet den Einlese-Dialog wie eine ZIP; mehrere Akten einzeln; andere Dateien werden weiter abgelehnt.
// Die Inhalte sind erfunden (leere PDF), geprüft wird der Weg bis zum Einlesen.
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
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), meldungen = [];
    window.alert = m => { if (!/Vorlagen wurden angelegt/.test(String(m))) meldungen.push(String(m)); };
    const pdf = n => new File(['%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF'], n, { type: 'application/pdf' });
    const png = n => new File([new Uint8Array([137, 80, 78, 71])], n, { type: 'image/png' });
    const fire = fl => { const dt = new DataTransfer(); fl.forEach(f => dt.items.add(f)); const inp = document.getElementById('pimp-file'); inp.files = dt.files; importPatienten(inp); };
    const info = () => document.getElementById('bi-info').textContent, offen = () => document.getElementById('modal-bimp').classList.contains('active');
    // eine Akte mit losem Bild
    fire([pdf('Muster, Max.pdf'), png('12_vorher.png')]); await wait(2500);
    out.eineAkte = offen() && /^1 Akte ausgewählt/.test(info()) && /Bilder und Dokumente werden mit eingelesen/.test(info()) && !meldungen.length && bi.files.length === 1 && bi.files[0].loose.length === 2;
    biClose(); await wait(100);
    // mehrere Akten: einzeln, mit Hinweis wenn Zusatzdateien dabei sind
    fire([pdf('Muster, Max.pdf'), pdf('Beispiel, Eva.pdf'), png('x.png')]); await wait(500);
    out.mehrere = offen() && /^2 Akten ausgewählt/.test(info()) && bi.files.every(f => f.loose.length === 1) && meldungen.some(m => /mehrere Akten/.test(m));
    // Einlesen läuft über denselben Weg wie bei der ZIP (leere PDF enthält keine Akte, also Fehlermeldung statt Absturz)
    document.getElementById('bi-go').click(); await wait(2500);
    out.lauf = /mit Fehler/.test(document.getElementById('bi-status').textContent) && /Muster, Max\.pdf/.test(document.getElementById('bi-log').textContent);
    biClose(); await wait(100); closeModal('modal-bimp');
    // Andere Dateien bleiben abgelehnt
    meldungen.length = 0; fire([png('foto.png')]); await wait(300);
    out.abgelehnt = meldungen.length === 1 && /Akte als PDF/.test(meldungen[0]) && !offen();
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Import ohne ZIP: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Import ohne ZIP OK (eine Akte mit losen Dateien, mehrere Akten einzeln, Fehlerweg, andere Dateien abgelehnt)');
} finally { await browser.close(); }
