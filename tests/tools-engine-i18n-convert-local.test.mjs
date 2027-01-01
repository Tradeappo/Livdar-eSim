// Converter pages written for a market's own way of asking
// (i18n/families/convert-local.js): every number stated in the text is
// recomputed from the unit table, the page starts from the unit its title
// names first, and none is published without the owner's approval.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UNIT_TABLES } from '../lib/tools-engine/engines/units.js';
import { CONVERT_SPECS } from '../lib/tools-engine/families/convert-specs/index.js';
import { CONVERT_LOCAL_L10N } from '../lib/tools-engine/i18n/families/convert-local.js';
import { APPROVED_LOCALIZATIONS, LOCALIZED_PAGES, localizeTool } from '../lib/tools-engine/i18n/index.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';

const ALL = Object.entries(CONVERT_LOCAL_L10N).flatMap(([lang, o]) => Object.entries(o).map(([slug, e]) => ({ lang, slug, e, spec: CONVERT_SPECS.find((s) => s.slug === slug) })));

// Written symbols that differ from the unit table's.
const ALIAS = { L: 'l', cc: 'cm3', 'cm³': 'cm3', 'm³': 'm3', KM: 'ps', PS: 'ps', kg: 'kgf', Liter: 'l', Barrel: 'bblOil', piedi: 'ft', piede: 'ft', 'pés': 'ft', 'pé': 'ft', 'stóp': 'ft', stopa: 'ft', stopy: 'ft', akr: 'acre', 'akrów': 'acre', akra: 'acre', 'm²': 'm2' };
const COMMA_THOUSANDS = new Set(['ja', 'ko']);
const toNumber = (lang, s) => Number(COMMA_THOUSANDS.has(lang) ? s.replace(/,/g, '') : s.replace(/[\s\u202f\u00a0]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.'));

function claims({ lang, e, spec }) {
  const units = UNIT_TABLES[spec.dim].units;
  const symbol = {};
  for (const [code, u] of Object.entries(units)) symbol[u[1]] = code;
  for (const [s, code] of Object.entries(ALIAS)) if (units[code] && !symbol[s]) symbol[s] = code;
  const esc = Object.keys(symbol).sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|');
  const num = COMMA_THOUSANDS.has(lang) ? '\\d[\\d,]*(?:\\.\\d+)?' : '\\d+(?:\\.\\d{3})*(?:,\\d+)?';
  const verb = '(?:=|sind|hat|haben|entsprechen|to|sono|è|são|tem|son|fait|font|vaut|は)';
  const near = '(?:genau|rund|exactement|esattamente|exactamente|exatamente|dokładnie|około|約)?';
  const re = new RegExp(`(?<![\\d.,/])(${num})\\s?(${esc})(?![\\p{L}²³/·])\\s?${verb}\\s?${near}\\s?(${num})\\s?(${esc})(?![\\p{L}²³/·])`, 'gu');
  return [...[e.title, e.description, e.answer].join(' | ').matchAll(re)].map((m) => {
    const value = (toNumber(lang, m[1]) * units[symbol[m[2]]][2]) / units[symbol[m[4]]][2];
    const decimals = (m[3].split(COMMA_THOUSANDS.has(lang) ? '.' : ',')[1] || '').length;
    return { text: m[0], value, stated: toNumber(lang, m[3]), tolerance: 0.5000001 * 10 ** -decimals };
  });
}

test('28 pages in 7 languages, each for a built converter', () => {
  assert.equal(ALL.length, 28);
  assert.deepEqual(Object.keys(CONVERT_LOCAL_L10N).sort(), ['de', 'es', 'fr', 'it', 'ja', 'pl', 'pt']);
  for (const { lang, slug, e } of ALL) {
    assert.ok(engineToolBySlug(slug), slug);
    assert.equal(e.auto, undefined, `${lang}:${slug}`);
  }
});

test('every conversion stated in the text is right to its last digit', () => {
  let n = 0;
  for (const p of ALL) {
    const found = claims(p);
    n += found.length;
    for (const c of found) assert.ok(Math.abs(c.value - c.stated) <= c.tolerance, `${p.lang}:${p.slug} "${c.text}" is ${c.value}`);
  }
  assert.ok(n >= 90, `only ${n} statements found`);
});

test('the default input is a choice of the tool, and the examples keep their English inputs', () => {
  for (const { lang, slug, spec, e } of ALL) {
    const t = localizeTool(engineToolBySlug(slug), lang);
    const from = t.inputs.find((i) => i.name === 'from');
    assert.ok(from.options.some((o) => o.value === from.default), `${lang}:${slug}`);
    assert.deepEqual(Object.keys(e.examples).sort(), spec.examples.map((x) => x[0]).sort(), `${lang}:${slug}`);
  }
});

test('no local page is approved, and approve.mjs keeps unmeasured converter pages out', () => {
  for (const { lang, slug } of ALL) assert.ok(!APPROVED_LOCALIZATIONS.includes(`${lang}:${slug}`), `${lang}:${slug}`);
  assert.ok(LOCALIZED_PAGES.some((p) => p.generated === 'convert'));
  assert.match(readFileSync(new URL('../scripts/tools-engine/approve.mjs', import.meta.url), 'utf8'), /p\.generated !== 'convert' \|\| has\('--include-unmeasured'\)/);
});
