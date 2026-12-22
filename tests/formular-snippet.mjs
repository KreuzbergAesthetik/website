import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

// Server-Snippet für Formulare und Abgleich (formular-empfang-wordpress.txt) mit nachgebauten WordPress-Funktionen:
// Herkunftsprüfung. Anfragen ohne oder mit fremder Herkunft werden abgewiesen, die eigenen Seiten und reine Abrufe
// (Schlüssel, Texte, Kalender) gehen weiter. Dazu: ein echter Browser schickt die Herkunft auch bei "no-referrer" mit.
// Braucht PHP; ohne PHP wird der Test übersprungen. Erfundene Daten.
const here = dirname(fileURLToPath(import.meta.url));
try { execFileSync('php', ['-v'], { stdio: 'ignore' }); } catch { console.log('Formular-Snippet: PHP fehlt, Test übersprungen'); process.exit(0); }
const root = mkdtempSync(join(tmpdir(), 'ka-wpf-')), daten = join(root, 'wp-content/ka-daten');
mkdirSync(join(daten, 'cal'), { recursive: true }); mkdirSync(join(root, 'tmp'));
const code = 'ab'.repeat(16); writeFileSync(join(daten, 'cal', code + '.ics'), 'BEGIN:VCALENDAR\nEND:VCALENDAR');
const port = 4250 + Math.floor(Math.random() * 50), base = 'http://127.0.0.1:' + port, api = base + '/wp-json/ka/v1';
const srv = spawn('php', ['-S', '127.0.0.1:' + port, join(here, 'php/wp-stub-router.php')], { env: { ...process.env, KA_WP_ROOT: root, KA_SNIPPET: 'formular-empfang-wordpress.txt' }, stdio: ['ignore', 'ignore', 'pipe'] });
let stderr = ''; srv.stderr.on('data', d => { stderr += d; });
const EIGEN = 'https://kreuzbergaesthetik.github.io';
async function post(pfad, felder, origin, paket) {
  const fd = new FormData(); for (const [k, v] of Object.entries(felder)) fd.append(k, v);
  if (paket) fd.append('paket', new Blob([new Uint8Array(400)]), 'paket.bin');
  const r = await fetch(api + pfad, { method: 'POST', body: fd, headers: origin ? { Origin: origin } : {} });
  return { status: r.status, j: await r.json().catch(() => null) };
}
const eingang = () => existsSync(join(daten, 'inbox')) ? readdirSync(join(daten, 'inbox')).filter(f => f.endsWith('.bin')).length : 0;
const mails = () => existsSync(join(root, 'mails.json')) ? JSON.parse(readFileSync(join(root, 'mails.json'), 'utf8')).length : 0;
let browser, echo;
try {
  let da = false; for (let i = 0; i < 60 && !da; i++) { try { await fetch(base + '/init'); da = true; } catch { await new Promise(r => setTimeout(r, 100)); } }
  assert.ok(da, 'PHP-Testserver startet nicht: ' + stderr);
  const tok = 'cd'.repeat(32);
  for (const o of ['', 'null', 'https://boese.example', EIGEN + '.boese.example']) {
    for (const [p, f, pk] of [['/formular', { typ: 'anmeldung' }, true], ['/zugang', { e: 'x' }], ['/abgleich', { t: tok, a: 'init' }]]) {
      const r = await post(p, f, o, pk); assert.equal(r.status, 403, p + ' mit Herkunft "' + o + '": ' + r.status); assert.equal(r.j.error, 'Nicht erlaubt.');
    }
  }
  assert.equal(eingang(), 0, 'Abgewiesenes Formular liegt im Postfach'); assert.equal(mails(), 0, 'Abgewiesenes Formular löst eine Mail aus');
  assert.ok(!existsSync(join(daten, 'v')), 'Abgewiesene Anfrage hat einen Bereich angelegt');
  // eigene Seiten
  let r = await post('/formular', { typ: 'anmeldung' }, EIGEN, true); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.equal(eingang(), 1); assert.equal(mails(), 1);
  assert.equal((await post('/zugang', { e: '' }, EIGEN)).status, 200);
  r = await post('/abgleich', { t: tok, a: 'init' }, EIGEN); assert.equal(r.status, 200, JSON.stringify(r.j)); assert.ok(r.j.ok);
  // reine Abrufe brauchen keine Herkunft (Google, Apple usw. holen den Kalender ohne)
  for (const p of ['/schluessel', '/texte', '/kalender?c=' + code]) assert.equal((await fetch(api + p)).status, 200, p + ' ohne Herkunft');
  assert.ok(!/Fatal|Warning|Notice|Deprecated/.test(stderr), 'PHP-Meldungen: ' + stderr);

  // Browser: Herkunft kommt bei POST an, auch mit Referrer-Policy no-referrer (so liefert das Webspace-Paket die Seiten aus)
  const gesehen = [];
  echo = createServer((q, s) => {
    if (q.method === 'GET') { s.writeHead(200, { 'Content-Type': 'text/html', 'Referrer-Policy': 'no-referrer' }); s.end('<!doctype html><p>Test</p>'); return; }
    gesehen.push(q.headers.origin || ''); q.resume(); s.writeHead(200, { 'Access-Control-Allow-Origin': '*' }); s.end('{}');
  });
  await new Promise(res => echo.listen(0, '127.0.0.1', res)); const ep = echo.address().port, ziel = 'http://127.0.0.1:' + ep + '/', seite = 'http://localhost:' + ep;
  browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
  const page = await browser.newPage(); await page.goto(seite + '/');
  await page.evaluate(u => { const fd = new FormData(); fd.append('a', '1'); return fetch(u, { method: 'POST', body: fd }).then(() => 1); }, ziel);
  assert.deepEqual(gesehen, [seite], 'Der Browser schickt die Herkunft nicht mit');
  console.log('Formular-Snippet OK (ohne und mit fremder Herkunft abgewiesen, eigene Seiten und Abrufe gehen, Browser schickt Herkunft)');
} finally { if (browser) await browser.close(); if (echo) echo.close(); srv.kill(); rmSync(root, { recursive: true, force: true }); }
