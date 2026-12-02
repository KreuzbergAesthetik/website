import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Freie Felder der Vorlage: Größe (Breite und Höhe) per Ziehen an der Ecke rechts unten, Text im Dokument füllt das Feld
// (Schrift wird kleiner, bis zu 5 pt); passt er dann immer noch nicht, steht er im Feld gekürzt mit „...“ und vollständig auf einer
// angehängten Seite am Ende. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {}; window.kaConfirm = async () => true;
    const seiten = async blob => (await pdfPages(blob)).map(pg => pg.map(i => i.str).join(' '));
    const L = await loadPdfLib(); const doc = await L.PDFDocument.create(); doc.addPage([595, 842]);
    const src = new Blob([await doc.save()], { type: 'application/pdf' }), tid = newId(); await fPut(tid, 'Bogen.pdf', src);
    const t = { id: tid, name: 'Bogen', kat: 'Aufklärung', neu: true }; templates.push(t);
    let antworten = ['Präparat']; window.kaPrompt = async () => antworten.shift();
    await tplFields(t); await wait(600);
    const S = tplFieldsState(), ov0 = S.pages[0].ov, W = S.pages[0].W, H = S.pages[0].H;
    const ev = (n, fx, fy) => { const r = ov0.getBoundingClientRect(); ov0.dispatchEvent(new PointerEvent(n, { clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, pointerId: 1, bubbles: true, pointerType: 'mouse' })); };
    const sel = document.querySelector('.pe-tools select'); sel.value = 'frei'; sel.dispatchEvent(new Event('change'));
    [...document.querySelectorAll('.pe-tools button')].find(b => b.textContent === '+ Feld').click(); ev('pointerdown', 0.1, 0.3); await wait(80); ev('pointerup', 0.1, 0.3); await wait(80);
    const f = S.fields[0]; out.freiesFeld = S.fields.length === 1 && f.k === 'frei' && f.w === 0.3 && !f.h;
    // Größe ziehen: Ecke rechts unten (sichtbar, wenn das Feld gewählt ist)
    out.gewaehlt = S.sel === f;
    const cx = f.x + f.w - 2 / W, cy = f.y + (f.s || 11) * 1.35 / H;
    ev('pointerdown', cx, cy); await wait(50); ev('pointermove', f.x + 0.2, f.y + 0.03); await wait(50); ev('pointermove', f.x + 0.45, f.y + 0.12); await wait(50); ev('pointerup', f.x + 0.45, f.y + 0.12); await wait(80);
    out.groesseGezogen = Math.abs(f.w - 0.47) < 0.03 && Math.abs(f.h - 0.12) < 0.03 && f.x === 0.1 && Math.abs(f.y - 0.3) < 0.002;
    // Hoeher/niedriger per Knopf
    const h0 = f.h; document.querySelector('.pe-props [title^="Feld höher"]').click(); await wait(50); out.hoeher = f.h > h0; document.querySelector('.pe-props [title^="Feld niedriger"]').click(); await wait(50);
    // zweites, schmales und niedriges Feld fuer den Ueberlauf-Test
    antworten.push('Klein'); [...document.querySelectorAll('.pe-tools button')].find(b => b.textContent === '+ Feld').click(); ev('pointerdown', 0.1, 0.6); await wait(80); ev('pointerup', 0.1, 0.6); await wait(80);
    const g = S.fields[1]; g.w = 0.2; g.h = 0.05; g.s = 11;
    [...document.querySelectorAll('.pe-tools button')].find(b => b.textContent === 'Speichern').click(); await wait(200);
    out.gespeichert = t.fields.length === 2 && t.fields[0].h > 0.1 && Math.abs(t.fields[0].w - f.w) < 0.001;
    const p = { id: 'pg1', nr: 1, anrede: 'Frau', vorname: 'Erika', nachname: 'Probefrau', dob: '03.04.1985', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now() };
    patients.length = 0; patients.push(p); FLC = null; persist(); await addTplTo(p, t, null, 0); const d = p.dokumente[0];
    await pdfEdit(p, d); await wait(800);
    const E = pdfEditState(), ov = E.pages[0].ov;
    const tippe = async (fx, fy, v) => { const r = ov.getBoundingClientRect(); ov.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, pointerId: 3, bubbles: true, pointerType: 'mouse' })); await wait(150); const ta = document.querySelector('.ka-dlg textarea'); ta.value = v; [...document.querySelectorAll('.ka-dlg .btn-save')][0].click(); await wait(120); };
    [...document.querySelectorAll('.pe-tools [data-tool]')].find(b => b.dataset.tool === 'text').click();
    const wort = n => Array.from({ length: n }, (_, i) => 'Wort' + i).join(' ');
    // 0) Blättern-Modus (Standard): freies Feld antippen öffnet das Textfenster, eingetragenen Text antippen ändert ihn, ein Stiftstrich öffnet nichts
    const klick = (fx, fy, typ) => { const r = ov.getBoundingClientRect(), o = { clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, pointerId: 7, bubbles: true, pointerType: typ || 'touch' }; ov.dispatchEvent(new PointerEvent('pointerdown', o)); ov.dispatchEvent(new PointerEvent('pointerup', o)); ov.dispatchEvent(new PointerEvent('click', o)); };
    const dlg = () => document.querySelector('.ka-dlg textarea');
    [...document.querySelectorAll('.pe-tools [data-tool]')].find(b => b.dataset.tool === 'hand').click(); await wait(50);
    out.standardBlaettern = E.tool === 'hand';
    klick(0.5, 0.9); await wait(150); out.leereStelleNichts = !dlg();
    klick(f.x + 0.05, f.y + 0.02); await wait(200); out.feldOeffnetFenster = !!dlg();
    if (dlg()) { dlg().value = 'Antippen im Blättern-Modus'; [...document.querySelectorAll('.ka-dlg .btn-save')][0].click(); await wait(150); }
    out.feldGefuellt = E.items.length === 1 && E.items[0].fid === f.id && E.items[0].txt === 'Antippen im Blättern-Modus';
    klick(f.x + 0.05, f.y + 0.02); await wait(200); out.textAntippenAendert = !!dlg() && dlg().value === 'Antippen im Blättern-Modus';
    if (dlg()) { dlg().value = 'Geändert'; [...document.querySelectorAll('.ka-dlg .btn-save')][0].click(); await wait(150); }
    out.textGeaendert = E.items.length === 1 && E.items[0].txt === 'Geändert';
    klick(g.x + 0.02, g.y + 0.01, 'pen'); await wait(150); out.stiftOeffnetNichts = !dlg();
    E.items.length = 0; [...document.querySelectorAll('.pe-tools [data-tool]')].find(b => b.dataset.tool === 'text').click();
    // 1) mittel langer Text im grossen Feld: passt (evtl. mit kleinerer Schrift), keine Anlage
    await tippe(f.x + 0.02, f.y + 0.01, wort(40));
    const a = E.items[0]; out.passt = a.t === 'text' && a.fid === f.id && !a.ov && a.s * W <= (f.s || 11) + 0.01 && a.bw < f.w;
    // 2) langer Text im kleinen Feld: kleinste Schrift (5 pt), Ueberlauf
    const lang = wort(400) + ' ENDE'; await tippe(g.x + 0.01, g.y + 0.005, lang);
    const b = E.items[1]; out.ueberlauf = b.ov === 1 && Math.abs(b.s * W - 5) < 0.01 && b.txt === lang;
    [...document.querySelectorAll('.pe-tools button')].find(x => x.textContent === 'Speichern').click(); await wait(2500);
    const ps = await seiten(await fileBlob(d));
    out.anlageSeite = ps.length >= 2;
    out.hauptMitPunkten = /\.\.\.\s*$/.test(ps[0].trim()) || /Wort\d+ \.\.\./.test(ps[0]) && !/ENDE/.test(ps[0]) && /Wort0 /.test(ps[0]);
    out.anlageVollstaendig = ps.slice(1).join(' ').includes('Wort0') && ps.slice(1).join(' ').includes('Wort399 ENDE') && /Anlage zu .Klein./.test(ps.slice(1).join(' '));
    out.mittelOhneAnlage = !/Anlage zu .Präparat./.test(ps.join(' '));
    return out;
  });
  for (const k of Object.keys(r).filter(k => !k.startsWith('_'))) assert.equal(r[k], true, 'Feldgröße/Anlage: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Feldgröße und Anlage OK (Größe ziehen, Höhe, Text füllt Feld, Überlauf mit „...“ und Anlage)');
} finally { await browser.close(); }
