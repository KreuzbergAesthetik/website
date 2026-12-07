import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Automatische Terminbestätigung als geschützte PDF: beim Anlegen 30 Minuten voraus beim Server planen, Liste „Geplante Mails“,
// Zurücknehmen bei Absage/Löschen, neu planen bei Änderung, nichts senden bei fehlenden Passwort-Daten oder ohne Einwilligung.
// Nachgebauter Server, erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  const geplant = [], storno = []; let nr = 0;
  await page.route('**/wp-json/ka/v1/**', async r => {
    const url = r.request().url(), buf = r.request().postDataBuffer() || Buffer.alloc(0), body = buf.toString('latin1');
    const feld = n => { const m = new RegExp('name="' + n + '"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--').exec(body); return m ? Buffer.from(m[1], 'latin1').toString('utf8') : null; };
    const ok = j => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Object.assign({ ok: true, v2: true }, j)) });
    if (/\/mail\/storno$/.test(url)) { storno.push(feld('id')); return ok({}); }
    if (/\/mail\/status$/.test(url)) { const st = {}; (feld('ids') || '').split(',').forEach(i => { st[i] = storno.includes(i) ? 'unbekannt' : 'geplant'; }); return ok({ status: st }); }
    if (/\/mail$/.test(url)) {
      const pdf = /filename="([^"]+)"[\s\S]*?\r\n\r\n(%PDF-[\s\S]*?)\r\n--/.exec(body);
      const id = 'q' + (++nr) + 'a'.repeat(22);
      geplant.push({ id, an: feld('an'), b: feld('b'), x: (feld('x') || '').replace(/\r\n/g, '\n'), um: +feld('um'), datei: pdf && pdf[1], verschl: !!pdf && /\/Encrypt/.test(pdf[2]) && /AESV3/.test(pdf[2]), klar: !!pdf && /Paula|Planbar|10999/.test(pdf[2]) });
      return ok({ id, um: +feld('um') });
    }
    return ok({ rev: 0, objs: [], inbox: [] });
  });
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), meldungen = [];
    window.alert = m => meldungen.push(String(m)); window.kaConfirm = async () => true;
    kaSet('ka_sync', JSON.stringify({ tok: 'c'.repeat(64), ek: 'd'.repeat(64) })); settings.syncMode = 'manuell';
    const D = 864e5, mkp = (id, vn, x) => Object.assign({ id, nr: 1, anrede: 'Frau', vorname: vn, nachname: 'Planbar', dob: '01.02.1990', adresse: 'Musterstraße 1\n10999 Berlin', phone: '0170 1231234', email: vn.toLowerCase() + '@example.org', erinnerung: { ok: true, datum: '01.11.2026', via: 'Formular' }, medikation: [], doku: [], bilder: [], erstellt: Date.now(), log: [], dokumente: [] }, x || {});
    patients.length = 0; patients.push(mkp('a1', 'Paula'), mkp('a2', 'Rita', { phone: '' }), mkp('a3', 'Sina', { erinnerung: { ok: false, datum: '01.11.2026', via: 'Formular' } }));
    events.length = 0; persist();
    const neu = async (pid, tage) => { const ev = { id: nid++, patientId: pid, patient: 'x', date: iso(new Date(Date.now() + tage * D)), time: '14:00', dur: 30, title: 'Behandlung', typ: 'Behandlung' }; events.push(ev); persist(); await bestPlan(ev, Date.now() + 30 * 60000); return ev; };
    // Schalter aus: nichts
    settings.autoBest = false; const e0 = await neu('a1', 3); out.ausGeplant = !(settings.mailQ || []).length;
    settings.autoBest = true;
    const e1 = await neu('a1', 3); out.geplant = (settings.mailQ || []).length === 1 && settings.mailQ[0].eid === e1.id && patients[0].log.some(l => /Terminbestätigung .* geplant \(geschützte PDF/.test(l.text));
    await neu('a2', 3); out.fehltHandy = settings.mailQ.length === 1 && meldungen.some(m => /Rita Planbar.*Handynummer/.test(m));
    await neu('a3', 3); out.ohneEinwilligung = settings.mailQ.length === 1 && meldungen.some(m => /Sina Planbar.*Einwilligung/.test(m));
    // Liste in den Einstellungen
    openSettings(); await wait(400); const liste = document.getElementById('s-mailq').textContent; out.liste = /PLANBAR, Paula · Terminbestätigung/.test(liste) && /Versand um/.test(liste);
    // Änderung des Termins: zurücknehmen und neu planen
    e1.time = '15:00'; persist(); await bestAbgleich(); out.neuGeplant = settings.mailQ.length === 1 && settings.mailQ[0].sig === bestSig(e1);
    // Absage: zurücknehmen, nicht neu planen
    e1.phase = 'Abgesagt'; persist(); await bestAbgleich(); out.abgesagt = settings.mailQ.length === 0 && patients[0].log.some(l => /zurückgenommen \(Termin abgesagt\)/.test(l.text));
    // Löschen: zurücknehmen
    const e2 = await neu('a1', 4); events = events.filter(x => x.id !== e2.id); persist(); await bestAbgleich(); out.geloescht = settings.mailQ.length === 0 && patients[0].log.some(l => /zurückgenommen \(Termin gelöscht\)/.test(l.text));
    // Termin in der Vergangenheit: nichts
    await neu('a1', -1); out.vergangen = settings.mailQ.length === 0;
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Auto-Bestätigung: ' + k + ' ' + JSON.stringify(r));
  assert.equal(geplant.length, 3, 'Anzahl Planungen beim Server: ' + geplant.length);
  const g = geplant[0];
  assert.equal(g.an, 'paula@example.org'); assert.equal(g.b, 'Deine Terminbestätigung'); assert.equal(g.datei, 'Terminbestaetigung.pdf');
  assert.ok(g.verschl, 'PDF nicht verschlüsselt'); assert.ok(!g.klar, 'Klartext in der PDF');
  assert.ok(Math.abs(g.um * 1000 - Date.now() - 30 * 60000) < 120000, 'Versandzeit nicht ca. 30 Minuten voraus');
  assert.ok(/Paula/.test(g.x) && !/Planbar/.test(g.x + g.b) && !/14:00|15:00|Behandlung/.test(g.x + g.b) && !(g.x + g.b).includes(new Date(Date.now() + 3 * 864e5).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })), 'Mailtext enthält mehr als den Vornamen: ' + g.x);
  assert.deepEqual(storno, [geplant[0].id, geplant[1].id, geplant[2].id], 'Zurücknahmen: ' + storno.join(','));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Automatische Terminbestätigung OK (geschützte PDF, 30 Minuten, nur Vorname, Liste, Änderung/Absage/Löschen, fehlende Daten)');
} finally { await browser.close(); }
