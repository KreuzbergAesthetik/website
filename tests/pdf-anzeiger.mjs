import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';

// PDF-Anzeiger (pdf.js): richtige Fassung, eingescannte Bilder (Fax, JBIG2, JPEG 2000), Formular-Erkennung in PDFs, Text lesen,
// Freigabe nach dem Schließen, beschädigte Datei, offline verfügbar. Erfundene Daten, künstlich erzeugte Bilder (links schwarz, rechts weiß).
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const SCAN = {
  fax: 'JVBERi0xLjcKMSAwIG9iago8PC9UeXBlL0NhdGFsb2cvUGFnZXMgMiAwIFI+PgplbmRvYmoKMiAwIG9iago8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PgplbmRvYmoKMyAwIG9iago8PC9UeXBlL1BhZ2UvUGFyZW50IDIgMCBSL01lZGlhQm94WzAgMCA0MDAgMzAwXS9SZXNvdXJjZXM8PC9YT2JqZWN0PDwvSSA1IDAgUj4+Pj4vQ29udGVudHMgNCAwIFI+PgplbmRvYmoKNCAwIG9iago8PC9MZW5ndGggMjg+PnN0cmVhbQpxIDQwMCAwIDAgMzAwIDAgMCBjbSAvSSBEbyBRCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8PC9UeXBlL1hPYmplY3QvU3VidHlwZS9JbWFnZS9XaWR0aCAyMDAvSGVpZ2h0IDE1MC9Db2xvclNwYWNlL0RldmljZUdyYXkvQml0c1BlckNvbXBvbmVudCAxL0ZpbHRlci9DQ0lUVEZheERlY29kZS9EZWNvZGVQYXJtczw8L0sgLTEvQ29sdW1ucyAyMDAvUm93cyAxNTAvQmxhY2tJczEgdHJ1ZT4+L0xlbmd0aCA0NT4+c3RyZWFtCjsVA8NT/////////////////////////////////////////////////wAQAQplbmRzdHJlYW0KZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAwOSAwMDAwMCBuIAowMDAwMDAwMDU0IDAwMDAwIG4gCjAwMDAwMDAxMDUgMDAwMDAgbiAKMDAwMDAwMDIxOSAwMDAwMCBuIAowMDAwMDAwMjk0IDAwMDAwIG4gCnRyYWlsZXI8PC9TaXplIDYvUm9vdCAxIDAgUj4+CnN0YXJ0eHJlZgo1NTMKJSVFT0Y=',
  jbig2: 'JVBERi0xLjcKMSAwIG9iago8PC9UeXBlL0NhdGFsb2cvUGFnZXMgMiAwIFI+PgplbmRvYmoKMiAwIG9iago8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PgplbmRvYmoKMyAwIG9iago8PC9UeXBlL1BhZ2UvUGFyZW50IDIgMCBSL01lZGlhQm94WzAgMCA0MDAgMzAwXS9SZXNvdXJjZXM8PC9YT2JqZWN0PDwvSSA1IDAgUj4+Pj4vQ29udGVudHMgNCAwIFI+PgplbmRvYmoKNCAwIG9iago8PC9MZW5ndGggMjg+PnN0cmVhbQpxIDQwMCAwIDAgMzAwIDAgMCBjbSAvSSBEbyBRCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8PC9UeXBlL1hPYmplY3QvU3VidHlwZS9JbWFnZS9XaWR0aCAyMDAvSGVpZ2h0IDE1MC9Db2xvclNwYWNlL0RldmljZUdyYXkvQml0c1BlckNvbXBvbmVudCAxL0ZpbHRlci9KQklHMkRlY29kZS9MZW5ndGggMTA0Pj5zdHJlYW0KAAAAADAAAQAAABMAAADIAAAAlgAAAAAAAAAAAAAAAAAAASYAAQAAAD8AAADIAAAAlgAAAAAAAAAAAAE7FQPDU/////////////////////////////////////////////////8AEAEKZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1NCAwMDAwMCBuIAowMDAwMDAwMTA1IDAwMDAwIG4gCjAwMDAwMDAyMTkgMDAwMDAgbiAKMDAwMDAwMDI5NCAwMDAwMCBuIAp0cmFpbGVyPDwvU2l6ZSA2L1Jvb3QgMSAwIFI+PgpzdGFydHhyZWYKNTU0CiUlRU9G',
  jpx: 'JVBERi0xLjcKMSAwIG9iago8PC9UeXBlL0NhdGFsb2cvUGFnZXMgMiAwIFI+PgplbmRvYmoKMiAwIG9iago8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PgplbmRvYmoKMyAwIG9iago8PC9UeXBlL1BhZ2UvUGFyZW50IDIgMCBSL01lZGlhQm94WzAgMCA0MDAgMzAwXS9SZXNvdXJjZXM8PC9YT2JqZWN0PDwvSSA1IDAgUj4+Pj4vQ29udGVudHMgNCAwIFI+PgplbmRvYmoKNCAwIG9iago8PC9MZW5ndGggMjg+PnN0cmVhbQpxIDQwMCAwIDAgMzAwIDAgMCBjbSAvSSBEbyBRCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8PC9UeXBlL1hPYmplY3QvU3VidHlwZS9JbWFnZS9XaWR0aCAyMDAvSGVpZ2h0IDE1MC9Db2xvclNwYWNlL0RldmljZVJHQi9CaXRzUGVyQ29tcG9uZW50IDgvRmlsdGVyL0pQWERlY29kZS9MZW5ndGggNzMwPj5zdHJlYW0KAAAADGpQICANCocKAAAAFGZ0eXBqcDIgAAAAAGpwMiAAAAAtanAyaAAAABZpaGRyAAAAlgAAAMgAAwcHAAAAAAAPY29scgEAAAAAABAAAAKNanAyY/9P/1EALwAAAAAAyAAAAJYAAAAAAAAAAAAAAMgAAACWAAAAAAAAAAAAAwcBAQcBAQcBAf9SAAwAAAABAAUEBAAB/1wAE0BASEhQSEhQSEhQSEhQSEhQ/2QAJQABQ3JlYXRlZCBieSBPcGVuSlBFRyB2ZXJzaW9uIDIuNS40/5AACgAAAAACBgAB/5PfgRARUCLSxMxtUJLAABJeClf2WXBTwdu23Ec+tByc1mnEob6Q34EQEVAi0sTMbVCSwAASXgpX9llwU8HbttxHPrQcnNZpxKG+kN+BEBFQItLEzG1QksAAEl4KV/ZZcFPB27bcRz60HJzWacShvpDPwCwiGqNWZ/Mt9xiZTc/ALCIao1Zn8y33GJlNz8AsIhqjVmfzLfcYmU3PwDgxfcc2MujzPCA9o+wtTs/AODF9xzYy6PM8ID2j7C1Oz8A4MX3HNjLo8zwgPaPsLU7H2iwAUEPHPikt7XyA1Mm4tdslacTDFrd6OMfaLABQQ8c+KS3tfIDUybi12yVpxMMWt3o4x9osAFBDxz4pLe18gNTJuLXbJWnEwxa3ejjPwMyDwq7mfOCr5vtWADGRzwfPwA/Ctuvm+b5vm87vTfN83zfN83zfN5sdm+b5vm+b5vm+bz/PwMyDwq7mfOCr5vtWADGRzwfPwA/Ctuvm+b5vm87vTfN83zfN83zfN5sdm+b5vm+b5vm+bz/PwMyDwq7mfOCr5vtWADGRzwfPwA/Ctuvm+b5vm87vTfN83zfN83zfN5sdm+b5vm+b5vm+bz/j9oQ/aDCeXzFP/yktX55fMSuIv+P2hD9oMJ5fMU//KS1fnl8xK4i/4/aEP2gwnl8xT/8pLV+eXzEriL//2QplbmRzdHJlYW0KZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAwOSAwMDAwMCBuIAowMDAwMDAwMDU0IDAwMDAwIG4gCjAwMDAwMDAxMDUgMDAwMDAgbiAKMDAwMDAwMDIxOSAwMDAwMCBuIAowMDAwMDAwMjk0IDAwMDAwIG4gCnRyYWlsZXI8PC9TaXplIDYvUm9vdCAxIDAgUj4+CnN0YXJ0eHJlZgoxMTc3CiUlRU9G',
};
const lies = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ver = (lies('index.html').match(/PJS_V = '([^']+)'/) || [])[1];
for (const f of ['pdfjs.min.js', 'pdfjs.worker.min.js']) assert.ok(ver && lies(f).includes('"' + ver + '"'), f + ' passt nicht zu PJS_V ' + ver);
const quelle = ['index.html', 'pdfedit.js', 'docs.js', 'pdfschutz.js'].map(lies).join('\n');
assert.equal((quelle.match(/\.getDocument\(/g) || []).length, 1, 'PDFs nur über pdfOpen öffnen');
assert.ok(!/new Function\(|\beval\(/.test(lies('pdfjs.min.js')), 'pdf.js erzeugt Code zur Laufzeit');

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', err => pageErrors.push(String(err?.stack || err)));

try {
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForSelector('#al-pw2', { state: 'visible', timeout: 10000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!');
  await page.fill('#al-pw2', 'CiAppPasswort-123!');
  await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });

  const pruefe = () => page.evaluate(async SCAN => {
    const out = {}, datei = async (id, name, b) => { await fPut(id, name, b); return { id, ts: Date.now(), name }; };
    const hell = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const p = q => x.getImageData(Math.round(i.width * q), Math.round(i.height / 2), 1, 1).data[0]; return [p(0.25) < 60 ? 'schwarz' : p(0.25) > 200 ? 'weiß' : 'grau', p(0.75) < 60 ? 'schwarz' : p(0.75) > 200 ? 'weiß' : 'grau']; };
    for (const k of Object.keys(SCAN)) { const d = await datei(newId(), k + '.pdf', new Blob([fromB64(SCAN[k])], { type: 'application/pdf' })); try { out[k] = (await hell(await pdfThumb(d, 400))).join('/'); } catch (e) { out[k] = String(e); } }
    // Ausgefülltes Formular als PDF: die eingebetteten Daten werden erkannt, eine normale PDF nicht
    const L = await loadPdfLib(), mach = async j => { const d = await L.PDFDocument.create(), g = d.addPage([300, 200]); g.drawText('Probe äöü €', { x: 20, y: 100, size: 14 }); if (j) await d.attach(new TextEncoder().encode(JSON.stringify(j)), 'formulardaten.json', { mimeType: 'application/json' }); return new File([await d.save()], 'Anmeldung.pdf', { type: 'application/pdf' }); };
    const f = await mach({ format: 'ka-formular', typ: 'anmeldung', patient: { vorname: 'Ina', nachname: 'Pröbe' } }), n = await mach(null);
    out.formular = (await detectFormulare([f])).map(x => x.d.patient.nachname + (x.pdf === f)).join(); out.normal = (await detectFormulare([n])).length;
    out.text = (await pdfPages(n))[0].map(i => i.str).join('');
    try { await pdfPages(new Blob(['%PDF-1.7 kaputt'])); out.kaputt = 'offen'; } catch { out.kaputt = 'Fehler'; }
    return out;
  }, SCAN);
  const r = await pruefe();
  // Fax und JBIG2 kennen je nach Kodierung vertauschte Farben; entscheidend ist, dass beide Hälften gezeichnet sind und sich unterscheiden
  assert.equal(r.jpx, 'schwarz/weiß', 'JPEG 2000: ' + r.jpx);
  for (const k of ['fax', 'jbig2']) assert.ok(['schwarz/weiß', 'weiß/schwarz'].includes(r[k]), k + ': ' + r[k]);
  assert.equal(r.formular, 'Pröbetrue', 'Formulardaten in der PDF nicht erkannt'); assert.equal(r.normal, 0);
  assert.equal(r.text, 'Probe äöü €'); assert.equal(r.kaputt, 'Fehler');
  await page.waitForTimeout(800);
  assert.equal(page.workers().length, 0, 'Hintergrundprozesse nach dem Schließen noch aktiv: ' + page.workers().length);

  // Offline: mit dem Service Worker funktioniert alles ohne Netz (die App meldet ihn nur über https an, im Test von Hand)
  await page.evaluate(() => navigator.serviceWorker.register('sw.js').then(() => true));
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 });
  await context.setOffline(true);
  await page.reload(); await page.waitForFunction(() => window.KA && (KA.booted === true || document.querySelector('#al-pw')?.offsetParent), null, { timeout: 15000 });
  if (await page.isVisible('#al-pw')) { await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.click('#al-submit'); }
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  assert.deepEqual(await pruefe(), r, 'Offline anderes Ergebnis');
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('PDF-Anzeiger OK (Fassung ' + ver + ', Scans, Formular-Erkennung, Text, Freigabe, offline)');
} finally {
  await browser.close();
}
