// Build the pay and cost of living pilot: 12 published URLs, rewritten on national
// statistics so that each page answers something only that country's page can answer.
//
// Usage: node scripts/atlas/pay-pilot/build.mjs --out <dir>
// Writes <dir>/{before,after}/pages/<path>/model.json. It publishes nothing: no R2
// write, no manifest change. URL, H1, title and description are the ones this repository
// generates for the page; R2 may still hold an older year of them.
// The pages are marked noindex while on trial; pass --index to build them indexable again,
// and change the default of buildPilot() so that export-cloudflare.mjs follows.
// (Run scripts/atlas/shard-manifests.mjs first on a fresh clone.)

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pages as cohortPages, hreflangMapFor, alternatePathsFor } from '../../../lib/atlas/serve-pages.js';
import { atlasSchema } from '../../../lib/atlas/schema.js';
import { forCountry as payFor } from '../../../lib/atlas/salary.js';
import { COPY } from './copy.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
export const data = read('./data.json');
const prices = read('../../../data/atlas/sources/cost-of-living/normalized.json').countries;
const TAG = { en: 'en-GB', pl: 'pl-PL', fr: 'fr-FR', de: 'de-DE', es: 'es-ES' };
const CATEGORIES = ['A0101', 'A0102', 'A0103', 'A0104', 'A0105', 'A0106', 'A0107', 'A0108', 'A0109', 'A0110', 'A0111', 'A0112'];
// Short names, so that a phone shows the figures without scrolling the table sideways.
const CATEGORY_LABELS = {
  en: ['Food, soft drinks', 'Alcohol, tobacco', 'Clothing, shoes', 'Housing, energy', 'Furniture, home', 'Health', 'Transport', 'Phone, internet', 'Leisure, culture', 'Education', 'Eating out, hotels', 'Other'],
  de: ['Lebensmittel', 'Alkohol, Tabak', 'Kleidung, Schuhe', 'Wohnen, Energie', 'Möbel, Hausrat', 'Gesundheit', 'Verkehr', 'Telefon, Internet', 'Freizeit, Kultur', 'Bildung', 'Gaststätten, Hotels', 'Sonstiges'],
  es: ['Alimentación', 'Alcohol, tabaco', 'Ropa, calzado', 'Vivienda, energía', 'Muebles, hogar', 'Salud', 'Transporte', 'Internet, móvil', 'Ocio, cultura', 'Educación', 'Bares, hoteles', 'Otros'],
};

export const priceLevel = (iso, code = 'A01') => {
  const v = prices[iso]?.measures[code]?.value;
  if (typeof v !== 'number') throw new Error('no price level ' + iso + ' ' + code);
  return v;
};

/** What the copy may use. Numbers reach a sentence only through these. */
export function helpers(locale) {
  const n = (value, dec = 0) => {
    // A value that rounds to nothing must not print as "-0".
    const v = Math.abs(value) < 0.5 * 10 ** -dec ? 0 : value;
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error('not a number in copy: ' + value);
    return new Intl.NumberFormat(TAG[locale], { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' }).format(v);
  };
  return {
    data, n, price: priceLevel,
    // US = 1. The United Kingdom and the United States are only on this scale.
    worldPrice: (iso) => priceLevel(iso, 'PRICE_LEVEL'),
    // An index prints with one decimal only when it has one.
    ix: (iso, code) => { const v = priceLevel(iso, code); return n(v, Number.isInteger(v) ? 0 : 1); },
    // Signed percent difference of a against b, rounded.
    diff: (a, b) => Math.round((100 * a) / b - 100),
    eur: (v, cur) => v / data.ratesPerEuro2025[cur],
    pay: (iso) => { const m = payFor(iso).measures; return { gross: m.grossMonthly.value, net: m.netMonthly.value }; },
    basket: (columns) => CATEGORIES.map((code, i) => ({ cells: [CATEGORY_LABELS[locale][i], ...columns(code)] })),
  };
}

export function pilotModel(before, byPath) {
  const c = COPY[before.path](helpers(before.locale));
  const cost = before.family === 'cost-of-living.country';
  return {
    ...before,
    facts: c.facts.map(([label, value]) => ({ label, value })),
    paragraphs: [c.lead],
    sections: [{ heading: null, paragraphs: [c.lead] }, ...c.sections.map(([heading, ...paragraphs]) => ({ heading, paragraphs }))],
    table: c.table,
    faq: c.faq.map(([q, a]) => ({ q, a })),
    links: c.links.map((href) => {
      const p = byPath.get(href);
      if (!p || p.locale !== before.locale) throw new Error(before.path + ' links to a page that is not published: ' + href);
      return { href, text: p.h1, family: p.family, reason: 'editorial' };
    }),
    // The sibling button on the cost pages goes to an unrelated country; keep the calculator.
    cta: cost ? { primary: before.cta.secondary, secondary: null } : before.cta,
    sources: c.sources.map(([source, dataset, observedAt, attribution]) => ({ source, dataset, observedAt, confidence: 'official', attribution })),
  };
}

// The date the rewrite goes live and the share image, in the shape export-cloudflare.mjs gives a record.
const LASTMOD = '2026-12-29';
const OG_IMAGE = {
  url: 'https://livdar.com/img/og-default.png', width: 1200, height: 630,
  alt: 'Livdar: cost of living, salaries, holidays and rent, measured across 9 languages and 11 markets',
};

const record = (model, before) => {
  const h = { title: model.title, description: model.description };
  const hreflang = Object.fromEntries(Object.entries(hreflangMapFor(before)).map(([k, v]) => [k, v.startsWith('http') ? v : 'https://livdar.com' + v]));
  return {
    kind: 'data', path: model.path, locale: model.locale, family: model.family, surface: model.surface, cohort: String(model.cohort), lastmod: LASTMOD,
    head: { ...h, canonical: model.canonical, locale: model.locale, hreflang, og: { ...h, url: model.url, siteName: 'Livdar', locale: model.locale, type: 'article', image: OG_IMAGE }, twitter: { card: 'summary_large_image', ...h, image: OG_IMAGE.url } },
    alternatePaths: alternatePathsFor(before), jsonld: atlasSchema(model), model,
  };
};

/** Published on trial: the Worker prints noindex for a record that carries head.noindex. */
const trial = (r, noindex) => (noindex ? { ...r, head: { ...r.head, noindex: true } } : r);

export function buildPilot({ noindex = true } = {}) {
  const byPath = new Map(cohortPages().map((p) => [p.path, p]));
  return Object.keys(COPY).map((path) => {
    const before = byPath.get(path);
    if (!before) throw new Error('not a published page: ' + path);
    return { path, before: record(before, before), after: trial(record(pilotModel(before, byPath), before), noindex) };
  });
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const at = process.argv.indexOf('--out');
  if (at < 0 || !process.argv[at + 1]) throw new Error('usage: build.mjs --out <dir>');
  const out = process.argv[at + 1];
  const rows = buildPilot({ noindex: !process.argv.includes('--index') });
  for (const r of rows) for (const side of ['before', 'after']) {
    const dir = out + '/' + side + '/pages' + r[side].path;
    mkdirSync(dir, { recursive: true });
    writeFileSync(dir + 'model.json', JSON.stringify(r[side]));
  }
  writeFileSync(out + '/index.json', JSON.stringify(rows.map((r) => r.path)));
  console.log(rows.length + ' pages written to ' + out);
}
