import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { createPublicKey, createHash, verify } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Server-Snippet für Tagesbericht und Push (melde-snippet-wordpress.txt) mit nachgebauten WordPress-Funktionen.
// Braucht PHP; ohne PHP wird der Test übersprungen. Erfundene Daten, es wird nichts nach außen gesendet.
const here = dirname(fileURLToPath(import.meta.url));
try { execFileSync('php', ['-v'], { stdio: 'ignore' }); } catch { console.log('Melde-Snippet: PHP fehlt, Test übersprungen'); process.exit(0); }
const root = mkdtempSync(join(tmpdir(), 'ka-wpm-')), tok = 'cd'.repeat(32);
mkdirSync(join(root, 'wp-content/ka-daten/v', createHash('sha256').update(tok).digest('hex')), { recursive: true }); mkdirSync(join(root, 'tmp'));
const port = 4300 + Math.floor(Math.random() * 50), base = 'http://127.0.0.1:' + port, api = base + '/wp-json/ka/v1';
const srv = spawn('php', ['-S', '127.0.0.1:' + port, join(here, 'php/wp-stub-router.php')], { env: { ...process.env, KA_WP_ROOT: root, KA_SNIPPET: 'formular-empfang-wordpress.txt,melde-snippet-wordpress.txt' }, stdio: ['ignore', 'ignore', 'pipe'] });
let stderr = ''; srv.stderr.on('data', d => { stderr += d; });
const EIGEN = 'https://kreuzbergaesthetik.github.io';
async function post(pfad, felder, origin = EIGEN, paket) {
  const fd = new FormData(); for (const [k, v] of Object.entries(felder)) fd.append(k, v);
  if (paket) fd.append('paket', new Blob([new Uint8Array(400)]), 'paket.bin');
  const r = await fetch(api + pfad, { method: 'POST', body: fd, headers: origin ? { Origin: origin } : {} });
  return { status: r.status, j: await r.json().catch(() => null) };
}
const md = (a, extra = {}, origin) => post('/melden', { t: tok, a, ...extra }, origin);
const json = f => existsSync(join(root, f)) ? JSON.parse(readFileSync(join(root, f), 'utf8')) : [];
const uhr = iso => writeFileSync(join(root, 'now'), String(Math.floor(Date.parse(iso) / 1000)));
const cron = () => fetch(base + '/cron').then(r => r.text());
try {
  uhr('2027-03-01T20:00:00+01:00');
  let da = false; for (let i = 0; i < 60 && !da; i++) { try { await fetch(base + '/init'); da = true; } catch { await new Promise(r => setTimeout(r, 100)); } }
  assert.ok(da, 'PHP-Testserver startet nicht: ' + stderr);

  assert.equal((await md('key', {}, '')).status, 403, 'ohne Herkunft');
  assert.equal((await md('key', {}, 'https://boese.example')).status, 403, 'fremde Herkunft');
  assert.equal((await post('/melden', { t: 'ef'.repeat(32), a: 'key' })).status, 403, 'fremder Schlüssel');

  // Tagesbericht: nur Zahlen, Text kommt nicht durch
  const tage = [{ d: '2027-03-02', t: 4, g: 1, n: 2, td: 0, dk: 1, name: 'Erika Beispiel' }, { d: '2027-03-03', t: 0, g: 0, n: 0, td: 0, dk: 0 }];
  assert.equal((await md('bericht', { d: JSON.stringify({ tage }) })).status, 200);
  assert.ok(!readFileSync(join(root, 'wp-content/ka-daten/melden/bericht.json'), 'utf8').includes('Erika'), 'nur Zahlen gespeichert');
  assert.equal((await md('bericht', { d: JSON.stringify({ tage: [{ d: 'Erika', t: 1 }] }) })).status, 400);
  await cron(); assert.equal(json('mails.json').length, 0, 'vor 7 Uhr kommt nichts');
  uhr('2027-03-02T07:01:00+01:00'); await cron(); await cron();
  let m = json('mails.json'); assert.equal(m.length, 1, 'genau eine E-Mail');
  assert.equal(m[0].an, 'info@kreuzberg-aesthetik.de'); assert.equal(m[0].b, 'Tagesbericht Di, 02.03.');
  assert.match(m[0].x, /^4 Termine\n1 Geburtstag\nProdukte nachbestellen: 2\n1 × Doku fehlt\n\nStand: 01\.03\., 20:00 Uhr/);
  uhr('2027-03-03T07:01:00+01:00'); await cron();
  m = json('mails.json'); assert.equal(m.length, 2); assert.equal(m[1].b, 'Tagesbericht Mi, 03.03.: leerer Tag'); assert.match(m[1].x, /^Leerer Tag: nichts steht an\./);
  uhr('2027-03-04T07:01:00+01:00'); await cron();
  m = json('mails.json'); assert.equal(m[2].b, 'Tagesbericht Do, 04.03.: keine Zahlen');
  assert.equal((await md('berichtaus')).status, 200);
  uhr('2027-03-05T07:01:00+01:00'); await cron(); assert.equal(json('mails.json').length, 3, 'ausgeschaltet');

  // Push: anmelden, neues Formular weckt das Gerät, Unterschrift prüfbar
  const key = (await md('key')).j.key; assert.equal(Buffer.from(key, 'base64url').length, 65);
  assert.equal((await md('sub', { s: 'https://boese.example/x' })).status, 400, 'nur bekannte Push-Dienste');
  assert.equal((await md('sub', { s: 'http://127.0.0.1/x' })).status, 400);
  const ep = 'https://fcm.googleapis.com/fcm/send/erfunden-123';
  assert.equal((await md('sub', { s: ep })).status, 200);
  assert.equal((await post('/formular', { typ: 'anmeldung' }, EIGEN, true)).status, 200);
  let p = json('push.json'); assert.equal(p.length, 1, 'ein Push je Formular'); assert.equal(p[0].u, ep); assert.equal(p[0].body, '', 'ohne Inhalt');
  const [, jwt, k] = /^vapid t=([^,]+), k=(.+)$/.exec(p[0].h.Authorization); assert.equal(k, key);
  const [h, c, sig] = jwt.split('.'), raw = Buffer.from(key, 'base64url');
  const pub = createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: raw.subarray(1, 33).toString('base64url'), y: raw.subarray(33).toString('base64url') }, format: 'jwk' });
  assert.ok(verify('sha256', Buffer.from(h + '.' + c), { key: pub, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url')), 'Unterschrift gültig');
  assert.equal(JSON.parse(Buffer.from(c, 'base64url')).aud, 'https://fcm.googleapis.com');
  await post('/formular', { typ: 'anmeldung', website: 'spam' }, EIGEN, true);
  await post('/formular', { typ: 'anmeldung' }, 'https://boese.example', true);
  assert.equal(json('push.json').length, 1, 'Spam und abgewiesene Anfragen wecken nicht');
  writeFileSync(join(root, 'pushcode'), '410');
  assert.equal((await md('pushtest')).status, 502);
  assert.equal(readFileSync(join(root, 'wp-content/ka-daten/melden/geraete.json'), 'utf8'), '[]', 'abgemeldetes Gerät entfernt');
  console.log('Melde-Snippet OK');
} finally { srv.kill(); rmSync(root, { recursive: true, force: true }); }
