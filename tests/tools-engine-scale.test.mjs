// Architecture for many tools, languages and places: translated chrome, the
// language and market registry, units, links that prefill a tool, links from
// LIVDAR cities and countries, the catalog, and the client bundle boundary.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { CHROME, chrome } from '../lib/tools-engine/i18n/chrome.js';
import { LANGUAGES, MARKET_RULES, localeRules, countryName, weekStartOf } from '../lib/tools-engine/i18n/locales.js';
import { TOOL_LOCALES } from '../lib/tools-engine/i18n/ui.js';
import { convert, kindOf } from '../lib/tools-engine/units.js';
import { prefillFromQuery, resolvePlace, toolLinkWith } from '../lib/tools-engine/prefill.js';
import { toolLinksForCity, toolLinksForCountry, geoCoverage } from '../lib/tools-engine/geo-links.js';
import { engineToolBySlug, engineToolById, ENGINE_TOOLS, PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { CATALOG, catalogEntry, findTools, paginate, reuseMap } from '../lib/tools-engine/catalog.js';
import { QUICK_LINKS } from '../components/toolkit/catalog.js';
import { APP_DESTINATIONS } from '../lib/tools-engine/destinations.js';
import { LOCALIZED_PAGES } from '../lib/tools-engine/i18n/index.js';

const DASHES = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/;
const keysOf = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keysOf(v, `${p}${k}.`) : [`${p}${k}`]));

test('chrome: every language has every English key, no empty string and no dash variant', () => {
  const en = keysOf(CHROME.en).sort();
  for (const [lang, c] of Object.entries(CHROME)) {
    assert.deepEqual(keysOf(c).sort(), en, lang);
    const text = JSON.stringify(c);
    assert.ok(!DASHES.test(text), `${lang} has a dash variant`);
    assert.ok(!/""/.test(text), `${lang} has an empty string`);
  }
  assert.equal(chrome('xx'), CHROME.en);
});

test('chrome: every language with a localized page has translated chrome', () => {
  for (const p of LOCALIZED_PAGES) assert.ok(CHROME[p.lang], p.lang);
  for (const lang of Object.keys(LANGUAGES)) assert.ok(CHROME[lang], lang);
});

test('chrome: English strings are the ones production shows today', () => {
  const src = ['ToolkitHeader', 'ToolkitFooter'].map((n) => readFileSync(new URL(`../components/toolkit/${n}.jsx`, import.meta.url), 'utf8')).join('\n');
  assert.match(src, /chrome\(lang\)/);
  for (const q of QUICK_LINKS) assert.deepEqual(CHROME.en.quick[q.key], [q.label, q.line], q.key);
  const old = { openMenu: 'Open menu', searchTools: 'Search tools', explore: 'Explore LIVDAR', close: 'Close', toolkit: 'Toolkit', allTools: 'All tools', privacy: 'Privacy', cookies: 'Cookies', sections: 'LIVDAR sections', footerExplore: 'Explore' };
  for (const [k, v] of Object.entries(old)) assert.equal(CHROME.en[k], v, k);
  for (const [k, v] of Object.entries(CHROME.en.tabs)) assert.equal(k, v);
});

test('locales: intl tags, currencies and markets are valid and agree with the engine packs', () => {
  const currencies = new Set(Intl.supportedValuesOf('currency'));
  for (const [lang, l] of Object.entries(LANGUAGES)) {
    assert.doesNotThrow(() => new Intl.NumberFormat(l.intl), lang);
    assert.ok(currencies.has(l.currency), `${lang} ${l.currency}`);
    const r = localeRules(lang);
    for (const k of ['distance', 'fuelEconomy', 'volume', 'temperature', 'speed']) assert.ok(kindOf(r[k]), `${lang} ${k}=${r[k]}`);
  }
  for (const [lang, t] of Object.entries(TOOL_LOCALES)) {
    assert.equal(LANGUAGES[lang].intl, t.intl, lang);
    assert.equal(LANGUAGES[lang].currency, t.currency, lang);
  }
  for (const [m, r] of Object.entries(MARKET_RULES)) if (r.currency) assert.ok(currencies.has(r.currency), m);
  assert.equal(localeRules('pt').fuelEconomy, 'kmpl');
  assert.equal(countryName('DE', 'hu'), 'Németország');
  assert.ok([1, 7].includes(weekStartOf('en')));
});

test('units: exact factors and round trips', () => {
  const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);
  near(convert(1, 'mi', 'km'), 1.609344);
  near(convert(1, 'gal-us', 'l'), 3.785411784);
  near(convert(1, 'gal-uk', 'l'), 4.54609);
  near(convert(12, 'kmpl', 'l100km'), 100 / 12);
  near(convert(30, 'mpg-us', 'l100km'), 7.840486, 1e-5);
  near(convert(100, 'F', 'C'), 37.777777, 1e-5);
  near(convert(0, 'C', 'K'), 273.15);
  for (const [a, b] of [['km', 'mi'], ['l100km', 'mpg-uk'], ['C', 'F'], ['kmh', 'mph']]) near(convert(convert(42, a, b), b, a), 42, 1e-9);
  assert.throws(() => convert(1, 'km', 'l'));
});

test('prefill: country links set the destination first and only accept known codes', () => {
  const tool = engineToolBySlug('driving-side-by-country');
  const dest = tool.inputs.find((f) => f.geoPrimary);
  assert.ok(dest, 'a geoPrimary field');
  const ok = prefillFromQuery(tool, new URLSearchParams('country=jp'));
  assert.deepEqual(ok.values, { [dest.name]: 'JP' });
  assert.deepEqual(prefillFromQuery(tool, new URLSearchParams('country=ZZ')).values, {});
  assert.deepEqual(prefillFromQuery(tool, new URLSearchParams('country=<script>')).values, {});
});

test('prefill: numbers outside bounds, bad dates and free text are ignored', () => {
  const fuel = engineToolBySlug('fuel-range-calculator');
  assert.deepEqual(prefillFromQuery(fuel, { litres: '50', economy: 'abc', unit: 'mpg_us' }).values, { litres: 50, unit: 'mpg_us' });
  assert.deepEqual(prefillFromQuery(fuel, { litres: '-3', unit: 'parsecs' }).values, {});
  const withDate = PAGE_TOOLS.find((t) => t.inputs.some((f) => f.type === 'date'));
  const d = withDate.inputs.find((f) => f.type === 'date');
  assert.deepEqual(prefillFromQuery(withDate, { [d.name]: '2026-02-30' }).values, {});
});

test('prefill: city aliases resolve LIVDAR destinations and respect place kinds', () => {
  const lisbon = resolvePlace('lisbon', null);
  assert.equal(lisbon.kind, 'city');
  assert.equal(lisbon.country, 'PT');
  const distance = engineToolBySlug('flight-distance-calculator');
  const r = prefillFromQuery(distance, { city: 'lisbon' });
  assert.equal(r.values.origin.name, lisbon.name);
  assert.equal(resolvePlace('x'.repeat(200), null), null);
  const placeField = PAGE_TOOLS.flatMap((t) => t.inputs).find((f) => f.type === 'place' && f.kinds && !f.kinds.includes('city'));
  if (placeField) assert.equal(prefillFromQuery({ inputs: [placeField] }, { city: 'lisbon' }).values[placeField.name], undefined);
});

test('prefill: links keep the bare canonical path and encode values', () => {
  assert.equal(toolLinkWith('/en/toolkit/x/', {}), '/en/toolkit/x/');
  assert.equal(toolLinkWith('/en/toolkit/x/', { city: 'new york' }), '/en/toolkit/x/?city=new%20york');
  const page = readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
  assert.match(page, /prefillFromQuery/);
  assert.ok(!/pushEvent\([^)]*location\.search/.test(page), 'the query never goes to analytics');
});

test('geo links: every LIVDAR city and country is covered without a page of its own', () => {
  const cov = geoCoverage();
  assert.equal(cov.destinations, APP_DESTINATIONS.length);
  assert.ok(cov.countries >= 240);
  assert.ok(cov.placeTools >= 5 && cov.countryTools >= 2);
  for (const d of APP_DESTINATIONS) {
    const links = toolLinksForCity(d.id);
    assert.ok(links.length > 0, d.id);
    for (const l of links) assert.match(l.href, /^\/en\/toolkit\/[a-z0-9-]+\/\?city=/);
  }
  assert.deepEqual(toolLinksForCity('not-a-city'), []);
  assert.deepEqual(toolLinksForCountry('ZZ'), []);
  assert.ok(toolLinksForCountry('jp', { statuses: ['APPROVED', 'HOLD'] }).length >= 2);
});

test('registry: indexed lookups agree with a scan', () => {
  for (const t of ENGINE_TOOLS) {
    assert.equal(engineToolById(t.id), ENGINE_TOOLS.find((x) => x.id === t.id));
    if (t.slug) assert.equal(engineToolBySlug(t.slug), t);
  }
  assert.equal(engineToolBySlug('nope'), null);
  assert.equal(new Set(ENGINE_TOOLS.map((t) => t.id)).size, ENGINE_TOOLS.length, 'ids are unique');
});

test('catalog: every tool with a URL, unique slugs, filters and pagination', () => {
  assert.equal(new Set(CATALOG.map((t) => t.slug)).size, CATALOG.length);
  assert.equal(CATALOG.filter((t) => t.source === 'engine').length, PAGE_TOOLS.length);
  assert.ok(CATALOG.every((t) => t.langs[0] === 'en'));
  assert.ok(findTools({ lang: 'de' }).every((t) => t.langs.includes('de')));
  assert.ok(findTools({ q: 'FLIGHT' }).some((t) => t.slug === 'flight-distance-calculator'));
  assert.equal(catalogEntry('flight-distance-calculator').engineId, 'GEO');
  const p = paginate(CATALOG, 999, 10);
  assert.equal(p.page, p.pages);
  assert.equal(paginate(CATALOG, 1, 10).items.length, 10);
  const rm = reuseMap();
  assert.ok(Object.values(rm).every((e) => e.fns.length > 0));
});

test('client bundle: islands do not import the registry, so it can grow without growing the page', () => {
  // i18n/browser.js is the localization module of the islands; i18n/client.js
  // (the packs and the translation memory, which reads the registry) runs on
  // the server only, so no 'use client' module may import it or i18n/index.js.
  const files = ['components/toolkit/engine/EngineTool.jsx', 'components/toolkit/engine/EngineIsland.jsx', 'lib/tools-engine/i18n/browser.js', 'lib/tools-engine/prefill.js'];
  for (const f of files) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.ok(!/from ['"][./]*(lib\/tools-engine\/)?tools(-batch\d)?\.js['"]/.test(src), `${f} imports the registry`);
    assert.ok(!/catalog\.js['"]/.test(src), `${f} imports the catalog`);
    assert.ok(!/i18n\/(client|index)\.js['"]|from '\.\/(client|index)\.js'/.test(src), `${f} imports the server-side packs`);
  }
  const walk = (d) => readdirSync(new URL(`../${d}`, import.meta.url), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : /\.(jsx?|mjs)$/.test(e.name) ? [`${d}/${e.name}`] : []));
  for (const f of walk('components')) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    if (/^['"]use client['"]/m.test(src)) assert.ok(!/i18n\/(client|index)\.js['"]/.test(src), `${f} (client) imports the server-side packs`);
  }
});
