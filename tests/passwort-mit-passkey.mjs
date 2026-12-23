import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Neues App-Passwort mit Passkey (Sicherheit → Neues Passwort mit Passkey), mit dem virtuellen Passkey-Gerät von Chromium (PRF).
// Geprüft: ohne altes Passwort setzen, altes gilt nicht mehr, neues und Passkey öffnen dieselben Daten, andere Einstellungen bleiben,
// bei Abbruch, falscher Wiederholung, fremdem Schlüssel oder vollem Speicher bleibt der alte Zugang unverändert. Erfundene Daten.
// Passkeys brauchen einen Namen als Adresse, deshalb localhost statt 127.0.0.1.
const base = (process.env.APP_URL || 'http://127.0.0.1:4173/index.html').replace('127.0.0.1', 'localhost');
const ALT = 'AltesPasswort-1!', NEU = 'NeuesPasswort-2!';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
const page = await context.newPage(); page.setDefaultTimeout(15000);
const pageErrors = []; page.on('pageerror', e => pageErrors.push(String(e?.stack || e)));
const cdp = await context.newCDPSession(page); await cdp.send('WebAuthn.enable');
const { authenticatorId } = await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', ctap2Version: 'ctap2_1', transport: 'internal', hasResidentKey: true, hasUserVerification: true, hasPrf: true, isUserVerified: true, automaticPresenceSimulation: true } });
// Passkey verweigern, ohne das virtuelle Gerät zu sperren (es bleibt nach einer abgelehnten Prüfung sonst gesperrt)
await context.addInitScript(() => { if (sessionStorage.getItem('pkAus')) navigator.credentials.get = () => Promise.reject(new DOMException('abgebrochen', 'NotAllowedError')); });
const passkeyAus = an => page.evaluate(a => a ? sessionStorage.setItem('pkAus', '1') : sessionStorage.removeItem('pkAus'), an);
const offen = () => page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'));
const lock = () => page.evaluate(() => localStorage.getItem('ka_lock'));
const passt = pw => page.evaluate(async p => !!(await alUnwrap(p, alGet())), pw);
const dlgText = () => page.locator('.ka-dlg-msg').last().innerText();
const eingabe = async (pw, ok = 'Weiter') => { await page.locator('.ka-dlg input').fill(pw); await page.locator('.ka-dlg').getByRole('button', { name: ok, exact: true }).click(); };
const menue = async () => { await page.locator('#btn-praxis:visible, #bnav-mehr:visible').first().click(); const s = page.locator('[data-ka-security-root]'); if (!await s.evaluate(e => e.open)) await s.locator('summary').click(); return s; };
const start = async () => { const s = await menue(); await s.getByRole('button', { name: 'Neues Passwort mit Passkey' }).click(); };
const meldungZu = async re => { await page.waitForFunction(q => new RegExp(q).test([...document.querySelectorAll('.ka-dlg-msg,.ka-toast')].map(e => e.textContent).join(' ')), re.source); const t = page.locator('.ka-dlg'); if (await t.count()) await t.getByRole('button', { name: 'OK' }).click(); await page.evaluate(() => document.querySelectorAll('.ka-toast').forEach(e => e.remove())); };

try {
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.fill('#al-pw', ALT); await page.fill('#al-pw2', ALT); await page.click('#al-submit'); await offen();
  await page.evaluate(() => { patients.push({ id: 1, nr: 1, vorname: 'Ina', nachname: 'Probe', dob: '01.02.1990', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now() }); persist(); return kaIdle(); });
  // ohne Passkey: kein Menüpunkt
  let s = await menue(); assert.equal(await s.getByRole('button', { name: 'Neues Passwort mit Passkey' }).count(), 0, 'Menüpunkt ohne Passkey sichtbar');
  await s.getByRole('button', { name: 'Passkey einrichten' }).click(); await eingabe(ALT); await page.waitForFunction(() => !!(alGet() || {}).pk);
  await page.evaluate(() => { document.querySelectorAll('.ka-dlg').forEach(e => e.remove()); alSessSet(false); });
  await page.reload(); await offen();   // Passkey entsperrt beim Start, sofort und noch während des Ladens
  assert.equal(await page.evaluate(() => typeof viewAkte), 'function', 'App nach dem Passkey-Start unvollständig geladen');
  await page.evaluate(() => { document.querySelectorAll('.ka-dlg,.ka-toast').forEach(e => e.remove()); });
  const vorher = await lock();

  // Fehlerwege: nichts wird verändert
  await start(); await eingabe('kurz'); await meldungZu(/mindestens 8 Zeichen/); assert.equal(await lock(), vorher);
  await start(); await eingabe(NEU); await eingabe(NEU + 'x'); await meldungZu(/nicht gleich/); assert.equal(await lock(), vorher);
  await page.evaluate(() => { window._g = navigator.credentials.get.bind(navigator.credentials); navigator.credentials.get = () => Promise.reject(new DOMException('abgebrochen', 'NotAllowedError')); });
  await start(); await eingabe(NEU); await eingabe(NEU); await meldungZu(/nichts verändert/); await page.evaluate(() => { navigator.credentials.get = window._g; }); assert.equal(await lock(), vorher, 'Abgebrochene Bestätigung ändert den Zugang');
  await page.evaluate(async () => { window._k = KA.key; KA.key = await alImportKey(crypto.getRandomValues(new Uint8Array(32))); });
  await start(); await eingabe(NEU); await eingabe(NEU); await meldungZu(/passt nicht zu den Daten/); await page.evaluate(() => { KA.key = window._k; }); assert.equal(await lock(), vorher, 'Fremder Schlüssel ändert den Zugang');
  await page.evaluate(() => { window._s = Storage.prototype.setItem; Storage.prototype.setItem = function (k) { if (k === 'ka_lock') throw new Error('voll'); return window._s.apply(this, arguments); }; });
  await start(); await eingabe(NEU); await eingabe(NEU); await meldungZu(/nichts verändert/); await page.evaluate(() => { Storage.prototype.setItem = window._s; }); assert.equal(await lock(), vorher, 'Voller Speicher ändert den Zugang');
  assert.ok(await passt(ALT)); await page.evaluate(() => document.querySelectorAll('.ka-dlg,.ka-toast').forEach(e => e.remove()));

  // Neues Passwort setzen
  await start(); assert.match(await dlgText(), /Neues App-Passwort/); assert.equal(await page.locator('.ka-dlg input').getAttribute('autocomplete'), 'new-password');
  await eingabe(NEU); await eingabe(NEU); await meldungZu(/gilt ab jetzt/);
  assert.equal(await passt(NEU), true); assert.equal(await passt(ALT), false, 'Altes Passwort gilt noch');
  const a = JSON.parse(vorher), b = JSON.parse(await lock());
  assert.notEqual(a.salt, b.salt); assert.deepEqual({ ...b, salt: 0, wrap: 0 }, { ...a, salt: 0, wrap: 0 }, 'Andere Angaben (Passkey, Sperrzeit, Sitzung) verändert');

  // Neustart nur mit dem neuen Passwort (Passkey verweigert), dann nur mit dem Passkey
  await passkeyAus(true);
  await page.reload(); await page.waitForSelector('#al-pw', { state: 'visible' });
  await page.fill('#al-pw', ALT); await page.click('#al-submit'); await page.waitForFunction(() => /Passwort falsch/.test(document.getElementById('al-msg').textContent));
  await page.fill('#al-pw', NEU); await page.click('#al-submit'); await offen(); assert.equal(await page.evaluate(() => patients.map(p => p.nachname).join()), 'Probe', 'Daten nach dem Neustart nicht lesbar');
  await passkeyAus(false); await page.reload(); await offen(); assert.equal(await page.evaluate(() => patients.map(p => p.nachname).join()), 'Probe', 'Passkey öffnet die Daten nicht mehr');
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Neues Passwort mit Passkey OK (setzen, altes ungültig, Neustart mit Passwort und Passkey, Fehlerwege ohne Änderung)');
} finally { await browser.close(); }
