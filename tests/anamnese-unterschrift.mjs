import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Anamnese ausgefüllt zurückgekommen, Unterschrift folgt erst in der Praxis: wird in Patientenliste, Akte und auf der Startseite angezeigt, bis sie bestätigt ist. Erfundene Daten.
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
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {}; document.querySelectorAll('.toast,#bk-bar,#cu-tag').forEach(x => x.remove());
    const mk = (id, vn, nn, code) => ({ id, nr: id === 'a1' ? 1 : 2, anrede: 'Frau', vorname: vn, nachname: nn, dob: '01.02.1990', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now(), code });
    patients.length = 0; patients.push(mk('a1', 'Anna', 'Anamnese', 'AB12CD'), mk('a2', 'Bea', 'Alt', 'EF34GH')); events.length = 0; todos.length = 0; FLC = null;
    // Vorher: nichts offen
    out.vorherNichts = !anamOffen(patients[0]);
    // Ausgefüllte Anamnese kommt zurück (mit PDF)
    const L = await loadPdfLib(), doc = await L.PDFDocument.create(); doc.addPage([300, 300]);
    const pdf = new File([await doc.save()], 'Anamnese_Probe.pdf', { type: 'application/pdf' });
    await formularImport([{ d: { typ: 'anamnese', patient: { vorname: 'Anna', nachname: 'Anamnese', dob: '01.02.1990', code: 'AB12CD' }, zusammenfassung: { allergien: '', medikamente: '', diagnosen: [], hinweise: [] } }, pdf }]);
    FLC = null; renderPatients(); renderHome(); await wait(200);
    const p = patients[0], o = anamOffen(p);
    out.offenNachImport = !!o && !!o.dd && o.dd.form === 'anamnese';
    out.andereAkteNicht = !anamOffen(patients[1]);
    // Patientenliste
    const tags = [...document.querySelectorAll('#tab-patienten .pt-hints .pt-dot')].map(x => x.textContent);
    out.listenTag = tags.some(t => /Anamnese unterschreiben/.test(t));
    // Startseite: Zeile, Ansehen, Unterschrieben
    const imp = document.getElementById('hm-important'), row = [...imp.querySelectorAll('.hm-row')].find(x => /Anamnese ausgefüllt .*Unterschrift fehlt/.test(x.textContent));
    out.startseiteZeile = !!row && /Unterschrift fehlt/.test(row.textContent) && /ANAMNESE/i.test(row.textContent);
    out.startseiteKnoepfe = !!row && [...row.querySelectorAll('button')].map(b => b.textContent).join('|') === 'Ansehen|Unterschrieben';
    // Akte: Pille und Anlagen-Zeile
    viewAkte(p); await wait(500);
    out.aktePille = /Anamnese ausgefüllt am [^|]*Unterschrift fehlt/.test(document.getElementById('a-flagcard').textContent);
    setAkTab('anl'); await wait(400);
    out.anlagenZeile = /Unterschrift vor Ort fehlt/.test(document.getElementById('modal-akte').textContent);
    // Andere Formulare kommen vom Patienten unterschrieben zurück: nicht als offen gekennzeichnet
    p.dokumente.push({ id: 'z1', ts: Date.now() - 1000, name: 'Einwilligung_Probe.pdf', kat: 'Einwilligung und Datenschutz', form: 'aufklaerung' }, { id: 'z2', ts: Date.now() - 2000, name: 'Aufklaerung_Probe.pdf', kat: 'Aufklärung' });
    out.andereNichtOffen = docTodo(p.dokumente[1]) === '' && docTodo(p.dokumente[2]) === '' && docTodo(p.dokumente[0]) === 'Unterschrift fehlt';
    // Zeitleiste: das Dokument ist an seiner Stelle als „Unterschrift fehlt“ gekennzeichnet
    renderVerlauf(); await wait(200);
    const dz = document.querySelector('#a-verlauf .tl-item.tl-dokument.tl-todo');
    out.zeitleisteMarke = !!dz && /Unterschrift fehlt/.test(dz.textContent) && document.querySelectorAll('#a-verlauf .tl-item.tl-dokument.tl-todo').length === 1;
    // Bestätigen: alles verschwindet
    anamConfirm(p); FLC = null; renderPatients(); renderHome(); await wait(200);
    renderVerlauf(); await wait(200);
    out.danachNichtOffen = !anamOffen(p);
    out.zeitleisteMarkeWeg = !document.querySelector('#a-verlauf .tl-item.tl-dokument.tl-todo') && /vor Ort bestätigt/.test(document.getElementById('a-verlauf').textContent);
    out.startseiteWeg = ![...document.getElementById('hm-important').querySelectorAll('.hm-row')].some(x => /Anamnese ausgefüllt .*Unterschrift fehlt/.test(x.textContent));
    out.listenTagWeg = ![...document.querySelectorAll('#tab-patienten .pt-hints .pt-dot')].some(x => /Anamnese unterschreiben/.test(x.textContent));
    // Eine neue Rücksendung macht sie wieder offen
    await formularImport([{ d: { typ: 'anamnese', patient: { vorname: 'Anna', nachname: 'Anamnese', dob: '01.02.1990', code: 'AB12CD' }, zusammenfassung: {} }, pdf: null }]);
    out.neuWiederOffen = !!anamOffen(p);
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Anamnese Unterschrift: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Anamnese Unterschrift OK (Liste, Akte, Startseite, Bestätigen, neue Rücksendung)');
} finally { await browser.close(); }
