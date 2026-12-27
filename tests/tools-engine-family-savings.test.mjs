// Family savings: engine values checked by hand. Rates are examples only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { svLivretA, svCetes, svCdbCdi, cetesPrice, cdiDaily, depositStarts, withdrawalStops } from '../lib/tools-engine/families/savings/engines.js';
import { TOOLS } from '../lib/tools-engine/families/savings/tools.js';

const code = (fn, c, field) => assert.throws(fn, (e) => e.code === c && e.field === field);
const L = { account: 'livretA', opening: 0, ratePct: 2, monthly: 0, monthlyDay: 1, moveType: 'none', moveAmount: 0, moveMonth: 1, moveDay: 1, rateChangeMonth: 0, rate2Pct: 0, year: 2027 };
const pick = (v, keys) => keys.map((k) => v[k]);

// ---- SV001 Livret A and LDDS ----

test('Livret A: fortnight of a deposit and of a withdrawal (service-public.gouv.fr)', () => {
  // Fortnight 0 = 1 to 15 January, 1 = 16 to 31 January, 8 = 1 to 15 May, 9 = 16 to 31 May.
  // Deposit 1 to 15 May counts from 16 May (9); 16 to 31 May from 1 June (10).
  assert.deepEqual([depositStarts(5, 1), depositStarts(5, 15), depositStarts(5, 16), depositStarts(5, 31), depositStarts(12, 16)], [9, 9, 10, 10, 24]);
  // Withdrawal 1 to 15 May: balance stopped at 30 April (stops earning from 8);
  // 16 to 31 May: stopped at 15 May (stops earning from 9).
  assert.deepEqual([withdrawalStops(5, 1), withdrawalStops(5, 15), withdrawalStops(5, 16), withdrawalStops(5, 31), withdrawalStops(1, 3)], [8, 8, 9, 9, 0]);
});

test('Livret A: 5,000 plus 100 on the 5th of each month at 2%', () => {
  // The deposit of month m (0 based) earns from fortnight 2m + 1, so fortnight f
  // holds floor((f + 1) / 2) deposits. Sum over f = 0..23: 2 x (1 + ... + 11) + 12 = 144.
  // Earning sum = 24 x 5,000 + 100 x 144 = 134,400; interest = 134,400 x 0.02 / 24 = 112.00.
  const v = svLivretA({ ...L, opening: 5000, monthly: 100, monthlyDay: 5 }).values;
  assert.deepEqual(pick(v, ['interest', 'closing', 'deposited', 'withdrawn', 'refused', 'ceiling', 'room', 'creditedOn']), [112, 6312, 1200, 0, null, 22950, 16638, '2027-12-31']);
  // January: 5,000 in the first fortnight, 5,100 in the second: (5,000 + 5,100) x 0.02 / 24 = 8.42.
  assert.deepEqual(v.table[0], { month: 'jan', movement: 100, earning1: 5000, earning2: 5100, interest: 8.42 });
  assert.deepEqual(v.table[11], { month: 'dec', movement: 100, earning1: 6100, earning2: 6200, interest: 10.25 });
  assert.equal(v.table.length, 12);
});

test('Livret A: a withdrawal stops earning at the end of the previous fortnight', () => {
  // 10,000; 3,000 withdrawn on 10 May stops earning from 1 May (fortnight 8).
  // 8 x 10,000 + 16 x 7,000 = 192,000; x 0.02 / 24 = 160.00; 7,000 + 160 = 7,160.
  const v = svLivretA({ ...L, opening: 10000, moveType: 'withdrawal', moveAmount: 3000, moveMonth: 5, moveDay: 10 }).values;
  assert.deepEqual(pick(v, ['interest', 'closing', 'withdrawn']), [160, 7160, 3000]);
  assert.equal(v.table[4].movement, -3000);
  // 1,200 withdrawn on 16 January at 2.4%: only 1 to 15 January earns: 1,200 x 0.024 / 24 = 1.20.
  assert.equal(svLivretA({ ...L, ratePct: 2.4, opening: 1200, moveType: 'withdrawal', moveAmount: 1200, moveMonth: 1, moveDay: 16 }).values.interest, 1.2);
});

test('Livret A: a deposit late in December earns nothing this year', () => {
  // 1,000 on 15 December earns from 16 December: 1,000 x 0.02 / 24 = 0.83. On 16 December: 0.
  assert.equal(svLivretA({ ...L, moveType: 'deposit', moveAmount: 1000, moveMonth: 12, moveDay: 15 }).values.interest, 0.83);
  const late = svLivretA({ ...L, moveType: 'deposit', moveAmount: 1000, moveMonth: 12, moveDay: 16 }).values;
  assert.deepEqual(pick(late, ['interest', 'closing', 'deposited']), [0, 1000, 1000]);
});

test('LDDS: deposits stop at the 12,000 ceiling, interest goes above it', () => {
  // 11,500 + 200 on 20 January and 20 February, then 100 of the March deposit: 500 accepted,
  // 100 + 9 x 200 = 1,900 refused. They earn from 1 February (2), 1 March (4), 1 April (6):
  // 24 x 11,500 + 22 x 200 + 20 x 200 + 18 x 100 = 286,200; x 0.02 / 24 = 238.50.
  const v = svLivretA({ ...L, account: 'ldds', opening: 11500, monthly: 200, monthlyDay: 20 }).values;
  assert.deepEqual(pick(v, ['interest', 'closing', 'deposited', 'refused', 'ceiling', 'room']), [238.5, 12238.5, 500, 1900, 12000, 0]);
  // Livret A ceiling: 22,950 opening, 100 a month all refused.
  const a = svLivretA({ ...L, opening: 22950, monthly: 100 }).values;
  assert.deepEqual(pick(a, ['deposited', 'refused', 'interest']), [0, 1200, 459]);
});

test('Livret A: a new rate from August', () => {
  // 10,000: 14 fortnights at 2% (116.6667) and 10 at 1.5% (62.50) = 179.17.
  const v = svLivretA({ ...L, opening: 10000, rateChangeMonth: 8, rate2Pct: 1.5 }).values;
  assert.deepEqual(pick(v, ['interest', 'closing']), [179.17, 10179.17]);
  assert.equal(v.table[7].interest, 12.5); // 2 x 10,000 x 0.015 / 24
});

test('Livret A: a fortnight whose dated balance is below zero earns nothing', () => {
  // 1,000 on the 20th of each month (earns from the next month), 1,000 withdrawn on 25 January
  // (stops from 16 January). Fortnights 2k and 2k + 1 hold 1,000 x (k - 1), floored at 0:
  // 2 x 1,000 x (1 + ... + 10) = 110,000; x 0.024 / 24 = 110.00 (109.00 without the floor).
  const v = svLivretA({ ...L, ratePct: 2.4, monthly: 1000, monthlyDay: 20, moveType: 'withdrawal', moveAmount: 1000, moveMonth: 1, moveDay: 25 }).values;
  assert.deepEqual(pick(v, ['interest', 'closing', 'deposited', 'withdrawn']), [110, 11110, 12000, 1000]);
  assert.equal(v.table[0].earning2, 0);
});

test('Livret A: bad input', () => {
  code(() => svLivretA({ ...L, opening: 500, moveType: 'withdrawal', moveAmount: 600, moveMonth: 3, moveDay: 1 }), 'above_max', 'moveAmount');
  code(() => svLivretA({ ...L, account: 'pel' }), 'invalid_option', 'account');
  code(() => svLivretA({ ...L, monthlyDay: 32 }), 'above_max', 'monthlyDay');
  code(() => svLivretA({ ...L, moveMonth: 13 }), 'above_max', 'moveMonth');
  code(() => svLivretA({ ...L, ratePct: -1 }), 'below_min', 'ratePct');
  code(() => svLivretA({ ...L, opening: Number.NaN }), 'required', 'opening');
  code(() => svLivretA({ ...L, year: 2027.5 }), 'not_an_integer', 'year');
});

// ---- SV002 CETES ----

test('CETES: price from the yield rate, Banco de México example', () => {
  // 10 / (1 + 0.0439 x 91 / 360) = 10 / 1.011096944 = 9.8902485 (Apéndice 1B).
  assert.equal(cetesPrice(4.39, 91), 9.8902485);
  // 10 / (1 + 0.07 x 28 / 360) = 10 / 1.0054444 = 9.9458504.
  assert.equal(cetesPrice(7, 28), 9.9458504);
  assert.equal(cetesPrice(0, 28), 10);
});

test('CETES: whole titles, cost, cash left over and gain', () => {
  // 10,000 / 9.9458504 = 1,005.4 -> 1,005 titles; cost 1,005 x 9.9458504 = 9,995.58; left 4.42.
  // Maturity 1,005 x 10 = 10,050; gain 54.42. Discount 0.07 / 1.0054444 = 6.9621%.
  const v = svCetes({ amount: 10000, days: 28, ratePct: 7, reinvest: 0 }).values;
  assert.deepEqual(pick(v, ['maturity', 'titles', 'price', 'cost', 'gain', 'left', 'discountPct', 'periodPct', 'final', 'totalGain', 'totalDays']), [10050, 1005, 9.9458504, 9995.58, 54.42, 4.42, 6.9621, 0.5444, null, null, null]);
  // 100,000 at 4.39% for 91 days: 10,110 titles x 9.8902485 = 99,990.41; left 9.59; 101,100 at maturity.
  const b = svCetes({ amount: 100000, days: 91, ratePct: 4.39, reinvest: 0 }).values;
  assert.deepEqual(pick(b, ['titles', 'cost', 'left', 'maturity', 'gain']), [10110, 99990.41, 9.59, 101100, 1109.59]);
  // At 0%: price 10; 25 buys 2 titles, 5 left, no gain.
  assert.deepEqual(pick(svCetes({ amount: 25, days: 28, ratePct: 0 }).values, ['titles', 'cost', 'left', 'gain']), [2, 20, 5, 0]);
});

test('CETES: reinvestment of the amount repaid and the cash left over', () => {
  // Period 1 ends with 10,050 + 4.42 = 10,054.42. Period 2: 10,054.42 / 9.9458504 = 1,010.9 -> 1,010
  // titles, cost 10,045.31, left 9.11, repaid 10,100, end 10,109.11; total gain 109.11 in 56 days.
  const v = svCetes({ amount: 10000, days: 28, ratePct: 7, reinvest: 1 }).values;
  assert.deepEqual(v.table, [
    { period: 1, titles: 1005, cost: 9995.58, maturity: 10050, end: 10054.42 },
    { period: 2, titles: 1010, cost: 10045.31, maturity: 10100, end: 10109.11 },
  ]);
  assert.deepEqual(pick(v, ['final', 'totalGain', 'totalDays']), [10109.11, 109.11, 56]);
});

test('CETES: bad input', () => {
  code(() => svCetes({ amount: 9, days: 28, ratePct: 7 }), 'below_min', 'amount');
  code(() => svCetes({ amount: 1000, days: 6, ratePct: 7 }), 'below_min', 'days');
  code(() => svCetes({ amount: 1000, days: 729, ratePct: 7 }), 'above_max', 'days');
  code(() => svCetes({ amount: 1000, days: 28.5, ratePct: 7 }), 'not_an_integer', 'days');
  code(() => svCetes({ amount: 1000, days: 28, ratePct: -1 }), 'below_min', 'ratePct');
  code(() => svCetes({ amount: 1000, days: 28, ratePct: 7, reinvest: -1 }), 'below_min', 'reinvest');
});

// ---- SV003 CDB at a percentage of the CDI ----

test('CDB: daily DI rate on 252 business days, rounded to 8 decimals', () => {
  // 1.1^(1/252) - 1 = 0.000378286... -> 0.00037829.
  assert.equal(cdiDaily(10), 0.00037829);
  assert.equal(cdiDaily(0), 0);
});

test('CDB: 100% and 110% of the CDI', () => {
  // 1.00037829^252 = e^(252 x 0.000378218) = 1.1000010 -> 11,000.01.
  const v = svCdbCdi({ amount: 10000, cdiPct: 10, pctOfCdi: 100, termUnit: 'months', term: 12 }).values;
  assert.deepEqual(pick(v, ['gross', 'gain', 'gainPct', 'annualPct', 'businessDays', 'dailyPct']), [11000.01, 1000.01, 10, 10, 252, 0.037829]);
  assert.deepEqual(v.table.map((r) => r.months), [1, 3, 6, 12, 24, 36, 60]);
  // Net after 12 months (365 days): IR 17.5% of 1,000.01 = 175.00 (Lei 11.033/2004 art. 1).
  assert.deepEqual(v.table[3], { months: 12, businessDays: 252, gross: 11000.01, gain: 1000.01, net: 10825.01 });
  // 110%: daily 0.00037829 x 1.1 = 0.000416119; ^504 = 1.2332839 -> 12,332.84; ^252 = 1.11055 -> 11.05%.
  const p = svCdbCdi({ amount: 10000, cdiPct: 10, pctOfCdi: 110, termUnit: 'months', term: 24 }).values;
  assert.deepEqual(pick(p, ['gross', 'gain', 'gainPct', 'annualPct', 'businessDays']), [12332.84, 2332.84, 23.33, 11.05, 504]);
});

test('CDB: a term in business days', () => {
  // 95%: daily 0.00037829 x 0.95 = 0.0003593755; ^126 = 1.0463136 -> 52,315.68; ^252 = 1.09478 -> 9.48%.
  const v = svCdbCdi({ amount: 50000, cdiPct: 10, pctOfCdi: 95, termUnit: 'businessDays', term: 126 }).values;
  assert.deepEqual(pick(v, ['gross', 'gain', 'gainPct', 'annualPct', 'businessDays']), [52315.68, 2315.68, 4.63, 9.48, 126]);
  // 6 months = 126 business days: the same result.
  assert.equal(svCdbCdi({ amount: 50000, cdiPct: 10, pctOfCdi: 95, termUnit: 'months', term: 6 }).values.gross, 52315.68);
  // CDI 0: no gain.
  assert.equal(svCdbCdi({ amount: 50000, cdiPct: 0, pctOfCdi: 95, termUnit: 'months', term: 6 }).values.gain, 0);
});

test('CDB: bad input', () => {
  code(() => svCdbCdi({ amount: 0, cdiPct: 10, pctOfCdi: 100, term: 12 }), 'below_min', 'amount');
  code(() => svCdbCdi({ amount: 1000, cdiPct: 10, pctOfCdi: 100, termUnit: 'years', term: 1 }), 'invalid_option', 'termUnit');
  code(() => svCdbCdi({ amount: 1000, cdiPct: 10, pctOfCdi: 100, term: 0 }), 'below_min', 'term');
  code(() => svCdbCdi({ amount: 1000, cdiPct: -1, pctOfCdi: 100, term: 12 }), 'below_min', 'cdiPct');
  code(() => svCdbCdi({ amount: 1000, cdiPct: 10, pctOfCdi: -5, term: 12 }), 'below_min', 'pctOfCdi');
});

// ---- Pages ----

test('savings pages: rates are labelled as examples and each names where the rate is published', () => {
  const tools = TOOLS(() => ({ name: 'currency', type: 'select', default: 'EUR', options: [{ value: 'EUR', label: 'EUR' }] }));
  assert.deepEqual(tools.map((t) => t.slug), ['livret-a-calculator', 'cetes-calculator', 'cdb-cdi-calculator']);
  for (const t of tools) {
    assert.equal(t.simulation, true);
    assert.equal(t.status, 'HOLD');
    assert.ok(t.title.endsWith(' | LIVDAR'));
    assert.ok(t.description.length >= 150 && t.description.length <= 160, `${t.slug} description ${t.description.length}`);
    const rate = t.inputs.find((f) => /^(ratePct|cdiPct)$/.test(f.name));
    assert.match(rate.hint, /^Example rate only/);
    assert.match(t.answer, /example/);
    assert.ok(t.sources.length >= 2 && t.examples.length >= 2);
  }
});
