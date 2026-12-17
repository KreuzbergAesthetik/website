/* ===== Unterschrift am Tablet, in die Original-PDF gestempelt ===== */
var DEF_SIG = { page: 0, x: 0.55, y: 0.86, w: 0.30 };
var sgCtx = null, sgDraw = null, sgInk = false, sgBox = null, sgTarget = null, sgMeta = { n: 0, t0: 0, t1: 0 };
function loadPdfLib() {
  return new Promise(function (res, rej) {
    if (window.PDFLib) { res(window.PDFLib); return; }
    var sc = document.createElement('script'); sc.src = 'pdf-lib.min.js';
    sc.onload = function () { window.PDFLib ? res(window.PDFLib) : rej(new Error('lib')); }; sc.onerror = function () { rej(new Error('lib')); };
    document.head.appendChild(sc);
  });
}
function tplDoc(p, t) { return (p.dokumente || []).filter(function (d) { return d.tid === t.id || String(d.name).toLowerCase() === String(t.name).toLowerCase(); })[0]; }
function tplFor(rec) { return templates.filter(function (t) { return t.id === rec.tid || String(t.name).toLowerCase() === String(rec.name).toLowerCase(); })[0]; }
function tplState(p, t) {
  var d = tplDoc(p, t);
  if (!d) return { d: null, s: 'fehlt' };
  if (t.sig && t.sig.on && !d.sig) return { d: d, s: 'offen' };
  if (t.sig && t.sig.on && t.sig2 && t.sig2.on && !d.sig2) return { d: d, s: 'offen2' };
  return { d: d, s: 'ok' };
}
/* Zweite Unterschrift (Arzt): gleiche Seite und Breite wie das erste Feld, eigene Position */
function sigCfg2(rec) { var t = tplFor(rec), c = sigCfg(rec); return t && t.sig2 && t.sig2.on && !t.sig2.free ? { page: c.page, w: c.w, x: t.sig2.x, y: t.sig2.y } : null; }
function needSig2(rec) { var t = tplFor(rec); return !!(rec.sig && !rec.sig2 && t && t.sig && t.sig.on && t.sig2 && t.sig2.on); }
function sigCfg(rec) { var t = tplFor(rec); return t && t.sig && t.sig.on ? t.sig : DEF_SIG; }
/* Was bei einer Datei noch zu tun ist; leer = nichts. Gilt für Zeitleiste und Anlagen.
   Nur was in der Praxis unterschrieben wird: die Anamnese (zurückgekommen, `form: 'anamnese'`) und Vorlagen mit eingerichtetem Unterschriftsfeld.
   Andere Formulare (Aufklärung, Einwilligung, Datenschutz) kommen vom Patienten unterschrieben zurück und werden nicht als offen gekennzeichnet. */
function docTodo(dd) {
  if (dd.sig) return needSig2(dd) ? 'Arzt-Unterschrift fehlt' : '';
  if (dd.vorOrt || !/\.pdf$/i.test(dd.name || '')) return '';
  var t = tplFor(dd);
  return dd.form === 'anamnese' || (t && t.sig && t.sig.on) ? 'Unterschrift fehlt' : '';
}
function pdfText(t) { return String(t).replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '?'); }
function stampPdf(srcBlob, cfg, sigBlob, text) {
  return loadPdfLib().then(function (L) {
    return Promise.all([srcBlob.arrayBuffer(), sigBlob.arrayBuffer()]).then(function (b) {
      return L.PDFDocument.load(b[0], { ignoreEncryption: true, updateMetadata: false }).then(function (doc) {
        var pages = doc.getPages(), pi = cfg.page > 0 ? Math.min(cfg.page, pages.length) - 1 : pages.length - 1, pg = pages[pi], sz = pg.getSize();
        return Promise.all([doc.embedPng(b[1]), doc.embedFont(L.StandardFonts.Helvetica)]).then(function (r) {
          var img = r[0], font = r[1], bw = sz.width * cfg.w, bh = bw / 3.5, bx = sz.width * cfg.x, top = sz.height * cfg.y;
          var sc = Math.min(bw / img.width, bh / img.height), dw = img.width * sc, dh = img.height * sc, fs = Math.max(5, Math.min(8, sz.width * 0.013));
          pg.drawImage(img, { x: bx, y: sz.height - top - bh + (bh - dh) / 2, width: dw, height: dh });
          pg.drawText(pdfText(text), { x: bx, y: sz.height - top - bh - fs - 2, size: fs, font: font, color: L.rgb(0.25, 0.25, 0.25) });
          return doc.save();
        });
      });
    }).then(function (bytes) { return new Blob([bytes], { type: 'application/pdf' }); });
  });
}
/* Patientendaten automatisch in die PDF-Vorlage eintragen (Praxisbogen: Kopf Seite 1, Fußzeile aller Seiten, Kopf letzte Seite).
   Positionen als Anteil der Seite, y von oben. */
var FILL_POS = {
  first: [['name', 0.578, 0.203], ['dob', 0.51, 0.249], ['datum', 0.087, 0.250]],
  foot: [['name', 0.128, 0.956], ['datum', 0.112, 0.975]],
  last: [['name+dob', 0.722, 0.059, 7.5]]
};
/* Zusätzliche Werte für Vorlagenfelder: Datum heute, nächster Termin, letzte Anamnese, Honorarvereinbarung, Ort der Praxis, Kontaktdaten, Allergien, Akte-Nr. */
function dDe(v) { if (!v) return ''; var t = typeof v === 'number' ? new Date(v) : new Date(/^\d{4}-\d\d-\d\d/.test(String(v)) ? String(v).slice(0, 10) + 'T12:00:00' : v); if (isNaN(t)) return /^\d\d\.\d\d\.\d{4}$/.test(String(v)) ? String(v) : ''; return t.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
function fillExtra(p, eventDate) {
  var today = iso(new Date()), nxt = events.filter(function (e) { return eventBelongs(e, p) && e.date >= today; }).sort(function (a, b) { return (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')); })[0];
  var ev = eventDate ? events.filter(function (e) { return eventBelongs(e, p) && e.date === eventDate; })[0] : nxt, ai = anamInfo(p), ort = String(PRAXIS.ort || '').replace(/^\d{4,5}\s*/, '');
  var geb = String(p.dob || '').match(/^(\d\d)\.(\d\d)\.(\d{4})$/), alter = '';
  if (geb) { var n = new Date(), a = n.getFullYear() - +geb[3]; if (n.getMonth() + 1 < +geb[2] || (n.getMonth() + 1 === +geb[2] && n.getDate() < +geb[1])) a--; alter = String(a); }
  var adr = String(p.adresse || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
  return { heute: dDe(new Date()), termin: nxt ? dDe(nxt.date) : '', anamnese: ai.ts ? dDe(ai.ts) : '', honorar: dDe(p.honorarVom), ort: ort, tel: p.phone || '', email: p.email || '', allergien: String(p.allergien || '').replace(/\s*\n\s*/g, ', '), patnr: p.nr ? String(p.nr) : '', behandlung: ev ? (ev.leistung || ev.behandlung || '') : '', plzort: adr.length > 1 ? adr[adr.length - 1] : '', alter: alter };
}
function fieldVal(f, d) {
  var x = d.fillExtra || {}; for (var xk in x) if (d[xk] == null) d[xk] = x[xk];
  switch (f.k) {
    case 'name': return d.name; case 'vorname': return d.vorname; case 'nachname': return d.nachname; case 'anrede': return d.anrede; case 'dob': return d.dob; case 'datum': return d.datum;
    case 'adresse': return d.adresse; case 'arzt': return settings.inhaber || '';
    case 'heute': return d.heute; case 'termin': return d.termin; case 'anamnese': return d.anamnese; case 'honorar': return d.honorar; case 'ort': return d.ort; case 'ortdatum': return [d.ort, d.heute].filter(Boolean).join(', ');
    case 'tel': return d.tel; case 'email': return d.email; case 'allergien': return d.allergien; case 'patnr': return d.patnr; case 'behandlung': return d.behandlung; case 'plzort': return d.plzort; case 'alter': return d.alter; case 'namedob': return [d.name, d.dob ? 'geb. ' + d.dob : ''].filter(Boolean).join(', ');
    case 'fest': return f.txt || ''; default: return '';
  }
}
function fillStampPdf(srcBlob, d, fields) {
  return loadPdfLib().then(function (L) {
    return srcBlob.arrayBuffer().then(function (buf) {
      return L.PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false }).then(function (doc) {
        return doc.embedFont(L.StandardFonts.Helvetica).then(function (font) {
          var pages = doc.getPages();
          if (fields && fields.length) {
            /* Eingerichtete Felder der Vorlage: Position = linke obere Ecke als Anteil der Seite, Größe in Punkt; freie Felder bleiben leer */
            fields.forEach(function (f) {
              var pg = pages[f.p]; if (!pg) return;
              if (f.k === 'kasten') { if (f.r) { var ks = f.s || 12, szk = pg.getSize(); pg.drawRectangle({ x: szk.width * f.x, y: szk.height * (1 - f.y) - ks, width: ks, height: ks, borderColor: L.rgb(0.1, 0.1, 0.1), borderWidth: 0.9 }); } return; }
              var v = fieldVal(f, d); if (!v) return; var sz = pg.getSize(), fs = f.s || 11;
              pg.drawText(pdfText(v), { x: sz.width * f.x, y: sz.height * (1 - f.y) - fs * (window.FELD_GRUNDLINIE || 0.95), size: fs, font: font, color: L.rgb(0.1, 0.1, 0.1) });
            });
            return doc.save();
          }
          function put(pg, key, fx, fy, fz) {
            var sz = pg.getSize(), txt = key === 'name' ? d.name : key === 'dob' ? d.dob : key === 'datum' ? d.datum : [d.name, d.dob ? 'geb. ' + d.dob : ''].filter(Boolean).join(', ');
            if (!txt) return;
            var fs = fz || Math.max(7, Math.min(11, sz.width * 0.0185));
            pg.drawText(pdfText(txt), { x: sz.width * fx, y: sz.height * (1 - fy), size: fs, font: font, color: L.rgb(0.1, 0.1, 0.1) });
          }
          pages.forEach(function (pg, i) {
            if (i === 0) FILL_POS.first.forEach(function (f) { put(pg, f[0], f[1], f[2]); });
            if (i === pages.length - 1 && pages.length > 1) FILL_POS.last.forEach(function (f) { put(pg, f[0], f[1], f[2], f[3]); });
            FILL_POS.foot.forEach(function (f) { put(pg, f[0], f[1], f[2]); });
          });
          return doc.save();
        });
      });
    }).then(function (bytes) { return new Blob([bytes], { type: 'application/pdf' }); });
  });
}
function sgSetup() {
  var cv = document.getElementById('sg-cv'); sgCtx = cv.getContext('2d');
  if (cv._ready) return; cv._ready = true;
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height, p: e.pressure > 0 ? e.pressure : 0.5 }; }
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); cv.setPointerCapture(e.pointerId); sgDraw = pos(e); sgInk = true; var q = sgDraw; sgBox = sgBox || { x0: q.x, y0: q.y, x1: q.x, y1: q.y }; sgDot(q, q); });
  cv.addEventListener('pointermove', function (e) { if (!sgDraw) return; e.preventDefault(); var q = pos(e); sgDot(sgDraw, q); sgDraw = q; });
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { sgDraw = null; }); });
}
function sgDot(a, b) {
  var nw = Date.now(); sgMeta.n++; if (!sgMeta.t0) sgMeta.t0 = nw; sgMeta.t1 = nw;
  sgCtx.strokeStyle = '#111'; sgCtx.lineCap = 'round'; sgCtx.lineJoin = 'round'; sgCtx.lineWidth = 3 + b.p * 5;
  sgCtx.beginPath(); sgCtx.moveTo(a.x, a.y); sgCtx.lineTo(b.x + 0.01, b.y + 0.01); sgCtx.stroke();
  sgBox.x0 = Math.min(sgBox.x0, b.x); sgBox.y0 = Math.min(sgBox.y0, b.y); sgBox.x1 = Math.max(sgBox.x1, b.x); sgBox.y1 = Math.max(sgBox.y1, b.y);
}
function sgClear() { var cv = document.getElementById('sg-cv'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); sgInk = false; sgBox = null; sgDraw = null; sgMeta = { n: 0, t0: 0, t1: 0 }; }
function sgPng() {
  var cv = document.getElementById('sg-cv'), pad = 12, x0 = Math.max(0, sgBox.x0 - pad), y0 = Math.max(0, sgBox.y0 - pad), x1 = Math.min(cv.width, sgBox.x1 + pad), y1 = Math.min(cv.height, sgBox.y1 + pad);
  var t = document.createElement('canvas'); t.width = Math.max(1, Math.round(x1 - x0)); t.height = Math.max(1, Math.round(y1 - y0));
  t.getContext('2d').drawImage(cv, x0, y0, x1 - x0, y1 - y0, 0, 0, t.width, t.height);
  return new Promise(function (res) { t.toBlob(res, 'image/png'); });
}
/* Feste Unterschriftsfelder gibt es nur, wenn die Vorlage eines eingerichtet hat. Sonst (auch bei "frei im Dokument") unterschreibt man im Fenster und tippt in das Dokument, wo die Unterschrift stehen soll. */
function sigFixed(rec, arzt) { var t = tplFor(rec); return !!(t && t.sig && t.sig.on && !t.sig.free && (!arzt || (t.sig2 && t.sig2.on && !t.sig2.free))); }
function openSign(p, rec, arzt) {
  if (!sigFixed(rec, arzt) && typeof pdfEdit === 'function' && (rec.tid || /\.pdf$/i.test(rec.name || ''))) { pdfEdit(p, rec, { sign: arzt ? 'arzt' : 'patient' }); return; }
  sgTarget = { p: p, rec: rec, arzt: !!arzt }; sgSetup(); sgClear();
  document.getElementById('sg-info').textContent = (arzt ? (settings.inhaber || 'Der Arzt') : nameKey(p)) + ' unterschreibt: ' + rec.name;
  openModal('modal-sign');
}
/* Nachweis zu jeder Unterschrift: Zeitpunkt, Name, Prüfsumme der unterschriebenen Datei und der Fassung davor, Schreibdauer und Zahl der Punkte.
   Das ist eine einfache elektronische Signatur mit Nachweisprotokoll, keine qualifizierte Signatur (siehe Hinweis in der Hilfe/HANDOVER). */
function sigMeta() { return { dauer: sgMeta.t1 && sgMeta.t0 ? sgMeta.t1 - sgMeta.t0 : 0, punkte: sgMeta.n }; }
async function sigRecord(rec, who, name, hashVor, finalBlob, ts, meta) {
  var hash = await sha256Hex(finalBlob);
  var o = { ts: ts, name: name, hash: hash, hashVor: hashVor || '', dauer: (meta && meta.dauer) || 0, punkte: (meta && meta.punkte) || 0 };
  if (who === 'arzt') rec.sig2 = o; else rec.sig = o;
  return o;
}
async function sigCheck(rec) {
  var l = rec.sig2 && rec.sig2.hash ? rec.sig2 : rec.sig && rec.sig.hash ? rec.sig : null;
  if (!l) return { st: 'ohne', txt: 'Zu dieser Unterschrift wurde noch keine Prüfsumme gespeichert (ältere Unterschrift).' };
  var b = await fileBlob(rec); if (!b) return { st: 'fehlt', txt: 'Die Datei liegt nicht auf diesem Gerät.' };
  var now = await sha256Hex(b), ok = now === l.hash;
  return { st: ok ? 'ok' : 'geaendert', txt: ok ? 'Die Datei ist seit der letzten Unterschrift (' + fmtDT(l.ts) + ', ' + l.name + ') unverändert.' : 'Die Datei wurde nach der letzten Unterschrift (' + fmtDT(l.ts) + ', ' + l.name + ') verändert. Änderungen stehen im Änderungsprotokoll der Akte.' };
}
async function sigInfo(rec) {
  var r = await sigCheck(rec), z = [];
  [['Patient', rec.sig], ['Arzt', rec.sig2]].forEach(function (x) { var q = x[1]; if (q) z.push(x[0] + ': ' + q.name + ', ' + fmtDT(q.ts) + (q.hash ? ' · Prüfsumme ' + String(q.hash).slice(0, 12) + (q.dauer ? ' · geschrieben in ' + Math.round(q.dauer / 100) / 10 + ' s, ' + q.punkte + ' Punkte' : '') : '')); });
  await kaConfirm(z.join('\n') + '\n\n' + r.txt + '\n\nHinweis: Das ist eine einfache elektronische Unterschrift mit Nachweisprotokoll, keine qualifizierte Signatur.', { ok: 'Schließen', single: true });
}
function openSignPad(title, cb) { sgTarget = { cb: cb }; sgSetup(); sgClear(); document.getElementById('sg-info').textContent = title; openModal('modal-sign'); }
function applySign() {
  if (!sgInk || !sgBox) { alert('Bitte zuerst im Feld unterschreiben.'); return; }
  if (sgTarget && sgTarget.cb) { var cb = sgTarget.cb; var mt = sigMeta(); sgPng().then(function (b) { closeModal('modal-sign'); cb(b, mt); }); return; }
  var t = sgTarget, btn = document.getElementById('sg-ok'), now = new Date(); btn.disabled = true;
  var who = t.arzt ? (settings.inhaber || 'Arzt') : nameKey(t.p), cfg = t.arzt ? sigCfg2(t.rec) : sigCfg(t.rec);
  if (!cfg) { btn.disabled = false; alert('Für diese Vorlage ist kein Feld für die Unterschrift des Arztes eingerichtet.'); return; }
  var label = 'Unterschrieben am ' + pad(now.getDate()) + '.' + pad(now.getMonth() + 1) + '.' + now.getFullYear() + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ' Uhr von ' + who;
  Promise.all([sgPng(), fileBlob(t.rec)]).then(function (r) {
    if (!r[1]) throw new Error('file');
    t.hashVor = null; return sha256Hex(r[1]).then(function (hv) { t.hashVor = hv; return stampPdf(r[1], cfg, r[0], label); });
  }).then(function (out) {
    t.finalBlob = out;
    if (urlCache[t.rec.id]) { URL.revokeObjectURL(urlCache[t.rec.id]); delete urlCache[t.rec.id]; }
    return fPut(t.rec.id, t.rec.name, out);
  }).then(function (ok) {
    btn.disabled = false;
    if (!ok) { alert('Die unterschriebene Datei konnte nicht gespeichert werden.'); return; }
    var before = auditFileState(t.rec);
    var mt0 = sigMeta();
    sigRecord(t.rec, t.arzt ? 'arzt' : 'patient', t.arzt ? who : nameKey(t.p), t.hashVor, t.finalBlob, now.getTime(), mt0).then(function () { persist(); try { renderUnterlagen(); } catch (x) {} });
    auditFileChange(t.p, t.rec, before, 'Dokumente');
    closeModal('modal-sign'); refreshFiles();
  }).catch(function () { btn.disabled = false; alert('Die Unterschrift konnte nicht in die PDF eingefügt werden. Die Datei bleibt unverändert. (Ist die Datei pdf-lib.min.js hochgeladen und bist Du online?)'); });
}
/* Einstellungen der Vorlage */
function updateSigPrev() {
  var on = document.getElementById('tp-sig').checked; document.getElementById('tp-sigcfg').style.display = on ? 'block' : 'none';
  var fr = on && document.getElementById('tp-sigfree').checked; document.getElementById('tp-sigpos').style.display = fr ? 'none' : 'block';
  var w = +document.getElementById('tp-w').value, x = +document.getElementById('tp-x').value, y = +document.getElementById('tp-y').value;
  document.getElementById('tp-wv').textContent = w + ' %'; document.getElementById('tp-xv').textContent = x + ' %'; document.getElementById('tp-yv').textContent = y + ' %';
  var b = document.getElementById('tp-box'); b.style.left = x + '%'; b.style.top = y + '%'; b.style.width = w + '%'; b.style.height = (w / 3.5 / 1.414) + '%';
  var on2 = on && !fr && document.getElementById('tp-sig2').checked; document.getElementById('tp-sig2cfg').style.display = on2 ? 'block' : 'none';
  var x2 = +document.getElementById('tp-x2').value, y2 = +document.getElementById('tp-y2').value; document.getElementById('tp-x2v').textContent = x2 + ' %'; document.getElementById('tp-y2v').textContent = y2 + ' %';
  var b2 = document.getElementById('tp-box2'); b2.style.display = on2 ? 'block' : 'none'; b2.style.left = x2 + '%'; b2.style.top = y2 + '%'; b2.style.width = w + '%'; b2.style.height = (w / 3.5 / 1.414) + '%';
}
function sig2FromForm() { if (document.getElementById('tp-sigfree').checked) return { on: true, free: true }; return { on: true, x: +document.getElementById('tp-x2').value / 100, y: +document.getElementById('tp-y2').value / 100 }; }
function sigFromForm() { return { on: true, free: document.getElementById('tp-sigfree').checked || undefined, page: Math.max(0, parseInt(document.getElementById('tp-pg').value, 10) || 0), x: +document.getElementById('tp-x').value / 100, y: +document.getElementById('tp-y').value / 100, w: +document.getElementById('tp-w').value / 100 }; }
function testSig() {
  var c = document.createElement('canvas'); c.width = 700; c.height = 200; var g = c.getContext('2d');
  g.strokeStyle = '#111'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(30, 140); g.bezierCurveTo(120, 20, 180, 20, 230, 120); g.bezierCurveTo(260, 180, 320, 60, 400, 100); g.bezierCurveTo(470, 140, 520, 60, 640, 90); g.stroke();
  var win = window.open('', '_blank');
  new Promise(function (r) { c.toBlob(r, 'image/png'); }).then(function (png) { return fileBlob(tpCur).then(function (src) { return stampPdf(src, sigFromForm(), png, 'Unterschrieben am TT.MM.JJJJ HH:MM Uhr von Max Mustermann (Probe)'); }); })
    .then(function (out) { var u = URL.createObjectURL(out); if (win) win.location.href = u; else window.open(u, '_blank'); })
    .catch(function () { if (win) win.close(); alert('Der Testlauf hat nicht geklappt. Ist die Datei pdf-lib.min.js hochgeladen und bist Du online?'); });
}
var tpCur = null;
function tpFieldsInfo() { var e = document.getElementById('tp-finfo'); if (!e || !tpCur) return; var n = (tpCur.fields || []).length; e.textContent = n ? n + (n === 1 ? ' Feld eingerichtet' : ' Felder eingerichtet') : (tpCur.fill ? 'Feste Positionen des Praxisbogens' : 'Name, Datum, fester Text oder freie Felder an beliebiger Stelle'); }
function openTpl(id) {
  tpCur = templates.filter(function (t) { return t.id === id; })[0]; if (!tpCur) return;
  document.getElementById('tp-name').value = tpCur.name;
  var sel = document.getElementById('tp-kat'); fillKatSelect(sel, false); sel.value = katOf(tpCur);
  document.getElementById('tp-neu').checked = !!tpCur.neu; document.getElementById('tp-fill').checked = !!tpCur.fill;
  var sg = tpCur.sig && tpCur.sig.on ? tpCur.sig : DEF_SIG;
  document.getElementById('tp-sig').checked = !!(tpCur.sig && tpCur.sig.on); document.getElementById('tp-sigfree').checked = !!(tpCur.sig && tpCur.sig.free);
  var s2 = tpCur.sig2 && tpCur.sig2.on && !tpCur.sig2.free ? tpCur.sig2 : { x: 0.52, y: sg.y }; document.getElementById('tp-sig2').checked = !!(tpCur.sig2 && tpCur.sig2.on); document.getElementById('tp-x2').value = Math.round(s2.x * 100); document.getElementById('tp-y2').value = Math.round(s2.y * 100);
  document.getElementById('tp-pg').value = sg.page; document.getElementById('tp-x').value = Math.round(sg.x * 100); document.getElementById('tp-y').value = Math.round(sg.y * 100); document.getElementById('tp-w').value = Math.round(sg.w * 100);
  updateSigPrev(); tpFieldsInfo();
  var ls = (settings.katalog || []).filter(function (k) { return (k.vorlagen || []).indexOf(id) >= 0; }).map(function (k) { return k.name; });
  document.getElementById('tp-leist').textContent = ls.length ? 'Verknüpft mit: ' + ls.join(', ') : 'Noch mit keiner Leistung verknüpft (im Reiter Leistungen bei der jeweiligen Leistung auswählen).';
  openModal('modal-tpl');
}
function saveTpl() {
  var name = document.getElementById('tp-name').value.trim(); if (!name) { alert('Bitte eine Bezeichnung eingeben.'); return; }
  tpCur.name = name; tpCur.kat = document.getElementById('tp-kat').value; tpCur.neu = document.getElementById('tp-neu').checked; if (document.getElementById('tp-fill').checked) tpCur.fill = 1; else delete tpCur.fill;
  if (document.getElementById('tp-sig').checked) tpCur.sig = sigFromForm(); else delete tpCur.sig;
  if (tpCur.sig && document.getElementById('tp-sig2').checked) tpCur.sig2 = sig2FromForm(); else delete tpCur.sig2;
  persist(); renderTemplates(); closeModal('modal-tpl');
}
async function deleteTpl() {
  if (!await kaConfirm('Vorlage "' + tpCur.name + '" löschen? Bereits in Akten abgelegte Dateien bleiben erhalten.')) return;
  var id = tpCur.id; fDel(id); templates = templates.filter(function (t) { return t.id !== id; });
  (settings.katalog || []).forEach(function (k) { if (k.vorlagen) k.vorlagen = k.vorlagen.filter(function (x) { return x !== id; }); });
  persist(); renderTemplates(); closeModal('modal-tpl');
}
function viewTpl() { fileURL(tpCur).then(function (u) { if (u) window.open(u, '_blank'); }); }
function addTemplates(inp) {
  var files = [].slice.call(inp.files || []); inp.value = ''; if (!files.length) return;
  var skipped = 0, base = Date.now();
  Promise.all(files.map(function (f, i) {
    if (f.size > 31457280) { skipped++; return Promise.resolve(null); }
    var id = newId(), nm = f.name.replace(/\.[^.]+$/, '');
    return fPut(id, f.name, f).then(function (ok) { if (!ok) { skipped++; return null; } return { id: id, ts: base + i, name: nm, kat: katGuess(nm), neu: false }; });
  })).then(function (res) {
    templates = templates.concat(res.filter(Boolean)); persist(); renderTemplates();
    if (skipped) alert(skipped + ' Datei(en) konnten nicht gespeichert werden.');
  });
}
