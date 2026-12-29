/* Offline-Speicher der Praxis-App. Eine neue Version wird im Hintergrund geladen und erst nach Tipp auf "Jetzt aktualisieren" aktiv.
   WICHTIG: Bei jeder Veröffentlichung V ändern, sonst erkennt das Gerät keine neue Version. */
var V='2026-12-29-a',C='ka-praxis-'+V,F=['./','./index.html','./manifest.webmanifest','./icon-192.png','./logo-praxis.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./pdf-lib.min.js','./pdfjs.min.js','./pdfjs.worker.min.js','./jbig2.wasm','./openjpeg.wasm','./anmeldung.html','./anamnese.html','./erinnerung.html','./forms.js','./ftexte.js','./forms.css','./dialoge.js','./docs.js','./sync.js','./extcal.js','./pdfedit.js','./vergleich.js','./pdfschutz.js','./verbindung.js','./verbindung.html','./lib-qrcode.js','./lib-jsqr.js','./info.html','./aufklaerung.html','./logo-umschlag.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(F.map(function(u){return fetch(new Request(u,{cache:'reload'})).then(function(r){if(r.ok)return c.put(u,r)}).catch(function(){})}))}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C&&x!=='ka-eingang'}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}));});
/* Push bei neuem Formular: Die Nachricht vom Server ist leer, der Text steht hier (ohne Namen und Inhalt) */
self.addEventListener('push',function(e){e.waitUntil(self.registration.showNotification('Kreuzberg Ästhetik',{body:'Neues Formular eingegangen',icon:'./icon-192.png',tag:'formular',renotify:true}));});
self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){return l.length?l[0].focus():self.clients.openWindow('./index.html');}));});
self.addEventListener('message',function(e){if(e.data==='skip')self.skipWaiting();});
self.addEventListener('fetch',function(e){
  if(e.request.method==='POST'&&/share-target$/.test(new URL(e.request.url).pathname)){
    /* Teilen an die App ist abgeschaltet: Fotos würden bis zum Entsperren unverschlüsselt liegen. Nichts speichern, nur zur App leiten
       (ältere installierte Fassungen haben den Eintrag im Teilen-Menü noch, bis das Handy die App-Angaben aktualisiert). */
    e.respondWith(Response.redirect('./index.html?teilen=aus',303));return;
  }
  if(e.request.method!=='GET')return;
  e.respondWith(caches.open(C).then(function(c){return c.match(e.request,{ignoreSearch:true}).then(function(m){
    return m||fetch(e.request).then(function(r){if(r.ok&&new URL(e.request.url).origin===location.origin)c.put(e.request,r.clone());return r;}).catch(function(){return c.match('./index.html')});
  })}));
});