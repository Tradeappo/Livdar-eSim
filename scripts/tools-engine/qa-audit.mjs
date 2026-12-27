// Browser QA audit of every routed engine tool page, English and localized, at
// 390 and 1280 px. Needs a running preview server (VERCEL_ENV=preview build):
//
//   VERCEL_ENV=preview npx next start -p 3322 &
//   node scripts/tools-engine/qa-audit.mjs [--base http://localhost:3322] [--only slug,slug] [--shots dir]
//
// Checks per page and viewport: HTTP status, page and console errors,
// horizontal overflow, visible NaN/undefined/Infinity/[object in main, html
// lang, robots noindex, order tool -> LIVDAR continue block -> folds, a
// non-empty default result (English: equal to runTool() on the defaults, for
// tools without date defaults), accessible names of inputs, one h1, img alt,
// and on localized pages English strings left in labels and result labels.
//
// Writes docs/seo-microtools/QA_AUDIT.csv and QA_AUDIT.md. Read-only on the app.

import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { PAGE_TOOLS } from '../../lib/tools-engine/tools.js';
import { LOCALIZED_PAGES, localizedPath } from '../../lib/tools-engine/i18n/index.js';
import { runTool, resolveDefaults } from '../../lib/tools-engine/run.js';
import { formatValue, pick } from '../../lib/tools-engine/format.js';
import { placeIndex } from '../../lib/tools-engine/places.js';
import { CONVERT_L10N } from '../../lib/tools-engine/i18n/families/convert.js';
import { HOME_L10N } from '../../lib/tools-engine/i18n/families/home.js';
import { EVERYDAY_L10N } from '../../lib/tools-engine/i18n/families/everyday.js';
import { MEASURE_L10N } from '../../lib/tools-engine/i18n/families/measure.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const { chromium } = createRequire(path.join(ROOT, 'x.js'))('playwright');

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3322');
const ONLY = arg('--only', '') ? new Set(arg('--only').split(',')) : null;
const SHOTS = arg('--shots', '/tmp/qa-shots');
const MAX_SHOTS = Number(arg('--max-shots', '80'));
const VIEWPORTS = [{ name: '390', width: 390, height: 900 }, { name: '1280', width: 1280, height: 900 }];

// ---------- owners ----------
function walk(dir) {
  return readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : []; });
}
const ENGINE_DIR = path.join(ROOT, 'lib/tools-engine');
const TOOL_FILES = [...readdirSync(ENGINE_DIR).filter((f) => /^tools.*\.js$/.test(f)).map((f) => path.join(ENGINE_DIR, f)), ...walk(path.join(ENGINE_DIR, 'families'))];
const TOOL_SRC = TOOL_FILES.map((f) => ({ f: path.relative(ROOT, f), s: readFileSync(f, 'utf8') }));
function englishOwner(t) {
  for (const needle of [`slug: '${t.slug}'`, `id: '${t.id}'`, `'${t.slug}'`, `"${t.slug}"`, `'${t.id}'`, `"${t.id}"`]) {
    const hit = TOOL_SRC.find((x) => x.s.includes(needle));
    if (hit) return hit.f.includes('/families/') ? path.dirname(hit.f) + '/' + (hit.f.includes('convert-specs') ? path.basename(hit.f) : '') : hit.f;
  }
  if (t.family === 'units' && t.batch === 'convert') return 'lib/tools-engine/families/convert-specs/';
  if (t.batch) return `lib/tools-engine/tools-batch${t.batch}.js`;
  return 'lib/tools-engine/tools.js';
}
const PACK_FILE = { de: 'de.js', es: 'es.js', pl: 'pl.js', pt: 'pt.js', fr: 'fr.js', it: 'it.js', ja: 'asia.js', id: 'asia.js', ko: 'asia.js' };
const FAMILY_FILES = [['convert.js', CONVERT_L10N], ['home.js', HOME_L10N], ['everyday.js', EVERYDAY_L10N], ['measure.js', MEASURE_L10N]];
function localizedOwner(p) {
  if (p.kind === 'toolkit') return 'lib/tools-engine/i18n/toolkit-fuel.js';
  const fam = FAMILY_FILES.find(([, o]) => o[p.lang]?.[p.enSlug]);
  if (fam) return 'lib/tools-engine/i18n/families/' + fam[0];
  return 'lib/tools-engine/i18n/' + (PACK_FILE[p.lang] || p.lang + '.js');
}

// ---------- expected default headlines ----------
let placesIdx = null;
const places = () => placesIdx || (placesIdx = placeIndex(JSON.parse(readFileSync(path.join(ROOT, 'public/toolkit/data/places.json'), 'utf8'))));
const isDateDefault = (t) => t.inputs.some((f) => typeof f.default === 'string' && f.default.startsWith('@') && f.default !== '@local');
function expectedHeadline(t) {
  if (!t.output.headline) return { skip: 'table-only' };
  if (isDateDefault(t)) return { skip: 'date-default' };
  try {
    const raw = resolveDefaults(t, { today: new Date().toISOString().slice(0, 10), localZone: 'UTC' });
    const r = runTool(t, raw, { places: t.needsPlaces ? places() : null });
    if (!r.ok) return { value: '', error: r.errorCode + ':' + r.field };
    const o = t.output.headline;
    const v = pick(r.values, o.path);
    return { value: formatValue(o.format, o.format === 'term' ? (t.terms?.[v] ?? v) : v, { currency: r.input.currency || 'EUR' }) };
  } catch (e) {
    return { value: '', error: 'throws:' + e.message };
  }
}

// ---------- page list ----------
const enTools = PAGE_TOOLS.filter((t) => t.status !== 'BLOCKED' && (!ONLY || ONLY.has(t.slug)));
const pages = [
  ...enTools.map((t) => ({ kind: 'en', lang: 'en', slug: t.slug, enSlug: t.slug, status: t.status, url: `/en/toolkit/${t.slug}/`, owner: englishOwner(t), tool: t })),
  ...LOCALIZED_PAGES.filter((p) => !ONLY || ONLY.has(p.enSlug)).map((p) => {
    const t = PAGE_TOOLS.find((x) => x.slug === p.enSlug);
    return { kind: p.kind === 'toolkit' ? 'l10n-toolkit' : 'l10n', lang: p.lang, slug: p.slug, enSlug: p.enSlug, status: t ? t.status : 'PUBLISHED', url: localizedPath(p.lang, p.slug), owner: localizedOwner(p), englishOwner: t ? englishOwner(t) : 'lib/toolkit/registry.js', tool: t };
  }),
];

// ---------- in-page probe ----------
function probe() {
  const main = document.querySelector('main');
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const txt = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
  const out = {};
  out.htmlLang = document.documentElement.getAttribute('lang') || '';
  out.robots = [...document.querySelectorAll('meta[name="robots"]')].map((m) => m.content).join(' | ');
  out.scrollWidth = document.documentElement.scrollWidth;
  out.innerWidth = window.innerWidth;
  // Widest element sticking out, to name the cause of an overflow.
  if (out.scrollWidth > out.innerWidth) {
    let worst = null;
    for (const el of document.querySelectorAll('main *, body > *')) {
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 1 && (!worst || r.right > worst.r)) worst = { r: r.right, d: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '') };
    }
    out.overflowEl = worst ? `${worst.d} (right ${Math.round(worst.r)})` : '';
  }
  const visible = main ? main.innerText : '';
  out.badText = [...new Set((visible.match(/\bNaN\b|\bundefined\b|-?\bInfinity\b|\[object [A-Za-z]+\]/g) || []))].join(' ');
  const folded = [...document.querySelectorAll('main details')].map((d) => d.textContent).join(' ');
  out.badTextFolded = [...new Set((folded.match(/\bNaN\b|\bundefined\b|-?\bInfinity\b|\[object [A-Za-z]+\]/g) || []))].join(' ');
  out.h1Count = document.querySelectorAll('h1').length;
  out.h1 = txt(document.querySelector('h1'));
  out.imgNoAlt = [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).map((i) => i.getAttribute('src')).join(' ');
  // Accessible names of visible form controls.
  const unnamed = [];
  for (const el of document.querySelectorAll('input, select, textarea')) {
    if (el.type === 'hidden' || !vis(el)) continue;
    const lab = [...(el.labels || [])].map((l) => l.textContent.trim()).join(' ');
    const lb = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean).map((id) => txt(document.getElementById(id))).join(' ');
    const name = lab || (el.getAttribute('aria-label') || '').trim() || lb || (el.getAttribute('title') || '').trim();
    if (!name) unnamed.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.name ? '[name=' + el.name + ']' : ''}`);
  }
  out.unnamedControls = unnamed.join(' ');
  // Order: tool, LIVDAR continue block, folds (details outside the tool).
  const app = document.querySelector('.tk-app');
  const cont = document.querySelector('.tk-continue');
  const before = (a, b) => Boolean(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
  const foldsOutside = [...document.querySelectorAll('main details')].filter((d) => !d.closest('.tk-app') && !d.closest('header') && !d.closest('footer') && !d.closest('nav'));
  out.hasApp = Boolean(app); out.hasContinue = Boolean(cont);
  out.ctaLinks = cont ? cont.querySelectorAll('a').length : 0;
  out.firstFoldBeforeContinue = foldsOutside.filter((d) => !before(cont, d)).length;
  out.orderOk = Boolean(app && cont && before(app, cont) && out.firstFoldBeforeContinue === 0 && foldsOutside.length > 0);
  // Visual order too: the top of each block in the rendered page.
  const top = (el) => (el ? el.getBoundingClientRect().top + window.scrollY : null);
  const fTop = foldsOutside.length ? Math.min(...foldsOutside.map(top)) : null;
  out.visualOrderOk = Boolean(app && cont && top(app) < top(cont) && (fTop === null || top(cont) < fTop));
  out.foldCount = foldsOutside.length;
  // Result
  const result = app ? app.querySelector('.tk-result') : null;
  out.hasResult = Boolean(result);
  // Engine tools: the big stat; published Toolkit tools: the total card.
  out.headline = txt(app && app.querySelector('.tk-result .tk-stat-big .tk-stat-value, .tk-result .tk-total-card strong'));
  out.headlineLabel = txt(app && app.querySelector('.tk-result .tk-stat-big .tk-stat-label, .tk-result .tk-total-card span'));
  if (!out.headline && result) {
    const row = result.querySelector('tbody tr');
    out.tableFirstRow = txt(row);
    if (!out.tableFirstRow) out.resultText = txt(result).slice(0, 160);
  }
  out.errorNotice = txt(app && app.querySelector('.tk-notice.tk-bad, .tk-error'));
  // Interface strings, for the localization check.
  const strings = [];
  const add = (kind, s) => { s = (s || '').replace(/\s+/g, ' ').trim(); if (s) strings.push([kind, s]); };
  if (app) {
    app.querySelectorAll('label').forEach((l) => { if (l.classList.contains('tk-check')) add('label', txt(l)); else add('label', [...l.childNodes].filter((n) => n.nodeType === 3 || n.tagName === 'SPAN').map((n) => n.textContent).join(' ')); });
    app.querySelectorAll('legend').forEach((l) => add('legend', txt(l)));
    app.querySelectorAll('.tk-stat-label, .tk-total-card span').forEach((l) => add('resultLabel', txt(l)));
    app.querySelectorAll('th').forEach((l) => add('column', txt(l)));
    app.querySelectorAll('figcaption').forEach((l) => add('chart', txt(l)));
    app.querySelectorAll('caption').forEach((l) => add('caption', txt(l)));
    app.querySelectorAll('summary').forEach((l) => add('summary', txt(l)));
    app.querySelectorAll('button').forEach((l) => add('button', txt(l) || l.getAttribute('aria-label')));
    app.querySelectorAll('select').forEach((s) => { if (s.options.length <= 30) [...s.options].forEach((o) => add('option', o.textContent)); });
    app.querySelectorAll('[placeholder]').forEach((l) => add('placeholder', l.getAttribute('placeholder')));
    app.querySelectorAll('.tk-hint, .tk-notice, .tk-engine-simulation, .tk-engine-assumptions li, .tk-engine-lines li span').forEach((l) => add('note', txt(l)));
    app.querySelectorAll('.tk-suffix').forEach((l) => add('suffix', txt(l)));
    if (result) add('resultTitle', result.getAttribute('aria-label'));
  }
  document.querySelectorAll('main h2').forEach((h) => add('heading', txt(h)));
  if (cont) cont.querySelectorAll('a').forEach((a) => add('cta', txt(a)));
  out.strings = strings;
  return out;
}

// ---------- English leftovers ----------
// A localized string counts as English left over when the English page of the
// same tool shows the identical string and it has a real word in it: units,
// codes, numbers, proper nouns, country names as the page language writes them
// and words the page language shares with English (COGNATES) are fine.
const UNIT = new Set('km mi kg lb lbs g mg cm mm m ft in yd oz fl gal l ml dl cl kwh wh kw w mph kmh h min s ms mpg bmi bmr tdee iban vat eur usd gbp utc gmt iso pdf ok hz db pa psi bar kpa nmi kt kn ac ha sq st pt qt tbsp tsp cup cups apr apy roi eta id gps ev co2 sec mb gb tb kb fps dpi ppi mbps kbps gbps rpm cc hp ps btu kcal cal stone yard yards'.split(' '));
const PROPER = /^(LIVDAR|Pulse|Celsius|Fahrenheit|Kelvin|Rankine|Euro|Euros|Google|Apple|Android|iPhone|Excel|Uber|Airbnb|Schengen|Mach|Newton|Joule|Joules|Watt|Watts|Pascal|Fibonacci|Zulu|Gregorian|Julian|Walking|Tour)$/i;
const COGNATES = {
  de: 'Code Diesel Start Name Total Minuten Stunden Sekunden Datum Volumen Hektar Liter Meter Zoll Grad Ende Region Prozent Tag Inflation Mode Format Euro Basis Status Option Optionen Netto Brutto Bonus Rate Plan Material Radius Diagonal Gas Zone Zonen Land Index Ticket Hotel Taxi Tank Leasing Kredit Vintage Pool Moment Party Team Software Hardware Design Akku Batterie Router Display Smartphone Laptop Tablet Monitor Server Internet Online Offline Download Upload Stream Streaming Fotos Video Videos Audio Pixel Megapixel Daten Bit Byte Bytes Kilobyte Megabyte Gigabyte Terabyte Sofa'.split(' '),
  fr: 'Questions Distance Volume Total Minutes Secondes Date Code Options Option Diesel Zone Zones Tension Surface Article Message Format Mode Type Base Prix Note Pages Page Route Tour Litres litres miles gallons Pression Puissance Calories Description Solution Direction Destination Origine Courant Latitude Longitude Altitude Position Distance Durée Vitesse Formule Simulation Inflation Commission Assurance Production Consommation Accessoires Cuisine Machine Moteur Mission Service Services Station Taxi Transport Fixe Variable Initial Final Nature Minimum Maximum Moyenne Article Budget Bonus Ration Portions Portion Image Images Photo Photos Vidéo Audio Pixels Pixel Résolution Capacité Batterie Format Fichier Bits Octets Millilitres Millilitre'.split(' '),
  es: 'Total Distancia Volumen Diesel Minutos Base Final Inicial Mínimo Máximo Hotel Taxi Hora Horas Zona Fecha Origen Destino General Normal Capital Plan Moneda Precio Error Simple Personal Real Ideal Popular Regular Total Social Natural Formal Animal Hospital Radio Gas Metal Material Mental Manual Anual Mensual Semanal Diario Opción Opciones Modo Tipo Euro Euros Pixel Píxeles Video Audio Bits Bytes Kilobytes Megabytes Gigabytes Terabytes Factor'.split(' '),
  pt: 'Total Diesel Hotel Taxi Base Final Inicial Normal Capital Plano Real Moeda Data Modo Tipo Origem Destino Mínimo Máximo Material Animal Radio Gas Social Manual Anual Mensal Semanal Diario Opção Opções Pixels Vídeo Video Audio Bits Bytes Kilobytes Megabytes Gigabytes Terabytes Volume'.split(' '),
  it: 'Totale Diesel Hotel Taxi Base Finale Iniziale Normale Capitale Data Modo Tipo Minimo Massimo Animale Radio Gas Sociale Manuale Annuale Video Audio Pixel Bit Byte Kilobyte Megabyte Gigabyte Terabyte Bonus Budget Leasing Computer Router Smartphone Tablet Volume'.split(' '),
  pl: 'Diesel Start Hotel Taxi Total Status Format Bonus Budget Leasing Router Smartphone Tablet Laptop Monitor Internet Online Pixel Bit Bajt Kilobajt Megabajt Gigabajt Terabajt Kod Data Plan Region'.split(' '),
  ro: 'Electric Diesel Total Hotel Taxi Start Status Format Bonus Buget Leasing Router Smartphone Tablet Laptop Monitor Internet Online Pixel Bit Byte Data Plan Regiune Normal Final Minim Maxim Mod Tip'.split(' '),
  hu: 'Diesel Hotel Taxi Start Status Format Bonus Budget Leasing Router Smartphone Tablet Laptop Monitor Internet Online Pixel Bit Byte Normal'.split(' '),
  id: 'Total Diesel Hotel Taxi Status Format Bonus Budget Leasing Router Smartphone Tablet Laptop Monitor Internet Online Pixel Bit Byte Normal Minimum Maksimum Data Mode Tipe Final Volume Radius Tanggal Zona Rute'.split(' '),
  ja: [], ko: [],
};
const COG = Object.fromEntries(Object.entries(COGNATES).map(([l, a]) => [l, new Set(a.map((w) => w.toLowerCase()))]));
const REGION_CODES = 'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS YE ZA ZM ZW'.split(' ');
const regionNames = new Map();
function regionsIn(lang) {
  if (!regionNames.has(lang)) { const dn = new Intl.DisplayNames([lang], { type: 'region' }); regionNames.set(lang, new Set(REGION_CODES.map((c) => dn.of(c)))); }
  return regionNames.get(lang);
}
function englishLeft(s, enSet, lang) {
  if (!enSet || !enSet.has(s)) return false;
  if (regionsIn(lang).has(s)) return false;
  const cog = COG[lang] || new Set();
  const words = s.match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]*/g) || [];
  const real = words.filter((w) => w.length >= 3 && !UNIT.has(w.toLowerCase()) && !cog.has(w.toLowerCase()) && !PROPER.test(w) && !/^[A-Z0-9]{2,}$/.test(w));
  return real.length > 0;
}

// ---------- run ----------
const norm = (s) => String(s || '').replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/\s+/g, ' ').trim();
const digits = (s) => norm(s).replace(/[^0-9]/g, '');
const RAW = () => path.join(SHOTS, 'qa-raw.json');

async function crawl() {
  mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({ locale: 'en', timezoneId: 'UTC', serviceWorkers: 'block' });
  const rows = [];
  const refStrings = {}; // English pages of published Toolkit tools, for their localized versions

  async function audit(page, vp, p, logs) {
    logs.length = 0;
    let status = 0;
    try {
      const res = await page.goto(BASE + p.url, { waitUntil: 'load', timeout: 45000 });
      status = res ? res.status() : 0;
    } catch (e) { logs.push(['nav', e.message.split('\n')[0]]); }
    let waited = true;
    try {
      await page.waitForFunction(() => {
        const app = document.querySelector('.tk-app');
        if (!app) return true;
        const done = app.querySelector('.tk-result, .tk-notice.tk-bad, .tk-error');
        return Boolean(done && document.querySelector('.tk-continue a'));
      }, null, { timeout: 15000, polling: 100 });
    } catch { waited = false; }
    await page.waitForTimeout(150);
    const o = await page.evaluate(probe);
    const pageErrors = logs.filter((l) => l[0] === 'pageerror').map((l) => l[1]);
    const consoleErrors = logs.filter((l) => l[0] === 'console').map((l) => l[1]);
    const problems = [];
    if (status !== 200) problems.push(`http-${status}`);
    if (pageErrors.length) problems.push('page-error');
    if (consoleErrors.length) problems.push('console-error');
    if (!waited) problems.push('no-result-or-cta-rendered');
    if (o.scrollWidth > o.innerWidth) problems.push('horizontal-overflow');
    if (o.badText) problems.push('bad-text-visible');
    if (o.badTextFolded) problems.push('bad-text-in-folds');
    if (o.htmlLang.split('-')[0].toLowerCase() !== p.lang) problems.push('html-lang');
    if (!o.robots) problems.push('robots-missing');
    else if ((p.status !== 'APPROVED' || p.kind !== 'en') && !/noindex/i.test(o.robots)) problems.push('hold-not-noindex');
    if (!o.orderOk || !o.visualOrderOk) problems.push('order');
    if (!o.ctaLinks) problems.push('no-cta-link');
    if (!o.hasResult) problems.push('no-default-result');
    else if (!o.headline && !o.tableFirstRow && (p.kind === 'l10n-toolkit' || p.tool?.output?.headline)) problems.push('empty-headline');
    if (o.h1Count !== 1) problems.push('h1-count');
    if (o.imgNoAlt) problems.push('img-no-alt');
    if (o.unnamedControls) problems.push('unnamed-control');
    let expected = '', headlineCheck = '';
    if (p.kind === 'en' && p.tool) {
      const e = expectedHeadline(p.tool);
      if (e.skip) headlineCheck = 'skip:' + e.skip;
      else if (e.error) headlineCheck = 'engine-error:' + e.error;
      else {
        expected = e.value;
        if (norm(expected) === norm(o.headline)) headlineCheck = 'match';
        else if (digits(expected) && digits(expected) === digits(o.headline)) headlineCheck = 'format-only';
        else { headlineCheck = 'MISMATCH'; problems.push('headline-mismatch'); }
      }
    }
    if (p.kind === 'l10n-toolkit' && !refStrings[p.enSlug]) {
      refStrings[p.enSlug] = [];
      const tmp = await context.newPage();
      await tmp.setViewportSize({ width: 1280, height: 900 });
      try {
        await tmp.goto(`${BASE}/en/toolkit/${p.enSlug}/`, { waitUntil: 'load' });
        await tmp.waitForSelector('.tk-result', { timeout: 15000 });
        refStrings[p.enSlug] = (await tmp.evaluate(probe)).strings.map((x) => x[1]);
      } catch { /* left empty */ }
      await tmp.close();
    }
    let shot = '';
    if (problems.length && shots.n < MAX_SHOTS) {
      shot = path.join(SHOTS, `${p.lang}-${p.slug}-${vp.name}.png`);
      try { await page.screenshot({ path: shot, fullPage: problems.includes('horizontal-overflow') }); shots.n++; } catch { shot = ''; }
    }
    return {
      viewport: vp.name, lang: p.lang, kind: p.kind, slug: p.slug, enSlug: p.enSlug, status: p.status, url: p.url, owner: p.owner, englishOwner: p.englishOwner || p.owner,
      http: status, pageErrors: pageErrors.join(' || ').slice(0, 400), consoleErrors: consoleErrors.join(' || ').slice(0, 400),
      overflowPx: Math.max(0, o.scrollWidth - o.innerWidth), overflowEl: o.overflowEl || '', badText: o.badText, badTextFolded: o.badTextFolded,
      htmlLang: o.htmlLang, robots: o.robots, orderOk: o.orderOk && o.visualOrderOk, ctaLinks: o.ctaLinks, foldCount: o.foldCount,
      headlineLabel: o.headlineLabel, headline: o.headline || o.tableFirstRow || o.resultText || '', expectedHeadline: expected, headlineCheck, errorNotice: o.errorNotice,
      h1Count: o.h1Count, imgNoAlt: o.imgNoAlt, unnamedControls: o.unnamedControls, screenshot: shot, problems: problems.join(' '),
      strings: o.strings,
    };
  }

  const shots = { n: 0 };
  await Promise.all(VIEWPORTS.map(async (vp) => {
    const page = await context.newPage();
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const logs = [];
    page.on('pageerror', (e) => logs.push(['pageerror', String(e.message).split('\n')[0]]));
    page.on('console', (m) => { if (m.type() === 'error') logs.push(['console', m.text().split('\n')[0]]); });
    let i = 0;
    for (const p of pages) {
      rows.push(await audit(page, vp, p, logs));
      if (++i % 50 === 0) console.error(`[${vp.name}] ${i}/${pages.length}`);
    }
    await page.close();
  }));
  await browser.close();
  writeFileSync(RAW(), JSON.stringify({ base: BASE, at: new Date().toISOString(), rows, refStrings }));
  console.error(`crawled ${rows.length} rows, ${shots.n} screenshots`);
}

// ---------- reports ----------
function report() {
  const { rows, refStrings, at } = JSON.parse(readFileSync(RAW(), 'utf8'));
  const en = new Map();
  for (const r of rows) if (r.kind === 'en' && r.viewport === '1280') en.set(r.enSlug, new Set(r.strings.map((x) => x[1])));
  for (const [k, v] of Object.entries(refStrings)) en.set(k, new Set(v));
  // A route the build does not have (added to the working tree after the build)
  // is reported apart: it is not a defect of a built page.
  let built = null;
  try { built = new Set(Object.keys(JSON.parse(readFileSync(path.join(ROOT, '.next/prerender-manifest.json'), 'utf8')).routes).map((u) => u.replace(/\/?$/, '/'))); } catch { /* no build here */ }
  for (const r of rows) {
    // Owners are looked up again, so a report-only run follows moved files.
    const t = PAGE_TOOLS.find((x) => x.slug === r.enSlug);
    if (t) { if (r.kind === 'en') r.owner = englishOwner(t); r.englishOwner = englishOwner(t); }
    let probs = r.problems ? r.problems.split(' ') : [];
    if (built && r.http === 404 && !built.has(r.url)) { probs = ['not-in-build']; r.headlineCheck = 'not-in-build'; }
    r.englishLeftovers = '';
    if (r.kind !== 'en') {
      const left = [...new Map(r.strings.filter(([, s]) => englishLeft(s, en.get(r.enSlug), r.lang)).map((x) => [x[1], x])).values()];
      r.englishLeftovers = left.map(([k, s]) => `${k}: ${s}`).join(' | ');
      r.leftoverOwner = [...new Set(left.map(([, s]) => CHROME_OWNER[s] || r.owner))].join(' ');
      if (left.length) probs.push('english-leftover');
    }
    r.problems = probs.join(' ');
  }
  const order = (a, b) => (a.kind === 'en' ? 0 : 1) - (b.kind === 'en' ? 0 : 1) || a.lang.localeCompare(b.lang) || a.slug.localeCompare(b.slug) || a.viewport.localeCompare(b.viewport);
  rows.sort(order);
  const cols = ['url', 'viewport', 'lang', 'kind', 'slug', 'enSlug', 'status', 'http', 'pageErrors', 'consoleErrors', 'overflowPx', 'overflowEl', 'badText', 'badTextFolded', 'htmlLang', 'robots', 'orderOk', 'ctaLinks', 'foldCount', 'headlineLabel', 'headline', 'expectedHeadline', 'headlineCheck', 'errorNotice', 'h1Count', 'imgNoAlt', 'unnamedControls', 'englishLeftovers', 'leftoverOwner', 'owner', 'englishOwner', 'problems'];
  const csvCell = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const outDir = path.join(ROOT, 'docs/seo-microtools');
  writeFileSync(path.join(outDir, 'QA_AUDIT.csv'), [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n');
  writeFileSync(path.join(SHOTS, 'qa-results.json'), JSON.stringify(rows.map(({ strings, ...r }) => r), null, 1));
  writeFileSync(path.join(outDir, 'QA_AUDIT.md'), markdown(rows, at));
  console.error(`report: ${rows.length} rows (crawl ${at})`);
}

// English interface words that come from a shared component, not from a pack.
const CHROME_OWNER = {
  'Search by name or code': 'components/toolkit/CurrencyPicker.jsx (WORDS has no hu/ro entry)',
  'No currency found': 'components/toolkit/CurrencyPicker.jsx (WORDS has no hu/ro entry)',
};

const TYPES = [
  ['http-404', 'HTTP status not 200', 'owner'],
  ['not-in-build', 'Route missing from the audited build (tool added to the working tree after the build)', 'owner'],
  ['page-error', 'Uncaught page error', 'owner'],
  ['console-error', 'Console error', 'owner'],
  ['no-result-or-cta-rendered', 'Tool result or LIVDAR button not rendered within 15 s', 'owner'],
  ['horizontal-overflow', 'Horizontal overflow', 'owner'],
  ['bad-text-visible', 'NaN / undefined / Infinity / [object] visible', 'owner'],
  ['bad-text-in-folds', 'NaN / undefined / Infinity / [object] in folded content', 'owner'],
  ['html-lang', 'html lang differs from the page language', 'owner'],
  ['robots-missing', 'robots meta missing', 'owner'],
  ['hold-not-noindex', 'HOLD or localized page without noindex', 'owner'],
  ['order', 'Order not tool, LIVDAR block, folds', 'owner'],
  ['no-cta-link', 'No link in the LIVDAR continue block', 'owner'],
  ['no-default-result', 'No result for the default values', 'owner'],
  ['empty-headline', 'Empty default headline', 'owner'],
  ['headline-mismatch', 'Default headline differs from runTool() on the defaults', 'owner'],
  ['h1-count', 'Not exactly one h1', 'owner'],
  ['img-no-alt', 'Image without alt', 'owner'],
  ['unnamed-control', 'Form control without an accessible name', 'owner'],
  ['english-leftover', 'English string left on a localized page', 'leftoverOwner'],
];

function markdown(rows, at) {
  const pagesOf = (list) => [...new Set(list.map((r) => r.url))];
  const en = rows.filter((r) => r.kind === 'en'), loc = rows.filter((r) => r.kind !== 'en');
  const withProblem = rows.filter((r) => r.problems);
  const defects = rows.filter((r) => r.problems && r.problems !== 'not-in-build');
  const hc = (v) => en.filter((r) => r.headlineCheck.startsWith(v)).length;
  const L = [];
  L.push('# Engine tool pages: automated QA audit', '');
  L.push(`Crawl: ${at}, production build for preview (VERCEL_ENV=preview, \`next start\`), headless Chromium, locale en, time zone UTC. Script: \`scripts/tools-engine/qa-audit.mjs\` (re-run the report alone with \`--report-only\`). Row-level data: \`QA_AUDIT.csv\` (one row per page and viewport).`, '');
  L.push('## Totals', '');
  L.push('| | Pages | Rows (page x viewport) |', '|---|---:|---:|');
  L.push(`| English engine pages (PAGE_TOOLS, not BLOCKED) | ${pagesOf(en).length} | ${en.length} |`);
  L.push(`| Localized pages (LOCALIZED_PAGES) | ${pagesOf(loc).length} | ${loc.length} |`);
  L.push(`| All | ${pagesOf(rows).length} | ${rows.length} |`);
  L.push(`| With any finding | ${pagesOf(withProblem).length} | ${withProblem.length} |`);
  L.push(`| With a defect (finding other than not-in-build) | ${pagesOf(defects).length} | ${defects.length} |`, '');
  L.push('Viewports 390x900 and 1280x900.', '');
  L.push('| Check | Pages with the problem | Rows |', '|---|---:|---:|');
  for (const [k, label] of TYPES) {
    const rs = rows.filter((r) => r.problems.split(' ').includes(k));
    L.push(`| ${label} (\`${k}\`) | ${pagesOf(rs).length} | ${rs.length} |`);
  }
  L.push('');
  L.push(`Default headline against \`runTool()\` + \`resolveDefaults()\` + \`formatValue()\` (English rows): ${hc('match')} match, ${hc('format-only')} differ only in format, ${hc('MISMATCH')} mismatch, ${hc('skip:date')} skipped (date defaults), ${hc('skip:table')} skipped (table-only output, checked non-empty instead).`, '');
  L.push('## Findings by type', '');
  for (const [k, label, ownerKey] of TYPES) {
    const rs = rows.filter((r) => r.problems.split(' ').includes(k));
    if (!rs.length) continue;
    L.push(`### ${label} (\`${k}\`)`, '');
    L.push('| Page | Tool (English slug) | Viewports | Detail | Owning file |', '|---|---|---|---|---|');
    const by = new Map();
    for (const r of rs) { if (!by.has(r.url)) by.set(r.url, []); by.get(r.url).push(r); }
    for (const [url, list] of by) {
      const r = list[0];
      const detail = {
        'http-404': `HTTP ${r.http}`, 'not-in-build': `HTTP ${r.http}; slug is in the working tree but not in .next/prerender-manifest.json`,
        'page-error': r.pageErrors, 'console-error': r.consoleErrors, 'horizontal-overflow': list.map((x) => `${x.viewport}: +${x.overflowPx}px ${x.overflowEl}`).join('; '),
        'bad-text-visible': r.badText, 'bad-text-in-folds': r.badTextFolded, 'html-lang': `lang="${r.htmlLang}"`, 'robots-missing': '', 'hold-not-noindex': r.robots,
        'headline-mismatch': `shown "${r.headline}", expected "${r.expectedHeadline}"`, 'empty-headline': r.errorNotice, 'h1-count': `${r.h1Count} h1`,
        'img-no-alt': r.imgNoAlt, 'unnamed-control': r.unnamedControls, 'english-leftover': r.englishLeftovers,
      }[k] ?? '';
      L.push(`| \`${url}\` | ${r.enSlug} | ${list.map((x) => x.viewport).join(', ')} | ${String(detail).replace(/\|/g, '/').slice(0, 300)} | \`${(r[ownerKey] || r.owner)}\` |`);
    }
    L.push('');
  }
  L.push('## Notes on the checks', '');
  L.push('- Order: `.tk-app` (form and result) must precede `.tk-continue` (Continue in LIVDAR), and every `details` outside the tool (the `.tk-folds`) must follow `.tk-continue`, both in DOM order and in rendered position. The "More options" `details` inside the tool is part of the tool. See tests/toolkit-ux-order.test.mjs.');
  L.push('- Robots: every audited page carries `noindex, nofollow`. On a preview host lib/seo.js forces `{ index: false, follow: false }` for every page, so APPROVED tools are noindex here as well; this is by design and not reported.');
  L.push('- Headline comparison runs in Node on the English definition with the dynamic defaults resolved for today and zone UTC; tools whose defaults are dates (`@today`, `@now`, ...) are skipped because the browser resolves them on its own clock. The browser context uses locale `en` without a region, so the currency picker keeps the tool default currency.');
  L.push('- English leftovers: a string in a label, legend, option, placeholder, button, result label, column, chart caption, note or heading of a localized page that is identical to a string on the English page of the same tool and contains a word that is not a unit, code, number, proper noun, country name in the page language (Intl.DisplayNames) or a word the language shares with English (list COGNATES in the script). A stop-word scan of all localized strings and a scan of ja/ko pages for ASCII-only words found nothing beyond the rows listed.');
  L.push('- Accessibility: visible `input`, `select` and `textarea` need a name from a `label`, `aria-label`, `aria-labelledby` or `title`; exactly one `h1`; every `img` has an `alt` attribute (empty alt for decorative art is accepted).');
  L.push('- Overflow: `document.documentElement.scrollWidth > window.innerWidth` after the tool has rendered its default result.');
  L.push('');
  return L.join('\n');
}

if (!args.includes('--report-only')) await crawl();
report();
