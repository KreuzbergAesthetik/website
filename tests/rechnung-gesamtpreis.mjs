import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Rechnung: Gesamtpreis festlegen. Alle Positionen (ohne Auslagen) werden mit demselben Faktor angepasst, Summe stimmt auf den Cent,
// Prozent-Rabatte laufen mit, Euro-Rabatte bleiben, nicht erreichbar → nichts geändert, Rückgängig. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1000, height: 900 } });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), meldungen = []; window.alert = m => { if (!/Vorlagen wurden angelegt/.test(String(m))) meldungen.push(String(m)); };
    let antwort = null; window.kaPrompt = async () => antwort;
    const p = { id: 'g1', nr: 1, anrede: 'Frau', vorname: 'Gesa', nachname: 'Gesamtpreis', dob: '01.02.1990', adresse: 'Musterstr. 1\n10999 Berlin', medikation: [], doku: [], bilder: [], erstellt: Date.now(), log: [], dokumente: [] };
    patients.length = 0; patients.push(p);
    const pos = (t, q, pr, x) => Object.assign({ type: 'pos', text: t, qty: q, price: pr, rate: '19', datum: '', note: '', rab: '' }, x || {});
    const neu = rows => { openInvoiceKind(p, 'rechnung'); invRows = rows; renderInvRows(); };
    const preise = () => invRows.filter(x => x.type !== 'rabatt').map(x => x.price);
    // 1) einfache Positionen: 100 + 200 = 300 → 150 = Faktor 0,5
    neu([pos('Probe A', '1', '100,00'), pos('Probe B', '1', '200,00')]); antwort = '150,00'; await invFestpreis();
    out.halbiert = invTotal() === 150 && preise().join('|') === '50|100' && /um -50 % angepasst/.test(meldungen[meldungen.length - 1]) && /150,00/.test(document.getElementById('inv-total').textContent);
    out.undoSichtbar = document.getElementById('inv-fix-undo').style.display === '';
    invFestpreisUndo(); out.undo = invTotal() === 300 && preise().join('|') === '100,00|200,00' && document.getElementById('inv-fix-undo').style.display === 'none';
    // 2) krumme Summe, Rest-Cent: Summe stimmt exakt
    neu([pos('Probe A', '1', '33,33'), pos('Probe B', '1', '66,67'), pos('Probe C', '1', '19,99')]); antwort = '123,45'; await invFestpreis();
    out.krumm = invTotal() === 123.45;
    // 3) Auslage bleibt, Prozent-Rabatt läuft mit
    neu([pos('Probe A', '1', '200,00'), pos('Auslage Material', '1', '40,00', { auslage: true }), pos('Probe B', '1', '100,00', { rab: '10', rabArt: 'pct' })]); antwort = '300,00'; await invFestpreis();
    out.auslageFest = invRows[1].price === '40,00' && invTotal() === 300 && numIn(invRows[0].price) < 200 && numIn(invRows[2].price) < 100;
    // 4) Euro-Rabatt-Zeile bleibt bestehen
    neu([pos('Probe A', '1', '200,00'), { type: 'rabatt', text: 'Rabatt', pct: '20', art: 'eur', rate: '19' }]); antwort = '100,00'; await invFestpreis();
    out.euroRabatt = invTotal() === 100 && invRows[1].pct === '20' && numIn(invRows[0].price) === 120;
    // 5) nicht erreichbar: Auslagen höher als der Wunschpreis → nichts geändert
    neu([pos('Probe A', '1', '50,00'), pos('Auslage', '1', '80,00', { auslage: true })]); antwort = '60,00'; const vor = JSON.stringify(invRows); meldungen.length = 0; await invFestpreis();
    out.unerreichbar = JSON.stringify(invRows) === vor && meldungen.some(m => /nicht erreichbar/.test(m));
    // 6) Abbrechen und ungültige Eingaben ändern nichts
    neu([pos('Probe A', '1', '100,00')]); antwort = null; await invFestpreis(); out.abbruch = invTotal() === 100;
    antwort = '0'; meldungen.length = 0; await invFestpreis(); out.null = invTotal() === 100 && meldungen.length === 1;
    antwort = 'abc'; await invFestpreis(); out.text = invTotal() === 100;
    // 7) Menge 2: Faktor passt, Summe ggf. nicht auf den Cent → ehrliche Meldung
    neu([pos('Probe A', '2', '10,00')]); antwort = '25,01'; meldungen.length = 0; await invFestpreis(); out.menge2 = Math.abs(invTotal() - 25.01) < 0.02 && meldungen.length === 1;
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Gesamtpreis: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Gesamtpreis festlegen OK (prozentual, Rest-Cent, Auslagen fest, Rabatte, nicht erreichbar, Abbruch, Rückgängig)');
} finally { await browser.close(); }
