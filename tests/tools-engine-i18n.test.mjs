// Localized engine tool pages: every translated tool is complete, its worked
// examples compute, its words and numbers are in its language, nothing is
// routed or indexable in production, and English output is unchanged.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { engineToolBySlug, PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { placeIndex } from '../lib/tools-engine/places.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { LOCALIZED_FORMATS } from '../lib/tools-engine/i18n/format.js';
import { LOCALE_PACKS, LOCALIZED_PAGES, localizeTool, routedLocalizedPages, localizedRobots, translateAssumption, toolAlternates, APPROVED_LOCALIZATIONS, UI, TOOL_LOCALES } from '../lib/tools-engine/i18n/index.js';
import { MESSAGES_L10N } from '../lib/tools-engine/i18n/ui.js';
import { LOCALES } from '../lib/i18n.js';

const ENGINE_PAGES = LOCALIZED_PAGES.filter((p) => p.kind === 'engine');
const places = placeIndex(JSON.parse(fs.readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url))));
const DASH = /[\u2010-\u2015\u2212]/;
const PROD = { VERCEL_ENV: 'production' };

// Hand-written pages, plus the converter pages built by the central generator
// (i18n/auto): one per pair converter and language without a hand-written one.
// Converter generator: a fixed count. Translation memory: grows as the memory
// is filled, so it is counted from the packs (tests/tools-engine-i18n-tm.test.mjs
// checks those pages).
const MEMORY = Object.values(LOCALE_PACKS).reduce((n, p) => n + Object.values(p.tools).filter((t) => t.auto === 'tm').length, 0);
const GENERATED = 601 + MEMORY;
test('localized pages: 375 hand-written, 601 converter and the memory pages in 9 languages, unique slugs per language, each for a built tool', () => {
  assert.equal(ENGINE_PAGES.filter((p) => !p.generated).length, 375);
  assert.equal(ENGINE_PAGES.filter((p) => p.generated === 'convert').length, 601);
  assert.equal(ENGINE_PAGES.filter((p) => p.generated === 'tm').length, MEMORY);
  assert.equal(LOCALIZED_PAGES.length, 382 + GENERATED);
  assert.deepEqual(Object.keys(LOCALE_PACKS).sort(), ['de', 'es', 'fr', 'id', 'it', 'ja', 'ko', 'pl', 'pt']);
  for (const lang of Object.keys(LOCALE_PACKS)) {
    assert.ok(LOCALES.some((l) => l.code === lang), lang);
    const slugs = LOCALIZED_PAGES.filter((p) => p.lang === lang).map((p) => p.slug);
    assert.equal(new Set(slugs).size, slugs.length, lang);
  }
  for (const p of ENGINE_PAGES) {
    const t = engineToolBySlug(p.enSlug);
    assert.ok(t && t.slug, p.enSlug);
    assert.ok(['APPROVED', 'HOLD'].includes(t.status), p.enSlug);
    assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, p.slug);
    assert.ok(!PAGE_TOOLS.some((x) => x.slug === p.slug), `${p.slug} collides with an English slug`);
  }
});

test('every translated tool is complete: page text, all inputs, options, outputs and examples', () => {
  for (const p of ENGINE_PAGES) {
    const base = engineToolBySlug(p.enSlug);
    const t = LOCALE_PACKS[p.lang].tools[p.enSlug];
    const where = `${p.lang}:${p.enSlug}`;
    for (const k of ['slug', 'name', 'line', 'title', 'description', 'h1', 'intro', 'answer']) assert.ok(t[k] && t[k].length > 2, `${where} ${k}`);
    assert.equal(t.method.length, base.method.length, `${where} method`);
    assert.equal(t.limits.length, base.limits.length, `${where} limits`);
    assert.ok(t.title.endsWith('| LIVDAR') && t.title.length <= 75, `${where} title ${t.title.length}`);
    const minDesc = ['ja', 'ko'].includes(p.lang) ? 35 : 70;
    assert.ok(t.description.length >= minDesc && t.description.length <= 175, `${where} description ${t.description.length}`);
    for (const f of base.inputs) {
      assert.ok(t.labels?.[f.name], `${where} label ${f.name}`);
      if (f.type === 'select' && f.name !== 'currency' && !(f.options || []).every((o) => o.label === o.value || /^(L\/100 km|km\/L|mpg)/.test(o.label))) assert.ok(t.options?.[f.name], `${where} options ${f.name}`);
      if (t.options?.[f.name]) for (const o of f.options) assert.ok(t.options[f.name][o.value], `${where} option ${f.name}.${o.value}`);
      if (f.item) for (const i of f.item) assert.ok(t.items?.[f.name]?.[i.name], `${where} item ${f.name}.${i.name}`);
      if (f.placeholder) assert.ok(t.placeholders?.[f.name], `${where} placeholder ${f.name}`);
    }
    const o = base.output;
    for (const s of [o.headline, ...(o.stats || [])].filter(Boolean)) {
      const key = Array.isArray(s.path) ? s.path.join(',') : s.path;
      assert.ok(t.out?.[key], `${where} output ${key}`);
      assert.ok(LOCALIZED_FORMATS.includes(s.format), `${where} format ${s.format}`);
    }
    if (o.table) for (const c of o.table.columns) assert.ok(t.cols?.[c.path], `${where} column ${c.path}`);
    // A chart: its caption, axis, series and marks. The x axis or a series that
    // is also a column of the table it draws may take that column's name.
    if (o.chart) {
      const col = (path) => (o.table && o.chart.path === o.table.path ? t.cols?.[path] : undefined);
      assert.ok(t.chart?.label, `${where} chart label`);
      assert.ok(t.chart?.x || col(o.chart.x.path), `${where} chart x`);
      for (const s of o.chart.series) assert.ok(t.chart?.series?.[s.path] || col(s.path), `${where} chart series ${s.path}`);
      for (const m of o.chart.marks || []) assert.ok(t.chart?.marks?.[m.path], `${where} chart mark ${m.path}`);
      if (o.chart.fit) assert.ok(t.chart?.fit, `${where} chart fit`);
    }
    for (const tb of o.tables || []) {
      assert.ok(t.tableLabels?.[tb.path], `${where} table ${tb.path}`);
      for (const c of tb.columns) assert.ok(t.cols?.[c.path], `${where} column ${c.path}`);
    }
    for (const e of base.examples || []) assert.ok(t.examples?.[e.id], `${where} example ${e.id}`);
    for (const w of base.widgets || []) for (const k of Object.keys(w.labels || {})) assert.ok(t.widgets?.[w.kind]?.[k], `${where} control ${w.kind} ${k}`);
    // A figure: its caption and every word its drawing writes (output.figure.words).
    if (o.figure) {
      assert.ok(t.figure?.label, `${where} figure label`);
      for (const k of Object.keys(o.figure.words || {})) assert.ok(t.figure?.words?.[k], `${where} figure word ${k}`);
    }
    // A sound: the words of its button (output.tones).
    if (o.tones) for (const k of ['label', 'stop']) assert.ok(t.tones?.[k], `${where} tones ${k}`);
    // A colour picker: its label (output.picker).
    if (o.picker) assert.ok(t.picker?.label, `${where} picker label`);
  }
});

test('worked examples compute in every language and their assumptions are translated', () => {
  for (const p of ENGINE_PAGES) {
    const tool = localizeTool(engineToolBySlug(p.enSlug), p.lang);
    const ex = exampleResults(tool, tool.needsPlaces ? places : null);
    assert.ok(ex.length > 0, p.slug);
    for (const e of ex) assert.ok(e.ok && e.resultText, `${p.lang}:${p.slug} ${e.errorCode}`);
    const r = runTool(tool, resolveDefaults(tool, { today: '2026-12-16', localZone: 'Europe/Berlin', nowTime: '09:00' }), { places });
    assert.ok(r.ok, `${p.lang}:${p.slug} default`);
    for (const a of r.assumptions) assert.notEqual(translateAssumption(p.lang, a), a, `${p.lang}: untranslated assumption: ${a}`);
  }
});

test('numbers, money and dates follow the language', () => {
  assert.equal(formatValue('money', 52000, { currency: 'EUR', locale: 'de' }), '52.000,00\u00a0€');
  assert.equal(formatValue('money', 83200, { currency: 'PLN', locale: 'pl' }), '83\u00a0200,00\u00a0zł');
  assert.equal(formatValue('money', 1200, { currency: 'BRL', locale: 'pt' }), 'R$\u00a01.200,00');
  assert.equal(formatValue('days', 1, { locale: 'de' }), '1 Tag');
  assert.equal(formatValue('days', 3, { locale: 'pl' }), '3 dni');
  assert.equal(formatValue('weeksDays', [2, 1], { locale: 'pl' }), '2 tygodnie, 1 dzień');
  assert.equal(formatValue('weeksDays', [5, 3], { locale: 'es' }), '5 semanas, 3 días');
  assert.equal(formatValue('days', 12, { locale: 'ja' }), '12日');
  assert.equal(formatValue('duration', { minutes: 485 }, { locale: 'de' }), '8 Std. 05 Min.');
  assert.equal(formatValue('duration', { minutes: 485 }, { locale: 'ja' }), '8時間05分');
  assert.equal(formatValue('offsetDiff', 840, { locale: 'ja' }), '+14時間');
  assert.equal(formatValue('offsetDiff', 0, { locale: 'ko' }), '같은 시각');
  assert.equal(formatValue('km1', 12.34, { locale: 'de' }), '12,3 km');
  assert.equal(formatValue('weeksDays', [5, 1], { locale: 'fr' }), '5 semaines, 1 jour');
  assert.equal(formatValue('days', 365, { locale: 'it' }), '365 giorni');
  assert.equal(formatValue('duration', { minutes: 485 }, { locale: 'fr' }), '8 h 05 min');
  assert.equal(formatValue('qty', { n: 50.71, u: 'lb' }, { locale: 'it' }), '50,71 lb');
  // English is unchanged.
  assert.equal(formatValue('money', 52000, { currency: 'EUR' }), '€52,000.00');
  assert.equal(formatValue('duration', { minutes: 485 }), '8 h 05 min');
  assert.equal(formatValue('days', 3, { locale: 'en' }), '3 days');
});

test('example text is in the language of the page', () => {
  const de = exampleResults(localizeTool(engineToolBySlug('salary-converter'), 'de'), null)[0];
  assert.equal(de.inputText, 'Bruttolohn: 25; Pro: Stunde; Stunden pro Woche: 40; Bezahlte Wochen pro Jahr: 52; Arbeitstage pro Woche: 5');
  assert.equal(de.resultText, 'Pro Jahr: 52.000,00\u00a0€');
  const pl = exampleResults(localizeTool(engineToolBySlug('salary-converter'), 'pl'), null)[0];
  assert.match(pl.resultText, /^Rocznie: 72\u00a0800,00\u00a0zł$/);
  const es = exampleResults(localizeTool(engineToolBySlug('days-between-dates-calculator'), 'es'), null)[0];
  // Dates in the page's language, not ISO.
  assert.equal(es.inputText, 'Fecha de inicio: vie, 1 de enero de 2027; Fecha de fin: vie, 31 de diciembre de 2027; Contar también la fecha de fin: sí');
  assert.equal(es.resultText, 'Días: 365 días');
});

test('the default currency follows the market when the tool asks for one', () => {
  assert.equal(localizeTool(engineToolBySlug('salary-converter'), 'pl').inputs.find((f) => f.name === 'currency').default, 'PLN');
  assert.equal(localizeTool(engineToolBySlug('salary-converter'), 'pt').inputs.find((f) => f.name === 'currency').default, 'BRL');
  assert.equal(localizeTool(engineToolBySlug('salary-converter'), 'de').inputs.find((f) => f.name === 'currency').default, 'EUR');
  assert.equal(engineToolBySlug('salary-converter').inputs.find((f) => f.name === 'currency').default, 'EUR');
});

// Production publishes exactly the approved localizations (none on the work
// branch; the Wave 0 set on its release branch), and only of tools that are
// themselves published: a HOLD tool never gets a localized page in production.
test('publication: production routes, indexes and links in hreflang exactly the approved localizations', () => {
  const key = (p) => `${p.lang}:${p.enSlug}`;
  const approved = new Set(APPROVED_LOCALIZATIONS);
  assert.equal(approved.size, APPROVED_LOCALIZATIONS.length, 'no duplicate approval');
  for (const k of approved) {
    const p = LOCALIZED_PAGES.find((x) => key(x) === k);
    assert.ok(p, `approved localization without a page: ${k}`);
    if (p.kind === 'engine') assert.equal(engineToolBySlug(p.enSlug).status, 'APPROVED', `${k}: its English tool is not published`);
  }
  assert.deepEqual(routedLocalizedPages(PROD).map(key).sort(), [...approved].sort());
  for (const p of LOCALIZED_PAGES) assert.deepEqual(localizedRobots(p, PROD), { index: approved.has(key(p)), follow: true }, key(p));
  for (const p of LOCALIZED_PAGES) {
    const alt = toolAlternates(p.enSlug, `/en/toolkit/${p.enSlug}/`, PROD);
    const langs = LOCALIZED_PAGES.filter((x) => x.enSlug === p.enSlug && approved.has(key(x))).map((x) => x.lang);
    if (!langs.length) assert.equal(alt, null, key(p));
    else assert.deepEqual(alt.map(([l]) => l).filter((l) => l !== 'en' && l !== 'x-default').sort(), [...langs].sort(), key(p));
  }
  assert.equal(routedLocalizedPages({ VERCEL_ENV: 'preview' }).length, 382 + GENERATED);
  assert.equal(routedLocalizedPages({ VERCEL_ENV: 'preview', LIVDAR_ENGINE_PREVIEW: '0' }).length, APPROVED_LOCALIZATIONS.length);
  const alt = toolAlternates('nearest-airport-finder', '/en/toolkit/nearest-airport-finder/', { VERCEL_ENV: 'preview' });
  // In preview every localized page is linked: English first, then each language with a page.
  const withPage = LOCALIZED_PAGES.filter((p) => p.enSlug === 'nearest-airport-finder').map((p) => p.lang);
  assert.equal(alt[0][0], 'en');
  assert.deepEqual(alt.map(([l]) => l).filter((l) => l !== 'en' && l !== 'x-default').sort(), [...withPage].sort());
  assert.ok(['de', 'es', 'pl', 'pt', 'ja', 'id'].every((l) => withPage.includes(l)), 'hand-written languages stay');
});

test('interface strings are complete in every language and carry no dash variants', () => {
  const keys = Object.keys(UI.de);
  for (const lang of Object.keys(UI)) {
    assert.deepEqual(Object.keys(UI[lang]).sort(), [...keys].sort(), lang);
    assert.deepEqual(Object.keys(UI[lang].cta).sort(), ['areas', 'atlas', 'move', 'plan', 'pulse', 'stay', 'walkingTour', 'work'], lang);
    assert.ok(TOOL_LOCALES[lang], lang);
  }
  const all = JSON.stringify([UI, MESSAGES_L10N, Object.fromEntries(Object.entries(LOCALE_PACKS).map(([k, v]) => [k, { a: v.assumptions, t: v.tools }]))]);
  assert.ok(!DASH.test(all));
});

test('sitemaps: one English toolkit file, plus a language file and hreflang only for approved localizations', async () => {
  const { toolkitSitemapIds, localizedToolkitSitemapEntries, toolkitSitemapEntries } = await import('../lib/toolkit/sitemap.js');
  const langs = [...new Set(APPROVED_LOCALIZATIONS.map((k) => k.split(':')[0]))];
  assert.deepEqual([...toolkitSitemapIds(PROD)].sort(), ['en-toolkit', ...langs.map((l) => `${l}-toolkit`)].sort());
  for (const l of langs) assert.equal(localizedToolkitSitemapEntries(l, PROD).length - 1, APPROVED_LOCALIZATIONS.filter((k) => k.startsWith(l + ':')).length, l);
  if (!APPROVED_LOCALIZATIONS.length) assert.ok(toolkitSitemapEntries().every((e) => !e.alternates), 'no hreflang while nothing localized is published');
  if (APPROVED_LOCALIZATIONS.length) {
    // Release state: every localized entry is an approved page with its hreflang cluster.
    for (const l of langs) for (const e of localizedToolkitSitemapEntries(l, PROD).slice(1)) {
      const p = LOCALIZED_PAGES.find((x) => x.lang === l && e.url === `https://livdar.com/${l}/toolkit/${x.slug}/`);
      assert.ok(p && APPROVED_LOCALIZATIONS.includes(`${l}:${p.enSlug}`), e.url);
      assert.equal(e.alternates.languages.en, `https://livdar.com/en/toolkit/${p.enSlug}/`);
      assert.equal(e.alternates.languages['x-default'], `https://livdar.com/en/toolkit/${p.enSlug}/`);
    }
    return;
  }
  // Work branch: simulated approval of one page, then undone.
  APPROVED_LOCALIZATIONS.push('de:salary-converter');
  try {
    assert.deepEqual(toolkitSitemapIds(PROD), ['en-toolkit', 'de-toolkit']);
    const de = localizedToolkitSitemapEntries('de', PROD);
    assert.equal(de.length, 2);
    assert.equal(de[1].url, 'https://livdar.com/de/toolkit/stundenlohn-rechner/');
    assert.deepEqual(de[1].alternates.languages, { en: 'https://livdar.com/en/toolkit/salary-converter/', de: 'https://livdar.com/de/toolkit/stundenlohn-rechner/', 'x-default': 'https://livdar.com/en/toolkit/salary-converter/' });
    assert.deepEqual(localizedRobots({ lang: 'de', enSlug: 'salary-converter', slug: 'stundenlohn-rechner' }, PROD), { index: true, follow: true });
  } finally {
    APPROVED_LOCALIZATIONS.pop();
  }
  assert.deepEqual(toolkitSitemapIds(PROD), ['en-toolkit']);
});

test('edge: the localized path list matches the packs, and the market redirect lets only routed pages through', async () => {
  const edge = await import('../lib/tools-engine/i18n/edge-paths.js');
  const { decide } = await import('../lib/routing.js');
  const fromPacks = {};
  for (const p of ENGINE_PAGES) (fromPacks[p.lang] ??= []).push(p.slug);
  assert.deepEqual(edge.LOCALIZED_TOOLKIT_SLUGS, fromPacks);
  const fromToolkit = {};
  for (const p of LOCALIZED_PAGES.filter((x) => x.kind === 'toolkit')) (fromToolkit[p.lang] ??= []).push(p.slug);
  assert.deepEqual(edge.LOCALIZED_TOOLKIT_TOOL_SLUGS, fromToolkit);
  for (const k of edge.APPROVED_LOCALIZATIONS) {
    const [lang, en] = k.split(':');
    const p = LOCALIZED_PAGES.find((x) => x.lang === lang && x.enSlug === en);
    assert.ok(p && edge.APPROVED_LOCALIZED_SLUGS.includes(`${lang}:${p.slug}`), k);
  }
  const prod = { VERCEL_ENV: 'production' };
  assert.equal(edge.isLocalizedToolkitPath('/ja/toolkit/jisa-keisan/', {}), true);
  assert.equal(edge.isLocalizedToolkitPath('/ja/toolkit/', {}), true);
  assert.equal(edge.isLocalizedToolkitPath('/ja/toolkit/jisa-keisan/', prod), edge.APPROVED_LOCALIZED_SLUGS.includes('ja:jisa-keisan'));
  assert.equal(edge.isLocalizedToolkitPath('/ja/toolkit/jisa-keisan/', { LIVDAR_ENGINE_PREVIEW: '0' }), edge.APPROVED_LOCALIZED_SLUGS.includes('ja:jisa-keisan'));
  // On previews the edge checks the language only; the page (dynamicParams
  // false) answers 404 for a slug it does not have. Production is unchanged.
  assert.equal(edge.isLocalizedToolkitPath('/ja/toolkit/schengen-calculator/', {}), true);
  assert.equal(edge.isLocalizedToolkitPath('/ja/toolkit/schengen-calculator/', prod), false);
  assert.deepEqual([...edge.TOOLKIT_LANGS].sort(), [...new Set(LOCALIZED_PAGES.map((p) => p.lang))].sort());
  assert.equal(edge.isLocalizedToolkitPath('/nl/toolkit/', {}), false);
  assert.equal(edge.isLocalizedToolkitPath('/fr/toolkit/convertir-kg-en-livres/', {}), true);
  assert.equal(edge.isLocalizedToolkitPath('/it/toolkit/calcolo-ore-lavorate/', prod), edge.APPROVED_LOCALIZED_SLUGS.includes('it:calcolo-ore-lavorate'));
  for (const k of edge.APPROVED_LOCALIZED_SLUGS) { const [l, sl] = k.split(':'); assert.equal(edge.isLocalizedToolkitPath(`/${l}/toolkit/${sl}/`, prod), true, k); }
  assert.equal(edge.APPROVED_LOCALIZED_SLUGS.length, edge.APPROVED_LOCALIZATIONS.length);
  // decide() reads process.env; in tests that is a preview.
  if (process.env.VERCEL_ENV !== 'production' && process.env.LIVDAR_ENGINE_PREVIEW !== '0') {
    assert.equal(decide('/pt/toolkit/aeroporto-mais-proximo/', null).action, 'pass');
  }
});

test('fuel cost calculator: de, pl, pt, hu, ro and fr versions complete, routed on preview only, examples from the bulletin', async () => {
  const { FUEL_L10N } = await import('../lib/tools-engine/i18n/toolkit-fuel.js');
  const fuel = JSON.parse(fs.readFileSync(new URL('../lib/toolkit/data/fuel-prices.json', import.meta.url)));
  const { tripCost } = await import('../lib/toolkit/calc/fuel.js');
  assert.deepEqual(Object.keys(FUEL_L10N).sort(), ['de', 'fr', 'hu', 'ja', 'pl', 'pt', 'ro']);
  assert.equal(FUEL_L10N.fr.slug, 'calcul-essence-trajet');
  assert.deepEqual([FUEL_L10N.pt.slug, FUEL_L10N.hu.slug, FUEL_L10N.ro.slug], ['calculadora-de-combustivel', 'uzemanyag-kalkulator', 'calculator-combustibil']);
  assert.equal(FUEL_L10N.de.slug, 'spritkostenrechner');
  assert.equal(FUEL_L10N.pl.slug, 'kalkulator-paliwa');
  const EN_KEYS = ['fuel', 'fuels', 'distance', 'consumption', 'priceIn', 'ownPrice', 'pricePerKwh', 'pricePerGallon', 'pricePerLitre', 'people', 'extras', 'round', 'unitsAndCurrency', 'units', 'metric', 'imperial', 'gallon', 'usGallon', 'ukGallon', 'currency', 'hint', 'resultTitle', 'check', 'total', 'roundTrip', 'perPersonLine', 'fuelWord', 'electricityWord', 'tollsWord', 'perPerson', 'fuelUsed', 'energyUsed', 'per100km', 'per100mi', 'explain', 'noPrice', 'err'];
  for (const [lang, t] of Object.entries(FUEL_L10N)) {
    for (const k of EN_KEYS) assert.ok(t.tool[k] !== undefined, `${lang} tool.${k}`);
    assert.ok(t.title.endsWith('| LIVDAR') && t.title.length <= 75, `${lang} title ${t.title.length}`);
    assert.ok(t.description.length >= 70 && t.description.length <= 175, `${lang} description ${t.description.length}`);
    assert.equal(t.faq.length, 3); assert.equal(t.method.length, 4); assert.ok(t.limits.length >= 3); assert.equal(t.examples.length, 2);
    const all = JSON.stringify({ ...t, tool: { ...t.tool, hint: t.tool.hint('x'), explain: t.tool.explain('X', 'diesel', 'x'), noPrice: t.tool.noPrice('lpg') } });
    assert.ok(!DASH.test(all), `${lang} dash`);
    // Brazil is not in the bulletin: no start country, an example price said to be one.
    if (lang === 'pt') { assert.equal(t.defaults.country, ''); assert.equal(t.defaults.units, 'kmpl'); assert.ok(t.answer.includes('exemplo') && t.tool.hint('x').includes('exemplo')); }
    else if (lang === 'ja') { assert.equal(t.defaults.country, ''); assert.equal(t.defaults.units, 'kmpl'); }
    else assert.ok(fuel.countries[t.defaults.country].petrol95 > 0);
    if (t.hub) { const { hubUi } = await import('../lib/tools-engine/i18n/index.js'); for (const k of ['hubTitle', 'hubDescription', 'hubH1', 'hubIntro', 'allTools', 'tools', 'previewHold', 'continueIn']) assert.ok(hubUi(lang)[k], `${lang} hub ${k}`); }
    const p = LOCALIZED_PAGES.find((x) => x.kind === 'toolkit' && x.lang === lang);
    assert.deepEqual(localizedRobots(p, PROD), { index: false, follow: true });
    assert.ok(routedLocalizedPages({}).some((x) => x.slug === t.slug));
    assert.ok(!routedLocalizedPages(PROD).some((x) => x.slug === t.slug));
  }
  // The German example equals the calculation with the German bulletin price.
  const a = tripCost({ distance: 300, consumption: 6.5, price: fuel.countries.DE.petrol95, roundTrip: true, people: 2 });
  assert.ok(FUEL_L10N.de.examples[0].result.includes(new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(a.total)));
  assert.equal(toolAlternates('road-trip-fuel-cost-calculator', '/en/toolkit/road-trip-fuel-cost-calculator/', PROD), null);
  assert.deepEqual(toolAlternates('road-trip-fuel-cost-calculator', '/en/toolkit/road-trip-fuel-cost-calculator/', {}).map((x) => x[0]), ['en', 'de', 'pl', 'pt', 'hu', 'ro', 'fr', 'ja']);
  // Brazil, km/l: 430 km each way at 12 km/l and R$ 6 is 71,7 litres and R$ 430,00.
  const b = tripCost({ distance: 430, consumption: 12, consumptionUnit: 'kmpl', price: 6, roundTrip: true, people: 2 });
  assert.ok(FUEL_L10N.pt.examples[0].result.includes(new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(b.total)));
  const r = tripCost({ distance: 170, consumption: 6.5, price: fuel.countries.RO.petrol95, roundTrip: true, people: 2 });
  assert.ok(FUEL_L10N.ro.examples[0].result.includes(new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'EUR' }).format(r.total)));
});

test('browser: the engine tool loads no language pack, and the page sends it only its own language', async () => {
  const { clientL10n, translateAssumption, messageFor, LOCALE_PACKS: PACKS } = await import('../lib/tools-engine/i18n/index.js');
  const { assumptionIn, messageIn } = await import('../lib/tools-engine/i18n/browser.js');
  // The client component and the modules it reads must not import the packs.
  const graph = ['components/toolkit/engine/EngineTool.jsx', 'lib/tools-engine/i18n/browser.js', 'lib/tools-engine/i18n/patterns.js', 'lib/tools-engine/i18n/words.js', 'lib/tools-engine/i18n/format.js', 'lib/tools-engine/format.js'];
  for (const f of graph) {
    const src = fs.readFileSync(f, 'utf8');
    const imports = [...src.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    for (const i of imports) assert.ok(!/i18n\/(client|index|ui|de|es|fr|it|pl|pt|asia|messages)\.js$|^\.\/(client|index|ui|de|es|fr|it|pl|pt|asia|messages)\.js$|i18n\/families\//.test(i), `${f} imports ${i}`);
  }
  for (const lang of Object.keys(PACKS)) {
    const l10n = clientL10n(lang);
    assert.deepEqual(JSON.parse(JSON.stringify(l10n)), l10n, `${lang}: serializable`);
    for (const a of Object.keys(PACKS[lang].assumptions)) assert.equal(assumptionIn(l10n, a), translateAssumption(lang, a));
    assert.equal(messageIn(l10n, 'above_max', 'x'), messageFor(lang, 'above_max', 'x'));
  }
  const de = clientL10n('de');
  assert.equal(assumptionIn(de, 'Times in Europe/Berlin, from the sun\'s position for 2026-12-18; accurate to about a minute away from the polar regions.'), translateAssumption('de', 'Times in Europe/Berlin, from the sun\'s position for 2026-12-18; accurate to about a minute away from the polar regions.'));
  assert.equal(clientL10n('en'), null);
});

test('browser: the published fuel calculator loads no other language', async () => {
  const { FUEL_L10N, fuelClientL10n } = await import('../lib/tools-engine/i18n/toolkit-fuel.js');
  assert.ok(![...fs.readFileSync('components/toolkit/tools/FuelTool.jsx', 'utf8').matchAll(/from '([^']+)'/g)].some((m) => /toolkit-fuel|i18n\/(index|client)/.test(m[1])));
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  for (const lang of Object.keys(FUEL_L10N)) {
    const l = fuelClientL10n(lang);
    assert.deepEqual(JSON.parse(JSON.stringify(l)), l, lang);
    const t = FUEL_L10N[lang].tool;
    assert.equal(fill(l.tool.hint, { dd: '15/12/2026' }), t.hint('15/12/2026'));
    for (const k of ['petrol95', 'diesel', 'lpg']) {
      assert.equal(fill(l.tool.explain[k], { country: 'X', dd: '15/12/2026' }), t.explain('X', k, '15/12/2026'));
      assert.equal(l.tool.noPrice[k], t.noPrice(k));
    }
  }
});
