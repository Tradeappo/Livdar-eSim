// Family money_plan: exact values of every engine, checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mpRentAffordability, mpDebtToIncome, mpRentalCashFlow, mpHomeEquityLoan, mpHeloc, mpMortgagePayoff, mpRetirementSavings, mpPresentValue,
} from '../lib/tools-engine/families/money_plan/engines.js';

const code = (fn, c, field) => assert.throws(fn, (e) => e.code === c && (field === undefined || e.field === field));

test('rent affordability: 30%, 40x and 50/30/20 rules', () => {
  // 60,000 / 12 = 5,000; 30% = 1,500; 40x: 60,000 / 40 = 1,500; needs: 2,500 - 300 - 600 = 1,600.
  const v = mpRentAffordability({ income: 60000, period: 'year', debts: 300, rule: 'pct30', otherNeeds: 600, targetRent: 0 }).values;
  assert.deepEqual([v.maxRent, v.yearlyRent, v.sharePct, v.shareWithDebts, v.grossMonthly], [1500, 18000, 30, 36, 5000]);
  assert.deepEqual(v.table.map((r) => [r.rule, r.maxRent]), [['pct30', 1500], ['x40', 1500], ['needs', 1600]]);
  assert.equal(v.incomeForTarget, null, 'no target rent: hidden');
  assert.equal(v.table[2].basis, null);
  assert.equal(v.guarantorIncome, null);
  assert.equal(v.table[0].incomeNeeded, null);
  // NYC: 2,800 x 40 = 112,000; guarantor 80x = 224,000; 95,000 / 40 = 2,375.
  const n = mpRentAffordability({ income: 95000, period: 'year', debts: 0, rule: 'x40', otherNeeds: 600, targetRent: 2800 }).values;
  assert.deepEqual([n.maxRent, n.incomeForTarget, n.guarantorIncome, n.targetSharePct], [2375, 112000, 224000, 35.37]);
  assert.equal(n.table[0].incomeNeeded, 112000, '30% rule: 2,800 / 0.3 x 12');
  assert.deepEqual(n.table.map((r) => r.basis), ['gross', 'gross', 'takeHome']);
  assert.equal(n.takeHomeForTarget, null);
  // 50/30/20 on take-home: 3,300 x 0.5 - 250 - 700 = 700; (1,400 + 250 + 700) / 0.5 x 12 = 56,400.
  const b = mpRentAffordability({ income: 4200, period: 'month', debts: 250, rule: 'needs', netMonthly: 3300, otherNeeds: 700, targetRent: 1400 }).values;
  assert.deepEqual([b.maxRent, b.sharePct, b.incomeForTarget, b.takeHomeForTarget, b.guarantorIncome], [700, 16.67, null, 56400, null]);
  assert.equal(mpRentAffordability({ income: 2000, period: 'month', debts: 900, rule: 'needs', otherNeeds: 300 }).values.maxRent, 0, 'never negative');
  code(() => mpRentAffordability({ income: 0, rule: 'pct30' }), 'below_min', 'income');
  code(() => mpRentAffordability({ income: 1000, period: 'week' }), 'invalid_option', 'period');
  code(() => mpRentAffordability({ income: 1000, rule: 'x50' }), 'invalid_option', 'rule');
  code(() => mpRentAffordability({ income: 3000, period: 'month', netMonthly: 3500 }), 'above_max', 'netMonthly');
  code(() => mpRentAffordability({ income: 3000, debts: -1 }), 'below_min', 'debts');
});

test('debt to income: front end, back end, bands and room', () => {
  const v = mpDebtToIncome({ income: 6000, housing: 1600, car: 350, student: 250, cards: 100, other: 0 }).values;
  assert.deepEqual([v.backPct, v.frontPct, v.band, v.totalDebts, v.room36, v.room43, v.incomeFor36], [38.33, 26.67, 'from36to43', 2300, 0, 280, 6388.89]);
  assert.deepEqual(v.rows.map((r) => r.line), ['housing', 'car', 'student', 'cards'], 'zero lines left out');
  const r = mpDebtToIncome({ income: 8500, housing: 2100 }).values;
  assert.deepEqual([r.backPct, r.band, r.room36, r.room43], [24.71, 'under36', 960, 1555]);
  assert.equal(mpDebtToIncome({ income: 1000, housing: 360 }).values.band, 'under36', 'exactly 36% is in the first band');
  assert.equal(mpDebtToIncome({ income: 100000, housing: 36001 }).values.band, 'under36', '36.00% as shown stays in the first band');
  assert.equal(mpDebtToIncome({ income: 100000, housing: 36010 }).values.band, 'from36to43', '36.01% as shown');
  assert.equal(mpDebtToIncome({ income: 1000, housing: 430 }).values.band, 'from36to43', 'exactly 43% is in the middle band');
  assert.equal(mpDebtToIncome({ income: 1000, housing: 431 }).values.band, 'over43');
  assert.equal(mpDebtToIncome({ income: 1000 }).values.incomeFor36, null, 'no debts: hidden');
  code(() => mpDebtToIncome({ income: 0 }), 'below_min', 'income');
  code(() => mpDebtToIncome({ income: 1000, car: -5 }), 'below_min', 'car');
});

test('rental property: mortgage, NOI, cap rate, cash flow, cash on cash', () => {
  const v = mpRentalCashFlow({ price: 300000, downPct: 25, ratePct: 7, years: 30, closing: 9000, rent: 2600, vacancyPct: 5, taxYear: 3600, insYear: 1500, maintPct: 8, mgmtPct: 8, hoa: 0 }).values;
  // Loan 225,000 at 7% over 30 years: 1,496.93. Collected 2,470; costs 300 + 125 + 208 + 197.60 = 830.60.
  assert.deepEqual([v.payment, v.noi, v.capRatePct, v.cashFlow, v.annualCashFlow, v.cashInvested, v.cocPct, v.dscr, v.breakEvenRent], [1496.93, 19672.8, 6.56, 142.47, 1709.63, 84000, 2.04, 1.1, 2420.57]);
  assert.deepEqual(v.rows.map((r) => r.line), ['rent', 'vacancy', 'tax', 'insurance', 'maintenance', 'management', 'noi', 'mortgage', 'cashFlow'], 'zero HOA left out');
  // Cash purchase: no mortgage, cash flow = NOI.
  const c = mpRentalCashFlow({ price: 180000, downPct: 100, ratePct: 0, years: 30, closing: 4000, rent: 1500, vacancyPct: 5, taxYear: 2400, insYear: 900, maintPct: 8, mgmtPct: 0, hoa: 0 }).values;
  assert.deepEqual([c.payment, c.cashFlow, c.noi, c.capRatePct, c.cocPct, c.dscr], [0, 1030, 12360, 6.87, 6.72, null]);
  const h = mpRentalCashFlow({ price: 250000, downPct: 20, ratePct: 6.5, years: 30, closing: 7500, rent: 2100, vacancyPct: 5, taxYear: 3000, insYear: 600, maintPct: 5, mgmtPct: 0, hoa: 350 }).values;
  assert.deepEqual([h.payment, h.cashFlow, h.cocPct, h.dscr], [1264.14, -24.14, -0.5, 0.98]);
  assert.equal(mpRentalCashFlow({ price: 100000, downPct: 20, ratePct: 5, years: 30, rent: 1000, maintPct: 100 }).values.breakEvenRent, null, 'costs grow faster than rent');
  code(() => mpRentalCashFlow({ price: 100000, downPct: 120, ratePct: 5, years: 30, rent: 1000 }), 'above_max', 'downPct');
  code(() => mpRentalCashFlow({ price: 100000, downPct: 20, ratePct: 5, years: 30, rent: 0 }), 'below_min', 'rent');
});

test('home equity loan: borrowing limit, payment and above_max', () => {
  const v = mpHomeEquityLoan({ homeValue: 400000, balance: 220000, cltvPct: 80, ratePct: 8.5, years: 15, amount: 0 }).values;
  assert.deepEqual([v.maxBorrow, v.borrow, v.payment, v.totalInterest, v.totalPaid, v.equity, v.equityPct, v.cltvAfterPct], [100000, 100000, 984.74, 77253.12, 177253.12, 180000, 45, 80]);
  assert.deepEqual(v.rows.map((r) => r.years), [5, 10, 15, 20, 30]);
  assert.equal(v.rows[2].payment, 984.74);
  const p = mpHomeEquityLoan({ homeValue: 400000, balance: 220000, cltvPct: 85, ratePct: 8.5, years: 10, amount: 50000 }).values;
  assert.deepEqual([p.maxBorrow, p.borrow, p.payment, p.totalInterest, p.cltvAfterPct], [120000, 50000, 619.93, 24391.41, 67.5]);
  const z = mpHomeEquityLoan({ homeValue: 200000, balance: 190000, cltvPct: 80, ratePct: 8, years: 10 }).values;
  assert.deepEqual([z.maxBorrow, z.status, z.payment, z.totalInterest], [0, 'noEquity', null, null], 'no equity under the limit');
  const z2 = mpHomeEquityLoan({ homeValue: 200000, balance: 190000, cltvPct: 80, ratePct: 8, years: 10, amount: 5000 }).values;
  assert.deepEqual([z2.maxBorrow, z2.status, z2.borrow, z2.payment], [0, 'noEquity', 0, null], 'an amount with no equity: no error');
  assert.equal(v.status, null);
  assert.equal(mpHomeEquityLoan({ homeValue: 100000, balance: 0, cltvPct: 80, ratePct: 0, years: 10 }).values.payment, 666.67, '0%: 80,000 / 120');
  const c = mpHomeEquityLoan({ homeValue: 400000, balance: 220000, cltvPct: 80, ratePct: 8.5, years: 15, amount: 150000 });
  assert.deepEqual([c.values.status, c.values.borrow, c.values.payment], ['reduced', 100000, 984.74], 'amount above the limit: reduced to it');
  assert.ok(c.assumptions.includes('Amount reduced to the maximum the CLTV limit allows.'));
  code(() => mpHomeEquityLoan({ homeValue: 400000, balance: 0, cltvPct: 101, ratePct: 8, years: 15 }), 'above_max', 'cltvPct');
});

test('HELOC: interest only, repayment, jump and credit line', () => {
  const v = mpHeloc({ drawn: 50000, ratePct: 8.5, drawYears: 10, repayYears: 20 }).values;
  assert.deepEqual([v.firstPayment, v.firstKind, v.ioPayment, v.repayPayment, v.jump, v.jumpPct, v.totalInterest, v.totalPaid, v.creditLine, v.creditLeft], [354.17, 'interestOnly', 354.17, 433.91, 79.74, 22.52, 96638.79, 146638.79, null, null]);
  // No draw period: the first payment is the repayment payment; 433.91 x 240 - 50,000 = 54,138.79.
  const r = mpHeloc({ drawn: 50000, ratePct: 8.5, drawYears: 0, repayYears: 20 }).values;
  assert.deepEqual([r.firstPayment, r.firstKind, r.ioPayment, r.jump, r.jumpPct, r.totalInterest], [433.91, 'repay', null, null, null, 54138.79]);
  assert.equal(r.rows[1].io, null);
  assert.deepEqual(v.rows.map((r) => r.ratePct), [7.5, 8.5, 9.5, 10.5]);
  // 500,000 x 85% - 300,000 = 125,000; 125,000 - 80,000 = 45,000. 80,000 x 9% / 12 = 600.
  const l = mpHeloc({ drawn: 80000, ratePct: 9, drawYears: 10, repayYears: 20, homeValue: 500000, mortgageBalance: 300000, cltvPct: 85 }).values;
  assert.deepEqual([l.ioPayment, l.repayPayment, l.creditLine, l.creditLeft], [600, 719.78, 125000, 45000]);
  const zero = mpHeloc({ drawn: 12000, ratePct: 0, drawYears: 5, repayYears: 10 }).values;
  assert.deepEqual([zero.firstPayment, zero.ioPayment, zero.repayPayment, zero.jumpPct, zero.totalInterest], [0, 0, 100, null, 0]);
  assert.deepEqual(mpHeloc({ drawn: 12000, ratePct: 0.5, drawYears: 5, repayYears: 10 }).values.rows.map((r) => r.ratePct), [0.5, 1.5, 2.5], 'no negative rate row');
  code(() => mpHeloc({ drawn: 0, ratePct: 8, drawYears: 10, repayYears: 20 }), 'below_min', 'drawn');
  code(() => mpHeloc({ drawn: 1000, ratePct: 8, drawYears: 10, repayYears: 0 }), 'below_min', 'repayYears');
});

test('mortgage payoff: time and interest saved, dates and extra for a target', () => {
  const v = mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800, extra: 200, lump: 0, targetYears: 0, start: '2027-01-15' }).values;
  assert.deepEqual([v.payoffBase, v.payoffNew, v.saved], [[21, 7, 0], [17, 6, 0], [4, 1, 0]]);
  assert.deepEqual([v.monthsBase, v.monthsNew, v.dateBase, v.dateNew], [259, 210, '2048-07-15', '2044-06-15']);
  assert.deepEqual([v.interestBase, v.interestNew, v.interestSaved, v.extraNeeded, v.targetStatus], [215023.54, 168494.4, 46529.14, null, null]);
  assert.equal(v.rows.length, 22);
  // Target 15 years after a 10,000 lump sum: 240,000 at 6.5% over 180 months = 2,090.66, minus 1,800.
  const t = mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800, extra: 0, lump: 10000, targetYears: 15 }).values;
  assert.deepEqual([t.extraNeeded, t.targetStatus, t.monthsNew, t.dateNew], [290.66, 'short', 238, null]);
  // The extra already entered counts: 2,090.66 - 1,800 - 200 = 90.66, and paying it meets the target.
  const te = mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800, extra: 200, lump: 10000, targetYears: 15 }).values;
  assert.deepEqual([te.extraNeeded, te.targetStatus], [90.66, 'short']);
  assert.ok(mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800, extra: 290.66, lump: 10000 }).values.monthsNew <= 180);
  assert.ok(mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800, extra: 290.65, lump: 10000 }).values.monthsNew > 180, 'one cent less misses: rounded up');
  // 0%: 12,000 over 10 months = 1,200; 1,200 - 1,000 = 200.
  assert.equal(mpMortgagePayoff({ balance: 12000, ratePct: 0, payment: 1000, targetYears: 10 / 12 }).values.extraNeeded, 200);
  const met = mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800, extra: 200, targetYears: 18 }).values;
  assert.deepEqual([met.extraNeeded, met.targetStatus], [0, 'met'], 'plan with the extra already on time');
  assert.equal(mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800, targetYears: 30 }).values.targetStatus, 'met');
  const plain = mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800 }).values;
  assert.deepEqual([plain.saved, plain.interestSaved], [null, null], 'nothing extra: hidden');
  assert.equal(mpMortgagePayoff({ balance: 1000, ratePct: 0, payment: 400, extra: 50 }).values.saved, null, 'same number of months: no time saved shown');
  code(() => mpMortgagePayoff({ balance: 130000, ratePct: 0, payment: 100 }), 'below_min', 'payment');
  assert.equal(mpMortgagePayoff({ balance: 12000, ratePct: 0, payment: 1000, start: '2027-01-31' }).values.dateNew, '2027-12-31', '0%: 12 payments, end of month kept');
  assert.equal(mpMortgagePayoff({ balance: 3000, ratePct: 0, payment: 1000, start: '2027-01-31' }).values.dateNew, '2027-03-31');
  assert.equal(mpMortgagePayoff({ balance: 2000, ratePct: 0, payment: 1000, start: '2027-01-31' }).values.dateNew, '2027-02-28', 'day clamped to the month');
  code(() => mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1354 }), 'below_min', 'payment');
  code(() => mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800, lump: 250000 }), 'above_max', 'lump');
  code(() => mpMortgagePayoff({ balance: 250000, ratePct: 6.5, payment: 1800, start: '2027-02-30' }), 'invalid_date', 'start');
});

test('retirement savings: nominal, real, contributions and the 5 year table', () => {
  const e = mpRetirementSavings({ age: 25, retireAge: 65, savings: 0, monthly: 300, growthPct: 0, returnPct: 7, inflationPct: 2 }).values;
  assert.deepEqual([e.nominal, e.real, e.contributed, e.growth, e.years, e.lastMonthly], [741462.6, 335801.31, 144000, 597462.6, 40, 300]);
  assert.deepEqual(e.rows.map((r) => r.age), [30, 35, 40, 45, 50, 55, 60, 65]);
  const m = mpRetirementSavings({ age: 35, retireAge: 67, savings: 50000, monthly: 500, growthPct: 2, returnPct: 6, inflationPct: 2.5 }).values;
  assert.deepEqual([m.nominal, m.real, m.contributed, m.growth, m.lastMonthly], [1026644.47, 465861.03, 265362.18, 711282.29, 923.79]);
  assert.deepEqual(m.rows.map((r) => r.age), [40, 45, 50, 55, 60, 65, 67], 'the retirement age closes the table');
  // 0% return and inflation: plain sum. 1,000 + 100 x 12 x 2 = 3,400.
  const z = mpRetirementSavings({ age: 40, retireAge: 42, savings: 1000, monthly: 100, growthPct: 0, returnPct: 0, inflationPct: 0 }).values;
  assert.deepEqual([z.nominal, z.real, z.growth], [3400, 3400, 0]);
  code(() => mpRetirementSavings({ age: 40, retireAge: 40, returnPct: 5 }), 'below_min', 'retireAge');
  code(() => mpRetirementSavings({ age: 40.5, retireAge: 60, returnPct: 5 }), 'not_an_integer', 'age');
  code(() => mpRetirementSavings({ age: 40, retireAge: 60, returnPct: 25 }), 'above_max', 'returnPct');
});

test('present value: lump sum, annuity, annuity due and nearby rates', () => {
  const v = mpPresentValue({ fv: 10000, ratePct: 5, years: 10, compounding: 'yearly' }).values;
  assert.deepEqual([v.pv, v.pvLump, v.pvPayments, v.factor, v.discount, v.effectivePct, v.periods], [6139.13, 6139.13, null, 0.6139, 3860.87, 5, null]);
  assert.deepEqual(v.rows.map((r) => [r.ratePct, r.pv]), [[3, 7440.94], [4, 6755.64], [5, 6139.13], [6, 5583.95], [7, 5083.49]]);
  const a = mpPresentValue({ fv: 0, ratePct: 6, years: 20, compounding: 'monthly', payment: 1000, timing: 'end' }).values;
  assert.deepEqual([a.pv, a.pvLump, a.pvPayments, a.periods, a.effectivePct, a.factor], [139580.77, null, 139580.77, 240, 6.17, null]);
  assert.equal(a.rows[0].factor, null, 'no future amount: no discount factor');
  // A part period is dropped: 2.9 years yearly = 2 payments; 1,000 / 1.06 + 1,000 / 1.06^2 = 1,833.39.
  assert.deepEqual([mpPresentValue({ ratePct: 6, years: 2.9, payment: 1000 }).values.periods, mpPresentValue({ ratePct: 6, years: 2.9, payment: 1000 }).values.pv], [2, 1833.39]);
  assert.deepEqual([mpPresentValue({ ratePct: 6, years: 0.5, payment: 1000 }).values.periods, mpPresentValue({ ratePct: 6, years: 0.5, payment: 1000 }).values.pv], [1, 943.4], 'at least 1 payment');
  assert.equal(mpPresentValue({ fv: 0, ratePct: 6, years: 20, compounding: 'monthly', payment: 1000, timing: 'begin' }).values.pv, 140278.68);
  assert.equal(mpPresentValue({ fv: 1000, ratePct: 0, years: 5, payment: 100 }).values.pv, 1500, '0%: 1,000 + 100 x 5');
  assert.deepEqual(mpPresentValue({ fv: 1000, ratePct: 1, years: 5 }).values.rows.map((r) => r.ratePct), [0, 1, 2, 3]);
  code(() => mpPresentValue({ fv: 0, ratePct: 5, years: 10 }), 'required', 'fv');
  code(() => mpPresentValue({ fv: 100, ratePct: 5, years: 0 }), 'below_min', 'years');
  code(() => mpPresentValue({ fv: 100, ratePct: 5, years: 1, compounding: 'hourly' }), 'invalid_option', 'compounding');
  code(() => mpPresentValue({ fv: 100, ratePct: 5, years: 1, timing: 'middle' }), 'invalid_option', 'timing');
});
