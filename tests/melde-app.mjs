import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Tagesbericht und Push in der App: An den Server gehen nur Datum und Anzahlen (keine Namen), Schalter je Gerät,
// An- und Abmelden für Push. Nachgebauter Server und Push-Dienst, erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1000, height: 900 }, serviceWorkers: 'block' });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  const gesendet = []; let fehlt = false;
  await page.route('**/wp-json/ka/v1/*', async r => {
    const body = r.request().postData() || '', feld = n => { const m = new RegExp('name="' + n + '"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--').exec(body); return m ? m[1] : null; };
    if (/\/ka\/v1\/melden/.test(r.request().url())) {
      if (fehlt) return r.fulfill({ status: 404, contentType: 'application/json', body: '{"code":"rest_no_route"}' });
      gesendet.push({ a: feld('a'), d: feld('d'), s: feld('s'), t: feld('t') });
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, key: 'BA' + 'A'.repeat(85) }) });
    }
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, rev: 0, objs: [], inbox: [] }) });
  });
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  await page.evaluate(() => {
    kaSet('ka_sync', JSON.stringify({ tok: 'c'.repeat(64), ek: 'd'.repeat(64) })); settings.syncMode = 'manuell';
    const heute = new Date(), morgen = iso(addDays(heute, 1));
    patients.length = 0; patients.push({ id: 'mb1', nr: 1, vorname: 'Erika', nachname: 'Beispiel', dob: heute.getDate() + '.' + (heute.getMonth() + 1) + '.1980', erstellt: Date.now(), medikation: [], bilder: [], dokumente: [], doku: [], log: [] });
    events.length = 0;
    events.push({ id: 1, date: morgen, time: '10:00', dur: 30, patientId: 'mb1', patient: 'Beispiel, Erika', behandlung: 'Geheimbehandlung' });
    events.push({ id: 2, date: morgen, time: '11:00', dur: 30, patientId: 'mb1', phase: 'Abgesagt' });
    events.push({ id: 3, date: iso(addDays(heute, -3)), time: '11:00', dur: 30, patientId: 'mb1' });
    todos.length = 0; todos.push({ id: 't1', text: 'Erika anrufen', due: morgen, done: false });
    lager.produkte.length = 0; lager.produkte.push({ id: 'pr1', name: 'Testprodukt', min: 2 }); lager.chargen.length = 0;
    persist(); switchTab('abgleich'); renderSync();
  });
  const sichtbar = s => page.isVisible(s);
  assert.equal(await sichtbar('#melde-box'), true); assert.equal(await sichtbar('#me-btest'), false); assert.equal(gesendet.length, 0, 'ohne Schalter geht nichts raus');
  await page.click('label[for="me-bericht"] .sy-sw'); await page.waitForFunction(() => /7 Uhr/.test(document.getElementById('me-st').textContent));
  assert.equal(gesendet[0].a, 'bericht'); assert.equal(gesendet[0].t, 'c'.repeat(64));
  assert.ok(!/Erika|Beispiel|Geheim|Testprodukt|anrufen|10:00/.test(gesendet[0].d), 'keine Namen oder Inhalte: ' + gesendet[0].d);
  const tage = JSON.parse(gesendet[0].d).tage; assert.equal(tage.length, 14);
  const ohneD = t => { const { d, ...rest } = t; return rest; };
  assert.deepEqual(ohneD(tage[0]), { t: 0, g: 1, n: 1, td: 0, dk: 1 }); assert.deepEqual(ohneD(tage[1]), { t: 1, g: 0, n: 1, td: 1, dk: 1 });
  assert.equal(await sichtbar('#me-btest'), true);
  await page.click('#me-btest'); await page.waitForFunction(() => /Test-Bericht für heute/.test(document.getElementById('me-st').textContent));
  assert.equal(gesendet.at(-1).a, 'test');
  // Push: an (Push-Dienst nachgebaut), Test, aus
  await page.evaluate(() => {
    let sub = null; Notification.requestPermission = async () => 'granted';
    const reg = { pushManager: { getSubscription: async () => sub, subscribe: async o => { window.__keyLen = o.applicationServerKey.length; return sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/erfunden', unsubscribe: async () => { sub = null; } }; } } };
    navigator.serviceWorker.getRegistration = async () => reg;
  });
  await page.click('label[for="me-push"] .sy-sw'); await page.waitForFunction(() => /meldet neue/.test(document.getElementById('me-st').textContent));
  assert.equal(await page.evaluate(() => window.__keyLen), 65); assert.equal(gesendet.at(-1).a, 'sub'); assert.match(gesendet.at(-1).s, /fcm\.googleapis/);
  assert.equal(await page.isChecked('#me-push'), true);
  if (process.env.BILD) { await page.waitForTimeout(4000); await page.locator('#melde-box').screenshot({ path: process.env.BILD }); }
  await page.click('#me-ptest'); await page.waitForFunction(() => /Test gesendet/.test(document.getElementById('me-st').textContent));
  await page.click('label[for="me-push"] .sy-sw'); await page.waitForFunction(() => /ist auf diesem Gerät aus/.test(document.getElementById('me-st').textContent));
  assert.equal(gesendet.at(-1).a, 'unsub');
  await page.click('label[for="me-bericht"] .sy-sw'); await page.waitForFunction(() => /Tagesbericht ist aus/.test(document.getElementById('me-st').textContent));
  assert.equal(gesendet.at(-1).a, 'berichtaus');
  // fehlendes Snippet: Schalter bleibt aus, verständliche Meldung
  fehlt = true; await page.click('label[for="me-bericht"] .sy-sw'); await page.waitForFunction(() => /Zusatz-Snippet/.test(document.getElementById('me-st').textContent));
  assert.equal(await page.isChecked('#me-bericht'), false);
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Tagesbericht und Push in der App OK (nur Zahlen, Schalter, Test, An- und Abmelden, fehlendes Snippet)');
} finally {
  await browser.close();
}
