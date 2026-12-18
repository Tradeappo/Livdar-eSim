// Family money_more: exact values of every engine, checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mmCdCalculator, mmClosingCosts, mmAnnuityPayout, mmBudget } from '../lib/tools-engine/families/money_more/engines.js';

const code = (fn, c, field) => assert.throws(fn, (e) => e.code === c && (field === undefined || e.field === field));

test('CD: value at maturity, APY and APR equivalents', () => {
  // 10,000 x 1.045 = 10,450. APR daily = 365 x (1.045^(1/365) - 1) = 4.40%.
  const v = mmCdCalculator({ deposit: 10000, rateType: 'apy', ratePct: 4.5, compounding: 'daily', months: 12, earlyMonths: 0, penaltyMonths: 3 }).values;
  assert.deepEqual([v.maturity, v.interest, v.apyPct, v.aprPct], [10450, 450, 4.5, 4.4]);
  assert.deepEqual([v.earlyInterest, v.penalty, v.earlyNet, v.principalLoss, v.eats, v.earlyReturnPct], [null, null, null, null, null, null], 'no early withdrawal: hidden');
  assert.deepEqual(v.terms.map((r) => r.months), [3, 6, 12, 18, 24, 36, 60]);
  // 10,000 x 1.045^0.5 = 10,222.52; 10,000 x 1.045^2 = 10,920.25.
  assert.deepEqual([v.terms[1].value, v.terms[2].value, v.terms[4].value, v.terms[4].interest], [10222.52, 10450, 10920.25, 920.25]);
  // APR 5% compounded yearly for 6 months: 1,000 x 1.05^0.5 = 1,024.70.
  const y = mmCdCalculator({ deposit: 1000, rateType: 'apr', ratePct: 5, compounding: 'yearly', months: 6 }).values;
  assert.deepEqual([y.maturity, y.interest, y.apyPct, y.aprPct], [1024.7, 24.7, 5, 5]);
});

test('CD: early withdrawal penalty, from the interest or from the deposit', () => {
  // After 6 months: 222.52 earned; penalty 10,000 x 4.40195% x 3 / 12 = 110.05; back 10,112.47.
  const e = mmCdCalculator({ deposit: 10000, rateType: 'apy', ratePct: 4.5, compounding: 'daily', months: 12, earlyMonths: 6, penaltyMonths: 3 }).values;
  assert.deepEqual([e.earlyInterest, e.penalty, e.earlyNet, e.principalLoss, e.eats, e.earlyReturnPct], [222.52, 110.05, 10112.47, null, 'safe', 1.12]);
  // APR 4% monthly: APY 4.07%; 25,000 x (1 + 0.04 / 12)^24 = 27,078.57.
  // After 2 months: 25,000 x ((1 + 0.04 / 12)^2 - 1) = 166.94; penalty 25,000 x 4% x 6 / 12 = 500.
  const p = mmCdCalculator({ deposit: 25000, rateType: 'apr', ratePct: 4, compounding: 'monthly', months: 24, earlyMonths: 2, penaltyMonths: 6 }).values;
  assert.deepEqual([p.maturity, p.apyPct, p.aprPct, p.earlyInterest, p.penalty, p.earlyNet, p.principalLoss, p.eats, p.earlyReturnPct], [27078.57, 4.07, 4, 166.94, 500, 24666.94, 333.06, 'eats', -1.33]);
  const z = mmCdCalculator({ deposit: 1000, rateType: 'apr', ratePct: 0, compounding: 'quarterly', months: 12, earlyMonths: 3, penaltyMonths: 3 }).values;
  assert.deepEqual([z.maturity, z.penalty, z.earlyNet, z.eats], [1000, 0, 1000, 'safe'], '0%: no interest, no penalty');
  code(() => mmCdCalculator({ deposit: 1000, ratePct: 4, months: 12, earlyMonths: 12 }), 'above_max', 'earlyMonths');
  code(() => mmCdCalculator({ deposit: 0, ratePct: 4, months: 12 }), 'below_min', 'deposit');
  code(() => mmCdCalculator({ deposit: 1000, ratePct: 4, months: 0 }), 'below_min', 'months');
  code(() => mmCdCalculator({ deposit: 1000, ratePct: 4, months: 1.5 }), 'not_an_integer', 'months');
  code(() => mmCdCalculator({ deposit: 1000, rateType: 'ear', ratePct: 4, months: 12 }), 'invalid_option', 'rateType');
  code(() => mmCdCalculator({ deposit: 1000, ratePct: 4, compounding: 'weekly', months: 12 }), 'invalid_option', 'compounding');
  code(() => mmCdCalculator({ deposit: 1000, ratePct: -1, months: 12 }), 'below_min', 'ratePct');
  code(() => mmCdCalculator({ deposit: 1000, ratePct: 4, months: 12, penaltyMonths: 121 }), 'above_max', 'penaltyMonths');
});

test('closing costs: line items, share of the price and cash to close', () => {
  // Loan 320,000: origination 3,200; title 2,000; prepaid 320,000 x 7% x 15 / 365 = 920.55;
  // escrow 4,800 / 12 x 3 = 1,200 and 1,800 / 12 x 3 = 450. Total 10,320.55 = 2.58% of 400,000.
  const v = mmClosingCosts({ price: 400000, downPct: 20, ratePct: 7, originationPct: 1, appraisal: 600, inspection: 450, titlePct: 0.5, otherFees: 1500, prepaidDays: 15, taxYear: 4800, taxMonths: 3, insYear: 1800, insMonths: 3, credits: 0 }).values;
  assert.deepEqual([v.total, v.totalPct, v.compare, v.cashToClose, v.downPayment, v.loan, v.fees, v.prepaids, v.credit], [10320.55, 2.58, 'within', 90320.55, 80000, 320000, 7750, 2570.55, null]);
  assert.deepEqual(v.rows.map((r) => [r.item, r.amount]), [['origination', 3200], ['appraisal', 600], ['inspection', 450], ['title', 2000], ['other', 1500], ['prepaidInterest', 920.55], ['taxEscrow', 1200], ['insEscrow', 450]]);
  assert.equal(v.rows[0].sharePct, 0.8);
  // 5% down with a 3,000 credit: prepaid 285,000 x 6.5% x 20 / 365 = 1,015.07; insurance 1,500 / 12 x 14 = 1,750.
  const l = mmClosingCosts({ price: 300000, downPct: 5, ratePct: 6.5, originationPct: 1, appraisal: 550, inspection: 400, titlePct: 0.6, otherFees: 1800, prepaidDays: 20, taxYear: 3600, insYear: 1500, taxMonths: 3, insMonths: 14, credits: 3000 }).values;
  assert.deepEqual([l.total, l.totalPct, l.compare, l.cashToClose, l.credit, l.rows[5].amount, l.rows[7].amount], [11065.07, 3.69, 'within', 23065.07, 3000, 1015.07, 1750]);
  // Cash purchase: no loan lines; 2,900 = 1.16%, below the 2% to 5% range.
  const c = mmClosingCosts({ price: 250000, downPct: 100, ratePct: 0, originationPct: 0, appraisal: 0, inspection: 450, titlePct: 0.5, otherFees: 1200, prepaidDays: 0, taxYear: 3000, insYear: 1200, taxMonths: 0, insMonths: 0, credits: 0 }).values;
  assert.deepEqual([c.total, c.totalPct, c.compare, c.cashToClose, c.loan], [2900, 1.16, 'below', 252900, 0]);
  assert.deepEqual(c.rows.map((r) => r.item), ['inspection', 'title', 'other'], 'zero lines left out');
  // Credits above the costs count only up to the costs; 7.06% is above 5%.
  const k = mmClosingCosts({ price: 100000, downPct: 20, ratePct: 7, originationPct: 2, appraisal: 600, inspection: 500, titlePct: 1, otherFees: 2000, prepaidDays: 30, taxYear: 2400, insYear: 1200, taxMonths: 3, insMonths: 3, credits: 20000 });
  assert.deepEqual([k.values.total, k.values.compare, k.values.credit, k.values.cashToClose], [7060.27, 'above', 7060.27, 20000]);
  assert.equal(k.assumptions.length, 2);
  // No loan: no escrow lines, even with escrow months entered, and a note says so.
  const n = mmClosingCosts({ price: 250000, downPct: 100, inspection: 450, titlePct: 0.5, otherFees: 1200, taxYear: 3000, taxMonths: 3, insYear: 1200, insMonths: 3 });
  assert.deepEqual([n.values.total, n.values.prepaids, n.values.cashToClose], [2900, 0, 252900]);
  assert.deepEqual(n.values.rows.map((r) => r.item), ['inspection', 'title', 'other']);
  assert.equal(n.assumptions.length, 2);
  assert.equal(mmClosingCosts({ price: 250000, downPct: 100, taxYear: 3000, taxMonths: 0 }).assumptions.length, 1, 'no escrow entered: no note');
  assert.equal(mmClosingCosts({ price: 100000, downPct: 20, titlePct: 5 }).values.compare, 'within', 'exactly 5% is within');
  code(() => mmClosingCosts({ price: 0, downPct: 20 }), 'below_min', 'price');
  code(() => mmClosingCosts({ price: 100000, downPct: 101 }), 'above_max', 'downPct');
  code(() => mmClosingCosts({ price: 100000, downPct: 20, prepaidDays: 32 }), 'above_max', 'prepaidDays');
  code(() => mmClosingCosts({ price: 100000, downPct: 20, appraisal: -1 }), 'below_min', 'appraisal');
});

test('annuity: payout per period, with timing, frequency and raises', () => {
  // i = 1.05^(1/12) - 1; P = 500,000 x i / (1 - 1.05^-25) = 2,890.69; 300 payouts.
  const v = mmAnnuityPayout({ balance: 500000, ratePct: 5, years: 25, frequency: 'monthly', timing: 'end', increasePct: 0 }).values;
  assert.deepEqual([v.payment, v.payments, v.totalPaid, v.interest, v.periodRatePct, v.lastYearPayment], [2890.69, 300, 867207.28, 367207.28, 0.4074, null]);
  assert.equal(v.rows.length, 25);
  assert.deepEqual([v.rows[0].paid, v.rows[24].balance], [34688.29, 0]);
  // Quarterly at the start: i = 1.06^0.25 - 1; annuity due over 40 quarters: 3,274.79.
  const q = mmAnnuityPayout({ balance: 100000, ratePct: 6, years: 10, frequency: 'quarterly', timing: 'begin' }).values;
  assert.deepEqual([q.payment, q.payments, q.totalPaid, q.rows[0].paid, q.rows[0].interest, q.rows[0].balance], [3274.79, 40, 130991.55, 13099.16, 5512.36, 92413.2]);
  // Raised 2% a year: first 1,520.85, last year 1,520.85 x 1.02^19 = 2,215.59.
  const r = mmAnnuityPayout({ balance: 300000, ratePct: 4, years: 20, frequency: 'monthly', timing: 'begin', increasePct: 2 }).values;
  assert.deepEqual([r.payment, r.lastYearPayment, r.totalPaid, r.interest, r.rows[19].balance], [1520.85, 2215.59, 443430.84, 143430.84, 0]);
  // 0%: 100,000 over 10 yearly payouts = 10,000 each.
  const z = mmAnnuityPayout({ balance: 100000, ratePct: 0, years: 10, frequency: 'yearly', timing: 'end' }).values;
  assert.deepEqual([z.payment, z.payments, z.interest, z.rows[4].balance], [10000, 10, 0, 50000]);
  code(() => mmAnnuityPayout({ balance: 1000, ratePct: 5, years: 0 }), 'below_min', 'years');
  code(() => mmAnnuityPayout({ balance: 1000, ratePct: 5, years: 61 }), 'above_max', 'years');
  code(() => mmAnnuityPayout({ balance: 1000, ratePct: 5, years: 2.5 }), 'not_an_integer', 'years');
  code(() => mmAnnuityPayout({ balance: 0, ratePct: 5, years: 10 }), 'below_min', 'balance');
  code(() => mmAnnuityPayout({ balance: 1000, ratePct: 5, years: 10, frequency: 'weekly' }), 'invalid_option', 'frequency');
  code(() => mmAnnuityPayout({ balance: 1000, ratePct: 5, years: 10, timing: 'middle' }), 'invalid_option', 'timing');
  code(() => mmAnnuityPayout({ balance: 1000, ratePct: 5, years: 10, increasePct: 21 }), 'above_max', 'increasePct');
});

const SPEND = { housing: 1300, utilities: 200, groceries: 450, transport: 300, insurance: 150, debtMin: 150, dining: 250, entertainment: 120, shopping: 200, travel: 150, savings: 400, extraDebt: 100 };

test('budget: 50/30/20, 60/20/20 and 70/20/10 against your spending', () => {
  // Needs 2,550, wants 720, savings 400 + 100 extra debt = 500; total 3,770.
  const v = mmBudget({ income: 4000, rule: 'r503020', ...SPEND }).values;
  assert.deepEqual([v.savingsTarget, v.needsTarget, v.wantsTarget, v.livingTarget, v.debtTarget], [800, 2000, 1200, null, null]);
  assert.deepEqual([v.spent, v.spentPct, v.unallocated, v.savingsRatePct], [3770, 94.25, 230, 12.5]);
  assert.deepEqual(v.rows.map((r) => [r.bucket, r.targetPct, r.target, r.actual, r.actualPct, r.difference]), [
    ['needs', 50, 2000, 2550, 63.75, 550], ['wants', 30, 1200, 720, 18, -480], ['savings', 20, 800, 500, 12.5, -300],
  ]);
  // 70/20/10: living 3,270 vs 2,800; savings 400 vs 800; extra debt 100 vs 400.
  const s = mmBudget({ income: 4000, rule: 'r702010', ...SPEND }).values;
  assert.deepEqual([s.savingsTarget, s.needsTarget, s.wantsTarget, s.livingTarget, s.debtTarget], [800, null, null, 2800, 400]);
  assert.deepEqual(s.rows.map((r) => [r.bucket, r.actual, r.difference]), [['living', 3270, 470], ['savings', 400, -400], ['debt', 100, -300]]);
  // Targets only: nothing entered, the comparisons are hidden.
  const t = mmBudget({ income: 5000, rule: 'r602020' }).values;
  assert.deepEqual([t.needsTarget, t.wantsTarget, t.savingsTarget, t.spent, t.unallocated, t.rows[0].actual, t.rows[0].difference], [3000, 1000, 1000, null, null, null, null]);
  // Overspending: the unallocated amount is negative.
  const o = mmBudget({ income: 2000, rule: 'r503020', housing: 1500, dining: 700 });
  assert.deepEqual([o.values.unallocated, o.values.spentPct], [-200, 110]);
  assert.equal(o.assumptions.length, 2);
  code(() => mmBudget({ income: 0 }), 'below_min', 'income');
  code(() => mmBudget({ income: 1000, rule: 'r801010' }), 'invalid_option', 'rule');
  code(() => mmBudget({ income: 1000, groceries: -5 }), 'below_min', 'groceries');
});

// ---- MM005 Pension: lump sum or monthly pension ----------------------------------
import { mmPension } from '../lib/tools-engine/families/money_more/engines.js';

test('pension: value today, difference, break-even rate and payback', () => {
  // i = 1.05^(1/12) - 1; value = 1,500 x (1 - (1 + i)^-300) / i = 1,500 x 172.9690 = 259,453.54.
  const v = mmPension({ lumpSum: 300000, monthlyPension: 1500, years: 25, ratePct: 5, colaPct: 0 }).values;
  assert.deepEqual([v.difference, v.pensionValue, v.lumpSum, v.verdict], [-40546.46, 259453.54, 300000, 'lump']);
  // 300,000 / 1,500 = 200 months = 16 years 8 months; 1,500 x 300 = 450,000 at face value.
  assert.deepEqual([v.breakEvenRatePct, v.matchTime, v.totalPaid, v.equivalentPension], [3.54, [16, 8, 0], 450000, 1734.41]);
  // 300,000 / 172.9690 = 1,734.41 a month is what the lump sum is worth at 5%.
  assert.equal(v.rows.length, 25);
  assert.deepEqual([v.rows[0].monthly, v.rows[0].paid, v.rows[0].cumulative, v.rows[24].cumulative, v.rows[24].cumulativeValue], [1500, 18000, 18000, 450000, 259453.54]);
  // At the break-even rate the two are about equal; just under it the pension wins.
  assert.equal(mmPension({ lumpSum: 300000, monthlyPension: 1500, years: 25, ratePct: 3.54, colaPct: 0 }).values.verdict, 'equal');
  assert.equal(mmPension({ lumpSum: 300000, monthlyPension: 1500, years: 25, ratePct: 2, colaPct: 0 }).values.verdict, 'pension');
});

test('pension: yearly increase, no discount and the 2% band', () => {
  // 1,400 a month raised 2% a year: paid = 16,800 x (1.02^25 - 1) / 0.02 = 538,109.04.
  const c = mmPension({ lumpSum: 250000, monthlyPension: 1400, years: 25, ratePct: 4, colaPct: 2 }).values;
  assert.deepEqual([c.pensionValue, c.difference, c.verdict, c.breakEvenRatePct, c.totalPaid, c.equivalentPension], [328928.76, 78928.76, 'pension', 6.65, 538109.04, 1064.06]);
  // After 13 years 16,800 x (1.02^13 - 1) / 0.02 = 246,629.57 is paid; year 14 pays 1,400 x 1.02^13 = 1,811.05 a month: 2 more months.
  assert.deepEqual(c.matchTime, [13, 2, 0]);
  assert.deepEqual([c.rows[12].cumulative, c.rows[13].monthly], [246629.57, 1811.05]);
  // 0%: the value today is the face value, 450,000; the lump sum buys 300,000 / 300 = 1,000 a month.
  const z = mmPension({ lumpSum: 300000, monthlyPension: 1500, years: 25, ratePct: 0, colaPct: 0 }).values;
  assert.deepEqual([z.pensionValue, z.difference, z.verdict, z.equivalentPension], [450000, 150000, 'pension', 1000]);
  // Within 2% of the lump sum: about equal (259,453.54 vs 264,000 is 1.72% under).
  assert.equal(mmPension({ lumpSum: 264000, monthlyPension: 1500, years: 25, ratePct: 5, colaPct: 0 }).values.verdict, 'equal');
  assert.equal(mmPension({ lumpSum: 265000, monthlyPension: 1500, years: 25, ratePct: 5, colaPct: 0 }).values.verdict, 'lump');
  // Exactly one year that adds up to the lump sum: break-even at 0%, payback in 12 months.
  const e = mmPension({ lumpSum: 18000, monthlyPension: 1500, years: 1, ratePct: 0, colaPct: 0 }).values;
  assert.deepEqual([e.difference, e.verdict, e.breakEvenRatePct, e.matchTime], [0, 'equal', 0, [1, 0, 0]]);
});

test('pension: no break-even and no payback are hidden', () => {
  // 2,000 x 240 = 480,000 never reaches 500,000: no rate from 0% makes the pension worth it.
  const s = mmPension({ lumpSum: 500000, monthlyPension: 2000, years: 20, ratePct: 3, colaPct: 0 }).values;
  assert.deepEqual([s.breakEvenRatePct, s.breakEvenNote, s.matchTime, s.matchNote, s.totalPaid, s.verdict], [null, 'lumpAlways', null, 'never', 480000, 'lump']);
  // 3,000 a month against 100,000: worth more even at 30%, so no break-even inside the range.
  const h = mmPension({ lumpSum: 100000, monthlyPension: 3000, years: 30, ratePct: 5, colaPct: 0 }).values;
  assert.deepEqual([h.breakEvenRatePct, h.breakEvenNote, h.matchTime, h.matchNote, h.verdict], [null, 'pensionAlways', [2, 10, 0], null, 'pension']);
  // When both exist, the notes are hidden.
  const b = mmPension({ lumpSum: 300000, monthlyPension: 1500, years: 25, ratePct: 5, colaPct: 0 }).values;
  assert.deepEqual([b.breakEvenNote, b.matchNote], [null, null]);
});

test('pension: bad input codes', () => {
  const ok = { lumpSum: 300000, monthlyPension: 1500, years: 25, ratePct: 5, colaPct: 0 };
  code(() => mmPension({ ...ok, lumpSum: 0 }), 'below_min', 'lumpSum');
  code(() => mmPension({ ...ok, monthlyPension: undefined }), 'required', 'monthlyPension');
  code(() => mmPension({ ...ok, years: 2.5 }), 'not_an_integer', 'years');
  code(() => mmPension({ ...ok, years: 61 }), 'above_max', 'years');
  code(() => mmPension({ ...ok, ratePct: 31 }), 'above_max', 'ratePct');
  code(() => mmPension({ ...ok, colaPct: -1 }), 'below_min', 'colaPct');
  code(() => mmPension({ ...ok, deferYears: 41 }), 'above_max', 'deferYears');
  code(() => mmPension({ ...ok, deferYears: 1.5 }), 'not_an_integer', 'deferYears');
});

test('pension: a pension deferred by 5 years', () => {
  // The same stream starting 5 years later is worth 259,453.54 / 1.05^5 = 259,453.54 / 1.2762816 = 203,288.64 today.
  const r = mmPension({ lumpSum: 300000, monthlyPension: 1500, years: 25, ratePct: 5, colaPct: 0, deferYears: 5 });
  const v = r.values;
  assert.deepEqual([v.pensionValue, v.difference, v.verdict, v.totalPaid], [203288.64, -96711.36, 'lump', 450000]);
  // Payback: 5 waiting years plus 200 months = 21 years 8 months from today; 1,734.41 x 1.2762816 = 2,213.60 a month.
  assert.deepEqual([v.matchTime, v.equivalentPension], [[21, 8, 0], 2213.6]);
  // Break-even with the same start date: lower than the 3.54% of a pension starting now.
  assert.equal(v.breakEvenRatePct, 2.43);
  assert.equal(mmPension({ lumpSum: 300000, monthlyPension: 1500, years: 25, ratePct: 2.43, colaPct: 0, deferYears: 5 }).values.verdict, 'equal');
  // The table numbers years from today: payments in years 6 to 30.
  assert.deepEqual([v.rows.length, v.rows[0].year, v.rows[24].year, v.rows[0].cumulative, v.rows[24].cumulativeValue], [25, 6, 30, 18000, 203288.64]);
  assert.equal(r.assumptions.length, 3);
  // With a 2% raise at 4%: 328,928.76 / 1.04^5 = 270,355.46; payback 5 years + 13 years 2 months.
  const c = mmPension({ lumpSum: 250000, monthlyPension: 1400, years: 25, ratePct: 4, colaPct: 2, deferYears: 5 }).values;
  assert.deepEqual([c.pensionValue, c.difference, c.verdict, c.matchTime, c.breakEvenRatePct], [270355.46, 20355.46, 'pension', [18, 2, 0], 4.5]);
});
