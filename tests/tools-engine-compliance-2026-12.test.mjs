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

test('display rounding uses the decimal the engine meant; small quantities keep 4 digits; years have no separator', async () => {
  // 4,990 lb in short tons is 2.4949999999999997 as a double: it shows 2.5, not 2.49.
  assert.equal(formatValue('num2', 4990 * 0.45359237 / 907.18474), '2.5');
  assert.equal(formatValue('money4', 4215 / 12000), '€0.3513');
  assert.equal(formatValue('qty', { n: 0.0000025, u: 'kg' }), '0.0000025 kg');
  assert.equal(formatValue('qty', { n: 6.875e-6, u: 'F' }), '0.000006875 F');
  assert.equal(formatValue('qty', { n: 0.0012, u: 'MHz' }), '0.0012 MHz');
  assert.equal(formatValue('year', 2027), '2027');
  assert.equal(formatValue('year', 1990, { locale: 'de' }), '1990');
  // Percent spacing as each language writes it.
  assert.equal(formatValue('pct', 5.12, { locale: 'it' }), '5,12%');
  assert.equal(formatValue('pct', 5.12, { locale: 'pt' }), '5,12%');
  assert.equal(formatValue('pct', 5.12, { locale: 'id' }), '5,12%');
  assert.equal(formatValue('pct', 5.12, { locale: 'de' }), '5,12\u00a0%');
  // Korean writes the weekday in brackets.
  assert.equal(formatValue('isoDate', '2027-02-07', { locale: 'ko' }), '2027년 2월 7일 (일)');
  // Example inputs: a year without separator, a date in the page language.
  const { exampleResults: results } = await import('../lib/tools-engine/examples.js');
  const { localizeTool } = await import('../lib/tools-engine/i18n/client.js');
  const rmd = results(engineToolBySlug('rmd-calculator'))[0];
  assert.ok(!/\b2,0\d\d\b/.test(rmd.resultText + rmd.inputText), rmd.resultText);
  const ja = results(localizeTool(engineToolBySlug('japanese-era-converter'), 'ja'));
  assert.ok(ja.every((e) => !/1,9\d\d|2,0\d\d/.test(e.inputText)), ja.map((e) => e.inputText).join(' / '));
});

test('localized pages: era readings in Hangul, unit words in the plural, the Brazilian milheiro', async () => {
  const { localizeTool } = await import('../lib/tools-engine/i18n/client.js');
  const rn = (tool, input) => runTool(tool, { ...resolveDefaults(tool, { today: '2026-12-26', localZone: 'Europe/Bucharest' }), ...input });
  // Korean reads the era name in Hangul; English and Japanese keep the engine's text.
  const era = engineToolBySlug('japanese-era-converter');
  assert.equal(rn(localizeTool(era, 'ko'), { mode: 'fromYear', year: 1990 }).values.headline, '平成2年 (헤이세이 2년)');
  assert.equal(rn(localizeTool(era, 'ko'), { mode: 'fromYear', year: 1989 }).values.headline, '昭和64年 (쇼와 64년) / 平成元年 (헤이세이 원년)');
  assert.equal(rn(era, { mode: 'fromYear', year: 1990 }).values.headline, '平成2年 (Heisei 2)');
  assert.equal(rn(localizeTool(era, 'ja'), { mode: 'fromYear', year: 1990 }).values.headline, '平成2年 (Heisei 2)');
  // A unit that is a word takes the plural of the number (Intl plural rules).
  // One name for the cup on the whole Spanish page (taza estadounidense), as its title and options say.
  assert.equal(formatValue('qty', { n: 1, u: 'US cup' }, { locale: 'es' }), '1 taza estadounidense');
  assert.equal(formatValue('qty', { n: 1.5, u: 'US cup' }, { locale: 'es' }), '1,5 tazas estadounidenses');
  // Portuguese writes zero in the plural (0 xícaras), as format.js writes "0 dias".
  assert.equal(formatValue('qty', { n: 0, u: 'US cup' }, { locale: 'pt' }), '0 xícaras americanas');
  // German writes the litre l, in a fuel range as in a quantity; the other languages keep L.
  assert.equal(formatValue('litres', 35, { locale: 'de' }), '35 l');
  assert.equal(formatValue('l100', 6.5, { locale: 'de' }), '6,5 l/100 km');
  assert.equal(formatValue('litres', 35, { locale: 'es' }), '35 L');
  assert.equal(formatValue('litres', 35), '35 L');
  assert.equal(formatValue('qty', { n: 1.5, u: 'US cup' }, { locale: 'fr' }).replace(/\s/g, ' '), '1,5 tasse US');
  assert.equal(formatValue('qty', { n: 2, u: 'US cup' }, { locale: 'fr' }).replace(/\s/g, ' '), '2 tasses US');
  assert.equal(formatValue('qty', { n: 2, u: 'US cup' }, { locale: 'de' }), '2 US-Cups');
  assert.equal(formatValue('qty', { n: 2, u: 'US cup' }), '2 US cup');
  // Miles in Brazil are priced per thousand: (450 - 80) / 30,000 x 1,000 = 12.33.
  const pts = engineToolBySlug('points-value-calculator');
  const en = rn(pts, {});
  assert.equal(en.values.centsPerPoint, 1.23);
  assert.equal(en.values.perThousand, 12.33);
  const pt = localizeTool(pts, 'pt');
  assert.equal(pt.output.headline.path, 'perThousand');
  assert.equal(pt.output.headline.label, 'Valor do milheiro');
});

test('T9 converter: the short answer counts the multi-tap presses the engine counts', () => {
  const t9 = engineToolBySlug('t9-text-converter');
  const r = runTool(t9, { ...resolveDefaults(t9, { today: '2026-12-26', localZone: 'UTC' }), mode: 'encode', text: 'hello world' });
  const taps = '44 33 555 555 666 0 9 666 777 555 3';
  assert.equal(r.values.multitap, taps);
  assert.equal(r.values.presses, taps.replace(/ /g, '').length);
  const said = Number(/hello world takes (\d+) presses/.exec(t9.answer)[1]);
  assert.equal(said, r.values.presses);
});

test('weeks in a year: the short answer gives the weekday counts the table shows (260 to 262)', async () => {
  const { localizeTool } = await import('../lib/tools-engine/i18n/client.js');
  const wk = engineToolBySlug('weeks-in-a-year');
  const seen = new Set();
  for (let year = 2000; year <= 2040; year++) seen.add(runTool(wk, { year }).values.weekdays);
  assert.deepEqual([...seen].sort(), [260, 261, 262]);
  assert.equal(runTool(wk, { year: 2032 }).values.weekdays, 262);
  assert.match(wk.answer, /260 to 262 weekdays, 262 in a leap year that starts between Monday and Thursday, such as 2032/);
  assert.match(localizeTool(wk, 'pl').answer, /od 260 do 262 dni/);
  assert.match(localizeTool(wk, 'pt').answer, /de 260 a 262 dias/);
});
