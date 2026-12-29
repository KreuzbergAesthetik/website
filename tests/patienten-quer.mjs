import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Patientenliste quer/Desktop: Geburtsdatum als eigene Spalte, Hinweis-Punkte zwischen blauem Strich und Name, Allergie als größerer roter Punkt, Import oben, Telefon und E-Mail mit Symbol untereinander,
// Vorname schwarz, schwebende Legende, Schnellaktionen nur beim Überfahren der rechten Zone, große Klickfläche links,
// Erstellt-am-Symbol in der Kopfzeile. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const context = await browser.newContext({ viewport: { width: 1280, height: 700 } });
await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
const page = await context.newPage();
const pageErrors = []; page.on('pageerror', e => pageErrors.push(String(e)));
try {
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  await page.evaluate(async () => {
    patients.length = 0; events.length = 0; FLC = null;
    const p = { id: 'q1', nr: 1, anrede: 'Herr', vorname: 'Max', nachname: 'Muster', dob: '13.01.1992', phone: '030 123456', email: 'max@example.invalid', allergien: 'Cashew', medikation: [], log: [], doku: [], dokumente: [], bilder: [], erstellt: Date.now() };
    patients.push(p); const d = new Date(); d.setDate(d.getDate() + 3);
    events.push({ id: 'e1', patientId: p.id, patient: nameKey(p), date: iso(d), time: '10:00', dur: 30, title: 'T', behandlung: 'Botox' });
    switchTab('patienten'); renderPatients(); await new Promise(r => setTimeout(r, 400));
  });
  const r = await page.evaluate(() => {
    const row = document.querySelector('#patient-table tr'), box = e => e.getBoundingClientRect(), vis = e => !!e && getComputedStyle(e).display !== 'none';
    const l = row.querySelector('.pt-l'), dob = row.querySelector('.pt-dobc'), hi = row.querySelector('.pt-hints'), nm = row.querySelector('.pn-row'), strich = getComputedStyle(row.querySelector('.pt-dots')).backgroundColor, rz = row.querySelector('.pt-rz'), lines = [...row.querySelectorAll('.pt-iln')];
    const ths = [...document.querySelectorAll('.pt-hg > *')].filter(vis).map(e => e.textContent.trim());
    return {
      spalten: ths, dobText: dob.textContent, dobRechtsVonName: box(dob).left >= box(l).right - 1, punkteZwischen: box(hi).top >= box(nm).bottom - 2 && box(hi).left >= box(l).left - 1, strich, allergie: (() => { const a = hi.querySelector('.d-allergy'), o = [...hi.querySelectorAll('.pt-dot:not(.d-allergy)')][0]; return !!a && /Cashew/.test(a.title) && a.textContent === 'Allergie'; })(), keinChip: !row.querySelector('.pt-chip'), importOben: !!document.querySelector('#tab-patienten .card-header [onclick*=pimp-file]') && !document.querySelector('#tab-patienten .row-actions [onclick*=pimp-file]'), erKnopf: (() => { const b = document.querySelector('.pt-hg .pt-erb'), c = getComputedStyle(b); return c.borderTopWidth === '0px' && c.backgroundColor === 'rgba(0, 0, 0, 0)'; })(), punkte: hi.querySelectorAll('.pt-dot').length,
      infoZeilen: lines.length, symbole: lines.every(x => x.querySelector('svg')), untereinander: lines.length === 2 && box(lines[1]).top > box(lines[0]).bottom - 1,
      vorname: getComputedStyle(row.querySelector('.pn-f')).color, legende: vis(document.getElementById('lg-btn')) && (() => { lgToggle(true); const ok = /Allergie/.test(document.getElementById('lg-body').textContent) && /Termin gebucht/.test(document.getElementById('lg-body').textContent); lgToggle(false); return ok; })(), legendeFix: getComputedStyle(document.getElementById('lg-float')).position,
      erKopf: (() => { document.getElementById('pt-sort').click(); const m = document.getElementById('tl-menu'), ok = [...m.querySelectorAll('button')].some(b => /Spalte „Erstellt am“/.test(b.textContent)); m.style.display = 'none'; return ok; })(),
      altKnopfWeg: !vis(document.getElementById('pt-er-row')), infoRechtsVonDob: box(rz).left >= box(dob).right - 1,
      klickBreite: Math.round(box(l).width), klickHoehe: Math.round(box(l).height)
    };
  });
  assert.ok(r.spalten.some(x => /Geburtsdatum/.test(x)) && r.spalten.some(x => /Informationen/.test(x)) && !r.spalten.some(x => /Hinweise/.test(x)), 'Spaltenköpfe: ' + JSON.stringify(r.spalten));
  assert.equal(r.dobText, '13.01.1992'); assert.ok(r.dobRechtsVonName && r.infoRechtsVonDob, 'Reihenfolge Name, Geburtsdatum, Informationen: ' + JSON.stringify(r));
  assert.ok(r.punkte >= 2 && r.punkteZwischen, 'Hinweis-Punkte fehlen oder stehen nicht zwischen Strich und Name: ' + JSON.stringify(r));
  assert.ok(r.allergie && r.keinChip, 'Allergie nicht als größerer roter Punkt mit Tooltip: ' + JSON.stringify(r));
  assert.ok(r.importOben, 'Import nicht oben in der Kopfzeile');
  assert.ok(r.erKnopf, 'Erstellt-am-Symbol hat Rand oder Fläche');
  assert.equal(r.strich, 'rgba(0, 0, 0, 0)', 'Zwischen ID und Name steht kein farbiger Strich');
  assert.ok(r.infoZeilen === 2 && r.symbole && r.untereinander, 'Telefon und E-Mail mit Symbol untereinander: ' + JSON.stringify(r));
  assert.equal(r.vorname, 'rgb(47, 58, 80)', 'Vorname nicht in der Textfarbe Blaugrau');
  assert.ok(r.legende && r.legendeFix === 'fixed', 'Schwebende Legende (Knopf mit Ausklappen) fehlt');
  assert.ok(r.erKopf && r.altKnopfWeg, 'Erstellt-am nicht im Sortiermenü: ' + JSON.stringify(r));
  assert.ok(r.klickBreite > 200 && r.klickHoehe >= 50, 'Klickfläche zu klein: ' + r.klickBreite + 'x' + r.klickHoehe);
  // Schnellaktionen: erscheinen in der Patientenübersicht nicht mehr beim Überfahren (Wunsch des Praxisinhabers, 25.11.2026)
  const op = () => page.evaluate(() => getComputedStyle(document.querySelector('#patient-table .pt-quick')).opacity);
  await page.hover('#patient-table .pt-l'); await page.waitForTimeout(300); assert.equal(await op(), '0', 'Schnellaktionen links sichtbar');
  await page.hover('#patient-table .pt-rz'); await page.waitForTimeout(300); assert.equal(await op(), '0', 'Schnellaktionen erscheinen beim Überfahren der Patientenübersicht');
  // Klick auf den leeren Teil der linken Zone öffnet die Akte
  await page.evaluate(() => { document.getElementById('modal-akte') && 0; });
  const hit = await page.evaluate(() => { const l = document.querySelector('#patient-table .pt-dobc').getBoundingClientRect(); return { x: l.left + l.width - 4, y: l.top + l.height / 2 }; });
  await page.mouse.click(hit.x, hit.y); await page.waitForTimeout(400);
  assert.ok(await page.evaluate(() => document.getElementById('modal-akte').classList.contains('active') || document.querySelector('.akte-page.active')), 'Klick in die linke Zone öffnet die Akte nicht');
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Patientenliste quer OK (Spalten, Symbole, Legende, Hover-Zone, Klickfläche)');
} finally {
  await browser.close();
}
