// The converter family is generated from declarative specs, so these checks
// cover every pair at once: the gate, the stated factor against the engine,
// round trips, a few independent reference values, and the localized pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONVERT_SPECS } from '../lib/tools-engine/families/convert-specs/index.js';
import { buildConvertTool, pairEngine, hubEngine, buildHubTool, TEMPERATURE } from '../lib/tools-engine/families/convert.js';
import { CONVERT_L10N } from '../lib/tools-engine/i18n/families/convert.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { UNIT_TABLES } from '../lib/tools-engine/engines/units.js';

const close = (a, b, rel = 1e-9) => Math.abs(a - b) <= rel * Math.max(1, Math.abs(a), Math.abs(b));
const PAIRS = CONVERT_SPECS.filter((s) => !s.hub && !s.universal);
const run = (spec, value, from) => pairEngine(spec.dim, spec.a, spec.b)({ value, from }).values;

test('every converter is registered once and passes the quality gate', () => {
  const ids = new Set(); const slugs = new Set();
  for (const spec of CONVERT_SPECS) {
    assert.ok(/^V\d{4}$/.test(spec.id), spec.id);
    assert.ok(!ids.has(spec.id) && !slugs.has(spec.slug), `duplicate ${spec.id} ${spec.slug}`);
    ids.add(spec.id); slugs.add(spec.slug);
    const registered = ENGINE_TOOLS.filter((t) => t.slug === spec.slug);
    assert.equal(registered.length, 1, spec.slug);
    assert.ok(registered[0].art?.length === 2, `${spec.slug} has no illustration brief`);
    const { failed } = checkTool(registered[0]);
    assert.deepEqual(failed, [], `${spec.slug}: ${failed.join(', ')}`);
  }
  assert.ok(CONVERT_SPECS.length >= 30, `only ${CONVERT_SPECS.length} converters`);
});

test('the factor stated on each page is the factor the engine uses', () => {
  for (const spec of PAIRS.filter((s) => s.dim !== 'temperature')) {
    const tool = buildConvertTool(spec);
    const m = tool.method[0].match(/^1 .+? = ([\d.]+(?: x 10\^-?\d+)?) /);
    assert.ok(m, `${spec.slug}: ${tool.method[0]}`);
    const stated = Number(m[1].replace(' x 10^', 'e'));
    assert.ok(close(stated, run(spec, 1, spec.a).headline.n, 1e-9), `${spec.slug}: ${stated}`);
  }
});

test('both directions are inverse and each example runs', () => {
  for (const spec of PAIRS) {
    const there = run(spec, spec.value, spec.a).headline;
    assert.equal(there.u, (spec.dim === 'temperature' ? TEMPERATURE : UNIT_TABLES[spec.dim].units)[spec.b][1]);
    assert.ok(close(run(spec, there.n, spec.b).headline.n, spec.value, 1e-9), spec.slug);
    for (const ex of buildConvertTool(spec).examples) assert.ok(Number.isFinite(run(spec, ex.input.value, ex.input.from).headline.n), `${spec.slug} ${ex.id}`);
  }
});

test('hubs convert any unit to any other and back', () => {
  for (const spec of CONVERT_SPECS.filter((s) => s.hub)) {
    const run2 = hubEngine(spec.dim);
    for (const a of spec.units) for (const b of spec.units) {
      const there = run2({ value: 7, from: a, to: b }).values.headline.n;
      assert.ok(close(run2({ value: there, from: b, to: a }).values.headline.n, 7), `${spec.slug} ${a} ${b}`);
    }
    for (const ex of buildHubTool(spec).examples) assert.ok(Number.isFinite(run2(ex.input).values.headline.n), `${spec.slug} ${ex.id}`);
  }
  const len = hubEngine('length');
  assert.ok(close(len({ value: 6, from: 'ft', to: 'cm' }).values.headline.n, 182.88));
  assert.throws(() => len({ value: 1, from: 'ft', to: 'lightyear' }), /unknown_unit/);
});

test('independent reference values', () => {
  const by = Object.fromEntries(CONVERT_SPECS.map((s) => [s.slug, s]));
  const ref = [
    ['cups-to-quarts', 4, 'cupUs', 1],
    ['cups-to-ml', 1, 'cupUs', 236.5882365],
    ['gallons-to-ounces', 1, 'galUs', 128],
    ['cups-to-tablespoons', 1, 'cupUs', 16],
    ['liters-to-cubic-meters', 1000, 'l', 1],
    ['hp-to-kw', 1, 'hp', 0.745699872],
    ['foot-pounds-to-newton-meters', 1, 'lbft', 1.355817948],
    ['pounds-to-tons', 2000, 'lb', 1],
    ['kg-to-newtons', 1, 'kgf', 9.80665],
    ['kpa-to-psi', 100, 'kpa', 14.50377377],
    ['kmh-to-ms', 36, 'kmh', 10],
    ['celsius-to-kelvin', 25, 'c', 298.15],
    ['fahrenheit-to-kelvin', 32, 'f', 273.15],
    ['decagrams-to-grams', 1, 'dag', 10],
  ];
  for (const [slug, value, from, want] of ref) {
    if (!by[slug]) continue;
    assert.ok(close(run(by[slug], value, from).headline.n, want, 1e-8), `${slug}: ${run(by[slug], value, from).headline.n} vs ${want}`);
  }
  assert.throws(() => run(by['celsius-to-kelvin'], -300, 'c'), /below_absolute_zero/);
});

test('localized converter pages cover every option, stat and example', () => {
  const pages = Object.entries(CONVERT_L10N).flatMap(([lang, tools]) => Object.entries(tools).map(([slug, e]) => [lang, slug, e]));
  for (const [lang, slug, e] of pages) {
    const tool = ENGINE_TOOLS.find((t) => t.slug === slug);
    assert.ok(tool, `${lang} ${slug} has no English tool`);
    const codes = tool.inputs.find((i) => i.name === 'from')?.options.map((o) => o.value) || [];
    for (const c of codes) assert.ok(e.options?.from?.[c], `${lang} ${slug} option ${c}`);
    for (const s of tool.output.stats) assert.ok(e.out?.[s.path], `${lang} ${slug} stat ${s.path}`);
    for (const ex of tool.examples) assert.ok(e.examples?.[ex.id], `${lang} ${slug} example ${ex.id}`);
    assert.ok(e.title.length <= 70 && e.description.length >= 70 && e.description.length <= 170, `${lang} ${slug} metadata`);
    if (e.defaults?.from) assert.ok(codes.includes(e.defaults.from), `${lang} ${slug} default`);
  }
});

test('a localized page can send the second unit back to another unit (kW to PS)', async () => {
  const spec = CONVERT_SPECS.find((s) => s.slug === 'hp-to-kw');
  const run2 = pairEngine(spec.dim, spec.a, spec.b);
  assert.equal(run2({ value: 77, from: 'kw' }).values.headline.u, 'hp');
  assert.ok(close(run2({ value: 77, from: 'kw', back: 'ps' }).values.headline.n, 104.6908645, 1e-8));
  assert.equal(run2({ value: 77, from: 'kw', back: 'kw' }).values.headline.u, 'hp');
  for (const lang of ['de', 'ja']) assert.equal(CONVERT_L10N[lang]['hp-to-kw'].defaults.back, 'ps');
  const field = buildConvertTool(spec).inputs.find((i) => i.name === 'back');
  assert.ok(field?.hidden && field.options.map((o) => o.value).join() === 'hp,ps');
});

test('universal unit converter: every unit of the kind, counterpart headline, temperature through kelvin, examples run', async () => {
  const { universalEngine } = await import('../lib/tools-engine/families/convert.js');
  const run = universalEngine();
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
  let r = run({ value: 10, from: 'length.m' }).values;
  near(r.headline.n, 10 / 0.3048); assert.equal(r.headline.u, 'ft'); assert.ok(r.all.some((x) => x.code === 'mi'));
  near(run({ value: 5, from: 'mass.kg' }).values.headline.n, 5 / 0.45359237);
  near(run({ value: 1, from: 'volume.galUs' }).values.headline.n, 3.785411784);
  near(run({ value: 30, from: 'temperature.c' }).values.headline.n, 86);
  near(run({ value: -40, from: 'temperature.f' }).values.headline.n, -40);
  assert.throws(() => run({ value: -300, from: 'temperature.c' }), /absolute/);
  assert.throws(() => run({ value: -1, from: 'length.m' }));
  assert.throws(() => run({ value: 1, from: 'length.parsec' }));
  // every option of the select converts, and the round trip through each unit holds
  const tool = ENGINE_TOOLS.find((t) => t.slug === 'unit-converter');
  for (const o of tool.inputs.find((x) => x.name === 'from').options) {
    const v = run({ value: 7, from: o.value }).values;
    const own = v.all.find((x) => x.code === o.value.split('.')[1]);
    near(own.value.n, 7);
  }
});
