import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// „Bar“ ist als Zahlungsart nicht mehr wählbar (Bargeld läuft über ein Kassenbuch außerhalb der App).
// Früher als „Bar“ erfasste Zahlungen bleiben erhalten und sichtbar. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1000, height: 900 } });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const wahl = () => page.evaluate(() => ({ rechnung: [...document.querySelectorAll('#inv-payseg button')].map(b => b.textContent), zahlung: [...document.querySelectorAll('#pay-art option')].map(o => o.text), imp: [...document.querySelectorAll('#ri-art option')].map(o => o.text) }));
  let w = await wahl(); for (const l of Object.values(w)) assert.ok(!l.includes('Bar'), 'Bar noch wählbar: ' + l);
  await page.evaluate(() => { const h = iso(new Date()); invoices.length = 0; invoices.push({ id: 'kb1', nr: 'R-1', date: h, name: 'Erika Beispiel', total: 100, items: [], payments: [{ nr: 'B1', art: 'Bar', amount: 40, date: h }, { nr: 'B2', art: 'Karte', amount: 60, date: h }] }); persist(); switchTab('zahlungen'); renderZahlungen(); });
  assert.ok((await page.textContent('#tab-zahlungen')).includes('Bar'), 'alte Barzahlung sichtbar');
  // alte Barzahlung bearbeiten behält die Art, danach ist „Bar“ wieder weg
  await page.evaluate(() => openPayEdit('kb1', invoices[0].payments[0])); assert.equal(await page.inputValue('#pay-art'), 'Bar');
  await page.evaluate(() => { closeModal('modal-pay'); openPayEdit('kb1', invoices[0].payments[1]); });
  assert.equal(await page.inputValue('#pay-art'), 'Karte'); assert.ok(!(await wahl()).zahlung.includes('Bar'), 'Bar bleibt nicht in der Auswahl');
  assert.deepEqual(await page.evaluate(() => invoices[0].payments.map(p => p.art)), ['Bar', 'Karte']);
  // bar bezahlte Rechnung: als bezahlt setzen, ohne die Zahlungsart zu nennen
  await page.evaluate(() => { const h = iso(new Date()); invoices.push({ id: 'kb2', nr: 'R-2', date: h, name: 'Erika Beispiel', total: 50, items: [], payments: [] }); persist(); viewInvoice('kb2'); openPay(); });
  await page.selectOption('#pay-art', 'Ohne Angabe'); await page.evaluate(() => savePay());
  assert.equal(await page.evaluate(() => invState(invoices.find(i => i.id === 'kb2')).txt), 'Bezahlt');
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Kein Bargeld in der Auswahl OK (alte Barzahlungen bleiben erhalten)');
} finally {
  await browser.close();
}
