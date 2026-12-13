import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Fotos vom Handy: Tablet öffnet aus der Akte die Verbindung, das Handy sendet ein Foto direkt (WebRTC), es landet geprüft in genau dieser Akte.
// Gegenprobe: eine Datei, die kein Bild ist, wird abgelehnt und nicht gespeichert. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const dir = base.replace(/[^/]*$/, '');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const browser = await chromium.launch({ headless: true, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--disable-features=WebRtcHideLocalIpsWithMdns'], ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1000, height: 900 }, permissions: ['camera'] });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const tablet = await context.newPage(); tablet.on('pageerror', e => pageErrors.push('Tablet: ' + e));
  await tablet.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await tablet.fill('#al-pw', 'CiAppPasswort-123!'); await tablet.fill('#al-pw2', 'CiAppPasswort-123!'); await tablet.click('#al-submit');
  await tablet.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  await tablet.evaluate(async () => {
    patients.length = 0; events.length = 0;
    const mk = (id, vn, nn) => ({ id, nr: id === 'f1' ? 1 : 2, anrede: 'Frau', vorname: vn, nachname: nn, dob: '01.02.1990', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now() });
    patients.push(mk('f1', 'Frieda', 'Foto'), mk('f2', 'Andere', 'Akte')); FLC = null; persist();
    viewAkte(patients[0]); await new Promise(r => setTimeout(r, 400));
  });
  // Menü „Hinzufügen“ in Anlagen: „Fotos vom Handy“ öffnet die Fotoauswahl (Quick Share-Empfang), der QR-Weg steht darunter
  const menue = await tablet.evaluate(async () => {
    window.medFilter = 'bild'; const b = document.createElement('button'); document.body.appendChild(b);
    medAddMenu({ stopPropagation() {}, currentTarget: b }); await new Promise(r => setTimeout(r, 100));
    const m = document.getElementById('tl-menu'), t = m ? m.textContent : '', it = [...(m ? m.querySelectorAll('button') : [])].find(x => x.firstChild && x.firstChild.textContent === 'Fotos vom Handy');
    let geklickt = 0; const inp = document.getElementById('a-img-in'); inp.click = () => { geklickt++; };
    if (it) it.click(); await new Promise(r => setTimeout(r, 100));
    m && (m.style.display = 'none'); b.remove();
    return { t, geklickt, multiple: inp.multiple };
  });
  assert.match(menue.t, /Fotos vom Handy per QR-Code/); assert.match(menue.t, /Quick Share/); assert.equal(menue.geklickt, 1, 'Fotos vom Handy öffnet die Fotoauswahl'); assert.ok(menue.multiple);
  await tablet.evaluate(() => kvOpen('foto'));
  await tablet.waitForFunction(() => window.KV && KV.last && KV.last.code, null, { timeout: 15000 });
  assert.match(await tablet.textContent('#kv-title'), /Fotos vom Handy · FOTO, Frieda/);
  // Der QR-Code enthält den Link mit Angebot und Foto-Modus, aber keinen Namen
  const link = await tablet.evaluate(() => { const c = document.querySelector('#kv-main canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height), r = jsQR(d.data, c.width, c.height); return r ? r.data : null; });
  assert.ok(link && /verbindung\.html#o=[A-Za-z0-9_-]+&m=f$/.test(link), 'Link im QR-Code falsch: ' + link);
  assert.ok(!/Frieda|Foto,/i.test(link.replace(/^.*#o=[A-Za-z0-9_-]+/, '')), 'Name im Link');
  // Inzwischen eine andere Akte öffnen: das Foto muss trotzdem in die Akte, aus der gestartet wurde
  await tablet.evaluate(() => { curP = patients[1]; });
  const handy = await context.newPage(); handy.on('pageerror', e => pageErrors.push('Handy: ' + e));
  await handy.goto(dir + link.replace(/^.*verbindung\.html/, 'verbindung.html'), { waitUntil: 'load', timeout: 30000 });
  await handy.waitForFunction(() => window.KV && KV.lastAnswer, null, { timeout: 15000 });
  assert.equal(await handy.textContent('#note'), 'Die Fotos gehen direkt und verschlüsselt ans Tablet, ohne Server. Diese Seite speichert auf dem Handy nichts.');
  const antwort = await handy.evaluate(() => KV.lastAnswer);
  await tablet.evaluate(() => { document.querySelector('#kv-ov details').open = true; }); await tablet.fill('#kv-paste', antwort); await tablet.click('#kv-pastego');
  await handy.waitForSelector('#foto', { state: 'visible', timeout: 40000 });
  await tablet.waitForFunction(() => /Verbunden/.test(document.getElementById('kv-status').textContent), null, { timeout: 10000 });
  // Foto senden
  await handy.setInputFiles('#f-gal-in', { name: 'Test.png', mimeType: 'image/png', buffer: PNG });
  await handy.waitForSelector('.fi.ok', { timeout: 20000 });
  await tablet.waitForFunction(() => document.querySelectorAll('#kv-fotos img').length === 1, null, { timeout: 10000 });
  const r1 = await tablet.evaluate(async () => { const p = patients[0], q = patients[1], b = (p.bilder || [])[0]; return { n: (p.bilder || []).length, andere: (q.bilder || []).length, name: b && b.name, datei: b ? !!(await fGet(b.id)) : false, status: document.getElementById('kv-status').textContent }; });
  assert.equal(r1.n, 1, 'Foto nicht in der Akte'); assert.equal(r1.andere, 0, 'Foto in falscher Akte'); assert.ok(r1.datei, 'Bilddatei fehlt im Speicher');
  assert.equal(r1.name, 'Test.jpg'); assert.match(r1.status, /1 Foto übernommen/);
  assert.match(await handy.textContent('#st'), /1 Foto in der Akte/);
  // Gegenprobe: keine Bilddatei
  await handy.setInputFiles('#f-gal-in', { name: 'notiz.txt', mimeType: 'text/plain', buffer: Buffer.from('kein Bild') });
  await handy.waitForSelector('.fi.bad', { timeout: 20000 });
  assert.equal(await tablet.evaluate(() => patients[0].bilder.length), 1, 'Nicht-Bild wurde gespeichert');
  // Fertig schließt das Fenster, das Handy meldet das Ende
  await tablet.click('#kv-close');
  await handy.waitForFunction(() => /Verbindung beendet/.test(document.getElementById('st').textContent), null, { timeout: 20000 });
  assert.deepEqual(pageErrors, []);
  console.log('Fotos vom Handy OK (Verbindung, Foto in der richtigen Akte, Prüfsumme, Ablehnung, Ende)');
} finally { await browser.close(); }
