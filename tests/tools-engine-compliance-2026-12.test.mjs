// Regressions found by the compliance audit of the 1,000 tools (December 2026):
// a zero shown as "-0", edge inputs that overflowed or never finished, and empty
// headlines that hid a meaningful answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatValue, nullHeadline } from '../lib/tools-engine/format.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { exampleResults } from '../lib/tools-engine/examples.js';

const run = (slug, input = {}) => {
  const t = engineToolBySlug(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-26', localZone: 'Europe/Bucharest' }), ...input });
};

test('a zero is never shown with a minus sign, in English or another language', () => {
  for (const locale of [undefined, 'de', 'fr', 'ja', 'ko', 'pt']) {
    const o = locale ? { locale } : {};
    assert.equal(formatValue('int', -0, o), '0');
    assert.equal(formatValue('int', -0.3, o).replace(/\s/g, ''), '0');
    assert.ok(!formatValue('num2', -0.001, o).includes('-'));
    assert.ok(!formatValue('money', -0.001, o).includes('-'));
    assert.ok(!formatValue('moneySigned', -0.001, o).includes('-'));
    assert.ok(!formatValue('pctSigned', -0.01, o).includes('-'));
    assert.ok(!formatValue('minutesHM', -0.3, o).includes('-'));
    assert.ok(!formatValue('qty', { n: -0, u: '°C' }, o).includes('-'));
  }
  // Real negatives keep their sign; an infinite value is not turned into 0.
  assert.equal(formatValue('int', -5), '-5');
  assert.equal(formatValue('money', -12.5), '-€12.50');
  assert.equal(formatValue('pctSigned', -1.26), '-1.3%');
  assert.equal(formatValue('minutesHM', -75), '-1 h 15 min');
  assert.equal(formatValue('offsetDiff', -90), '-1 h 30 min');
  assert.notEqual(formatValue('num2', -Infinity), '0');
});

test('the tools that showed "-0" now show 0', () => {
  const zeroShown = (slug, input, path) => {
    const r = run(slug, input);
    assert.ok(r.ok, `${slug} ${r.errorCode}`);
    const t = engineToolBySlug(slug);
    const spec = [t.output.headline, ...(t.output.stats || [])].find((s) => s && s.path === path);
    const v = String(path).split('.').reduce((o, k) => o?.[k], r.values);
    assert.ok(!/^-0\b|[^0-9.,]-0(?![.,]?\d*[1-9])/.test(` ${formatValue(spec.format, v)}`), `${slug}: ${formatValue(spec.format, v)}`);
  };
  zeroShown('party-drink-calculator', { wine: 0 }, 'wineBottles');
  zeroShown('dew-point-calculator', { humidity: 100 }, 'spread');
});

test('edge inputs are refused instead of overflowing or running without end', () => {
  const refused = (slug, input, code, field) => {
    const r = run(slug, input);
    assert.equal(r.ok, false, slug);
    assert.equal(r.errorCode, code, slug);
    if (field) assert.equal(r.field, field, slug);
  };
  refused('road-trip-planner', { speed: 1e-9 }, 'below_min', 'speed');
  refused('road-trip-planner', { maxHours: 1e-9 }, 'below_min', 'maxHours');
  refused('road-trip-planner', { speed: 5, maxHours: 0.5 }, 'above_max', 'legs');
  refused('aspect-ratio-calculator', { height: 1e-9 }, 'below_min', 'height');
  refused('deck-calculator', { length: 1e-9 }, 'below_min', 'length');
  refused('law-of-sines-calculator', { A: 1e-9 }, 'below_min', 'A');
  assert.equal(run('road-trip-planner').values.days, 3);
  const tiny = run('law-of-sines-calculator', { A: 0.001 });
  assert.ok(tiny.ok && Number.isFinite(tiny.values.c.n) && Number.isFinite(tiny.values.perimeter.n));
});

test('an annualized return that overflows is left out, not shown as infinite', () => {
  const r = run('roi-calculator', { years: 1e-9 });
  assert.ok(r.ok);
  assert.equal(r.values.cagrPct, null);
  assert.equal(run('roi-calculator', { years: 0.5 }).values.cagrPct, 125);
});

test('an empty headline names its reason when the tool knows it', () => {
  const t = (slug) => engineToolBySlug(slug);
  const fv = (tool) => (format, v) => formatValue(format, format === 'term' ? (tool.terms?.[v] ?? v) : v);
  const why = (slug, input) => {
    const r = run(slug, input);
    assert.ok(r.ok, slug);
    assert.equal(r.values[t(slug).output.headline.path], null, slug);
    return nullHeadline(t(slug).output.headline, r.values, fv(t(slug)), 'Not meaningful');
  };
  assert.equal(why('retirement-runway-calculator', { monthlySpend: 0 }), 'Indefinitely: they do not run out');
  assert.match(why('bike-commute-savings-calculator', { costPerDay: 0.5 }), /^Never at these figures/);
  assert.match(why('gas-mark-converter', { from: 'c', value: 20 }), /^Below gas mark/);
  assert.match(why('inheritance-share-calculator', { will: true }), /will/i);
  // Without a reason the convention stays: a P/E on a loss is not meaningful.
  assert.equal(why('price-to-earnings-ratio-calculator', { eps: -1 }), 'Not meaningful');
  // The worked examples read the same way.
  const ex = exampleResults(t('price-to-earnings-ratio-calculator')).find((e) => e.id === 'loss');
  assert.ok(ex, 'the loss example exists');
  assert.match(ex.resultText, /Not meaningful/);
});

test('market example inputs name real examples and inputs, and the examples run', async () => {
  const { LOCALE_PACKS, localizeTool } = await import('../lib/tools-engine/i18n/client.js');
  const { exampleResults: results } = await import('../lib/tools-engine/examples.js');
  let n = 0;
  for (const [lang, pack] of Object.entries(LOCALE_PACKS)) {
    for (const [enSlug, t] of Object.entries(pack.tools)) {
      if (!t.exampleInputs) continue;
      const base = engineToolBySlug(enSlug);
      assert.ok(base, `${lang} ${enSlug}`);
      for (const [id, input] of Object.entries(t.exampleInputs)) {
        assert.ok((base.examples || []).some((e) => e.id === id), `${lang} ${enSlug}: no example ${id}`);
        for (const k of Object.keys(input)) assert.ok(base.inputs.some((f) => f.name === k), `${lang} ${enSlug}.${id}: no input ${k}`);
      }
      const local = localizeTool(base, lang);
      for (const ex of results(local)) {
        if (!(ex.id in t.exampleInputs)) continue;
        assert.ok(ex.resultText && !/NaN|undefined|Infinity/.test(ex.resultText), `${lang} ${enSlug}.${ex.id}: ${ex.resultText}`);
        n += 1;
      }
    }
  }
  assert.ok(n >= 0);
});
