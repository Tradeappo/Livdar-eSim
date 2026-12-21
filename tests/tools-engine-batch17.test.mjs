import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mgMcg, internationalGrade, schoolYear, tesouroDireto, poupanca, bavarian, truncate1, irRate } from '../lib/tools-engine/engines/batch17.js';
import { PAIR_ONLY_UNITS } from '../lib/tools-engine/engines/units.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { heldOrRecorded } from './helpers/approval-state.mjs';

const SLUGS = ['mg-to-mcg', 'international-grade-converter', 'school-year-by-birthday-calculator', 'tesouro-direto-calculator', 'poupanca-calculator'];
const v = (r) => r.values;

test('mg to mcg: SI prefixes both ways, exact powers of ten', () => {
  const one = v(mgMcg({ value: 1, from: 'mg' }));
  assert.deepEqual(one.headline, { n: 1000, u: 'µg' });
  assert.deepEqual([one.mg.n, one.mcg.n, one.g.n, one.kg.n], [1, 1000, 0.001, 0.000001]);
  assert.deepEqual(v(mgMcg({ value: 2.5, from: 'mg' })).headline, { n: 2500, u: 'µg' });
  assert.deepEqual(v(mgMcg({ value: 750, from: 'mcg' })).headline, { n: 0.75, u: 'mg' });
  assert.deepEqual(v(mgMcg({ value: 1.1, from: 'mg' })).headline, { n: 1100, u: 'µg' }, 'no binary noise');
  const g = v(mgMcg({ value: 0.25, from: 'g' }));
  assert.deepEqual([g.headline.n, g.mg.n, g.mcg.n, g.kg.n], [250000, 250, 250000, 0.00025]);
  assert.deepEqual(v(mgMcg({ value: 1, from: 'mg' })).nearby.map((r) => [r.from.n, r.to.n]), [[0, 0], [1, 1000], [2, 2000], [3, 3000]]);
  assert.throws(() => mgMcg({ value: -1, from: 'mg' }), /negative_value/);
  assert.throws(() => mgMcg({ value: 1, from: 'oz' }), /unknown_unit/);
  // Batch 27 added mg to the mass table for pair converters only; the universal converter must still not list it.
  assert.ok(PAIR_ONLY_UNITS.has('mass.mg'), 'mg is a pair-only unit of the mass table');
  const universal = engineToolBySlug('unit-converter').inputs.find((i) => i.name === 'from').options.map((o) => o.value);
  assert.ok(universal.includes('mass.g') && !universal.includes('mass.mg'), 'universal converter unchanged: it does not list mg');
});

test('international grade: modified Bavarian formula, one decimal cut off (KMK)', () => {
  const pct = v(internationalGrade({ best: 100, pass: 60, grade: 85 }));
  assert.deepEqual([pct.german, pct.exact, pct.direction], [2.1, 2.125, 'higherBetter'], '2.125 is cut to 2.1, not rounded');
  assert.equal(v(internationalGrade({ best: 20, pass: 10, grade: 14 })).german, 2.8);
  assert.equal(v(internationalGrade({ best: 4, pass: 1, grade: 3.5 })).german, 1.5);
  assert.equal(v(internationalGrade({ best: 6, pass: 4, grade: 5.5 })).german, 1.7, '1.75 is cut to 1.7');
  assert.equal(v(internationalGrade({ best: 4, pass: 1, grade: 2.65 })).german, 2.3, '2.35 is cut to 2.3');
  assert.equal(v(internationalGrade({ best: 10, pass: 5, grade: 7.3 })).german, 2.6);
  const low = v(internationalGrade({ best: 1, pass: 4, grade: 2.5 }));
  assert.deepEqual([low.german, low.direction], [2.5, 'lowerBetter']);
  assert.deepEqual([v(internationalGrade({ best: 100, pass: 60, grade: 100 })).german, v(internationalGrade({ best: 100, pass: 60, grade: 60 })).german], [1, 4]);
  assert.deepEqual(pct.table.map((r) => [r.german, r.foreign]), [[1, 100], [1.5, 93.33], [2, 86.67], [2.5, 80], [3, 73.33], [3.5, 66.67], [4, 60]]);
  assert.equal(bavarian(4, 1, 3), 2);
  assert.deepEqual([truncate1(2.1), truncate1(2.19), truncate1(1.5)], [2.1, 2.1, 1.5]);
  assert.throws(() => internationalGrade({ best: 100, pass: 60, grade: 50 }), (e) => e.code === 'below_min' && e.field === 'grade');
  assert.throws(() => internationalGrade({ best: 100, pass: 60, grade: 101 }), (e) => e.code === 'above_max' && e.field === 'grade');
  assert.throws(() => internationalGrade({ best: 5, pass: 5, grade: 5 }), /division_by_zero/);
});

test('school year: Japan 2 April to 1 April cohorts, England 1 September to 31 August', () => {
  const a1 = v(schoolYear({ country: 'jp', birth: '2019-04-01', at: '2026-12-19' }));
  const a2 = v(schoolYear({ country: 'jp', birth: '2019-04-02', at: '2026-12-19' }));
  assert.deepEqual([a1.stage, a1.startDate, a1.age], ['es2', '2025-04-01', 7], 'born 1 April: reaches 6 on 31 March, starts on 1 April');
  assert.deepEqual([a2.stage, a2.startDate, a2.juniorHigh, a2.highSchool, a2.compulsoryEnd], ['es1', '2026-04-01', '2032-04-01', '2035-04-01', '2035-03-31']);
  assert.deepEqual([a2.schoolYearFrom, a2.schoolYearTo], ['2026-04-01', '2027-03-31']);
  assert.equal(v(schoolYear({ country: 'jp', birth: '2019-12-31', at: '2026-12-19' })).stage, 'es1');
  assert.equal(v(schoolYear({ country: 'jp', birth: '2020-01-01', at: '2026-12-19' })).stage, 'es1', '1 January joins the April before');
  assert.equal(v(schoolYear({ country: 'jp', birth: '2019-04-02', at: '2026-03-31' })).stage, 'notYet');
  assert.deepEqual([v(schoolYear({ country: 'jp', birth: '2019-04-02', at: '2026-04-01' })).stage, v(schoolYear({ country: 'jp', birth: '2019-04-02', at: '2026-04-01' })).age], ['es1', 6]);
  assert.equal(v(schoolYear({ country: 'jp', birth: '2014-09-10', at: '2026-12-19' })).stage, 'es6');
  assert.equal(v(schoolYear({ country: 'jp', birth: '2011-09-10', at: '2026-12-19' })).stage, 'jh3');
  assert.equal(v(schoolYear({ country: 'jp', birth: '2008-05-05', at: '2026-12-19' })).stage, 'hs3');
  assert.equal(v(schoolYear({ country: 'jp', birth: '2007-05-05', at: '2026-12-19' })).stage, 'after');
  assert.equal(v(schoolYear({ country: 'jp', birth: '2019-04-02', at: '2026-12-19' })).table.length, 12);
  const s1 = v(schoolYear({ country: 'en', birth: '2020-09-01', at: '2026-12-19' }));
  assert.deepEqual([s1.stage, s1.startDate, s1.juniorHigh, s1.highSchool, s1.compulsoryEnd], ['en1', '2025-09-01', '2032-09-01', null, null], 'GOV.UK cohort 1 September to 31 August');
  assert.equal(v(schoolYear({ country: 'en', birth: '2021-08-31', at: '2026-12-19' })).stage, 'en1');
  assert.equal(v(schoolYear({ country: 'en', birth: '2021-09-01', at: '2026-12-19' })).stage, 'enR', 'reception in the September after the fourth birthday');
  assert.equal(v(schoolYear({ country: 'en', birth: '2015-03-10', at: '2026-12-19' })).stage, 'en7');
  assert.equal(v(schoolYear({ country: 'en', birth: '2023-06-01', at: '2026-12-19' })).stage, 'enPre');
  assert.equal(v(schoolYear({ country: 'en', birth: '2008-10-01', at: '2026-12-19' })).stage, 'enAfter');
  assert.throws(() => schoolYear({ country: 'jp', birth: '2026-12-20', at: '2026-12-19' }), (e) => e.code === 'end_before_start' && e.field === 'at');
  assert.throws(() => schoolYear({ country: 'fr', birth: '2019-01-01', at: '2026-12-19' }), /invalid_option/);
});

test('Tesouro Direto: gross value, custody, IR by holding period, net return', () => {
  assert.deepEqual([irRate(30), irRate(180), irRate(181), irRate(360), irRate(361), irRate(720), irRate(721)], [22.5, 22.5, 20, 20, 17.5, 17.5, 15], 'Lei 11.033/2004 art. 1');
  const p = v(tesouroDireto({ amount: 10000, title: 'prefixado', ratePct: 12, days: 730, custodyPct: 0.2 }));
  assert.deepEqual([p.gross, p.gain, p.custody, p.irRate, p.ir, p.net, p.netGain, p.netAnnualPct, p.grossAnnualPct], [12544, 2544, 44.9, 15, 381.6, 12117.5, 2117.5, 10.08, 12]);
  assert.deepEqual(p.table.map((r) => r.applies), ['no', 'no', 'no', 'yes']);
  const s = v(tesouroDireto({ amount: 20000, title: 'selic', ratePct: 10, days: 365, custodyPct: 0.2 }));
  assert.deepEqual([s.gross, s.custody, s.irRate, s.ir, s.net, s.netAnnualPct], [22000, 21.97, 17.5, 350, 21628.03, 8.14], 'custody only above R$ 10,000');
  const full = v(tesouroDireto({ amount: 20000, title: 'prefixado', ratePct: 10, days: 365, custodyPct: 0.2 }));
  assert.equal(full.custody, 41.97, 'no exemption outside Tesouro Selic: 20.00 more on the first R$ 10,000');
  const i = v(tesouroDireto({ amount: 5000, title: 'ipca', ratePct: 6, ipcaPct: 4, days: 1825, custodyPct: 0.2 }));
  assert.deepEqual([i.grossAnnualPct, i.gross, i.custody, i.ir, i.net, i.netAnnualPct], [10.24, 8140.78, 64.44, 471.12, 7605.22, 8.75], '(1.06 x 1.04) - 1 = 10.24%');
  const short = v(tesouroDireto({ amount: 1000, title: 'prefixado', ratePct: 12, days: 90, custodyPct: 0 }));
  assert.deepEqual([short.gross, short.irRate, short.ir, short.net, short.custody], [1028.34, 22.5, 6.38, 1021.96, 0]);
  assert.throws(() => tesouroDireto({ amount: 1000, ratePct: 12, days: 29 }), (e) => e.code === 'below_min' && e.field === 'days', 'IOF period not simulated');
  assert.throws(() => tesouroDireto({ amount: 1000, title: 'lft', ratePct: 12, days: 100 }), /invalid_option/);
});

test('poupanca: 0.5% a month above a Selic of 8.5%, else 70% of the Selic, plus TR', () => {
  const b = v(poupanca({ amount: 10000, monthly: 0, months: 12, selicPct: 10, trPct: 0 }));
  assert.deepEqual([b.balance, b.yield, b.deposited, b.rule, b.monthlyPct, b.annualPct], [10616.78, 616.78, 10000, 'fixed', 0.5, 6.17]);
  const at = v(poupanca({ amount: 5000, months: 12, selicPct: 8.5, trPct: 0 }));
  assert.deepEqual([at.rule, at.interestPct, at.balance, at.yield, at.annualPct], ['selic70', 0.4828, 5297.5, 297.5, 5.95], 'at 8.5% the 70% rule applies');
  const d = v(poupanca({ amount: 1000, monthly: 200, months: 24, selicPct: 7, trPct: 0.1 }));
  assert.deepEqual([d.rule, d.interestPct, d.monthlyPct, d.deposited, d.balance, d.yield], ['selic70', 0.3994, 0.4998, 5800, 6213.41, 413.41]);
  assert.deepEqual(d.table.map((r) => [r.month, r.deposited, r.balance]), [[12, 3400, 3528.75], [24, 5800, 6213.41]]);
  assert.equal(v(poupanca({ amount: 1000, months: 1, selicPct: 12, trPct: 0.2 })).balance, 1007.01, '(1.002 x 1.005) on 1,000');
  assert.throws(() => poupanca({ amount: 1000, months: 0, selicPct: 10 }), (e) => e.code === 'below_min' && e.field === 'months');
});

test('batch 17 tools: HOLD, quality gate, sources, BRL product currency, simulation flag, defaults and examples run', () => {
  for (const slug of SLUGS) {
    const t = engineToolBySlug(slug);
    assert.ok(t, slug + ' is registered');
    // Wave 3a (2026-12-20) approved the Wave 3a tools of this batch; the others stay HOLD.
    assert.ok(t.status === 'HOLD' || (t.status === 'APPROVED' && ['tesouro-direto-calculator', 'poupanca-calculator', 'international-grade-converter', 'passport-photo-size-by-country', 'ppf-calculator', 'bond-price-calculator', 'gold-value-calculator', 'plywood-calculator', 'board-and-batten-calculator', 'mg-to-mcg', 'school-year-by-birthday-calculator'].includes(slug)), slug + ' starts as HOLD'); // mg-to-mcg: Wave 9, school-year-by-birthday-calculator: Wave 12 (2026-12-21)
    assert.ok(heldOrRecorded(t), slug);
    assert.deepEqual(checkTool(t, { today: '2026-12-19' }).checks.filter((c) => !c.pass).map((c) => c.id), [], slug);
    for (const id of t.sourceIds) assert.ok(ENGINE_SOURCES[id]?.commercialReuse, slug + ' ' + id);
    const brazil = ['tesouro-direto-calculator', 'poupanca-calculator'].includes(slug);
    assert.equal(!!t.simulation, brazil, slug + ' simulation flag');
    const cur = t.inputs.find((f) => f.name === 'currency');
    if (brazil) {
      assert.equal(t.productCurrency, 'BRL', slug);
      assert.deepEqual([cur.default, cur.fixed, cur.options.map((o) => o.value)], ['BRL', true, ['BRL']], slug + ' currency fixed to BRL');
      assert.match(t.intro, /examples only/, slug + ' rates presented as examples');
    } else assert.equal(cur, undefined, slug + ' has no money');
    const d = resolveDefaults(t, { today: '2026-12-19' });
    assert.equal(runTool(t, d).ok, true, slug + ' defaults');
    for (const e of t.examples) assert.equal(runTool(t, { ...d, ...e.input }).ok, true, slug + '/' + e.id);
  }
  const sy = engineToolBySlug('school-year-by-birthday-calculator');
  assert.equal(sy.inputs.find((f) => f.name === 'at').default, '@today');
  assert.equal(runTool(sy, { country: 'jp', birth: '2019-04-02', at: '2026-12-19' }).values.stage, 'es1');
  assert.equal(engineToolBySlug('tesouro-direto-calculator').inputs.find((f) => f.name === 'custodyPct').default, 0.2);
  assert.doesNotMatch(JSON.stringify(engineToolBySlug('mg-to-mcg')), /dose|dosage|medic/i, 'no dosing wording');
});
