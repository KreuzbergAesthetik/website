import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Feld „Terminerinnerung“ in der Info der Akte: Einwilligung erteilt / keine / entfernt, ältere Notiz-Zeile wird gelesen, Formular setzt das Feld,
// die Aufforderung zur Erinnerung beruft sich darauf. Erfundene Daten.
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
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {}; document.querySelectorAll('.toast,#bk-bar,#cu-tag').forEach(x => x.remove());
    const now = Date.now(), D = 864e5, mkp = (id, extra) => Object.assign({ id, nr: 1, anrede: 'Frau', vorname: 'Eva' + id, nachname: 'Feld', dob: '01.02.1990', email: id + '@example.org', medikation: [], doku: [], bilder: [], erstellt: now - 9 * D, log: [], dokumente: [] }, extra || {});
    const ev = (id, pid) => ({ id, patientId: pid, patient: 'x', date: iso(new Date(now + D)), time: '14:00', dur: 30, title: 'B', typ: 'Behandlung' });
    patients.length = 0;
    patients.push(mkp('a'), mkp('b', { notizen: 'Etwas\nTerminerinnerung per E-Mail: Einwilligung erteilt am 03.11.2026' }), mkp('c', { notizen: 'Terminerinnerung per E-Mail: Einwilligung erteilt am 03.11.2026\nTerminerinnerung: keine Einwilligung (05.11.2026)' }));
    events.length = 0; events.push(ev(1, 'a'), ev(2, 'b'), ev(3, 'c')); persist();
    out.alteNotiz = remConsent(patients[1]).ok === true && remConsent(patients[1]).datum === '03.11.2026' && remConsent(patients[2]).ok === false && remConsent(patients[0]) === null;
    out.vorschlagNurMitEinwilligung = rmDue().map(x => x.p.id).join() === 'b';
    // Kachel: ohne Angabe ausgeblendet, über „+“ anlegen
    FLC = null; viewAkte(patients[0]); await wait(400);
    const kachel = () => [...document.querySelectorAll('.a-tiles > .a-tile')].find(t => /Terminerinnerung/.test(t.textContent));
    out.ohneAngabeVersteckt = !kachel() || kachel().style.display === 'none';
    tileEdit = 'erinnerung'; renderHead(); await wait(100);
    const sel = document.getElementById('a-tile-in'); out.auswahl = !!sel && sel.tagName === 'SELECT'; sel.value = 'ja';
    [...document.querySelectorAll('#a-head .btn-save')].find(b => b.textContent === 'Speichern').click(); await wait(150);
    out.gespeichert = patients[0].erinnerung && patients[0].erinnerung.ok === true && patients[0].erinnerung.via === 'Praxis' && /^\d\d\.\d\d\.\d{4}$/.test(patients[0].erinnerung.datum);
    out.angezeigt = !!kachel() && kachel().style.display !== 'none' && /Einwilligung erteilt am/.test(kachel().textContent);
    out.vorschlagJetztAuch = rmDue().map(x => x.p.id).sort().join() === 'a,b';
    out.protokoll = JSON.stringify(patients[0].audit || patients[0].aenderungen || patients[0]).includes('Terminerinnerung per E-Mail');
    // Entfernen verdeckt auch die alte Notiz-Zeile
    setRemConsent(patients[1], null); out.entfernt = remConsent(patients[1]) === null && !rmDue().some(x => x.p.id === 'b');
    // Keine Einwilligung: kein „fällig“-Hinweis
    setRemConsent(patients[0], false); out.keineEinwilligungKeinHinweis = !flagsMap().get(patients[0]).rem && !rmDue().length;
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Feld Terminerinnerung: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Feld Terminerinnerung OK (alte Notiz, Kachel, Speichern, Vorschlag, Entfernen, keine Einwilligung)');
} finally { await browser.close(); }
