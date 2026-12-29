/* ===== GOÄ: Festpreis bleibt, der Steigerungsfaktor wird daraus zurückgerechnet (Punktwert 5,82873 Cent) ===== */
var GOAE_PW = 0.0582873;
/* Auswahl belegter GOÄ-Nummern (Gebührenverzeichnis; BÄK GOÄ-Ratgeber „Faltenunterspritzung“, DÄ 2022;119(13):A 584). Nur Vorschläge, die Zuordnung trifft der Arzt. */
var GOAE_VORSCHLAEGE = [
  { nr: '1', pkt: 80, text: 'Beratung', hint: 'Neben Leistungen der Abschnitte C bis O im Behandlungsfall nur einmal berechnungsfähig.' },
  { nr: '3', pkt: 150, text: 'Eingehende Beratung, mindestens 10 Minuten', hint: 'Nur als einzige Leistung oder zusammen mit einer Untersuchung nach Nr. 5, 6, 7, 8, 800 oder 801.' },
  { nr: '5', pkt: 80, text: 'Symptombezogene Untersuchung', hint: 'Laut BÄK neben der Faltenunterspritzung berechnungsfähig, wenn erbracht.' },
  { nr: '7', pkt: 160, text: 'Vollständige Untersuchung des gesamten Hautorgans', hint: 'Umfasst Haut, Hautanhangsgebilde und sichtbare Schleimhäute.' },
  { nr: '252', pkt: 40, text: 'Injektion, subkutan, submukös, intrakutan oder intramuskulär', hint: '' },
  { nr: '267', pkt: 80, text: 'Medikamentöse Infiltrationsbehandlung im Bereich einer Körperregion, je Sitzung', hint: 'Laut BÄK für Botulinumtoxin oder Hyaluronsäure, wenn eine Seite bzw. eine Region behandelt wird (z. B. eine Wange). Nur eine der Nrn. 267/268 je Sitzung.' },
  { nr: '271', pkt: 120, text: 'Intravenöse Infusion (ggf. auch in ein Reservoir), bis zu 30 Minuten Dauer', hint: 'Je Gefäßzugang einmal, insgesamt höchstens zweimal je Behandlungstag. Nicht neben Nr. 272 (Zeitraum zählt).' },
  { nr: '272', pkt: 180, text: 'Intravenöse Infusion (ggf. auch in ein Reservoir), von mehr als 30 Minuten Dauer', hint: 'Je Gefäßzugang einmal, insgesamt höchstens zweimal je Behandlungstag. Nicht neben Nr. 271 zur selben Zeit.' },
  { nr: '268', pkt: 130, text: 'Medikamentöse Infiltrationsbehandlung im Bereich mehrerer Körperregionen (auch eine Körperregion beidseitig), je Sitzung', hint: 'Laut BÄK, wenn über die Mittellinie oder beidseitig behandelt wird (ganze Stirn, ganzes Kinn, beide Wangen). Nicht neben Nr. 267.' }
];
/* Standard-Vorschlag je Leistung (nach dem Namen). Nur für Leistungen mit belegter Nummer: Botulinumtoxin und Hyaluronsäure (BÄK-Ratgeber Faltenunterspritzung, DÄ 2022;119(13):A 584) und intravenöse Infusionen (Nrn. 271/272).
   Für alle anderen Leistungen gibt es hier bewusst keinen Vorschlag: Eine Analogbewertung nach § 6 Abs. 2 GOÄ entscheidet der Arzt (Verzeichnis der analogen Bewertungen der Bundesärztekammer). */
function goaeStandardFor(name) {
  var n = String(name || '').toLowerCase();
  if (/jede weitere zone/.test(n)) return { nrs: [], hint: 'Je Sitzung ist nur eine der Nrn. 267/268 berechnungsfähig. Für weitere Zonen gibt es keine zusätzliche Position (BÄK). Bitte bei der Hauptleistung ansetzen.' };
  if (/1 zone/.test(n) && /neuromodulator|botox|botulinum/.test(n)) return { nrs: ['267'], hint: 'Eine Körperregion, eine Seite: Nr. 267 (BÄK-Ratgeber Faltenunterspritzung). Beidseitig: Nr. 268.' };
  if (/neuromodulator|botox|botulinum|bruxismus|masseter|jawline|platysma|nefertiti|trap-tox|barbie|hyperhidrosis/.test(n)) return { nrs: ['268'], hint: 'Mehrere Körperregionen oder beidseitig: Nr. 268 (BÄK-Ratgeber Faltenunterspritzung). Bei nur einer Seite/Region: Nr. 267.' + (/hyperhidrosis/.test(n) ? ' Bei medizinischer Indikation bitte Abrechnung und Begründung prüfen.' : '') };
  if (/hyaluron|lip-flip|filler/.test(n) && !/hylase|hyaluronidase/.test(n)) return { nrs: ['267'], hint: 'Eine Region/Seite: Nr. 267. Beidseitig oder mehrere Regionen (z. B. beide Wangen): Nr. 268 (BÄK-Ratgeber Faltenunterspritzung). Das Präparat als Auslage nach § 10 GOÄ.' };
  if (/infusion/.test(n)) return { nrs: ['272'], hint: 'Infusion länger als 30 Minuten: Nr. 272, bis 30 Minuten: Nr. 271. Nur bei medizinischer Begründung; das Präparat als Auslage nach § 10 GOÄ.' };
  return null;
}
function lsGoaeSuggest() {
  var name = (document.getElementById('ls-name') || {}).value || '', g = goaeStandardFor(name), h = document.getElementById('ls-goae-hint');
  var say = function (t) { if (h) h.textContent = t; };
  if (!g) { say('Für „' + (name || 'diese Leistung') + '“ gibt es keinen belegten Standard. Mögliche Analogbewertung nach § 6 Abs. 2 GOÄ: im Verzeichnis der analogen Bewertungen der Bundesärztekammer nachsehen und die Position von Hand eintragen („+ Eigene“, Haken A).'); return; }
  if (!g.nrs.length) { say(g.hint); return; }
  LS_POS = g.nrs.map(function (nr) { var v = GOAE_VORSCHLAEGE.filter(function (x) { return x.nr === nr; })[0]; return { nr: v.nr, pkt: v.pkt, text: v.text, analog: false }; });
  say('Vorschlag (bitte fachlich prüfen): ' + g.hint);
  var bx = document.getElementById('ls-goae-box'); if (bx) bx.open = true; lsPosRender(); lsFaktorInfo();
}
function goaeFaktor(bruttoEinzel, rate, pkt) { var net = (+bruttoEinzel || 0) / (1 + (+rate || 0) / 100); return pkt > 0 ? Math.round(net / (pkt * GOAE_PW) * 10000) / 10000 : 0; }
function goaeFx(f) { return String(f).replace('.', ','); }
/* GOÄ-Positionen einer Leistung (ältere Leistungen mit nur einer Nummer werden übernommen) */
function lsGoaePos(k) { return k ? (k.goaePos || (k.goae ? [{ nr: k.goae, pkt: k.pkt, text: k.goaeText || '', analog: !!k.analog }] : [])) : []; }
/* Faktor mit 4 Nachkommastellen: (Netto-Festpreis − Präparat) / (Summe Punkte × Punktwert).
   Jede Zeile wird auf Cent gerundet; damit die Summe exakt dem Festpreis entspricht, gleicht die App den Restcent
   über die letzte bzw. vorletzte Position aus (eigener Faktor, weicht nur in der 4. Nachkommastelle ab). */
function goaeR4(x) { return Math.round(x * 10000) / 10000; }
function goaeCalc(pos, auslageNet, bruttoEinzel, rate) {
  var m = 1 + (+rate || 0) / 100, ziel = r2(+bruttoEinzel || 0), sp = 0, au = +auslageNet || 0, ab = r2(au * m);
  pos.forEach(function (p) { sp += +p.pkt || 0; });
  if (!(sp > 0)) return null;
  var f0 = goaeR4(((+bruttoEinzel || 0) / m - au) / (sp * GOAE_PW));
  var parts = pos.map(function (p) { return Object.assign({}, p, { f: f0, netto: r2((+p.pkt || 0) * GOAE_PW * f0) }); });
  var sumB = function (ps) { return r2(ps.reduce(function (s0, p) { return s0 + r2(p.netto * m); }, 0) + ab); };
  if (Math.abs(sumB(parts) - ziel) >= 0.005 && f0 > 0) {
    var li = parts.length - 1, lj = parts.length - 2, cand = [];
    for (var x = -4; x <= 4; x++) for (var y = (lj >= 0 ? -4 : 0); y <= (lj >= 0 ? 4 : 0); y++) if (x || y) cand.push([x, y]);
    cand.sort(function (u, v) { return (Math.abs(u[0]) + Math.abs(u[1])) - (Math.abs(v[0]) + Math.abs(v[1])); });
    for (var c = 0; c < cand.length; c++) {
      var ps = parts.slice(), ok = true;
      [[li, cand[c][0]], [lj, cand[c][1]]].forEach(function (q) {
        if (!ok || !q[1] || q[0] < 0) return;
        var p = ps[q[0]], n = r2(p.netto + q[1] / 100), f = goaeR4(n / ((+p.pkt || 0) * GOAE_PW));
        if (!(f > 0) || r2((+p.pkt || 0) * GOAE_PW * f) !== n) { ok = false; return; }
        ps[q[0]] = Object.assign({}, p, { f: f, netto: n });
      });
      if (ok && Math.abs(sumB(ps) - ziel) < 0.005) { parts = ps; break; }
    }
  }
  return { f: f0, parts: parts, auslageNet: au, brutto: sumB(parts) };
}
function goaeLine(g, itemText) {
  if (!g || !g.nr) return '';
  return 'GOÄ ' + (g.analog ? 'A ' + g.nr + ' (entsprechend Nr. ' + g.nr + ')' : 'Nr. ' + g.nr) + (g.text && g.text !== itemText ? ', ' + g.text : '') + (g.pkt ? ' · ' + g.pkt + ' Punkte' : '') + ' · Faktor ' + goaeFx(g.faktor) + (g.gebuehr != null ? ' · Gebühr ' + nf(g.gebuehr) + ' €' : '') + (g.begr ? ' · Begründung: ' + g.begr : '');
}
/* Rechnungszeile einer Leistung mit GOÄ in GOÄ-Positionen und Auslage aufteilen; null = keine GOÄ, 'err' = Präparat nicht durch den Preis gedeckt */
function goaeExpand(it) {
  var k = (settings.katalog || []).filter(function (x) { return x.name.trim().toLowerCase() === String(it.text || '').trim().toLowerCase(); })[0];
  var pos = lsGoaePos(k); if (!pos.length) return null;
  var c = goaeCalc(pos, k.auslageNet, it.price, it.rate); if (!c || c.f <= 0) return 'err';
  var m = 1 + (+it.rate || 0) / 100, out = [];
  c.parts.forEach(function (p, j) {
    var br = r2(p.netto * m);
    out.push({ text: p.text || ('GOÄ Nr. ' + p.nr), qty: it.qty, price: br, amount: r2(it.qty * br), rate: it.rate, datum: it.datum, note: j === 0 ? 'Behandlung: ' + it.text + (it.note ? '\n' + it.note : '') : '', goae: { nr: p.nr, analog: !!p.analog, text: p.text || '', pkt: +p.pkt, faktor: p.f, gebuehr: p.netto, begr: k.begr || '' } });
  });
  if (c.auslageNet > 0) { var ab = r2(c.auslageNet * m); out.push({ text: 'Auslage nach § 10 GOÄ: ' + (k.auslageText || 'Präparat'), qty: it.qty, price: ab, amount: r2(it.qty * ab), rate: it.rate, datum: it.datum, note: '', auslage: true }); }
  return out;
}
function goaeNote(inv) {
  if (!(inv.items || []).some(function (i) { return i.goae; })) return '';
  return 'Abrechnung nach der Gebührenordnung für Ärzte (GOÄ), Punktwert 5,82873 Cent. Leistungen auf Verlangen (§ 1 Abs. 2 Satz 2 GOÄ).' + ((inv.items || []).some(function (i) { return i.auslage; }) ? ' Auslagen (Präparate) nach § 10 GOÄ gesondert ausgewiesen.' : '') + (inv.honorarVom ? ' Steigerungsfaktor gemäß Honorarvereinbarung nach § 2 GOÄ vom ' + inv.honorarVom + '.' : '');
}
/* ---- Leistungsfenster: GOÄ-Positionen bearbeiten ---- */
var LS_POS = [];
function lsPosRender() {
  var box = document.getElementById('ls-goae-list'); if (!box) return; box.innerHTML = '';
  if (!LS_POS.length) box.appendChild(mk('div', 'hm-empty', 'Noch keine GOÄ-Position. Aus der Liste wählen oder eigene hinzufügen.'));
  LS_POS.forEach(function (p, i) {
    var row = mk('div'); row.style.cssText = 'display:grid; grid-template-columns:30px 64px 64px 1fr auto; gap:6px; align-items:center; margin-bottom:6px;';
    var del = mk('button', 'btn btn-del btn-ico'); del.type = 'button'; del.title = 'Position entfernen'; del.setAttribute('aria-label', del.title);
    del.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
    del.onclick = function () { LS_POS.splice(i, 1); lsPosRender(); lsFaktorInfo(); };
    var inp = function (key, ph) { var e = mk('input', 'form-control'); e.type = 'text'; e.placeholder = ph; e.value = p[key] == null ? '' : String(p[key]).replace('.', ','); e.setAttribute('aria-label', ph); e.oninput = function () { p[key] = key === 'pkt' ? numIn(e.value) : e.value.trim(); lsFaktorInfo(); }; return e; };
    var nr = inp('nr', 'Nr.'), pk = inp('pkt', 'Punkte'), tx = inp('text', 'Bezeichnung laut GOÄ'); pk.inputMode = 'decimal';
    var al = mk('label'); al.title = 'Analog berechnet (§ 6 Abs. 2 GOÄ)'; al.style.cssText = 'font-size:12px; display:flex; gap:3px; align-items:center; white-space:nowrap;';
    var cb = mk('input'); cb.type = 'checkbox'; cb.checked = !!p.analog; cb.onchange = function () { p.analog = cb.checked; }; al.appendChild(cb); al.appendChild(document.createTextNode('A'));
    [del, nr, pk, tx, al].forEach(function (x) { row.appendChild(x); }); box.appendChild(row);
  });
}
function lsGoaeAdd(v) {
  var g = GOAE_VORSCHLAEGE.filter(function (x) { return x.nr === v; })[0], h = document.getElementById('ls-goae-hint');
  LS_POS.push(g ? { nr: g.nr, pkt: g.pkt, text: g.text, analog: false } : { nr: '', pkt: '', text: '', analog: false });
  if (h) h.textContent = g && g.hint ? 'Hinweis zu Nr. ' + g.nr + ': ' + g.hint : '';
  var bx = document.getElementById('ls-goae-box'); if (bx) bx.open = true;
  lsPosRender(); lsFaktorInfo();
}
function lsGoaePick(v) { if (v) lsGoaeAdd(v); var s = document.getElementById('ls-goae-pick'); if (s) s.value = ''; }
function lsFaktorInfo() {
  var el = document.getElementById('ls-faktor'); if (!el) return;
  var pos = LS_POS.filter(function (p) { return p.nr && +p.pkt > 0; }), pr = numIn(document.getElementById('ls-price').value), rt = parseInt(document.getElementById('ls-rate').value, 10), au = numIn(document.getElementById('ls-ausl').value);
  if (!pos.length || !(pr > 0)) { el.textContent = 'Mit GOÄ-Positionen (Nummer und Punkte) und Preis wird der Steigerungsfaktor berechnet.'; el.style.color = '#64748b'; return; }
  var c = goaeCalc(pos, au, pr, rt);
  if (!c || c.f <= 0) { el.textContent = 'Das Präparat kostet mehr als der Preis netto. So ist keine Abrechnung möglich.'; el.style.color = '#b91c1c'; return; }
  var nrs = pos.map(function (p) { return String(p.nr); }), t = 'Faktor ' + goaeFx(c.f) + ': ' + c.parts.map(function (p) { return 'Nr. ' + p.nr + ' ' + nf(p.netto) + ' €' + (p.f !== c.f ? ' (Faktor ' + goaeFx(p.f) + ' für den exakten Festpreis)' : ''); }).join(', ') + (c.auslageNet > 0 ? ', Präparat ' + nf(c.auslageNet) + ' €' : '') + ' (netto). Rechnung brutto ' + nf(c.brutto) + ' €' + (Math.abs(c.brutto - pr) >= 0.005 ? ' statt ' + nf(pr) + ' € (Rundung)' : '') + '.';
  if (c.f > 3.5) t += ' Über dem Höchstsatz 3,5: nur mit Honorarvereinbarung.'; else if (c.f > 2.3) t += ' Über dem Schwellenwert 2,3.';
  if (nrs.indexOf('3') >= 0 && nrs.some(function (n) { return n !== '3' && ['5', '6', '7', '8', '800', '801'].indexOf(n) < 0; })) t += ' Achtung: Nr. 3 ist nur allein oder mit einer Untersuchung (Nr. 5, 6, 7, 8, 800, 801) berechnungsfähig.';
  if (nrs.indexOf('267') >= 0 && nrs.indexOf('268') >= 0) t += ' Achtung: Nr. 267 und 268 nicht nebeneinander.';
  el.textContent = t; el.style.color = c.f > 3.5 ? '#b45309' : '#166534';
}
function openLeist(i) {
  lsIdx = i; var k = i >= 0 ? settings.katalog[i] : null;
  document.getElementById('ls-title').textContent = k ? 'Leistung bearbeiten' : 'Neue Leistung';
  document.getElementById('ls-name').value = k ? k.name : '';
  document.getElementById('ls-price').value = k ? nf(k.price) : '';
  document.getElementById('ls-rate').value = k ? String(k.rate) : '19';
  LS_POS = lsGoaePos(k).map(function (p) { return Object.assign({}, p); });
  document.getElementById('ls-ausl-text').value = k && k.auslageText || ''; document.getElementById('ls-ausl').value = k && k.auslageNet ? nf(k.auslageNet) : ''; document.getElementById('ls-begr').value = k && k.begr || '';
  document.getElementById('ls-goae-box').open = LS_POS.length > 0; lsPosRender(); lsFaktorInfo();
  var gp = document.getElementById('ls-goae-pick'); gp.innerHTML = ''; var g0 = mk('option', '', '+ Nummer aus der Liste hinzufügen …'); g0.value = ''; gp.appendChild(g0);
  GOAE_VORSCHLAEGE.forEach(function (g) { var o = mk('option', '', 'Nr. ' + g.nr + ' · ' + g.pkt + ' Punkte · ' + g.text); o.value = g.nr; gp.appendChild(o); });
  document.getElementById('ls-goae-hint').textContent = '';
  var ks = document.getElementById('ls-kat'); ks.innerHTML = ''; var o0 = mk('option', '', 'Keine Kategorie'); o0.value = ''; ks.appendChild(o0);
  ensureLKats().forEach(function (c) { var o = mk('option', '', c.name); o.value = c.id; ks.appendChild(o); });
  ks.value = k ? (k.kat || '') : ''; document.getElementById('ls-dauer').value = k && k.dauer ? k.dauer : '';
  document.getElementById('ls-del').style.display = k ? '' : 'none'; document.getElementById('ls-cp').style.display = k ? 'inline-block' : 'none';
  var vb = document.getElementById('ls-vorl'); vb.innerHTML = '';
  if (!templates.length) vb.appendChild(mk('div', 'hm-empty', 'Noch keine Vorlagen hochgeladen.'));
  templates.forEach(function (t) {
    var l = document.createElement('label'); l.className = 'tm-chk'; l.style.fontWeight = '400';
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.value = t.id; cb.checked = !!(k && (k.vorlagen || []).indexOf(t.id) >= 0);
    l.appendChild(cb); l.appendChild(document.createTextNode(' ' + t.name + ' (' + katOf(t) + ')')); vb.appendChild(l);
  });
  openModal('modal-leist');
}
function saveLeist() {
  var name = document.getElementById('ls-name').value.trim(), price = r2(numIn(document.getElementById('ls-price').value)), rate = parseInt(document.getElementById('ls-rate').value, 10);
  if (!name) { alert('Bitte eine Bezeichnung eingeben.'); return; }
  if (price <= 0) { alert('Bitte einen Preis größer als 0 eingeben.'); return; }
  if (settings.katalog.some(function (k, j) { return j !== lsIdx && k.name.trim().toLowerCase() === name.toLowerCase(); })) { alert('Eine Leistung mit dieser Bezeichnung gibt es schon.'); return; }
  var k = { name: name, price: price, rate: rate, kat: document.getElementById('ls-kat').value || (function () { var g = katGuessLeist(name), c = ensureLKats().filter(function (x) { return x.name === g; })[0]; return c ? c.id : undefined; })(), dauer: parseInt(document.getElementById('ls-dauer').value, 10) || undefined, id: lsIdx >= 0 ? settings.katalog[lsIdx].id : 0, vorlagen: [].slice.call(document.querySelectorAll('#ls-vorl input:checked')).map(function (c) { return c.value; }) };
  var gpos = LS_POS.filter(function (p) { return String(p.nr || '').trim() || +p.pkt > 0; });
  if (gpos.some(function (p) { return !String(p.nr || '').trim() || !(+p.pkt > 0); })) { alert('Bitte bei jeder GOÄ-Position Nummer und Punktzahl eingeben.'); return; }
  var ausl = r2(numIn(document.getElementById('ls-ausl').value));
  if (gpos.length) {
    var gc = goaeCalc(gpos, ausl, price, rate); if (!gc || gc.f <= 0) { alert('Das Präparat kostet mehr als der Preis netto. Bitte Preis oder Präparatkosten prüfen.'); return; }
    k.goaePos = gpos.map(function (p) { return { nr: String(p.nr).trim(), pkt: +p.pkt, text: String(p.text || '').trim(), analog: !!p.analog }; });
    k.auslageText = document.getElementById('ls-ausl-text').value.trim(); k.auslageNet = ausl > 0 ? ausl : 0; k.begr = document.getElementById('ls-begr').value.trim();
  }
  if (lsIdx >= 0) settings.katalog[lsIdx] = k; else settings.katalog.push(k);
  lsEnsureIds(); persist(); refreshLeistungen(); renderLeist(); closeModal('modal-leist');
}
async function deleteLeist() {
  if (lsIdx < 0 || !await kaConfirm('Leistung "' + settings.katalog[lsIdx].name + '" löschen? Bestehende Rechnungen bleiben unverändert.')) return;
  settings.katalog.splice(lsIdx, 1);
  persist(); refreshLeistungen(); renderLeist(); closeModal('modal-leist');
}
function openSettings() {
  var m = { 's-steuernr': 'steuernr', 's-ustid': 'ustid', 's-inhaber': 'inhaber', 's-bank': 'bank', 's-bic': 'bic', 's-iban': 'iban', 's-paypal': 'paypal', 's-hinweis': 'hinweis', 's-zahlung': 'zahlung', 's-ustva': 'ustva', 's-ziel': 'zahlungsziel', 's-mailurl': 'mailUrl', 's-mailtoken': 'mailToken' };
  Object.keys(m).forEach(function (id) { document.getElementById(id).value = settings[m[id]] || ''; });
  document.getElementById('s-remdays').value = settings.remDays == null ? '' : settings.remDays;
  document.getElementById('s-autobest').checked = !!settings.autoBest; try { mailQRender(); } catch (x) {}
  if (!settings.ustva) document.getElementById('s-ustva').value = 'quartal'; if (!settings.zahlungsziel) document.getElementById('s-ziel').value = '14';
  alUi();
}
function saveSettings() {
  var m = { 's-steuernr': 'steuernr', 's-ustid': 'ustid', 's-inhaber': 'inhaber', 's-bank': 'bank', 's-bic': 'bic', 's-iban': 'iban', 's-paypal': 'paypal', 's-hinweis': 'hinweis', 's-zahlung': 'zahlung', 's-ustva': 'ustva', 's-ziel': 'zahlungsziel', 's-mailurl': 'mailUrl', 's-mailtoken': 'mailToken' };
  Object.keys(m).forEach(function (id) { settings[m[id]] = document.getElementById(id).value.trim(); });
  var rd = document.getElementById('s-remdays').value.trim();
  if (/^\d{1,2}$/.test(rd)) settings.remDays = Math.min(30, +rd); else delete settings.remDays;
  settings.autoBest = document.getElementById('s-autobest').checked;
  persist(); refreshLeistungen();
  var sb = document.getElementById('s-save'); if (sb) { sb.textContent = 'Gespeichert ✓'; setTimeout(function () { sb.textContent = 'Speichern'; }, 1800); }
}
var invPayArt = '', invPayAuto = true;
function setInvPay(art) {
  invPayArt = art;
  [].forEach.call(document.querySelectorAll('#inv-payseg button'), function (b) { b.className = b.getAttribute('data-art') === art ? 'on' : ''; });
  document.getElementById('inv-paybox').style.display = art ? 'grid' : 'none';
  if (art) { if (!document.getElementById('inv-paydatum').value) document.getElementById('inv-paydatum').value = document.getElementById('inv-datum').value || iso(new Date()); invPayAuto = true; syncInvPay(); }
}
function syncInvPay() { if (invPayArt && invPayAuto) document.getElementById('inv-paybetrag').value = nf(invTotal()); }
function updZeroInfo() {
  var z = invRows.some(function (r) { return String(r.rate) === '0'; }), el = document.getElementById('inv-0info');
  el.style.display = z ? 'block' : 'none';
  if (z) el.textContent = settings.hinweis ? 'Bei 0 % wird automatisch dieser Hinweis in die Rechnung eingefügt: ' + settings.hinweis : 'Bei 0 % fehlt noch der Standardhinweis. Trage ihn im Menü Praxis unter Praxisdaten ein, sonst steht kein Hinweis in der Rechnung.';
}
function nextPayNr(date) {
  var yr = String(date).slice(0, 4), seq = 0;
  invoices.forEach(function (i) { (i.payments || []).forEach(function (p) { var m = /^B(\d{4})-(\d+)$/.exec(p.nr); if (m && m[1] === yr) seq = Math.max(seq, parseInt(m[2], 10)); }); });
  return 'B' + yr + '-' + String(seq + 1).padStart(5, '0');
}
function newRow(type) { return type === 'rabatt' ? { type: 'rabatt', text: 'Rabatt', pct: '', rate: '19' } : { type: 'pos', text: '', qty: '1', price: '', rate: '19', datum: '', note: '', rab: '', rabText: 'Rabatt' }; }
var invEdit = null, invMode = 'rechnung', invTab = 'rechnung', invKeepMode = false;
var DRAFT = { kv: { name: 'Kostenvoranschlag', kopf: 'KOSTENVORANSCHLAG', datei: 'Kostenvoranschlag', neu: 'Kostenvoranschlag erstellen', liste: 'Kostenvoranschläge' }, test: { name: 'Test-Rechnung', kopf: 'RECHNUNG', datei: 'Test-Rechnung', neu: 'Test-Rechnung erstellen', liste: 'Test-Rechnungen' } };
function invCur() { return invoices.concat(entw).filter(function (i) { return i.id === viewInvId; })[0]; }
function invIsDraft(inv) { return !!(inv && inv.kind); }
function invEditUi(on) {
  var dr = DRAFT[invMode], nm = dr ? dr.name : 'Rechnung';
  var kindSelect = document.getElementById('inv-document-kind');
  kindSelect.innerHTML = invMode === 'test' ? '<option value="test">Test-Rechnung</option>' : '<option value="rechnung">Rechnung</option><option value="kv">Kostenvoranschlag (KV)</option>';
  kindSelect.value = invMode; kindSelect.disabled = !!on || invMode === 'test';
  document.getElementById('inv-title').textContent = on ? nm + ' bearbeiten' : dr ? dr.neu : 'Rechnung erstellen';
  document.getElementById('inv-savebtn').textContent = on ? 'Speichern' : dr ? nm + ' erstellen' : 'Rechnung erstellen';
  var hidePay = on || !!dr;
  ['inv-payh', 'inv-payseg', 'inv-paybox'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.display = hidePay ? 'none' : (id === 'inv-paybox' ? (invPayArt ? 'grid' : 'none') : ''); });
  var zw = document.getElementById('iv-zahlwrap'); if (zw) zw.style.display = dr ? 'none' : '';
}
/* Bestehende Rechnung ändern: Nummer und Zahlungen bleiben erhalten */
/* Fortlaufende Rechnungsnummer JJJJ-NNNNN */
function invNextNr(datum) {
  var yr = String(datum).slice(0, 4), seq = 0;
  invoices.forEach(function (i) { var m = /^(?:RE-)?(\d{4})-(\d+)$/.exec(i.nr); if (m && m[1] === yr) seq = Math.max(seq, parseInt(m[2], 10)); });
  return yr + '-' + String(seq + 1).padStart(5, '0');
}
/* Ausgestellte Rechnungen sind unveränderlich, sobald sie versendet, bezahlt oder storniert sind (GoBD). Korrektur nur über Storno und neue Rechnung. */
function invLocked(inv) {
  if (!inv || invIsDraft(inv)) return '';
  if (inv.stornoFor) return 'eine Stornorechnung';
  if (inv.storniert) return 'storniert';
  if (inv.sentAt) return 'versendet';
  if ((inv.payments || []).length || inv.paid) return 'bezahlt';
  return '';
}
function invIsLastNr(inv) { var m = /^(?:RE-)?(\d{4})-(\d+)$/.exec(inv.nr || ''); return !!m && invNextNr(m[1] + '-01-01') === m[1] + '-' + String(parseInt(m[2], 10) + 1).padStart(5, '0'); }
/* Storno: eigene Stornorechnung mit neuer Nummer und negativen Beträgen, Original wird als storniert markiert */
function stornoInvoice(inv) {
  if (!inv || invIsDraft(inv) || inv.storniert || inv.stornoFor) return null;
  var today = iso(new Date()), s = JSON.parse(JSON.stringify(inv));
  s.id = newId(); s.nr = invNextNr(today); s.date = today; s.payments = []; s.paid = false; s.sentAt = null; s.storniert = false; s.stornoRef = '';
  s.items = (s.items || []).map(function (it) { return Object.assign({}, it, { price: -(+it.price || 0), amount: -(+it.amount || 0) }); });
  s.total = r2(-inv.total); s.stornoFor = inv.nr; s.showQr = false; s.zahlung = '';
  s.vortext = 'Stornorechnung zu Rechnung ' + inv.nr + ' vom ' + fmtD(inv.date) + '. Die Rechnung ist damit aufgehoben.';
  invoices.push(s); inv.storniert = true; inv.stornoRef = s.nr;
  var p = patients.filter(function (x) { return x.id === inv.pid; })[0];
  if (p) p.log = (p.log || []).concat([{ ts: Date.now(), type: 'notiz', text: 'Rechnung ' + inv.nr + ' storniert (Stornorechnung ' + s.nr + ')' }]);
  persist(); return s;
}
async function stornoAsk(inv, korr, vorab) {
  var paid = paidSum(inv);
  var msg = (vorab ? vorab + '\n\n' : '') + 'Rechnung ' + inv.nr + ' stornieren?\n\nEs entsteht eine Stornorechnung mit eigener Nummer, die Rechnung bleibt als storniert erhalten.'
    + (paid > 0 ? '\n\nBereits erfasste Zahlungen (' + eur(paid) + ') bleiben bei dieser Rechnung. Eine Erstattung oder Verrechnung bitte gesondert vermerken.' : '')
    + (korr ? '\n\nDanach öffnet sich eine neue Rechnung mit denselben Angaben zum Korrigieren.' : '');
  if (!await kaConfirm(msg, { ok: korr ? 'Stornieren und korrigieren' : 'Stornieren', danger: false })) return null;
  var s = stornoInvoice(inv); if (!s) return null;
  renderInvoices();
  if (korr) { var p = patients.filter(function (x) { return x.id === inv.pid; })[0]; if (p) { closeModal('modal-invview'); invMode = 'rechnung'; openInvoice(p); fillInvForm(inv); document.getElementById('inv-datum').value = iso(new Date()); return s; } }
  viewInvoice(s.id); return s;
}
function editInvoice() {
  var inv = invCur(); if (!inv) return;
  var lk = invLocked(inv);
  if (lk === 'storniert' || lk === 'eine Stornorechnung') { alert('Diese Rechnung ist ' + lk + ' und kann nicht mehr geändert werden.'); return; }
  if (lk) { stornoAsk(inv, true, 'Rechnung ' + inv.nr + ' ist ' + lk + ' und darf nicht mehr geändert werden. Eine Korrektur geht über Storno und neue Rechnung.'); return; }
  var p = patients.filter(function (x) { return x.id === inv.pid; })[0]; if (!p) { alert('Der Patient zu dieser Rechnung wurde nicht gefunden.'); return; }
  closeModal('modal-invview'); invMode = inv.kind || 'rechnung'; invKeepMode = true; openInvoice(p); invEdit = inv; invEditUi(true); fillInvForm(inv);
}
function fillInvForm(inv) {
  var g = function (id) { return document.getElementById(id); };
  g('inv-adresse').value = inv.adresse || ''; g('inv-datum').value = inv.date || ''; g('inv-leistung').value = inv.leistung || inv.date || '';
  g('inv-vortext').value = inv.vortext || ''; g('inv-doku').value = inv.doku || ''; g('inv-zahlung').value = inv.zahlung || '';
  if (inv.eid) g('inv-termin').value = String(inv.eid);
  invRows = [];
  var c = function (v) { return String(v).replace('.', ','); };
  (inv.items || []).forEach(function (it) {
    var last = invRows[invRows.length - 1];
    var strip = function (t) { return String(t || '').replace(/\s*-[\d,.]+\s*(%|€)$/, ''); };
    if (it.rabatt && it.perPos && last && last.type === 'pos') { last.rabArt = it.art === 'eur' ? 'eur' : 'pct'; last.rab = c(it.art === 'eur' ? it.eur : it.pct); last.rabText = strip(it.text) || 'Rabatt'; return; }
    if (it.rabatt) { invRows.push({ type: 'rabatt', art: it.art === 'eur' ? 'eur' : 'pct', text: strip(it.text), pct: c(it.art === 'eur' ? it.eur : it.pct), rate: String(it.rate) }); return; }
    var dd0 = it.datum || inv.leistung || inv.date;
    invRows.push({ type: 'pos', text: it.text, qty: c(it.qty), price: c(it.price), rate: String(it.rate), datum: dd0 && dd0 !== inv.date ? dd0 : '', note: it.note || '', rab: '', rabText: 'Rabatt', goae: it.goae ? Object.assign({}, it.goae) : undefined, auslage: !!it.auslage });
  });
  g('inv-show-hint').checked = inv.showHint !== false; g('inv-show-qr').checked = inv.showQr !== false;
  renderInvRows(); ivFoldSync();
}
function openInvoiceKind(p, kind) { invMode = kind || 'rechnung'; invKeepMode = true; openInvoice(p); }
function invDocumentChanged(kind) {
  if (invEdit || invMode === 'test' || ['rechnung','kv'].indexOf(kind) < 0) return;
  invMode = kind; invEditUi(false);
}
function invoiceToKv() {
  var inv = invCur(); if (!inv || invIsDraft(inv)) return;
  var p = patients.filter(function (x) { return x.id === inv.pid; })[0]; if (!p) { alert('Der Patient wurde nicht gefunden.'); return; }
  closeModal('modal-invview'); openInvoiceKind(p, 'kv'); fillInvForm(inv);
  document.getElementById('inv-datum').value = iso(new Date());
}
function kvToInvoice() {
  var inv = invCur(); if (!inv) return;
  var p = patients.filter(function (x) { return x.id === inv.pid; })[0]; if (!p) { alert('Der Patient wurde nicht gefunden.'); return; }
  closeModal('modal-invview'); invMode = 'rechnung'; openInvoice(p); fillInvForm(inv);
  document.getElementById('inv-datum').value = iso(new Date());
}
function openInvoice(p) {
  if (!invKeepMode) invMode = 'rechnung'; invKeepMode = false;
  invP = p; invEdit = null; if (document.getElementById('inv-title')) invEditUi(false); invFixBak = null; var fu = document.getElementById('inv-fix-undo'); if (fu) fu.style.display = 'none';
  document.getElementById('inv-patient').value = p ? nameKey(p) : '';
  document.getElementById('inv-adresse').value = p && p.adresse ? p.adresse : '';
  var t = iso(new Date());
  document.getElementById('inv-datum').value = t; document.getElementById('inv-leistung').value = t;
  document.getElementById('inv-vortext').value = '';
  document.getElementById('inv-paydatum').value = ''; document.getElementById('inv-paybetrag').value = ''; setInvPay('');
  document.getElementById('inv-zahlung').value = settings.zahlung || '';
  invRows = []; invAddInit();
  document.getElementById('inv-doku').value = ''; invDokEv = null; document.getElementById('inv-doku-btn').style.display = 'none';
  fillTermine(p);
  renderInvRows();
  document.getElementById('inv-show-hint').checked = true; document.getElementById('inv-show-qr').checked = true;
  openModal('modal-inv'); ivFoldSync();
}
function fillTermine(p) {
  var sel = document.getElementById('inv-termin'); sel.innerHTML = '';
  var o0 = mk('option', '', p ? 'Keinen Termin übernehmen' : 'Erst Patient auswählen'); o0.value = ''; sel.appendChild(o0);
  if (!p) return;
  events.filter(function (e) { return eventBelongs(e, p); })
    .sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); })
    .forEach(function (e) { var o = mk('option', '', fmtTermin(e) + (e.behandlung ? ' · ' + e.behandlung : '') + (dokFilled(e) ? ' · mit Dokumentation' : '')); o.value = String(e.id); sel.appendChild(o); });
}
var invDokEv = null;
function invDokuEinfuegen() {
  var e = invDokEv; if (!e || !e.dok || !String(e.dok.rechnung || '').trim()) return;
  var ta = document.getElementById('inv-doku'), t = String(e.dok.rechnung).trim();
  if (ta.value.indexOf(t) < 0) ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + t;
}
function invTerminChanged() {
  var id = parseInt(document.getElementById('inv-termin').value, 10);
  var e = events.filter(function (x) { return x.id === id; })[0];
  if (!e) { invDokEv = null; document.getElementById('inv-doku-btn').style.display = 'none'; return; }
  document.getElementById('inv-leistung').value = e.date;
  invDokEv = e; var rb = document.getElementById('inv-doku-btn'); if (rb) rb.style.display = e.dok && String(e.dok.rechnung || '').trim() ? '' : 'none';
  /* Leistungen aus der Dokumentation (Feld „Leistungen“) haben Vorrang vor denen des Termins */
  var dl = e.dok ? String(e.dok.leist || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean) : [];
  var lst = (dl.length ? dl : evLeistungen(e)).filter(function (n) { return findKat(n); });
  if (lst.length > 1 || (lst.length === 1 && lst[0] !== e.behandlung)) {
    var f0 = invRows[0]; if (invRows.length === 1 && f0.type === 'pos' && !f0.text.trim() && !f0.price) invRows = [];
    lst.forEach(function (n) { if (invRows.some(function (r) { return r.text === n; })) return; var k = findKat(n), r = newRow('pos'); r.datum = e.date; r.text = k.name; r.price = String(k.price).replace('.', ','); r.rate = String(k.rate); invRows.push(r); });
    renderInvRows(); return;
  }
  var first = invRows[0];
  if (invRows.length === 1 && first.type === 'pos' && !first.text.trim() && !first.price) { first.text = e.behandlung || 'Beratung'; first.datum = e.date; }
  else if (!invRows.some(function (r) { return r.text === e.behandlung; })) { var r = newRow('pos'); r.datum = e.date; r.text = e.behandlung || 'Beratung'; invRows.push(r); }
  renderInvRows();
}
function invPatientChanged() {
  var v = document.getElementById('inv-patient').value.trim();
  var p = patients.filter(function (x) { return nameKey(x) === v; })[0];
  if (p) { invP = p; if (p.adresse) document.getElementById('inv-adresse').value = p.adresse; fillTermine(p); }
}
/* Gespeicherte Rabatte (Praxis → Leistungen) */
function ensureRabatte() {
  if (!Array.isArray(settings.rabatte)) settings.rabatte = [];
  if (!settings.rabSeeded) { settings.rabSeeded = true; if (!settings.rabatte.length) settings.rabatte = [{ id: newId(), name: 'Erstkunde', pct: 20 }, { id: newId(), name: 'Home Treatment', pct: 10 }]; persist(); }
  return settings.rabatte;
}
var rbIdx = -1;
function renderRabatte() {
  var box = document.getElementById('rab-box'); if (!box) return; box.innerHTML = '';
  box.appendChild(mk('div', 'hm-sec', 'Rabatte für Rechnungen'));
  var row = mk('div'); row.style.cssText = 'display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;';
  var chip = 'display:inline-flex; align-items:center; gap:7px; background:#fff; border:1px solid #cbd5e1; border-radius:16px; padding:3px 11px; font-size:13px; cursor:pointer; color:#0f172a; min-height:28px;';
  ensureRabatte().forEach(function (r, i) { var b = mk('button', '', r.name + ' -' + String(r.pct).replace('.', ',') + ' %'); b.type = 'button'; b.style.cssText = chip; b.onclick = function () { openRab(i); }; row.appendChild(b); });
  var nb = mk('button', '', '+ Rabatt'); nb.type = 'button'; nb.style.cssText = chip + 'border-style:dashed; color:#64748b; background:none;'; nb.onclick = function () { openRab(-1); }; row.appendChild(nb);
  box.appendChild(row);
}
function openRab(i) {
  rbIdx = i; var r = i >= 0 ? settings.rabatte[i] : null;
  document.getElementById('rb-title').textContent = r ? 'Rabatt bearbeiten' : 'Neuer Rabatt';
  document.getElementById('rb-name').value = r ? r.name : ''; document.getElementById('rb-pct').value = r ? String(r.pct).replace('.', ',') : '';
  document.getElementById('rb-del').style.display = r ? '' : 'none'; openModal('modal-rab');
}
function saveRab() {
  var n = document.getElementById('rb-name').value.trim(), p = numIn(document.getElementById('rb-pct').value);
  if (!n) { alert('Bitte eine Bezeichnung eingeben.'); return; }
  if (!(p > 0 && p <= 100)) { alert('Bitte einen Prozentwert zwischen 0 und 100 eingeben.'); return; }
  ensureRabatte(); if (rbIdx >= 0) { settings.rabatte[rbIdx].name = n; settings.rabatte[rbIdx].pct = p; } else settings.rabatte.push({ id: newId(), name: n, pct: p });
  persist(); closeModal('modal-rab'); renderRabatte(); renderInvRab();
}
async function deleteRab() { if (rbIdx < 0 || !await kaConfirm('Rabatt "' + settings.rabatte[rbIdx].name + '" löschen? Bestehende Rechnungen bleiben unverändert.')) return; settings.rabatte.splice(rbIdx, 1); persist(); closeModal('modal-rab'); renderRabatte(); renderInvRab(); }
function renderInvRab() {
  var box = document.getElementById('inv-rab'); if (!box) return;
  box.innerHTML = '';
  var sel = mk('select', 'form-control inv-rab-select');
  sel.setAttribute('aria-label', 'Rabatt auswählen');
  var ph = document.createElement('option'); ph.value = ''; ph.textContent = '+ Rabatt'; sel.appendChild(ph);
  ensureRabatte().forEach(function (r, index) {
    var op = document.createElement('option'); op.value = String(index);
    op.textContent = r.name + ' −' + String(r.pct).replace('.', ',') + ' %';
    sel.appendChild(op);
  });
  sel.onchange = function () {
    if (sel.value === '') return;
    var r = ensureRabatte()[Number(sel.value)];
    if (r) { var x = newRow('rabatt'); x.text = r.name; x.pct = String(r.pct).replace('.', ','); invRows.push(x); renderInvRows(); }
    sel.value = '';
  };
  box.appendChild(sel);
}
function addErstRabatt() { var r = newRow('rabatt'); r.text = 'Rabatt Erstbehandlung'; r.pct = '20'; invRows.push(r); renderInvRows(); }
function addInvRow(type) { invRows.push(newRow(type)); renderInvRows(); }
function renderInvRows() {
  renderInvRab();
  var box = document.getElementById('inv-pos'); box.innerHTML = '';
  invRows.forEach(function (r, i) {
    var isR = r.type === 'rabatt', card = mk('div', 'inv-card' + (isR ? ' rab' : '')), top = mk('div', 'ic-top'), mid = mk('div', 'ic-mid' + (isR ? ' rab' : ''));
    var a = mk('input', 'form-control'); a.type = 'text'; a.placeholder = isR ? 'Bezeichnung' : 'Leistung'; a.value = r.text;
    if (!isR) a.setAttribute('list', 't-leistung-list');
    a.oninput = function () { r.text = a.value; };
    if (!isR) a.onchange = function () { var k = findKat(a.value); if (k && !numIn(r.price)) { r.text = k.name; r.price = String(k.price).replace('.', ','); r.rate = String(k.rate); renderInvRows(); } };
    var q = mk('input', 'form-control'); q.type = 'text'; q.inputMode = 'decimal'; q.setAttribute('aria-label', isR ? 'Prozent' : 'Menge');
    var pr = null;
    if (isR) { q.value = r.pct; q.placeholder = '%'; }
    else { q.value = r.qty; q.placeholder = 'Menge'; pr = mk('input', 'form-control'); pr.type = 'text'; pr.inputMode = 'decimal'; pr.value = r.price; pr.placeholder = 'Preis €'; pr.setAttribute('aria-label', 'Preis'); }
    var rt = mk('select', 'form-control');
    ['19', '7', '0'].forEach(function (v) { var o = mk('option', '', v + ' %'); o.value = v; rt.appendChild(o); });
    rt.value = r.rate; rt.onchange = function () { r.rate = rt.value; updZeroInfo(); };
    var sum = mk('div', 'inv-amt', eurP(rowAmount(i) - posRab(i)));
    var upd = function () {
      if (isR) r.pct = q.value; else { r.qty = q.value; r.price = pr.value; }
      box.querySelectorAll('.inv-amt').forEach(function (el, k) { el.textContent = eurP(rowAmount(k) - posRab(k)); });
      document.getElementById('inv-total').textContent = eurP(invTotal()); syncInvPay();
    };
    q.oninput = upd; if (pr) pr.oninput = upd;
    var x = mk('button', 'x-btn', '×'); x.type = 'button'; x.title = 'Entfernen';
    x.onclick = function () { invRows.splice(i, 1); renderInvRows(); };
    top.appendChild(a); top.appendChild(sum); top.appendChild(x); card.appendChild(top);
    if (isR) {
      var as = mk('select', 'form-control'); [['pct', '%'], ['eur', '€']].forEach(function (o) { var op = mk('option', '', o[1]); op.value = o[0]; as.appendChild(op); }); as.value = r.art === 'eur' ? 'eur' : 'pct'; as.setAttribute('aria-label', 'Prozent oder Euro');
      q.placeholder = as.value === 'eur' ? '€' : '%'; as.onchange = function () { r.art = as.value; q.placeholder = as.value === 'eur' ? '€' : '%'; upd(); };
      mid.appendChild(q); mid.appendChild(as); mid.appendChild(rt); card.appendChild(mid); box.appendChild(card); return;
    }
    mid.appendChild(q); mid.appendChild(pr); mid.appendChild(rt); card.appendChild(mid);
    /* Leistungen mit GOÄ-Positionen: Aufschlüsselung pro Zeile wählbar */
    var kg = !r.goae && !r.auslage ? (settings.katalog || []).filter(function (x) { return x.name.trim().toLowerCase() === String(r.text || '').trim().toLowerCase(); })[0] : null;
    if (kg && lsGoaePos(kg).length) {
      var gl = mk('label', 'tm-chk'); gl.style.cssText = 'display:flex; gap:6px; align-items:center; font-size:12.5px; color:#475569; margin:4px 0 6px;';
      var gc = mk('input'); gc.type = 'checkbox'; gc.checked = !r.goaeOff; gc.onchange = function () { r.goaeOff = !gc.checked; };
      gl.appendChild(gc); gl.appendChild(document.createTextNode('Nach GOÄ aufschlüsseln (Nr. ' + lsGoaePos(kg).map(function (p) { return p.nr; }).join(', ') + ')')); card.appendChild(gl);
    }
    /* kleine Zusatzfelder je Position: Rabatt, Datum, Text */
    var btns = mk('div', 'ic-btns'), fields = mk('div', 'ic-fields');
    var shown = { rab: !!(String(r.rab || '').trim()), datum: !!r.datum, note: !!String(r.note || '').trim() };
    var mkF = function (key, label, build) {
      var f = mk('div', 'ic-f'), b = mk('button', 'ic-add' + (shown[key] ? ' on' : ''), (shown[key] ? '' : '+ ') + label); b.type = 'button';
      build(f); f.style.display = shown[key] ? '' : 'none';
      b.onclick = function () { shown[key] = !shown[key]; if (!shown[key]) { if (key === 'rab') { r.rab = ''; } else if (key === 'datum') r.datum = ''; else r.note = ''; renderInvRows(); return; } f.style.display = ''; b.className = 'ic-add on'; b.textContent = label; var fi = f.querySelector('input'); if (key === 'datum' && fi) r.datum = fi.value; if (fi) fi.focus(); };
      btns.appendChild(b); fields.appendChild(f);
    };
    mkF('rab', 'Rabatt', function (f) {
      var pc = mk('input', 'form-control'); pc.type = 'text'; pc.inputMode = 'decimal'; pc.placeholder = '%'; pc.value = r.rab || ''; pc.style.maxWidth = '70px';
      var nm = mk('input', 'form-control'); nm.type = 'text'; nm.placeholder = 'Bezeichnung'; nm.value = r.rabText || 'Rabatt';
      pc.oninput = function () { r.rab = pc.value; upd(); }; nm.oninput = function () { r.rabText = nm.value; };
      var ar = mk('select', 'form-control'); ar.style.maxWidth = '62px'; [['pct', '%'], ['eur', '€']].forEach(function (o) { var op = mk('option', '', o[1]); op.value = o[0]; ar.appendChild(op); }); ar.value = r.rabArt === 'eur' ? 'eur' : 'pct'; ar.setAttribute('aria-label', 'Prozent oder Euro');
      pc.placeholder = ar.value === 'eur' ? '€' : '%'; ar.onchange = function () { r.rabArt = ar.value; pc.placeholder = ar.value === 'eur' ? '€' : '%'; upd(); };
      f.className = 'ic-f two'; f.appendChild(pc); f.appendChild(ar); f.appendChild(nm);
    });
    mkF('datum', 'Datum', function (f) { var dt = mk('input', 'form-control'); dt.type = 'date'; dt.value = r.datum || document.getElementById('inv-datum').value || ''; dt.title = 'Datum der Leistung'; dt.onchange = function () { r.datum = dt.value; }; f.appendChild(dt); });
    mkF('note', 'Text', function (f) { var nt = mk('input', 'form-control'); nt.type = 'text'; nt.placeholder = 'Anmerkung für die Tabelle, z. B. Charge'; nt.value = r.note || ''; nt.oninput = function () { r.note = nt.value; }; f.appendChild(nt); });
    card.appendChild(fields); card.appendChild(btns); box.appendChild(card);
  });
  document.getElementById('inv-total').textContent = eurP(invTotal()); syncInvPay(); updZeroInfo();
}
async function saveInvoice() {
  var name = document.getElementById('inv-patient').value.trim();
  var p = patients.filter(function (x) { return nameKey(x) === name; })[0];
  if (!p) { alert('Bitte einen angelegten Patienten auswählen. Neue Patienten legst Du zuerst unter Patienten an.'); return; }
  var adresse = document.getElementById('inv-adresse').value.trim();
  if (!adresse) { alert('Bitte die Anschrift des Patienten eingeben.'); return; }
  var datum = document.getElementById('inv-datum').value, leist = document.getElementById('inv-leistung').value;
  if (!datum || !leist) { alert('Bitte Rechnungsdatum und Leistungsdatum angeben.'); return; }
  var items = [], bad = false, goaeErr = '';
  invRows.forEach(function (r, i) {
    if (r.type === 'rabatt') {
      var pc = numIn(r.pct);
      var ge = r.art === 'eur';
      if (!r.text.trim() || pc <= 0 || (!ge && pc > 100)) { bad = true; return; }
      items.push(ge ? { rabatt: true, art: 'eur', eur: pc, pct: 0, text: r.text.trim() + ' -' + nf(pc) + ' €', qty: 1, price: rowAmount(i), amount: rowAmount(i), rate: parseInt(r.rate, 10) }
        : { rabatt: true, pct: pc, text: r.text.trim() + ' -' + String(pc).replace('.', ',') + '%', qty: 1, price: rowAmount(i), amount: rowAmount(i), rate: parseInt(r.rate, 10) });
    } else {
      var q = numIn(r.qty), pr = numIn(r.price);
      if (!r.text.trim() || q <= 0 || pr <= 0) { bad = true; return; }
      var it0 = { text: r.text.trim(), qty: q, price: pr, amount: r2(q * pr), rate: parseInt(r.rate, 10), datum: r.datum || datum, note: String(r.note || '').trim() };
      if (r.goae) { var same = r.goae.gebuehr != null && Math.abs(r2(r.goae.gebuehr * (1 + it0.rate / 100)) - pr) < 0.005; it0.goae = same ? Object.assign({}, r.goae) : Object.assign({}, r.goae, { faktor: goaeFaktor(pr, it0.rate, r.goae.pkt), gebuehr: r2(pr / (1 + it0.rate / 100)) }); items.push(it0); }
      else if (r.auslage) { it0.auslage = true; items.push(it0); }
      else { var ex = r.goaeOff ? null : goaeExpand(it0); if (ex === 'err') { goaeErr = it0.text; bad = true; return; } if (ex) ex.forEach(function (x) { items.push(x); }); else items.push(it0); }
      var pcr = numIn(r.rab), pge = r.rabArt === 'eur';
      if (pcr > 0 && (pge || pcr <= 100)) { var pa = posRab(i); items.push(pge ? { rabatt: true, perPos: true, art: 'eur', eur: pcr, pct: 0, text: String(r.rabText || 'Rabatt').trim() + ' -' + nf(pa) + ' €', qty: 1, price: -pa, amount: -pa, rate: parseInt(r.rate, 10) }
        : { rabatt: true, perPos: true, pct: pcr, text: String(r.rabText || 'Rabatt').trim() + ' -' + String(pcr).replace('.', ',') + '%', qty: 1, price: -pa, amount: -pa, rate: parseInt(r.rate, 10) }); } else if (pcr > 100 && !pge) bad = true;
    }
  });
  var pd = items.filter(function (x) { return x.datum; }).map(function (x) { return x.datum; }).sort(); leist = pd.length ? pd[0] : datum;
  if (goaeErr) { alert('Bei „' + goaeErr + '“ kostet das Präparat mehr als der Preis netto. Bitte Preis oder Präparatkosten unter Leistungen prüfen.'); return; }
  if (bad || !items.length) { alert('Bitte jede Position mit Leistung, Menge und Preis (Rabatt: Bezeichnung und Prozent) ausfüllen.'); return; }
  var hinweis = items.some(function (i) { return i.rate === 0; }) ? (settings.hinweis || '').trim() : '';
  var hvom = items.some(function (i) { return i.goae; }) ? (p.honorarVom || '') : '';
  if (items.some(function (i) { return i.goae && i.goae.faktor > 2.3; }) && !hvom && !await kaConfirm('Der Steigerungsfaktor liegt über 2,3, aber in der Akte ist keine Honorarvereinbarung eingetragen. Trotzdem erstellen?')) return;
  if (!settings.steuernr && !settings.ustid && !await kaConfirm('In den Praxisdaten fehlt die Steuernummer oder USt-IdNr. Die Rechnung wäre unvollständig. Trotzdem erstellen?')) return;
  if (items.some(function (i) { return i.rate === 0; }) && !hinweis && !await kaConfirm('Eine Position hat 0 % Umsatzsteuer, aber im Menü Praxis unter Praxisdaten ist kein Hinweis für 0 % hinterlegt. Trotzdem erstellen?')) return;
  var payAmount = 0, payDate = '';
  if (invPayArt) {
    payAmount = r2(numIn(document.getElementById('inv-paybetrag').value)); payDate = document.getElementById('inv-paydatum').value;
    var tot0 = r2(items.reduce(function (a, i) { return a + i.amount; }, 0));
    if (payAmount <= 0 || !payDate) { alert('Bitte bei der Zahlung Betrag und Datum angeben, oder "Noch offen" wählen.'); return; }
    if (payAmount > tot0 + 0.005) { alert('Der Zahlungsbetrag ist höher als die Rechnungssumme.'); return; }
  }
  if (invMode !== 'rechnung' && !invEdit) {
    var dtot = r2(items.reduce(function (a, i) { return a + i.amount; }, 0));
    var d0 = { id: newId(), kind: invMode, nr: '', date: datum, leistung: leist, pid: p.id, name: (p.anrede ? p.anrede + ' ' : '') + p.vorname + ' ' + p.nachname, adresse: adresse, items: items,
      doku: document.getElementById('inv-doku').value.trim(), eid: parseInt(document.getElementById('inv-termin').value, 10) || null, hinweis: hinweis, honorarVom: hvom, zahlung: '', vortext: document.getElementById('inv-vortext').value.trim(), total: dtot, payments: [], created: Date.now() };
    entw.push(d0); p.adresse = adresse; persist(); closeModal('modal-inv'); invTab = d0.kind === 'test' ? 'test' : 'rechnung'; renderInvoices(); viewInvoice(d0.id); return;
  }
  if (invEdit) {
    var ie = invEdit, totE = r2(items.reduce(function (a, i) { return a + i.amount; }, 0));
    if (paidSum(ie) > totE + 0.005 && !await kaConfirm('Die bereits erfassten Zahlungen (' + eur(paidSum(ie)) + ') sind höher als die neue Summe (' + eur(totE) + '). Trotzdem speichern?')) return;
    var changed = JSON.stringify(ie.items) !== JSON.stringify(items) || ie.date !== datum || ie.adresse !== adresse || ie.vortext !== document.getElementById('inv-vortext').value.trim();
    ie.date = datum; ie.leistung = leist; ie.pid = p.id; ie.name = (p.anrede ? p.anrede + ' ' : '') + p.vorname + ' ' + p.nachname; ie.adresse = adresse; ie.items = items;
    ie.doku = document.getElementById('inv-doku').value.trim(); ie.eid = parseInt(document.getElementById('inv-termin').value, 10) || null; ie.hinweis = hinweis; ie.honorarVom = hvom; ie.zahlung = document.getElementById('inv-zahlung').value.trim();
    ie.vortext = document.getElementById('inv-vortext').value.trim(); ie.total = totE; ie.showHint = document.getElementById('inv-show-hint').checked; ie.showQr = document.getElementById('inv-show-qr').checked;
    if (changed) ie.sentAt = null;
    p.adresse = adresse; invEdit = null; persist(); closeModal('modal-inv'); renderInvoices();
    if (curP === p) { renderHead(); renderVerlauf(); }
    ['tab-zahlungen', 'tab-statistik'].forEach(function (t) { var el = document.getElementById(t); if (el && el.classList.contains('active')) (t === 'tab-zahlungen' ? renderZahlungen : renderStat)(); });
    viewInvoice(ie.id); return;
  }
  var nr = invNextNr(datum);
  var total = r2(items.reduce(function (a, i) { return a + i.amount; }, 0));
  var inv = { id: newId(), nr: nr, date: datum, leistung: leist, pid: p.id,
    name: (p.anrede ? p.anrede + ' ' : '') + p.vorname + ' ' + p.nachname, adresse: adresse,
    items: items, doku: document.getElementById('inv-doku').value.trim(), eid: parseInt(document.getElementById('inv-termin').value, 10) || null, hinweis: hinweis, honorarVom: hvom, zahlung: document.getElementById('inv-zahlung').value.trim(),
    vortext: document.getElementById('inv-vortext').value.trim(), showHint: document.getElementById('inv-show-hint').checked, showQr: document.getElementById('inv-show-qr').checked,
    total: total, payments: [], created: Date.now() };
  if (invPayArt) inv.payments.push({ nr: nextPayNr(payDate), art: invPayArt, amount: payAmount, date: payDate });
  p.adresse = adresse;
  invoices.push(inv); persist();
  closeModal('modal-inv');
  renderInvoices(); if (curP === p) { renderHead(); renderVerlauf(); }
  viewInvoice(inv.id);
}
/* Offene Posten: Summe, Anzahl und überfällige (nach Zahlungsziel) */
function invDaysOld(i) { return Math.round((new Date(iso(new Date())) - new Date(i.date)) / 86400000); }
function invLate(i) { return invDaysOld(i) > (parseInt(settings.zahlungsziel, 10) || 14); }
var invPer = { k: 'alle', from: '', to: '' };
function invPerRange(per) {
  per = per || invPer; var n = new Date(), y = n.getFullYear(), m = n.getMonth(), iso0 = function (d) { return iso(d); }, k = per.k;
  if (k === 'monat') return [iso0(new Date(y, m, 1)), iso0(new Date(y, m + 1, 0))];
  if (k === 'lmonat') return [iso0(new Date(y, m - 1, 1)), iso0(new Date(y, m, 0))];
  if (k === 'quartal') { var q = Math.floor(m / 3) * 3; return [iso0(new Date(y, q, 1)), iso0(new Date(y, q + 3, 0))]; }
  if (k === 'jahr') return [y + '-01-01', y + '-12-31'];
  if (k === 'ljahr') return [(y - 1) + '-01-01', (y - 1) + '-12-31'];
  if (k === 'eigen') return [per.from || '0000-01-01', per.to || '9999-12-31'];
  return null;
}
function invInRange(i) { var r = invPerRange(); return !r || (String(i.date) >= r[0] && String(i.date) <= r[1]); }
var INV_PER_LBL = { alle: 'Alle', monat: 'Dieser Monat', lmonat: 'Letzter Monat', quartal: 'Dieses Quartal', jahr: 'Dieses Jahr', ljahr: 'Letztes Jahr', eigen: 'Eigener Zeitraum' };
function invPerText() { if (invPer.k === 'eigen') return (invPer.from ? fmtD(invPer.from) : 'Anfang') + ' bis ' + (invPer.to ? fmtD(invPer.to) : 'heute'); return INV_PER_LBL[invPer.k]; }
function invPerMenu(ev) {
  ev.stopPropagation(); var old = document.getElementById('inv-pop'); if (old) { old.remove(); return; }
  var r = ev.currentTarget.getBoundingClientRect(), m = mk('div', 'nv-pop'); m.id = 'inv-pop';
  ['alle', 'monat', 'lmonat', 'quartal', 'jahr', 'ljahr'].forEach(function (k) { var b = mk('button', '', (invPer.k === k ? '✓ ' : '') + INV_PER_LBL[k]); b.type = 'button'; b.onclick = function () { m.remove(); invPer.k = k; renderInvoices(); }; m.appendChild(b); });
  var e = mk('button', '', (invPer.k === 'eigen' ? '✓ ' : '') + 'Eigener Zeitraum …'); e.type = 'button'; e.onclick = function () { m.remove(); invPerCustom(); }; m.appendChild(e);
  m.style.top = (r.bottom + 6) + 'px'; m.style.right = Math.max(8, window.innerWidth - r.right) + 'px'; /* Sortieren und Versandfilter (früher in der Kopfzeile der Liste) */
  var zeile = function (t) { m.appendChild(mk('div', 'nv-pop-t', t)); };
  var punkt = function (an, txt, fn) { var b = mk('button', '', (an ? '✓ ' : '') + txt); b.type = 'button'; b.onclick = function () { m.remove(); fn(); }; m.appendChild(b); };
  zeile('Sortieren');
  [['nr', 'Nummer'], ['name', 'Patient'], ['total', 'Betrag']].forEach(function (k) { punkt(false, k[1] + (invSort.k === k[0] ? (invSort.dir > 0 ? ' ▲' : ' ▼') : ''), function () { invSortBy(k[0]); }); });
  zeile('Versand');
  [['', 'Alle'], ['ja', 'Nur versendete'], ['nein', 'Nur nicht versendete']].forEach(function (k) { punkt(invSendF === k[0], k[1], function () { invSendF = k[0]; renderInvoices(); }); });
  m.style.maxHeight = Math.max(160, window.innerHeight - r.bottom - 90) + 'px'; m.style.overflowY = 'auto';
  document.body.appendChild(m);
  setTimeout(function () { document.addEventListener('click', function f() { var p = document.getElementById('inv-pop'); if (p) p.remove(); document.removeEventListener('click', f); }); }, 0);
}
function invPerCustom() {
  var d = document.createElement('div'); d.className = 'ka-dlg';
  d.innerHTML = '<div class="ka-dlg-box"><div class="ka-dlg-msg"><b>Eigener Zeitraum</b></div><div class="grid-2"><div class="form-group"><label>Von</label><input type="date" id="ip-from" class="form-control"></div><div class="form-group"><label>Bis</label><input type="date" id="ip-to" class="form-control"></div></div><div class="ka-dlg-foot"><button type="button" class="btn btn-cancel" id="ip-no">Abbrechen</button><button type="button" class="btn btn-save" id="ip-ok">Anwenden</button></div></div>';
  document.body.appendChild(d); d.querySelector('#ip-from').value = invPer.from; d.querySelector('#ip-to').value = invPer.to;
  d.querySelector('#ip-no').onclick = function () { d.remove(); };
  d.querySelector('#ip-ok').onclick = function () { var f = d.querySelector('#ip-from').value, t = d.querySelector('#ip-to').value; if (!f && !t) { alert('Bitte mindestens ein Datum angeben.'); return; } if (f && t && f > t) { alert('Das Anfangsdatum liegt nach dem Enddatum.'); return; } invPer = { k: 'eigen', from: f, to: t }; d.remove(); renderInvoices(); };
}
