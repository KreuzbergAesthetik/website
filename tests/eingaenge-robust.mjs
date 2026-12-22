import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Eingänge von außen: Falsch aufgebaute Postfach-Pakete dürfen nichts blockieren, nichts verändern und nichts ausführen.
// Termine mit böswilligen Werten (Zeit, Nummer, Farbe) dürfen im Kalender keinen Code ausführen.
// Ausschließlich erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', err => pageErrors.push(String(err?.stack || err)));

try {
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForSelector('#al-pw2', { state: 'visible', timeout: 10000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!');
  await page.fill('#al-pw2', 'CiAppPasswort-123!');
  await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && window.KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });

  const res = await page.evaluate(async () => {
    const out = {};
    window.kaConfirm = async () => true; window.kaPrompt = async () => ''; window.alert = () => {};
    window.__pwn = 0;
    const mkP = (id, vorname, nachname, extra) => Object.assign({ id, nr: id, vorname, nachname, dob: '01.02.1990', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now() }, extra || {});
    patients.length = 0; events.length = 0; patients.push(mkP(1, 'Anna', 'Muster', { code: 'ABCDEF' }));
    const gut = { d: { format: 'ka-formular', version: 1, typ: 'anmeldung', patient: { vorname: 'Anna', nachname: 'Muster', dob: '01.02.1990', email: 'anna@example.invalid' }, angaben: {}, extra: [] }, pdf: null };
    const bose = [
      { d: undefined, pdf: null },
      { d: null, pdf: null },
      { d: 'text', pdf: null },
      { d: { format: 'ka-formular', typ: 'anmeldung' }, pdf: null },
      { d: { format: 'ka-formular', typ: 'anmeldung', patient: 'x' }, pdf: null },
      { d: { format: 'ka-formular', typ: 'unbekannt', patient: { nachname: 'Y' } }, pdf: null },
      { d: { format: 'fremd', patient: { nachname: 'Y' }, typ: 'anmeldung' }, pdf: null },
      { d: { format: 'ka-formular', typ: 'anamnese', patient: { code: 'ABCDEF' }, zusammenfassung: { diagnosen: '<img src=x onerror=window.__pwn++>', hinweise: 'x' } }, pdf: null },
      { d: { format: 'ka-formular', typ: 'anamnese', patient: { code: '<img src=x onerror=window.__pwn++>' } }, pdf: null },
      { d: { format: 'ka-formular', typ: 'anamnese', patient: { code: 'ABCDEF' }, extra: [null] }, pdf: null },
      { d: { format: 'ka-formular', typ: 'anmeldung', patient: { nachname: { a: 1 } } }, pdf: null },
      { d: { format: 'ka-formular', typ: 'anmeldung', patient: { nachname: 'Z' }, extra: [{ label: 'a' }, null] }, pdf: null },
    ];
    const entries = [gut].concat(bose);
    const before = JSON.stringify(patients);
    let ok, err = '';
    try { ok = await formularImport(entries); } catch (e) { err = String(e); }
    out.err = err;
    out.gutOk = !!(ok && ok[0]);
    out.boseOk = bose.map((_, i) => !!(ok && ok[i + 1]));
    out.boseListe = ok && ok.bad ? ok.bad.slice().sort((a, b) => a - b) : null;
    out.gutUebernommen = patients[0].email === 'anna@example.invalid';
    out.keinNeuerPatient = patients.length === 1;
    out.pwn1 = window.__pwn;

    // Kalender mit bösartigen Termin-Werten
    const sc = '<img src=x onerror=window.__pwn++>';
    events.length = 0;
    const d = new Date(); const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    events.push({ id: '1);window.__pwn++;//', date: ds, time: '10:00' + sc, dur: 30, patient: 'Anna Muster', behandlung: 'Test', color: 'red;background:url(x)"' + sc });
    events.push({ id: 2, date: ds, time: '11:00', dur: '30' + sc, patient: 'Anna Muster', behandlung: 'Test', color: '#12ab34' });
    if (typeof lkats !== 'undefined' && Array.isArray(lkats)) lkats.push({ name: 'Böse', color: '"><img src=x onerror=window.__pwn++>' });
    for (const v of ['day', 'week', 'month']) { try { window.view = v; } catch {} try { renderCal(); } catch (e) { out['err_' + v] = String(e); } }
    document.querySelectorAll('#tab-kalender [onpointerdown], #tab-kalender .ev, #tab-kalender .mp').forEach(el => { try { el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } catch {} });
    await new Promise(r => setTimeout(r, 200));
    out.pwn2 = window.__pwn;
    out.imgInKal = document.querySelectorAll('#tab-kalender img').length;
    const fb = document.querySelector('#tab-kalender .ev, #tab-kalender .mp');
    out.evVorhanden = !!fb;
    return out;
  });
  assert.equal(res.err, '', 'Import wirft einen Fehler und blockiert den Abruf');
  assert.equal(res.gutOk, true, 'Gutes Paket wurde nicht übernommen');
  assert.equal(res.gutUebernommen, true, 'Gutes Paket hat die Akte nicht ergänzt');
  assert.equal(res.keinNeuerPatient, true, 'Fehlerhafte Pakete haben Patienten angelegt');
  assert.deepEqual(res.boseOk.filter(Boolean), [], 'Fehlerhaftes Paket wurde als erledigt markiert (würde gelöscht)');
  assert.equal(res.boseListe.length, 12, 'Nicht alle fehlerhaften Pakete wurden gemeldet: ' + JSON.stringify(res.boseListe));
  assert.equal(res.evVorhanden, true, 'Kein Termin im Kalender dargestellt');
  assert.equal(res.pwn1, 0, 'Schadcode aus Paket ausgeführt');
  assert.equal(res.pwn2, 0, 'Schadcode aus Termindaten im Kalender ausgeführt');
  assert.equal(res.imgInKal, 0, 'Fremdes Bild im Kalender eingebettet');
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Eingänge robust OK', JSON.stringify({ gut: res.gutOk, abgelehnt: res.boseListe.length }));
} finally {
  await browser.close();
}
