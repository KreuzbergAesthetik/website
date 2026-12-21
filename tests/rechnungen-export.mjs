import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Rechnungen exportieren (Buchhaltung): ZIP mit PDF je Rechnung plus Rechnungen.csv und Zahlungen.csv. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 420, height: 900 }, isMobile: true, hasTouch: true });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('.toast,#bk-bar,#cu-tag').forEach(x => x.remove());
    let meldung = ''; window.alert = m => { meldung = m; };
    const now = new Date(), y = now.getFullYear(), d0 = (m, t) => iso(new Date(y, m, t));
    const mk = (nr, datum, name, items, extra) => Object.assign({ id: 'i' + nr, nr, date: datum, leistung: datum, name, adresse: 'Teststraße 1\n10000 Berlin', items, total: items.reduce((a, x) => a + x.amount, 0), payments: [] }, extra || {});
    invoices.length = 0;
    invoices.push(
      mk('RE-1', d0(0, 10), 'Frau Anna Beispiel', [{ text: 'Behandlung A', qty: 1, price: 119, amount: 119, rate: 19 }, { text: 'Pflegeprodukt', qty: 1, price: 10.7, amount: 10.7, rate: 7 }], { payments: [{ nr: 'Z-1', date: d0(0, 12), amount: 129.7, art: 'Karte' }] }),
      mk('RE-2', d0(0, 20), 'Herr Max; "Muster"', [{ text: 'Behandlung B', qty: 2, price: 50, amount: 100, rate: 19 }], { payments: [{ nr: 'Z-2', date: d0(0, 25), amount: 40, art: 'Bar' }] }),
      mk('RE-3', d0(1, 3), 'Frau Bea Test', [{ text: 'Behandlung C', qty: 1, price: 80, amount: 80, rate: 0 }]),
      mk('RE-4', d0(1, 4), 'Frau Bea Test', [{ text: 'Storno', qty: 1, price: -80, amount: -80, rate: 0 }], { stornoFor: 'RE-3' }),
      Object.assign(mk('KV-1', d0(1, 5), 'Frau Kostenvoranschlag', [{ text: 'KV', qty: 1, price: 10, amount: 10, rate: 19 }]), { kind: 'kv' })
    );
    invoices[2].storniert = true;
    ausgaben.length = 0; ausgaben.push({ id: 'a1', date: d0(0, 15), text: 'Praxismiete; Januar', kat: 'Raum', betrag: 500 }, { id: 'a2', date: d0(1, 15), text: 'Verbrauchsmaterial', kat: 'Material und Waren', betrag: 42.5 });
    // Rechnungen-Seite, Button
    switchTab('rechnungen'); renderInvoices(); await wait(200);
    out.button = !!document.getElementById('inv-b-exp') && document.getElementById('inv-b-exp').getBoundingClientRect().width > 20;
    out.listeOhneKv = exInvoices({ k: 'alle' }).map(i => i.nr).join(',') === 'RE-1,RE-2,RE-3,RE-4';
    invExportOpen(); await wait(100);
    const dlg = document.getElementById('inv-exp');
    out.standardLetzterMonat = dlg.querySelector('#ex-per').value === 'lmonat';
    dlg.querySelector('#ex-per').value = 'alle'; dlg.querySelector('#ex-per').onchange(); await wait(50);
    out.info = /4 Rechnungen, davon 1 Stornorechnung, 1 noch nicht bezahlt und 2 Ausgaben\./.test(dlg.querySelector('#ex-info').textContent);
    // Eigener Zeitraum: nur Januar
    dlg.querySelector('#ex-per').value = 'eigen'; dlg.querySelector('#ex-from').value = d0(0, 1); dlg.querySelector('#ex-to').value = d0(0, 31); dlg.querySelector('#ex-per').onchange(); await wait(50);
    out.eigenerZeitraum = /^2 Rechnungen.* und 1 Ausgabe\.$/.test(dlg.querySelector('#ex-info').textContent) && dlg.querySelector('#ex-own').style.display !== 'none';
    dlg.querySelector('#ex-per').value = 'alle'; dlg.querySelector('#ex-per').onchange(); await wait(50);
    // Export ausführen und ZIP einlesen
    let zipBlob = null, fname = ''; const cu = URL.createObjectURL; URL.createObjectURL = b => { zipBlob = b; return 'blob:x'; }; const ac = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { fname = this.download; return; } return ac.call(this); };
    dlg.querySelector('#ex-ok').click(); for (let k = 0; k < 50 && !zipBlob; k++) await wait(100);
    URL.createObjectURL = cu; HTMLAnchorElement.prototype.click = ac;
    if (!zipBlob) return { fehler: meldung, fname };
    out.zipErstellt = !!zipBlob && /^Rechnungen-alle-\d{4}-\d{2}-\d{2}\.zip$/.test(fname) && /4 Rechnungen und 2 Ausgaben/.test(meldung);
    out.dialogZu = !document.getElementById('inv-exp');
    const map = await readZipBlob(zipBlob), names = Object.keys(map).sort();
    out.dateien = names.join('|') === ['Ausgaben.csv', 'Rechnungen.csv', 'Rechnungen/Rechnung-RE-1.pdf', 'Rechnungen/Rechnung-RE-2.pdf', 'Rechnungen/Rechnung-RE-3.pdf', 'Rechnungen/Rechnung-RE-4.pdf', 'Zahlungen.csv'].sort().join('|') || names.join('|');
    const head = new Uint8Array(await map['Rechnungen/Rechnung-RE-1.pdf'].slice(0, 5).arrayBuffer());
    out.pdf = String.fromCharCode(...head) === '%PDF-';
    const csv = await map['Rechnungen.csv'].text(), zl = csv.replace(/^\uFEFF/, '').trim().split('\r\n').map(x => x);
    const b0 = new Uint8Array(await map['Rechnungen.csv'].slice(0, 3).arrayBuffer()); out.bom = b0[0] === 0xEF && b0[1] === 0xBB && b0[2] === 0xBF;
    out.kopf = zl[0] === 'Rechnungsnummer;Rechnungsdatum;Leistungsdatum;Empfänger;Netto;USt 7 %;USt 19 %;USt sonstige;Brutto;Status;Bezahlt;Offen;Storno zu Rechnung;Datei';
    // RE-1: brutto 129,70; USt 19 % aus 119 = 19,00; USt 7 % aus 10,70 = 0,70; Netto 110,00
    out.re1 = zl[1].startsWith('RE-1;') && zl[1].includes(';Anna Beispiel;110,00;0,70;19,00;0,00;129,70;Bezahlt') && zl[1].includes(';129,70;0,00;;Rechnungen/Rechnung-RE-1.pdf');
    // RE-2: Anführungszeichen und Semikolon im Namen korrekt gequotet; Teilzahlung
    out.re2 = zl[2].includes('"Max; ""Muster"""') && zl[2].includes(';84,03;0,00;15,97;0,00;100,00;');
    out.re2teil = /Teilzahlung, offen/.test(zl[2]) && zl[2].includes(';40,00;60,00;');
    out.storno = zl[3].includes(';Storniert') && zl[4].includes('Stornorechnung zu Rechnung RE-3') && zl[4].includes(';-80,00;') && zl[4].includes(';RE-3;');
    const zp = (await map['Zahlungen.csv'].text()).replace(/^\uFEFF/, '').trim().split('\r\n');
    out.zahlungen = zp.length === 3 && zp[0] === 'Rechnungsnummer;Zahlungsnummer;Zahlungsdatum;Betrag;Zahlart;Empfänger' && zp[1].startsWith('RE-1;Z-1;') && zp[1].includes(';129,70;Karte;') && zp[2].includes(';40,00;Bar;');
    const ag = (await map['Ausgaben.csv'].text()).trim().split('\r\n');
    out.ausgaben = ag.length === 3 && ag[0] === 'Datum;Beschreibung;Kategorie;Betrag netto;Herkunft' && ag[1].includes('"Praxismiete; Januar";Raum;500,00;erfasst') && ag[2].includes(';Verbrauchsmaterial;Material und Waren;42,50;erfasst');
    // Nur Tabellen: ohne PDFs und ohne Patientennamen
    invExportOpen(); await wait(50); const d4 = document.getElementById('inv-exp'); d4.querySelector('#ex-per').value = 'alle'; d4.querySelector('#ex-per').onchange();
    out.haken = d4.querySelector('#ex-pdf').checked === true && d4.querySelector('#ex-namen').checked === true;
    d4.querySelector('#ex-pdf').checked = false; d4.querySelector('#ex-namen').checked = false;
    let zip2 = null; const cu2 = URL.createObjectURL; URL.createObjectURL = b => { zip2 = b; return 'blob:y'; }; const ac2 = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) return; return ac2.call(this); };
    d4.querySelector('#ex-ok').click(); for (let k = 0; k < 50 && !zip2; k++) await wait(100);
    URL.createObjectURL = cu2; HTMLAnchorElement.prototype.click = ac2;
    const m2 = await readZipBlob(zip2), n2 = Object.keys(m2).sort().join('|');
    out.nurTabellen = n2 === 'Ausgaben.csv|Rechnungen.csv|Zahlungen.csv';
    const c2 = (await m2['Rechnungen.csv'].text()).trim().split('\r\n'), z2 = (await m2['Zahlungen.csv'].text()).trim().split('\r\n');
    out.ohneNamen = c2.length === 5 && !/Beispiel|Muster|Test/.test(c2.join('')) && c2[1].startsWith('RE-1;') && /;;110,00;/.test(c2[1].replace(/^[^;]*;[^;]*;[^;]*/, '')) && !/Rechnungen\//.test(c2.join('')) && !/Beispiel|Muster|Test/.test(z2.join('')) && z2[1].includes(';129,70;Karte;');
    // Nur offene Rechnungen: bezahlt (RE-1), Storno-Paar (RE-3/RE-4), Kostenvoranschlag und Test-Rechnung fallen heraus; Teilzahlung (RE-2) und offen (RE-5) bleiben
    invoices.push(mk('RE-5', d0(1, 6), 'Frau Cora Offen', [{ text: 'Behandlung D', qty: 1, price: 60, amount: 60, rate: 19 }]), Object.assign(mk('T-1', d0(1, 7), 'Frau Testfall', [{ text: 'Test', qty: 1, price: 5, amount: 5, rate: 19 }]), { kind: 'test' }));
    out.offenListe = exInvoices({ k: 'alle' }, true).map(i => i.nr).join(',') === 'RE-2,RE-5' && exInvoices({ k: 'alle' }, false).map(i => i.nr).join(',') === 'RE-1,RE-2,RE-3,RE-4,RE-5';
    invExportOpen(); await wait(50); const d5 = document.getElementById('inv-exp'); d5.querySelector('#ex-per').value = 'alle'; d5.querySelector('#ex-per').onchange(); await wait(50);
    out.offenAusStandard = d5.querySelector('#ex-offen').checked === false && /^5 Rechnungen, davon 1 Stornorechnung, 2 noch nicht bezahlt und 2 Ausgaben\.$/.test(d5.querySelector('#ex-info').textContent);
    d5.querySelector('#ex-offen').checked = true; d5.querySelector('#ex-offen').onchange(); await wait(50);
    out.offenInfo = /^2 Rechnungen und 2 Ausgaben\.$/.test(d5.querySelector('#ex-info').textContent);
    let zip3 = null, msg3 = ''; window.alert = m => { msg3 = m; }; const cu3 = URL.createObjectURL; URL.createObjectURL = b => { zip3 = b; return 'blob:z'; }; const ac3 = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) return; return ac3.call(this); };
    d5.querySelector('#ex-ok').click(); for (let k = 0; k < 50 && !zip3; k++) await wait(100);
    URL.createObjectURL = cu3; HTMLAnchorElement.prototype.click = ac3;
    const m3 = await readZipBlob(zip3);
    out.offenDateien = Object.keys(m3).sort().join('|') === ['Ausgaben.csv', 'Rechnungen.csv', 'Rechnungen/Rechnung-RE-2.pdf', 'Rechnungen/Rechnung-RE-5.pdf', 'Zahlungen.csv'].sort().join('|') && /2 Rechnungen und 2 Ausgaben/.test(msg3);
    const b3 = new Uint8Array(await m3['Rechnungen.csv'].slice(0, 3).arrayBuffer()), c3 = (await m3['Rechnungen.csv'].text()).replace(/^\uFEFF/, '').trim().split('\r\n'), z3 = (await m3['Zahlungen.csv'].text()).replace(/^\uFEFF/, '').trim().split('\r\n'), g3 = (await m3['Ausgaben.csv'].text()).trim().split('\r\n');
    out.offenCsv = b3[0] === 0xEF && c3.length === 3 && c3[1].startsWith('RE-2;') && c3[2].startsWith('RE-5;') && c3[2].includes(';60,00;') && !/RE-1|RE-3|RE-4|KV-1|T-1/.test(c3.slice(1).join('\n').replace(/;Rechnungen\/Rechnung-[^;]*$/gm, ''));
    out.offenZahlungen = z3.length === 2 && z3[1].startsWith('RE-2;Z-2;') && g3.length === 3;
    // Nur offen und keine offene Rechnung im Zeitraum: Hinweis, Export nur noch wegen Ausgaben möglich
    const keep = invoices.splice(0); invoices.push(keep[0], keep[2], keep[3]); d5.remove(); invExportOpen(); await wait(50); const d6 = document.getElementById('inv-exp'); d6.querySelector('#ex-per').value = 'alle'; d6.querySelector('#ex-offen').checked = true; d6.querySelector('#ex-per').onchange(); await wait(50);
    out.offenLeer = /keine offenen Rechnungen, aber 2 Ausgaben\.$/.test(d6.querySelector('#ex-info').textContent) && d6.querySelector('#ex-ok').disabled === false; d6.remove();
    // Nur Ausgaben im Zeitraum (keine Rechnungen): Export bleibt möglich
    invoices.length = 0; invExportOpen(); await wait(50); const d3 = document.getElementById('inv-exp'); d3.querySelector('#ex-per').value = 'alle'; d3.querySelector('#ex-per').onchange(); await wait(50);
    out.nurAusgaben = d3.querySelector('#ex-ok').disabled === false && /keine Rechnungen, aber 2 Ausgaben\./.test(d3.querySelector('#ex-info').textContent); d3.querySelector('#ex-no').click();
    ausgaben.length = 0;
    // Leerer Zeitraum: Export gesperrt
    invExportOpen(); await wait(50); const d2 = document.getElementById('inv-exp'); d2.querySelector('#ex-per').value = 'ljahr'; d2.querySelector('#ex-per').onchange(); await wait(50);
    out.leerGesperrt = d2.querySelector('#ex-ok').disabled === true && /keine Rechnungen/.test(d2.querySelector('#ex-info').textContent);
    d2.querySelector('#ex-no').click(); out.abbrechen = !document.getElementById('inv-exp');
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Rechnungen-Export: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Rechnungen-Export OK (Button, Zeitraum, ZIP mit PDFs, Rechnungen.csv, Zahlungen.csv, Storno, Quoting)');
} finally { await browser.close(); }
