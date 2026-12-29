/* ===== AUFRÄUM-VERSION (kurzfristig) =====
   Nur zum Löschen von Testdaten vor dem echten Betrieb: Rechnungen und Kostenvoranschläge (auch gesperrte, mit Storno-Partner und Rechnungs-PDF),
   Termine, Dokumentation, Verlaufseinträge, Produktbuchungen sowie Dateien, Fotos und Dokumente in Akten lassen sich endgültig löschen.
   Nach dem Aufräumen KA_AUFRAEUMEN auf false setzen (oder den Abschnitt entfernen) und die Version erhöhen. Eine rote Marke zeigt, dass diese Version aktiv ist. */
var KA_AUFRAEUMEN = true;
function cuAsk(was) { return kaConfirm('Aufräum-Version: ' + was + ' endgültig löschen?\n\nDas geht nicht rückgängig. Nur für Testdaten verwenden.', { ok: 'Löschen', danger: true }); }
function cuAfter() {
  persist();
  try { if (curP && document.getElementById('modal-akte').classList.contains('active')) { renderHead(); renderVerlauf(); try { renderMedien(); } catch (x) {} try { refreshFiles(); } catch (x) {} } } catch (x) {}
  [renderCal, renderInvoices, renderZahlungen, renderHome].forEach(function (f) { try { f(); } catch (x) {} });
}
/* Datei samt früherer Fassungen, Logbuch und Arbeitsstand aus Akte und Speicher entfernen */
function cuPurgeFile(p, rec) {
  var ids = {}; ids[rec.id] = 1; if (rec.logId) ids[rec.logId] = 1; if (rec.annoBase) ids[rec.annoBase] = 1;
  (p.dokumente || []).forEach(function (x) { if (x.vonDok === rec.id) { ids[x.id] = 1; if (x.logId) ids[x.logId] = 1; } });
  p.dokumente = (p.dokumente || []).filter(function (x) { return !ids[x.id]; }); p.bilder = (p.bilder || []).filter(function (x) { return !ids[x.id]; });
  Object.keys(ids).forEach(function (id) { fDel(id); });
}
function cuPurgeAttached(p, key) { ['dokumente', 'bilder'].forEach(function (l) { (p[l] || []).filter(function (x) { return x.zu === key; }).forEach(function (x) { cuPurgeFile(p, x); }); }); }
function cuPurgeInvoice(inv) {
  var del = [inv];
  if (inv.stornoRef) { var s2 = invoices.filter(function (i) { return i.nr === inv.stornoRef && i !== inv; })[0]; if (s2) del.push(s2); }
  if (inv.stornoFor) { var o = invoices.filter(function (i) { return i.nr === inv.stornoFor; })[0]; if (o && del.indexOf(o) < 0) { o.storniert = false; o.stornoRef = ''; } }
  invoices = invoices.filter(function (i) { return del.indexOf(i) < 0; }); entw = entw.filter(function (i) { return del.indexOf(i) < 0; });
  del.forEach(function (d) { patients.filter(function (q) { return !d.pid || q.id === d.pid; }).forEach(function (q) { (q.dokumente || []).filter(function (x) { return /^Rechnung[-_ ]/.test(x.name || '') && d.nr && String(x.name).replace(/^Rechnung[-_ ]/, '').indexOf(d.nr) === 0; }).forEach(function (x) { cuPurgeFile(q, x); }); }); });
  closeModal('modal-invview'); cuAfter();
}
async function cuDelete(it) {
  var p = curP; if (!p) return;
  var was = it.t === 'termin' ? 'Termin vom ' + fmtDT(it.k) : it.t === 'doku' ? 'Dokumentation vom ' + fmtDT(it.k) : it.t === 'rechnung' ? 'Rechnung ' + (it.inv.nr || '') + (it.inv.stornoRef || it.inv.stornoFor ? ' samt Storno-Partner' : '') + ' und ihre PDF-Datei' : it.t === 'verbrauch' ? 'Produktbuchung ' + (it.v.name || '') : it.t === 'dokument' ? 'Datei „' + (it.dd.name || '') + '“' : 'Eintrag vom ' + fmtDT(it.k);
  if (!await cuAsk(was)) return;
  if (it.t === 'termin') { cuPurgeAttached(p, 'e' + it.e.id); events = events.filter(function (x) { return x !== it.e; }); }
  else if (it.t === 'doku') { cuPurgeAttached(p, 'd' + it.d.ts); p.doku = (p.doku || []).filter(function (x) { return x !== it.d; }); }
  else if (it.t === 'rechnung') { cuPurgeInvoice(it.inv); return; }
  else if (it.t === 'verbrauch') lager.verbrauch = lager.verbrauch.filter(function (x) { return x !== it.v; });
  else if (it.t === 'dokument') cuPurgeFile(p, it.dd);
  else if (it.l) p.log = (p.log || []).filter(function (x) { return x !== it.l; });
  cuAfter();
}
if (KA_AUFRAEUMEN) { var cuTag = document.createElement('div'); cuTag.id = 'cu-tag'; cuTag.setAttribute('role', 'img'); cuTag.setAttribute('aria-label', 'Aufräum-Version aktiv, Löschen möglich'); document.body.appendChild(cuTag); }
async function deleteInvoice() {
  var inv = invCur(); if (!inv) return;
  if (KA_AUFRAEUMEN && !invIsDraft(inv)) { if (await cuAsk('Rechnung ' + inv.nr + ' für ' + inv.name + (inv.stornoRef || inv.stornoFor ? ' samt Storno-Partner' : '') + ' und ihre PDF-Datei')) cuPurgeInvoice(inv); return; }
  if (!invIsDraft(inv)) {
    var lk = invLocked(inv);
    if (lk === 'storniert' || lk === 'eine Stornorechnung') { alert('Diese Rechnung ist ' + lk + ' und muss aufbewahrt werden. Löschen ist nicht möglich.'); return; }
    if (lk || !invIsLastNr(inv)) {
      await stornoAsk(inv, false, 'Rechnung ' + inv.nr + ' ist ' + (lk || 'nicht die letzte vergebene Nummer') + ' und kann deshalb nicht gelöscht werden (lückenlose Nummern, Aufbewahrungspflicht).'); return;
    }
  }
  if (invIsDraft(inv)) {
    if (!await kaConfirm(DRAFT[inv.kind].name + ' für ' + inv.name + ' (' + eur(inv.total) + ') wirklich löschen?')) return;
    entw = entw.filter(function (i) { return i !== inv; }); persist(); closeModal('modal-invview'); invTab = inv.kind === 'test' ? 'test' : 'rechnung'; renderInvoices(); return;
  }
  var paid = paidSum(inv), np = (inv.payments || []).length;
  var msg = 'Rechnung ' + inv.nr + ' für ' + inv.name + ' (' + eur(inv.total) + ') wirklich löschen?\n\n'
    + (np ? (np === 1 ? 'Die Zahlung' : 'Die ' + np + ' Zahlungen') + ' (' + eur(paid) + ') dazu ' + (np === 1 ? 'wird' : 'werden') + ' ebenfalls gelöscht und ' + (np === 1 ? 'fehlt' : 'fehlen') + ' dann in Statistik und Zahlungen.\n\n' : '')
    + 'Bereits versendete Rechnungen müssen aus steuerlichen Gründen aufbewahrt werden. Lösche nur Testrechnungen oder Fehlerfassungen.';
  if (!await kaConfirm(msg)) return;
  invoices = invoices.filter(function (i) { return i !== inv; });
  persist(); closeModal('modal-invview'); renderInvoices();
  if (document.getElementById('tab-zahlungen') && document.getElementById('tab-zahlungen').classList.contains('active')) renderZahlungen();
  if (document.getElementById('tab-statistik') && document.getElementById('tab-statistik').classList.contains('active')) renderStat();
  if (document.getElementById('tab-start').classList.contains('active')) renderHome();
  if (curP && document.getElementById('modal-akte').classList.contains('active')) renderVerlauf();
}
var payCur = null;
function payFill(art, amount, date, titel, edit) {
  /* Arten, die es nicht mehr zur Auswahl gibt (z. B. „Bar“), erscheinen nur beim Bearbeiten der betreffenden alten Zahlung */
  var sel = document.getElementById('pay-art'); [].slice.call(sel.querySelectorAll('option[data-alt]')).forEach(function (o) { o.remove(); });
  if (![].some.call(sel.options, function (o) { return o.text === art; })) { var alt = mk('option', '', art); alt.setAttribute('data-alt', '1'); sel.appendChild(alt); }
  sel.value = art; document.getElementById('pay-betrag').value = nf(amount); document.getElementById('pay-datum').value = date;
  document.getElementById('pay-title').textContent = titel; document.getElementById('pay-del').style.display = edit ? '' : 'none';
  openModal('modal-pay');
}
function openPay() {
  var inv = invCur(); if (!inv) return; payCur = null;
  payFill('Überweisung', Math.max(0, inv.total - paidSum(inv)), iso(new Date()), 'Zahlung erfassen', false);
}
/* Vorhandene Zahlung ändern oder löschen; ref = Eintrag in inv.payments, ohne ref = alter Vermerk "bezahlt" */
function openPayEdit(invId, ref) {
  viewInvId = invId; var inv = invCur(); if (!inv) return;
  payCur = ref ? { ref: ref } : { legacy: true };
  payFill(ref ? ref.art : 'Überweisung', ref ? ref.amount : inv.total, ref ? ref.date : inv.date, 'Zahlung bearbeiten', true);
}
function payRefresh(inv, openView) {
  renderInvoices();
  if (openView || document.getElementById('modal-invview').classList.contains('active')) viewInvoice(inv.id);
  ['zahlungen', 'statistik'].forEach(function (t) { var el = document.getElementById('tab-' + t); if (el && el.classList.contains('active') && typeof window[TAB_RENDER[t]] === 'function') window[TAB_RENDER[t]](); });
  if (document.getElementById('tab-start').classList.contains('active')) renderHome();
  try { renderPatients(); } catch (x) {}
  if (curP && document.getElementById('modal-akte').classList.contains('active')) { renderVerlauf(); }
}
function savePay() {
  var inv = invCur(); if (!inv) return;
  var amount = r2(numIn(document.getElementById('pay-betrag').value)), date = document.getElementById('pay-datum').value, art = document.getElementById('pay-art').value;
  if (amount <= 0 || !date) { alert('Bitte Betrag und Datum angeben.'); return; }
  if (payCur && payCur.ref) { payCur.ref.art = art; payCur.ref.amount = amount; payCur.ref.date = date; }
  else if (payCur && payCur.legacy) { inv.paid = false; inv.payments = (inv.payments || []).concat([{ nr: nextPayNr(date), art: art, amount: amount, date: date }]); }
  else inv.payments = (inv.payments || []).concat([{ nr: nextPayNr(date), art: art, amount: amount, date: date }]);
  var wasEdit = !!payCur; payCur = null;
  persist(); closeModal('modal-pay'); payRefresh(inv, !wasEdit);
}
async function deletePay() {
  var inv = invCur(); if (!inv || !payCur) return;
  if (!await kaConfirm('Diese Zahlung löschen? Die Rechnung gilt danach wieder als offen bzw. teilbezahlt.')) return;
  if (payCur.ref) inv.payments = (inv.payments || []).filter(function (x) { return x !== payCur.ref; }); else inv.paid = false;
  payCur = null; persist(); closeModal('modal-pay'); payRefresh(inv, false);
}
/* Zahlungen unter der Rechnung (nur am Bildschirm) */
function invPayBlock(inv) {
  var w = mk('div', 'no-print'), pays = inv.payments || []; if (!pays.length && !inv.paid) return w;
  w.style.cssText = 'margin-top:16px; padding-top:10px; border-top:1px dashed #cbd5e1; font-size:13px; color:#334155;';
  var h = mk('b', '', 'Zahlungen'); h.style.cssText = 'display:block; margin-bottom:4px;'; w.appendChild(h);
  var line = function (txt, fn) {
    var r = mk('div'); r.style.cssText = 'display:flex; align-items:center; gap:8px; padding:3px 0;'; var t = mk('span', '', txt); t.style.flex = '1'; t.style.cursor = 'pointer'; t.onclick = fn; r.appendChild(t);
    var b = mk('button', 'x-btn ra-pen'); b.type = 'button'; b.title = 'Zahlung bearbeiten'; b.setAttribute('aria-label', 'Zahlung bearbeiten'); b.innerHTML = tvSvg('pen'); b.firstChild.style.cssText = 'width:16px;height:16px;'; b.onclick = fn; r.appendChild(b); w.appendChild(r);
  };
  if (pays.length) pays.forEach(function (x) { line(fmtD(x.date) + ' · ' + x.art + ' · ' + eur(x.amount), function () { openPayEdit(inv.id, x); }); });
  else line('Als bezahlt vermerkt (' + eur(inv.total) + ')', function () { openPayEdit(inv.id, null); });
  return w;
}
