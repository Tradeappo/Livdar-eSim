// Family k1biz: engine values checked by hand against the definitions each
// tool cites (BLS, OpenStax economics, finance, marketing and accounting,
// Harris 1913, the DOJ HHI page and the 2023 Merger Guidelines, STR, IRS
// Publication 538, BEA, Google AdSense). Every worked answer on the pages is
// reproduced here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kbGini, kbHhi, kbChurn, KB_MONEY_MAX } from '../lib/tools-engine/families/k1biz/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/k1biz/tools.js';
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

test('k1biz: 19 tools, ids QO001 to QO019, batch 35 on HOLD, art for each, money tools carry a currency', () => {
  const tools = TOOLS(cur);
  assert.equal(tools.length, 19);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 19 }, (_, i) => `QO${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 35); assert.equal(t.family, 'k1biz');
    assert.ok(ART[t.slug]?.length === 2, t.slug);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, `${t.slug} method`);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, `${t.slug} limits`);
    assert.ok(t.examples.length >= 2 && t.examples.length <= 3, `${t.slug} examples`);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
    const hasCurrency = t.inputs.some((i) => i.name === 'currency');
    const money = [t.output.headline, ...t.output.stats].some((o) => /^money/.test(o.format || ''));
    if (money) assert.ok(hasCurrency, t.slug);
    assert.equal(Boolean(t.simulation), hasCurrency, `${t.slug} simulation flag`);
    for (const e of t.examples) {
      const r = run(t.slug, e.input);
      assert.equal(r.ok, true, `${t.slug} ${e.id}`);
      for (const [k, v] of Object.entries(r.values)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${t.slug} ${e.id} ${k}`);
    }
  }
  assert.equal(KB_MONEY_MAX, 1e12);
});

test('unemployment rate: unemployed / labour force (BLS, OpenStax 21.1)', () => {
  // 6,500 / 161,500 = 4.02%; 161,500 / 265,000 = 60.94%; 155,000 / 265,000 = 58.49%.
  const r = ex('unemployment-rate-calculator', 'country').values;
  assert.equal(r.rate, 4.0248); assert.equal(r.labourForce, 161500); assert.equal(r.lfprPct, 60.9434); assert.equal(r.epopPct, 58.4906); assert.equal(r.notInLf, 103500);
  const t = ex('unemployment-rate-calculator', 'rate').values;
  assert.equal(t.rate, 10); assert.equal(t.lfprPct, null);
  assert.deepEqual(fails('unemployment-rate-calculator', { employed: 0, unemployed: 0 }), ['division_by_zero', 'employed']);
  assert.deepEqual(fails('unemployment-rate-calculator', { population: 1000 }), ['below_min', 'population']);
});

test('parking ratio: spaces per 1,000 ft² and per 100 m²', () => {
  // 100 / 20,000 x 1,000 = 5; per 100 m²: 100 / 1,858.06 x 100 = 5.382.
  const r = ex('parking-ratio-calculator', 'ratio').values;
  assert.deepEqual(r.result, { n: 5, u: 'per 1,000 ft²' }); assert.equal(r.ratioM.n, 5.382); assert.equal(r.areaPerSpace.n, 200);
  // 35 x 3.5 = 122.5 -> 123 spaces.
  assert.equal(ex('parking-ratio-calculator', 'spaces').values.spaces, 123);
  // 60 / 2,500 m² x 100 = 2.4; 2,500 m² = 26,909.8 ft² -> 2.23 per 1,000 ft².
  const m = ex('parking-ratio-calculator', 'metric').values;
  assert.equal(m.result.n, 2.4); assert.equal(m.ratioFt.n, 2.23); assert.equal(m.areaPerSpace.n, 41.67);
});

test('marginal cost: change in total cost / change in quantity (OpenStax 7.3)', () => {
  // 8,000 / 200 = 40; ATC 50,000 / 1,000 = 50 and 58,000 / 1,200 = 48.33; 45 - 40 = 5.
  const r = ex('marginal-cost-calculator', 'basic').values;
  assert.equal(r.mc, 40); assert.equal(r.atc1, 50); assert.equal(r.atc2, 48.33); assert.equal(r.marginPerUnit, 5);
  const s = ex('marginal-cost-calculator', 'rising').values;
  assert.equal(s.mc, 75); assert.equal(s.marginPerUnit, -15);
  assert.deepEqual(fails('marginal-cost-calculator', { q2: 1000 }), ['division_by_zero', 'q2']);
});

test('net operating working capital (OpenStax 19.1, Damodaran)', () => {
  // (850,000 - 120,000) - (600,000 - 150,000) = 280,000; 280,000 / 3,000,000 = 9.33%.
  const r = ex('net-operating-working-capital-calculator', 'basic').values;
  assert.equal(r.nowc, 280000); assert.equal(r.nwc, 250000); assert.equal(r.currentRatio, 1.42); assert.equal(r.pctOfRevenue, 9.3333);
  const n = ex('net-operating-working-capital-calculator', 'negative').values;
  assert.equal(n.nowc, -150000); assert.equal(n.pctOfRevenue, -7.5);
  assert.deepEqual(fails('net-operating-working-capital-calculator', { cash: 900000 }), ['above_max', 'cash']);
});

test('churn and retention rate (OpenStax marketing 2.4)', () => {
  // 90 / 2,000 = 4.5%; (2,160 - 250) / 2,000 = 95.5%; 1 - 0.955^12 = 42.45%; 1 / 0.045 = 22.2 months.
  const r = ex('churn-rate-calculator', 'month').values;
  assert.equal(r.churnPct, 4.5); assert.equal(r.retentionPct, 95.5); assert.equal(r.end, 2160); assert.equal(r.yearlyPct, 42.4506); assert.equal(r.lifetimeMonths, 22.2);
  // Quarter: 1,080 / 12,000 = 9%; monthly 1 - 0.91^(1/3) = 3.09%.
  const q = ex('churn-rate-calculator', 'quarter').values;
  assert.equal(q.churnPct, 9); assert.equal(q.monthlyPct, 3.0948); assert.equal(q.growthPct, -1.5);
  assert.equal(kbChurn({ start: 10, lost: 0, added: 0, months: 1 }).values.lifetimeMonths, null);
  assert.deepEqual(fails('churn-rate-calculator', { lost: 2001 }), ['above_max', 'lost']);
});

test('EOQ: √(2DS / H) (Harris 1913, OpenStax 19.5)', () => {
  // √(2 x 12,000 x 50 / 2.4) = 707.1; ordering = holding = 848.53; reorder 12,000 / 365 x 7 = 230.1 -> 231.
  const r = ex('eoq-calculator', 'basic').values;
  assert.equal(r.eoq, 707.1); assert.equal(r.orders, 16.97); assert.equal(r.ordering, 848.53); assert.equal(r.holding, 848.53);
  assert.equal(r.total, 1697.06); assert.equal(r.reorderPoint, 231);
  // √(2 x 5,000 x 120 / 8) = 387.3; reorder 20 a day x 10 + 50 = 250.
  const w = ex('eoq-calculator', 'workdays').values;
  assert.equal(w.eoq, 387.3); assert.equal(w.reorderPoint, 250); assert.equal(w.daily, 20);
});

test('GRP: reach x frequency, or the sum of spot ratings (OpenStax marketing 14.3)', () => {
  // 60 x 3.5 = 210; 2,100,000 impressions; CPP 50,000 / 210 = 238.10; CPM 23.81.
  const r = ex('grp-calculator', 'reach').values;
  assert.equal(r.grp, 210); assert.equal(r.impressions, 2100000); assert.equal(r.cpp, 238.1); assert.equal(r.cpm, 23.81);
  // 8 + 6.5 + 12 + 4 + 9.5 = 40; 30,000 / 40 = 750 per point.
  const s = ex('grp-calculator', 'ratings').values;
  assert.equal(s.grp, 40); assert.equal(s.cpp, 750); assert.equal(s.cpm, 30); assert.equal(s.spots, 5);
  assert.deepEqual(fails('grp-calculator', { mode: 'ratings', ratings: '120' }), ['above_max', 'ratings']);
});

test('MPC, MPS and the multiplier (OpenStax economics appendix D)', () => {
  // 3,500 / 5,000 = 0.7; 1 / 0.3 = 3.33; APC 42,000 / 50,000 = 0.84.
  const r = ex('mpc-calculator', 'household').values;
  assert.equal(r.mpc, 0.7); assert.equal(r.mps, 0.3); assert.equal(r.multiplier, 3.3333); assert.equal(r.apc1, 0.84); assert.equal(r.apc2, 0.8273);
  assert.equal(ex('mpc-calculator', 'economy').values.multiplier, 5);
  assert.equal(run('mpc-calculator', { income1: 100, consumption1: 50, income2: 110, consumption2: 65 }).values.multiplier, null); // MPC 1.5
  assert.deepEqual(fails('mpc-calculator', { income2: 50000 }), ['division_by_zero', 'income2']);
});

test('receivables turnover and DSO (OpenStax finance 6.2)', () => {
  // 1,200,000 / 150,000 = 8; 365 / 8 = 45.6 days, 15.6 beyond 30 day terms.
  const r = ex('receivables-turnover-calculator', 'basic').values;
  assert.equal(r.turnover, 8); assert.equal(r.dso, 45.6); assert.equal(r.overTerms, 15.6);
  const f = ex('receivables-turnover-calculator', 'fast').values;
  assert.equal(f.turnover, 12); assert.equal(f.dso, 30); assert.equal(f.overTerms, -15);
  assert.deepEqual(fails('receivables-turnover-calculator', { arStart: 0, arEnd: 0 }), ['division_by_zero', 'arEnd']);
});

test('revenue growth: period over period and CAGR (OpenStax finance 18.2)', () => {
  // (1,720,000 / 1,200,000)^(1/3) - 1 = 12.75%; last 1,720 / 1,480 - 1 = 16.22%.
  const r = ex('revenue-growth-calculator', 'yoy').values;
  assert.equal(r.cagrPct, 12.7498); assert.equal(r.lastPct, 16.2162); assert.equal(r.totalPct, 43.3333); assert.equal(r.avgPct, 12.7819);
  assert.equal(r.rows[1].growthPct, 12.5); assert.equal(r.rows[0].growthPct, null);
  // Weekly: 20,300 / 18,900 - 1 = 7.41% week over week; 1.033299^52 - 1 = 449.23% a year.
  const w = ex('revenue-growth-calculator', 'wow').values;
  assert.equal(w.lastPct, 7.4074); assert.equal(w.cagrPct, 3.3299); assert.equal(w.yearlyPct, 449.2319);
  assert.deepEqual(fails('revenue-growth-calculator', { values: '100' }), ['too_few_items', 'values']);
  assert.deepEqual(fails('revenue-growth-calculator', { values: '100, 0' }), ['below_min', 'values']);
});

test('sales commission: flat and tiered plans', () => {
  // 5% x 50,000 + 8% x 35,000 = 2,500 + 2,800 = 5,300; 5,300 / 85,000 = 6.24%.
  const r = ex('sales-commission-calculator', 'tiered').values;
  assert.equal(r.commission, 5300); assert.equal(r.pay, 8300); assert.equal(r.effectivePct, 6.2353); assert.equal(r.attainmentPct, 85);
  const f = ex('sales-commission-calculator', 'flat').values;
  assert.equal(f.commission, 4200); assert.equal(f.attainmentPct, 105); assert.equal(f.sharePct, 100);
});

test('HHI: sum of squared shares, merger change 2ab (DOJ, 2023 Merger Guidelines)', () => {
  // 900 + 625 + 400 + 225 + 100 = 2,250; merging 20 and 15: + 600 = 2,850.
  const r = ex('hhi-calculator', 'merger').values;
  assert.equal(r.hhi, 2250); assert.equal(r.cr4, 90); assert.equal(r.delta, 600); assert.equal(r.post, 2850); assert.equal(r.mergedShare, 35);
  assert.match(r.reading, /meets a structural presumption/);
  const f = ex('hhi-calculator', 'fragmented').values;
  assert.equal(f.hhi, 604); assert.equal(f.cr4, 39); assert.equal(f.equivalent, 16.56); assert.match(f.reading, /unconcentrated/);
  assert.match(kbHhi({ shares: '25, 25, 25, 25', mergeA: 0, mergeB: 0 }).values.reading, /highly concentrated/); // 2,500
  assert.match(kbHhi({ shares: '40, 30, 20, 10', mergeA: 0, mergeB: 0 }).values.reading, /highly/); // 3,000
  assert.deepEqual(fails('hhi-calculator', { shares: '60, 50' }), ['above_max', 'shares']);
  assert.deepEqual(fails('hhi-calculator', { mergeA: 9 }), ['above_max', 'mergeA']);
});

test('occupancy, ADR and RevPAR (STR)', () => {
  // 2,700 / 3,600 = 75%; ADR 405,000 / 2,700 = 150; RevPAR 405,000 / 3,600 = 112.50.
  const r = ex('occupancy-rate-calculator', 'hotel').values;
  assert.equal(r.occupancyPct, 75); assert.equal(r.adr, 150); assert.equal(r.revpar, 112.5); assert.equal(r.vacant, 900);
  const h = ex('occupancy-rate-calculator', 'holiday').values;
  assert.equal(h.occupancyPct, 58.0822); assert.equal(h.adr, 180); assert.equal(h.revpar, 104.55);
  const b = ex('occupancy-rate-calculator', 'building').values;
  assert.equal(b.occupancyPct, 92.5); assert.equal(b.adr, null);
  assert.deepEqual(fails('occupancy-rate-calculator', { sold: 3601 }), ['above_max', 'sold']);
});

test('attrition rate: leavers / average headcount (BLS JOLTS)', () => {
  // 30 / 256 = 11.72%; 21 / 256 = 8.20%; hires 262 - 250 + 30 = 42.
  const r = ex('attrition-rate-calculator', 'year').values;
  assert.equal(r.ratePct, 11.7188); assert.equal(r.voluntaryPct, 8.2031); assert.equal(r.involuntaryPct, 3.5156); assert.equal(r.hires, 42);
  // 3 / 79 = 3.80% in a month, 45.57% a year.
  const m = ex('attrition-rate-calculator', 'month').values;
  assert.equal(m.ratePct, 3.7975); assert.equal(m.yearlyPct, 45.5696);
  assert.deepEqual(fails('attrition-rate-calculator', { voluntary: 31 }), ['above_max', 'voluntary']);
});

test('deadweight loss of a per unit tax (OpenStax 3.5 and 5.3)', () => {
  // Q0 = 90 / 3 = 30, P0 = 40; with t = 15, Q = 25, buyers pay 50, sellers keep 35; DWL = 0.5 x 15 x 5 = 37.5.
  const r = ex('deadweight-loss-calculator', 'basic').values;
  assert.equal(r.dwl, 37.5); assert.equal(r.q0, 30); assert.equal(r.qt, 25); assert.equal(r.buyerPrice, 50); assert.equal(r.sellerPrice, 35);
  assert.equal(r.revenue, 375); assert.equal(r.buyerSharePct, 66.6667); assert.equal(r.surplusBefore, 1350);
  // Equal slopes: Q 45 -> 39, DWL 0.5 x 6 x 6 = 18, each side bears half.
  const e = ex('deadweight-loss-calculator', 'even').values;
  assert.equal(e.dwl, 18); assert.equal(e.buyerSharePct, 50);
  // A tax above a - c stops trade: the whole surplus is lost.
  const stop = run('deadweight-loss-calculator', { tax: 100 }).values;
  assert.equal(stop.qt, 0); assert.equal(stop.dwl, 1350); assert.equal(stop.buyerPrice, null);
  assert.deepEqual(fails('deadweight-loss-calculator', { c: 100 }), ['above_max', 'c']);
});

test('economic profit: accounting profit minus implicit costs (OpenStax 7.1)', () => {
  // 250,000 - 180,000 = 70,000; implicit 60,000 + 5% x 100,000 = 65,000; economic 5,000.
  const r = ex('economic-profit-calculator', 'basic').values;
  assert.equal(r.accounting, 70000); assert.equal(r.implicit, 65000); assert.equal(r.economic, 5000);
  const n = ex('economic-profit-calculator', 'negative').values;
  assert.equal(n.economic, -7400); assert.equal(n.implicit, 57400);
});

test('ending inventory: periodic, gross profit and retail methods (OpenStax, IRS Pub 538)', () => {
  // 40,000 + 125,000 - 130,000 = 35,000.
  assert.equal(ex('ending-inventory-calculator', 'basic').values.ending, 35000);
  // 200,000 x (1 - 0.35) = 130,000 cost of sales -> 35,000.
  assert.equal(ex('ending-inventory-calculator', 'gross').values.ending, 35000);
  // Retail: 165,000 / 250,000 = 66%; (250,000 - 200,000) x 0.66 = 33,000.
  const r = ex('ending-inventory-calculator', 'retail').values;
  assert.equal(r.ratioPct, 66); assert.equal(r.endingRetail, 50000); assert.equal(r.ending, 33000); assert.equal(r.cogs, 132000);
  assert.deepEqual(fails('ending-inventory-calculator', { cogs: 170000 }), ['above_max', 'cogs']);
});

test('Gini coefficient (OpenStax 15.4, BEA)', () => {
  const r = ex('gini-coefficient-calculator', 'incomes').values;
  assert.equal(r.gini, 0.4707); assert.equal(r.index, 47.1); assert.equal(r.corrected, 0.523); assert.equal(r.mean, 73800); assert.equal(r.median, 48000);
  // Top two of ten: (140,000 + 250,000) / 738,000 = 52.85%; bottom four: 87,000 / 738,000 = 11.79%.
  assert.equal(r.top20Pct, 52.8455); assert.equal(r.bottom40Pct, 11.7886);
  // Equal values: 0. One person with everything of 4: (n - 1) / n = 0.75, corrected 1.
  assert.equal(kbGini({ values: '5, 5, 5, 5' }).values.gini, 0);
  const one = kbGini({ values: '0, 0, 0, 100' }).values;
  assert.equal(one.gini, 0.75); assert.equal(one.corrected, 1);
  assert.deepEqual(fails('gini-coefficient-calculator', { values: '0, 0' }), ['division_by_zero', 'values']);
});

test('website ad revenue: page RPM, CPC and CPM (Google AdSense, OpenStax 16.3)', () => {
  // 150,000 / 1,000 x 8 = 1,200 a month; 1,000 / 8 x 1,000 = 125,000 page views for the goal.
  const r = ex('website-ad-revenue-calculator', 'rpm').values;
  assert.equal(r.monthly, 1200); assert.equal(r.yearly, 14400); assert.equal(r.daily, 39.45); assert.equal(r.neededPageviews, 125000);
  // 150,000 x 3 = 450,000 impressions x 0.8% = 3,600 clicks x 0.45 = 1,620.
  const c = ex('website-ad-revenue-calculator', 'cpc').values;
  assert.equal(c.monthly, 1620); assert.equal(c.clicks, 3600); assert.equal(c.pageRpm, 10.8);
  // 40,000 x 4 / 1,000 x 2.20 = 352.
  assert.equal(ex('website-ad-revenue-calculator', 'cpm').values.monthly, 352);
  assert.equal(run('website-ad-revenue-calculator', { sharePct: 68 }).values.monthly, 816); // 1,200 x 68%
});
