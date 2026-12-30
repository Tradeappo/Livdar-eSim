// Family k1money: engine values checked by hand against the definitions each
// tool cites (CFTC, OpenStax finance and accounting, VWFS and ADAC on the
// Leasingfaktor, Fidelity and StockCharts pivot points, Fisher, FINRA 4210
// and Regulation T). Every worked answer on the pages is reproduced here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kmFutures, kmBeta, KM_MONEY_MAX } from '../lib/tools-engine/families/k1money/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/k1money/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { schemaField } from '../lib/tools-engine/core.js';

const cur = () => schemaField('currency', 'select', { label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }] });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const run = (slug, input = {}) => {
  const t = tool(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-19' }), ...input });
};
const ex = (slug, id) => run(slug, tool(slug).examples.find((e) => e.id === id).input);
const fails = (slug, input) => { const r = run(slug, input); assert.equal(r.ok, false, slug); return [r.errorCode, r.field]; };

test('k1money: 12 tools, ids QN001 to QN012, batch 35 on HOLD, art for each, money tools carry a currency', () => {
  const tools = TOOLS(cur);
  assert.equal(tools.length, 12);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 12 }, (_, i) => `QN${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 35); assert.equal(t.family, 'k1money');
    assert.ok(ART[t.slug]?.length === 2, t.slug);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, `${t.slug} method`);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, `${t.slug} limits`);
    assert.ok(t.examples.length >= 2 && t.examples.length <= 3, `${t.slug} examples`);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
    const money = [t.output.headline, ...t.output.stats].some((o) => /^money/.test(o.format || ''));
    if (money) assert.ok(t.inputs.some((i) => i.name === 'currency'), t.slug);
    if (t.inputs.some((i) => i.name === 'currency')) assert.equal(t.simulation, true, `${t.slug} simulation flag`);
    for (const e of t.examples) {
      const r = run(t.slug, e.input);
      assert.equal(r.ok, true, `${t.slug} ${e.id}`);
      for (const [k, v] of Object.entries(r.values)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${t.slug} ${e.id} ${k}`);
    }
  }
  assert.equal(KM_MONEY_MAX, 1e12);
});

test('futures: ticks x tick value x contracts, less fees (CFTC)', () => {
  // E-mini style: 2 x 50 x (5,025 - 5,000) = 2,500; fees 2 x 5 = 10; margin 2 x 12,000 = 24,000.
  const r = ex('futures-contract-calculator', 'index').values;
  assert.equal(r.gross, 2500); assert.equal(r.net, 2490); assert.equal(r.ticks, 100); assert.equal(r.tickValue, 12.5);
  assert.equal(r.notional, 500000); assert.equal(r.returnOnMarginPct, 10.375); assert.equal(r.leverage, 20.83);
  assert.equal(r.breakEven, 5000.1); // 5,000 + 10 / (2 x 50)
  // Short crude: 1,000 x (75.40 - 73.90) = 1,500, less 4; 1,496 / 6,000 = 24.93%.
  const s = ex('futures-contract-calculator', 'short').values;
  assert.equal(s.net, 1496); assert.equal(s.ticks, 150); assert.equal(s.returnOnMarginPct, 24.9333); assert.equal(s.breakEven, 75.396);
  // Loss: 3 x 100 x -20 = -6,000, fees 18.
  const l = ex('futures-contract-calculator', 'loss').values;
  assert.equal(l.net, -6018); assert.equal(l.returnOnMarginPct, -20.06);
  assert.equal(kmFutures({ side: 'long', contracts: 1, multiplier: 1, entry: 10, exit: 10, tick: 0.01, margin: 0, fees: 0 }).values.returnOnMarginPct, null);
});

test('Leasingfaktor: monthly rate / list price x 100 (VWFS, ADAC)', () => {
  // 320 / 40,000 x 100 = 0.80; with 1,000 one off costs over 36 months: 347.78 / 400 = 0.869.
  const r = ex('leasingfaktor-calculator', 'basic').values;
  assert.equal(r.factor, 0.8); assert.equal(r.totalFactor, 0.869); assert.equal(r.effectiveMonthly, 347.78);
  assert.equal(r.totalCost, 12520); assert.equal(r.totalCostPct, 31.3);
  // 399 / 55,000 = 0.725; + 3,000 / 48 = 461.50 -> 0.839; + 1,200 / 48 = 486.50 -> 0.885.
  const d = ex('leasingfaktor-calculator', 'down').values;
  assert.equal(d.factor, 0.725); assert.equal(d.factorWithDown, 0.839); assert.equal(d.totalFactor, 0.885); assert.equal(d.totalCost, 23352);
});

test('biweekly mortgage: half the monthly payment every two weeks (OpenStax annuities)', () => {
  // 300,000 at 6.5% over 30 years: 1,896.20 a month; 948.10 every two weeks pays off in 628 payments.
  const r = ex('biweekly-mortgage-calculator', 'basic').values;
  assert.equal(r.monthly, 1896.2); assert.equal(r.biweekly, 948.1); assert.equal(r.payments, 628);
  assert.equal(r.interestSaved, 88121.79); // 382,633.47 - 294,511.68, the totals shown assert.equal(r.payoffYears, 24.2); assert.equal(r.yearsSaved, 5.8);
  assert.equal(r.extraPerYear, 1896.2); // 26 x 948.10 - 12 x 1,896.20 = one extra monthly payment
  const s = ex('biweekly-mortgage-calculator', 'short').values;
  assert.equal(s.monthly, 2009.69); assert.equal(s.interestSaved, 14090.6); // 111,744.97 - 97,654.37
});

test('checkbook: register balance and bank reconciliation', () => {
  // 1,250 + 950.25 - 485.49 - 12 + 0.35 = 1,703.11; bank 1,853.35 + 150.25 - 300.49 = 1,703.11.
  const r = ex('checkbook-calculator', 'balanced').values;
  assert.equal(r.balance, 1703.11); assert.equal(r.adjustedBank, 1703.11); assert.equal(r.difference, 0);
  assert.equal(r.depositCount, 2); assert.equal(r.withdrawalCount, 3);
  // 500 + 1,200 - 293.85 = 1,406.15 against 1,440 - 45.10 = 1,394.90: 11.25 apart.
  assert.equal(ex('checkbook-calculator', 'off').values.difference, 11.25);
  assert.deepEqual(fails('checkbook-calculator', { deposits: 'abc' }), ['not_a_number', 'deposits']);
});

test('pivot points: classic, Fibonacci and Woodie (Fidelity, StockCharts)', () => {
  // P = (105.2 + 101.8 + 104.1) / 3 = 103.7; R1 = 2P - L = 105.6; S1 = 2P - H = 102.2; R3 = H + 2(P - L) = 109.
  const c = ex('pivot-point-calculator', 'classic').values;
  assert.deepEqual([c.pivot, c.r1, c.r2, c.r3, c.s1, c.s2, c.s3], [103.7, 105.6, 107.1, 109, 102.2, 100.3, 98.8]);
  // Fibonacci: P +- 0.382, 0.618 and 1.000 of the range 0.0100.
  const f = ex('pivot-point-calculator', 'fib').values;
  assert.deepEqual([f.r1, f.r2, f.r3, f.s1], [1.094153, 1.096513, 1.100333, 1.086513]);
  // Woodie: P = (H + L + 2C) / 4 = 5,035.
  const w = ex('pivot-point-calculator', 'woodie').values;
  assert.deepEqual([w.pivot, w.r1, w.s1, w.r3, w.s3], [5035, 5080, 5010, 5150, 4940]);
  assert.equal(fails('pivot-point-calculator', { high: 100, low: 101, close: 100 })[1], 'low');
});

test('real interest rate: Fisher equation, exact and approximate', () => {
  // 1.05 / 1.03 - 1 = 1.9417%; approximation 5 - 3 = 2.
  const r = ex('real-interest-rate-calculator', 'basic').values;
  assert.equal(r.realExact, 1.9417); assert.equal(r.realApprox, 2);
  // After a 25% tax: 4.5 x 0.75 = 3.375; 1.03375 / 1.062 - 1 = -2.6601%.
  const n = ex('real-interest-rate-calculator', 'negative').values;
  assert.equal(n.realExact, -1.6008); assert.equal(n.afterTaxNominal, 3.375); assert.equal(n.afterTaxReal, -2.6601);
});

test('residual income: income minus the required return on capital (OpenStax 12.3)', () => {
  assert.equal(ex('residual-income-calculator', 'division').values.residualIncome, 60000); // 180,000 - 12% x 1,000,000
  const e = ex('residual-income-calculator', 'equity').values;
  assert.equal(e.residualIncome, 400000); assert.equal(e.returnPct, 12); assert.equal(e.spreadPct, 2);
  assert.equal(ex('residual-income-calculator', 'negative').values.residualIncome, -22000); // 50,000 - 9% x 800,000
});

test('free cash flow: FCFF and FCFE from EBIT (OpenStax 5.6)', () => {
  // NOPAT 500,000 x 0.75 = 375,000; FCFF = 375,000 + 80,000 - 120,000 - 30,000 = 305,000;
  // FCFE = 305,000 - 40,000 x 0.75 + 20,000 = 295,000; OCF = 345,000 + 80,000 - 30,000 = 395,000.
  const r = ex('free-cash-flow-calculator', 'basic').values;
  assert.equal(r.fcff, 305000); assert.equal(r.fcfe, 295000); assert.equal(r.ocf, 395000); assert.equal(r.fcf, 275000); assert.equal(r.nopat, 375000);
  const g = ex('free-cash-flow-calculator', 'growth').values;
  assert.equal(g.fcff, -402000); assert.equal(g.fcfe, 40000);
});

test('margin call: price = loan / (shares x (1 - maintenance)) (FINRA 4210, Reg T)', () => {
  // 400 x 50 at 50% initial: loan 10,000; call below 10,000 / (400 x 0.75) = 33.33.
  const o = ex('margin-call-calculator', 'ok').values;
  assert.equal(o.callPrice, 33.3333); assert.equal(o.equityPct, 37.5); assert.equal(o.deposit, 0);
  // At 30: equity 2,000 of 12,000 = 16.67%; deposit 3,000 - 2,000 = 1,000 or sell 4,000.
  const c = ex('margin-call-calculator', 'call').values;
  assert.equal(c.equityPct, 16.6667); assert.equal(c.deposit, 1000); assert.equal(c.sell, 4000); assert.equal(c.roomPct, null);
  assert.equal(ex('margin-call-calculator', 'strict').values.callPrice, 68.5714); // 48,000 / 700
});

test('stock beta: covariance / variance of market returns (OpenStax 15.3)', () => {
  const r = ex('stock-beta-calculator', 'basic').values;
  assert.equal(r.beta, 1.3701); assert.equal(r.correlation, 0.9982); assert.equal(r.rSquared, 0.9964); assert.equal(r.alpha, 0.0829);
  assert.equal(ex('stock-beta-calculator', 'defensive').values.beta, 0.27);
  // Stock = 2 x market exactly: beta 2, correlation 1.
  assert.equal(kmBeta({ stock: '2, 4, -2, 6', market: '1, 2, -1, 3' }).values.beta, 2);
  assert.equal(fails('stock-beta-calculator', { stock: '1, 2, 3', market: '1, 2' })[1], 'market');
});

test('market value added: market value minus invested capital (OpenStax 6.5)', () => {
  // 45 x 10,000,000 + 80,000,000 - (220,000,000 + 80,000,000) = 230,000,000.
  const r = ex('market-value-added-calculator', 'basic').values;
  assert.equal(r.mva, 230000000); assert.equal(r.ratio, 1.7667); assert.equal(r.perShare, 23);
  assert.equal(ex('market-value-added-calculator', 'negative').values.mva, -30000000);
});

test('portfolio beta: value weighted average of the holdings (OpenStax 15.3)', () => {
  // 0.40 x 1.2 + 0.35 x 0.8 + 0.25 x 0.1 = 0.785; 21,500 more market exposure for a beta of 1.
  const r = ex('portfolio-beta-calculator', 'basic').values;
  assert.equal(r.beta, 0.785); assert.equal(r.adjust, 21500); assert.equal(r.rows[0].contribution, 0.48);
  const a = ex('portfolio-beta-calculator', 'aggressive').values;
  assert.equal(a.beta, 1.21); assert.equal(a.adjust, -21000);
});
