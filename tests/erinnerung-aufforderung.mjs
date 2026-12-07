import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Aufforderung zur Terminerinnerung: Hinweisleiste, wenn der nächste Termin innerhalb von 2 Tagen liegt (nur Patienten mit E-Mail-Adresse), Liste mit Senden (geschützte PDF) / Schon erinnert. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 420, height: 900 }, isMobile: true, hasTouch: true });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {}; window.kaConfirm = async () => true; let dl = null; const ac = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { dl = this.download; return; } return ac.call(this); }; document.querySelectorAll('.toast,#bk-bar,#cu-tag').forEach(x => x.remove());
    const now = Date.now(), D = 864e5, mkp = (id, vn, email) => ({ id, nr: 1, anrede: 'Frau', vorname: vn, nachname: 'Erinnerung' + id, dob: '01.02.1990', adresse: 'Musterstraße 1\n10999 Berlin', phone: '0170 1231234', email, erinnerung: { ok: true, datum: '01.11.2026', via: 'Formular' }, medikation: [], doku: [], bilder: [], erstellt: now - 9 * D, log: [], dokumente: [] });
    const ev = (id, pid, n) => ({ id, patientId: pid, patient: 'x', date: iso(new Date(now + n * D)), time: '14:00', dur: 30, title: 'Behandlung', typ: 'Behandlung' });
    patients.length = 0; patients.push(mkp('r1', 'Anna', 'anna@example.org'), mkp('r2', 'Berta', ''), mkp('r3', 'Clara', 'clara@example.org'));
    events.length = 0; events.push(ev(1, 'r1', 1), ev(2, 'r2', 1), ev(3, 'r3', 5)); persist();
    out.faellig = rmDue().length === 1 && rmDue()[0].p.id === 'r1';
    rmNudge(true); const bar = document.getElementById('rm-bar'); out.leiste = bar.style.display === 'flex' && /1 Terminerinnerung bereit/.test(bar.textContent);
    rmLater(); out.spaeter = bar.style.display === 'none';
    rmOpen(); await wait(150); const rows = document.querySelectorAll('#rm-list .rm-row'); out.liste = rows.length === 1 && /ERINNERUNGR1, Anna/i.test(rows[0].textContent) && document.getElementById('modal-rem').classList.contains('active');
    [...rows[0].querySelectorAll('button')].find(b => b.textContent === 'Senden').click(); await wait(300);
    await wait(1200); out.pdfBereit = dl === 'Terminerinnerung.pdf';
    out.gesendetVermerkt = rmDue().length === 0 && patients[0].log.some(l => /Terminerinnerung gesendet .*geschützte PDF, Mailprogramm/.test(l.text));
    patients.push(mkp('r4', 'Doro', 'doro@example.org')); events.push(ev(4, 'r4', 2)); persist();
    rmOpen(); await wait(150); [...document.querySelectorAll('#rm-list .rm-row button')].find(b => b.textContent === 'Schon erinnert').click(); await wait(200);
    out.erledigt = rmDue().length === 0 && /Keine Terminerinnerung/.test(document.getElementById('rm-list').textContent);
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Erinnerung: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Erinnerungs-Aufforderung OK (Leiste, Liste, Senden, Schon erinnert, nur mit E-Mail und innerhalb 2 Tagen)');
} finally { await browser.close(); }
