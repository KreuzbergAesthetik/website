/* ===== Briefumschlag C6 (162 x 114 mm, quer): Absender Praxis, Empfänger Patient. Wird bei Bedarf erzeugt und nicht gespeichert. ===== */
var UMSCHLAG_MM = 72 / 25.4;
function umschlagSafe(font, t) {
  var set = {}; try { font.getCharacterSet().forEach(function (c) { set[c] = 1; }); } catch (x) { return String(t == null ? '' : t).replace(/[^\x20-\x7E -ÿ]/g, '?'); }
  return Array.from(String(t == null ? '' : t)).map(function (ch) {
    var cp = ch.codePointAt(0); if (set[cp]) return ch;
    var fix = { '\u0131': 'i', '\u0130': 'I', '\u0142': 'l', '\u0141': 'L', '\u0111': 'd', '\u0110': 'D', '\u00f8': 'o', '\u00d8': 'O', '\u2013': '-', '\u2014': '-' }[ch]; if (fix) return fix;
    var base = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (base && base !== ch && set[base.codePointAt(0)]) return base;
    return /\s/.test(ch) ? ' ' : '?';
  }).join('');
}
/* Zeilen für Absender und Empfänger; null, wenn die Anschrift des Patienten fehlt */
function umschlagLines(p) {
  var tt = PRAXIS.kopf.split(' - ');
  var absender = [tt[0], tt[1] || '', PRAXIS.strasse, PRAXIS.ort].filter(Boolean);
  var a = addrParse(p.adresse), l2 = ((a.str || '') + ' ' + (a.nr || '')).trim(), l3 = ((a.plz || '') + ' ' + (a.ort || '')).trim();
  if (!l2 && !l3) return null;
  var anrede = p.anrede === 'Frau' || p.anrede === 'Herr' ? p.anrede : '';
  var name = [p.titel, p.vorname, p.nachname].map(function (x) { return String(x || '').trim(); }).filter(Boolean).join(' ');
  return { absender: absender, empfaenger: [anrede, name, l2, l3].filter(Boolean), nameIdx: anrede ? 1 : 0 };
}
/* Praxis-Logo (schwarz, transparent) für den Absender; fehlt die Datei, entsteht der Umschlag ohne Logo */
var umschlagLogoBytes = null;
async function umschlagLogo() {
  if (umschlagLogoBytes !== null) return umschlagLogoBytes || null;
  try { var r = await fetch('logo-umschlag.png'); if (!r.ok) throw new Error('logo'); umschlagLogoBytes = new Uint8Array(await r.arrayBuffer()); } catch (x) { umschlagLogoBytes = false; }
  return umschlagLogoBytes || null;
}
async function umschlagPdf(p) {
  var ln = umschlagLines(p); if (!ln) return null;
  var L = await loadPdfLib(), doc = await L.PDFDocument.create();
  doc.setTitle('Briefumschlag C6'); doc.setCreator('Kreuzberg Ästhetik Praxis-App');
  var W = 162 * UMSCHLAG_MM, H = 114 * UMSCHLAG_MM, page = doc.addPage([W, H]);
  var f = await doc.embedFont(L.StandardFonts.Helvetica), fb = await doc.embedFont(L.StandardFonts.HelveticaBold), ink = L.rgb(0.07, 0.09, 0.15), gray = L.rgb(0.3, 0.34, 0.4);
  /* Absender: oben links, 10 mm vom Rand; links das Logo (16 mm), rechts daneben der Text */
  var x0 = 10 * UMSCHLAG_MM, y0 = H - 11.25 * UMSCHLAG_MM, LOGO = 16 * UMSCHLAG_MM, tx = x0, lb = await umschlagLogo();
  if (lb) { try { var img = await doc.embedPng(lb); page.drawImage(img, { x: x0, y: H - 8 * UMSCHLAG_MM - LOGO, width: LOGO, height: LOGO }); tx = x0 + LOGO + 4 * UMSCHLAG_MM; } catch (x) { tx = x0; y0 = H - 10 * UMSCHLAG_MM - 8; } }
  else y0 = H - 10 * UMSCHLAG_MM - 8;
  ln.absender.forEach(function (t, i) { page.drawText(umschlagSafe(i === 0 ? fb : f, t), { x: tx, y: y0 - i * 11, size: 8.5, font: i === 0 ? fb : f, color: i === 0 ? ink : gray }); });
  /* Empfänger: rechte Hälfte, ab 92 mm von links und 62 mm von oben. Zu lange Zeilen werden erst verkleinert (bis 10 pt), dann nach Wörtern umbrochen */
  var xr = 92 * UMSCHLAG_MM, maxW = W - xr - 10 * UMSCHLAG_MM, y = H - 62 * UMSCHLAG_MM, LH = 16;
  ln.empfaenger.forEach(function (t, i) {
    var ft = i === ln.nameIdx ? fb : f, txt = umschlagSafe(ft, t), size = 12.5, rows = [txt];
    while (size > 10 && ft.widthOfTextAtSize(txt, size) > maxW) size -= 0.5;
    if (ft.widthOfTextAtSize(txt, size) > maxW) {
      rows = []; var cur = '';
      txt.split(' ').forEach(function (w) { var nx = cur ? cur + ' ' + w : w; if (cur && ft.widthOfTextAtSize(nx, size) > maxW) { rows.push(cur); cur = w; } else cur = nx; });
      if (cur) rows.push(cur);
    }
    rows.forEach(function (r) {
      var sz = size; while (sz > 7 && ft.widthOfTextAtSize(r, sz) > maxW) sz -= 0.5;
      page.drawText(r, { x: xr, y: y, size: sz, font: ft, color: ink }); y -= LH;
    });
  });
  return await doc.save();
}
function umschlagFile(p) { return 'Umschlag-C6-' + [p.nachname, p.vorname].map(function (x) { return String(x || '').replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g, '_'); }).filter(Boolean).join('-') + '.pdf'; }
async function umschlagSave(p) {
  p = p || curP; if (!p) return;
  var data; try { data = await umschlagPdf(p); } catch (x) { alert('Der Briefumschlag konnte nicht erstellt werden. Ist die Datei pdf-lib.min.js vorhanden?'); return; }
  if (!data) { alert('Bei diesem Patienten fehlt die Anschrift. Bitte zuerst in den Stammdaten eintragen.'); return; }
  var name = umschlagFile(p), dl = null; try { dl = window.claude && await window.claude.use('downloads'); } catch (x) {}
  if (dl) { try { await dl.save({ filename: name, data: data }); } catch (x) { if (!x || x.code !== 'declined') alert('Die PDF konnte nicht gespeichert werden.'); } return; }
  try {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/pdf' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  } catch (x) { alert('Die PDF konnte nicht erstellt werden.'); }
}

/* Dokument aus der Akte senden: Teilen-Menü des Geräts, sonst Datei laden und Mail vorbereiten. Vermerk im Verlauf und im Änderungsprotokoll. */
async function sendDokument(p, rec) {
  var blob = await fileBlob(rec); if (!blob) { alert('Die Datei liegt nicht auf diesem Gerät.'); return false; }
  var nm = String(rec.name || 'Dokument').replace(/\.pdf$/i, '') + '.pdf', file = new File([blob], nm, { type: 'application/pdf' });
  var betreff = String(rec.name || 'Dokument') + ' - Kreuzberg Ästhetik', text = fillPlatzhalter('{AnredeInformell},\n\nanbei ' + (rec.name || 'das Dokument') + '.\n\nManuel - Kreuzberg Ästhetik', p);
  var done = function (via) { p.log = (p.log || []).concat([{ ts: Date.now(), type: 'mail', text: (rec.name || 'Dokument') + ' gesendet (' + via + ')' }]); auditOne(p, 'Dokumente', 'Gesendet: ' + (rec.name || rec.id), '', via + ' · ' + fmtDT(Date.now())); persist(); try { if (curP === p) renderVerlauf(); } catch (x) {} };
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: betreff, text: text }); done('Teilen-Menü'); return true; }
    catch (x) { if (!x || x.name !== 'AbortError') alert('Das Teilen ist fehlgeschlagen. Bitte die Datei über „Öffnen“ speichern und von Hand anhängen.'); return false; }
  }
  var a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = nm; document.body.appendChild(a); a.click(); a.remove();
  if (p.email) window.location.href = 'mailto:' + mailAdr(p.email) + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
  if (await kaConfirm('Die PDF wurde heruntergeladen. Bitte im Mailprogramm anhängen und senden.\n\nAls gesendet vermerken?', { ok: 'Als gesendet vermerken', cancel: 'Nicht vermerken', danger: false })) { done('Mailprogramm'); return true; }
  return false;
}
/* Rechnung als PDF über das Teilen-Menü des Geräts senden und als versendet vermerken */
async function sendInvoice(rem) {
  var inv = invCur(); if (!inv) return; var mahn = rem === 'mahn'; rem = rem === true || mahn;
  var p = patients.filter(function (x) { return x.id === inv.pid; })[0] || curP, name = invFile(inv), dr = DRAFT[inv.kind], what = dr ? dr.name : 'Rechnung ' + inv.nr;
  var betreff = what + ' - Kreuzberg Ästhetik', text = fillPlatzhalter('{AnredeInformell},\n\nanbei ' + (dr ? 'der ' + dr.name : 'die Rechnung ' + inv.nr) + '.\n\nManuel - Kreuzberg Ästhetik', p);
  if (rem) {
    /* Zahlungserinnerung: freundlich, ohne Frist und ohne Gebühren; Text ist vor dem Senden im Mailprogramm änderbar */
    what = (mahn ? 'Mahnung' : 'Zahlungserinnerung') + ' zu Rechnung ' + inv.nr; betreff = what + ' - Kreuzberg Ästhetik';
    if (mahn) {
      /* Mahnung: Frist 14 Tage, Hinweis auf gesetzliche Verzugszinsen (§ 286, § 288 BGB); keine pauschalen Mahngebühren */
      var frist = fmtD(iso(addDays(new Date(), 14)));
      text = fillPlatzhalter('{AnredeInformell},\n\nzu meiner Rechnung ' + inv.nr + ' vom ' + fmtD(inv.date) + ' über ' + eur(inv.total - paidSum(inv)) + ' ist trotz Zahlungserinnerung bisher keine Zahlung eingegangen. Ich bitte Dich, den offenen Betrag bis zum ' + frist + ' auf das in der Rechnung genannte Konto zu überweisen.\n\nSollte der Betrag bis dahin nicht eingegangen sein, behalte ich mir vor, gesetzliche Verzugszinsen zu berechnen und weitere Schritte einzuleiten. Falls Du bereits bezahlt hast, betrachte dieses Schreiben bitte als gegenstandslos.\n\nDie Rechnung findest Du erneut im Anhang.\n\nManuel - Kreuzberg Ästhetik', p);
    } else
    text = fillPlatzhalter('{AnredeInformell},\n\nzu Deiner Rechnung ' + inv.nr + ' vom ' + fmtD(inv.date) + ' über ' + eur(inv.total - paidSum(inv)) + ' konnte ich noch keinen Zahlungseingang feststellen. Falls Du bereits überwiesen hast, betrachte diese Nachricht bitte als gegenstandslos.\n\nDie Rechnung findest Du im Anhang.\n\nManuel - Kreuzberg Ästhetik', p);
  }
  var file; try { file = new File([buildInvoicePdf(inv, getLogoJpeg())], name, { type: 'application/pdf' }); } catch (x) { alert('Die PDF konnte nicht erstellt werden.'); return; }
  var done = function (via) {
    if (mahn) inv.mahnAt = Date.now(); else if (rem) inv.remindedAt = Date.now(); else inv.sentAt = Date.now();
    if (p) p.log = (p.log || []).concat([{ ts: Date.now(), type: 'mail', text: what + ' gesendet (' + via + ')' }]);
    persist(); try { renderPatients(); } catch (x) {} if (curP && document.getElementById('modal-akte').classList.contains('active')) renderVerlauf();
  };
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: betreff, text: text }); done('Teilen-Menü'); }
    catch (x) { if (!x || x.name !== 'AbortError') alert('Das Teilen ist fehlgeschlagen. Bitte „Als PDF speichern“ nutzen und die Datei von Hand anhängen.'); }
    return;
  }
  /* Computer: PDF laden und Mail vorbereiten, Anhang hängt der Nutzer selbst an */
  var a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  if (p && p.email) window.location.href = 'mailto:' + mailAdr(p.email) + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
  if (await kaConfirm('Die PDF wurde heruntergeladen. Bitte im Mailprogramm anhängen und senden.\n\n' + (rem ? (mahn ? 'Mahnung' : 'Zahlungserinnerung') + ' jetzt in der Zeitleiste vermerken?' : 'Rechnung jetzt als versendet markieren?'))) done('Mailprogramm');
}
function invFile(inv) { var dr = DRAFT[inv.kind]; return dr ? dr.datei + '-' + String(inv.name || '').replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g, '_') + '-' + inv.date + '.pdf' : 'Rechnung-' + inv.nr + '.pdf'; }
function printInvoice() {
  try { window.print(); } catch (x) { alert('Drucken ist in dieser Ansicht nicht verfügbar.'); }
}

/* E-Mail-Versand: über sendmail.php auf dem Webspace der Praxis (Praxisdaten), sonst über das Mailprogramm des Geräts */
/* Text-E-Mails direkt über den Praxis-Server (Schalter unter Geräte-Abgleich). Klappt es nicht, wird angeboten, das Mailprogramm zu öffnen. */
function mailServerOn() { return !!(settings.mailServer && window.KS && KS.cfg && KS.cfg()); }
async function sendViaServer(mail) {
  if (mailServerOn()) {
    try { var j = await KS.mail(mail); if (j && j.von && settings.mailVon !== j.von) { settings.mailVon = j.von; persist(); } return { via: 'server' }; }
    catch (e) {
      if (!await kaConfirm('Über den Server ging die E-Mail nicht raus:\n' + (e && e.message ? e.message : 'unbekannter Fehler') + '\n\nStattdessen im Mailprogramm öffnen?', { ok: 'Im Mailprogramm öffnen', cancel: 'Abbrechen', danger: false })) throw new Error('Nicht gesendet.');
      return mailtoOpen(mail);
    }
  }
  return mailtoOpen(mail);
}
function mailServerSet(on) { settings.mailServer = !!on; persist(); }
async function mailServerTest() {
  var st = document.getElementById('sy-mailst'), an = (PRAXIS && PRAXIS.mail) || settings.mailVon || '';
  if (!window.KS || !KS.cfg || !KS.cfg()) { st.textContent = 'Zuerst den Geräte-Abgleich einrichten.'; return; }
  if (!an) { st.textContent = 'Keine Praxis-Adresse hinterlegt.'; return; }
  st.textContent = 'Wird gesendet …';
  try { var j = await KS.mail({ an: an, betreff: 'Test aus der Praxis-App', text: 'Diese Test-E-Mail wurde direkt über den Praxis-Server gesendet.\n\nWenn sie angekommen ist, funktioniert der Mailversand aus der App.' }); if (j && j.von) { settings.mailVon = j.von; persist(); } st.textContent = 'Gesendet an ' + an + ' (Absender ' + ((j && j.von) || '?') + '). Bitte im Postfach nachsehen, auch im Spam-Ordner.'; st.style.color = '#15803d'; }
  catch (e) { st.textContent = 'Nicht gesendet: ' + (e && e.message ? e.message : 'Fehler'); st.style.color = '#b91c1c'; }
}
