import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ headless:true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? {executablePath:process.env.CHROMIUM_EXECUTABLE_PATH} : {}) });
const context = await browser.newContext({viewport:{width:390,height:800},hasTouch:true,isMobile:true,serviceWorkers:'block'});
const page = await context.newPage();
const errors=[]; page.on('pageerror',e=>errors.push(String(e)));
try {
  await page.goto(process.env.APP_URL || 'http://127.0.0.1:4173/index.html', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForSelector('#al-pw2', { state: 'visible', timeout: 10000 });
  await page.fill('#al-pw','WischTestPasswort-123!');
  await page.fill('#al-pw2','WischTestPasswort-123!');
  await page.click('#al-submit');
  await page.waitForFunction(()=>window.KA && KA.booted && !document.documentElement.classList.contains('locked'));
  await page.evaluate(()=>{
    patients.length=0; events.length=0;
    patients.push({id:'w1',nr:1,vorname:'Erika',nachname:'Musterfrau',medikation:[],log:[],doku:[],dokumente:[],bilder:[]});
    const d=new Date(); const k=iso(d);
    events.push({id:9001,patientId:'w1',patient:nameKey(patients[0]),date:k,time:'10:00',dur:60,behandlung:'Testbehandlung Alpha',status:'Bestätigt'});
    switchTab('kalender'); view='tag'; cur=new Date(); renderCal();
  });
  /* Wisch per echter Touch-Ereignisfolge */
  const swipe = async (dx, dy=0) => page.evaluate(([dx,dy])=>{
    const b=document.getElementById('cal-body'); const r=b.getBoundingClientRect();
    const x0=r.left+r.width/2, y0=r.top+120;
    const mk=(type,x,y)=>{const t=new Touch({identifier:1,target:b,clientX:x,clientY:y}); return new TouchEvent(type,{touches:type==='touchend'?[]:[t],changedTouches:[t],bubbles:true,cancelable:true});};
    b.dispatchEvent(mk('touchstart',x0,y0)); b.dispatchEvent(mk('touchmove',x0+dx/2,y0+dy/2)); b.dispatchEvent(mk('touchend',x0+dx,y0+dy));
  },[dx,dy]);
  const key = () => page.evaluate(()=>iso(cur));
  const k0 = await key();
  await swipe(-120);
  const k1 = await key();
  assert.notEqual(k1,k0,'Wisch nach links geht einen Tag weiter');
  await swipe(120);
  assert.equal(await key(),k0,'Wisch nach rechts geht zurück');
  await swipe(-40); assert.equal(await key(),k0,'zu kurzer Wisch zählt nicht');
  await swipe(-120, 160); assert.equal(await key(),k0,'überwiegend senkrecht zählt nicht');
  /* Woche und Monat */
  await page.evaluate(()=>{ view='woche'; cur=new Date(); renderCal(); });
  await page.evaluate(()=>{ window.__w=iso(cur); });
  await swipe(-120);
  assert.equal(await page.evaluate(()=>(new Date(iso(cur))-new Date(window.__w))/864e5),7,'Woche: eine Woche weiter');
  await swipe(120);
  assert.equal(await page.evaluate(()=>iso(cur)===window.__w),true,'Woche: zurück');
  await page.evaluate(()=>{ view='monat'; cur=new Date(); renderCal(); window.__m=cur.getMonth(); });
  await swipe(-120);
  assert.equal(await page.evaluate(()=>(cur.getMonth()-window.__m+12)%12),1,'Monat: ein Monat weiter');
  await swipe(120);
  assert.equal(await page.evaluate(()=>cur.getMonth()===window.__m),true,'Monat: zurück');

  /* Patientendaten ausblenden */
  await page.evaluate(()=>{ view='tag'; cur=new Date(); renderCal(); });
  const txt = () => page.evaluate(()=>document.getElementById('cal-body').innerText + '|' + [...document.querySelectorAll('#cal-body [title]')].map(e=>e.title).join('|'));
  let t = await txt();
  assert.ok(/Musterfrau/i.test(t) && /Testbehandlung Alpha/.test(t),'vorher sichtbar');
  await page.click('#cal-hide');
  t = await txt();
  assert.ok(!/Musterfrau|Erika|Testbehandlung/i.test(t),'Tag: Name und Behandlung ausgeblendet');
  assert.ok(/10:00/.test(t) && /belegt/.test(t),'Tag: Zeit und Belegung bleiben');
  assert.equal(await page.getAttribute('#cal-hide','aria-pressed'),'true');
  await page.evaluate(()=>setView('woche')); t = await txt();
  assert.ok(!/Musterfrau|Testbehandlung/i.test(t),'Woche ausgeblendet');
  await page.evaluate(()=>setView('monat')); t = await txt();
  assert.ok(!/Musterfrau|Testbehandlung/i.test(t) && /belegt/.test(t),'Monat ausgeblendet');
  await page.click('#cal-hide');
  await page.evaluate(()=>setView('tag')); t = await txt();
  assert.ok(/Musterfrau/i.test(t),'wieder eingeblendet');
  assert.equal(await page.evaluate(()=>{ try { return JSON.stringify(Object.keys(localStorage)).includes('calhide'); } catch(x){ return false; } }),false,'nicht gespeichert');
  assert.deepEqual(errors,[]);
  console.log('Kalender wischen und ausblenden: OK');
} finally { await browser.close(); }
