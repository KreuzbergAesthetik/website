/* ===== Rechnungen exportieren (Buchhaltung): ZIP mit einer PDF je Rechnung plus Tabellen (CSV) für Rechnungen und Zahlungen ===== */
function exInvoices(per, nurOffen) { var r = invPerRange(per); return invoices.filter(function (i) { return !i.kind && !(nurOffen && invState(i).full) && (!r || (String(i.date) >= r[0] && String(i.date) <= r[1])); }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)) || String(a.nr).localeCompare(String(b.nr)); }); }
function exAusgaben(per) { var r = invPerRange(per); return allAusgaben().filter(function (a) { return a.date && (!r || (String(a.date) >= r[0] && String(a.date) <= r[1])); }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }); }
function exNum(n) { return (Math.round((+n || 0) * 100) / 100).toFixed(2).replace('.', ','); }
function exCsv(rows) { var q = function (v) { v = String(v == null ? '' : v).replace(/\r?\n/g, ' '); return /[;"]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return '\uFEFF' + rows.map(function (r) { return r.map(q).join(';'); }).join('\r\n') + '\r\n'; }
function exRows(list, o) {
  o = o || { pdf: true, namen: true };
  var rows = [['Rechnungsnummer', 'Rechnungsdatum', 'Leistungsdatum', 'Empfänger', 'Netto', 'USt 7 %', 'USt 19 %', 'USt sonstige', 'Brutto', 'Status', 'Bezahlt', 'Offen', 'Storno zu Rechnung', 'Datei']], pays = [['Rechnungsnummer', 'Zahlungsnummer', 'Zahlungsdatum', 'Betrag', 'Zahlart', 'Empfänger']];
  list.forEach(function (i) {
    var byRate = {}; (i.items || []).forEach(function (it) { var rt = it.rate != null ? it.rate : 0, a = it.amount != null ? it.amount : r2(it.qty * it.price); byRate[rt] = (byRate[rt] || 0) + a; });
    var v7 = 0, v19 = 0, vx = 0; Object.keys(byRate).map(Number).forEach(function (rt) { if (rt <= 0) return; var v = r2(byRate[rt] * rt / (100 + rt)); if (rt === 7) v7 += v; else if (rt === 19) v19 += v; else vx += v; });
    var st = invState(i), paid = paidSum(i), nm = o.namen ? String(i.name || '').replace(/^(Frau|Herr|Divers)\s+/, '').trim() : '';
    rows.push([i.nr, fmtD(i.date), fmtD(i.leistung || i.date), nm, exNum(i.total - v7 - v19 - vx), exNum(v7), exNum(v19), exNum(vx), exNum(i.total), invStatusText(i), exNum(i.stornoFor || i.storniert ? 0 : (st.full && !(i.payments || []).length ? i.total : paid)), exNum(st.full ? 0 : i.total - paid), i.stornoFor || '', o.pdf ? 'Rechnungen/' + invFile(i) : '']);
    (i.payments || []).forEach(function (pm) { pays.push([i.nr, pm.nr || '', fmtD(pm.date), exNum(pm.amount), pm.art || '', nm]); });
  });
  return { rows: rows, pays: pays };
}
function invExportOpen() {
  var old = document.getElementById('inv-exp'); if (old) old.remove();
  var d = document.createElement('div'); d.className = 'ka-dlg'; d.id = 'inv-exp';
  d.innerHTML = '<div class="ka-dlg-box" style="max-width:420px"><div class="ka-dlg-msg"><b>Rechnungen exportieren</b><div style="font-weight:400; font-size:13.5px; color:#475569; margin-top:6px">Eine ZIP-Datei mit allen Rechnungen als PDF (zum Hochladen in die Buchhaltung) und drei Tabellen (Rechnungen, Zahlungen, Ausgaben).</div></div>'
    + '<div class="form-group"><label>Zeitraum (nach Rechnungsdatum)</label><select id="ex-per" class="form-control"></select></div>'
    + '<div class="grid-2" id="ex-own" style="display:none"><div class="form-group"><label>Von</label><input type="date" id="ex-from" class="form-control"></div><div class="form-group"><label>Bis</label><input type="date" id="ex-to" class="form-control"></div></div>'
    + '<div id="ex-info" style="font-size:14px; color:#0f172a; margin:4px 0 8px"></div>'
    + '<label class="chk-row" style="display:flex; gap:8px; align-items:center; font-size:14px; margin:6px 0"><input type="checkbox" id="ex-pdf" checked style="width:auto; margin:0"> Rechnungs-PDFs beilegen</label>'
    + '<label class="chk-row" style="display:flex; gap:8px; align-items:center; font-size:14px; margin:6px 0"><input type="checkbox" id="ex-namen" checked style="width:auto; margin:0"> Namen der Patienten in den Tabellen</label>'
    + '<label class="chk-row" style="display:flex; gap:8px; align-items:center; font-size:14px; margin:6px 0 10px"><input type="checkbox" id="ex-offen" style="width:auto; margin:0"> Nur offene Rechnungen</label>'
    + '<div style="font-size:12.5px; color:#64748b; margin-bottom:14px">PDFs enthalten Namen, Anschriften und Leistungen der Patienten. Ohne Haken bei beidem bleiben nur Rechnungsnummern, Beträge und Daten übrig. Die Dateien sind nicht verschlüsselt. Bitte nur an Dein Buchhaltungsprogramm oder Deine Steuerberatung weitergeben.</div>'
    + '<div class="ka-dlg-foot"><button type="button" class="btn btn-cancel" id="ex-no">Abbrechen</button><button type="button" class="btn btn-save" id="ex-ok">Exportieren</button></div></div>';
  document.body.appendChild(d);
  var sel = d.querySelector('#ex-per'), own = d.querySelector('#ex-own'), info = d.querySelector('#ex-info');
  ['lmonat', 'monat', 'quartal', 'jahr', 'ljahr', 'alle', 'eigen'].forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = INV_PER_LBL[k]; sel.appendChild(o); });
  var per = function () { return { k: sel.value, from: d.querySelector('#ex-from').value, to: d.querySelector('#ex-to').value }; };
  var upd = function () {
    own.style.display = sel.value === 'eigen' ? '' : 'none';
    var oo = d.querySelector('#ex-offen').checked, l = exInvoices(per(), oo), na = exAusgaben(per()).length, st = l.filter(function (i) { return i.stornoFor; }).length, off = l.filter(function (i) { return !invState(i).full; }).length;
    info.textContent = (l.length ? l.length + (l.length === 1 ? ' Rechnung' : ' Rechnungen') + (st ? ', davon ' + st + ' Stornorechnung' + (st > 1 ? 'en' : '') : '') + (off && !oo ? ', ' + off + ' noch nicht bezahlt' : '') : 'In diesem Zeitraum gibt es keine ' + (oo ? 'offenen ' : '') + 'Rechnungen')
      + (na ? (l.length ? ' und ' : ', aber ') + na + (na === 1 ? ' Ausgabe' : ' Ausgaben') : '') + '.';
    d.querySelector('#ex-ok').disabled = !l.length && !na;
  };
  sel.onchange = upd; d.querySelector('#ex-offen').onchange = upd; d.querySelector('#ex-from').onchange = upd; d.querySelector('#ex-to').onchange = upd; upd();
  d.querySelector('#ex-no').onclick = function () { d.remove(); };
  d.querySelector('#ex-ok').onclick = async function () {
    var b = this, pr = per(), l = exInvoices(pr, d.querySelector('#ex-offen').checked), ag = exAusgaben(pr); if (!l.length && !ag.length) return;
    b.disabled = true; b.textContent = 'Wird erstellt …';
    try {
      var zip = new ZipPart(), blob = function (u8) { return new Blob([u8]); }, crcOf = function (u8) { return (crcBytes(u8, 0xFFFFFFFF) ^ 0xFFFFFFFF) >>> 0; }, logo = getLogoJpeg(), enc = new TextEncoder();
      var opt = { pdf: d.querySelector('#ex-pdf').checked, namen: d.querySelector('#ex-namen').checked };
      for (var k = 0; opt.pdf && k < l.length; k++) {
        var pdf = buildInvoicePdf(l[k], logo); if (!(pdf instanceof Uint8Array)) pdf = new Uint8Array(pdf);
        zip.add('Rechnungen/' + invFile(l[k]), blob(pdf), crcOf(pdf));
        if (k % 10 === 9) { b.textContent = 'Wird erstellt … ' + (k + 1) + ' von ' + l.length; await new Promise(function (r) { setTimeout(r, 0); }); }
      }
      var t = exRows(l, opt), c1 = enc.encode(exCsv(t.rows)), c2 = enc.encode(exCsv(t.pays));
      zip.add('Rechnungen.csv', blob(c1), crcOf(c1)); zip.add('Zahlungen.csv', blob(c2), crcOf(c2));
      var c3 = enc.encode(exCsv([['Datum', 'Beschreibung', 'Kategorie', 'Betrag netto', 'Herkunft']].concat(ag.map(function (a) { return [fmtD(a.date), a.text || '', a.kat || '', exNum(a.betrag), a.auto ? 'Wareneingang (automatisch aus dem Lager)' : 'erfasst']; }))));
      zip.add('Ausgaben.csv', blob(c3), crcOf(c3));
      var rg = invPerRange(pr), nm = 'Rechnungen-' + (rg ? (pr.k === 'eigen' ? (pr.from || 'Anfang') + '-bis-' + (pr.to || iso(new Date())) : rg[0] + '-bis-' + rg[1]) : 'alle-' + iso(new Date())) + '.zip';
      var out = zip.finish(), a = document.createElement('a'); a.href = URL.createObjectURL(out); a.download = nm; document.body.appendChild(a); a.click(); a.remove();
      d.remove(); alert('Export erstellt: ' + l.length + (l.length === 1 ? ' Rechnung' : ' Rechnungen') + (ag.length ? ' und ' + ag.length + (ag.length === 1 ? ' Ausgabe' : ' Ausgaben') : '') + ' in ' + nm);
    } catch (x) { b.disabled = false; b.textContent = 'Exportieren'; alert('Der Export konnte nicht erstellt werden. (' + (x && x.message ? x.message : 'unbekannter Fehler') + ')'); }
  };
}
function invOpenInfo(range) {
  var l = invoices.filter(function (i) { return !invState(i).full && (!range || invInRange(i)); }), sum = 0, lateN = 0, lateSum = 0;
  l.forEach(function (i) { var o = r2(i.total - paidSum(i)); sum += o; if (invLate(i)) { lateN++; lateSum += o; } });
  return { list: l, sum: r2(sum), lateN: lateN, lateSum: r2(lateSum) };
}
function openBox() {
  var o = invOpenInfo(true); if (!o.list.length) return null;
  var b = mk('div', 'open-box' + (o.lateN ? ' late' : '')), a = mk('div');
  a.appendChild(mk('b', '', eur(o.sum)));
  b.appendChild(a);
  var late = o.list.filter(function (i) { return invLate(i); }).sort(function (x, y) { return String(x.date).localeCompare(String(y.date)); });
  var nm = function (i) { return i.nr + ' · ' + invNm(i) + ' (' + invDaysOld(i) + ' Tage)'; };
  var t = mk('div', 'ob-t', o.list.length + (o.list.length === 1 ? ' offene Rechnung' : ' offene Rechnungen') + (late.length ? ' · überfällig: ' + late.slice(0, 2).map(nm).join('; ') + (late.length > 2 ? ' und ' + (late.length - 2) + ' weitere' : '') : '') + (invPer.k !== 'alle' ? ' · ' + invPerText() : ''));
  b.appendChild(t); return b;
}
var invSort = { k: 'nr', dir: -1 }, invF = '';
function invKind(i) { if (i.kind === 'kv') return 'kv'; return i.storniert || i.stornoFor ? 'storno' : invState(i).full ? 'bezahlt' : (invLate(i) ? 'ueberfaellig' : 'offen'); }
function invSortBy(k) { if (invSort.k === k) invSort.dir = -invSort.dir; else { invSort.k = k; invSort.dir = k === 'name' || k === 'status' ? 1 : -1; } renderInvoices(); }
function invCmp(a, b) {
  var k = invSort.k, d;
  if (k === 'nr') d = String(a.nr).localeCompare(String(b.nr), 'de', { numeric: true });
  else if (k === 'date') d = String(a.date).localeCompare(String(b.date)) || String(a.nr).localeCompare(String(b.nr), 'de', { numeric: true });
  else if (k === 'name') d = String(a.name).localeCompare(String(b.name), 'de', { sensitivity: 'base' });
  else if (k === 'total') d = a.total - b.total;
  else d = invState(a).txt.localeCompare(invState(b).txt, 'de');
  return d * invSort.dir;
}
/* Suchleisten stehen hinter einer Lupe; mit Text bleiben sie sichtbar */
var SR_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
function srchFold(inputId, host, before, btnId) {
  var inp = document.getElementById(inputId); if (!inp || !host || inp.dataset.sr) return; inp.dataset.sr = '1';
  var b = mk('button', 'sr-btn'); b.type = 'button'; b.title = 'Suchen'; b.setAttribute('aria-label', 'Suchen'); b.innerHTML = SR_ICON; if (btnId) b.id = btnId;
  var set = function (on) { inp.style.display = on ? '' : 'none'; b.classList.toggle('on', on); if (on) inp.focus(); };
  b.onclick = function () { var open = inp.style.display === 'none'; if (!open && inp.value) { inp.value = ''; inp.dispatchEvent(new Event('input')); } set(open); };
  inp.style.display = inp.value ? '' : 'none'; b.classList.toggle('on', !!inp.value);
  host.insertBefore(b, before || host.firstChild);
}
/* Schwebende Lupe unten rechts; die Suchleiste klappt unten daneben auf. Der Knopf liegt im Reiter und ist nur dort sichtbar. */
function srchFloat(inputId, tabId) {
  var inp = document.getElementById(inputId), tab = document.getElementById(tabId); if (!inp || !tab || inp.dataset.sr) return; inp.dataset.sr = '1';
  var bar = mk('div', 'sr-bar'), b = mk('button', 'sr-fab'); b.type = 'button'; b.title = 'Suchen'; b.setAttribute('aria-label', 'Suchen'); b.innerHTML = SR_ICON;
  inp.style.cssText = 'margin:0; flex:1; min-width:0;'; bar.appendChild(inp); tab.appendChild(bar); tab.appendChild(b);
  var set = function (on) { bar.style.display = on ? 'flex' : 'none'; b.classList.toggle('on', on); if (on) inp.focus(); };
  b.onclick = function () { var open = bar.style.display !== 'flex'; if (!open && inp.value) { inp.value = ''; inp.dispatchEvent(new Event('input')); } set(open); };
  set(!!inp.value);
}
function srchInit() {
  
  var ma = document.getElementById('md-add'); if (ma) srchFold('md-filter', ma.parentNode, null);
}
var invAddReady = false;
function invAddPos(text, price, rate) {
  if (invRows.length === 1 && invRows[0].type === 'pos' && !invRows[0].text.trim() && !numIn(invRows[0].price)) invRows = [];
  var r = newRow('pos'); r.text = text; if (price != null) r.price = String(price).replace('.', ','); if (rate != null) r.rate = String(rate); invRows.push(r); renderInvRows();
}
function invAddInit() {
  if (invAddReady) return; invAddReady = true;
  var inp = document.getElementById('inv-add'), dd = document.getElementById('inv-add-dd');
  var show = function () {
    var q = inp.value.trim().toLowerCase(), cat = (settings.katalog || []).filter(function (k) { return !q || k.name.toLowerCase().indexOf(q) >= 0; }).slice(0, 12);
    dd.innerHTML = '';
    cat.forEach(function (k) { var b = mk('button', 'dk-ddi', k.name + ' · ' + eur(k.price)); b.type = 'button'; b.onmousedown = function (ev) { ev.preventDefault(); invAddPos(k.name, k.price, k.rate); inp.value = ''; dd.style.display = 'none'; }; dd.appendChild(b); });
    var raw = inp.value.trim(); if (raw && !cat.some(function (k) { return k.name.toLowerCase() === raw.toLowerCase(); })) { var o = mk('button', 'dk-ddi dk-own', '„' + raw + '“ als freie Leistung'); o.type = 'button'; o.onmousedown = function (ev) { ev.preventDefault(); invAddPos(raw); inp.value = ''; dd.style.display = 'none'; }; dd.appendChild(o); }
    dd.style.display = dd.children.length ? 'block' : 'none';
  };
  inp.addEventListener('input', show); inp.addEventListener('focus', show); inp.addEventListener('blur', function () { dd.style.display = 'none'; });
  inp.addEventListener('keydown', function (ev) { if (ev.key !== 'Enter') return; ev.preventDefault(); var q = inp.value.trim().toLowerCase(), hit = (settings.katalog || []).filter(function (k) { return k.name.toLowerCase().indexOf(q) >= 0; }); if (q && hit.length === 1) invAddPos(hit[0].name, hit[0].price, hit[0].rate); else if (q) invAddPos(inp.value.trim()); inp.value = ''; dd.style.display = 'none'; });
}
function ivFold(h) { h.parentNode.classList.toggle('closed'); h.setAttribute('aria-expanded', String(!h.parentNode.classList.contains('closed'))); var t = h.parentNode.querySelector('textarea'); if (t && !h.parentNode.classList.contains('closed')) { autoGrow(t); t.focus(); } }
/* Abschnitte auf, wenn Text drinsteht; Textfelder wachsen mit */
function ivFoldSync() {
  [['iv-f-vor', 'inv-vortext'], ['iv-f-doku', 'inv-doku']].forEach(function (f) { var el = document.getElementById(f[0]), ta = document.getElementById(f[1]); if (el && ta) { el.classList.toggle('closed', !String(ta.value).trim()); var h = el.querySelector('.dk-fh'); if (h) h.setAttribute('aria-expanded', String(!el.classList.contains('closed'))); } });
  [].forEach.call(document.querySelectorAll('#modal-inv textarea.dk-grow'), function (t) { if (t.offsetParent) autoGrow(t); });
  setTimeout(function () { [].forEach.call(document.querySelectorAll('#modal-inv textarea.dk-grow'), function (t) { if (t.offsetParent) autoGrow(t); }); }, 0);
}
function invNew() { if (invTab === 'rechnung') openInvoice(null); else openInvoiceKind(null, invTab); }
/* Reiter Rechnungen | Kostenvoranschläge | Test-Rechnungen: Kostenvoranschläge und Test-Rechnungen haben keine Nummer und zählen nicht in Statistik und Zahlungen */
function renderEntw() {
  var sg = document.getElementById('inv-kind'); if (!sg) return; sg.innerHTML = '';
  if (invTab === 'kv') invTab = 'rechnung';
  [['rechnung', 'Rechnungen & KV'], ['test', 'Test-Rechnungen']].forEach(function (k) {
    var b = mk('button', invTab === k[0] ? 'on' : '', k[1]); b.type = 'button'; b.onclick = function () { invTab = k[0]; renderInvoices(); }; sg.appendChild(b);
  });
  var dr = invTab === 'test' ? DRAFT.test : null, main = document.getElementById('inv-main'), box = document.getElementById('entw-list'), srb = document.querySelector('#tab-rechnungen .sr-fab'), srbar = document.querySelector('#tab-rechnungen .sr-bar'); if (srb) srb.style.display = dr ? 'none' : ''; if (dr && srbar) srbar.style.display = 'none';
  main.style.display = dr ? 'none' : ''; box.style.display = dr ? '' : 'none';
  var qb = document.getElementById('inv-q'); if (qb) qb.style.display = dr ? 'none' : '';
  var nb = document.getElementById('inv-b-new'); nb.title = nb.getAttribute('aria-label').replace(/.*/, 'Neu: ' + (dr ? dr.name : 'Rechnung')); nb.setAttribute('aria-label', nb.title);
  if (!dr) return;
  box.innerHTML = '';
  var list = entw.filter(function (e) { return e.kind === invTab; }).sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
  if (!list.length) { box.appendChild(Object.assign(mk('div', '', 'Noch keine ' + dr.liste), { style: 'color:#94a3b8; font-size:13px; padding:10px 0;' })); return; }
  list.forEach(function (e) {
    var r = mk('button', 'entw-row'); r.type = 'button'; r.onclick = function () { viewInvoice(e.id); };
    r.appendChild(mk('span', 'entw-n', e.name)); r.appendChild(mk('span', 'entw-d', fmtD(e.date))); r.appendChild(mk('b', 'entw-t', eur(e.total))); box.appendChild(r);
  });
}
var invSendF = '';
function invSent(i) { return i.kind !== 'kv' && !!i.sentAt; }
async function toggleInvoiceSent() {
  var i = invCur(); if (!i || i.kind === 'kv') return;
  var wasSent = invSent(i);
  if (!await kaConfirm(wasSent ? 'Rechnung wieder als nicht versendet markieren?' : 'Rechnung als versendet markieren? Bitte nur bestätigen, wenn sie tatsächlich abgeschickt wurde.')) return;
  i.sentAt = wasSent ? null : Date.now();
  persist(); viewInvoice(i.id); renderInvoices();
}
/* Kartenrand um die Zeilen der Listen-Tabellen (Zahlungen, Leistungen, Lager, Statistik) */
function listFrames() {
  [].forEach.call(document.querySelectorAll('#tab-zahlungen .scroll, #tab-leistungen .scroll, #tab-lager .scroll, #tab-statistik .scroll, #tab-patienten .scroll'), function (sc) {
    [].forEach.call(sc.querySelectorAll(':scope > .list-frame'), function (e) { e.remove(); });
    var tb = sc.querySelector(':scope > table.pt > tbody'); if (!tb || !tb.rows.length) return;
    var a = tb.rows[0].getBoundingClientRect(), z = tb.rows[tb.rows.length - 1].getBoundingClientRect(), r = sc.getBoundingClientRect(); if (!a.height || !a.width) return;
    sc.style.position = 'relative';
    var d = mk('div', 'list-frame'); d.style.left = (a.left - r.left + sc.scrollLeft) + 'px'; d.style.width = a.width + 'px'; d.style.top = (a.top - r.top + sc.scrollTop) + 'px'; d.style.height = (z.bottom - a.top) + 'px'; sc.appendChild(d);
  });
}
var listFramesQ = false;
function listFramesSoon() { if (listFramesQ) return; listFramesQ = true; requestAnimationFrame(function () { listFramesQ = false; listFrames(); }); }
window.addEventListener('resize', listFramesSoon);
try { var lfRO = new ResizeObserver(listFramesSoon); [].forEach.call(document.querySelectorAll('#tab-zahlungen .scroll > table.pt > tbody, #tab-leistungen .scroll > table.pt > tbody, #tab-lager .scroll > table.pt > tbody, #tab-statistik .scroll > table.pt > tbody, #tab-patienten .scroll > table.pt > tbody'), function (t) { lfRO.observe(t); }); } catch (x) {}
/* Rahmen um Storno und Original: liegt als eigene Ebene über der Karte, die Karte selbst bleibt durchgehend */
function invPairFrames() {
  var sc = document.querySelector('#tab-rechnungen .scroll'); if (!sc) return;
  [].forEach.call(sc.querySelectorAll('.inv-pair-frame, .inv-card-frame'), function (e) { e.remove(); });
  sc.style.position = 'relative';
  var tb0 = document.getElementById('inv-table'), r0 = tb0 && tb0.querySelector('tr[data-nr]'), r1 = r0 && tb0.querySelector('tr[data-nr]:last-child');
  if (r0 && r1) { var sr0 = sc.getBoundingClientRect(), a0 = r0.getBoundingClientRect(), z0 = r1.getBoundingClientRect(); if (a0.height) { var cf = mk('div', 'inv-card-frame'); cf.style.left = (a0.left - sr0.left + sc.scrollLeft) + 'px'; cf.style.width = a0.width + 'px'; cf.style.top = (a0.top - sr0.top + sc.scrollTop) + 'px'; cf.style.height = (z0.bottom - a0.top) + 'px'; sc.appendChild(cf); } }
  [].forEach.call(document.querySelectorAll('#inv-table tr.pair-top'), function (t) {
    var z = t.nextElementSibling; if (!z || !z.classList.contains('pair-bot')) return;
    var sr = sc.getBoundingClientRect(), a = t.getBoundingClientRect(), c = z.getBoundingClientRect(); if (!a.height) return;
    var d = mk('div', 'inv-pair-frame');
    d.style.left = (a.left - sr.left + sc.scrollLeft + 6) + 'px'; d.style.width = (a.width - 12) + 'px';
    d.style.top = (a.top - sr.top + sc.scrollTop - 1) + 'px'; d.style.height = (c.bottom - a.top + 2) + 'px';
    sc.appendChild(d);
  });
}
window.addEventListener('resize', function () { invPairFrames(); });
try { new ResizeObserver(function () { invPairFrames(); }).observe(document.getElementById('inv-table')); } catch (x) {}
/* Briefsymbol in der Kopfzeile: alle, nur versendete, nur nicht versendete */
function invSendCycle(ev) { if (ev) ev.stopPropagation(); invSendF = invSendF === '' ? 'ja' : invSendF === 'ja' ? 'nein' : ''; renderInvoices(); }
/* Eine Rechnungszeile (Rechnungen und offene Posten in Zahlungen); zl = in Zahlungen: mit Zahlungs-Symbol */
function invRowBuild(tb, i, zl) {
    var row = tb.insertRow(); row.className = i.kind === 'kv' ? 't-kv' : (i.storniert || i.stornoFor) ? 't-storno' : !invState(i).full ? (invLate(i) ? 't-late' : 't-open') : 't-paid';
    var c0 = row.insertCell(), c1 = row.insertCell(), c2 = row.insertCell();
    var fd = fmtD(i.date), st = invState(i), late = !st.full && invLate(i);
    row.dataset.nr = i.nr || ''; var b = mk('button', 'pn inv-l1', i.kind === 'kv' ? 'KV' : i.nr);
    b.type = 'button'; b.title = 'Rechnung öffnen'; b.onclick = function () { viewInvoice(i.id); };
    c0.appendChild(b);
    var meta = mk('div', 'inv-number-meta inv-l2');
    var dsm = mk('small', 'pc-ds', fd.slice(0, 5)); meta.appendChild(dsm);
    if (i.kind !== 'kv' && invSent(i)) {
      var si = mk('span', 'inv-send-indicator is-sent');
      si.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
      si.title = 'Als versendet markiert' + (typeof i.sentAt === 'number' ? ' am ' + new Date(i.sentAt).toLocaleString('de-DE') : ' (kein Versanddatum gespeichert)');
      si.setAttribute('aria-label', si.title); meta.appendChild(si);
    }
    c0.appendChild(meta);
    var patient = i.pid ? patients.filter(function (p) { return p.id === i.pid; })[0] : null;
    var nameBtn = mk('button', 'inv-cell-action'); nameBtn.type = 'button';
    var nmS = String(invNm(i) || ''), nmK = nmS.indexOf(', ');
    nameBtn.innerHTML = '<span class="inv-l1"><b>' + esc(nmK < 0 ? nmS : nmS.slice(0, nmK)) + '</b></span><span class="inv-l2">' + esc(nmK < 0 ? '' : nmS.slice(nmK + 2)) + '</span>';
    nameBtn.title = patient ? 'Patientenakte öffnen' : 'Keine zugeordnete Patientenakte';
    nameBtn.disabled = !patient;
    nameBtn.onclick = function () { if (patient) viewAkte(patient); };
    c1.appendChild(nameBtn);
    var amt = mk('span', 'inv-l1 inv-a ' + (i.storniert ? 'a-st' : st.full ? 'a-ok' : late ? 'a-late' : st.txt === 'Teilzahlung' ? 'a-part' : 'a-open'), eur(i.total));
    if (i.kind === 'kv') amt.className = 'inv-l1 inv-a a-kv';
    var payBtn = mk('button', 'inv-cell-action inv-pay-action');
    payBtn.type = 'button'; payBtn.appendChild(amt);
    var pays = i.payments || [];
    var paidDate = pays.length ? pays[pays.length - 1].date : (i.paid ? i.date : null);
    var payDate = mk('small', 'pc-ds inv-payment-meta inv-l2');
    if (i.storniert || i.kind === 'kv') {
      payDate.textContent = i.storniert ? 'Storniert' : 'Kostenvoranschlag';
      if (i.storniert) { var sx = mk('span', 'inv-pay-cross'); sx.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'; sx.setAttribute('aria-label', 'Storniert'); payDate.appendChild(sx); }
    } else if (st.full) {
      payDate.textContent = paidDate ? fmtD(paidDate).replace(/^(\d{2}\.\d{2}\.)\d{2}(\d{2})$/, '$1$2') : 'Bezahlt';
      var tick = mk('span', 'inv-pay-tick', '✓'); tick.setAttribute('aria-label', 'Bezahlt'); payDate.appendChild(tick);
    } else {
      payDate.textContent = st.txt === 'Teilzahlung' ? 'Teilzahlung' : 'Offen';
      var cross = mk('span', 'inv-pay-cross'); cross.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 2.8 19.5h18.4z"/><path d="M12 10v4.2"/><path d="M12 17.2v.1"/></svg>'; cross.setAttribute('aria-label', 'Nicht vollständig bezahlt'); payDate.appendChild(cross);
    }
    var ws = mk('span', 'inv-w inv-w-sent', i.kind === 'kv' ? '' : !invSent(i) ? '–' : typeof i.sentAt === 'number' ? fmtD(iso(new Date(i.sentAt))).replace(/^(\d{2}\.\d{2}\.)\d{2}(\d{2})$/, '$1$2') : 'Ja');
    payBtn.appendChild(ws);
    payBtn.appendChild(payDate);
    payBtn.title = i.kind === 'kv' || i.storniert ? 'Dokument öffnen' : st.full ? 'Zahlung bearbeiten' : 'Zahlung erfassen';
    payBtn.onclick = function () {
      if (i.kind === 'kv' || i.storniert) { viewInvoice(i.id); return; }
      viewInvId = i.id;
      if (st.full) {
        var pays = i.payments || [];
        if (pays.length) openPayEdit(i.id, pays[pays.length - 1]);
        else if (i.paid) openPayEdit(i.id, null);
        else viewInvoice(i.id);
      } else openPay();
    };
    if (zl) {
      var wr = mk('div', 'zl-payrow'), pi = mk('button', 'inv-pay-ico'); pi.type = 'button'; pi.innerHTML = tvSvg('euro'); pi.title = 'Zahlung erfassen'; pi.setAttribute('aria-label', 'Zahlung erfassen');
      pi.onclick = function (ev) { ev.stopPropagation(); viewInvId = i.id; openPay(); }; wr.appendChild(payBtn); wr.appendChild(pi); c2.appendChild(wr);
    } else c2.appendChild(payBtn);
    c0.className = 'nw'; c2.className = 'nw';
}
function renderInvoices() {
  renderEntw();
  var tb = document.getElementById('inv-table'); if (!tb) return;
  tb.innerHTML = '';
  [].forEach.call(document.querySelectorAll('[data-ik]'), function (e) { e.innerHTML = e.getAttribute('data-ik') === invSort.k ? (invSort.dir > 0 ? '&#9650;' : '&#9660;') : ''; });
  var billingList = invoices.concat(entw.filter(function (e) { return e.kind === 'kv'; }));
  document.getElementById('inv-empty').style.display = billingList.length ? 'none' : 'block';
  var ob = document.getElementById('inv-open'); if (ob) { ob.innerHTML = ''; var bx = openBox(); if (bx) ob.appendChild(bx); }
  var fb0 = document.getElementById('inv-flt'); if (fb0) { fb0.classList.toggle('on', invPer.k !== 'alle'); fb0.title = invPer.k === 'alle' ? 'Zeitraum der Anzeige wählen' : 'Zeitraum: ' + invPerText(); }
  /* Filter und Suche */
  var inR = billingList.filter(invInRange), cnt = { '': inR.length, offen: 0, ueberfaellig: 0, bezahlt: 0, storno: 0, kv: 0 };
  inR.forEach(function (i) { var k = invKind(i); cnt[k]++; if (k === 'ueberfaellig') cnt.offen++; });
  var sg = document.getElementById('inv-seg'); sg.innerHTML = '';
  [['', 'Alle'], ['offen', 'Offen'], ['ueberfaellig', 'Überfällig'], ['bezahlt', 'Bezahlt'], ['storno', 'Storno'], ['kv', 'KV']].forEach(function (f) {
    if (!cnt[f[0]] && invF !== f[0] && (f[0] === 'ueberfaellig' || f[0] === 'storno' || f[0] === 'kv')) return;   /* leere Sonderfilter blenden sich aus */
    var bt = mk('button', 'za-b' + (invF === f[0] ? ' on' : '')); bt.type = 'button'; bt.appendChild(document.createTextNode(f[1] + ' ')); bt.appendChild(mk('b', '', String(cnt[f[0]])));
    bt.onclick = function () { invF = (invF === f[0]) ? '' : f[0]; renderInvoices(); }; sg.appendChild(bt);
  });
  var eb = document.getElementById('inv-send-flt'); if (eb) {
    var sc = { ja: 0, nein: 0 };
    inR.forEach(function (i) { if (i.kind === 'kv') return; if (invSent(i)) sc.ja++; else sc.nein++; });
    eb.classList.toggle('on', !!invSendF); eb.classList.toggle('nein', invSendF === 'nein');
    eb.title = invSendF === 'ja' ? 'Nur versendete (' + sc.ja + '). Tippen: nur nicht versendete' : invSendF === 'nein' ? 'Nur nicht versendete (' + sc.nein + '). Tippen: alle anzeigen' : 'Versandstatus filtern. Tippen: nur versendete (' + sc.ja + ')';
    eb.setAttribute('aria-label', eb.title);
  }
  var q = (document.getElementById('inv-q').value || '').trim().toLowerCase();
  var shown = inR.filter(function (i) {
    var k = invKind(i);
    if (invSendF && (i.kind === 'kv' || (invSendF === 'ja') !== invSent(i))) return false;
    if (invF === 'offen' && k !== 'offen' && k !== 'ueberfaellig') return false; if (invF && invF !== 'offen' && k !== invF) return false;
    return !q || ((i.kind === 'kv' ? 'KV Kostenvoranschlag ' : '') + i.nr + ' ' + i.name + ' ' + eur(i.total) + ' ' + fmtD(i.date) + ' ' + String(i.total).replace('.', ',')).toLowerCase().indexOf(q) >= 0;
  });
  if (!shown.length && billingList.length) { var er = tb.insertRow(), ec = er.insertCell(); ec.colSpan = 3; ec.textContent = 'Keine Rechnung gefunden'; ec.style.color = '#94a3b8'; }
  shown.sort(invCmp).forEach(function (i) { invRowBuild(tb, i); });
  /* Stornorechnung und ursprüngliche Rechnung gehören sichtbar zusammen */
  var pairNeeded = false;
  var rowByNr = {}; [].forEach.call(tb.rows, function (r) { if (r.dataset.nr) rowByNr[r.dataset.nr] = r; });
  shown.forEach(function (i) {
    if (!i.stornoFor || !rowByNr[i.nr] || !rowByNr[i.stornoFor]) return;
    var sr = rowByNr[i.nr], or = rowByNr[i.stornoFor];
    [[sr, 'Stornorechnung zu ' + i.stornoFor], [or, 'Storniert durch ' + i.nr]].forEach(function (x) {
      x[0].classList.add('t-link');
      var m = x[0].querySelector('.inv-number-meta'); if (m) { var l = mk('span', 'inv-link'); l.title = x[1]; l.setAttribute('aria-label', x[1]); l.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'; m.appendChild(l); }
    });
    var pt0 = null;
    if (sr.nextElementSibling === or) { sr.classList.add('pair-top'); or.classList.add('pair-bot'); pt0 = sr; pairNeeded = true; }
    else if (or.nextElementSibling === sr) { or.classList.add('pair-top'); sr.classList.add('pair-bot'); pt0 = or; pairNeeded = true; }
    if (pt0 && pt0.previousElementSibling && pt0.previousElementSibling.dataset.nr) pt0.previousElementSibling.classList.add('pre-pair');
  });
  invPairFrames();
}
/* Rechnungsversand: kleine Kennzeichnung neben der Rechnungsnummer */
