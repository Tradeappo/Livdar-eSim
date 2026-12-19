// Family j1invest: engine values checked by hand against the textbook and
// standard definitions each tool cites (OpenStax, IAS 33, IFRS 3, Black and
// Scholes 1973, Sharpe). Every worked answer on the pages is reproduced here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  qaPriceEarnings, qaPriceToBook, qaPriceToCashFlow, qaEps, qaEnterpriseValue, qaNetDebt, qaPayoutRatio, qaRoic,
  qaDebtToCapital, qaRetainedEarnings, qaGoodwill, qaDcf, qaPerpetuity, qaBlackScholes, qaVar, qaCapm, qaSharpe,
  qaStockSplit, qaExpenseRatio, qaTaxEquivalentYield,
} from '../lib/tools-engine/families/j1invest/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j1invest/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { schemaField } from '../lib/tools-engine/core.js';

const cur = () => schemaField('currency', 'select', { label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }] });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const run = (slug, input = {}) => {
  const t = tool(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-19' }), ...input });
};
const ex = (slug, id) => run(slug, tool(slug).examples.find((e) => e.id === id).input);
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const fails = (slug, input) => { const r = run(slug, input); assert.equal(r.ok, false, slug); return [r.errorCode, r.field]; };

test('j1invest: 20 tools, ids QA001 to QA020, batch 31 on HOLD, art for each, all are money simulations', () => {
  const tools = TOOLS(cur);
  assert.equal(tools.length, 20);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 20 }, (_, i) => `QA${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 31); assert.equal(t.simulation, true, t.slug);
    assert.ok(ART[t.slug]?.length === 2, t.slug);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, `${t.slug} method`);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, `${t.slug} limits`);
    assert.ok(t.examples.length >= 2 && t.examples.length <= 3, `${t.slug} examples`);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
    assert.ok(t.sources.length >= 1, t.slug);
    const money = [t.output.headline, ...t.output.stats].some((o) => /^money/.test(o.format || ''));
    if (money) assert.ok(t.inputs.some((i) => i.name === 'currency'), t.slug);
    for (const e of t.examples) {
      const r = run(t.slug, e.input);
      assert.equal(r.ok, true, `${t.slug} ${e.id}`);
      for (const [k, v] of Object.entries(r.values)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${t.slug} ${e.id} ${k}`);
    }
  }
});

test('P/E ratio: price / EPS, earnings yield and PEG (OpenStax Principles of Finance 6.6)', () => {
  // 150 / 6 = 25; 6 / 150 = 4%; 25 / 12 = 2.08; at a P/E of 20: 20 x 6 = 120.
  const r = ex('price-to-earnings-ratio-calculator', 'basic').values;
  assert.equal(r.pe, 25); assert.equal(r.earningsYieldPct, 4); assert.equal(r.peg, 2.08); assert.equal(r.priceAtTarget, 120);
  // 42 / 3.5 = 12; PEG 12 / 4 = 3; 15 x 3.5 = 52.5.
  const v = ex('price-to-earnings-ratio-calculator', 'value').values;
  assert.equal(v.pe, 12); assert.equal(v.peg, 3); assert.equal(v.priceAtTarget, 52.5);
  // A loss: no P/E, a negative earnings yield of -1.2 / 18 = -6.6667%.
  const l = ex('price-to-earnings-ratio-calculator', 'loss').values;
  assert.equal(l.pe, null); assert.equal(l.earningsYieldPct, -6.6667);
});

test('P/B ratio: price / book value per share, tangible book (OpenStax 6.6)', () => {
  // Book per share 250m / 10m = 25; 40 / 25 = 1.6; tangible (250 - 50)m / 10m = 20; 40 / 20 = 2.
  const r = ex('price-to-book-ratio-calculator', 'basic').values;
  assert.equal(r.pb, 1.6); assert.equal(r.bvps, 25); assert.equal(r.tbvps, 20); assert.equal(r.ptb, 2); assert.equal(r.marketCap, 400000000);
  // A bank at 18 with book 24 per share: 0.75 times book.
  assert.equal(ex('price-to-book-ratio-calculator', 'bank').values.pb, 0.75);
});

test('price to cash flow: price / operating cash flow per share, and free cash flow', () => {
  // 500m / 100m = 5 per share; 50 / 5 = 10; FCF 500 - 200 = 300m, 3 per share; 50 / 3 = 16.67; yield 3 / 50 = 6%.
  const r = ex('price-to-cash-flow-calculator', 'basic').values;
  assert.equal(r.pcf, 10); assert.equal(r.cfps, 5); assert.equal(r.fcf, 300000000); assert.equal(r.fcfps, 3); assert.equal(r.pfcf, 16.67); assert.equal(r.fcfYieldPct, 6);
  // 12 / (9.6m / 8m) = 12 / 1.2 = 10.
  assert.equal(ex('price-to-cash-flow-calculator', 'small').values.pcf, 10);
});

test('EPS: basic and diluted, antidilution ignored (IAS 33)', () => {
  // (10m - 1m) / 4.5m = 2; diluted 9m / 5m = 1.8; P/E 36 / 2 = 18.
  const r = ex('eps-calculator', 'basic').values;
  assert.equal(r.basic, 2); assert.equal(r.diluted, 1.8); assert.equal(r.dilutionPct, 10); assert.equal(r.pe, 18);
  // Convertible: (5m + 0.2m) / 11m = 0.4727.
  assert.equal(ex('eps-calculator', 'convert').values.diluted, 0.4727);
  // A loss: potential shares are antidilutive, diluted = basic = -0.25.
  const l = ex('eps-calculator', 'loss').values;
  assert.equal(l.basic, -0.25); assert.equal(l.diluted, -0.25); assert.equal(l.pe, null);
});

test('enterprise value: market cap + debt - cash, and its multiples', () => {
  // 20 x 50m = 1,000m + 300m - 100m = 1,200m; / 150m EBITDA = 8; / 800m revenue = 1.5.
  const r = ex('enterprise-value-calculator', 'basic').values;
  assert.equal(r.ev, 1200000000); assert.equal(r.evEbitda, 8); assert.equal(r.evRevenue, 1.5);
  // Net cash: 170m + 10m - 60m = 120m.
  assert.equal(ex('enterprise-value-calculator', 'netcash').values.ev, 120000000);
});

test('net debt: debt - cash, leverage and gearing', () => {
  // 50m + 450m - 120m = 380m; / 190m = 2; / 950m = 40%.
  const r = ex('net-debt-calculator', 'basic').values;
  assert.equal(r.net, 380000000); assert.equal(r.netToEbitda, 2); assert.equal(r.gearingPct, 40);
  // 20m + 5m - 40m - 10m = -25m: net cash.
  assert.equal(ex('net-debt-calculator', 'netcash').values.net, -25000000);
});

test('dividend payout: dividends / earnings, retention and sustainable growth', () => {
  // 40m / 100m = 40%; retention 60%; cover 2.5; growth 15% x 0.6 = 9%.
  const r = ex('dividend-payout-ratio-calculator', 'total').values;
  assert.equal(r.payoutPct, 40); assert.equal(r.retentionPct, 60); assert.equal(r.cover, 2.5); assert.equal(r.growthPct, 9);
  // Per share 1.2 / 3 = 40%; paying out more than earned: 120 / 90 = 133.33%.
  assert.equal(ex('dividend-payout-ratio-calculator', 'share').values.payoutPct, 40);
  assert.equal(ex('dividend-payout-ratio-calculator', 'over').values.payoutPct, 133.33);
});

test('ROIC: NOPAT / invested capital against the WACC', () => {
  // NOPAT 200m x 0.75 = 150m; capital 400 + 800 - 200 = 1,000m; 15%; spread 6%; EP 60m.
  const r = ex('roic-calculator', 'basic').values;
  assert.equal(r.roicPct, 15); assert.equal(r.nopat, 150000000); assert.equal(r.investedCapital, 1000000000); assert.equal(r.spreadPct, 6); assert.equal(r.economicProfit, 60000000);
  // 30m x 0.79 = 23.7m / 500m = 4.74%.
  assert.equal(ex('roic-calculator', 'low').values.roicPct, 4.74);
});

test('debt to capital: debt / (debt + equity)', () => {
  const r = ex('debt-to-capital-ratio-calculator', 'basic').values; // 300k / 1,000k
  assert.equal(r.debtToCapitalPct, 30); assert.equal(r.equityToCapitalPct, 70); assert.equal(r.debtToEquity, 0.43);
  assert.equal(ex('debt-to-capital-ratio-calculator', 'leveraged').values.debtToCapitalPct, 76.47); // 6.5 / 8.5
});

test('retained earnings: beginning + net income - dividends', () => {
  const r = ex('retained-earnings-calculator', 'basic').values; // 500k + 120k - 30k
  assert.equal(r.ending, 590000); assert.equal(r.change, 90000); assert.equal(r.retainedPct, 75);
  assert.equal(ex('retained-earnings-calculator', 'loss').values.ending, 100000); // 200k - 80k - 20k
});

test('goodwill: price + NCI - fair value of net assets (IFRS 3)', () => {
  // 5m - (6m - 2.5m) = 1.5m, 30% of the price.
  const r = ex('goodwill-calculator', 'basic').values;
  assert.equal(r.goodwill, 1500000); assert.equal(r.sharePct, 30);
  // 4m + 0.9m - 4.5m = 0.4m; a bargain: 2.4m - 2m = 0.4m gain.
  assert.equal(ex('goodwill-calculator', 'nci').values.goodwill, 400000);
  const b = ex('goodwill-calculator', 'bargain').values;
  assert.equal(b.goodwill, 0); assert.equal(b.bargain, 400000);
});

test('DCF: present value of 5 years of free cash flow plus a Gordon terminal value', () => {
  // FCF 1m growing 8% for 5 years at 10%, terminal growth 2.5%: TV = 1m x 1.08^5 x 1.025 / 0.075.
  const r = ex('discounted-cash-flow-calculator', 'basic').values;
  near(r.terminal, (1e6 * 1.08 ** 5 * 1.025) / 0.075, 0.01);
  assert.equal(r.pvFcf, 4733794.79); assert.equal(r.pvTerminal, 12468607.49); assert.equal(r.ev, 17202402.28);
  assert.equal(r.perShare, 15.2); assert.equal(r.terminalSharePct, 72.48); assert.equal(r.marginPct, 1.33);
  // The terminal growth must stay below the discount rate.
  assert.deepEqual(fails('discounted-cash-flow-calculator', { terminalPct: 10 }), ['above_max', 'terminalPct']);
});

test('perpetuity: C / r, growing C / (r - g), due (1 + r) C / r', () => {
  assert.equal(ex('perpetuity-calculator', 'level').values.pv, 20000); // 1,000 / 0.05
  assert.equal(ex('perpetuity-calculator', 'growing').values.pv, 33333.33); // 1,000 / 0.03
  assert.equal(ex('perpetuity-calculator', 'due').values.pv, 21000);
  assert.deepEqual(fails('perpetuity-calculator', { kind: 'growing', ratePct: 5, growthPct: 5 }), ['above_max', 'growthPct']);
});

test('Black-Scholes: textbook prices (S = K = 100, 1 year, 5%, 20%; Hull 42/40)', () => {
  // d1 = (0.05 + 0.02) / 0.2 = 0.35, d2 = 0.15; call 10.4506, put 5.5735; parity C - P = S - K e^-rT.
  const r = ex('black-scholes-calculator', 'atm').values;
  assert.equal(r.d1, 0.35); assert.equal(r.d2, 0.15); assert.equal(r.call, 10.4506); assert.equal(r.put, 5.5735);
  near(r.call - r.put, 100 - 100 * Math.exp(-0.05), 1e-4);
  // Hull, Options Futures and Other Derivatives, example 15.6: call 4.76, put 0.81.
  const h = ex('black-scholes-calculator', 'hull').values;
  assert.equal(h.call, 4.7594); assert.equal(h.put, 0.8086);
});

test('value at risk: parametric normal VaR and expected shortfall', () => {
  // 1m, 20% a year, 1 day of 252: sigma = 0.2 / sqrt(252) = 1.2599%; 95% z = 1.6449; VaR 20,723.21.
  const r = ex('value-at-risk-calculator', 'day').values;
  assert.equal(r.var, 20723.21); assert.equal(r.z, 1.6449); assert.equal(r.es, 25987.74);
  // 99% over 10 days: 2.3263 x 0.2 x sqrt(10 / 252) x 1m = 92,683.92.
  const t = ex('value-at-risk-calculator', 'tenday').values;
  assert.equal(t.var, 92683.92); assert.equal(t.es, 106184.68);
});

test('CAPM: rf + beta (market - rf), and alpha', () => {
  const r = ex('capm-calculator', 'basic').values; // 4 + 1.2 x 6 = 11.2; alpha 12 - 11.2 = 0.8
  assert.equal(r.expectedPct, 11.2); assert.equal(r.premiumPct, 6); assert.equal(r.alphaPct, 0.8);
  assert.equal(ex('capm-calculator', 'defensive').values.expectedPct, 6.8); // 3.5 + 0.6 x 5.5
});

test('Sharpe ratio: excess return / standard deviation, annualized by sqrt(12)', () => {
  assert.equal(ex('sharpe-ratio-calculator', 'year').values.sharpe, 0.5); // (12 - 4) / 16
  const m = ex('sharpe-ratio-calculator', 'month').values; // 0.7 / 4 = 0.175; x sqrt(12) = 0.6062
  assert.equal(m.sharpe, 0.175); assert.equal(m.annualSharpe, 0.6062);
});

test('stock split: shares x ratio, price / ratio, cash in lieu of fractions', () => {
  const r = ex('stock-split-calculator', 'forward').values; // 150 x 3 = 450 at 100; 30,000 / 450
  assert.equal(r.newShares, 450); assert.equal(r.newPrice, 100); assert.equal(r.value, 45000); assert.equal(r.costPerShare, 66.6667);
  const v = ex('stock-split-calculator', 'reverse').values; // 155 / 10 = 15.5; half a share at 20 = 10 in cash
  assert.equal(v.newShares, 15.5); assert.equal(v.wholeShares, 15); assert.equal(v.cashInLieu, 10);
});

test('expense ratio: the cost of a fund fee over 20 years', () => {
  // 10,000 at 7% for 20 years: 38,696.84 with no fee; at 1% a year (net 5.93%) 31,650.42.
  const r = ex('expense-ratio-calculator', 'basic').values;
  near(r.noFee, 10000 * 1.07 ** 20, 0.01);
  near(r.balance, 10000 * (1.07 * 0.99) ** 20, 0.01);
  assert.equal(r.cost, 7046.43); assert.equal(r.firstYearFee, 107); assert.equal(r.balance2, 37930.22); assert.equal(r.difference, 6279.8);
  assert.equal(ex('expense-ratio-calculator', 'saver').values.paidIn, 180000);
});

test('taxable equivalent yield: tax free yield / (1 - tax rate)', () => {
  // Federal and state free: 3.5 / (1 - 0.29) = 4.9296; federal only: 3.5 x 0.95 / 0.71 = 4.6831.
  assert.equal(ex('taxable-equivalent-yield-calculator', 'both').values.tey, 4.9296);
  assert.equal(ex('taxable-equivalent-yield-calculator', 'federal').values.tey, 4.6831);
  assert.equal(ex('taxable-equivalent-yield-calculator', 'high').values.tey, 5.6604); // 3 / 0.53
});

test('j1invest: bad inputs give coded errors, never NaN', () => {
  assert.throws(() => qaPriceEarnings({ price: -1, eps: 1, growthPct: 0, targetPe: 10 }), (e) => e.code === 'below_min');
  assert.throws(() => qaPerpetuity({ kind: 'level', timing: 'end', payment: 100, ratePct: 0, growthPct: 0 }));
  assert.equal(run('price-to-earnings-ratio-calculator', { price: 'abc' }).ok, false);
  for (const fn of [qaPriceToBook, qaPriceToCashFlow, qaEps, qaEnterpriseValue, qaNetDebt, qaPayoutRatio, qaRoic, qaDebtToCapital, qaRetainedEarnings, qaGoodwill, qaDcf, qaBlackScholes, qaVar, qaCapm, qaSharpe, qaStockSplit, qaExpenseRatio, qaTaxEquivalentYield]) {
    assert.throws(() => fn({}), (e) => e.code === 'required', fn.name);
  }
});
