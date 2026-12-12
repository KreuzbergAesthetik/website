import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Mahnung (nur bei überfälliger Rechnung, vermerkt), Rückruf als To-Do, Warteliste (Startseite, Absage-Hinweis, Entfernen), Tags in der Patientenliste. Erfundene Daten.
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
    const wait = ms => new Promise(x => setTimeout(x, ms)); const out = {}, D = 864e5, now = Date.now(), msgs = [];
    window.alert = m => msgs.push(String(m)); window.kaConfirm = async () => true; navigator.canShare = undefined;
    let prompts = ['Kurze Frage zur Nachsorge', 'Botox, nächste Woche']; window.kaPrompt = async () => prompts.shift();
    const p = { id: 'm1', nr: 1, anrede: 'Frau', vorname: 'Anna', nachname: 'Beispiel', dob: '01.03.1980', phone: '0170 1234567', email: 'anna@example.org', adresse: 'Teststraße 1\n10999 Berlin', log: [], allergien: 'Lidocain', medikation: [], doku: [], bilder: [], dokumente: [], erstellt: now - 90 * D };
    patients.length = 0; patients.push(p); events.length = 0; invoices.length = 0; todos.length = 0; settings.steuernr = 'TEST'; settings.warteliste = [];
    // Rechnung von heute: keine Mahnung; alte Rechnung: Mahnung
    openInvoiceKind(p, 'rechnung'); invRows = [{ type: 'pos', text: 'Erfundene Leistung', qty: '1', price: '120', rate: '19', datum: '', note: '', rab: '' }]; renderInvRows(); await saveInvoice(); closeModal('modal-invview');
    viewInvoice(invoices[0].id); await wait(150); out.mahnNeu = !!document.getElementById('inv-mahn-btn'); out.erinNeu = !!document.getElementById('inv-remind-btn');
    invoices[0].date = iso(new Date(now - 40 * D)); viewInvoice(invoices[0].id); await wait(150); out.mahnAlt = !!document.getElementById('inv-mahn-btn');
    document.getElementById('inv-mahn-btn').click(); await wait(500);
    out.mahnVermerkt = typeof invoices[0].mahnAt === 'number' && !invoices[0].sentAt; out.mahnLog = p.log.map(l => l.text).filter(t => /^Mahnung zu Rechnung/.test(t)).length;
    closeModal('modal-invview');
    // Rückruf
    curP = p; await akRueckruf(p); const t = todos[0];
    out.rueck = t && t.kind === 'rueckruf' && /0170 1234567/.test(t.text) && /Nachsorge/.test(t.text) && t.due === iso(new Date());
    // Warteliste
    await akWarteliste(p); switchTab('start'); renderHome(); await wait(100);
    const wc = document.getElementById('hm-wait-card'); out.wlSichtbar = wc.style.display !== 'none' && /Botox/.test(wc.textContent) && /0170/.test(wc.textContent);
    events.push({ id: 5, patientId: 'm1', patient: 'x', date: iso(new Date(now + 2 * D)), time: '10:00', dur: 30, title: 'T', behandlung: 'Botox', typ: 'Behandlung' });
    msgs.length = 0; await tvCancel(events[0], p); await wait(100); out.absageHinweis = msgs.some(m => /Warteliste/.test(m) && /Beispiel/.test(m));
    renderHome(); await wlEntfernen(settings.warteliste[0].id); out.wlLeer = !settings.warteliste.length && document.getElementById('hm-wait-card').style.display === 'none';
    // Tags
    FLC = null; switchTab('patienten'); renderPatients(); await wait(100);
    out.tags = [...document.querySelectorAll('#tab-patienten .pt-hints > *')].map(x => x.textContent);
    return out;
  });
  assert.ok(!r.mahnNeu && r.erinNeu, 'Mahnung bei frischer Rechnung angeboten'); assert.ok(r.mahnAlt, 'Mahnung bei überfälliger Rechnung fehlt');
  assert.ok(r.mahnVermerkt && r.mahnLog === 1, 'Mahnung nicht vermerkt');
  assert.ok(r.rueck, 'Rückruf-To-Do falsch'); assert.ok(r.wlSichtbar, 'Warteliste nicht sichtbar'); assert.ok(r.absageHinweis, 'Absage-Hinweis fehlt'); assert.ok(r.wlLeer, 'Entfernen klappt nicht');
  assert.ok(r.tags[0] === 'Allergie' && r.tags.some(x => /To-Do/.test(x)), 'Tags: ' + JSON.stringify(r.tags));
  assert.deepEqual(pageErrors, []);
  console.log('Mahnung, Rückruf, Warteliste und Tags OK');
} finally { await browser.close(); }
