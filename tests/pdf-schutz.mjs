import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Geschützte PDF (AES-256, R6): ohne Passwort und mit falschem Passwort nicht lesbar, mit richtigem Passwort lesbar (pdf.js),
// keine Klartext-Reste in der Datei; Passwort aus Geburtsdatum, PLZ, letzten 4 Ziffern der Handynummer. Erfundene Daten.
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
    const out = {};
    const p = { vorname: 'Anna', nachname: 'Geheimtest', dob: '01.02.1990', adresse: 'Teststraße 1\n10999 Berlin', phone: '+49 170 555 1234' };
    const pw = KaSchutz.passwort(p); out.passwort = pw.pw === '01021990109991234' && !pw.fehlt.length;
    out.fehlt = KaSchutz.passwort({ dob: '', adresse: 'ohne', phone: '12' }).fehlt.length === 3;
    out.isoDatum = KaSchutz.passwort({ dob: '1990-02-01', adresse: '10999 Berlin', phone: '0170 1234' }).pw === '01021990109991234';
    const blob = await vlPdf('Terminbestätigung', ['Anna Geheimtest\nTermin: Dienstag, 08.12.2026 um 14:00 Uhr\nGeheimwort Zebra']);
    const plain = new Uint8Array(await blob.arrayBuffer());
    const t0 = performance.now(); const encd = await KaSchutz.encryptPdf(plain, pw.pw); out.ms = Math.round(performance.now() - t0);
    const txt = new TextDecoder('latin1').decode(encd);
    out.keinKlartext = !/Geheimtest|Zebra|Terminbest|pdf-lib/.test(txt) && /\/Encrypt/.test(txt) && /\/R 6/.test(txt) && /\/AESV3/.test(txt);
    const lib = await loadPdfJs();
    const open = async (password) => { try { const d = await lib.getDocument({ data: encd.slice(), password }).promise; const pg = await d.getPage(1); const tc = await pg.getTextContent(); return tc.items.map(i => i.str).join(' '); } catch (e) { return 'FEHLER:' + (e && e.name); } };
    const ohne = await open(undefined), falsch = await open('01021990109990000'), richtig = await open(pw.pw);
    out.ohnePasswort = /^FEHLER:PasswordException/.test(ohne);
    out.falschesPasswort = /^FEHLER:PasswordException/.test(falsch);
    out.richtigesPasswort = /Geheimtest/.test(richtig) && /Zebra/.test(richtig) && /14:00/.test(richtig);
    out.info = [ohne, falsch, richtig.slice(0, 80)];
    return out;
  });
  const { info, ms, ...checks } = r;
  for (const k of Object.keys(checks)) assert.equal(checks[k], true, 'PDF-Schutz: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('PDF-Schutz OK (AES-256, ohne/falsch/richtig, kein Klartext, Passwort aus Stammdaten, ' + ms + ' ms)');
} finally { await browser.close(); }
