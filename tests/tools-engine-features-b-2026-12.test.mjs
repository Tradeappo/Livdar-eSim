// Features added to existing tools in December 2026 (batch b): new ways to
// enter or read a result, kept additive. Default inputs and worked examples
// keep their results; each test checks the new feature against values worked
// out by hand, as noted next to them, and checks that every localized page of
// the tool translates the new strings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { outputFor } from '../lib/tools-engine/run-core.js';
import { LOCALE_PACKS, localizeTool, translateAssumption } from '../lib/tools-engine/i18n/client.js';
import { GPA_LETTER_POINTS } from '../lib/tools-engine/engines/money.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { wordless } from '../lib/tools-engine/i18n/audit.js';

const run = (slug, input = {}) => {
  const t = engineToolBySlug(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input });
};
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
const entries = (slug) => Object.entries(LOCALE_PACKS).map(([lang, p]) => [lang, p.tools?.[slug]]).filter(([, e]) => e);

test('pounds-to-stone: stone and pounds as a result and as an entry', () => {
  // 150 lb = 10 x 14 + 10 lb, so 10 st 10 lb; the decimal stays 150 / 14 = 10.714 st.
  let r = run('pounds-to-stone');
  assert.ok(r.ok);
  near(r.values.headline.n, 150 / 14);
  assert.equal(r.values.stonePounds, '10 st 10 lb');
  // 10 st and 10 lb entered together: 10 x 14 + 10 = 150 lb = 150 x 0.45359237 = 68.0388555 kg.
  r = run('pounds-to-stone', { value: 10, from: 'st', plusLb: 10 });
  near(r.values.headline.n, 150);
  assert.equal(r.values.headline.u, 'lb');
  near(r.values.kg.n, 68.0388555);
  // 9.5 st = 133 lb = 9 x 14 + 7, so 9 st 7 lb.
  assert.equal(run('pounds-to-stone', { value: 9.5, from: 'st' }).values.stonePounds, '9 st 7 lb');
  // The pounds field only counts with stone: with pounds chosen it changes nothing.
  assert.deepEqual(run('pounds-to-stone', { value: 150, from: 'lb', plusLb: 10 }).values, run('pounds-to-stone').values);
  const tool = engineToolBySlug('pounds-to-stone');
  assert.deepEqual(tool.inputs.find((i) => i.name === 'plusLb').showWhen, { field: 'from', in: ['st'] });
  assert.ok(!tool.limits.join(' ').includes('multiply the part after the point'));
  // Every localized page names the new field, the new stat and the method line.
  const langs = entries('pounds-to-stone');
  assert.equal(langs.length, 9);
  for (const [lang, e] of langs) {
    assert.ok(e.labels?.plusLb, `${lang} label`);
    assert.ok(e.out?.stonePounds, `${lang} stat`);
    assert.equal(e.method.length, tool.method.length, `${lang} method`);
    assert.ok(e.method.some((m) => m.includes('10 st 10 lb')), `${lang} method line`);
  }
});

test('feet-to-cm: feet and inches as a result and as an entry', () => {
  // 180 cm / 2.54 = 70.866 in = 5 x 12 + 10.866, so 5 ft 10.9 in.
  assert.equal(run('feet-to-cm', { value: 180, from: 'cm' }).values.feetInches, '5 ft 10.9 in');
  // The default 6 ft = 72 in exactly: 6 ft 0 in, and still 182.88 cm.
  const d = run('feet-to-cm');
  near(d.values.headline.n, 182.88);
  assert.equal(d.values.feetInches, '6 ft 0 in');
  // 5 ft 10 in entered together: (5 x 12 + 10) x 2.54 = 177.8 cm.
  const r = run('feet-to-cm', { value: 5, from: 'ft', plusIn: 10 });
  near(r.values.headline.n, 177.8);
  near(r.values.in.n, 70);
  // The inches field only counts with feet chosen.
  assert.deepEqual(run('feet-to-cm', { value: 180, from: 'cm', plusIn: 10 }).values, run('feet-to-cm', { value: 180, from: 'cm' }).values);
  const tool = engineToolBySlug('feet-to-cm');
  assert.deepEqual(tool.inputs.find((i) => i.name === 'plusIn').showWhen, { field: 'from', in: ['ft'] });
  assert.ok(!tool.limits.join(' ').includes('convert the inches separately'));
  const langs = entries('feet-to-cm');
  assert.equal(langs.length, 9);
  for (const [lang, e] of langs) {
    assert.ok(e.labels?.plusIn && e.out?.feetInches, lang);
    assert.equal(e.method.length, tool.method.length, `${lang} method`);
  }
});

test('length-converter: miles, nautical miles, and feet and inches', () => {
  // 1 mi = 1,609.344 m and 1 nmi = 1,852 m exactly (NIST SP 811).
  near(run('length-converter', { value: 26.2, from: 'mi', to: 'km' }).values.headline.n, 26.2 * 1.609344);
  near(run('length-converter', { value: 10, from: 'nmi', to: 'mi' }).values.headline.n, 18520 / 1609.344);
  near(run('length-converter', { value: 1, from: 'km', to: 'mi' }).values.headline.n, 1000 / 1609.344);
  // 5 ft 10 in = 70 x 2.54 = 177.8 cm; the default 6 ft = 182.88 cm = 6 ft 0 in.
  near(run('length-converter', { value: 5, from: 'ft', plusIn: 10, to: 'cm' }).values.headline.n, 177.8);
  const d = run('length-converter');
  near(d.values.headline.n, 182.88);
  assert.equal(d.values.feetInches, '6 ft 0 in');
  assert.equal(run('length-converter', { value: 180, from: 'cm', to: 'ft' }).values.feetInches, '5 ft 10.9 in');
  // The inches field only counts with feet as the unit entered.
  assert.deepEqual(run('length-converter', { value: 180, from: 'cm', plusIn: 3 }).values, run('length-converter', { value: 180, from: 'cm' }).values);
  const tool = engineToolBySlug('length-converter');
  for (const name of ['from', 'to']) assert.ok(['mi', 'nmi'].every((c) => tool.inputs.find((i) => i.name === name).options.some((o) => o.value === c)), name);
  assert.match(tool.method[0], /1 mi = 1609\.344 m; 1 nmi = 1852 m\./);
});

test('volume-converter: imperial quarts, pints and fluid ounces, cubic feet and inches', () => {
  // UK Weights and Measures Act 1985: gallon 4.54609 L, quart 1/4 gallon,
  // pint 0.56826125 L (1/8 gallon), fluid ounce 1/20 pint.
  near(run('volume-converter', { value: 1, from: 'pintUk', to: 'ml' }).values.headline.n, 568.26125);
  near(run('volume-converter', { value: 1, from: 'qtUk', to: 'pintUk' }).values.headline.n, 2);
  near(run('volume-converter', { value: 20, from: 'flozUk', to: 'pintUk' }).values.headline.n, 1);
  near(run('volume-converter', { value: 1, from: 'galUk', to: 'flozUk' }).values.headline.n, 160);
  // A US pint is 0.473176473 L, so a UK pint is 0.56826125 / 0.473176473 = 1.20095 US pints.
  near(run('volume-converter', { value: 1, from: 'pintUk', to: 'pintUs' }).values.headline.n, 0.56826125 / 0.473176473);
  // 1 ft = 0.3048 m, so 1 ft³ = 0.3048³ m³ = 28.316846592 L = 12³ = 1,728 in³; 1 in³ = 2.54³ = 16.387064 mL.
  near(run('volume-converter', { value: 1, from: 'ft3', to: 'l' }).values.headline.n, 28.316846592);
  near(run('volume-converter', { value: 1, from: 'ft3', to: 'in3' }).values.headline.n, 1728);
  near(run('volume-converter', { value: 1, from: 'in3', to: 'ml' }).values.headline.n, 16.387064);
  // The default (10 L in US gallons) is unchanged: 10 / 3.785411784.
  near(run('volume-converter').values.headline.n, 10 / 3.785411784);
  const tool = engineToolBySlug('volume-converter');
  assert.ok(tool.sourceIds.includes('ukImperialCapacity'));
  const order = tool.inputs.find((i) => i.name === 'to').options.map((o) => o.value);
  assert.deepEqual(order.slice(6, 10), ['qtUs', 'qtUk', 'pintUs', 'pintUk']);
  // The universal unit converter keeps its own list without them.
  const universal = engineToolBySlug('unit-converter').inputs.find((i) => i.name === 'from').options.map((o) => o.value);
  assert.ok(!['volume.qtUk', 'volume.pintUk', 'volume.flozUk'].some((c) => universal.includes(c)));
});

test('pounds-to-tons: the nearby rows are a step apart that grows with the value', () => {
  const rows = (input) => run('pounds-to-tons', input).values.nearby.map((r) => [r.from.n, r.to.n]);
  // 5,000 lb: a fifth of the value is 1,000 lb, so rows 3,000 to 7,000 lb, which
  // are 1.5 to 3.5 US tons at 2,000 lb a ton: five different values.
  assert.deepEqual(rows({}), [[3000, 1.5], [4000, 2], [5000, 2.5], [6000, 3], [7000, 3.5]]);
  // 3,500 lb: a fifth is 700, the largest 1, 2 or 5 step below it is 500 lb.
  assert.deepEqual(rows({ value: 3500, from: 'lb' }), [[2500, 1.25], [3000, 1.5], [3500, 1.75], [4000, 2], [4500, 2.25]]);
  // 10,000 lb: steps of 2,000 lb, one US ton apart.
  assert.deepEqual(rows({ value: 10000, from: 'lb' }).map(([, t]) => t), [3, 4, 5, 6, 7]);
  // From tons the step was already half a ton, and stays so.
  assert.deepEqual(rows({ value: 2.5, from: 'tonUs' }).map(([t]) => t), [1.5, 2, 2.5, 3, 3.5]);
  // The headline and stats do not move: 5,000 lb is 2.5 US tons.
  const d = run('pounds-to-tons');
  near(d.values.headline.n, 2.5);
  near(d.values.tonUk.n, 5000 / 2240);
});

test('percentage-calculator: reverse percentage, A is B% of what number', () => {
  // 12 is 15% of 80, since 80 x 15 / 100 = 12; so the whole is 12 x 100 / 15 = 80.
  let r = run('percentage-calculator', { mode: 'whole', a: 12, b: 15 });
  near(r.values.headline.n, 80);
  // 45 is 30% of 150 (150 x 0.3 = 45), and 7 is 200% of 3.5.
  near(run('percentage-calculator', { mode: 'whole', a: 45, b: 30 }).values.headline.n, 150);
  near(run('percentage-calculator', { mode: 'whole', a: 7, b: 200 }).values.headline.n, 3.5);
  assert.equal(run('percentage-calculator', { mode: 'whole', a: 12, b: 0 }).errorCode, 'division_by_zero');
  // The default question is unchanged (15% of 80 = 12), and the table of every
  // question gains the reverse one: 15 is 80% of 18.75.
  r = run('percentage-calculator');
  near(r.values.headline.n, 12);
  near(r.values.rows.find((x) => x.q === 'whole').answer.n, 18.75);
  const tool = engineToolBySlug('percentage-calculator');
  assert.equal(tool.inputs.find((i) => i.name === 'mode').default, 'of');
  const langs = entries('percentage-calculator');
  assert.equal(langs.length, 9);
  for (const [lang, e] of langs) {
    assert.ok(e.options?.mode?.whole && e.terms?.whole, lang);
    assert.equal(e.method.length, tool.method.length, `${lang} method`);
    assert.ok(e.method[2].includes('80'), `${lang} method line`);
  }
});

test('discount-calculator: solve backwards for the original price or the discount', () => {
  // Default unchanged: 30% off 80 = 80 x 0.7 = 56, saving 24.
  let r = run('discount-calculator');
  near(r.values.final, 56);
  near(r.values.saved, 24);
  assert.equal(r.values.original, null);
  // Original price from the sale price: 56 / 0.7 = 80; with an extra 20% off,
  // 44.80 / (0.7 x 0.8) = 80 and the total discount is 1 - 0.56 = 44%.
  r = run('discount-calculator', { mode: 'original', salePrice: 56, pct: 30 });
  near(r.values.original, 80);
  near(r.values.saved, 24);
  r = run('discount-calculator', { mode: 'original', salePrice: 44.8, pct: 30, extraPct: 20 });
  near(r.values.original, 80);
  near(r.values.effectivePct, 44);
  near(r.values.afterFirst, 56);
  // Discount from two prices: (80 - 56) / 80 = 30%; (120 - 90) / 120 = 25%.
  near(run('discount-calculator', { mode: 'pct', price: 80, salePrice: 56 }).values.effectivePct, 30);
  near(run('discount-calculator', { mode: 'pct', price: 120, salePrice: 90 }).values.effectivePct, 25);
  // Impossible cases are refused rather than answered.
  assert.equal(run('discount-calculator', { mode: 'pct', price: 50, salePrice: 60 }).field, 'salePrice');
  assert.equal(run('discount-calculator', { mode: 'pct', price: 0, salePrice: 0 }).errorCode, 'division_by_zero');
  assert.equal(run('discount-calculator', { mode: 'original', salePrice: 10, pct: 100 }).errorCode, 'division_by_zero');
  // The answer asked for leads: the original price, or the discount.
  const tool = engineToolBySlug('discount-calculator');
  assert.equal(outputFor(tool.output, { mode: 'original' }).headline.path, 'original');
  assert.equal(outputFor(tool.output, { mode: 'pct' }).headline.path, 'effectivePct');
  assert.equal(outputFor(tool.output, { mode: 'final' }).headline.path, 'final');
  // A field hidden in a mode changes nothing there.
  const same = (mode, a, b) => assert.deepEqual(run('discount-calculator', { mode, ...a }).values, run('discount-calculator', { mode, ...b }).values, mode);
  same('final', { salePrice: 10 }, { salePrice: 99 });
  same('original', { price: 10 }, { price: 99 });
  same('pct', { pct: 10, extraPct: 5 }, { pct: 50, extraPct: 0 });
  const langs = entries('discount-calculator');
  assert.deepEqual(langs.map(([l]) => l).sort(), ['de', 'es', 'fr', 'it', 'pl']);
  for (const [lang, e] of langs) {
    assert.ok(e.labels?.mode && e.labels?.salePrice && e.out?.original, lang);
    assert.deepEqual(Object.keys(e.options?.mode || {}).sort(), ['final', 'original', 'pct'], lang);
    assert.equal(e.method.length, tool.method.length, `${lang} method`);
  }
});

test('kva-calculator: kVA from kW and the power factor', () => {
  // S = P / pf: 40 kW at 0.8 is 50 kVA; Q = √(50² - 40²) = 30 kvar; three phase
  // at 400 V the line current is 50,000 / (√3 x 400) = 72.17 A.
  const r = run('kva-calculator', { find: 'fromKw', phase: 'three', volts: 400, kw: 40, pf: 0.8 });
  near(r.values.result.n, 50, 1e-6);
  near(r.values.kvar.n, 30, 1e-4);
  near(r.values.amps.n, 50000 / (Math.sqrt(3) * 400), 1e-4);
  // Single phase, 2 kW at a power factor of 1 at 230 V: 2 kVA, 2,000 / 230 = 8.6957 A.
  const s = run('kva-calculator', { find: 'fromKw', phase: 'single', volts: 230, kw: 2, pf: 1 });
  near(s.values.result.n, 2, 1e-6);
  near(s.values.amps.n, 2000 / 230, 1e-4);
  assert.equal(run('kva-calculator', { find: 'fromKw', pf: 0 }).errorCode, 'division_by_zero');
  // The default (√3 x 400 x 100 / 1,000 = 69.28 kVA) is unchanged, and the kW
  // field changes nothing while kVA is found from volts and amps.
  near(run('kva-calculator').values.result.n, 69.282, 1e-6);
  assert.deepEqual(run('kva-calculator', { kw: 999 }).values, run('kva-calculator').values);
  assert.equal(engineToolBySlug('kva-calculator').inputs.find((i) => i.name === 'find').default, 'kva');
});

test('electricity-cost-calculator: kWh from the appliance power, hours a day and days', () => {
  // 1,000 W x 2 h x 30 days / 1,000 = 60 kWh; at 0.28 that is 16.80.
  let r = run('electricity-cost-calculator', { mode: 'appliance', watts: 1000, hoursPerDay: 2, days: 30, tariff: 0.28, fixedFee: 0 });
  near(r.values.kwhUsed, 60);
  near(r.values.total, 16.8);
  // A 5,500 W shower for half an hour a day: 5.5 kW x 0.5 h x 30 = 82.5 kWh;
  // at 0.85 that is 70.125, so 70.13. With a standing charge of 0.40 a day the
  // bill is 70.13 + 12.00 = 82.13 and the all-in price 82.125 / 82.5 = 0.9955.
  r = run('electricity-cost-calculator', { mode: 'appliance', watts: 5500, hoursPerDay: 0.5, days: 30, tariff: 0.85, fixedFee: 0 });
  near(r.values.kwhUsed, 82.5);
  near(r.values.total, 70.13);
  r = run('electricity-cost-calculator', { mode: 'appliance', watts: 5500, hoursPerDay: 0.5, days: 30, tariff: 0.85, fixedFee: 0.4 });
  near(r.values.total, 82.13);
  near(r.values.perKwh, 0.9955);
  assert.equal(run('electricity-cost-calculator', { mode: 'appliance', hoursPerDay: 25 }).errorCode, 'above_max');
  // The default (250 kWh x 0.28 = 70.00) is unchanged, and the appliance
  // fields change nothing while the kWh are entered directly.
  r = run('electricity-cost-calculator');
  near(r.values.total, 70);
  assert.equal(r.values.kwhUsed, null);
  assert.deepEqual(run('electricity-cost-calculator', { watts: 50, hoursPerDay: 9 }).values, r.values);
  assert.deepEqual(run('electricity-cost-calculator', { mode: 'appliance', kwh: 9999 }).values, run('electricity-cost-calculator', { mode: 'appliance' }).values);
  const tool = engineToolBySlug('electricity-cost-calculator');
  // The watt symbol is the same in every language (as V and kW are).
  assert.ok(wordless('W'));
  const langs = entries('electricity-cost-calculator');
  assert.deepEqual(langs.map(([l]) => l).sort(), ['de', 'pl', 'pt']);
  for (const [lang, e] of langs) {
    assert.ok(e.labels?.mode && e.labels?.watts && e.labels?.hoursPerDay && e.out?.kwhUsed, lang);
    assert.deepEqual(Object.keys(e.options?.mode || {}).sort(), ['appliance', 'kwh'], lang);
    assert.equal(e.method.length, tool.method.length, `${lang} method`);
  }
});

test('car-cost-per-km-calculator: miles and mpg, with US or UK gallons', () => {
  const fixed = 700 + 500 + 150 + 1500; // insurance, servicing, tax, loss of value
  // US: 7,500 mi / 40 mpg = 187.5 US gal x 3.50 = 656.25 of fuel; total 3,506.25,
  // so 3,506.25 / 7,500 = 0.4675 a mile and 3,506.25 / (7,500 x 1.609344) a km.
  let r = run('car-cost-per-km-calculator', { unit: 'miUs', milesPerYear: 7500, mpg: 40, fuelPriceGallon: 3.5 });
  near(r.values.totalYear, 656.25 + fixed);
  near(r.values.perMile, 0.4675);
  near(r.values.fuelPerMile, 0.0875);
  near(r.values.perKm, Math.round(((656.25 + fixed) / (7500 * 1.609344)) * 1e4) / 1e4);
  assert.equal(r.values.fuelPerKm, null);
  // UK: 7,500 mi / 50 mpg = 150 UK gal = 681.9135 L x 1.40 a litre = 954.68.
  r = run('car-cost-per-km-calculator', { unit: 'miUk', milesPerYear: 7500, mpg: 50, fuelPrice: 1.4 });
  near(r.values.fuelYear, 954.68);
  near(r.values.perMile, Math.round(((954.68 + fixed) / 7500) * 1e4) / 1e4);
  // The same car in km gives the same cost per km: 40 US mpg is
  // 235.2146 / 40 = 5.880 L/100 km, and 3.50 a US gallon is 3.5 / 3.785411784 a litre.
  const l100 = (100 * 3.785411784) / (40 * 1.609344);
  const km = run('car-cost-per-km-calculator', { unit: 'km', kmPerYear: 7500 * 1.609344, l100km: l100, fuelPrice: 3.5 / 3.785411784 });
  near(km.values.fuelYear, 656.25);
  assert.equal(run('car-cost-per-km-calculator', { unit: 'miUs', mpg: 0 }).field, 'mpg');
  // The answer asked for leads: the cost per mile in miles.
  const tool = engineToolBySlug('car-cost-per-km-calculator');
  assert.equal(outputFor(tool.output, { unit: 'miUs' }).headline.path, 'perMile');
  assert.equal(outputFor(tool.output, { unit: 'km' }).headline.path, 'perKm');
  // Default unchanged (0.3513 a km, fuel 0.1138), and the mile fields change nothing in km.
  r = run('car-cost-per-km-calculator');
  assert.deepEqual([r.values.perKm, r.values.fuelPerKm, r.values.perMile], [0.3513, 0.1138, null]);
  assert.deepEqual(run('car-cost-per-km-calculator', { milesPerYear: 1, mpg: 1, fuelPriceGallon: 99 }).values, r.values);
  assert.ok(tool.sourceIds.includes('nistUnits'));
  const [[lang, e]] = entries('car-cost-per-km-calculator');
  assert.equal(lang, 'es');
  assert.ok(e.labels.unit && e.labels.milesPerYear && e.labels.mpg && e.labels.fuelPriceGallon && e.out.perMile && e.out.fuelPerMile);
  assert.deepEqual(Object.keys(e.options.unit).sort(), ['km', 'miUk', 'miUs']);
  assert.equal(e.method.length, tool.method.length);
  assert.doesNotMatch(e.limits[1], /convertido a L\/100 km/);
});

test('gpa-calculator: letter grades on the 4.0 scale and a cumulative GPA', () => {
  // The scale as Indiana University Indianapolis publishes it (grading system page, read 2026-12-27).
  assert.deepEqual(GPA_LETTER_POINTS, { 'A+': 4, A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, 'D+': 1.3, D: 1, 'D-': 0.7, F: 0 });
  const tool = engineToolBySlug('gpa-calculator');
  const options = tool.inputs.find((i) => i.name === 'letterItems').item.find((i) => i.name === 'letter').options;
  assert.deepEqual(options.map((o) => o.value), Object.keys(GPA_LETTER_POINTS));
  // Each option shows the points it counts: "A- (3.7)".
  for (const o of options) assert.equal(o.label, `${o.value} (${GPA_LETTER_POINTS[o.value].toFixed(1)})`);
  // A-, B+ and A with 6, 4 and 5 credits: (3.7 x 6 + 3.3 x 4 + 4 x 5) / 15 = 55.4 / 15 = 3.693.
  let r = run('gpa-calculator', { scale: 'letter' });
  near(r.values.average, 3.693);
  // B, C-, D+, F and A+ with 3, 4, 2, 1 and 3 credits: (9 + 6.8 + 2.6 + 0 + 12) / 13 = 2.338.
  r = run('gpa-calculator', { scale: 'letter', letterItems: [{ letter: 'B', weight: 3 }, { letter: 'C-', weight: 4 }, { letter: 'D+', weight: 2 }, { letter: 'F', weight: 1 }, { letter: 'A+', weight: 3 }] });
  near(r.values.average, 2.338);
  near(r.values.totalWeight, 13);
  assert.equal(run('gpa-calculator', { scale: 'letter', letterItems: [{ letter: 'E+', weight: 3 }] }).errorCode, 'invalid_option');
  // Cumulative: 3.5 over 30 credits and 55.4 points over 15 more: (105 + 55.4) / 45 = 3.564;
  // 3.0 over 60 credits with the letter grades above: (180 + 55.4) / 75 = 3.139.
  near(run('gpa-calculator', { prevGpa: 3.5, prevCredits: 30 }).values.cumulative, 3.564);
  near(run('gpa-calculator', { scale: 'letter', prevGpa: 3, prevCredits: 60 }).values.cumulative, 3.139);
  assert.equal(run('gpa-calculator', { prevGpa: 3.5, prevCredits: 0 }).values.cumulative, null);
  // The default (3.693 on 15 credits) is unchanged, and the hidden list changes nothing.
  r = run('gpa-calculator');
  assert.deepEqual([r.values.average, r.values.totalWeight, r.values.cumulative], [3.693, 15, null]);
  assert.deepEqual(run('gpa-calculator', { letterItems: [{ letter: 'F', weight: 9 }] }).values, r.values);
  assert.deepEqual(run('gpa-calculator', { scale: 'letter', items: [{ grade: 1, weight: 9 }] }).values, run('gpa-calculator', { scale: 'letter' }).values);
  assert.equal(tool.inputs.find((i) => i.name === 'scale').default, 'points');
  assert.ok(tool.inputs.filter((i) => ['prevGpa', 'prevCredits'].includes(i.name)).every((i) => i.advanced && i.required === false));
  assert.ok(tool.sourceIds.every((id) => ENGINE_SOURCES[id]?.commercialReuse));
  assert.match(tool.method[1], /Schools differ/);
  const letterNote = run('gpa-calculator', { scale: 'letter' }).assumptions[0];
  const langs = entries('gpa-calculator');
  assert.deepEqual(langs.map(([l]) => l).sort(), ['de', 'ja']);
  for (const [lang, e] of langs) {
    assert.ok(e.labels.scale && e.labels.letterItems && e.labels.prevGpa && e.labels.prevCredits && e.out.cumulative, lang);
    assert.deepEqual(Object.keys(e.options.scale).sort(), ['letter', 'points'], lang);
    assert.ok(e.items.letterItems.letter && e.items.letterItems.weight, lang);
    assert.equal(e.method.length, tool.method.length, `${lang} method`);
    assert.notEqual(translateAssumption(lang, letterNote), letterNote, `${lang} assumption`);
    // The points in the options follow the language: 3,7 in German, full-width brackets in Japanese.
    assert.equal(e.itemOptions.letterItems.letter['A-'], lang === 'de' ? 'A- (3,7)' : 'A-（3.7）');
    assert.equal(Object.keys(e.itemOptions.letterItems.letter).length, 13, lang);
  }
  // The German page still opens on German grades: (1.7 x 6 + 2.3 x 4 + 1.3 x 5) / 15 = 1.727.
  const de = localizeTool(tool, 'de');
  near(runTool(de, resolveDefaults(de, { today: '2026-12-27' })).values.average, 1.727);
});

test('pond-calculator: the deepest point sizes the liner, the average depth the water', () => {
  // 10 x 8 ft, 2 ft deep on average and 3 ft at the deepest, 1 ft overlap:
  // liner (10 + 2 x 3 + 2 x 1) by (8 + 2 x 3 + 2 x 1) = 18 x 16 ft = 288 ft²;
  // water 10 x 8 x 2 = 160 ft³ = 160 x 1,728 / 231 US gallons, as without it.
  const flat = run('pond-calculator', { unit: 'ft', shape: 'rect', length: 10, width: 8, depth: 2, overlap: 1, turnover: 2 });
  const deep = run('pond-calculator', { unit: 'ft', shape: 'rect', length: 10, width: 8, depth: 2, overlap: 1, turnover: 2, maxDepth: 3 });
  near(deep.values.linerLength.n, 18);
  near(deep.values.linerWidth.n, 16);
  near(deep.values.linerArea.n, 288);
  near(deep.values.volume.n, (160 * 1728) / 231, 1e-3);
  assert.deepEqual(deep.values.volume, flat.values.volume);
  near(flat.values.linerLength.n, 16);
  // Round pond 2.5 m across, 0.6 m average and 0.9 m deepest, 0.3 m overlap: 2.5 + 1.8 + 0.6 = 4.9 m.
  const round = run('pond-calculator', { unit: 'm', shape: 'round', length: 2.5, depth: 0.6, overlap: 0.3, turnover: 1, maxDepth: 0.9 });
  near(round.values.linerLength.n, 4.9);
  near(round.values.cubic.n, Math.PI * 1.25 ** 2 * 0.6, 1e-3);
  // A deepest point above the average is refused; left empty, nothing changes.
  assert.equal(run('pond-calculator', { depth: 2, maxDepth: 1.5 }).field, 'maxDepth');
  assert.deepEqual(run('pond-calculator', { maxDepth: '' }).values, run('pond-calculator').values);
  const field = engineToolBySlug('pond-calculator').inputs.find((i) => i.name === 'maxDepth');
  assert.ok(field.advanced && field.required === false);
});
