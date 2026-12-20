// Central localization generator (lib/tools-engine/i18n/auto): every pair
// converter gets a page in every Toolkit language from the glossary and the
// templates, numbers come from the engine's unit table, hand-written pages win
// and generated pages are never approved as a side effect.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONVERT_SPECS } from '../lib/tools-engine/families/convert-specs/index.js';
import { UNIT_TABLES } from '../lib/tools-engine/engines/units.js';
import { autoConvertEntry, unitName, AUTO_LANGS } from '../lib/tools-engine/i18n/auto/convert.js';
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
  assert.equal(LOCALE_PACKS.de.tools['pounds-to-grams'].auto, 'convert');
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
