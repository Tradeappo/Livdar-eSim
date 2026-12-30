// Second independent audit of approved tools (28 December 2026): small
// defects fixed one tool at a time. Each block below failed before its fix.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool } from '../lib/tools-engine/run.js';
import { MESSAGES } from '../lib/tools-engine/format.js';
import { MESSAGES_FULL } from '../lib/tools-engine/i18n/messages.js';

const run = (slug, input, lang = 'en') => runTool(engineToolBySlug(slug), input, { lang });
const field = (slug, name) => engineToolBySlug(slug).inputs.find((i) => i.name === name);

test('bond yield: years that are not whole coupon periods get an error that says so', () => {
  const base = { price: 950, face: 1000, couponPct: 5 };
  for (const [years, freq] of [[2.3, 'annual'], [2.5, 'annual'], [2.3, 'semiannual']]) {
    const r = run('bond-yield-calculator', { ...base, years, freq });
    assert.equal(r.ok, false, `${years} ${freq}`);
    assert.equal(r.errorCode, 'whole_coupon_periods', `${years} ${freq}`);
    assert.equal(r.field, 'years');
  }
  assert.equal(run('bond-yield-calculator', { ...base, years: 2.5, freq: 'semiannual' }).ok, true);
  assert.match(MESSAGES.whole_coupon_periods, /whole number of coupon periods/);
  assert.match(field('bond-yield-calculator', 'years').hint, /whole years, or half years with semiannual coupons/);
  for (const [lang, m] of Object.entries(MESSAGES_FULL)) {
    assert.ok(m.whole_coupon_periods && m.whole_coupon_periods !== MESSAGES.whole_coupon_periods, lang);
  }
});

test('bond price: the term must be whole coupon periods, as the field and the method say', () => {
  const base = { face: 1000, couponPct: 5, ytmPct: 6 };
  // 2.6 years semiannual used to be priced silently as 5 payments (2.5 years).
  for (const [years, freq] of [[2.6, '2'], [0.25, '1'], [2.25, '2'], [0.5, '1']]) {
    const r = run('bond-price-calculator', { ...base, years, freq });
    assert.equal(r.ok, false, `${years} ${freq}`);
    assert.equal(r.errorCode, 'whole_coupon_periods', `${years} ${freq}`);
  }
  assert.equal(run('bond-price-calculator', { ...base, years: 0.25, freq: '4' }).values.payments, 1);
  assert.equal(run('bond-price-calculator', { ...base, years: 0.25, freq: '12' }).values.payments, 3);
  assert.equal(run('bond-price-calculator', { ...base, years: 2.5, freq: '2' }).values.payments, 5);
  const t = engineToolBySlug('bond-price-calculator');
  assert.equal(field('bond-price-calculator', 'years').min, 0.25);
  assert.match(field('bond-price-calculator', 'years').hint, /Whole coupon periods/);
  assert.match(t.method[0], /must be a whole number/);
});

test('pipe volume: the table says its rows are for a single pipe when there are several runs', () => {
  const t = engineToolBySlug('pipe-volume-calculator');
  const r = run('pipe-volume-calculator', { measure: 'id', diameter: 15, dUnit: 'mm', length: 12, lUnit: 'm', count: 4 });
  const one = r.values.rows.find((x) => x.length.n === 12);
  // The headline counts the four runs; the row of 12 m is one pipe.
  assert.ok(Math.abs(r.values.result.n - 4 * one.litres.n) < 1e-3);
  const [len, litres, gal] = t.output.table.columns.map((c) => c.label);
  assert.match(len, /single pipe/);
  assert.match(litres, /in it/);
  assert.match(gal, /in it/);
  assert.match(t.output.table.label, /single pipe/);
  assert.match(t.method[0], /table is for a single pipe/);
});

test('scaled SI units go on past peta: exa, zetta and yotta', async () => {
  const { snScaled } = await import('../lib/tools-engine/families/science/engines.js');
  assert.deepEqual(snScaled(7.48981e19, 'eV'), { n: 74.8981, u: 'EeV' });
  assert.deepEqual(snScaled(2.24694e23, 'eV'), { n: 224.694, u: 'ZeV' });
  assert.deepEqual(snScaled(1.34817e24, 'eV'), { n: 1.34817, u: 'YeV' });
  assert.deepEqual(snScaled(999e15, 'J'), { n: 999, u: 'PJ' });
  // Rounding to 1,000 P moves up a prefix, as it does below.
  assert.deepEqual(snScaled(9.999999e17, 'J'), { n: 1, u: 'EJ' });
  // Joules to volts default: 12 J is 74.9 EeV, no longer 74,898.1 PeV.
  assert.deepEqual(run('joules-to-volts-calculator', {}).values.ev, { n: 74.8981, u: 'EeV' });
  // A magnitude 9 earthquake: about 2 EJ, no longer 1,995.3 PJ.
  const q = run('earthquake-energy-calculator', { magnitude: 9, compareTo: 6 }).values;
  assert.equal(q.result.u, 'EJ');
  assert.ok(Math.abs(q.result.n - 1.99526) < 1e-5);
  assert.equal(q.rows.at(-1).energy.u, 'EJ');
});

test('arithmetic sequence: a repeating mean is not shown to 12 digits', () => {
  const mean = (input) => run('arithmetic-sequence-calculator', input).values.mean.n;
  // 2, 6, 18, 54, 162, 486 add up to 728: the mean 728 / 6 repeats.
  assert.equal(mean({ kind: 'geometric', a1: 2, r: 3, n: 6 }), 121.333);
  // A mean that ends is kept whole, like the terms and sums.
  assert.equal(mean({ kind: 'geometric', a1: 1, r: 0.5, n: 10 }), 0.1998046875);
  assert.equal(mean({ kind: 'geometric', a1: 2, r: 3, n: 20 }), 174339220);
  assert.equal(mean({ kind: 'arithmetic', a1: 3, d: 4, n: 10 }), 21);
});

test('resistor colour code: the tolerance range shows the digits the answer states', async () => {
  const { formatValue } = await import('../lib/tools-engine/format.js');
  const t = engineToolBySlug('resistor-color-code-calculator');
  const shown = (r, path) => formatValue(t.output.stats.find((s) => s.path === path).format, r.values[path]);
  const r = run('resistor-color-code-calculator', { mode: 'decode', bands: '4', b1: 'yellow', b2: 'violet', mult: 'red', tol: 'gold' });
  assert.equal(shown(r, 'min'), '4.465 kΩ');
  assert.equal(shown(r, 'max'), '4.935 kΩ');
  assert.match(t.answer, /from 4\.465 to 4\.935 kΩ/);
  // ±0.01% on 249 kΩ needs seven digits.
  const p = run('resistor-color-code-calculator', { mode: 'decode', bands: '5', b1: 'red', b2: 'yellow', b3: 'white', mult: 'orange', tol: 'grey' });
  assert.equal(shown(p, 'min'), '248.9751 kΩ');
  assert.equal(shown(p, 'max'), '249.0249 kΩ');
});

test('moon phase: the illuminated share is the real lit fraction, not the mean for the age', async () => {
  const { moonIlluminated } = await import('../lib/tools-engine/engines/everyday.js');
  // US Naval Observatory, Fraction of the Moon Illuminated at 0h UT
  // (aa.usno.navy.mil/calculated/moon/fraction, read on 28 December 2026).
  const usno = {
    '2026-12-16': 0.38, '2026-12-17': 0.48, '2026-12-24': 1.0, '2027-01-01': 0.38, '2026-06-15': 0.0,
    '2027-03-10': 0.03, '2024-01-11': 0.01, '2024-01-18': 0.48, '2026-09-05': 0.42, '2027-07-22': 0.9,
  };
  for (const [day, k] of Object.entries(usno)) {
    const got = moonIlluminated(Date.parse(`${day}T00:00:00Z`));
    assert.ok(Math.abs(got - k) <= 0.01, `${day}: ${got} vs ${k}`);
  }
  // 16 December 2026, a waxing crescent before the first quarter of 17
  // December: 43% lit at 12:00 UTC, no longer the 51% of the mean.
  const v = run('moon-phase', { date: '2026-12-16' }).values;
  assert.equal(v.phase, 'waxingCrescent');
  assert.equal(v.illumination, 43);
  const t = engineToolBySlug('moon-phase');
  assert.match(t.method[2], /12:00 UTC: k = \(1 \+ cos i\) \/ 2/);
  assert.doesNotMatch(t.method.join(' '), /mean for the Moon/);
});

test('water viscosity: the intro and the question say what the tool computes for 80 °C against 10 °C', async () => {
  const { TOOL_FAQ } = await import('../lib/tools-engine/faq-tools.js');
  const mu = (c) => run('water-viscosity-calculator', { tempUnit: 'C', tempC: c }).values.dynamic.n;
  const ratio = mu(80) / mu(10);
  assert.ok(ratio > 0.25 && ratio < 0.3, String(ratio)); // 0.355 / 1.307 = 27%
  const t = engineToolBySlug('water-viscosity-calculator');
  assert.match(t.intro, /80 °C is just over a quarter of that at 10 °C/);
  const faq = TOOL_FAQ['water-viscosity-calculator'].map((x) => x.a).join(' ');
  assert.match(faq, /80 °C it is just over a quarter of its value at 10 °C/);
  assert.doesNotMatch(`${t.intro} ${faq}`, /about a third/);
});

test('weeks in a year: the table stops at 9999, the last year accepted', () => {
  const years = (y) => run('weeks-in-a-year', { year: y }).values.table.map((r) => r.year);
  assert.deepEqual(years(9999), [9999]);
  assert.deepEqual(years(9996), [9996, 9997, 9998, 9999]);
  assert.deepEqual(years(2027), [2027, 2028, 2029, 2030, 2031, 2032]);
  assert.equal(field('weeks-in-a-year', 'year').max, 9999);
});

test('gravitational force: an absurd solved distance is also given in a readable unit', () => {
  const t = engineToolBySlug('gravitational-force-calculator');
  const solve = (dUnit, m1, m1Unit) => run('gravitational-force-calculator', { pair: 'custom', find: 'distance', m1, m1Unit, m2: m1, m2Unit: m1Unit, force: 0.000001, fUnit: 'n', dUnit }).values;
  // Two suns pulling with 1 µN: 1.6245 x 10^28 m.
  const far = solve('au', 1, 'sun');
  assert.equal(far.result.u, 'au'); // the chosen unit stays
  assert.ok(far.result.n > 1e17);
  assert.equal(far.readableDistance.u, 'light-years');
  assert.ok(Math.abs(far.readableDistance.n * 9460730472580800 - far.result.n * 149597870700) / (far.result.n * 149597870700) < 1e-5);
  // Two 1,000 kg masses with 1 µN, asked in au: 8.17 m.
  const near = solve('au', 1000, 'kg');
  assert.deepEqual([near.readableDistance.u, Math.round(near.readableDistance.n * 100) / 100], ['m', 8.17]);
  // A sensible value in the chosen unit gets no second line.
  assert.equal(solve('m', 1000, 'kg').readableDistance, null);
  assert.ok(t.output.stats.some((s) => s.path === 'readableDistance'));
  assert.ok(t.method.some((m) => /light-year = 9,460,730,472,580,800 m/.test(m)));
});

test('lumber weight: board feet from nominal sizes beside the dressed figure', async () => {
  const { bpNominalIn } = await import('../lib/tools-engine/families/buildphys/engines.js');
  // PS 20-20, Table 3: minimum dressed dry size to nominal size, in inches.
  for (const [dressed, nominal] of [[0.75, 1], [1.5, 2], [3.5, 4], [5.5, 6], [7.25, 8], [9.25, 10], [11.25, 12], [15.25, 16]]) assert.equal(bpNominalIn(dressed), nominal);
  assert.equal(bpNominalIn(1.6), 1.6); // not a dressed size: counted as entered
  const t = engineToolBySlug('lumber-weight-calculator');
  const ten = run('lumber-weight-calculator', { unit: 'us', species: 'douglasFir', moisture: 'dry', pieces: [{ label: 'p1', thick: 1.5, width: 3.5, length: 8, qty: 10 }] }).values;
  assert.equal(ten.boardFeet.n, 35); // unchanged
  assert.ok(Math.abs(ten.boardFeetNominal.n - 160 / 3) < 1e-4); // 2 x 4 x 8 / 12 x 10 = 53.33
  const deck = run('lumber-weight-calculator', { unit: 'us', species: 'loblolly', moisture: 'dry', pieces: [{ label: 'p1', thick: 1.5, width: 7.25, length: 12, qty: 8 }, { label: 'p2', thick: 1.5, width: 5.5, length: 10, qty: 12 }] }).values;
  assert.equal(deck.boardFeetNominal.n, 248); // 2 x 8 x 12 / 12 x 8 + 2 x 6 x 10 / 12 x 12
  const metric = run('lumber-weight-calculator', { unit: 'metric', species: 'whiteOak', moisture: 'green', mc: 70, pieces: [{ label: 'p1', thick: 50, width: 200, length: 3, qty: 4 }] }).values;
  assert.equal(metric.boardFeetNominal, null);
  const stat = t.output.stats.find((s) => s.path === 'boardFeetNominal');
  assert.equal(stat.label, 'Board feet (nominal sizes)');
  assert.ok(t.method.some((m) => /Board feet \(nominal sizes\).*PS 20-20, Table 3/.test(m)));
  assert.ok(t.sources.some((s) => /PS 20-20/.test(s.name)));
});
