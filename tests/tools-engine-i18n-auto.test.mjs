// Central localization generator (lib/tools-engine/i18n/auto): every pair
// converter gets a page in every Toolkit language from the glossary and the
// templates, numbers come from the engine's unit table, hand-written pages win
// and generated pages are never approved as a side effect.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONVERT_SPECS } from '../lib/tools-engine/families/convert-specs/index.js';
import { UNIT_TABLES } from '../lib/tools-engine/engines/units.js';
import { autoConvertEntry, unitName, koTo, AUTO_LANGS } from '../lib/tools-engine/i18n/auto/convert.js';
import { formatLocalized } from '../lib/tools-engine/i18n/format.js';
import { LOCALE_PACKS, AUTO_SKIPPED } from '../lib/tools-engine/i18n/client.js';
import { LOCALIZED_PAGES, APPROVED_LOCALIZATIONS } from '../lib/tools-engine/i18n/index.js';

const PAIRS = CONVERT_SPECS.filter((s) => !s.hub && !s.universal);

test('the glossary names every unit of every pair converter in every language', () => {
  for (const lang of AUTO_LANGS) for (const s of PAIRS) for (const c of [s.a, s.b, ...(s.also || []), ...(s.back || [])]) {
    assert.ok(unitName(lang, s.dim, c), `${lang} ${s.dim}.${c}`);
  }
});

test('every pair converter has a page in every language, hand-written or generated', () => {
  for (const lang of AUTO_LANGS) for (const s of PAIRS) assert.ok(LOCALE_PACKS[lang].tools[s.slug], `${lang}:${s.slug}`);
  assert.deepEqual(AUTO_SKIPPED.filter((x) => x.reason === 'slug_taken'), []);
  assert.deepEqual([...new Set(AUTO_SKIPPED.map((x) => x.enSlug))].sort(), ['data-transfer-rate-converter', 'electric-charge-converter', 'electric-current-converter', 'frequency-converter', 'length-converter', 'light-units-converter', 'rpm-converter', 'unit-converter', 'voltage-unit-converter', 'volume-converter']);
});

test('hand-written pages win over generated ones', () => {
  assert.equal(LOCALE_PACKS.de.tools['cups-to-ml'].slug, 'cup-in-ml');
  assert.equal(LOCALE_PACKS.de.tools['cups-to-ml'].auto, undefined);
  assert.equal(LOCALE_PACKS.de.tools['pounds-to-grams'].auto, undefined);
  assert.equal(LOCALE_PACKS.de.tools['feet-to-km'].auto, 'convert');
});

test('numbers in the generated text are the engine factors, in the language format', () => {
  const de = autoConvertEntry(PAIRS.find((s) => s.slug === 'pounds-to-grams'), 'de');
  assert.equal(de.slug, 'pfund-in-gramm');
  assert.match(de.method[0], /1 lb = 453,59237 g/);
  assert.match(de.answer, /5 lb = 2\.267,96 g/);
  const ja = autoConvertEntry(PAIRS.find((s) => s.slug === 'pounds-to-grams'), 'ja');
  assert.match(ja.method[0], /1 lb = 453\.59237 g/);
  for (const s of PAIRS.filter((x) => x.dim !== 'temperature')) {
    const e = autoConvertEntry(s, 'ja');
    if (!e) continue;
    if (s.slug === 'hp-to-kw') continue; // starts from the metric horsepower, checked below
    const t = UNIT_TABLES[s.dim].units;
    // Written out in plain decimals, as on the page (1 nm = 0.000000001 m, not 1e-9).
    const x = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 10, useGrouping: false }).format(Number((t[s.a][2] / t[s.b][2]).toPrecision(10)));
    assert.ok(e.method[0].replace(/,/g, '').includes(` = ${x} `), `${s.slug}: ${e.method[0]} vs ${x}`);
  }
});

test('generated pages are flagged and none is approved', () => {
  const gen = LOCALIZED_PAGES.filter((p) => p.generated);
  assert.ok(gen.length > 400);
  for (const p of gen) assert.ok(!APPROVED_LOCALIZATIONS.includes(`${p.lang}:${p.enSlug}`), `${p.lang}:${p.enSlug}`);
});

test('outside English the horsepower page starts from the metric horsepower, with its local symbol', () => {
  const spec = PAIRS.find((s) => s.slug === 'hp-to-kw');
  for (const [lang, sym] of [['fr', 'ch'], ['es', 'CV'], ['it', 'CV'], ['pt', 'cv'], ['pl', 'KM'], ['id', 'PS'], ['ko', 'PS']]) {
    const e = autoConvertEntry(spec, lang);
    assert.deepEqual(e.defaults, { from: 'ps', back: 'ps' }, lang);
    assert.match(e.answer, new RegExp(`1 ${sym} .*0[.,]735499 kW`), lang);
    assert.equal(formatLocalized('qty', { n: 110, u: 'PS' }, { locale: lang }), `110 ${sym}`);
    assert.match(e.answer, /150 hp = 111[.,]855 kW/, lang);
  }
});

test('a mil is a thousandth of an inch, never a mile', () => {
  const spec = PAIRS.find((s) => s.slug === 'mils-to-mm');
  assert.match(autoConvertEntry(spec, 'pl').h1, /tysięczne cala/);
  for (const lang of AUTO_LANGS) assert.doesNotMatch(autoConvertEntry(spec, lang).h1, /\bmile\b/i, lang);
});

test('Korean particles follow the last syllable', () => {
  assert.deepEqual(['미터', '킬로그램', '파스칼', '톤'].map(koTo), ['미터로', '킬로그램으로', '파스칼로', '톤 단위로']);
  for (const s of PAIRS) { const e = autoConvertEntry(s, 'ko'); if (e) assert.doesNotMatch(JSON.stringify(e), /\((으|은|을|이)\)/, s.slug); }
});

test('converter titles carry the symbols people search with, and pound pages name the pound they use', () => {
  const page = (lang, slug) => LOCALE_PACKS[lang].tools[slug];
  assert.match(page('es', 'cc-to-ml').title, /\(cc a ml\)/);
  assert.match(page('pt', 'cc-to-ml').title, /cc para ml/);
  assert.match(page('es', 'kpa-to-psi').title, /kPa a psi/);
  assert.match(page('es', 'mpa-to-psi').title, /MPa a psi/);
  for (const slug of ['pounds-to-grams', 'mg-to-lbs']) {
    assert.match(page('fr', slug).limits.at(-1), /livre anglo-saxonne \(lb\).*500 g/, slug);
    assert.match(page('id', slug).answer, /pon internasional \(lb\)/, slug);
  }
  assert.doesNotMatch(page('fr', 'grams-to-kg')?.limits.at(-1) || '', /anglo-saxonne/);
});
