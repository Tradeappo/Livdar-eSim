// Family j1biz: engine values checked by hand against the definitions each
// tool cites (Reichheld 2003, BLS incidence rates, OpenStax accounting,
// finance, economics and chemistry, NAIC). Every worked answer on the pages
// is reproduced here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  qcNps, qcTrir, qcFte, qcManHours, qcLaborCost, qcBillableHours, qcBurnRate, qcCac, qcCpa, qcCogs, qcDpo, qcLossRatio,
  qcConsumerSurplus, qcComparativeAdvantage, qcBondOrder, QC_OSHA_HOURS,
} from '../lib/tools-engine/families/j1biz/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j1biz/tools.js';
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

test('j1biz: 15 tools, ids QC001 to QC015, batch 31 on HOLD, art for each, money tools carry a currency', () => {
  const tools = TOOLS(cur);
  assert.equal(tools.length, 15);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 15 }, (_, i) => `QC${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 31);
    assert.ok(ART[t.slug]?.length === 2, t.slug);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, `${t.slug} method`);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, `${t.slug} limits`);
    assert.ok(t.examples.length >= 2 && t.examples.length <= 3, `${t.slug} examples`);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
    const money = [t.output.headline, ...t.output.stats].some((o) => /^money/.test(o.format || ''));
    if (money) assert.ok(t.inputs.some((i) => i.name === 'currency'), t.slug);
    for (const e of t.examples) {
      const r = run(t.slug, e.input);
      assert.equal(r.ok, true, `${t.slug} ${e.id}`);
      for (const [k, v] of Object.entries(r.values)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${t.slug} ${e.id} ${k}`);
    }
  }
  assert.equal(QC_OSHA_HOURS, 200000);
});

test('NPS: % promoters - % detractors (Reichheld 2003)', () => {
  // 120 / 200 = 60%, 30 / 200 = 15%: NPS 45. To 50: (0.5 x 200 - 120 + 30) / 0.5 = 20 more promoters.
  const r = ex('nps-calculator', 'basic').values;
  assert.equal(r.nps, 45); assert.equal(r.passivesPct, 25); assert.equal(r.extraPromoters, 20);
  // 40 and 90 of 200: 20% - 45% = -25; 50 more promoters to reach 0 (90 - 90 = 0).
  const n = ex('nps-calculator', 'negative').values;
  assert.equal(n.nps, -25); assert.equal(n.extraPromoters, 50);
  assert.deepEqual(fails('nps-calculator', { promoters: 0, passives: 0, detractors: 0 }), ['division_by_zero', 'promoters']);
});

test('TRIR: cases x 200,000 / hours (BLS)', () => {
  // 6 x 200,000 / 480,000 = 2.5; DART 3 -> 1.25; 2 days away -> 0.83.
  const r = ex('trir-calculator', 'site').values;
  assert.equal(r.trir, 2.5); assert.equal(r.dartRate, 1.25); assert.equal(r.ltir, 0.83); assert.equal(r.employees, 240);
  assert.equal(ex('trir-calculator', 'small').values.trir, 3.85); // 200,000 / 52,000
  assert.equal(fails('trir-calculator', { hours: 0 })[0], 'below_min');
});

test('FTE: total hours / full time hours', () => {
  // 400 + 120 + 40 = 560 hours / 40 = 14 FTE for 20 people; at 37.5: 14.93.
  const r = ex('fte-calculator', 'mixed').values;
  assert.equal(r.fte, 14); assert.equal(r.headcount, 20); assert.equal(r.hours, 560);
  assert.equal(run('fte-calculator', { fullTime: 37.5 }).values.fte, 14.93);
  assert.equal(ex('fte-calculator', 'uk').values.fte, 10); // (300 + 75) / 37.5
});

test('man hours: workers x hours a day x days, and the reverse', () => {
  const r = ex('man-hours-calculator', 'total').values; // 8 x 8 x 15 = 960; x 35 = 33,600
  assert.equal(r.total, 960); assert.equal(r.cost, 33600);
  assert.equal(ex('man-hours-calculator', 'days').values.days, 20); // 960 / (6 x 8)
  assert.equal(ex('man-hours-calculator', 'workers').values.wholeWorkers, 10); // 960 / (8 x 12)
  // 1,000 hours in 12 days of 8 hours needs 10.42 workers, so 11 people.
  assert.equal(run('man-hours-calculator', { find: 'workers', totalHours: 1000, days: 12 }).values.wholeWorkers, 11);
});

test('labor cost: wages plus employer costs, per hour and against revenue', () => {
  // 5 x 18 x 40 x 52 = 187,200; +20% = 224,640; / 10,400 hours = 21.60; / 750,000 = 29.95%.
  const r = ex('labor-cost-calculator', 'team').values;
  assert.equal(r.wages, 187200); assert.equal(r.burden, 37440); assert.equal(r.total, 224640); assert.equal(r.perHour, 21.6); assert.equal(r.laborPct, 29.95);
  // 8 x 15 x 25 x 52 = 156,000; +12% = 174,720; + 4,000 = 178,720.
  assert.equal(ex('labor-cost-calculator', 'cafe').values.total, 178720);
});

test('billable hours: utilization and revenue', () => {
  // 28 / 40 = 70%; 28 x 95 = 2,660 a week; x 46 = 122,360; at 80%: 32 hours, 139,840.
  const r = ex('billable-hours-calculator', 'consultant').values;
  assert.equal(r.utilizationPct, 70); assert.equal(r.weekly, 2660); assert.equal(r.yearly, 122360); assert.equal(r.targetHours, 32); assert.equal(r.targetYearly, 139840); assert.equal(r.effectiveRate, 66.5);
  assert.equal(ex('billable-hours-calculator', 'lawyer').values.yearlyHours, 1800); // 36 x 50
  assert.deepEqual(fails('billable-hours-calculator', { available: 30, billable: 35 }), ['above_max', 'billable']);
});

test('burn rate: net burn and runway', () => {
  const r = ex('burn-rate-calculator', 'flows').values; // 115,000 - 40,000 = 75,000; 600,000 / 75,000 = 8
  assert.equal(r.net, 75000); assert.equal(r.gross, 115000); assert.equal(r.runway, 8);
  const b = ex('burn-rate-calculator', 'balances').values; // (900,000 - 660,000) / 3 = 80,000; 660,000 / 80,000 = 8.25
  assert.equal(b.net, 80000); assert.equal(b.runway, 8.3);
  // Income above spending: no burn, no runway.
  assert.equal(run('burn-rate-calculator', { revenue: 120000, expenses: 100000 }).values.runway, null);
});

test('CAC: spending / new customers, payback and LTV', () => {
  // 50,000 / 125 = 400; 50 x 80% = 40 a month: 10 months; LTV 40 / 2% = 2,000; 2,000 / 400 = 5.
  const r = ex('cac-calculator', 'saas').values;
  assert.equal(r.cac, 400); assert.equal(r.payback, 10); assert.equal(r.ltv, 2000); assert.equal(r.ltvCac, 5); assert.equal(r.lifetime, 50);
  // 13,500 / 400 = 33.75; 15 x 45% = 6.75; LTV 6.75 / 6% = 112.5.
  const s = ex('cac-calculator', 'shop').values;
  assert.equal(s.cac, 33.75); assert.equal(s.ltv, 112.5);
});

test('CPA: spend / conversions = cost per click / conversion rate', () => {
  const r = ex('cpa-calculator', 'spend').values; // 5,000 / 125 = 40; ROAS 120 / 40 = 3
  assert.equal(r.cpa, 40); assert.equal(r.roas, 3); assert.equal(r.profitPer, 80);
  const c = ex('cpa-calculator', 'cpc').values; // 1.20 / 0.03 = 40; 5,000 / 1.20 = 4,166.67 clicks
  assert.equal(c.cpa, 40); assert.equal(c.clicks, 4166.67); assert.equal(c.conversions, 125);
});

test('COGS: beginning inventory + purchases - ending inventory', () => {
  // 40,000 + 120,000 + 5,000 - 35,000 = 130,000; gross profit 70,000, 35%.
  const r = ex('cogs-calculator', 'shop').values;
  assert.equal(r.cogs, 130000); assert.equal(r.available, 165000); assert.equal(r.gross, 70000); assert.equal(r.marginPct, 35);
  assert.equal(ex('cogs-calculator', 'returns').values.cogs, 55200); // 15,000 + 60,000 + 1,200 - 3,000 - 18,000
  assert.deepEqual(fails('cogs-calculator', { ending: 500000 }), ['above_max', 'ending']);
});

test('DPO: average payables / COGS x days, and the cash conversion cycle', () => {
  // 50,000 / 600,000 x 365 = 30.42; DIO 70,000 / 600,000 x 365 = 42.58; DSO 80,000 / 900,000 x 365 = 32.44.
  const r = ex('days-payable-outstanding-calculator', 'year').values;
  assert.equal(r.dpo, 30.42); assert.equal(r.dio, 42.58); assert.equal(r.dso, 32.44); assert.equal(r.ccc, 44.61); assert.equal(r.turnover, 12);
  assert.equal(ex('days-payable-outstanding-calculator', 'quarter').values.dpo, 22); // 110,000 / 450,000 x 90
});

test('loss ratio: (losses + LAE) / premiums, and the combined ratio (NAIC)', () => {
  const r = ex('loss-ratio-calculator', 'insurer').values; // 7m / 10m = 70%; 25%; 95%
  assert.equal(r.lossPct, 70); assert.equal(r.expensePct, 25); assert.equal(r.combinedPct, 95); assert.equal(r.result, 500000);
  const l = ex('loss-ratio-calculator', 'loss').values; // 10m / 11m and 3m / 11m
  assert.equal(l.combinedPct, 118.18); assert.equal(l.result, -2000000);
});

test('consumer surplus: triangles under demand and above supply', () => {
  const r = ex('consumer-surplus-calculator', 'market').values; // ½ x 600 x 60 and ½ x 600 x 30
  assert.equal(r.cs, 18000); assert.equal(r.ps, 9000); assert.equal(r.total, 27000);
  assert.equal(ex('consumer-surplus-calculator', 'buyer').values.cs, 25); // 80 - 55
  assert.deepEqual(fails('consumer-surplus-calculator', { maxPrice: 30, price: 40 }), ['above_max', 'price']);
});

test('comparative advantage: lower opportunity cost wins', () => {
  const r = ex('comparative-advantage-calculator', 'basic').values; // A: 20 / 10 = 2; B: 6 / 6 = 1
  assert.equal(r.oppA1, 2); assert.equal(r.oppB1, 1);
  assert.equal(r.comp1, 'Producer B'); assert.equal(r.comp2, 'Producer A'); assert.equal(r.abs1, 'Producer A'); assert.equal(r.abs2, 'Producer A');
  const c = ex('comparative-advantage-calculator', 'countries').values; // A: 2, B: 4
  assert.equal(c.comp1, 'Producer A'); assert.equal(c.comp2, 'Producer B');
  assert.match(run('comparative-advantage-calculator', { a1: 5, a2: 10, b1: 2, b2: 4 }).values.comp1, /Neither/);
});

test('bond order: (bonding - antibonding) / 2 (OpenStax Chemistry 2e 8.4)', () => {
  const o2 = ex('bond-order-calculator', 'o2').values; // 10 - 6
  assert.equal(o2.bondOrder, 2); assert.equal(o2.unpaired, 2); assert.match(o2.magnetism, /Paramagnetic/);
  const n2 = ex('bond-order-calculator', 'n2').values; // 10 - 4
  assert.equal(n2.bondOrder, 3); assert.equal(n2.unpaired, 0);
  // B2 (10 electrons): paramagnetic, bond order 1; He2 (4): 0.
  const b2 = run('bond-order-calculator', { mode: 'electrons', electrons: 10 }).values;
  assert.equal(b2.bondOrder, 1); assert.equal(b2.unpaired, 2);
  assert.equal(run('bond-order-calculator', { mode: 'electrons', electrons: 4 }).values.bondOrder, 0);
  assert.equal(ex('bond-order-calculator', 'counts').values.bondOrder, 2.5);
});

test('j1biz: bad inputs give coded errors, never NaN', () => {
  for (const fn of [qcNps, qcTrir, qcFte, qcManHours, qcLaborCost, qcBillableHours, qcBurnRate, qcCac, qcCpa, qcCogs, qcDpo, qcLossRatio, qcConsumerSurplus, qcComparativeAdvantage, qcBondOrder]) {
    assert.throws(() => fn({}), (e) => typeof e.code === 'string', fn.name);
  }
  assert.equal(run('nps-calculator', { promoters: 'abc' }).ok, false);
  assert.equal(run('fte-calculator', { groups: [] }).ok, false);
});
