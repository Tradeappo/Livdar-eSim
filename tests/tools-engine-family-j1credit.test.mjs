// Family j1credit: engine values checked by hand against the standard
// formulas each tool cites (CFPB, Regulation Z, OpenStax, NIST SP 811).
// Every worked answer on the pages is reproduced here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  qbCreditUtilization, qbPmi, qbBlendedRate, qbBalloon, qbBalanceTransfer, qbFinanceCharge, qbDailyInterest, qbCashBack,
  qbCarAffordability, qb529, qbMillionaire, qbLifetimeEarnings, qbOpportunityCost, qbDscr, qbArv, qbActualCashValue,
  qbPricePerAcre, qbMoneyChange,
} from '../lib/tools-engine/families/j1credit/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j1credit/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { schemaField } from '../lib/tools-engine/core.js';

const CODES = ['USD', 'EUR', 'GBP', 'CHF'];
const cur = () => schemaField('currency', 'select', { label: 'Currency', default: 'USD', options: CODES.map((c) => ({ value: c, label: c })) });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const run = (slug, input = {}) => {
  const t = tool(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-19' }), ...input });
};
const ex = (slug, id) => run(slug, tool(slug).examples.find((e) => e.id === id).input);
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const fails = (slug, input) => { const r = run(slug, input); assert.equal(r.ok, false, slug); return [r.errorCode, r.field]; };
const pmt = (p, r, n) => (p * r) / (1 - (1 + r) ** -n);

test('j1credit: 18 tools, ids QB001 to QB018, batch 31 on HOLD, art for each, finance tools are simulations', () => {
  const tools = TOOLS(cur);
  assert.equal(tools.length, 18);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 18 }, (_, i) => `QB${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 31);
    assert.ok(ART[t.slug]?.length === 2, t.slug);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, `${t.slug} method`);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, `${t.slug} limits`);
    assert.ok(t.examples.length >= 2 && t.examples.length <= 3, `${t.slug} examples`);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
    if (t.category === 'finance') assert.equal(t.simulation, true, t.slug);
    const money = [t.output.headline, ...t.output.stats].some((o) => /^money/.test(o.format || ''));
    if (money) assert.ok(t.inputs.some((i) => i.name === 'currency'), t.slug);
    for (const e of t.examples) {
      const r = run(t.slug, e.input);
      assert.equal(r.ok, true, `${t.slug} ${e.id}`);
      for (const [k, v] of Object.entries(r.values)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${t.slug} ${e.id} ${k}`);
    }
  }
  // US products keep their own currency.
  assert.equal(tool('pmi-calculator').productCurrency, 'USD');
  assert.equal(tool('529-calculator').productCurrency, 'USD');
  assert.equal(tool('pmi-calculator').riskClass, 'regulated');
});

test('credit utilization: balances / limits, overall and per card', () => {
  // 4,000 / 15,000 = 26.67%; card 2 at 2,500 / 4,000 = 62.5%; to 10%: 4,000 - 1,500 = 2,500.
  const r = ex('credit-utilization-calculator', 'three').values;
  assert.equal(r.overallPct, 26.67); assert.equal(r.highestPct, 62.5); assert.equal(r.payDown, 2500); assert.equal(r.available, 11000);
  // 4,500 / 5,000 = 90%; to 30%: 4,500 - 1,500 = 3,000.
  const o = ex('credit-utilization-calculator', 'one').values;
  assert.equal(o.overallPct, 90); assert.equal(o.payDown, 3000);
});

test('PMI: yearly rate x loan / 12, cancel at 80% and 78% of the original value (12 USC 4902)', () => {
  // 360,000 x 0.5% / 12 = 150; payment of 360,000 at 6.5% for 30 years 2,275.44.
  const r = ex('pmi-calculator', 'ten').values;
  assert.equal(r.monthly, 150); near(r.pmt, pmt(360000, 0.065 / 12, 360), 0.005);
  assert.equal(r.total, 2425.44); assert.equal(r.requestMonth, 95); assert.equal(r.autoMonth, 109); assert.equal(r.pmiTotal, 16350);
  // 20% down: no PMI.
  const n = ex('pmi-calculator', 'twenty').values;
  assert.equal(n.monthly, 0); assert.equal(n.pmiTotal, 0);
  // Domain review 2026-12-20: 3% down at 12% over 30 years. The 78% date comes after the
  // midpoint, so PMI ends after payment 181 (first day of the month after the midpoint,
  // 12 USC 4902(c)) and the note says so instead of pointing to the later 80% request date.
  const mid = run('pmi-calculator', { price: 400000, downPct: 3, ratePct: 12, years: 30, pmiPct: 0.5 }).values;
  assert.equal(mid.autoMonth, 181); assert.equal(mid.requestMonth, 198);
  assert.match(mid.note, /midpoint of the loan term/);
  assert.match(tool('pmi-calculator').limits[0], /principal residence, closed on or after 29 July 1999/);
});

test('blended rate: balance weighted average', () => {
  // (200k x 3 + 50k x 7 + 10k x 9) / 260k = 10,400 / 260,000 = 4%.
  const r = ex('blended-rate-calculator', 'mix').values;
  assert.equal(r.blendedPct, 4); assert.equal(r.yearly, 10400); assert.equal(r.monthly, 866.67);
  assert.equal(ex('blended-rate-calculator', 'students').values.blendedPct, 6.0706);
});

test('balloon payment: balance left after the term, and payment for a set balloon', () => {
  // 200,000 at 6% amortized over 30 years: 1,199.10 a month; after 84 payments 179,278.77 is due.
  const r = ex('balloon-payment-calculator', 'mortgage').values;
  near(r.pmt, pmt(200000, 0.005, 360), 0.005);
  assert.equal(r.balloon, 179278.77); assert.equal(r.payments, 84); assert.equal(r.interest, 80003.26);
  // 30,000 at 7% for 5 years with 10,000 left: (30,000 - 10,000 / 1.0058333^60) x r / (1 - 1.0058333^-60) = 454.36.
  assert.equal(ex('balloon-payment-calculator', 'car').values.pmt, 454.36);
});

test('balance transfer: interest at the card APR against the fee and intro APR', () => {
  const r = ex('balance-transfer-calculator', 'basic').values;
  assert.equal(r.fee, 150); assert.equal(r.costNow, 1285.72); assert.equal(r.interestMoved, 90.78); assert.equal(r.saving, 1044.94);
  assert.equal(r.leftAfterIntro, 1400); assert.equal(r.clearIntro, 343.33); // 5,150 / 15
  assert.equal(ex('balance-transfer-calculator', 'large').values.fee, 600);
  // A payment below the first month of interest never clears the debt.
  assert.deepEqual(fails('balance-transfer-calculator', { payment: 50 }), ['payment_too_low', 'payment']);
});

test('finance charge: average daily balance x APR / 365 x days (Regulation Z)', () => {
  // 1,000 for 10 days, 600 for 10, 900 for 10: ADB 833.33; x 24% / 365 x 30 = 16.44.
  const r = ex('finance-charge-calculator', 'basic').values;
  assert.equal(r.adb, 833.33); assert.equal(r.charge, 16.44);
  assert.equal(ex('finance-charge-calculator', 'nopay').values.charge, 63.68); // 2,500 x 29.99% / 365 x 31
  assert.deepEqual(fails('finance-charge-calculator', { paymentDay: 40, days: 30 }), ['above_max', 'paymentDay']);
});

test('daily interest: principal x rate / 365 (or 360) x days', () => {
  const r = ex('daily-interest-calculator', 'mortgage').values; // 250,000 x 6.5% / 365 = 44.52
  assert.equal(r.perDay, 44.52); assert.equal(r.total, 1335.62);
  assert.equal(ex('daily-interest-calculator', 'bank').values.total, 12500); // 1m x 5% / 360 x 90
  near(ex('daily-interest-calculator', 'savings').values.total, 20000 * ((1 + 0.04 / 365) ** 365 - 1), 0.01);
});

test('cash back: rewards by category less the fee, against a flat rate card', () => {
  // (18 + 4 + 12) x 12 = 408; less 95 = 313; flat 2% of 24,000 = 480.
  const r = ex('cash-back-calculator', 'family').values;
  assert.equal(r.reward, 408); assert.equal(r.net, 313); assert.equal(r.flat, 480); assert.equal(r.versusFlat, -167); assert.equal(r.effectivePct, 1.3042);
  assert.equal(ex('cash-back-calculator', 'dining').values.net, 336); // (16 + 12) x 12
});

test('car affordability: loan from the payment, then price with tax', () => {
  // 500 a month at 7% for 60 months buys a loan of 25,251; interest 30,000 - 25,251.
  const r = ex('car-affordability-calculator', 'basic').values;
  assert.equal(r.loan, 25251); assert.equal(r.interest, 4749); assert.equal(r.price, 27804.67); assert.equal(r.incomePct, 8.33);
  assert.equal(ex('car-affordability-calculator', 'net').values.price, 27935.51);
});

test('529 savings: balance against the cost of college grown with inflation', () => {
  const r = ex('529-calculator', 'newborn').values;
  assert.equal(r.balance, 84975.15); assert.equal(r.cost, 191191.04); assert.equal(r.coveredPct, 44.45); assert.equal(r.gap, 106215.9); assert.equal(r.needed, 615.23);
  assert.equal(ex('529-calculator', 'late').values.paidIn, 48000);
});

test('millionaire: months to a target, and the saving needed by a set age', () => {
  const r = ex('millionaire-calculator', 'thirty').values;
  assert.equal(r.months, 312); assert.equal(r.ageThen, 56); assert.equal(r.needed, 686.63); assert.equal(r.realValue, 526234.72);
  assert.equal(ex('millionaire-calculator', 'young').values.months, 433);
  assert.deepEqual(fails('millionaire-calculator', { age: 40, targetAge: 40 }), ['below_min', 'targetAge']);
});

test('lifetime earnings: salary growing by the raise each year to retirement', () => {
  // 60,000 x (1.03^37 - 1) / 0.03 = 3,970,453.36; last year 60,000 x 1.03^36.
  const r = ex('lifetime-earnings-calculator', 'basic').values;
  near(r.total, (60000 * (1.03 ** 37 - 1)) / 0.03, 0.01);
  assert.equal(r.finalSalary, 173896.7); assert.equal(r.years, 37);
  assert.equal(ex('lifetime-earnings-calculator', 'grad').values.years, 43);
  assert.deepEqual(fails('lifetime-earnings-calculator', { age: 50, retireAge: 45 }), ['below_min', 'retireAge']);
});

test('opportunity cost: what the money would have grown to instead', () => {
  near(ex('opportunity-cost-calculator', 'car').values.cost, 30000 * 1.07 ** 10, 0.01); // 59,014.54
  assert.equal(ex('opportunity-cost-calculator', 'habit').values.cost, 34616.96);
  assert.equal(ex('opportunity-cost-calculator', 'cash').values.cost, 52534.49);
});

test('DSCR: net operating income / debt service, and the largest loan at a minimum', () => {
  // 1.2m at 6.5% over 25 years: 8,102.49 a month, 97,229.83 a year; 120,000 / 97,229.83 = 1.23.
  const r = ex('dscr-calculator', 'rental').values;
  assert.equal(r.debtService, 97229.83); assert.equal(r.dscr, 1.23); assert.equal(r.maxDebtService, 96000); assert.equal(r.maxLoan, 1184821.56);
  assert.equal(ex('dscr-calculator', 'service').values.dscr, 1.42); // 85,000 / 60,000
});

test('ARV: comparable price per area x area, and the 70% rule', () => {
  // Comparables at 190, 220 and 190 a sq ft average 200; 200 x 1,550 = 310,000; 70% of it less 40,000 of repairs = 177,000.
  const r = ex('arv-calculator', 'flip').values;
  assert.equal(r.arv, 310000); assert.equal(r.perArea, 200); assert.equal(r.maxOffer, 177000);
  assert.equal(ex('arv-calculator', 'metric').values.allIn, 205000);
});

test('actual cash value: replacement cost less depreciation', () => {
  const r = ex('actual-cash-value-calculator', 'tv').values; // 1,000 x (1 - 3 / 10) = 700; less 250 deductible
  assert.equal(r.acv, 700); assert.equal(r.payout, 450); assert.equal(r.payoutRc, 750);
  assert.equal(ex('actual-cash-value-calculator', 'roof').values.acv, 7200); // 18,000 x 8 / 20
  assert.equal(ex('actual-cash-value-calculator', 'rate').values.acv, 150); // floor 10% of 1,500
});

test('price per acre: 1 acre = 4,046.8564224 m2 (NIST SP 811)', () => {
  const r = ex('price-per-acre-calculator', 'acres').values; // 250,000 / 12.5
  assert.equal(r.perAcre, 20000); assert.equal(r.perHa, 49421.08); assert.equal(r.hectares, 5.0586);
  near(ex('price-per-acre-calculator', 'lot').values.acres, 0.5, 1e-9); // 21,780 sq ft
});

test('money change: fewest notes and coins of each currency', () => {
  // 50 - 37.63 = 12.37: 10, 1, 1, 0.25, 0.10, 0.01, 0.01.
  const r = ex('money-change-calculator', 'usd').values;
  assert.equal(r.change, 12.37); assert.equal(r.pieces, 7); assert.equal(r.remainder, 0);
  const e = ex('money-change-calculator', 'eur').values; // 36.55 = 20 + 10 + 5 + 1 + 0.50 + 0.05
  assert.equal(e.change, 36.55); assert.equal(e.pieces, 6);
  // CHF has no 0.01 coin: 6.58 is given as 6.55 and 0.03 is left over.
  const c = run('money-change-calculator', { price: 13.42, paid: 20, currency: 'CHF' }).values;
  assert.equal(c.change, 6.58); assert.equal(c.remainder, 0.03);
});

test('j1credit: bad inputs give coded errors, never NaN', () => {
  for (const fn of [qbCreditUtilization, qbPmi, qbBlendedRate, qbBalloon, qbBalanceTransfer, qbFinanceCharge, qbDailyInterest, qbCashBack, qbCarAffordability, qb529, qbMillionaire, qbLifetimeEarnings, qbOpportunityCost, qbDscr, qbArv, qbActualCashValue, qbPricePerAcre, qbMoneyChange]) {
    assert.throws(() => fn({}), (e) => typeof e.code === 'string', fn.name);
  }
  assert.equal(run('pmi-calculator', { price: 'abc' }).ok, false);
  assert.equal(run('credit-utilization-calculator', { cards: [] }).ok, false);
});
