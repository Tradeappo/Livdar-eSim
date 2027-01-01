// Family natfin: engine values checked by hand. Rates are the dated defaults
// or examples only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nfSavingsBond, nfPpf, nfE8Points, nfEmi, nfFd, iBondComposite, ppfMonthsCounted } from '../lib/tools-engine/families/natfin/engines.js';
import { TOOLS } from '../lib/tools-engine/families/natfin/tools.js';

const code = (fn, c, field) => assert.throws(fn, (e) => e.code === c && e.field === field);
const pick = (v, keys) => keys.map((k) => v[k]);
const B = { series: 'I', amount: 10000, months: 36, fixedPct: 1.4, inflationPct: 2.04, eeRatePct: 2.9 };
const P = { deposit: 150000, ratePct: 7.1, pattern: 'lump', month: 'apr', day: 'by5', openingYear: false, extensions: 0, extDeposits: true };
const E = { examMode: 'results', polishPct: 72, mathsPct: 60, langPct: 80, gradePolish: '5', gradeMaths: '4', gradeSubject1: '5', gradeSubject2: '4', gradeLanguage: '5', distinction: false, volunteering: false, contestPoints: 0 };

// ---- NF001 savings bonds ----

test('I bond composite rate: the TreasuryDirect formula and its rounding', () => {
  // TreasuryDirect, November 2026: 0.0140 + 2 x 0.0204 + 0.0140 x 0.0204 = 0.0550856 -> 0.0551.
  assert.equal(iBondComposite(1.4, 2.04), 0.0551);
  // November 2022: 0.004 + 0.0648 + 0.0001296 = 0.0689296 -> 6.89%.
  assert.equal(iBondComposite(0.4, 3.24), 0.0689);
  // Deflation lowers it below the fixed rate: 0.012 - 0.01 - 0.00006 = 0.00194 -> 0.0019.
  assert.equal(iBondComposite(1.2, -0.5), 0.0019);
  // Never below zero.
  assert.equal(iBondComposite(0, -3), 0);
});

test('I bond: 10,000 at 5.51% cashed after 36 months loses 3 months of interest', () => {
  // 10,000 x 1.02755^6 = 11,771.12; paid the value at 33 months: 10,000 x 1.02755^5.5 = 11,612.25.
  const v = nfSavingsBond({ ...B }).values;
  assert.deepEqual(pick(v, ['value', 'interest', 'penalty', 'ratePct', 'effectivePct', 'topUp']), [11612.25, 1612.25, 158.87, 5.51, 5.59, null]);
  assert.deepEqual(v.table.map((r) => r.months), [12, 24, 36]);
  assert.deepEqual(v.table[2], { months: 36, value: 11771.12, penalty: 158.87, paid: 11612.25 });
  // 12 months: 10,000 x 1.02755^2 = 10,558.59; paid at 9 months: 10,000 x 1.02755^1.5 = 10,416.08.
  assert.deepEqual(pick(nfSavingsBond({ ...B, months: 12 }).values, ['value', 'penalty', 'annualizedPct']), [10416.08, 142.51, 4.16]);
});

test('I bond: no penalty from 5 years', () => {
  // 10,000 x 1.02755^10 = 13,122.89; effective yearly 1.02755^2 - 1 = 5.59%.
  const v = nfSavingsBond({ ...B, months: 60 }).values;
  assert.deepEqual(pick(v, ['value', 'interest', 'penalty', 'annualizedPct']), [13122.89, 3122.89, null, 5.59]);
  assert.equal(v.table[4].penalty, 0);
});

test('EE bond: doubling at 20 years and the rate after it', () => {
  // 5,000 at 2.90%: 5,000 x 1.0145^40 = 8,893.08, topped up by 1,106.92 to 10,000.
  const v = nfSavingsBond({ ...B, series: 'EE', amount: 5000, months: 240 }).values;
  assert.deepEqual(pick(v, ['value', 'interest', 'penalty', 'ratePct', 'topUp', 'annualizedPct']), [10000, 5000, null, 2.9, 1106.92, 3.53]);
  // 300 months: 10,000 x 1.0145^10 = 11,548.37.
  assert.equal(nfSavingsBond({ ...B, series: 'EE', amount: 5000, months: 300 }).values.value, 11548.37);
  // A rate that doubles on its own needs no top up: 1,000 at 4% for 300 months = 1,000 x 1.02^50 = 2,691.59.
  const high = nfSavingsBond({ ...B, series: 'EE', amount: 1000, eeRatePct: 4, months: 300 }).values;
  assert.deepEqual(pick(high, ['value', 'topUp']), [2691.59, null]);
  // EE cashed after 18 months: 5,000 x 1.0145^3 = 5,220.67, paid 5,000 x 1.0145^2.5 = 5,183.23.
  assert.deepEqual(pick(nfSavingsBond({ ...B, series: 'EE', amount: 5000, months: 18 }).values, ['value', 'penalty']), [5183.23, 37.44]);
});

test('savings bond: bad input codes', () => {
  code(() => nfSavingsBond({ ...B, months: 11 }), 'below_min', 'months');
  code(() => nfSavingsBond({ ...B, months: 361 }), 'above_max', 'months');
  code(() => nfSavingsBond({ ...B, months: 24.5 }), 'not_an_integer', 'months');
  code(() => nfSavingsBond({ ...B, amount: 24.99 }), 'below_min', 'amount');
  code(() => nfSavingsBond({ ...B, series: 'HH' }), 'invalid_option', 'series');
  code(() => nfSavingsBond({ ...B, inflationPct: -25 }), 'below_min', 'inflationPct');
  code(() => nfSavingsBond({ ...B, amount: NaN }), 'required', 'amount');
});

// ---- NF002 PPF ----

test('PPF: months a deposit counts towards the lowest balance after the 5th', () => {
  // April by the 5th: 12 months; April after the 5th: from May, 11; March by the 5th: 1; after: 0.
  assert.deepEqual([ppfMonthsCounted(1, true), ppfMonthsCounted(1, false), ppfMonthsCounted(12, true), ppfMonthsCounted(12, false)], [12, 11, 1, 0]);
});

test('PPF: 1,50,000 by 5 April for 15 years at 7.1%', () => {
  // Year 1: 150,000 x 0.071 = 10,650. Balance = 150,000 x 1.071 x (1.071^15 - 1) / 0.071 = 40,68,209.22.
  const v = nfPpf({ ...P }).values;
  assert.deepEqual(pick(v, ['maturity', 'deposited', 'interest', 'interestPct', 'years', 'atMaturity', 'firstYearInterest']), [4068209.22, 2250000, 1818209.22, 80.81, 15, null, 10650]);
  assert.deepEqual(v.table[0], { year: 1, deposit: 150000, interest: 10650, balance: 160650 });
  // Year 2: (160,650 + 150,000) x 0.071 = 22,056.15.
  assert.deepEqual(v.table[1], { year: 2, deposit: 150000, interest: 22056.15, balance: 332706.15 });
  assert.equal(v.table.length, 15);
});

test('PPF: deposit timing and monthly instalments', () => {
  // After 5 April: 11 months, 150,000 x 0.071 x 11 / 12 = 9,762.50.
  assert.deepEqual(pick(nfPpf({ ...P, day: 'after5' }).values, ['firstYearInterest', 'maturity']), [9762.5, 4045734.68]);
  // 12 instalments of 12,500 by the 5th: 12,500 x (12 + 11 + ... + 1 = 78) x 0.071 / 12 = 5,768.75.
  assert.deepEqual(pick(nfPpf({ ...P, pattern: 'monthly' }).values, ['firstYearInterest', 'maturity']), [5768.75, 3944599.22]);
  // One deposit in March after the 5th earns nothing in its first year.
  assert.equal(nfPpf({ ...P, month: 'mar', day: 'after5' }).values.firstYearInterest, 0);
  // Opening year counted: 16 deposits, 150,000 x 1.071 x (1.071^16 - 1) / 0.071 = 45,17,702.07.
  assert.deepEqual(pick(nfPpf({ ...P, openingYear: true }).values, ['years', 'deposited', 'maturity']), [16, 2400000, 4517702.07]);
});

test('PPF: extensions of 5 years', () => {
  // Without deposits: 40,68,209.22 x 1.071^5 = 57,32,586.73.
  const v = nfPpf({ ...P, extensions: 1, extDeposits: false }).values;
  assert.deepEqual(pick(v, ['years', 'atMaturity', 'maturity', 'deposited']), [20, 4068209.22, 5732586.73, 2250000]);
  assert.equal(v.table[15].deposit, 0);
  // With deposits: 20 deposits.
  assert.deepEqual(pick(nfPpf({ ...P, extensions: 1 }).values, ['years', 'deposited']), [20, 3000000]);
});

test('PPF: bad input codes', () => {
  code(() => nfPpf({ ...P, deposit: 499 }), 'below_min', 'deposit');
  code(() => nfPpf({ ...P, deposit: 150001 }), 'above_max', 'deposit');
  code(() => nfPpf({ ...P, month: 'smarch' }), 'invalid_option', 'month');
  code(() => nfPpf({ ...P, day: 'on5' }), 'invalid_option', 'day');
  code(() => nfPpf({ ...P, extensions: 1.5 }), 'not_an_integer', 'extensions');
  code(() => nfPpf({ ...P, ratePct: -1 }), 'below_min', 'ratePct');
});

// ---- NF003 Polish E8 admission points ----

test('E8 points: exam, grades and extras (Dz.U. 2025 poz. 464)', () => {
  // 72 x 0.35 + 60 x 0.35 + 80 x 0.3 = 25.2 + 21 + 24 = 70.2; grades 17 + 14 + 17 + 14 = 62.
  const v = nfE8Points({ ...E }).values;
  assert.deepEqual(pick(v, ['total', 'examPoints', 'gradePoints', 'extraPoints', 'max', 'sharePct', 'missing']), [132.2, 70.2, 62, 0, 200, 66.1, 67.8]);
  assert.deepEqual(v.table.slice(0, 3), [{ part: 'polish', points: 25.2 }, { part: 'maths', points: 21 }, { part: 'language', points: 24 }]);
  // 90, 88, 96: 31.5 + 30.8 + 28.8 = 91.1; grades 18 + 17 + 18 + 17 = 70; 7 + 3 + 7 = 17; 178.1.
  const top = nfE8Points({ ...E, polishPct: 90, mathsPct: 88, langPct: 96, gradePolish: '6', gradeMaths: '5', gradeSubject1: '6', gradeSubject2: '5', distinction: true, volunteering: true, contestPoints: 7 }).values;
  assert.deepEqual(pick(top, ['total', 'examPoints', 'gradePoints', 'extraPoints']), [178.1, 91.1, 70, 17]);
  // Everything at the top gives exactly 200; everything at the bottom 8 points.
  assert.equal(nfE8Points({ ...E, polishPct: 100, mathsPct: 100, langPct: 100, gradePolish: '6', gradeMaths: '6', gradeSubject1: '6', gradeSubject2: '6', distinction: true, volunteering: true, contestPoints: 18 }).values.total, 200);
  assert.equal(nfE8Points({ ...E, polishPct: 0, mathsPct: 0, langPct: 0, gradePolish: '2', gradeMaths: '2', gradeSubject1: '2', gradeSubject2: '2' }).values.total, 8);
});

test('E8 points: exempt from the exam (paragraph 8)', () => {
  // Polish 5 -> 30, maths 4 -> 25, language 5 -> 25: 80; grades 62; total 142.
  const v = nfE8Points({ ...E, examMode: 'exempt' }).values;
  assert.deepEqual(pick(v, ['total', 'examPoints', 'gradePoints']), [142, 80, 62]);
  // All 6: 35 + 35 + 30 = 100; all 2: 10 + 10 + 5 = 25.
  assert.equal(nfE8Points({ ...E, examMode: 'exempt', gradePolish: '6', gradeMaths: '6', gradeLanguage: '6' }).values.examPoints, 100);
  assert.equal(nfE8Points({ ...E, examMode: 'exempt', gradePolish: '2', gradeMaths: '2', gradeLanguage: '2' }).values.examPoints, 25);
});

test('E8 points: bad input codes', () => {
  code(() => nfE8Points({ ...E, polishPct: 101 }), 'above_max', 'polishPct');
  code(() => nfE8Points({ ...E, langPct: -1 }), 'below_min', 'langPct');
  code(() => nfE8Points({ ...E, gradeMaths: '1' }), 'invalid_option', 'gradeMaths');
  code(() => nfE8Points({ ...E, contestPoints: 19 }), 'above_max', 'contestPoints');
  code(() => nfE8Points({ ...E, examMode: 'other' }), 'invalid_option', 'examMode');
});

// ---- EMI and FD (India) ----

test('EMI: published example, 0%, yearly table and limits', () => {
  // Wikipedia, Equated monthly installment: 10,000,000 at 10.5% for 10 years = 134,935.
  const v = nfEmi({ amount: 1e7, ratePct: 10.5, years: 10 }).values;
  assert.equal(v.emi, 134935);
  assert.equal(v.perLakh, 1349.35);
  assert.equal(v.yearly.length, 10);
  assert.equal(v.yearly.at(-1).balance, 0);
  assert.ok(Math.abs(v.yearly.reduce((t, y) => t + y.interest, 0) - v.interest) < 0.1);
  assert.ok(Math.abs(v.yearly.reduce((t, y) => t + y.principal, 0) - 1e7) < 0.1);
  const z = nfEmi({ amount: 120000, ratePct: 0, years: 1, months: 3, feePct: 1 }).values;
  assert.deepEqual([z.emi, z.interest, z.instalments, z.fee, z.totalWithFee, z.yearly.length], [8000, 0, 15, 1200, 121200, 2]);
  assert.equal(v.fee, null);
  assert.equal(nfEmi({ amount: 1e9, ratePct: 0.0001, years: 0, months: 1 }).values.total, 1000000083.33);
  code(() => nfEmi({ amount: 1000, ratePct: 9, years: 0, months: 0 }), 'below_min', 'months');
  code(() => nfEmi({ amount: 1000, ratePct: 9, years: 40, months: 1 }), 'above_max', 'months');
  code(() => nfEmi({ amount: 0, ratePct: 9, years: 1 }), 'below_min', 'amount');
});

test('FD: quarterly compounding, broken period, payouts and limits', () => {
  const FD = { deposit: 100000, ratePct: 7, years: 5 };
  const c = nfFd(FD).values;
  assert.equal(c.total, 141477.82); // 100,000 x 1.0175^20
  assert.equal(c.yieldPct, 7.19);
  assert.equal(c.payoutEach, null);
  assert.deepEqual(c.rows.map((r) => r.after), ['1 year', '2 years', '3 years', '4 years', 'Maturity']);
  // 4 quarters compounded, then 1/12 year and 14/365 year of simple interest.
  assert.equal(nfFd({ ...FD, years: 1, months: 1, days: 14 }).values.total, 108098.94);
  const q = nfFd({ ...FD, payout: 'quarterly' }).values;
  assert.deepEqual([q.payoutEach, q.interest, q.yieldPct], [1750, 35000, null]);
  // Three monthly payouts are worth one quarterly payout: x (1 + r/12) = quarterly / 3.
  const mo = nfFd({ ...FD, payout: 'monthly' }).values;
  assert.equal(mo.payoutEach, 579.95);
  assert.ok(Math.abs(mo.payoutEach * (1 + 0.07 / 12) * 3 - 1750) < 0.02);
  assert.equal(nfFd({ ...FD, years: 0, days: 7 }).values.interest, 134.25);
  // No full period, no periodic amount; no effective yearly rate below 1 year.
  assert.equal(nfFd({ ...FD, years: 0, months: 2, payout: 'quarterly' }).values.payoutEach, null);
  assert.equal(nfFd({ ...FD, years: 0, days: 10, payout: 'monthly' }).values.payoutEach, null);
  assert.equal(nfFd({ ...FD, years: 0, months: 1, payout: 'monthly' }).values.payoutEach, 579.95);
  assert.equal(nfFd({ ...FD, years: 0, days: 7 }).values.yieldPct, null);
  assert.equal(nfFd({ ...FD, ratePct: 6.5, extraPct: 0.5 }).values.total, c.total);
  code(() => nfFd({ ...FD, years: 0, days: 6 }), 'below_min', 'days');
  code(() => nfFd({ ...FD, years: 10, days: 1 }), 'above_max', 'years');
  code(() => nfFd({ ...FD, payout: 'yearly' }), 'invalid_option', 'payout');
});

// ---- Definitions ----

test('natfin tools: national products keep their product currency; answers match the engines', () => {
  const tools = TOOLS(() => ({ name: 'currency', type: 'select', default: 'USD', options: [] }));
  const by = Object.fromEntries(tools.map((t) => [t.slug, t]));
  assert.equal(by['savings-bond-calculator'].productCurrency, 'USD');
  assert.equal(by['ppf-calculator'].productCurrency, 'INR');
  assert.equal(by['poland-e8-points-calculator'].productCurrency, undefined);
  assert.ok(!by['poland-e8-points-calculator'].inputs.some((x) => x.name === 'currency'));
  for (const t of tools.filter((x) => x.category === 'finance')) {
    assert.equal(t.simulation, true);
    assert.equal(t.inputs.at(-1).default, t.productCurrency);
    assert.ok(t.sources.length >= 2);
  }
  assert.ok(by['savings-bond-calculator'].answer.includes('11,612.25'));
  assert.ok(by['ppf-calculator'].answer.includes('40,68,209.22'));
  assert.ok(by['poland-e8-points-calculator'].answer.includes('132.2'));
  for (const x of ['21,695.58', '52,06,939.40', '27,06,939.40', '867.82']) assert.ok(by['emi-calculator'].answer.includes(x), x);
  for (const x of ['1,41,477.82', '41,477.82', '1,750', '579.95']) assert.ok(by['fd-calculator'].answer.includes(x), x);
});
