import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Sicherung (doExport): Dateien werden einzeln gelesen (nicht alle auf einmal, sonst stürzt das Tablet ab), alle landen verschlüsselt und unverändert in der ZIP. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 420, height: 900 } });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {};
    const inh = {}; const L = ['a', 'b', 'c', 'd', 'e'];
    for (const k of L) { const bytes = new Uint8Array(50000 + L.indexOf(k) * 1000); crypto.getRandomValues(bytes.subarray(0, 65536)); inh[k] = bytes; await fPut('sf-' + k, 'Datei_' + k + '.bin', new Blob([bytes], { type: 'application/octet-stream' })); }
    out.verschluesselt = !!KA.enc;
    // alle Dateien auf einmal zu laden ist nicht erlaubt
    window.fAll = () => { throw new Error('fAll darf bei der Sicherung nicht benutzt werden'); };
    const alt = bkParts; bkParts = [];
    document.getElementById('bk-pw').value = 'SicherungsPasswort-123'; document.getElementById('bk-pw2').value = 'SicherungsPasswort-123';
    await doExport();
    out.einTeil = bkParts.length === 1;
    const map = await readZipBlob(bkParts[0]);
    const namen = Object.keys(map).filter(n => /^dateien\//.test(n));
    out.alleDa = L.every(k => namen.indexOf('dateien/sf-' + k + '.enc') >= 0);
    out.datenUndInfo = !!map['daten.json.enc'] && !!map['info.json'];
    // Entschlüsseln und vergleichen
    const info = JSON.parse(await map['info.json'].text()), key = await bkKey('SicherungsPasswort-123', fromB64(info.salt), info.iter);
    const dec = await decEntry(key, new Uint8Array(await map['dateien/sf-c.enc'].arrayBuffer()));
    out.gleich = dec.length === inh.c.length && dec.every((v, i) => v === inh.c[i]);
    const daten = JSON.parse(new TextDecoder().decode(await decEntry(key, new Uint8Array(await map['daten.json.enc'].arrayBuffer()))));
    out.metaAlle = L.every(k => daten.dateien.some(m => m.id === 'sf-' + k && m.size === inh[k].length));
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Sicherung Dateien: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Sicherung Dateien OK (einzeln gelesen, alle verschlüsselt enthalten, unverändert)');
} finally { await browser.close(); }
