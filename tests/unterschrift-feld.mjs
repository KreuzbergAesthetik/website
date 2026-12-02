import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Unterschriftsfeld der Vorlage: im Feld-Editor als Feld einrichten und in der Größe ziehen; im Dokument öffnet das Antippen das Unterschriftenfenster,
// die Unterschrift wird in das Feld eingepasst (innerhalb der Feldgrenzen), Speichern nimmt sie als Unterschrift auf. Erfundene Daten.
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
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {}; window.kaConfirm = async () => true; window.kaPrompt = async () => 'x';
    const L = await loadPdfLib(); const doc = await L.PDFDocument.create(); doc.addPage([595, 842]);
    const src = new Blob([await doc.save()], { type: 'application/pdf' }), tid = newId(); await fPut(tid, 'Bogen.pdf', src);
    const t = { id: tid, name: 'Bogen', kat: 'Aufklärung', neu: true }; templates.push(t);
    await tplFields(t); await wait(600);
    const S = tplFieldsState(), ov0 = S.pages[0].ov, W = S.pages[0].W, H = S.pages[0].H;
    const ev = (n, fx, fy) => { const r = ov0.getBoundingClientRect(); ov0.dispatchEvent(new PointerEvent(n, { clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, pointerId: 1, bubbles: true, pointerType: 'mouse' })); };
    const feld = async (k, fx, fy) => { const sel = document.querySelector('.pe-tools select'); sel.value = k; sel.dispatchEvent(new Event('change')); [...document.querySelectorAll('.pe-tools button')].find(b => b.textContent === '+ Feld').click(); ev('pointerdown', fx, fy); await wait(80); ev('pointerup', fx, fy); await wait(80); };
    out.artenVorhanden = [...document.querySelector('.pe-tools select').options].some(o => o.value === 'sig') && [...document.querySelector('.pe-tools select').options].some(o => o.value === 'sig2');
    await feld('sig', 0.1, 0.7); const f = S.fields[0];
    out.sigFeld = f.k === 'sig' && f.w === 0.3 && f.h === 0.07 && S.sel === f;
    // Größe ziehen (Ecke rechts unten)
    ev('pointerdown', f.x + f.w - 2 / W, f.y + f.h); await wait(50); ev('pointermove', f.x + 0.4, f.y + 0.1); await wait(50); ev('pointerup', f.x + 0.4, f.y + 0.1); await wait(80);
    out.groesse = Math.abs(f.w - 0.42) < 0.03 && Math.abs(f.h - 0.1) < 0.03;
    out.ohneSchriftknoepfe = ![...document.querySelectorAll('.pe-props button')].some(b => b.title === 'Schrift größer') && !!document.querySelector('.pe-props [title^="Feld höher"]');
    await feld('sig2', 0.55, 0.7); const g = S.fields[1]; g.w = 0.3; g.h = 0.06;
    [...document.querySelectorAll('.pe-tools button')].find(b => b.textContent === 'Speichern').click(); await wait(200);
    out.gespeichert = t.fields.length === 2 && t.fields[0].k === 'sig' && t.fields[0].h > 0.08 && t.fields[1].k === 'sig2';
    out.vorlageVerlangtUnterschrift = !!(t.sig && t.sig.on && t.sig.free && t.sig2 && t.sig2.on);
    // Dokument: Feld antippen öffnet das Unterschriftenfenster
    const p = { id: 'ps1', nr: 1, anrede: 'Frau', vorname: 'Uta', nachname: 'Unterschrift', dob: '03.04.1985', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now() };
    patients.length = 0; patients.push(p); FLC = null; persist(); await addTplTo(p, t, null, 0); const d = p.dokumente[0];
    await pdfEdit(p, d); await wait(800);
    const E = pdfEditState(), ov = E.pages[0].ov, pg = E.pages[0];
    out.feldgeladen = E.sigf.length === 2;
    const klick = (fx, fy, typ) => { const r = ov.getBoundingClientRect(), o = { clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, pointerId: 7, bubbles: true, pointerType: typ || 'touch' }; ov.dispatchEvent(new PointerEvent('pointerdown', o)); ov.dispatchEvent(new PointerEvent('pointerup', o)); ov.dispatchEvent(new PointerEvent('click', o)); };
    const fenster = () => document.getElementById('modal-sign').classList.contains('active');
    klick(0.5, 0.2); await wait(150); out.daneben = !fenster();
    klick(f.x + 0.05, f.y + 0.03); await wait(300); out.fensterOffen = fenster() && /Uta Unterschrift unterschreibt/.test(document.getElementById('sg-info').textContent);
    const cv = document.getElementById('sg-cv'), c2 = cv.getContext('2d'); c2.strokeStyle = '#111'; c2.lineWidth = 6; c2.beginPath(); c2.moveTo(80, 250); c2.bezierCurveTo(300, 40, 500, 40, 700, 220); c2.stroke();
    sgInk = true; sgBox = { x0: 80, y0: 40, x1: 700, y1: 250 }; sgMeta = { n: 40, t0: 1000, t1: 3200 };
    applySign(); await wait(700);
    const it = E.items[0];
    out.eingefuegt = E.items.length === 1 && it.t === 'sig' && it.who === 'patient' && it.fid === f.id;
    const iw = it.w * pg.W, ih = iw * (it.h || 0), boxW = f.w * pg.W, boxH = f.h * pg.H;
    out.imFeld = it.w * pg.W <= boxW + 0.5 && Math.abs(it.x - (f.x + f.w / 2)) < 0.002 && Math.abs(it.y - (f.y + f.h / 2)) < 0.002;
    // Bild so gross wie moeglich, aber ohne ueber das Feld hinauszuragen: Hoehe des Bildes
    const im = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = it.url; });
    out.hoeheImFeld = it.w * pg.W * (im.height / im.width) <= boxH + 0.5 && (Math.abs(it.w * pg.W - boxW) < 0.5 || Math.abs(it.w * pg.W * (im.height / im.width) - boxH) < 0.5);
    klick(f.x + 0.05, f.y + 0.03); await wait(200); out.zweitesTippenKeinFenster = !fenster();
    out.platzhalterWeg = !(E.sigf.filter(q => q.id === f.id && !E.items.some(x => x.fid === q.id)).length);
    [...document.querySelectorAll('.pe-tools button')].find(b => b.textContent === 'Speichern').click(); await wait(2500);
    out.unterschriftGespeichert = !!d.sig && d.sig.name === 'Uta Unterschrift' && /^[0-9a-f]{64}$/.test(d.sig.hash);
    out.arztOffen = tplState(p, t).s === 'offen2';
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Unterschriftsfeld: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Unterschriftsfeld OK (einrichten, Größe ziehen, Antippen öffnet Fenster, Unterschrift im Feld, speichern)');
} finally { await browser.close(); }
