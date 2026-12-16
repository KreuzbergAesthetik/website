import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Anamnese-Kurzbogen: Patientenseite (nur Änderungen), Eingang in der App, „Änderungen prüfen“ mit Übernehmen/Ignorieren und Änderungshistorie,
// Gültigkeit erst nach „Unterschrieben“. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const formUrl = base.replace(/index\.html.*$/, 'anamnese.html');
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 420, height: 900 }, isMobile: true, hasTouch: true });
  await context.route('https://www.kreuzberg-aesthetik.de/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true,"texte":{},"felder":{},"key":null}' }));
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });

  /* ---------- Patientenseite ---------- */
  const f = await context.newPage(); f.on('pageerror', e => pageErrors.push('Formular: ' + e));
  await f.goto(formUrl + '?c=AB23CD', { waitUntil: 'networkidle' });
  const voll = await f.evaluate(() => ({ kurz: getComputedStyle(document.getElementById('kurz')).display, fragen: getComputedStyle(document.getElementById('fragen')).display }));
  assert.ok(voll.kurz === 'none' && voll.fragen !== 'none', 'ohne Datum: voller Bogen ' + JSON.stringify(voll));
  await f.goto(formUrl + '?c=AB23CD&k=2099-01-01', { waitUntil: 'networkidle' });
  assert.equal(await f.evaluate(() => getComputedStyle(document.getElementById('kurz')).display), 'none', 'Datum in der Zukunft: voller Bogen');
  await f.goto(formUrl + '?c=AB23CD&k=2025-11-10', { waitUntil: 'networkidle' });
  const k0 = await f.evaluate(() => ({ kurz: getComputedStyle(document.getElementById('kurz')).display, fragen: getComputedStyle(document.getElementById('fragen')).display, seit: document.getElementById('k-seit').textContent, body: getComputedStyle(document.getElementById('k-body')).display, ok: document.getElementById('ok-kurz').offsetParent !== null }));
  assert.deepEqual(k0, { kurz: 'block', fragen: 'none', seit: '10.11.2025', body: 'none', ok: true }, 'Kurzbogen sichtbar');
  // Ohne Antworten absenden: Fehlermeldung
  await f.evaluate(() => { window.__sent = []; window.deliver = async (typ, label, who, data, pdf) => { window.__sent.push({ typ, label, who, data, pdf: btoa(String.fromCharCode.apply(null, new Uint8Array(pdf))) }); }; });
  await f.click('#go'); await f.waitForTimeout(300);
  assert.ok(await f.evaluate(() => getComputedStyle(document.getElementById('errmsg')).display !== 'none' && !window.__sent.length), 'Pflichtfragen werden geprüft');
  // Ja, geändert: Schwangerschaft Nein, Medikamente Ja (neue Liste), Allergien Nein, Neu Ja
  const seg = (n, v) => f.click(`input[name="k_${n}"][value="${v}"] + span`);
  await seg('gate', 'ja');
  assert.equal(await f.evaluate(() => getComputedStyle(document.getElementById('k-body')).display), 'block', 'Fragen bei Ja sichtbar');
  await seg('schw', 'nein'); await seg('med', 'ja'); await seg('all', 'nein'); await seg('neu', 'ja');
  await f.click('#go'); await f.waitForTimeout(300);
  assert.ok(await f.evaluate(() => document.getElementById('k-med-t').classList.contains('invalid') && !window.__sent.length), 'Text bei Ja nötig');
  await f.fill('#k-med-t', 'Testomed 5 mg morgens\nVitamin D 1000 IE');
  await f.fill('#k-neu-t', 'Knie-Arthroskopie im Juni (erfunden)');
  await f.check('#ok');
  await f.click('#go'); await f.waitForFunction(() => window.__sent && window.__sent.length === 1, null, { timeout: 15000 });
  const sent = await f.evaluate(() => window.__sent[0]);
  assert.equal(sent.typ, 'anamnese'); assert.equal(sent.who, 'AB23CD');
  assert.equal(sent.data.variante, 'kurz'); assert.equal(sent.data.seit, '2025-11-10');
  assert.deepEqual(sent.data.kurz, { geaendert: true, schwanger: false, medikamente: { ja: true, text: 'Testomed 5 mg morgens\nVitamin D 1000 IE' }, allergien: { ja: false, text: '' }, neu: { ja: true, text: 'Knie-Arthroskopie im Juni (erfunden)' } });
  assert.ok(!('zusammenfassung' in sent.data), 'keine Zusammenfassung, damit ältere App-Stände nichts automatisch übernehmen');
  assert.ok(await f.evaluate(() => /Vielen Dank/.test(document.body.textContent)), 'Danke-Seite');
  // „Nein, unverändert“
  await f.goto(formUrl + '?c=AB23CD&k=2025-11-10', { waitUntil: 'networkidle' });
  await f.evaluate(() => { window.__sent = []; window.deliver = async (typ, label, who, data, pdf) => { window.__sent.push({ data, pdf: btoa(String.fromCharCode.apply(null, new Uint8Array(pdf))) }); }; });
  await f.click('input[name="k_gate"][value="nein"] + span'); await f.check('#ok'); await f.click('#go');
  await f.waitForFunction(() => window.__sent && window.__sent.length === 1, null, { timeout: 15000 });
  const sent2 = await f.evaluate(() => window.__sent[0]);
  assert.deepEqual(sent2.data.kurz, { geaendert: false }, 'unverändert');

  /* ---------- App ---------- */
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async ({ sent, sent2 }) => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {}; document.querySelectorAll('.toast,#bk-bar,#cu-tag').forEach(x => x.remove());
    const pdfFile = (b, n) => new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], n, { type: 'application/pdf' });
    const vor = Date.now() - 400 * 86400000;
    const mk = (id, vn, nn, code) => ({ id, nr: id === 'a1' ? 1 : 2, anrede: 'Frau', vorname: vn, nachname: nn, dob: '01.02.1990', email: 'test@example.com', medikation: ['Altmed 10 mg'], allergien: 'Penicillin', diagnosen: 'Bluthochdruck', log: [], doku: [], dokumente: [], bilder: [], erstellt: vor, code });
    patients.length = 0; patients.push(mk('a1', 'Anna', 'Kurz', 'AB23CD'), mk('a2', 'Bea', 'Neu', 'EF34GH')); events.length = 0; todos.length = 0; FLC = null;
    const p = patients[0]; p.best = [{ k: 'anamnese', art: 'vorOrt', ts: vor }];
    // Link und Text: Kurzbogen nur, wenn schon eine Anamnese vorliegt
    out.linkKurz = new RegExp('anamnese\\.html\\?c=AB23CD&k=' + iso(new Date(vor)) + '$').test(fillPlatzhalter('{LinkAnamnese}', p));
    out.linkVoll = /anamnese\.html\?c=EF34GH$/.test(fillPlatzhalter('{LinkAnamnese}', patients[1]));
    // Der volle Bogen bleibt erreichbar: Platzhalter und Menüpunkte
    out.linkVollBleibt = /anamnese\.html\?c=AB23CD$/.test(fillPlatzhalter('{LinkAnamneseVoll}', p));
    out.vollImMenue = anamVollItem(p)[0] === 'Vollen Anamnesebogen per E-Mail senden' && formMenuItems(p).some(x => x[0] === anamVollItem(p)[0]) && !formMenuItems(patients[1]).some(x => x[0] === anamVollItem(p)[0]);
    let mail = null; const tm = window.tvMail; window.tvMail = (pp, a, b) => { mail = b; }; anamVollItem(p)[1](); window.tvMail = tm;
    out.vollMail = !!mail && /anamnese\.html\?c=AB23CD$/m.test(mail[1]) && !/&k=/.test(mail[1]) && /fülle vor Deinem Termin den Anamnesebogen aus/.test(mail[1]);
    out.textKurz = /bestätige oder aktualisiere/.test(anamMailTxt(p)) && /fülle vor Deinem Termin den Anamnesebogen aus/.test(anamMailTxt(patients[1]));
    out.vorherFaellig = anamInfo(p).state === 'faellig';
    // Eingang mit Änderungen
    await formularImport([{ d: sent.data, pdf: pdfFile(sent.pdf, 'Anamnese_Kurzbogen_AB23CD.pdf') }]);
    FLC = null; renderPatients(); renderHome(); await wait(200);
    out.nichtsAutomatisch = p.medikation.join('|') === 'Altmed 10 mg' && p.allergien === 'Penicillin' && p.diagnosen === 'Bluthochdruck';
    out.nichtVerlaengert = anamInfo(p).state === 'faellig';
    const o = anamOffen(p);
    out.offenKurz = !!o && o.kz === p.anamKurz && !!o.dd && o.dd.form === 'anamnese' && o.dd.id === p.anamKurz.docId && docTodo(o.dd) === 'Unterschrift fehlt';
    out.punkte = anamKurzItems(p).map(x => x.k).join(',') === 'med,all,neu';
    const row = [...document.querySelectorAll('#hm-important .hm-row')].find(x => /Anamnese-Kurzbogen/.test(x.textContent));
    out.startseiteGelb = !!row && row.classList.contains('akz-chg') && /Änderungen angegeben · Unterschrift fehlt/.test(row.textContent) && [...row.querySelectorAll('button')].map(b => b.textContent).join('|') === 'Änderungen prüfen|Unterschrieben';
    // Unterschrieben, solange ungeprüft: Rückfrage, „Erst prüfen“ öffnet das Fenster
    let frage = ''; window.kaConfirm = async m => { frage = m; return false; };
    await [...row.querySelectorAll('button')].find(b => b.textContent === 'Unterschrieben').click(); await wait(200);
    out.rueckfrage = /ungeprüft/.test(frage) && !!document.getElementById('modal-akurz') && !!anamOffen(p);
    const md = document.getElementById('modal-akurz');
    out.fenster = [...md.querySelectorAll('.akz-item .akz-h')].map(x => x.textContent).join('|') === 'Medikamente|Allergien|Neue Erkrankungen, Operationen oder Behandlungen'
      && /Bisher in der Akte/.test(md.textContent) && /Angabe des Patienten/.test(md.textContent) && /Altmed 10 mg/.test(md.textContent) && !!md.querySelector('.akz-sub button');
    const item = k => md.querySelector(`.akz-item[data-k="${k}"]`), btn = (k, t) => [...item(k).querySelectorAll('button')].find(b => b.textContent === t);
    // Medikamente: Text vor dem Übernehmen geändert
    const ta = item('med').querySelector('textarea'); out.medVorschlag = ta.value === 'Testomed 5 mg morgens\nVitamin D 1000 IE';
    ta.value = 'Testomed 5 mg morgens\nVitamin D 1000 IE wöchentlich'; btn('med', 'Übernehmen').click(); await wait(100);
    out.medUebernommen = p.medikation.join('|') === 'Testomed 5 mg morgens|Vitamin D 1000 IE wöchentlich';
    btn('all', 'Ignorieren').click(); await wait(100);
    out.allIgnoriert = p.allergien === 'Penicillin' && p.anamKurz.erledigt.all.art === 'ignoriert';
    btn('neu', 'Übernehmen').click(); await wait(100);
    out.neuErgaenzt = /^Bluthochdruck\nKnie-Arthroskopie im Juni \(erfunden\) \(Angabe im Anamnese-Kurzbogen vom \d\d\.\d\d\.\d{4}\)$/.test(p.diagnosen);
    const au = (p.audit || []).flatMap(a => a.changes.map(c => a.area + ': ' + c.field));
    out.historie = au.filter(x => /aus Anamnese-Kurzbogen vom/.test(x)).length === 2 && au.some(x => /^Medikation: Medikation \(aus/.test(x)) && au.some(x => /^Patientenakte: Erkrankungen/.test(x)) && !au.some(x => /Allergien/.test(x));
    out.allesGeprueft = !md.querySelector('.akz-item') && /Alles geprüft/.test(md.textContent) && [...md.querySelectorAll('.foot-bar button')].map(b => b.textContent).join('|') === 'Schließen|Unterschrieben';
    [...md.querySelectorAll('.foot-bar button')].find(b => b.textContent === 'Unterschrieben').click(); await wait(200);
    FLC = null; renderHome(); await wait(100);
    out.unterschrieben = !anamOffen(p) && anamInfo(p).state === 'ok' && !document.getElementById('modal-akurz') && ![...document.querySelectorAll('#hm-important .hm-row')].some(x => /Anamnese-Kurzbogen/.test(x.textContent));
    // Eingang ohne Änderungen: nur Unterschrift nötig
    await formularImport([{ d: sent2.data, pdf: pdfFile(sent2.pdf, 'Anamnese_Kurzbogen_AB23CD_2.pdf') }]);
    FLC = null; renderHome(); await wait(200);
    const row2 = [...document.querySelectorAll('#hm-important .hm-row')].find(x => /Anamnese-Kurzbogen/.test(x.textContent));
    out.ohneAenderung = !!row2 && !row2.classList.contains('akz-chg') && /keine Änderungen · Unterschrift fehlt/.test(row2.textContent) && [...row2.querySelectorAll('button')].map(b => b.textContent).join('|') === 'Ansehen|Unterschrieben' && !anamKurzItems(p).length;
    viewAkte(p); await wait(400);
    out.akteKarte = /Anamnese-Kurzbogen vom [^,]*: keine Änderungen, Unterschrift fehlt/.test(document.getElementById('a-flagcard').textContent);
    window.kaConfirm = async () => { throw new Error('keine Rückfrage erwartet'); };
    await anamConfirm(p);
    out.ohneAenderungBestaetigt = !anamOffen(p);
    return out;
  }, { sent, sent2 });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Anamnese-Kurzbogen: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Anamnese-Kurzbogen OK (Patientenseite, Eingang, Änderungen prüfen, Historie, Unterschrieben)');
} finally { await browser.close(); }
