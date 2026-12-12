import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Doku-Maske: Verwaltung eingeklappt, solange leer; Rechnungsliste: leere Sonderfilter ausgeblendet; Zahlungserinnerung nur bei offenen Rechnungen, vermerkt in der Zeitleiste. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const wait = ms => new Promise(x => setTimeout(x, ms)); window.alert = () => {}; window.kaConfirm = async () => true;
    const out = {}, D = 864e5, now = Date.now();
    const p = { id: 'v1', nr: 1, anrede: 'Frau', vorname: 'Anna', nachname: 'Beispiel', dob: '01.03.1980', email: 'anna@example.org', adresse: 'Teststraße 1\n10999 Berlin', log: [], allergien: '', medikation: [], doku: [], bilder: [], dokumente: [], erstellt: now - 90 * D };
    patients.length = 0; patients.push(p); events.length = 0; invoices.length = 0; todos.length = 0;
    events.push({ id: 21, patientId: 'v1', patient: 'x', date: iso(new Date(now - 2 * D)), time: '10:00', dur: 30, title: 'Alt', behandlung: 'Botulinumtoxin', typ: 'Behandlung' });
    // Doku-Maske
    openDok(21); await wait(200);
    const vs = [...document.querySelectorAll('#dk-body .dk-sec')].find(x => /Verwaltung/.test(x.textContent.slice(0, 20)));
    out.verwZu = vs.classList.contains('closed');
    vs.querySelector('.dk-h').click(); out.verwAuf = !vs.classList.contains('closed');
    closeModal('modal-dok');
    // Rechnungsliste: leere Sonderfilter fehlen
    switchTab('rechnungen'); renderInvoices();
    const chips = () => [...document.querySelectorAll('#inv-seg .za-b')].map(b => b.textContent.replace(/\s+\d+$/, ''));
    out.chipsLeer = chips();
    // offene Rechnung anlegen und ansehen
    settings.steuernr = 'TEST'; openInvoiceKind(p, 'rechnung'); invRows = [{ type: 'pos', text: 'Erfundene Leistung', qty: '1', price: '120', rate: '19', datum: '', note: '', rab: '' }]; renderInvRows(); await saveInvoice(); closeModal('modal-invview'); const iid = invoices[invoices.length - 1].id;
    renderInvoices(); out.chipsMit = chips();
    viewInvoice(iid); await wait(200);
    out.erinnernSichtbar = !!document.getElementById('inv-remind-btn');
    // senden (Computer-Pfad): Mailprogramm-Hinweis bestätigen, Vermerk setzen
    navigator.canShare = undefined;
    document.getElementById('inv-remind-btn').click();
    await wait(600);
    out.vermerkt = typeof invoices[0].remindedAt === 'number';
    out.log = (p.log || []).map(l => l.text).filter(t => /Zahlungserinnerung/.test(t));
    // bezahlt: Knopf verschwindet
    invoices[0].payments = [{ amount: invoices[0].total, date: iso(new Date()), art: 'Bar' }]; viewInvoice(iid); await wait(100);
    out.erinnernWeg = !document.getElementById('inv-remind-btn');
    return out;
  });
  assert.ok(r.verwZu && r.verwAuf, 'Verwaltung nicht eingeklappt/aufklappbar');
  assert.ok(!r.chipsLeer.includes('Überfällig') && !r.chipsLeer.includes('Storno') && !r.chipsLeer.includes('KV') && r.chipsLeer.includes('Alle'), 'Leere Filter sichtbar: ' + r.chipsLeer);
  assert.ok(r.erinnernSichtbar, 'Erinnern-Knopf fehlt bei offener Rechnung');
  assert.ok(r.vermerkt && r.log.length === 1, 'Zahlungserinnerung nicht vermerkt: ' + JSON.stringify(r.log));
  assert.ok(r.erinnernWeg, 'Erinnern-Knopf bleibt bei bezahlter Rechnung');
  assert.deepEqual(pageErrors, []);
  console.log('Verbesserungen OK (Verwaltung eingeklappt, leere Filter weg, Zahlungserinnerung)');
} finally { await browser.close(); }
