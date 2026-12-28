// Family j2money (round J, group j2): values checked by hand against the
// cited references (level payment P r / (1 - (1 + r)^-n) from OpenStax;
// discount points and ARM caps as the CFPB describes them; market value
// ratios from OpenStax and Investor.gov; Little's law; Lean Lexicon cycle and
// takt time; carrier dimensional weight; NYC Zoning Resolution 12-10 FAR).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, qdPayment, qdBalance } from '../lib/tools-engine/families/j2money/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j2money/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const RAW = ENGINES.EVERYDAY;
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const runEx = (slug, id) => {
  const t = engineToolBySlug(slug);
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...resolveDefaults(t, {}), ...ex });
  assert.ok(r.ok, `${slug} ${id}`);
  return r.values;
};
const near = (q, b, abs = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Number.isFinite(a) && Math.abs(a - b) <= abs, `${a} vs ${b}`);
};
const CUR = () => ({ name: 'currency', type: 'select', default: 'USD', options: [{ value: 'USD', label: 'USD' }] });
const MONEY = ['mortgage-points-calculator', 'arm-mortgage-calculator', 'price-to-sales-ratio-calculator', 'revenue-calculator', 'future-salary-calculator', 'commercial-lease-calculator', 'lease-mileage-calculator'];

test('j2money: 13 HOLD tools, batch 32, ids QD001 to QD013, art for each, gate passes', () => {
  const tools = TOOLS(CUR);
  assert.equal(tools.length, 13);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 13 }, (_, i) => `QD${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 32);
    assert.equal(t.family, 'j2money');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
    assert.equal(Boolean(t.simulation), MONEY.includes(t.slug), `${t.slug} simulation flag`);
  }
  // Generic money tools keep every currency.
  for (const slug of [...MONEY, '3d-printing-cost-calculator']) {
    const f = engineToolBySlug(slug).inputs.find((x) => x.name === 'currency');
    assert.ok(f && !f.fixed && f.options.length > 100, slug);
  }
});

test('level payment and balance', () => {
  near(qdPayment(300000, 7, 360), 1995.9075, 1e-3);
  near(qdPayment(1200, 0, 12), 100, 1e-12);
  near(qdBalance(1200, 0, 12, 6), 600, 1e-12);
  near(qdBalance(300000, 7, 360, 360), 0, 1e-6);
});

test('mortgage points: break even = cost / monthly saving', () => {
  const v = runEx('mortgage-points-calculator', 'two');
  near(v.cost, 6000, 1e-9); near(v.paymentWith, 1896.2041, 1e-3); near(v.saving, 99.7034, 1e-3);
  assert.equal(v.headline, 61); // 6,000 / 99.70 = 60.2
  near(v.net, 9073.18, 0.01);
  assert.equal(runEx('mortgage-points-calculator', 'one').headline, 74); // 2,000 / 27.37 = 73.1
  assert.deepEqual(code(RAW.qdMortgagePoints, { loan: 1000, rate: 5, pointRate: 5, points: 1, years: 30, keepYears: 5 }), ['above_max', 'pointRate']);
});

test('ARM: reset to index + margin within the caps; worst case climbs by the caps', () => {
  const v = runEx('arm-mortgage-calculator', 'fiveOne');
  near(v.headline, qdPayment(400000, 6, 360), 1e-9);
  near(v.firstRate, 6.75, 1e-12);
  near(v.firstReset, qdPayment(qdBalance(400000, 6, 360, 60), 6.75, 300), 1e-6); // 2,571.69
  near(v.worstRate, 11, 1e-12);
  assert.deepEqual(v.rows.slice(4, 8).map((r) => r.worstRate), [6, 8, 10, 11]);
  const s = runEx('arm-mortgage-calculator', 'sevenOne');
  near(s.firstRate, 7.25, 1e-12); near(s.worstRate, 10.5, 1e-12);
  // A falling index is limited by the periodic cap too: 6% down to at most 5% with a 1 point cap.
  near(E.qdArm({ loan: 100000, years: 30, initialRate: 6, fixedYears: 5, adjustYears: 1, index: 0, margin: 2, capFirst: 1, capPeriodic: 1, capLife: 5 }).firstRate, 5, 1e-12);
  assert.deepEqual(code(RAW.qdArm, { loan: 1, years: 5, initialRate: 5, fixedYears: 5, adjustYears: 1, index: 3, margin: 2, capFirst: 2, capPeriodic: 2, capLife: 5 }), ['above_max', 'fixedYears']);
});

test('price to sales: cap / revenue; EV / revenue', () => {
  const v = runEx('price-to-sales-ratio-calculator', 'price');
  near(v.headline, 2.5, 1e-12); near(v.evSales, 2.65, 1e-12); near(v.salesPerShare, 20, 1e-12);
  const c = runEx('price-to-sales-ratio-calculator', 'cap');
  near(c.headline, 5, 1e-12); near(c.evSales, 29 / 6, 1e-12); assert.equal(c.salesPerShare, null);
});

test('revenue: price x units less discounts and returns; profit / margin', () => {
  const v = runEx('revenue-calculator', 'units');
  near(v.headline, 26460, 1e-9); near(v.yearly, 317520, 1e-9); near(v.perUnit, 22.05, 1e-9);
  near(runEx('revenue-calculator', 'margin').headline, 300000, 1e-9);
  assert.deepEqual(code(RAW.qdRevenue, { mode: 'margin', period: 'year', profit: 100, marginPct: 0 }), ['division_by_zero', 'marginPct']);
});

test('future salary: S (1 + g)^n and its value in today’s money', () => {
  const v = runEx('future-salary-calculator', 'ten');
  near(v.headline, 50000 * 1.03 ** 10, 1e-6); near(v.real, (50000 * 1.03 ** 10) / 1.025 ** 10, 1e-6);
  near(v.total, (50000 * (1.03 ** 10 - 1)) / 0.03, 1e-6);
  near(E.qdFutureSalary({ salary: 1000, raisePct: 0, years: 3, inflationPct: 0 }).total, 3000, 1e-9);
  // The answer quotes the real change the result shows, 4.99%, not a rounded 5%.
  assert.equal(v.realChangePct.toFixed(2), '4.99');
  assert.ok(engineToolBySlug('future-salary-calculator').answer.includes('a real rise of only 4.99%'));
});

test('commercial lease: rate x area / 12, escalations and free months', () => {
  const v = runEx('commercial-lease-calculator', 'nnn');
  near(v.headline, 6333.3333, 1e-3);
  near(v.baseTotal, 60000 * (1 + 1.03 + 1.03 ** 2 + 1.03 ** 3 + 1.03 ** 4), 1e-6);
  near(v.abated, 15000, 1e-9); near(v.total, 383548.1486, 1e-3); near(v.effective, 383548.1486 / 10000, 1e-6);
  assert.deepEqual(code(RAW.qdCommercialLease, { area: 100, rent: 10, nnn: 0, years: 1, escalationPct: 0, freeMonths: 13 }), ['above_max', 'freeMonths']);
});

test('lease mileage: pace projected to the end of the lease', () => {
  const v = runEx('lease-mileage-calculator', 'over');
  near(v.projected, (16000 / 14) * 36, 1e-9); near(v.headline, ((16000 / 14) * 36 - 36000) * 0.25, 1e-9);
  near(v.perMonthLeft, 20000 / 22, 1e-9);
  const u = runEx('lease-mileage-calculator', 'under');
  near(u.headline, 0, 1e-12); near(u.pace, -4000, 1e-9);
  assert.equal(E.qdLeaseMileage({ allowance: 10000, term: 36, elapsed: 36, driven: 30000, fee: 0.2 }).perMonthLeft, null);
});

test('lead time: sum of stages, reorder point and Little’s law', () => {
  const v = runEx('lead-time-calculator', 'stages');
  near(v.headline, 18, 1e-12); assert.equal(v.reorderPoint, 820);
  near(runEx('lead-time-calculator', 'little').headline, 10, 1e-12);
});

test('cycle time and takt time', () => {
  const c = runEx('cycle-time-calculator', 'shift');
  near(c.headline, 30, 1e-12); near(c.perHour, 120, 1e-9); near(c.performance, 2500 / 30, 1e-9);
  near(runEx('cycle-time-calculator', 'cell').headline, (495 * 60) / 1500, 1e-12);
  assert.deepEqual(code(RAW.qdCycleTime, { shift: 60, breaks: 30, downtime: 30, units: 1, ideal: 0 }), ['above_max', 'downtime']);
  const t = runEx('takt-time-calculator', 'twoShifts');
  near(t.headline, 60, 1e-12); assert.equal(t.operators, 5);
  const o = runEx('takt-time-calculator', 'oneShift');
  near(o.headline, 87, 1e-12); assert.equal(o.operators, 3);
});

test('dimensional weight: L x W x H / divisor, billed on the greater', () => {
  const v = runEx('dimensional-weight-calculator', 'inches');
  near(v.dim, 3840 / 139, 1e-9); near(v.headline, 28, 1e-12); assert.equal(v.charged, 'dim');
  const c = runEx('dimensional-weight-calculator', 'cm');
  near(c.dim, 12, 1e-12); near(c.headline, 24, 1e-12);
  assert.equal(E.qdDimWeight({ unit: 'in', length: 10, width: 10, height: 10, actual: 20, divisor: 139, pieces: 1 }).charged, 'actual');
});

test('3D printing: (filament + energy) / success rate', () => {
  near(runEx('3d-printing-cost-calculator', 'weight').headline, (1.25 + 0.144) / 0.95, 1e-9);
  const l = runEx('3d-printing-cost-calculator', 'length');
  near(l.grams, Math.PI * 0.0875 ** 2 * 2000 * 1.24, 1e-9); // 59.65 g
});

test('floor area ratio: floor area / lot area', () => {
  const v = runEx('floor-area-ratio-calculator', 'ratio');
  near(v.headline, 2.5, 1e-12); near(v.coverage, 50, 1e-12);
  near(runEx('floor-area-ratio-calculator', 'max').headline, 2720, 1e-9);
});

test('every example and default of j2money gives finite numbers', () => {
  for (const t of TOOLS(CUR)) {
    const page = engineToolBySlug(t.slug);
    for (const ex of [{ input: {} }, ...page.examples]) {
      const r = runTool(page, { ...resolveDefaults(page, {}), ...ex.input });
      assert.ok(r.ok, t.slug);
      for (const v of Object.values(r.values)) {
        const n = typeof v === 'object' && v !== null && 'n' in v ? v.n : v;
        if (typeof n === 'number') assert.ok(Number.isFinite(n), `${t.slug} ${n}`);
      }
    }
  }
});
