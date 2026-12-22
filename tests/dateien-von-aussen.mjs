import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Dateien von außen (Postfach-Anhang, Handy, Sicherung, Patienten-Import): getarnte Dateien dürfen beim Öffnen keinen Code
// ausführen, fehlerhafte Pakete dürfen nichts löschen oder die App unbrauchbar machen. Ausschließlich erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.addInitScript(() => { try { if (location.protocol !== 'blob:' && !window.opener) localStorage.clear(); } catch {} });
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', err => pageErrors.push(String(err?.stack || err)));
// Nachgebautes Postfach
const box = new Map(), geloescht = [];
await page.route('**/wp-json/ka/v1/**', async r => {
  const t = r.request().postDataBuffer().toString('latin1'), f = n => (new RegExp('name="' + n + '"\\r\\n\\r\\n([^\\r]*)').exec(t) || [])[1];
  const a = f('a'), id = f('id'); let o = { ok: true, rev: 0, objs: [], pub: true };
  if (a === 'status') o.inbox = [...box.keys()].map(id => ({ id, ts: Date.now() }));
  if (a === 'ibget') o.d = box.get(id);
  if (a === 'ibdel') { box.delete(id); geloescht.push(id); }
  await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
});

try {
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForSelector('#al-pw2', { state: 'visible', timeout: 10000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!');
  await page.fill('#al-pw2', 'CiAppPasswort-123!');
  await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  await page.evaluate(() => {
    window.__al = []; window.__cf = []; window.alert = m => __al.push(String(m)); window.kaConfirm = async m => { __cf.push(String(m)); return true; }; window.kaPrompt = async () => '';
    window.mkP = (id, v, n, x) => Object.assign({ id, nr: id, vorname: v, nachname: n, dob: '01.02.1990', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now() }, x || {});
  });

  // 1) Getarnte Dateien öffnen (wie aus Sicherung oder Abgleich): kein Code, echte PDF und Bilder behalten ihren Typ
  const html = '<script>window.name="PWN";document.title="PWN"</script>', svg = '<svg xmlns="http://www.w3.org/2000/svg"><script>document.documentElement.setAttribute("data-pwn","1")</script></svg>';
  for (const [name, type, inhalt] of [['Befund.pdf', 'text/html', html], ['Bild.png', 'image/svg+xml', svg], ['Bild2.png', 'text/html', html], ['Ohne.png', '', html], ['Xhtml.pdf', 'application/xhtml+xml', svg]]) {
    await page.evaluate(async ([name, type, inhalt]) => {
      const id = newId(); await fPut(id, name, new Blob([inhalt], { type }));
      window.__f = { id, ts: Date.now(), name, kat: 'Sonstiges' }; patients.length = 0; patients.push(mkP(1, 'Ina', 'Probe', { dokumente: [__f] })); curP = patients[0];
    }, [name, type, inhalt]);
    for (const weg of ['Vorschau', 'Suche']) {
      if (weg === 'Suche' && !/pdf$/.test(name)) continue;   // Bilder lädt die Suche nur herunter
      const popP = context.waitForEvent('page', { timeout: 5000 });
      if (weg === 'Suche') await page.evaluate(() => gsOpenFile(patients[0], __f));
      else {
        await page.evaluate(() => docPreview(__f));
        await page.waitForFunction(() => [...document.querySelectorAll('.dp-ov a')].some(a => a.textContent === 'Öffnen' && /^blob:/.test(a.href)), null, { timeout: 5000 });
        await page.evaluate(() => [...document.querySelectorAll('.dp-ov a')].find(a => a.textContent === 'Öffnen').click());
      }
      const pop = await popP; await pop.waitForTimeout(500);
      const pwn = await pop.evaluate(() => document.title === 'PWN' || window.name === 'PWN' || document.documentElement.hasAttribute('data-pwn')).catch(() => false);
      assert.equal(pwn, false, name + ' (' + type + ', ' + weg + '): Code in der Datei wurde ausgeführt');
      await pop.close(); await page.evaluate(() => document.querySelectorAll('.dp-ov').forEach(x => x.remove()));
    }
  }
  const typen = await page.evaluate(async () => {
    const t = (n, ty) => blobSafe(new Blob(['x'], { type: ty }), n).type, png = new Blob(['x'], { type: 'image/png' });
    return { pdf: t('a.pdf', 'application/pdf'), jpg: t('a.jpg', 'image/jpeg'), video: t('a.mp4', 'video/mp4'), leerPdf: t('a.pdf', ''), html: t('a.html', 'text/html'), svg: t('a.svg', 'image/svg+xml'), gleich: blobSafe(png, 'a.png') === png,
      js: await fileURL({ dataUrl: 'javascript:alert(1)' }), data: await fileURL({ dataUrl: 'data:image/png;base64,AA==' }) };
  });
  assert.deepEqual(typen, { pdf: 'application/pdf', jpg: 'image/jpeg', video: 'video/mp4', leerPdf: 'application/pdf', html: 'application/octet-stream', svg: 'application/octet-stream', gleich: true, js: null, data: 'data:image/png;base64,AA==' });

  // 2) Postfach mit echter Verschlüsselung: Anhang muss eine PDF sein und bekommt immer die Endung .pdf
  const pakete = await page.evaluate(async () => {
    const kp = await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
    kaSet('ka_sync', JSON.stringify({ tok: 'a'.repeat(64), ek: 'b'.repeat(64), priv: await crypto.subtle.exportKey('jwk', kp.privateKey) })); await kaIdle(); KS.setMode('manuell');
    const b64 = s => btoa(s), pack = async o => {
      const ak = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']), raw = new Uint8Array(await crypto.subtle.exportKey('raw', ak)), iv = crypto.getRandomValues(new Uint8Array(12));
      const w = new Uint8Array(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, kp.publicKey, raw)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, ak, new TextEncoder().encode(JSON.stringify(o))));
      const u = new Uint8Array(2 + w.length + 12 + ct.length); u[0] = w.length >> 8; u[1] = w.length & 255; u.set(w, 2); u.set(iv, 2 + w.length); u.set(ct, 14 + w.length); return toB64(u);
    };
    const d = (v, n) => ({ format: 'ka-formular', version: 1, typ: 'anmeldung', patient: { vorname: v, nachname: n, dob: '01.02.1990' }, angaben: {}, extra: [] });
    patients.length = 0; __al.length = 0; __cf.length = 0;
    return { gut: await pack({ daten: d('Gina', 'Gut'), pdf: b64('%PDF-1.7 Probe'), pdfName: 'Anmeldung_Probe.pdf' }), name: await pack({ daten: d('Nora', 'Name'), pdf: b64('%PDF-1.7 Probe'), pdfName: '../x/Anmeldung.pdf.html' }), keinPdf: await pack({ daten: d('Hanna', 'Html'), pdf: b64('<html><script>1</script>'), pdfName: 'Anmeldung.pdf' }) };
  });
  for (const [k, v] of Object.entries(pakete)) box.set(k, v);
  await page.evaluate(() => KS.abrufen(false));
  const post = await page.evaluate(() => ({ namen: patients.map(p => p.nachname).sort(), dok: patients.flatMap(p => p.dokumente.map(x => x.name)).sort(), frage: __cf.filter(x => /fehlerhaft aufgebaut/.test(x)).length }));
  assert.deepEqual(post, { namen: ['Gut', 'Name'], dok: ['Anmeldung.pdf.html.pdf', 'Anmeldung_Probe.pdf'], frage: 1 }, 'Postfach: ' + JSON.stringify(post));
  assert.deepEqual(geloescht.slice().sort(), ['gut', 'keinPdf', 'name'], 'Postfach nach dem Abrufen: ' + geloescht);

  // 3) Foto vom Handy: SVG und unsinnige Nachrichten werden abgelehnt, JPEG angenommen
  const handy = await page.evaluate(async () => {
    await kvLoad('verbindung.js'); const acks = [], files = [], dc = { send: m => acks.push(JSON.parse(m)) };
    KV.fotoHost({ dc }, async f => { files.push(f.type); return true; }, () => {});
    const schick = async (id, type, bytes) => { const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(x => x.toString(16).padStart(2, '0')).join(''); dc.onmessage({ data: JSON.stringify({ t: 'file', id, name: 'Bild.png', type, size: bytes.length, sum: h }) }); dc.onmessage({ data: bytes.buffer }); await new Promise(r => setTimeout(r, 100)); };
    dc.onmessage({ data: 'null' }); dc.onmessage({ data: '7' });
    await schick('a', 'image/svg+xml', new TextEncoder().encode('<svg/>')); await schick('b', 'image/jpeg', new Uint8Array([255, 216, 255, 1]));
    return { acks: acks.map(a => a.id + ':' + a.ok), files };
  });
  assert.deepEqual(handy, { acks: ['a:false', 'b:true'], files: ['image/jpeg'] }, 'Handy: ' + JSON.stringify(handy));

  // 4) Fehlerhafte Sicherung: nichts ändert sich; eine korrekte ältere Sicherung lädt weiter
  const sich = await page.evaluate(async () => {
    const T = { id: 1, date: '2026-12-22', time: '10:00', dur: 30, patient: 'Ina Probe', behandlung: 'Test' }, P = { id: 1, vorname: 'Ina', nachname: 'Probe' };
    patients.length = 0; events.length = 0; patients.push(mkP(9, 'Alt', 'Bestand')); persist(); await kaIdle();
    const kaputt = { terminLeer: { events: [{}] }, terminNull: { events: [null] }, patNull: { patients: [null] }, akte: { patients: [{ vorname: 'a', nachname: 'b', bilder: 'x' }] }, rechnung: { invoices: [null] }, todo: { todos: [null] }, ausgabe: { ausgaben: [null] }, entwurf: { entw: [null] }, vorlage: { templates: [null] }, lager: { lager: { produkte: [null] } } }, out = { durch: [] };
    for (const [k, o] of Object.entries(kaputt)) { __al.length = 0; await applyImport(Object.assign({ events: [T], patients: [P] }, o), null); if (!/nicht übernommen/.test(__al.join()) || patients.length !== 1 || patients[0].nachname !== 'Bestand') out.durch.push(k); }
    __al.length = 0; await applyImport({ events: [T], patients: [P] }, null); out.gut = patients.length === 1 && patients[0].nachname === 'Probe' && events.length === 1 && /geladen/.test(__al.join());
    return out;
  });
  assert.deepEqual(sich, { durch: [], gut: true }, 'Sicherung: ' + JSON.stringify(sich));

  // 5) Patienten-Import: fehlerhaftes Paket lässt Akte und Dateien unverändert; korrektes Paket ersetzt wie bisher
  const imp = await page.evaluate(async () => {
    const out = {}, neu = async () => { patients.length = 0; events.length = 0; const id = newId(); await fPut(id, 'alt.png', new Blob(['x'], { type: 'image/png' })); patients.push(mkP(1, 'Ina', 'Probe', { bilder: [{ id, ts: 1, name: 'alt.png' }] })); __al.length = 0; return id; };
    const lauf = src => doImportPatienten({ format: 'ka-patienten', patients: [src] }, { 'neu.png': new Blob(['neu'], { type: 'image/png' }) });
    const I = { vorname: 'Ina', nachname: 'Probe' };
    for (const [k, x] of Object.entries({ doku: { doku: 'x' }, bild: { bilder: [null] }, termin: { termine: 'x' }, medikation: { medikation: 5 } })) { const id = await neu(); await lauf(Object.assign({}, I, x)); out[k] = !!(await fGet(id)) && patients.length === 1 && patients[0].bilder.length === 1 && /nichts geändert/.test(__al.join()); }
    let id = await neu(); await lauf(null); out.leer = !!(await fGet(id)) && patients.length === 1;
    id = await neu(); await lauf(Object.assign({}, I, { doku: [{ ts: 1e300, text: 'a' }], termine: [{ ts: 1e300 }], bilder: [{ datei: 'neu.png', ts: '2026-01-02 10:00' }] })); await new Promise(r => setTimeout(r, 200));
    out.ersetzt = !(await fGet(id)) && patients.length === 1 && patients[0].id === 1 && patients[0].bilder.length === 1 && !!(await fGet(patients[0].bilder[0].id));
    out.datum = /^\d{4}-\d{2}-\d{2}$/.test(events[0].date);
    viewAkte(patients[0]); out.akteOffen = document.getElementById('modal-akte').classList.contains('active');
    return out;
  });
  assert.deepEqual(imp, { doku: true, bild: true, termin: true, medikation: true, leer: true, ersetzt: true, datum: true, akteOffen: true }, 'Import: ' + JSON.stringify(imp));

  // 6) PDF-Anzeige: Code-Erzeugung in pdf.js ist abgeschaltet (CVE-2024-4367), die Sicherheitsrichtlinie blockiert sie zusätzlich
  const quell = await page.evaluate(async () => { const t = (await Promise.all(['index.html', 'pdfedit.js'].map(f => fetch(f).then(r => r.text())))).join('\n'); return { alle: (t.match(/\.getDocument\(/g) || []).length, aus: (t.match(/\.getDocument\([^;]*?isEvalSupported: false \}\)/g) || []).length }; });
  assert.ok(quell.alle > 0 && quell.alle === quell.aus, 'pdf.js ohne isEvalSupported: false: ' + JSON.stringify(quell));

  // 7) CSV-Export: Namen wirken in Excel nicht als Formel, Zahlen und normale Texte bleiben unverändert
  const csv = await page.evaluate(() => exCsv([['=HYPERLINK(1)', '+49 x', '@a', '-12,50', '-1.234,00', 'Ina Probe', '-', 'a;b']]).replace(/^\uFEFF/, '').trim());
  assert.equal(csv, "'=HYPERLINK(1);'+49 x;'@a;-12,50;-1.234,00;Ina Probe;-;\"a;b\"");

  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Dateien von außen OK (getarnte Dateien, Postfach-Anhang, Handy, Sicherung, Patienten-Import, PDF-Anzeige)');
} finally {
  await browser.close();
}
