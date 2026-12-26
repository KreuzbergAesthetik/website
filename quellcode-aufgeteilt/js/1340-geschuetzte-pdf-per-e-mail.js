/* ===== Geschützte PDF per E-Mail (Terminbestätigung, Terminerinnerung) =====
   Inhalt (Name, Termin, Ort) nur in der PDF; die PDF ist mit Geburtsdatum (TTMMJJJJ) + PLZ + letzten 4 Ziffern der Handynummer verschlüsselt (pdfschutz.js).
   Mailtext nur mit Vornamen. Terminbestätigung: automatisch 30 Minuten nach dem Anlegen über den Server (Schalter in den Einstellungen, Einwilligung im Feld „Terminerinnerung“).
   Terminerinnerung: auf Bestätigung (Hinweisleiste, Senden). */
var SCHUTZ_TXT = '{AnredeInformell},\n\nanbei {Was} als PDF. Zum Öffnen brauchst Du ein Passwort: Dein Geburtsdatum (TTMMJJJJ), Deine Postleitzahl und die letzten vier Ziffern Deiner Handynummer, ohne Leerzeichen.\nBeispiel: geboren am 01.02.1990, PLZ 10999, Handynummer endet auf 1234: 01021990109991234\n\nManuel - Kreuzberg Ästhetik';
var SCHUTZ_ART = { best: { vorl: 'Terminbestätigung (E-Mail)', was: 'Deine Terminbestätigung', datei: 'Terminbestaetigung.pdf' }, erin: { vorl: 'Terminerinnerung (E-Mail)', was: 'Deine Terminerinnerung', datei: 'Terminerinnerung.pdf' } };
function schutzVorl(name) { return (settings.nachrichten || []).filter(function (x) { return x.name === name; })[0] || NV_SCREENSHOTS_20261105.filter(function (x) { return x.name === name; })[0]; }
function schutzFehlt(p, auto) {
  var f = [];
  if (!p) return ['Akte'];
  if (!String(p.email || '').trim()) f.push('E-Mail-Adresse');
  if ((remConsent(p) || {}).ok !== true) f.push('Einwilligung (Feld Terminerinnerung)');
  if (auto && !(window.KS && KS.cfg && KS.cfg())) f.push('Geräte-Abgleich mit dem Server');
  return f.concat(window.KaSchutz ? KaSchutz.passwort(p).fehlt : ['PDF-Schutz']);
}
async function schutzMail(p, e, art) {
  var a = SCHUTZ_ART[art], v = schutzVorl(a.vorl), pw = KaSchutz.passwort(p); if (pw.fehlt.length) throw new Error('Es fehlt: ' + pw.fehlt.join(', '));
  var inhalt; phEvent = e; try { inhalt = fillPlatzhalter(v ? v.text : '', p); } finally { phEvent = null; }
  var blob = await vlPdf(v ? v.betreff : a.was.replace(/^Deine /, ''), [inhalt], false, true);
  var pdf = new Blob([await KaSchutz.encryptPdf(blob, pw.pw)], { type: 'application/pdf' });
  return { an: String(p.email).trim(), betreff: a.was, text: fillPlatzhalter(SCHUTZ_TXT.replace('{Was}', a.was), p), pdf: pdf, pdfName: a.datei };
}
/* Senden auf Bestätigung: über den Server (Schalter „direkt über den Server“), sonst Teilen-Menü bzw. Datei + Mailprogramm */
async function schutzSenden(p, e, art, done) {
  var f = schutzFehlt(p, false); if (f.length) { alert('Die geschützte PDF kann nicht gesendet werden. In der Akte fehlt: ' + f.join(', ') + '.'); return false; }
  var m; try { m = await schutzMail(p, e, art); } catch (x) { alert('Die geschützte PDF konnte nicht erstellt werden: ' + (x && x.message || x)); return false; }
  if (mailServerOn()) {
    if (!await kaConfirm(m.betreff + ' als geschützte PDF an ' + m.an + ' senden?', { ok: 'Senden', cancel: 'Abbrechen', danger: false })) return false;
    try { await KS.mail(m); } catch (x) { alert('Nicht gesendet: ' + (x && x.message || x)); return false; }
    done('Server'); alert('Gesendet an ' + m.an + '.'); return true;
  }
  var file = new File([m.pdf], m.pdfName, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: m.betreff, text: m.text }); } catch (x) { if (!x || x.name !== 'AbortError') alert('Das Teilen ist fehlgeschlagen.'); return false; }
  } else {
    var a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = m.pdfName; document.body.appendChild(a); a.click(); a.remove();
    try { window.location.href = 'mailto:' + mailAdr(m.an) + '?subject=' + encodeURIComponent(m.betreff) + '&body=' + encodeURIComponent(m.text); } catch (x) {}
  }
  if (await kaConfirm('Die geschützte PDF wurde bereitgestellt. Bitte im Mailprogramm anhängen (falls nicht schon geschehen) und an ' + m.an + ' senden.\n\nAls gesendet vermerken?', { ok: 'Als gesendet vermerken', cancel: 'Nicht vermerken', danger: false })) { done('Mailprogramm'); return true; }
  return false;
}
/* Terminbestätigung automatisch: beim Anlegen planen (Versand 30 Minuten später über den Server); Änderung oder Absage vorher nimmt sie zurück */
function bestSig(e) { return [e.date, e.time, e.patientId, e.phase || ''].join('|'); }
async function bestPlan(e, um) {
  if (!settings.autoBest || !e) return false;
  var p = eventPatient(e); if (!p || e.phase === 'Abgesagt') return false;
  if (!(new Date(e.date + 'T' + e.time + ':00').getTime() > Date.now())) return false;
  var f = schutzFehlt(p, true);
  if (f.length) { alert('Keine automatische Terminbestätigung für ' + nameKey(p) + '. Es fehlt: ' + f.join(', ') + '.'); return false; }
  var j; try { var m = await schutzMail(p, e, 'best'); m.um = um; j = await KS.mail(m); } catch (x) { alert('Die Terminbestätigung für ' + nameKey(p) + ' konnte nicht geplant werden: ' + (x && x.message || x)); return false; }
  var at = j.um ? j.um * 1000 : um;
  settings.mailQ = (settings.mailQ || []).concat([{ id: j.id, eid: e.id, pid: p.id, um: at, sig: bestSig(e), art: 'best', ts: Date.now() }]);
  p.log = (p.log || []).concat([{ ts: Date.now(), type: 'mail', text: 'Terminbestätigung für ' + fmtTermin(e) + ' geplant (geschützte PDF, Versand um ' + pad(new Date(at).getHours()) + ':' + pad(new Date(at).getMinutes()) + ' über den Server)' }]);
  persist(); if (curP === p) { try { renderVerlauf(); } catch (x) {} }
  return true;
}
var bestBusy = false;
async function bestAbgleich() {
  if (bestBusy || !(settings.mailQ || []).length || !(window.KS && KS.cfg && KS.cfg())) return; bestBusy = true;
  try {
    var now = Date.now(), weg = [], neu = [];
    for (var i = 0; i < settings.mailQ.length; i++) {
      var q = settings.mailQ[i]; if (!(q.um > now) || q.s) continue;
      var e = events.filter(function (x) { return x.id === q.eid; })[0];
      if (e && e.phase !== 'Abgesagt' && bestSig(e) === q.sig) continue;
      try { await KS.mailStorno(q.id); } catch (x) { continue; }
      weg.push(q.id); var p = patients.filter(function (x) { return x.id === q.pid; })[0];
      if (p) p.log = (p.log || []).concat([{ ts: Date.now(), type: 'mail', text: 'Geplante Terminbestätigung zurückgenommen (Termin ' + (e ? (e.phase === 'Abgesagt' ? 'abgesagt' : 'geändert') : 'gelöscht') + ')' }]);
      if (e && e.phase !== 'Abgesagt') neu.push([e, Math.max(q.um, now + 60000)]);
    }
    if (weg.length) { settings.mailQ = settings.mailQ.filter(function (x) { return weg.indexOf(x.id) < 0; }); persist(); }
    for (var k = 0; k < neu.length; k++) await bestPlan(neu[k][0], neu[k][1]);
    var alt = Date.now() - 7 * 864e5, vorher = settings.mailQ.length; settings.mailQ = settings.mailQ.filter(function (x) { return x.um > alt; }); if (settings.mailQ.length !== vorher) persist();
  } finally { bestBusy = false; }
}
setInterval(function () { try { bestAbgleich(); } catch (x) {} }, 60000);
/* Liste „Geplante Mails“ in den Einstellungen: Stand vom Server, Zurücknehmen */
var mailQLauf = 0;
async function mailQRender() {
  var box = document.getElementById('s-mailq'), lauf = ++mailQLauf; if (!box) return; box.innerHTML = '';
  var l = (settings.mailQ || []).slice().sort(function (a, b) { return b.um - a.um; });
  if (!l.length) { box.appendChild(mk('div', 'hm-empty', 'Keine geplanten Mails.')); return; }
  var st = {}, fe = ''; try { st = (await KS.mailStatus(l.map(function (x) { return x.id; }))).status || {}; } catch (x) { fe = 'Stand vom Server nicht abrufbar: ' + (x && x.message || x); }
  if (lauf !== mailQLauf) return; if (fe) box.appendChild(mk('div', 'hm-empty', fe));
  l.forEach(function (q) {
    var p = patients.filter(function (x) { return x.id === q.pid; })[0], e = events.filter(function (x) { return x.id === q.eid; })[0], s0 = st[q.id] || (q.um > Date.now() ? 'geplant' : 'unbekannt');
    var r = mk('div', 'rm-row'), t = mk('div', 'rm-t');
    t.appendChild(mk('b', '', (p ? dnP(p) : 'Patient') + ' · Terminbestätigung'));
    t.appendChild(mk('span', '', (e ? 'Termin ' + fmtTermin(e) + ' · ' : '') + { geplant: 'Versand um ', gesendet: 'gesendet (geplant ', fehler: 'nicht gesendet (geplant ', unbekannt: 'Stand unbekannt (geplant ' }[s0] + pad(new Date(q.um).getHours()) + ':' + pad(new Date(q.um).getMinutes()) + (s0 === 'geplant' ? '' : ')')));
    r.appendChild(t);
    if (s0 === 'geplant') { var x = mk('button', 'un-x'); x.type = 'button'; x.title = 'Zurücknehmen'; x.setAttribute('aria-label', 'Geplante Mail zurücknehmen'); x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      x.onclick = async function () { if (!await kaConfirm('Geplante Terminbestätigung zurücknehmen? Sie wird dann nicht gesendet.')) return; try { await KS.mailStorno(q.id); } catch (y) { alert('Nicht zurückgenommen: ' + (y && y.message || y)); return; } settings.mailQ = settings.mailQ.filter(function (z) { return z.id !== q.id; }); if (p) p.log = (p.log || []).concat([{ ts: Date.now(), type: 'mail', text: 'Geplante Terminbestätigung zurückgenommen (von Hand)' }]); persist(); mailQRender(); };
      r.insertBefore(x, t); }
    box.appendChild(r);
  });
}
/* Aufforderung zur Terminerinnerung: Hinweisleiste, wenn Erinnerungen fällig sind (ab settings.remDays Tage vor dem Termin, Patient mit E-Mail-Adresse und Einwilligung im Feld „Terminerinnerung“); Versand bestätigst Du je Patient */
function rmDue() {
  var out = [], fm = flagsMap();
  patients.forEach(function (p) { var f = fm.get(p); if (f && f.rem && p.email && (remConsent(p) || {}).ok === true) out.push({ p: p, e: f.rem }); });
  return out.sort(function (a, b) { return (a.e.date + a.e.time) < (b.e.date + b.e.time) ? -1 : 1; });
}
function rmNudge(force) {
  try {
    var bar = document.getElementById('rm-bar'); if (!bar) return;
    var n = rmDue().length, bk = document.getElementById('bk-bar');
    if (!n || document.hidden || document.documentElement.classList.contains('locked')) { if (!n) bar.style.display = 'none'; return; }
    if (bk && bk.style.display !== 'none') return;
    var slot = iso(new Date()) + (new Date().getHours() >= 16 ? 'b' : 'a') + n, seen = null; try { seen = kaGet('ka_rmnudge'); } catch (x) {}
    if (!force && seen === slot) return;
    document.getElementById('rm-bar-t').textContent = n === 1 ? '1 Terminerinnerung bereit.' : n + ' Terminerinnerungen bereit.';
    bar.style.display = 'flex'; bar.dataset.slot = slot;
  } catch (x) {}
}
function rmLater() { var bar = document.getElementById('rm-bar'); if (bar) { bar.style.display = 'none'; try { kaSet('ka_rmnudge', bar.dataset.slot || ''); } catch (x) {} } }
function rmOpen() {
  rmLater(); var box = document.getElementById('rm-list'); box.innerHTML = ''; var l = rmDue();
  if (!l.length) box.appendChild(mk('div', 'hm-empty', 'Keine Terminerinnerung fällig.'));
  l.forEach(function (x) {
    var it = flagItems(x.p).filter(function (i) { return /^Terminerinnerung: /.test(i.label); })[0]; if (!it) return;
    var r = mk('div', 'rm-row'), t = mk('div', 'rm-t'); t.appendChild(mk('b', '', dnP(x.p))); t.appendChild(mk('span', '', fmtTermin(x.e)));
    var sb = mk('button', 'btn btn-save', 'Senden'); sb.type = 'button'; sb.onclick = function () { closeModal('modal-rem'); setTimeout(it.menu[0][1], 0); };
    var db = mk('button', 'btn btn-cancel', 'Schon erinnert'); db.type = 'button'; db.onclick = function () { it.menu[1][1](); rmOpen(); };
    r.appendChild(t); r.appendChild(db); r.appendChild(sb); box.appendChild(r);
  });
  openModal('modal-rem');
}
setTimeout(rmNudge, 3500); setInterval(rmNudge, 600000); document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(rmNudge, 700); });
function bkLater() { var bar = document.getElementById('bk-bar'); if (bar) { bar.style.display = 'none'; try { kaSet('ka_bknudge', bar.dataset.slot || ''); } catch (x) {} } }
function bkNow() { bkLater(); exportData(); }
setTimeout(bkNudge, 2500); setInterval(bkNudge, 600000); document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(bkNudge, 400); });
function renderSicherung() {
  vbkState();
  var lb = null; try { lb = kaGet('ka_lastbackup'); } catch (x) {}
  var el = document.getElementById('sk-state'); if (!el) return;
  if (!lb) { el.textContent = 'Noch keine Sicherung auf diesem Gerät'; el.style.color = '#b91c1c'; return; }
  var d = new Date(lb), days = Math.round((new Date(iso(new Date())) - new Date(iso(d))) / 86400000);
  el.textContent = 'Letzte Sicherung: ' + (days === 0 ? 'heute' : days === 1 ? 'gestern' : 'vor ' + days + ' Tagen') + ' um ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' Uhr';
  el.style.color = days >= 2 ? '#92400e' : '#15803d';
}
/* Videos getrennt sichern und laden. Format: ZIP-Teile (je bis 400 MB) mit info.json (Salz, Prüfwert, Teil x von y),
   videos/<id>.enc (AES-GCM, Schlüssel aus dem Passwort mit PBKDF2) und im ersten Teil videos.json.enc (Liste mit Patient, Name, Typ, Größe, Datum, SHA-256). */
var vbkParts = [];
function vbkList() {
  var out = [];
  patients.forEach(function (p) { (p.videos || []).forEach(function (v) { out.push({ p: p, v: v }); }); });
  return out;
}
function vbkState() {
  var el = document.getElementById('vbk-state'); if (!el) return;
  var l = vbkList(); el.textContent = 'Videos werden geprüft …'; el.style.color = '#475569';
  Promise.all(l.map(function (x) { return vHas(x.v.id); })).then(function (h) {
    var n = 0, mb = 0; h.forEach(function (ok, i) { if (ok) { n++; mb += l[i].v.size || 0; } });
    var last = null; try { last = localStorage.getItem('ka_lastvideobackup'); } catch (x) {}
    el.textContent = n ? n + (n === 1 ? ' Video' : ' Videos') + ' auf diesem Gerät (' + fmtMB(mb) + ')' + (last ? ' · zuletzt gesichert am ' + fmtDT(Date.parse(last)) : ' · noch nie gesichert') : 'Keine Videos auf diesem Gerät';
    el.style.color = n && !last ? '#92400e' : '#475569';
  });
}
async function vbkPassword(neu) {
  var pw = await kaPrompt(neu ? 'Passwort für die Videosicherung (mindestens 12 Zeichen). Ohne dieses Passwort lässt sie sich nicht mehr öffnen.' : 'Passwort der Videosicherung:', '', { password: true, ok: 'Weiter' });
  if (pw == null) return null;
  if (!neu) return pw;
  if (pw.length < 12) { alert('Das Passwort braucht mindestens 12 Zeichen.'); return null; }
  var pw2 = await kaPrompt('Passwort wiederholen:', '', { password: true, ok: 'Weiter' });
  if (pw2 == null) return null;
  if (pw2 !== pw) { alert('Die beiden Passwörter stimmen nicht überein.'); return null; }
  return pw;
}
async function vbkExport() {
  var all = vbkList(), have = [];
  for (var i = 0; i < all.length; i++) if (await vHas(all[i].v.id)) have.push(all[i]);
  if (!have.length) { alert('Auf diesem Gerät liegen keine Videos.'); return; }
  var pw = await vbkPassword(true); if (!pw) return;
  progOpen('Videos werden gesichert');
  try {
    var salt = crypto.getRandomValues(new Uint8Array(16)), key = await bkKey(pw, salt, BK_ITER), sid = newId(), parts = [new ZipPart()], meta = [], now = new Date();
    for (var k = 0; k < have.length; k++) {
      var x = have[k], f = await vGet(x.v.id); if (!f) continue;
      progSet(k / have.length * 92, 'Video ' + (k + 1) + ' von ' + have.length + ' wird verschlüsselt');
      var raw = new Uint8Array(await f.blob.arrayBuffer()), hash = await sha256Hex(raw), e = await encEntry(key, raw), eb = new Blob([e]), crc = (crcBytes(e, 0xFFFFFFFF) ^ 0xFFFFFFFF) >>> 0;
      raw = null;
      var part = parts[parts.length - 1];
      if (part.ents.length && part.off + eb.size > BK_PART) { part = new ZipPart(); parts.push(part); }
      part.add('videos/' + x.v.id + '.enc', eb, crc);
      meta.push({ id: x.v.id, pid: x.p.id, patient: nameKey(x.p), name: x.v.name || f.name || '', type: x.v.type || f.type || '', size: x.v.size || f.blob.size, ts: tsOf(x.v), sha256: hash, teil: parts.length });
      await new Promise(function (r) { setTimeout(r, 0); });
    }
    if (!meta.length) throw new Error('Keine Videos lesbar');
    var jb = await encEntry(key, new TextEncoder().encode(JSON.stringify({ format: 'ka-videosicherung', version: 1, id: sid, exportiert: now.toISOString(), videos: meta })));
    parts[0].add('videos.json.enc', new Blob([jb]), (crcBytes(jb, 0xFFFFFFFF) ^ 0xFFFFFFFF) >>> 0);
    var pruef = toB64(await encEntry(key, new TextEncoder().encode('ka-ok')));
    var blobs = parts.map(function (pt, idx) {
      var info = new TextEncoder().encode(JSON.stringify({ format: 'ka-videosicherung-teil', sicherung: sid, teil: idx + 1, von: parts.length, exportiert: now.toISOString(), verschluesselt: true, iter: BK_ITER, salt: toB64(salt), pruefung: pruef }));
      pt.add('info.json', new Blob([info]), (crcBytes(info, 0xFFFFFFFF) ^ 0xFFFFFFFF) >>> 0);
      return pt.finish();
    });
    vbkParts = blobs;
    progSet(100, 'Fertig. Bitte jetzt alle Teile speichern.');
    var base = 'kreuzberg-aesthetik-videos-' + iso(now), box = document.getElementById('pg-parts'), got = 0, total = blobs.length;
    box.innerHTML = ''; bkOpen = total;
    blobs.forEach(function (bl, idx) {
      var nm = base + (total > 1 ? '-teil-' + (idx + 1) + '-von-' + total : '') + '-verschluesselt.zip';
      var row = mk('div'); row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px 0; border-bottom:1px solid #f1f5f9;';
      row.appendChild(mk('span', '', (total > 1 ? 'Teil ' + (idx + 1) + ' von ' + total + ' · ' : '') + fmtMB(bl.size)));
      var b = mk('button', 'btn btn-save btn-sm', 'Speichern'); b.type = 'button';
      b.onclick = function () {
        var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = nm; document.body.appendChild(a); a.click(); a.remove();
        if (!b.getAttribute('data-ok')) { b.setAttribute('data-ok', '1'); b.textContent = 'Gespeichert ✓'; got++; bkOpen = total - got; }
        if (got === total) { try { localStorage.setItem('ka_lastvideobackup', new Date().toISOString()); } catch (x) {} vbkState(); document.getElementById('pg-status').textContent = 'Alle Teile wurden gespeichert.'; }
      };
      row.appendChild(b); box.appendChild(row);
    });
    document.getElementById('pg-close').style.display = '';
    return blobs;
  } catch (x) {
    progClose(true);
    alert('Die Videosicherung konnte nicht erstellt werden. (' + (x && x.message ? x.message : 'unbekannter Fehler') + ')');
    return null;
  }
}
async function vbkImport(inp, pwGiven) {
  var files = [].slice.call(inp.files || []).filter(function (f) { return /\.zip$/i.test(f.name) || f.type === 'application/zip'; }); inp.value = '';
  if (!files.length) return null;
  var maps = [], infos = [];
  try {
    for (var i = 0; i < files.length; i++) {
      var m = await readZip(files[i]); if (!m['info.json']) throw new Error('„' + files[i].name + '“ ist keine Videosicherung.');
      var inf = JSON.parse(await m['info.json'].text()); if (!inf || inf.format !== 'ka-videosicherung-teil') throw new Error('„' + files[i].name + '“ ist keine Videosicherung (für die normale Sicherung bitte oben „Laden“ nehmen).');
      maps.push(m); infos.push(inf);
    }
  } catch (x) { alert(x && x.message ? x.message : 'Die Datei konnte nicht gelesen werden.'); return null; }
  var sid = infos[0].sicherung, von = infos[0].von;
  if (infos.some(function (x) { return x.sicherung !== sid; })) { alert('Die gewählten Teile gehören zu verschiedenen Videosicherungen.'); return null; }
  var teile = {}; infos.forEach(function (x) { teile[x.teil] = 1; });
  var fehlt = []; for (var t = 1; t <= von; t++) if (!teile[t]) fehlt.push(t);
  if (fehlt.length) { alert('Es fehlen Teile: ' + fehlt.join(', ') + ' von ' + von + '. Bitte alle Teile gemeinsam wählen.'); return null; }
  var iter = +infos[0].iter;
  if (!Number.isInteger(iter) || iter < 100000 || iter > 2000000) { alert('Ungültige Videosicherung.'); return null; }
  var pw = pwGiven || await vbkPassword(false); if (!pw) return null;
  var key;
  try { key = await bkKey(pw, fromB64(infos[0].salt), iter); var ok = new TextDecoder().decode(await decEntry(key, fromB64(infos[0].pruefung))); if (ok !== 'ka-ok') throw new Error(); }
  catch (x) { alert('Das Passwort stimmt nicht.'); return null; }
  progOpen('Videos werden geladen');
  var res = { neu: 0, schon: 0, ohneAkte: 0, fehler: 0 };
  try {
    var first = maps[infos.findIndex(function (x) { return x.teil === 1; })], jb = first && first['videos.json.enc'];
    if (!jb) throw new Error('Das Verzeichnis der Videos fehlt.');
    var list = JSON.parse(new TextDecoder().decode(await decEntry(key, new Uint8Array(await jb.arrayBuffer())))).videos || [];
    var touched = {};
    for (var k = 0; k < list.length; k++) {
      var v = list[k]; progSet(k / Math.max(1, list.length) * 95, 'Video ' + (k + 1) + ' von ' + list.length);
      var p = patById(v.pid);
      if (!p) { res.ohneAkte++; continue; }
      if (await vHas(v.id)) { res.schon++; }
      else {
        var src = null; maps.forEach(function (mm) { if (mm['videos/' + v.id + '.enc']) src = mm['videos/' + v.id + '.enc']; });
        try {
          if (!src) throw new Error('fehlt');
          var raw = await decEntry(key, new Uint8Array(await src.arrayBuffer()));
          if (await sha256Hex(raw) !== v.sha256) throw new Error('Prüfsumme');
          if (!await vPut(v.id, v.name, new Blob([raw], { type: v.type || '' }))) throw new Error('Speichern');
          res.neu++;
        } catch (x) { res.fehler++; continue; }
      }
      if (!(p.videos || []).some(function (r) { return r.id === v.id; })) {
        var rec = { id: v.id, ts: v.ts, name: v.name, size: v.size, type: v.type };
        p.videos = (p.videos || []).concat([rec]); auditFilesAdded(p, [rec], 'Videos'); touched[p.id] = 1;
      }
      await new Promise(function (r) { setTimeout(r, 0); });
    }
    if (Object.keys(touched).length) persist();
    progSet(100, 'Fertig.'); document.getElementById('pg-close').style.display = '';
    var txt = res.neu + ' Video(s) geladen' + (res.schon ? ', ' + res.schon + ' waren schon da' : '') + (res.ohneAkte ? ', ' + res.ohneAkte + ' ohne passende Akte auf diesem Gerät (zuerst die normale Sicherung laden oder abgleichen)' : '') + (res.fehler ? ', ' + res.fehler + ' fehlerhaft' : '') + '.';
    document.getElementById('pg-status').textContent = txt;
    vbkState(); try { if (curP) renderMedien(); } catch (x) {}
    return res;
  } catch (x) {
    progClose(true); alert('Die Videos konnten nicht geladen werden. (' + (x && x.message ? x.message : 'unbekannter Fehler') + ')'); return null;
  }
}
function calCopy() { var u = KS.calUrl(); copyText(u, function () { alert('Adresse kopiert.'); }, async function () { await kaPrompt('Adresse zum Kopieren:', u, { readonly: true, ok: 'Schließen', single: true }); }); }
async function calOffAsk() { if (await kaConfirm('Kalender ausschalten? Die Adresse wird ungültig, und der Kalender in Google verschwindet nach der nächsten Aktualisierung.')) KS.calOff(); }
function extSave() {
  var v = (document.getElementById('ext-url').value || '').trim(); if (!v) { alert('Bitte die Adresse einfügen.'); return; }
  settings.extUrl = v.replace(/^webcal:/i, 'https:'); persist(); EXT.ui(); EXT.refresh();
}
async function extOff() { if (!await kaConfirm('Privaten Kalender entfernen? Die Adresse wird aus der App gelöscht.')) return; settings.extUrl = ''; persist(); EXT.clear(); EXT.ui(); try { renderCal(); } catch (x) {} }
function extHide(on) { settings.extHide = !!on; persist(); EXT.ui(); try { renderCal(); } catch (x) {} }
var SY_MODES = [['taeglich', 'Einmal täglich beim Öffnen (empfohlen)', 'Einmal täglich'], ['manuell', 'Nur wenn ich es starte', 'Nur auf Antippen'], ['auto', 'Sofort nach jeder Änderung', 'Sofort']];
function syErw(b) { var e = document.getElementById('sy-erw'), on = e.style.display === 'none'; e.style.display = on ? '' : 'none'; b.setAttribute('aria-expanded', on ? 'true' : 'false'); var c = document.getElementById('sy-erwch'); if (c) c.textContent = on ? '⌄' : '›'; }
function syModeLabel() { var l = document.getElementById('sy-modelbl'); if (!l || !window.KS) return; var m = SY_MODES.filter(function (x) { return x[0] === KS.mode(); })[0] || SY_MODES[0]; l.textContent = m[2]; }
function syModeMenu(ev) { tlMenu(ev, SY_MODES.map(function (m) { return [m[1], function () { KS.setMode(m[0]); syModeLabel(); }]; })); }
function renderSync() { var m = document.getElementById('sy-msg'); if (m) m.textContent = ''; meldeRender(); var sm = document.getElementById('sy-mail'); if (sm) sm.checked = !!settings.mailServer; syModeLabel(); document.getElementById('sy-baks').innerHTML = ''; KS.ui(); EXT.ui(); }
async function syncGo(mode) {
  var pw = document.getElementById('sy-pw').value, m = document.getElementById('sy-msg'); m.className = ''; m.style.color = '#64748b';
  if (pw.length < 12) { m.style.color = '#b91c1c'; m.textContent = 'Das Passwort braucht mindestens 12 Zeichen.'; return; }
  m.textContent = 'Einen Moment, der Schlüssel wird berechnet …';
  try { if (mode === 'setup') await KS.setup(pw, document.getElementById('sy-code').value.trim()); else await KS.connect(pw); document.getElementById('sy-pw').value = ''; m.textContent = ''; }
  catch (e) { m.style.color = '#b91c1c'; m.textContent = e && e.message ? e.message : 'Das hat nicht geklappt.'; }
  KS.ui();
}
function syncPw() {
  var d = document.createElement('div'); d.className = 'modal-overlay active'; d.style.zIndex = 120;
  d.innerHTML = '<div class="modal-box"><div class="modal-header"><strong>Abgleich-Passwort ändern</strong></div>' +
    '<div class="form-group"><label>Aktuelles Passwort</label><input type="password" id="sp-old" class="form-control" autocomplete="current-password"></div>' +
    '<div class="form-group"><label>Neues Passwort (mindestens 12 Zeichen)</label><input type="password" id="sp-new" class="form-control" autocomplete="new-password"></div>' +
    '<div class="form-group"><label>Neues Passwort wiederholen</label><input type="password" id="sp-new2" class="form-control" autocomplete="new-password"></div>' +
    '<div class="form-group"><label>Einrichtungscode (nur falls im Server-Skript eingetragen)</label><input type="text" id="sp-code" class="form-control" autocomplete="off"></div>' +
    '<div class="hm-warn" style="margin-bottom:10px">Alles wird mit dem neuen Passwort neu verschlüsselt, der alte Bereich auf dem Server wird gelöscht. Andere Geräte tippen danach auf „Trennen“ und verbinden sich mit dem neuen Passwort. Notiere das neue Passwort, ohne es sind die Daten nicht mehr lesbar.</div>' +
    '<div id="sp-msg" style="font-size:13px;min-height:18px;margin-bottom:8px"></div>' +
    '<div class="foot-bar"><button type="button" class="btn btn-cancel" id="sp-no">Abbrechen</button><button type="button" class="btn btn-save" id="sp-ok">Ändern</button></div></div>';
  document.body.appendChild(d);
  var m = d.querySelector('#sp-msg'), ok = d.querySelector('#sp-ok'), no = d.querySelector('#sp-no');
  no.onclick = function () { d.remove(); };
  ok.onclick = async function () {
    var o = d.querySelector('#sp-old').value, n = d.querySelector('#sp-new').value, n2 = d.querySelector('#sp-new2').value;
    m.style.color = '#b91c1c';
    if (!o) { m.textContent = 'Bitte das aktuelle Passwort eingeben.'; return; }
    if (n.length < 12) { m.textContent = 'Das neue Passwort braucht mindestens 12 Zeichen.'; return; }
    if (n !== n2) { m.textContent = 'Die beiden neuen Passwörter sind nicht gleich.'; return; }
    ok.disabled = no.disabled = true; m.style.color = '#64748b'; m.textContent = 'Einen Moment, alles wird neu verschlüsselt …';
    try {
      var sauber = await KS.changePw(o, n, d.querySelector('#sp-code').value.trim());
      d.remove(); alert(sauber ? 'Das Passwort ist geändert. Auf anderen Geräten bitte „Trennen“ tippen und mit dem neuen Passwort verbinden.' : 'Das Passwort ist geändert. Der alte Bereich auf dem Server konnte nicht gelöscht werden, er ist aber mit dem alten Passwort verschlüsselt. Auf anderen Geräten bitte „Trennen“ tippen und mit dem neuen Passwort verbinden.');
    } catch (e) { ok.disabled = no.disabled = false; m.style.color = '#b91c1c'; m.textContent = e && e.message ? e.message : 'Das hat nicht geklappt.'; }
  };
}
async function syncOff() { if (await kaConfirm('Abgleich auf diesem Gerät beenden? Die Daten auf diesem Gerät bleiben erhalten, auf dem Server ändert sich nichts.')) KS.disconnect(); }
async function syncBackups() {
  var box = document.getElementById('sy-baks'); box.innerHTML = 'Lade …';
  try {
    var l = await KS.backups(); box.innerHTML = '';
    if (!l.length) { box.textContent = 'Es gibt keine früheren Stände.'; box.style.cssText = 'font-size:13px;color:#64748b;margin-bottom:14px'; return; }
    var h = mk('div', 'ak-h', 'Frühere Stände (von Konflikten)'); box.appendChild(h);
    l.forEach(function (n) {
      var ts = +n.replace('sich_', ''), r = mk('div'); r.style.cssText = 'display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #e2e8f0;font-size:14px';
      var t = mk('span', '', new Date(ts).toLocaleString('de-DE')); t.style.flex = '1';
      var b = mk('button', 'btn btn-secondary btn-sm', 'Zurückholen'); b.type = 'button';
      b.onclick = async function () { if (await kaConfirm('Diesen Stand auf diesem Gerät einsetzen? Der aktuelle Stand wird dadurch ersetzt (er bleibt auf dem Server bis zum nächsten Abgleich erhalten).')) KS.restoreBackup(n).catch(function (e) { alert(e.message); }); };
      r.appendChild(t); r.appendChild(b); box.appendChild(r);
    });
  } catch (e) { box.textContent = e.message; }
}

