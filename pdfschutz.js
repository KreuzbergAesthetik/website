/* Passwortgeschützte PDF (Standard-Sicherheit, AES-256, Revision 6 nach ISO 32000-2) für Terminbestätigung und Terminerinnerung.
   Die PDF wird in der App erzeugt (pdf-lib) und hier vollständig verschlüsselt: alle Zeichenketten und Datenströme mit einem
   zufälligen 256-Bit-Dateischlüssel; der Dateischlüssel ist mit dem Benutzer-Passwort (Öffnen) und einem zufälligen Besitzer-Passwort gesichert.
   Das Passwort verlässt das Gerät nicht. Benötigt WebCrypto (SHA-256/384/512, AES-CBC). */
(function () {
  'use strict';
  var C = (window.crypto || {}).subtle;
  var enc = new TextEncoder();
  function rnd(n) { var b = new Uint8Array(n); crypto.getRandomValues(b); return b; }
  function cat() { var n = 0, i; for (i = 0; i < arguments.length; i++) n += arguments[i].length; var o = new Uint8Array(n), k = 0; for (i = 0; i < arguments.length; i++) { o.set(arguments[i], k); k += arguments[i].length; } return o; }
  function hex(b) { var s = ''; for (var i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16); return s; }
  async function dig(alg, d) { return new Uint8Array(await C.digest(alg, d)); }
  /* AES-CBC ohne Auffüllung: WebCrypto füllt immer nach PKCS#7 auf; bei Längen als Vielfaches von 16 ist der letzte Block nur die Auffüllung */
  async function cbcRaw(key, iv, data) {
    var k = await C.importKey('raw', key, { name: 'AES-CBC' }, false, ['encrypt']);
    return new Uint8Array(await C.encrypt({ name: 'AES-CBC', iv: iv }, k, data)).slice(0, data.length);
  }
  /* Algorithmus 2.B (ISO 32000-2, 7.6.4.3.4) */
  async function hash2b(pw, salt, udata) {
    var k = await dig('SHA-256', cat(pw, salt, udata)), e = new Uint8Array([0]), i = 0;
    while (i < 64 || e[e.length - 1] > i - 32) {
      var one = cat(pw, k, udata), k1 = new Uint8Array(one.length * 64);
      for (var j = 0; j < 64; j++) k1.set(one, j * one.length);
      e = await cbcRaw(k.slice(0, 16), k.slice(16, 32), k1);
      var sum = 0; for (j = 0; j < 16; j++) sum += e[j];
      k = await dig(['SHA-256', 'SHA-384', 'SHA-512'][sum % 3], e);
      i++;
    }
    return k.slice(0, 32);
  }
  function pwBytes(s) { return enc.encode(String(s).normalize('NFKC')).slice(0, 127); }

  /* bytes: unverschlüsselte PDF (Uint8Array oder Blob); userPw: Passwort zum Öffnen. Ergebnis: Uint8Array der verschlüsselten PDF. */
  async function encryptPdf(bytes, userPw, ownerPw) {
    if (!C) throw new Error('Verschlüsselung wird von diesem Browser nicht unterstützt.');
    if (!userPw) throw new Error('Kein Passwort.');
    if (bytes instanceof Blob) bytes = new Uint8Array(await bytes.arrayBuffer());
    var L = window.PDFLib || (window.loadPdfLib ? await window.loadPdfLib() : null); if (!L) throw new Error('PDF-Bibliothek fehlt.');
    /* einmal ohne Objektströme speichern und neu laden: dann liegen alle Datenströme als Rohdaten vor */
    var d0 = await L.PDFDocument.load(bytes, { updateMetadata: false });
    var plain = await d0.save({ useObjectStreams: false, addDefaultPage: false, updateFieldAppearances: false });
    var doc = await L.PDFDocument.load(plain, { updateMetadata: false }), ctx = doc.context;
    var fek = rnd(32), aesKey = await C.importKey('raw', fek, { name: 'AES-CBC' }, false, ['encrypt']);
    async function aes(data) { var iv = rnd(16); return cat(iv, new Uint8Array(await C.encrypt({ name: 'AES-CBC', iv: iv }, aesKey, data))); }
    async function walk(o) {
      if (o instanceof L.PDFString || o instanceof L.PDFHexString) return L.PDFHexString.of(hex(await aes(o.asBytes())));
      if (o instanceof L.PDFDict) { var es = o.entries(); for (var i = 0; i < es.length; i++) { var n = await walk(es[i][1]); if (n !== es[i][1]) o.set(es[i][0], n); } return o; }
      if (o instanceof L.PDFArray) { for (var j = 0; j < o.size(); j++) { var v = o.get(j), m = await walk(v); if (m !== v) o.set(j, m); } return o; }
      return o;
    }
    var objs = ctx.enumerateIndirectObjects();
    for (var i = 0; i < objs.length; i++) {
      var ref = objs[i][0], obj = objs[i][1];
      if (obj instanceof L.PDFRawStream) {
        var dt = obj.dict.get(L.PDFName.of('Type'));
        if (dt && (dt.asString ? dt.asString() : String(dt)) === '/XRef') continue;
        await walk(obj.dict);
        ctx.assign(ref, L.PDFRawStream.of(obj.dict, await aes(obj.contents)));
      } else if (obj instanceof L.PDFStream) {
        throw new Error('Unerwarteter Datenstrom in der PDF.');
      } else {
        var w = await walk(obj); if (w !== obj) ctx.assign(ref, w);
      }
    }
    /* Sicherheits-Wörterbuch: U/UE (Benutzer), O/OE (Besitzer), Perms */
    var up = pwBytes(userPw), op = pwBytes(ownerPw || hex(rnd(24)));
    var uvs = rnd(8), uks = rnd(8), U = cat(await hash2b(up, uvs, new Uint8Array(0)), uvs, uks);
    var UE = await cbcRaw(await hash2b(up, uks, new Uint8Array(0)), new Uint8Array(16), fek);
    var ovs = rnd(8), oks = rnd(8), O = cat(await hash2b(op, ovs, U), ovs, oks);
    var OE = await cbcRaw(await hash2b(op, oks, U), new Uint8Array(16), fek);
    var P = -4, pb = new Uint8Array(16); pb[0] = P & 255; pb[1] = (P >> 8) & 255; pb[2] = (P >> 16) & 255; pb[3] = (P >> 24) & 255;
    pb[4] = pb[5] = pb[6] = pb[7] = 255; pb[8] = 84; pb[9] = 97; pb[10] = 100; pb[11] = 98; pb.set(rnd(4), 12);
    var Perms = await cbcRaw(fek, new Uint8Array(16), pb);
    var H = function (b) { return L.PDFHexString.of(hex(b)); }, N = function (n) { return L.PDFName.of(n); };
    var cf = ctx.obj({}); cf.set(N('StdCF'), ctx.obj({ AuthEvent: 'DocOpen', CFM: 'AESV3', Length: 32 }));
    var ed = ctx.obj({ Filter: 'Standard', V: 5, R: 6, Length: 256, StmF: 'StdCF', StrF: 'StdCF', P: P });
    ed.set(N('CF'), cf); ed.set(N('O'), H(O)); ed.set(N('U'), H(U)); ed.set(N('OE'), H(OE)); ed.set(N('UE'), H(UE)); ed.set(N('Perms'), H(Perms)); ed.set(N('EncryptMetadata'), L.PDFBool.True);
    ctx.trailerInfo.Encrypt = ctx.register(ed);
    var id = H(rnd(16)); ctx.trailerInfo.ID = ctx.obj([id, id]);
    return await doc.save({ useObjectStreams: false, addDefaultPage: false, updateFieldAppearances: false });
  }

  /* Passwort aus den Stammdaten: Geburtsdatum TTMMJJJJ + PLZ (5 Ziffern aus der Anschrift) + letzte 4 Ziffern der Handynummer */
  function passwort(p) {
    var fehlt = [], dob = String(p && p.dob || '').trim(), m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(dob) || /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
    var geb = '';
    if (m) geb = m[1].length === 4 ? m[3] + m[2] + m[1] : ('0' + m[1]).slice(-2) + ('0' + m[2]).slice(-2) + m[3]; else fehlt.push('Geburtsdatum');
    var plz = (/(?:^|\D)(\d{5})(?=\s+\S|\s*$)/m.exec(String(p && p.adresse || '')) || [])[1] || ''; if (!plz) fehlt.push('PLZ in der Anschrift');
    var tel = String(p && p.phone || '').replace(/\D/g, ''); if (tel.length < 6) fehlt.push('Handynummer'); else tel = tel.slice(-4);
    return fehlt.length ? { fehlt: fehlt } : { pw: geb + plz + tel, fehlt: [] };
  }
  window.KaSchutz = { encryptPdf: encryptPdf, passwort: passwort };
})();
