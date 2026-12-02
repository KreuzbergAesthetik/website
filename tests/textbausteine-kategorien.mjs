import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Textbausteine in Kategorien: Standard-Bausteine bekommen eine Kategorie (vorhandene behalten ihren Text), eigene bleiben ohne Kategorie,
// Liste nach Kategorien, Kategorie im Bearbeiten-Fenster ändern und neu anlegen, Auswahl „Textbaustein einfügen“ nach Kategorien. Erfundene Daten.
const base = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}) });
const pageErrors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  await context.addInitScript(() => { try { localStorage.clear(); } catch {} });
  const page = await context.newPage(); page.on('pageerror', e => pageErrors.push(String(e)));
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  await page.fill('#al-pw', 'CiAppPasswort-123!'); await page.fill('#al-pw2', 'CiAppPasswort-123!'); await page.click('#al-submit');
  await page.waitForFunction(() => window.KA && KA.booted === true && !document.documentElement.classList.contains('locked'), null, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)); window.alert = () => {};
    // 1) Frischer Stand: alle Standard-Bausteine mit Kategorie
    settings.textbausteine = []; settings.tbVer = 0; tbDefaults();
    out.alleMitKategorie = settings.textbausteine.length === TB_STD.length && settings.textbausteine.every(t => !!t.kat && TB_KATS.includes(t.kat));
    const kat = n => (settings.textbausteine.find(t => t.name === n) || {}).kat;
    out.zuordnung = kat('BTX Stirn') === 'Dokumentation · Botulinumtoxin' && kat('Hyaluron Menge') === 'Dokumentation · Hyaluron' && kat('Risiken BTX Hals') === 'Aufklärung · Risiken Botulinumtoxin'
      && kat('Risiken Hyaluron Nase') === 'Aufklärung · Risiken Hyaluron' && kat('Risiken Exosomen') === 'Aufklärung · Risiken weitere Behandlungen' && kat('Nachsorge Filler') === 'Nachsorge'
      && kat('Nachsorge Filler EN') === 'Nachsorge (English)' && kat('Rechnung Dank') === 'Rechnung' && kat('Produkt mit Charge') === 'Dokumentation · Allgemein' && kat('Microneedling Anti-Aging') === 'Dokumentation · Weitere Behandlungen';
    // 2) Stand vor der Kategorisierung: Text bleibt, eigener Baustein ohne Kategorie
    settings.tbVer = 3; settings.textbausteine = [{ id: 'a1', name: 'BTX Stirn', text: 'Eigener Text ___' }, { id: 'b1', name: 'Meine Notiz', text: 'Frei' }]; tbDefaults();
    const a = settings.textbausteine.find(t => t.id === 'a1'), b = settings.textbausteine.find(t => t.id === 'b1');
    out.migration = a.text === 'Eigener Text ___' && a.kat === 'Dokumentation · Botulinumtoxin' && !b.kat && settings.tbVer === TB_VER;
    out.gruppenReihenfolge = (() => { const g = tbGroups(settings.textbausteine).map(x => x.kat); return g[0] === TB_KATS[0] && g[g.length - 1] === 'Eigene (ohne Kategorie)'; })();
    // 3) Liste nach Kategorien
    switchTab('textbausteine'); await wait(200);
    const gr = [...document.querySelectorAll('#tb-list details.tb-grp')];
    out.listeGruppen = gr.length === tbGroups(settings.textbausteine).length && gr.every(d => d.querySelector('.tb-grp-h') && /^\d+$/.test(d.querySelector('.tb-grp-n').textContent));
    out.zuAnfang = gr.every(d => !d.open || gr.length === 1);
    gr[0].open = true; gr[0].dispatchEvent(new Event('toggle')); await wait(50);
    out.zeilenImGruppe = gr[0].querySelectorAll('.hm-row, [class*="hm-"]').length > 1;
    // 4) Bearbeiten: Kategorie ändern und neu anlegen
    const idx = settings.textbausteine.findIndex(t => t.id === 'b1'); openTxt(idx); await wait(100);
    const sel = document.getElementById('tb-kat'); out.auswahl = sel.value === '' && [...sel.options].some(o => o.value === TB_KATS[7]) && sel.lastChild.value === '__neu';
    window.kaPrompt = async () => 'Meine Kategorie'; sel.value = '__neu'; sel.dispatchEvent(new Event('change')); await wait(100);
    out.neueKategorie = sel.value === 'Meine Kategorie';
    saveTxt(); await wait(100);
    out.gespeichert = settings.textbausteine.find(t => t.id === 'b1').kat === 'Meine Kategorie';
    out.neueGruppe = tbGroups(settings.textbausteine).map(x => x.kat).includes('Meine Kategorie') && !tbGroups(settings.textbausteine).some(x => x.kat === 'Eigene (ohne Kategorie)');
    openTxt(settings.textbausteine.findIndex(t => t.id === 'a1')); await wait(50); document.getElementById('tb-kat').value = TB_KATS[7]; saveTxt(); await wait(50);
    out.kategorieAendern = settings.textbausteine.find(t => t.id === 'a1').kat === TB_KATS[7];
    // 5) Auswahl unter einem Textfeld: nach Kategorien (optgroup)
    const ta = document.createElement('textarea'); const pick = tbPicker(ta);
    out.optgroups = pick.querySelectorAll('optgroup').length >= 2 && [...pick.querySelectorAll('optgroup')].every(g => g.label && g.children.length > 0);
    pick.value = settings.textbausteine.find(t => t.id === 'b1').id; pick.dispatchEvent(new Event('change'));
    out.einfuegen = ta.value === 'Frei';
    return out;
  });
  for (const k of Object.keys(r)) assert.equal(r[k], true, 'Textbaustein-Kategorien: ' + k + ' ' + JSON.stringify(r));
  assert.deepEqual(pageErrors, [], 'JavaScript-Fehler im Browser');
  console.log('Textbaustein-Kategorien OK (Zuordnung, Migration, Liste, Kategorie ändern und neu, Auswahl nach Kategorien)');
} finally { await browser.close(); }
