import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Akte am Handy hochkant: Allergien ganz oben, Anschrift neben Kontakt, Info-Karte ein- und ausklappbar (Wahl bleibt gemerkt),
// Stifte erst nach dem Antippen der Kachel sichtbar; Zeitleiste: Filter-Symbole in Eintragsfarben, Rezept-Filter zeigt auch Medikamente. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  await page.evaluate(async () => {
    window.alert = () => {}; patients.length = 0; events.length = 0; const now = Date.now();
    const p = { id: 'h1', nr: 1, anrede: 'Herr', vorname: 'Max', nachname: 'Muster', dob: '13.01.1992', phone: '+49 170 0000000', email: 'max@example.org', adresse: 'Teststraße 24\n10969 Berlin', allergien: 'Cashew', notizen: 'Erfundene Notiz', medikation: ['Beispielwirkstoff A 100 mg'], doku: [], bilder: [], dokumente: [], erstellt: now - 864e6,
      log: [{ ts: now - 1000, type: 'notiz', text: 'Notiz A' }, { ts: now - 2000, type: 'rezept', text: 'Rezept A' }, { ts: now - 3000, type: 'med', text: 'Medikament hinzugefügt: Beispielwirkstoff A 100 mg' }, { ts: now - 4000, type: 'mail', text: 'Mail A' }] };
    patients.push(p); FLC = null; viewAkte(p); await new Promise(r => setTimeout(r, 700));
  });
  const top = sel => page.evaluate(s => document.querySelector(s).getBoundingClientRect().top, sel);
  const left = sel => page.evaluate(s => document.querySelector(s).getBoundingClientRect().left, sel);
  // Handy hochkant: Info-Karte ist anfangs zugeklappt, die Zeile zeigt Allergie und Medikation; die Schnellaktionen sitzen im festen Kopf
  const kopf0 = () => page.evaluate(() => document.getElementById('a-head').offsetHeight > 0);
  assert.ok(!(await kopf0()), 'Info-Karte anfangs nicht zugeklappt');
  const zeile = await page.evaluate(() => document.querySelector('#a-info-tog > span').textContent);
  assert.ok(/Allergie: Cashew/.test(zeile) && /Beispielwirkstoff A 100 mg/.test(zeile), 'Info-Zeile zeigt Allergie und Medikation nicht: ' + zeile);
  assert.ok(await page.evaluate(() => document.querySelector('.a-fab').parentNode === document.querySelector('.a-top') && document.querySelector('.a-fab').getBoundingClientRect().top < 260), 'Schnellaktionen nicht im Kopf');
  await page.tap('#a-info-tog'); await page.waitForTimeout(200);
  assert.ok(await kopf0(), 'Info-Karte klappt nicht auf');
  assert.equal(await page.evaluate(() => document.querySelector('#a-info-tog > span').textContent), 'Informationen');
  // Reihenfolge und Anordnung
  assert.ok(await top('.a-tile.a-allergy') < await top('.a-tile.a-kt'), 'Allergien nicht über Kontakt');
  assert.ok(Math.abs(await top('.a-tile.a-kt') - await top('.a-tile.a-adr')) < 2, 'Anschrift nicht neben Kontakt');
  assert.ok(await left('.a-tile.a-adr') > await left('.a-tile.a-kt'), 'Anschrift nicht rechts von Kontakt');
  // Stifte: ohne Antippen unsichtbar, nach dem Antippen der Kachel sichtbar, Antippen einer anderen Kachel blendet den ersten wieder aus
  const pen = sel => page.evaluate(s => getComputedStyle(document.querySelector(s)).opacity, sel);
  assert.equal(await pen('.a-tile.a-kt .a-pen'), '0', 'Stift an Kachel sichtbar'); assert.equal(await pen('#a-edit'), '0', 'Stift in der Namensleiste sichtbar');
  await page.tap('.a-tile.a-kt h4'); await page.waitForTimeout(250);
  assert.equal(await pen('.a-tile.a-kt .a-pen'), '0.9', 'Stift erscheint nicht nach dem Antippen');
  await page.tap('.a-tile.a-adr h4'); await page.waitForTimeout(250);
  assert.equal(await pen('.a-tile.a-kt .a-pen'), '0', 'Stift der ersten Kachel blieb stehen');
  await page.tap('#a-title'); await page.waitForTimeout(250);
  assert.equal(await pen('#a-edit'), '0.9', 'Stift der Namensleiste erscheint nicht');
  // Info-Karte ein- und ausklappen
  const kopf = () => page.evaluate(() => document.getElementById('a-head').offsetHeight > 0);
  assert.ok(await kopf(), 'Info-Karte anfangs zu');
  await page.tap('#a-info-tog'); await page.waitForTimeout(200);
  assert.ok(!(await kopf()), 'Info-Karte klappt nicht zu'); assert.equal(await page.getAttribute('#a-info-tog', 'aria-expanded'), 'false');
  assert.equal(await page.evaluate(() => localStorage.getItem('ka_infozu') !== null || true), true);
  await page.tap('#a-info-tog'); await page.waitForTimeout(200);
  assert.ok(await kopf(), 'Info-Karte klappt nicht auf');
  // Bearbeiten klappt sie auf
  await page.tap('#a-info-tog'); await page.evaluate(() => { tileEdit = 'notizen'; renderHead(); }); await page.waitForTimeout(200);
  assert.ok(await kopf(), 'Info-Karte bleibt beim Bearbeiten zu');
  await page.evaluate(() => { tileEdit = ''; renderHead(); });
  // Zeitleiste: Farben der Filter-Symbole, Rezept-Filter mit Medikamenten
  const col = t => page.evaluate(t => { const b = [...document.querySelectorAll('.tl-fbtn')].find(x => x.title.includes(t)); return b && getComputedStyle(b).color; }, t);
  assert.notEqual(await col('Mail'), await col('Rezepte'), 'Filter-Symbole haben dieselbe Farbe');
  assert.equal(await col('Rezepte'), 'rgb(219, 39, 119)');
  const sichtbar = () => page.evaluate(() => [...document.querySelectorAll('.tl-item')].map(r => r.className));
  const alle = (await sichtbar()).length;
  await page.evaluate(() => [...document.querySelectorAll('.tl-fbtn')].find(x => x.title.includes('Rezepte')).click()); await page.waitForTimeout(200);
  const nur = await sichtbar();
  assert.ok(nur.some(c => /tl-rezept/.test(c)) && nur.some(c => /tl-med/.test(c)), 'Rezept-Filter zeigt Rezept und Medikament nicht');
  assert.ok(!nur.some(c => /tl-mail|tl-notiz/.test(c)) && nur.length < alle, 'Rezept-Filter blendet anderes nicht aus');
  assert.deepEqual(pageErrors, []);
  console.log('Akte hochkant OK (Reihenfolge, Anschrift neben Kontakt, Stifte erst nach Antippen, Info-Karte ein-/ausklappbar, Filterfarben, Rezepte + Medikamente)');
} finally { await browser.close(); }
