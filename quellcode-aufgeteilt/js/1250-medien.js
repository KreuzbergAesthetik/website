/* ===== Medien: Gruppen, Galerie, Zuordnung ===== */
var zuNext = null, gal = null, zuCtx = null, medFilter = 'dok', medKat = [], medLimit = 30;
function validZu(p) {
  var v = {}, n = nameKey(p);
  events.forEach(function (e) { if (eventBelongs(e, p)) v['e' + e.id] = 1; });
  (p.doku || []).forEach(function (d) { v['d' + d.ts] = 1; });
  return v;
}
function zuLabel(p, key) {
  if (key.charAt(0) === 'e') { var e = events.filter(function (x) { return 'e' + x.id === key; })[0]; return e ? 'Termin ' + fmtTermin(e) + (e.behandlung ? ' · ' + e.behandlung : '') : ''; }
  var d = (p.doku || []).filter(function (x) { return 'd' + x.ts === key; })[0];
  return d ? 'Dokumentation ' + fmtDT(d.ts) : '';
}
/* Dateien eines Patienten bündeln: gleiche Zuordnung oder gleicher Tag */
function fileGroups(p, kind) {
  var arr = (kind === 'bild' ? p.bilder : p.dokumente) || [], valid = validZu(p), byZu = {}, out = [], last = null;
  arr.filter(recordVisible).sort(function (a, b) { return tsOf(a) - tsOf(b); }).forEach(function (a) {
    if (a.zu && valid[a.zu]) {
      var g = byZu[a.zu];
      if (!g) { g = byZu[a.zu] = { kind: kind, p: p, zu: a.zu, list: [], k: 0 }; out.push(g); }
      g.list.push(a); g.k = Math.max(g.k, tsOf(a)); return;
    }
    if (last && iso(new Date(tsOf(a))) === iso(new Date(tsOf(last.list[last.list.length - 1])))) { last.list.push(a); last.k = tsOf(a); }
    else { last = { kind: kind, p: p, zu: '', list: [a], k: tsOf(a) }; out.push(last); }
  });
  return out;
}
function autoZu() {
  var p = curP, n = nameKey(p), days = {}, valid = validZu(p), c = 0;
  events.forEach(function (e) { if (eventBelongs(e, p)) (days[e.date] = days[e.date] || []).push(e); });
  (p.bilder || []).concat(p.dokumente || []).forEach(function (x) {
    if (x.zu && valid[x.zu]) return;
    var l = days[iso(new Date(tsOf(x)))];
    if (l && l.length === 1) { x.zu = 'e' + l[0].id; c++; }
  });
  persist(); renderVerlauf();
  alert(c ? c + ' Datei(en) wurden dem Termin am selben Tag zugeordnet.' : 'Es wurde keine freie Datei mit genau einem Termin am selben Tag gefunden.');
}
function refreshFiles() {
  persist();
  if (curP && document.getElementById('modal-akte').classList.contains('active')) renderVerlauf();
}
function mediaGrid(p, list) {
  var g = mk('div', 'media');
  list.forEach(function (b, i) {
    var w = mk('div', 'mi'), im = document.createElement('img'); im.alt = b.name || ''; im.loading = 'lazy'; im.draggable = true;
    fileURL(b).then(function (u) { if (u) im.src = u; });
    im.onclick = function () { showGallery(p, list, i); };
    im.addEventListener('dragstart', function (ev) { try { ev.dataTransfer.setData('text/x-ka-bild', String(b.id)); ev.dataTransfer.effectAllowed = 'copy'; } catch (x) {} });
    w.appendChild(im);
    if ((p.bilder || []).indexOf(b) >= 0 && window.cmpAdd) { var cb = mk('button', 'mi-cmp', '⇄'); cb.type = 'button'; cb.title = 'Zum Bildvergleich hinzufügen'; cb.setAttribute('aria-label', cb.title); cb.onclick = function (ev) { ev.stopPropagation(); cmpAdd(p, b); }; w.appendChild(cb); }
    g.appendChild(w);
  });
  return g;
}
var ICON_SIGN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15c2-6 4-10 5.5-10 1.6 0 .5 6-.5 9-1 3 1 2.5 3-1.5s2.5-3 2 0 1 2 2.5-.5 1.5 1.5 4 .5"/><path d="M3 20h18"/></svg>';
function docList(p, list) { var ul = mk('div'); list.forEach(function (dd) { ul.appendChild(medDocRow(p, dd)); }); return ul; }
/* Dateien, die zu einem Termin oder einer Dokumentation gehören, direkt dort anzeigen */
function attachBlock(p, key) {
  var imgs = (p.bilder || []).filter(function (x) { return x.zu === key && !x.hiddenFromView; }).sort(function (a, b) { return tsOf(a) - tsOf(b); });
  var docs = (p.dokumente || []).filter(function (x) { return x.zu === key && !x.hiddenFromView; }).sort(function (a, b) { return tsOf(a) - tsOf(b); });
  var box = mk('div'); box.style.marginTop = '8px';
  if (imgs.length || docs.length) {
    var at = mk('div', 'tl-att'), alle = imgs.concat(docs), tx = mk('span'); tx.innerHTML = tvSvg('clip') + alle.length + (alle.length === 1 ? ' Anhang' : ' Anhänge'); at.appendChild(tx);
    /* Menü für alle Anhänge dieses Eintrags */
    var ab = mk('button', 'md-dots', '⋯'); ab.type = 'button'; ab.title = 'Weitere Aktionen zu den Anhängen (hinzufügen, zuordnen, Datum ändern)'; ab.setAttribute('aria-label', ab.title);
    ab.onclick = function (ev) { tlMenu(ev, attItems(key).concat([['Alle einem anderen Eintrag zuordnen …', function () { openZu(p, alle); }], ['Datum aller Anhänge ändern', function () { editGroupDate(alle); }]])); };
    at.appendChild(ab); box.appendChild(at);
  }
  if (imgs.length) box.appendChild(mediaGrid(p, imgs));
  if (docs.length) box.appendChild(docList(p, docs));
  return box;
}
function editGroupDate(list) {
  var p = curP;
  var first = list.reduce(function (m, x) { return Math.min(m, tsOf(x)); }, Infinity);
  askDateTime(first, function (t) {
    var delta = t - first;
    list.forEach(function (x) { var before = auditFileState(x); x.ts = tsOf(x) + delta; auditFileChange(p, x, before); });
    refreshFiles(); try { renderMedien(); } catch (e) {}
  });
}
/* Galerie */
function showGallery(p, list, i) { gal = { p: p, list: list.slice(), i: i }; galShow(); openModal('modal-img'); }
function galShow() {
  var r = gal.list[gal.i], im = document.getElementById('img-big');
  im.removeAttribute('src'); document.getElementById('img-cnt').textContent = (gal.i + 1) + ' / ' + gal.list.length + (r.name ? '  ·  ' + r.name : '');
  var hideButton = document.querySelector('#modal-img button[onclick="galDelete()"]');
  if (hideButton) {
    if (!hideButton.dataset.hideIcon) hideButton.dataset.hideIcon = hideButton.innerHTML;
    hideButton.title = r.hiddenFromView ? 'Wieder einblenden' : 'Ausblenden'; hideButton.setAttribute('aria-label', hideButton.title);
    hideButton.classList.toggle('btn-ico', !r.hiddenFromView);
    if (r.hiddenFromView) hideButton.textContent = 'Wieder einblenden'; else hideButton.innerHTML = hideButton.dataset.hideIcon;
  }
  if (r.hiddenFromView) document.getElementById('img-cnt').textContent += ' · Ausgeblendet';
  var cb = document.getElementById('img-cmp-btn'); if (cb) { cb.classList.toggle('on', !!gal.cmpA); if (gal.cmpA) document.getElementById('img-cnt').textContent += gal.cmpA === r ? ' · erstes Bild für den Vergleich' : ' · jetzt „Vergleichen“ tippen'; }
  fileURL(r).then(function (u) { if (u && gal && gal.list[gal.i] === r) im.src = u; });
}
/* Zwei Bilder vergleichen: erstes Bild merken, mit ‹ › zweites wählen, nochmal tippen; dann Überblenden mit Regler oder nebeneinander */
function galCompare() {
  if (!gal) return;
  var r = gal.list[gal.i];
  if (!gal.cmpA) { gal.cmpA = r; galShow(); return; }
  if (gal.cmpA === r) { gal.cmpA = null; galShow(); return; }
  var a = gal.cmpA; gal.cmpA = null; galShow(); openCompare(a, r);
}
function openCompare(a, b) { cmpPair((gal && gal.p) || curP, a, b); }
function galStep(n) { if (!gal) return; gal.i = (gal.i + n + gal.list.length) % gal.list.length; galShow(); }
async function galDelete() {
  if (!gal) return;
  var r = gal.list[gal.i], p = gal.p;
  if (KA_AUFRAEUMEN) { if (!await cuAsk('Foto „' + (r.name || '') + '“')) return; cuPurgeFile(p, r); } else fileHide(p, r);
  gal.list = gal.list.filter(recordVisible);
  if (!gal.list.length) { closeModal('modal-img'); gal = null; }
  else { gal.i = Math.min(gal.i, gal.list.length - 1); galShow(); }
}
document.addEventListener('keydown', function (ev) {
  if (!gal || !document.getElementById('modal-img').classList.contains('active')) return;
  if (ev.key === 'ArrowLeft') galStep(-1); else if (ev.key === 'ArrowRight') galStep(1);
});
/* Zuordnen */
function openZu(p, list) {
  zuCtx = { p: p, list: list };
  var sel = document.getElementById('zu-sel'); sel.innerHTML = '';
  var o0 = mk('option', '', 'Keine Zuordnung (frei in der Zeitleiste)'); o0.value = ''; sel.appendChild(o0);
  var n = nameKey(p), day = iso(new Date(tsOf(list[0])));
  events.filter(function (e) { return eventBelongs(e, p); }).sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); })
    .forEach(function (e) { var o = mk('option', '', 'Termin ' + fmtTermin(e) + (e.behandlung ? ' · ' + e.behandlung : '')); o.value = 'e' + e.id; sel.appendChild(o); });
  (p.doku || []).slice().sort(function (a, b) { return b.ts - a.ts; }).forEach(function (d) {
    var o = mk('option', '', 'Dokumentation ' + fmtDT(d.ts) + ' · ' + String(d.text || '').split('\n')[0].slice(0, 40)); o.value = 'd' + d.ts; sel.appendChild(o);
  });
  var cur = list[0].zu || '';
  if (!cur) { var same = events.filter(function (e) { return eventBelongs(e, p) && e.date === day; })[0]; if (same) cur = 'e' + same.id; }
  sel.value = cur;
  document.getElementById('zu-info').textContent = list.length + (list.length === 1 ? ' Datei' : ' Dateien') + ' vom ' + fmtDT(tsOf(list[0])) + (cur && !list[0].zu ? '. Vorschlag: Termin am selben Tag.' : '.');
  openModal('modal-zu');
}
function saveZu() {
  var v = document.getElementById('zu-sel').value;
  zuCtx.list.forEach(function (x) { var before = auditFileState(x); if (v) x.zu = v; else delete x.zu; auditFileChange(zuCtx.p, x, before); });
  closeModal('modal-zu'); refreshFiles();
}
/* Medien und Dokumente des Patienten an einem Ort */
function setMedFilter(f, k) { medFilter = f; medKat = Array.isArray(k) ? k : (k ? [k] : []); medLimit = 30; renderMedien(); }
/* Anlagen als Zeitleiste nach Monat: Bilder pro Tag als Streifen, Dokumente als Zeilen, Aktionen im Menü */
function medDots(items) {
  var b = mk('button', 'md-dots', '⋯'); b.type = 'button'; b.title = 'Weitere Aktionen'; b.setAttribute('aria-label', 'Weitere Aktionen');
  b._items = items; b.onclick = function (ev) { tlMenu(ev, items); }; return b;
}
/* Vorschaubild: erste Seite bei PDFs, das Bild selbst bei Fotos. Die PDFs werden nacheinander im Hintergrund gezeichnet. */
var THQ = Promise.resolve(), THC = {};
function setTh(ic, u) { ic.textContent = ''; ic.classList.add('th'); ic.style.backgroundImage = 'url(' + u + ')'; }
async function pdfThumb(dd, w) {
  var bl = await fileBlob(dd); if (!bl) return null;
  var lib = await loadPdfJs(), doc = await lib.getDocument({ data: new Uint8Array(await bl.arrayBuffer()), isEvalSupported: false }).promise;
  try {
    var pg = await doc.getPage(1), v0 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: (w || 110) / v0.width }), c = document.createElement('canvas');
    c.width = Math.round(v.width); c.height = Math.round(v.height); var cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height);
    await pg.render({ canvasContext: cx, viewport: v }).promise; return c.toDataURL('image/jpeg', w ? 0.85 : 0.7);
  } finally { doc.destroy(); }
}
function docThumb(dd, ic) {
  var key = dd.id + '|' + (dd.sig ? dd.sig.ts : '') + '|' + (dd.sig2 ? dd.sig2.ts : '') + '|' + (dd.ets || '');
  if (THC[key]) { setTh(ic, THC[key]); return; }
  if (/\.(png|jpe?g|webp|gif)$/i.test(dd.name || '')) fileURL(dd).then(function (u) { if (u) setTh(ic, u); });
  else if (/\.pdf$/i.test(dd.name || '')) THQ = THQ.then(function () { return pdfThumb(dd); }).then(function (u) { if (u) { THC[key] = u; setTh(ic, u); } }).catch(function () {});
}
/* Vorschau groß: Tipp auf das Vorschaubild */
function docPreview(dd) {
  var o = mk('div', 'dp-ov'), box = mk('div', 'dp-box'), img = mk('img', 'dp-img'), bar = mk('div', 'dp-bar'), t = mk('span', 'dp-t', dd.name || '');
  var open = mk('a', 'btn btn-secondary btn-sm', 'Öffnen'); open.target = '_blank'; open.rel = 'noopener'; open.style.textDecoration = 'none';
  var x = mk('button', 'btn btn-cancel btn-sm', 'Schließen'); x.type = 'button';
  var close = function () { o.remove(); }; x.onclick = close; o.onclick = function (ev) { if (ev.target === o) close(); };
  var ed = mk('button', 'btn btn-secondary btn-sm', 'Bearbeiten'); ed.type = 'button'; ed.onclick = function () { close(); if (curP) pdfEdit(curP, dd); };
  bar.appendChild(t); if (/\.pdf$/i.test(dd.name || '') || dd.tid) bar.appendChild(ed); bar.appendChild(open); bar.appendChild(x); box.appendChild(bar); box.appendChild(img); o.appendChild(box); document.body.appendChild(o);
  fileURL(dd).then(function (u) { if (u) { open.href = u; if (!/\.pdf$/i.test(dd.name || '')) img.src = u; } });
  if (/\.pdf$/i.test(dd.name || '')) { img.alt = 'Wird geladen …'; pdfThumb(dd, 900).then(function (u) { if (u) img.src = u; }).catch(function () { img.alt = 'Keine Vorschau möglich.'; }); }
}
var medNoRestore = false;
function medDocRow(p, dd, tab) {
  var r = mk('div', 'md-doc' + (dd.sig && !needSig2(dd) || (!dd.sig && dd.vorOrt) ? ' md-ok' : dd.sig || docTodo(dd) ? ' md-wait' : '')), ext = (/\.([A-Za-z0-9]+)$/.exec(dd.name || '') || [])[1] || '';
  var ic0 = mk('div', 'md-ic', (ext || 'Datei').slice(0, 4).toUpperCase()); r.appendChild(ic0); docThumb(dd, ic0); ic0.onclick = function () { if (ic0.classList.contains('th')) docPreview(dd); };
  var a = mk('a', 'md-nm', dd.name); a.href = '#'; a.title = dd.name + ' · ' + fmtD(iso(new Date(tsOf(dd))));
  fileURL(dd).then(function (u) { if (u) { a.href = u; if (/\.pdf$/i.test(dd.name)) { a.target = '_blank'; a.rel = 'noopener'; } else a.download = dd.name; } });
  if (dd.hiddenFromView) { r.style.opacity = '0.65'; if (!medNoRestore) r.appendChild(fileHiddenBadge(dd)); }
  var col = mk('div', 'md-col'), l2 = mk('div', 'md-l2'); col.appendChild(a); col.appendChild(l2); r.appendChild(col);
  var dl = mk('span', 'md-date', fmtD(iso(new Date(tsOf(dd))))); l2.appendChild(dl);
  if (dd.hiddenFromView && !medNoRestore) l2.appendChild(restoreVisibilityButton(function () { fileHide(p, dd); }));
  /* Unterschrift: schwarzes Symbol = noch zu unterschreiben, grünes = vorhanden (Datum beim Darüberfahren) */
  var stx = dd.sig && !needSig2(dd) ? ['unterschrieben', 'ok'] : dd.sig ? ['Arzt-Unterschrift fehlt', 'wait'] : dd.vorOrt ? ['vor Ort bestätigt', 'ok'] : docTodo(dd) ? [docTodo(dd), 'wait'] : null;
  if (dd.sig) { var sg = mk('span', 'md-sig on'); sg.title = 'Unterschrieben am ' + fmtD(iso(new Date(dd.sig.ts))) + (dd.sig2 ? ', Arzt am ' + fmtD(iso(new Date(dd.sig2.ts))) : ''); sg.setAttribute('aria-label', sg.title); sg.innerHTML = ICON_SIGN; l2.appendChild(sg); if (needSig2(dd)) { var sb2 = mk('button', 'md-sig'); sb2.type = 'button'; sb2.title = 'Als Arzt unterschreiben'; sb2.setAttribute('aria-label', sb2.title); sb2.innerHTML = ICON_SIGN; sb2.onclick = function () { openSign(p, dd, true); }; l2.appendChild(sb2); } }
  if ((/\.pdf$/i.test(dd.name || '') || dd.tid) && !isVideoDoc(dd)) { var eb = mk('button', 'md-edit'); eb.type = 'button'; eb.title = 'Bearbeiten (Stift, Text, Markieren, Unterschrift)'; eb.setAttribute('aria-label', eb.title); eb.innerHTML = tvSvg('pen'); eb.onclick = function (ev) { ev.stopPropagation(); pdfEdit(p, dd); }; l2.appendChild(eb); }
  if (stx) l2.appendChild(mk('span', 'md-stx ' + stx[1], stx[0]));
  var dots = medDots((dd.kat === 'Rezept' ? [['Rezept bearbeiten', function () {
      curP = p; var lg = (p.log || []).filter(function (x) { return x.type === 'rezept' && (x.docId === dd.id || Math.abs((x.ts || 0) - (dd.ts || 0)) < 15000); })[0];
      if (!lg) { lg = { ts: dd.ts || Date.now(), type: 'rezept', text: '', docId: dd.id, _tmp: true }; }
      openRx(null, lg);
    }]] : []).concat([
    isVideoDoc(dd) ? ['In Videos verschieben (nur auf diesem Gerät)', function () { moveToVideos(p, dd); }] : ['Bearbeiten (Stift, Text, Markieren)', function () { pdfEdit(p, dd); }]].concat(dd.sig ? [['Unterschrift prüfen', function () { sigInfo(dd); }]] : []).concat([
    ['Senden (E-Mail, Teilen)', function () { sendDokument(p, dd); }],
    ['Zuordnen', function () { openZu(p, [dd]); }],
    ['Umbenennen', async function () {
      var v = await kaPrompt('Neuer Name der Datei:', dd.name || ''); if (v === null) return; v = v.trim(); if (!v) return;
      var ex = (/\.([A-Za-z0-9]+)$/.exec(dd.name || '') || [])[0] || ''; if (ex && !/\.[A-Za-z0-9]{1,6}$/.test(v)) v += ex;
      var before = auditFileState(dd); dd.name = v; auditFileChange(p, dd, before); persist(); refreshFiles(); renderMedien();
    }],
    ['Kategorie ändern …', function () { setTimeout(function () { tlMenu({ stopPropagation: function () {}, currentTarget: dots }, KATS.map(function (k) { return [k, function () { var before = auditFileState(dd); dd.kat = k; auditFileChange(p, dd, before); refreshFiles(); renderMedien(); }]; })); }, 0); }],
    ['Datum ändern', function () { editGroupDate([dd]); renderMedien(); }],
    ['Logbuch (PDF)', function () { logbuchOpen(p, dd); }],
    [dd.hiddenFromView ? 'Wieder einblenden' : 'Ausblenden', function () { fileHide(p, dd); }]
  ])));
  if (KA_AUFRAEUMEN && dots._items) dots._items.push(['Endgültig löschen …', async function () { if (await cuAsk('Datei „' + (dd.name || '') + '“')) { cuPurgeFile(p, dd); cuAfter(); } }]);
  l2.appendChild(dots);
  if (tab) return medDocTab(p, dd, r, ic0, col, l2, dots);
  return r;
}
/* Reiter Dateien: Tabellenzeile wie die Zeitleiste (Datum, farbiger Strich, Name mit Aktionen, Vorschau rechts); das ganze Menü öffnet beim Überfahren oder Antippen der Zeile */
function medDocTab(p, dd, r, ic0, col, l2, dots) {
  var d = new Date(tsOf(dd)), st = /md-ok/.test(r.className) ? ' md-ok' : /md-wait/.test(r.className) ? ' md-wait' : '';
  var tr = mk('div', 'md-tr' + st), dc = mk('div', 'md-tr-d');
  dc.appendChild(mk('span', 'md-tr-t', pad(d.getHours()) + ':' + pad(d.getMinutes()))); dc.insertAdjacentHTML('beforeend', tvSvg('form').replace('<svg ', '<svg class="md-tr-i" aria-hidden="true" '));
  var zt = dd.zu && validZu(p)[dd.zu] ? zuLabel(p, dd.zu) : ''; if (zt) col.insertBefore(mk('div', 'md-tr-zu', zt), col.firstChild);
  var mb = mk('button', 'md-edit'); mb.type = 'button'; mb.title = 'Senden (E-Mail, Teilen)'; mb.setAttribute('aria-label', mb.title); mb.innerHTML = tvSvg('mail');
  mb.onclick = function (ev) { ev.stopPropagation(); sendDokument(p, dd); };
  l2.insertBefore(mb, dots);
  var main = mk('div', 'md-tr-m'); main.appendChild(col);
  tr.appendChild(dc); tr.appendChild(main); ic0.classList.add('md-tr-th'); tr.appendChild(ic0);
  var m = function () { return document.getElementById('tl-menu'); }, tm = null;
  function open() { var mm = m(); if (mm && mm.style.display === 'block' && mm._src === tr) return; tlMenu({ stopPropagation: function () {}, currentTarget: tr }, dots._items); }
  function shut() { var mm = m(); if (mm && mm._src === tr) mm.style.display = 'none'; }
  tr.onclick = function (ev) { if (ev.target.closest && ev.target.closest('a,button,.md-ic.th')) return; ev.stopPropagation(); var mm = m(); if (mm && mm.style.display === 'block' && mm._src === tr) shut(); else open(); };
  if (window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    tr.addEventListener('mouseenter', function () { clearTimeout(tm); tm = setTimeout(open, 350); });
    tr.addEventListener('mouseleave', function (ev) { clearTimeout(tm); var mm = m(); if (mm && ev.relatedTarget && mm.contains(ev.relatedTarget)) return; tm = setTimeout(shut, 250); });
    document.addEventListener('mouseover', function hv(ev) { if (!tr.isConnected) { document.removeEventListener('mouseover', hv); return; } var mm = m(); if (mm && mm._src === tr && mm.contains(ev.target)) clearTimeout(tm); });
    document.addEventListener('mouseout', function ho(ev) { if (!tr.isConnected) { document.removeEventListener('mouseout', ho); return; } var mm = m(); if (mm && mm._src === tr && mm.contains(ev.target) && !(ev.relatedTarget && (mm.contains(ev.relatedTarget) || tr.contains(ev.relatedTarget)))) { clearTimeout(tm); tm = setTimeout(shut, 250); } });
  }
  return tr;
}
function renderMedien() {
  var box = document.getElementById('md-list'); if (!box || !curP) return;
  try { if (window.cmpRender) cmpRender(curP); } catch (x) {}
  akTabs();
  var nb = (curP.bilder || []).filter(recordVisible).length + (curP.videos || []).filter(recordVisible).length, nd = (curP.dokumente || []).filter(recordVisible).length;
  document.getElementById('md-bild').textContent = 'Bilder (' + nb + ')'; document.getElementById('md-dok').textContent = 'Dateien (' + nd + ')';
  document.getElementById('md-bild').className = medFilter === 'bild' ? 'on' : ''; document.getElementById('md-dok').className = medFilter === 'dok' ? 'on' : '';
  var ub = document.getElementById('a-unt-block'); if (ub) ub.style.display = (medFilter === 'dok' && !medKat.length) ? 'block' : 'none';
  var chips = document.getElementById('md-chips'); chips.innerHTML = '';
  var kmap = {}, kc = function (d) { return kmap[d.id] || (kmap[d.id] = katOf(d)); };
  var kats = []; (curP.dokumente || []).filter(recordVisible).forEach(function (d) { var k = kc(d); if (kats.indexOf(k) < 0) kats.push(k); });
  kats.sort(function (a, b) { return KATS.indexOf(a) - KATS.indexOf(b); });
  medKat = medKat.filter(function (k) { return kats.indexOf(k) >= 0; });
  if (medFilter === 'dok' && kats.length > 1) [''].concat(kats).forEach(function (k) {
    var an = k ? medKat.indexOf(k) >= 0 : !medKat.length, bt = mk('button', 'md-chip' + (an ? ' on' : ''), k || 'Alle'); bt.type = 'button'; bt.setAttribute('aria-pressed', an ? 'true' : 'false'); bt.onclick = function () { setMedFilter('dok', !k ? [] : an ? medKat.filter(function (x) { return x !== k; }) : medKat.concat([k])); }; chips.appendChild(bt);
  });
  var q = (document.getElementById('md-filter').value || '').trim().toLowerCase(), items = [];
  fileGroups(curP, medFilter).forEach(function (g) {
    var l = g.list.filter(function (x) { return (!q || String(x.name || '').toLowerCase().indexOf(q) >= 0) && (!(medKat.length && medFilter === 'dok') || medKat.indexOf(kc(x)) >= 0); });
    if (l.length) items.push({ k: g.k, g: { kind: g.kind, p: g.p, zu: g.zu, k: g.k, list: l } });
  });
  items.sort(function (a, b) { return b.k - a.k; });
  box.innerHTML = ''; box.classList.toggle('md-tab', medFilter === 'dok');
  var vids = medFilter === 'bild' ? (curP.videos || []).filter(function (v) { return recordVisible(v) && (!q || String(v.name || '').toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return tsOf(b) - tsOf(a); }) : [];
  if (vids.length) box.appendChild(medVideos(curP, vids));
  if (!items.length) { if (!vids.length) box.appendChild(mk('div', 'hm-empty', (q || medKat.length) ? 'Keine Datei gefunden' : medFilter === 'bild' ? 'Noch keine Fotos' : 'Noch keine Dateien')); return; }
  if (medFilter === 'dok') {
    var rows = []; items.forEach(function (it) { it.g.list.forEach(function (dd) { rows.push(dd); }); });
    rows.sort(function (x, y) { return tsOf(y) - tsOf(x); });
    var shown = rows.slice(0, medLimit), dayEl = null, dayKey = '', dayN = 0;
    shown.forEach(function (dd) {
      var dk = iso(new Date(tsOf(dd))), dt = new Date(tsOf(dd)), tr = medDocRow(curP, dd, true);
      if (dk !== dayKey) {
        dayKey = dk; dayEl = mk('div', 'md-dg' + (dayN++ % 2 ? ' md-dg2' : '')); box.appendChild(dayEl);
        var hd = mk('div', 'md-dh'), ht = mk('div', 'md-dh-t', WD[(dt.getDay() + 6) % 7].toUpperCase() + ', ' + pad(dt.getDate()) + '.' + pad(dt.getMonth() + 1) + '.' + String(dt.getFullYear()).slice(2)), hs = mk('div', 'md-dh-s');
        hd.appendChild(ht); hd.appendChild(hs); dayEl.appendChild(hd);
        hs.style.borderLeftColor = /md-ok/.test(tr.className) ? '#22c55e' : /md-wait/.test(tr.className) ? '#f59e0b' : '#94a3b8';
      }
      dayEl.appendChild(tr);
    });
    if (rows.length > medLimit) { var mb2 = mk('button', 'btn btn-secondary', 'Mehr anzeigen (' + (rows.length - medLimit) + ')'); mb2.type = 'button'; mb2.onclick = function () { medLimit += 30; renderMedien(); }; box.appendChild(mb2); }
    return;
  }
  items.slice(0, medLimit).forEach(function (it) {
    var g = it.g, d = new Date(it.k);
    var c = mk('div', 'md-item'), zl = g.zu ? mk('div', 'md-zu', zuLabel(g.p, g.zu)) : null;
    if (g.kind === 'bild') {
      var h = mk('div', 'md-gh'), t = mk('div', 'md-day', pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' · ' + g.list.length + (g.list.length === 1 ? ' Bild' : ' Bilder'));
      h.appendChild(t); h.appendChild(mk('div', 'sp'));
      h.appendChild(medDots([['Zuordnen', function () { openZu(g.p, g.list); }], ['Datum ändern', function () { editGroupDate(g.list); renderMedien(); }]]));
      c.appendChild(h); if (zl) c.appendChild(zl);
      c.appendChild(mediaGrid(g.p, g.list));
    } else {
      if (zl) c.appendChild(zl);
      g.list.forEach(function (dd) { c.appendChild(medDocRow(g.p, dd, true)); });
    }
    box.appendChild(c);
  });
  if (items.length > medLimit) { var mb = mk('button', 'btn btn-secondary', 'Mehr anzeigen (' + (items.length - medLimit) + ')'); mb.type = 'button'; mb.onclick = function () { medLimit += 30; renderMedien(); }; box.appendChild(mb); }
}
/* Finanzen pro Patient */
function renderFin() {
  var box = document.getElementById('a-fin'); if (!box || !curP) return;
  box.innerHTML = '';
  var list = invoices.filter(function (i) { return i.pid === curP.id; }).sort(function (a, b) { return b.date.localeCompare(a.date) || b.created - a.created; });
  if (!list.length) { box.appendChild(mk('div', 'hm-empty', 'Noch keine Rechnungen')); return; }
  var tot = 0, paid = 0;
  list.forEach(function (i) { tot += i.total; paid += (i.payments || []).length ? paidSum(i) : (i.paid ? i.total : 0); });
  var open = r2(tot - paid), st = mk('div'); st.style.cssText = 'display:flex; gap:8px; margin-bottom:10px; flex-wrap:wrap;';
  [['Gesamt', eur(tot)], ['Bezahlt', eur(paid)], ['Offen', eur(open)]].forEach(function (x) {
    var d = mk('div', 'hm-stat'); d.style.minWidth = '110px'; d.appendChild(mk('span', '', x[0])); d.firstChild.style.cssText = 'font-size:12px; color:#64748b;';
    var b = mk('b', '', x[1]); if (x[0] === 'Offen' && open > 0.005) b.style.color = '#b45309'; d.appendChild(b); st.appendChild(d);
  });
  box.appendChild(st);
  list.forEach(function (i) {
    var s2 = invState(i), badge = mk('span', 'badge ' + s2.cls, s2.txt);
    box.appendChild(hmRow(fmtD(i.date), i.nr, (i.items || []).map(function (x) { return x.text; }).slice(0, 2).join(', '), function () { viewInvoice(i.id); }, (function () { var w = mk('div'); w.style.textAlign = 'right'; w.appendChild(mk('b', '', eur(i.total))); w.appendChild(document.createElement('br')); w.appendChild(badge); return w; })()));
  });
}
function renderPick() {
  document.getElementById('a-dok-pick').style.display = dokPick ? 'block' : 'none';
  var tl = document.getElementById('a-tpl-list'); tl.innerHTML = '';
  if (!templates.length) {
    var em = mk('div', '', 'Noch keine Vorlagen. Lade z.B. Deine Aufklärungen einmal hoch, dann stehen sie hier für alle Patienten bereit.');
    em.style.cssText = 'color:#94a3b8; font-size:13px;'; tl.appendChild(em);
  }
  templates.forEach(function (t) {
    var row = document.createElement('div'); row.style.cssText = 'display:flex; gap:6px; margin-bottom:6px;';
    var b = mk('button', 'btn btn-secondary', t.name); b.type = 'button'; b.style.cssText = 'flex:1; text-align:left;';
    b.onclick = function () {
      var p = curP, id = newId();
      fileBlob(t).then(function (bl) { return bl ? fPut(id, t.name, bl) : false; }).then(function (ok) {
        if (!ok) { alert('Die Vorlage konnte nicht übernommen werden.'); return; }
        var rec = { id: id, ts: Date.now(), name: t.name, kat: t.kat || katOf(t), tid: t.id };
        p.dokumente = (p.dokumente || []).concat([rec]); auditFilesAdded(p, [rec], 'Dokumente');
        dokPick = false; persist(); if (curP === p) { renderPick(); renderVerlauf(); }
      });
    };
    var x = mk('button', 'x-btn', '×'); x.type = 'button'; x.title = 'Vorlage löschen';
    x.onclick = async function () {
      if (!await kaConfirm('Vorlage "' + t.name + '" löschen? Bereits zugeordnete Dateien bleiben erhalten.')) return;
      fDel(t.id); templates = templates.filter(function (y) { return y.id !== t.id; }); persist(); renderPick();
    };
    row.appendChild(b); row.appendChild(x); tl.appendChild(row);
  });
}

/* Plus-Menü der Patientenakte */
/* Aktionsmenü der Akte: vier Kategorien mit eigenem Symbol, das + öffnet alle */
var AM_GROUPS = [
  { t: 'Dokumentieren', ic: 'book', items: [['doku', 'book', 'Dokumentation'], ['notiz', 'pen', 'Notiz'], ['produkt', 'box', 'Produkt']] },
  { t: 'Termin und Abrechnung', ic: 'cal', items: [['termin', 'cal', 'Termin'], ['rechnung', 'euro', 'Rechnung'], ['rueckruf', 'phone', 'Rückruf vormerken'], ['warteliste', 'list', 'Auf die Warteliste']] },
  { t: 'Nachrichten', ic: 'mail', items: [['mail', 'mail', 'E-Mail'], ['anammail', 'mail', 'Anamnese E-Mail'], ['anamvoll', 'mail', 'Anamnese E-Mail (voller Bogen)'], ['anamlink', 'link', 'Anamnese-Link'], ['umschlag', 'form', 'Briefumschlag C6 (PDF)']] },
  { t: 'Dateien', ic: 'img', items: [['bild', 'img', 'Bilder'], ['dokument', 'form', 'Datei'], ['auto', 'auto', 'Dateien zuordnen']] },
  { t: 'Medikamente', ic: 'pill', items: [['med', 'pill', 'Medikament hinzufügen'], ['rezept', 'rx', 'Rezept erstellen']] }
];
/* Symbolleiste der Akte. Breit (Querformat, Desktop): die fünf Grundaktionen. Als Streifen am Rand (hochkant): alle Aktionen der Reihe nach, so viele wie die Bildschirmhöhe hergibt; der Rest steckt unter „Alle Aktionen“ (…). */
var AM_DOCK = [{ t: 'Dokumentation', ic: 'book', act: 'doku', c: 'd0', b: 1 }, { t: 'Termin', ic: 'cal', act: 'termin', c: 'd1' }, { t: 'Rechnung', ic: 'euro', act: 'rechnung', c: 'd2' }, { t: 'Rezept erstellen', ic: 'pill', act: 'rezept', c: 'd3', hm: 1, b: 1 }, { t: 'E-Mail schreiben', ic: 'mail', act: 'mail', c: 'd4', b: 1 }, { t: 'Foto hinzufügen', ic: 'img', act: 'bild', c: 'd6', b: 1 }, { t: 'Datei hinzufügen', ic: 'form', act: 'dokument', c: 'd7', hm: 1, b: 1 },
  { t: 'Notiz', ic: 'pen', act: 'notiz', c: 'd0' }, { t: 'Produkt', ic: 'box', act: 'produkt', c: 'd0' }, { t: 'Medikament hinzufügen', ic: 'pill', act: 'med', c: 'd3' }, { t: 'Anamnese E-Mail', ic: 'mail', act: 'anammail', c: 'd4' }, { t: 'Anamnese E-Mail (voller Bogen)', ic: 'mail', act: 'anamvoll', c: 'd4' }, { t: 'Anamnese-Link', ic: 'link', act: 'anamlink', c: 'd4' }, { t: 'Briefumschlag C6 (PDF)', ic: 'form', act: 'umschlag', c: 'd4' }, { t: 'Dateien zuordnen', ic: 'auto', act: 'auto', c: 'd7' }];
/* Schnellzugriffe: höchstens drei runde, durchsichtige Knöpfe, schweben dauerhaft am Rand. Die Auswahl legt Praxis in settings.akteDock ab (Aktions-Kennungen aus AM_DOCK). */
var DOCK_DEF = ['doku', 'termin', 'rechnung'];
function dockIds() {
  var ok = AM_DOCK.map(function (d) { return d.act; }), l = (settings.akteDock || DOCK_DEF).filter(function (a, i, arr) { return ok.indexOf(a) >= 0 && arr.indexOf(a) === i; }).slice(0, 3);
  return l.length ? l : DOCK_DEF.slice();
}
function aDockBuild() {
  var box = document.getElementById('a-cats'); if (!box) return;
  box.innerHTML = '';
  dockIds().forEach(function (id) {
    var d = AM_DOCK.filter(function (x) { return x.act === id; })[0]; if (!d) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'a-cat ' + d.c; b.title = d.t; b.setAttribute('aria-label', d.t); b.innerHTML = '<span class="a-ci">' + tvSvg(d.ic) + '</span><span class="a-lb">' + esc(d.t.split(' ')[0]) + '</span>';
    b.onclick = function (ev) { ev.stopPropagation(); document.getElementById('a-menu').style.display = 'none'; aAct(d.act); }; box.appendChild(b);
  });
}
aDockBuild();
function aDockEdit() {
  document.getElementById('a-menu').style.display = 'none';
  var cur = dockIds(), box = document.getElementById('dk-list'); box.innerHTML = '';
  var upd = function () { var n = box.querySelectorAll('input:checked').length; [].forEach.call(box.querySelectorAll('input'), function (c) { c.disabled = !c.checked && n >= 3; }); document.getElementById('dk-n').textContent = n + ' von 3'; };
  AM_DOCK.forEach(function (d) {
    var lab = document.createElement('label'); lab.className = 'dk-row';
    var c = document.createElement('input'); c.type = 'checkbox'; c.value = d.act; c.checked = cur.indexOf(d.act) >= 0; c.onchange = upd;
    var ic = document.createElement('span'); ic.className = 'dk-ic'; ic.innerHTML = tvSvg(d.ic);
    lab.appendChild(c); lab.appendChild(ic); lab.appendChild(document.createTextNode(d.t)); box.appendChild(lab);
  });
  upd(); openModal('modal-dock');
}
function aDockSave() {
  var l = [].map.call(document.querySelectorAll('#dk-list input:checked'), function (c) { return c.value; }).slice(0, 3);
  if (!l.length) { alert('Bitte mindestens eine Aktion wählen.'); return; }
  settings.akteDock = l; persist(); aDockBuild(); try { renderVerlauf(); } catch (x) {} closeModal('modal-dock');
}
function aFabFit() {
  var f = document.querySelector('.a-fab'); if (!f || !document.body.classList.contains('akte-open')) return;
  var bs = [].slice.call(f.querySelectorAll('.a-cats .a-cat'));
  bs.forEach(function (b) { b.classList.remove('ov'); });
  if (!aFabMq.matches || f.classList.contains('in-top')) return;
  bs.forEach(function (b) { b.classList.remove('xk-off'); });
  var top = document.querySelector('.a-top'), lim = top ? top.getBoundingClientRect().bottom + 12 : 140, fb = f.getBoundingClientRect(), one = (bs[0] ? bs[0].offsetHeight : 42) + 6;
  var rest = [].slice.call(f.children).filter(function (x) { return !x.classList.contains('a-cats') && x.offsetHeight; }).reduce(function (t, x) { return t + x.offsetHeight + 6; }, 0);
  var n = Math.max(1, Math.floor((fb.bottom - lim - rest) / one));
  bs.forEach(function (b, i) { b.classList.toggle('ov', i >= n); });
}
window.addEventListener('resize', function () { try { aFabFit(); } catch (x) {} });
/* Hochkant: Die Akte-Aktionen liegen als farbige Streifen am rechten Rand. Antippen, nach links Herausziehen oder der Pfeil klappen sie aus. */
var aFabMq = window.matchMedia('(max-width:699px), (orientation:portrait)');
/* Die Schnellzugriffe bleiben dauerhaft sichtbar (kein Ein- und Ausklappen mehr) */
function aFabOut() { var f = document.querySelector('.a-fab'); if (f) f.classList.add('out'); }
aFabOut();
(function () {
  var f = document.querySelector('.a-fab'), sx = null; if (!f) return;
  f.addEventListener('click', function (e) { if (!aFabMq.matches || f.classList.contains('out') || e.target.closest('.a-fab-tog')) return; e.stopPropagation(); e.preventDefault(); aFabOut(true); }, true);
  f.addEventListener('pointerdown', function (e) { sx = e.clientX; });
  f.addEventListener('pointermove', function (e) {
    if (sx === null || !aFabMq.matches) return; var dx = e.clientX - sx;
    if (dx < -14 && !f.classList.contains('out')) { aFabOut(true); sx = null; } else if (dx > 14 && f.classList.contains('out')) { aFabOut(false); sx = null; }
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { f.addEventListener(t, function () { sx = null; }); });
  document.addEventListener('pointerdown', function (e) { if (aFabMq.matches && f.classList.contains('out') && !e.target.closest('.a-fab')) aFabOut(false); }, true);
  f.addEventListener('click', function (e) { if (aFabMq.matches && f.classList.contains('out') && e.target.closest('.a-cat')) setTimeout(function () { aFabOut(false); }, 250); });
})();
function toggleAMenu(ev, gi) {
  ev.stopPropagation();
  var m = document.getElementById('a-menu'), key = gi === undefined ? 'all' : String(gi);
  if (m.style.display === 'block' && m.dataset.g === key) { m.style.display = 'none'; return; }
  m.innerHTML = ''; m.dataset.g = key;
  (gi === undefined ? AM_GROUPS : [AM_GROUPS[gi]]).forEach(function (g) {
    var ci = AM_GROUPS.indexOf(g);
    var h = document.createElement('div'); h.className = 'am-h'; h.textContent = g.t; m.appendChild(h);
    var gr = document.createElement('div'); gr.className = 'am-grid';
    g.items.forEach(function (it) {
      var t = document.createElement('button'); t.type = 'button'; t.className = 'am-tile c' + ci; t.innerHTML = tvSvg(it[1]) + '<span>' + it[2] + '</span>';
      t.onclick = function () { aAct(it[0]); }; gr.appendChild(t);
    });
    m.appendChild(gr);
  });
  if (gi === undefined) { var ed = document.createElement('button'); ed.type = 'button'; ed.className = 'am-edit'; ed.textContent = 'Schnellzugriffe anpassen …'; ed.onclick = function (e2) { e2.stopPropagation(); aDockEdit(); }; m.appendChild(ed); }
  m.style.display = 'block';
}
document.addEventListener('click', function (ev) {
  var m = document.getElementById('a-menu'); if (m) m.style.display = 'none';
  var tm = document.getElementById('tl-menu'); if (tm) tm.style.display = 'none';
  var n = document.getElementById('nav-menu'); if (n && !n.contains(ev.target)) n.style.display = 'none';   /* Klick im Menü (z. B. Gruppe aufklappen) lässt es offen; Einträge schließen es selbst */
  var pm = document.getElementById('pt-amenu'); if (pm) pm.style.display = 'none';
  var fd = document.getElementById('fl-drop'); if (fd) fd.style.display = 'none';
  var g = document.getElementById('gs-res'); if (g && !ev.target.closest('.fab-col')) { g.style.display = 'none'; var gb = document.getElementById('gs-bar'); if (gb && gb.style.display === 'flex' && !document.getElementById('gs-in').value) gsToggle(false); }
});
/* Tippen neben ein Pop-up schließt es. Bei ungespeicherten Eingaben fragt die App vorher. */
(function () {
  var down = null;
  var mark = function (ev) { var o = ev.target.closest && ev.target.closest('.modal-overlay'); if (o) o.dataset.dirty = '1'; };
  document.addEventListener('input', mark, true); document.addEventListener('change', mark, true);
  var rec = function (ev) { down = ev.target; };
  document.addEventListener('mousedown', rec, true); document.addEventListener('touchstart', rec, true);
  document.addEventListener('click', async function (ev) {
    var o = ev.target; if (!o.classList || !o.classList.contains('modal-overlay') || down !== o || !o.classList.contains('active')) return;
    if (o.id === 'modal-prog' || o.id === 'modal-sign') return;
    var c = o.querySelector('.close-btn'); if (!c) return;
    if (o.dataset.dirty === '1' && !await kaConfirm('Eingaben verwerfen und schließen?')) return;
    c.click();
  });
})();
document.addEventListener('keydown', function (ev) {
  if (ev.key !== 'Escape') return;
  var open = [].slice.call(document.querySelectorAll('.modal-overlay.active'));
  if (open.length) { var top = open[open.length - 1]; if (top.id === 'modal-termin') closeTermin(); else closeModal(top.id); }
});
/* Rückruf: wird als To-Do vorgemerkt (heute fällig), mit Name und Telefonnummer im Text */
async function akRueckruf(p) {
  var n = await kaPrompt('Rückruf vormerken für ' + nameKey(p) + (p.phone ? ' (' + p.phone + ')' : '') + '. Worum geht es? (optional)', '');
  if (n === null) return;
  todos.push({ id: newId(), text: 'Rückruf: ' + nameKey(p) + (p.phone ? ', ' + p.phone : '') + (n.trim() ? ' – ' + n.trim() : ''), prio: 'mittel', due: iso(new Date()), done: false, created: Date.now(), pid: p.id, kind: 'rueckruf' });
  persist(); try { refreshTodoViews(); renderHome(); } catch (x) {}
  alert('Rückruf ist als To-Do vorgemerkt (heute fällig).');
}
/* Warteliste: Wunschtermine, falls etwas frei wird. settings.warteliste = [{ id, pid, wunsch, created }] */
async function akWarteliste(p) {
  var w = await kaPrompt('Auf die Warteliste: ' + nameKey(p) + '. Wunsch (Behandlung, gewünschter Zeitraum)?', '');
  if (w === null) return;
  (settings.warteliste = settings.warteliste || []).push({ id: newId(), pid: p.id, wunsch: w.trim(), created: Date.now() });
  persist(); try { renderHome(); } catch (x) {}
  alert(nameKey(p) + ' steht auf der Warteliste.');
}
async function wlEntfernen(id) {
  var w = (settings.warteliste || []).filter(function (x) { return x.id === id; })[0]; if (!w) return;
  var p = patients.filter(function (x) { return x.id === w.pid; })[0];
  if (!await kaConfirm((p ? nameKey(p) : 'Eintrag') + ' von der Warteliste nehmen?', { ok: 'Entfernen', danger: true })) return;
  settings.warteliste = settings.warteliste.filter(function (x) { return x.id !== id; }); persist(); renderHome();
}
function aAct(x) {
  document.getElementById('a-menu').style.display = 'none';
  if (x === 'med') { stammEdit = false; tileEdit = 'med'; renderHead(); document.getElementById('a-med-in').focus(); }
  else if (x === 'doku') openDkPick(null);
  else if (x === 'notiz') { stammEdit = false; tileEdit = 'notizen'; renderHead(); document.getElementById('a-tile-in').focus(); }
  else if (x === 'termin') {
    var p = curP, n = new Date();
    openTermin(iso(n), pad(n.getHours()) + ':' + pad(n.getMinutes()), true);
    document.getElementById('t-patient').value = nameKey(p);
  }
  else if (x === 'rueckruf') akRueckruf(curP);
  else if (x === 'warteliste') akWarteliste(curP);
  else if (x === 'bild') { zuNext = null; document.getElementById('a-img-in').click(); }
  else if (x === 'dokument') { dokPick = true; renderPick(); }
  else if (x === 'mail') openMail();
  else if (x === 'produkt') openVb(null);
  else if (x === 'rechnung') openInvoice(curP);
  else if (x === 'rezept') openRx(null);
  else if (x === 'anammail') sendForm(curP, ['anamnese'], 'mail', 'Anamnesebogen', anamMailTxt(curP));
  else if (x === 'anamvoll') anamVollItem(curP)[1]();
  else if (x === 'anamlink') {
    var url = webfUrl('anamnese.html') + '?c=' + pCode(curP);
    copyText(url, function () { alert('Link kopiert. Er gilt nur für ' + nameKey(curP) + ' (Code ' + curP.code + ').'); }, async function () { await kaPrompt('Link zum Kopieren:', url, { readonly: true, ok: 'Schließen', single: true }); });
  }
  else if (x === 'umschlag') umschlagSave(curP);
  else if (x === 'auto') autoZu();
}

