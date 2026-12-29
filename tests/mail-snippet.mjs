import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Server-Snippet für den Mailversand (mail-snippet-wordpress.txt) mit nachgebauten WordPress-Funktionen:
// Anmeldung über den Zugangsschlüssel, nur geschützte PDF als Anhang, geplanter Versand, Zurücknehmen, Stand, Löschen nach dem Versand.
// Braucht PHP (auf den GitHub-Runnern vorhanden); ohne PHP wird der Test übersprungen. Erfundene Daten.
const here = dirname(fileURLToPath(import.meta.url));
try { execFileSync('php', ['-v'], { stdio: 'ignore' }); } catch { console.log('Mail-Snippet: PHP fehlt, Test übersprungen'); process.exit(0); }
const root = mkdtempSync(join(tmpdir(), 'ka-wp-'));
const tok = 'ab'.repeat(32), tok2 = 'cd'.repeat(32);
mkdirSync(join(root, 'wp-content/ka-daten/v', createHash('sha256').update(tok).digest('hex')), { recursive: true });
mkdirSync(join(root, 'wp-content/ka-daten/v', createHash('sha256').update(tok2).digest('hex')), { recursive: true });
mkdirSync(join(root, 'tmp'));
const port = 4191 + Math.floor(Math.random() * 49), base = 'http://127.0.0.1:' + port;   // 4190 ist für fetch gesperrt („bad port“)
const srv = spawn('php', ['-S', '127.0.0.1:' + port, join(here, 'php/wp-stub-router.php')], { env: { ...process.env, KA_WP_ROOT: root }, stdio: ['ignore', 'ignore', 'pipe'] });
let stderr = ''; srv.stderr.on('data', d => { stderr += d; });
const wait = ms => new Promise(r => setTimeout(r, ms));
async function post(pfad, felder, pdf) {
  const fd = new FormData(); for (const [k, v] of Object.entries(felder)) fd.append(k, String(v));
  if (pdf) fd.append('a', new Blob([pdf], { type: 'application/pdf' }), 'Terminbestaetigung.pdf');
  const r = await fetch(base + pfad, { method: 'POST', body: fd, headers: { Origin: 'https://kreuzbergaesthetik.github.io' } });
  return { status: r.status, j: await r.json().catch(() => null) };
}
const mails = () => existsSync(join(root, 'mails.json')) ? JSON.parse(readFileSync(join(root, 'mails.json'), 'utf8')) : [];
const qdir = join(root, 'wp-content/ka-daten/mailq');
try {
  for (let i = 0; i < 40; i++) { try { await fetch(base + '/init'); break; } catch { await wait(100); } }
  const geschuetzt = '%PDF-1.7\n1 0 obj << /Filter /Standard /V 5 /R 6 /CF << /StdCF << /CFM /AESV3 >> >> >> endobj\ntrailer << /Encrypt 1 0 R >>\n%%EOF';
  const offen = '%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF';
  const now = () => Math.floor(Date.now() / 1000);
  // ohne gültigen Schlüssel: nichts
  let r = await post('/wp-json/ka/v1/mail', { t: 'ef'.repeat(32), an: 'paula@example.org', b: 'Test', x: 'Hallo' });
  assert.equal(r.status, 403);
  // ungeschützte PDF wird abgelehnt
  r = await post('/wp-json/ka/v1/mail', { t: tok, an: 'paula@example.org', b: 'Deine Terminbestätigung', x: 'Liebe Paula' }, offen);
  assert.equal(r.status, 400); assert.match(r.j.error, /passwortgeschützte/);
  // sofort mit geschützter PDF
  r = await post('/wp-json/ka/v1/mail', { t: tok, an: 'paula@example.org', b: 'Deine Terminerinnerung', x: 'Liebe Paula' }, geschuetzt);
  assert.equal(r.status, 200); assert.equal(r.j.v2, true);
  assert.equal(mails().length, 1); assert.deepEqual(mails()[0].att, [{ name: 'Terminbestaetigung.pdf', size: geschuetzt.length, enc: true }]);
  // geplant: liegt im Ordner, wird nicht sofort gesendet
  r = await post('/wp-json/ka/v1/mail', { t: tok, an: 'paula@example.org', b: 'Deine Terminbestätigung', x: 'Liebe Paula', um: now() + 1800 }, geschuetzt);
  assert.equal(r.status, 200); const id1 = r.j.id; assert.match(id1, /^[0-9a-f]{24}$/);
  assert.ok(existsSync(join(qdir, id1 + '.json')) && existsSync(join(qdir, id1 + '.pdf')), 'Geplante Mail nicht abgelegt');
  assert.ok(existsSync(join(qdir, '.htaccess')), 'Ordner nicht gesperrt');
  assert.equal(mails().length, 1);
  // zu weit voraus
  r = await post('/wp-json/ka/v1/mail', { t: tok, an: 'paula@example.org', b: 'x', x: 'y', um: now() + 3 * 3600 }); assert.equal(r.status, 400);
  // Stand: geplant; fremdes Gerät sieht nichts und kann nicht zurücknehmen
  r = await post('/wp-json/ka/v1/mail/status', { t: tok, ids: id1 }); assert.equal(r.j.status[id1], 'geplant');
  r = await post('/wp-json/ka/v1/mail/status', { t: tok2, ids: id1 }); assert.equal(r.j.status[id1], 'unbekannt');
  r = await post('/wp-json/ka/v1/mail/storno', { t: tok2, id: id1 }); assert.equal(r.status, 403);
  // zurücknehmen: Daten gelöscht, nichts gesendet
  r = await post('/wp-json/ka/v1/mail/storno', { t: tok, id: id1 }); assert.equal(r.j.s, 'zurueckgenommen');
  assert.ok(!existsSync(join(qdir, id1 + '.json')) && !existsSync(join(qdir, id1 + '.pdf')), 'Nach Zurücknehmen noch Daten auf dem Server');
  // geplant und fällig: Versand über den Zeitplan, danach nur Vermerk ohne Inhalt
  r = await post('/wp-json/ka/v1/mail', { t: tok, an: 'rita@example.org', b: 'Deine Terminbestätigung', x: 'Liebe Rita', um: now() + 1800 }, geschuetzt);
  const id2 = r.j.id, jf = join(qdir, id2 + '.json'), q = JSON.parse(readFileSync(jf, 'utf8'));
  q.um = now() - 5; writeFileSync(jf, JSON.stringify(q)); writeFileSync(join(root, 'now'), String(now() + 1900));
  await fetch(base + '/cron');
  assert.equal(mails().length, 2); assert.equal(mails()[1].an, 'rita@example.org'); assert.equal(mails()[1].att[0].enc, true);
  assert.ok(!existsSync(jf) && !existsSync(join(qdir, id2 + '.pdf')), 'Nach dem Versand noch Daten auf dem Server');
  const done = JSON.parse(readFileSync(join(qdir, id2 + '.done'), 'utf8')); assert.deepEqual(Object.keys(done).sort(), ['o', 's', 'ts']); assert.equal(done.s, 'gesendet');
  r = await post('/wp-json/ka/v1/mail/status', { t: tok, ids: id2 + ',' + id1 }); assert.deepEqual(r.j.status, { [id2]: 'gesendet', [id1]: 'unbekannt' });
  r = await post('/wp-json/ka/v1/mail/storno', { t: tok, id: id2 }); assert.equal(r.j.s, 'schon_gesendet');
  assert.ok(!readdirSync(join(root, 'tmp')).length, 'Temporäre Kopie des Anhangs nicht gelöscht');
  assert.ok(!/Fatal|Warning|Notice|Deprecated/.test(stderr), 'PHP-Meldungen: ' + stderr);
  console.log('Mail-Snippet OK (Schlüssel, nur geschützte PDF, geplant, zurücknehmen, fremdes Gerät, Versand und Löschen, Stand)');
} finally { srv.kill(); rmSync(root, { recursive: true, force: true }); }
