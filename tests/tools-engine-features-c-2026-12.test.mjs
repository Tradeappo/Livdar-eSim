// Features added to existing tools (December 2026, group c). Each test checks
// the new output against values worked out by hand or by a second method,
// and that the default run keeps its headline.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { chmodBits, chmodToggle, tapAdd, tapFields, presetRow } from '../lib/tools-engine/widget-logic.js';
import { readFileSync } from 'node:fs';
import { placeIndex } from '../lib/tools-engine/places.js';

const run = (slug, input = {}) => {
  const t = engineToolBySlug(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-26', localZone: 'Europe/Bucharest' }), ...input });
};
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b} (tolerance ${tol})`);

test('eoq-calculator: what-if table of order sizes around the EOQ', () => {
  // By hand: EOQ = √(2 x 12,000 x 50 / 2.4) = √500,000 = 707.107; the cost at
  // the EOQ is √(2 D S H) = √2,880,000 = 1,697.056. At 350 units: 12,000 / 350
  // x 50 = 1,714.29 ordering, 350 / 2 x 2.4 = 420 holding, 2,134.29 in all,
  // 2,134.29 / 1,697.056 - 1 = 25.76% above the lowest cost.
  const r = run('eoq-calculator');
  assert.ok(r.ok);
  near(r.values.eoq, 707.1, 1e-9);
  const rows = r.values.rows;
  assert.deepEqual(rows.map((x) => x.size), [350, 530, 640, 707, 780, 880, 1100, 1400]);
  const first = rows[0];
  near(first.ordering, 1714.29, 1e-9); near(first.holding, 420, 1e-9); near(first.total, 2134.29, 1e-9); near(first.extraPct, 25.76, 1e-9);
  assert.equal(rows.find((x) => x.size === 707).extraPct, 0);
  // Pack of 250: the multiples around the EOQ, 750 costs 12,000 / 750 x 50 + 750 / 2 x 2.4 = 800 + 900.
  const p = run('eoq-calculator', { pack: 250 });
  assert.deepEqual(p.values.rows.map((x) => x.size), [250, 500, 707, 750, 1000, 1250]);
  const r750 = p.values.rows.find((x) => x.size === 750);
  near(r750.ordering, 800, 1e-9); near(r750.holding, 900, 1e-9); near(r750.total, 1700, 1e-9);
});

test('turbo-size-calculator: table over several rpm points', () => {
  // Airflow = power x AFR x BSFC / 60 (the answer's rule): 290 x 12 x 0.55 / 60 = 31.9 lb/min.
  // Second method for the pressure ratio: manifold pressure scales with air mass
  // flow / rpm, so at 4,500 rpm and 290 hp it is the 7,200 rpm value x (290 / 400)
  // x (7,200 / 4,500); the ratio is (that + 2 psi) / (14.7 - 1 psi).
  const r = run('turbo-size-calculator');
  assert.ok(r.ok);
  near(r.values.pr.n, 3.1456, 1e-4);
  const rows = r.values.rows;
  assert.deepEqual(rows.map((x) => x.rpm), [4500, 6000, 7200]);
  near(rows[0].airflow.n, 31.9, 1e-9);
  const map4500 = r.values.map.n * (290 / 400) * (7200 / 4500);
  near(rows[0].pr.n, (map4500 + 2) / 13.7, 1e-9);
  // The target point repeats the headline.
  near(rows[2].pr.n, r.values.pr.n, 1e-12);
  // Metric: kW and kg/s; 215 kW x 335 g/kWh x 12 / 3,600,000 = 0.24008 kg/s.
  const m = run('turbo-size-calculator', { unit: 'metric', power: 300, bsfc: 335, temp: 55, ambient: 101.3, lossBefore: 7, lossAfter: 14, points: [{ rpm: 4500, power: 215 }] });
  assert.equal(m.values.rows[0].airflow.u, 'kg/s');
  near(m.values.rows[0].airflow.n, (215 * 335 * 12) / 3600000, 1e-12);
});

test('power-analysis-calculator: table of power against the sample size per group', () => {
  // By hand at 64 per group, d = 0.5, two sided α = 0.05: z = 1.959964, Guenther's
  // correction z² / 4 = 0.960365, d √((64 - 0.960365) / 2) - z = 0.847162, and
  // Φ(0.847162) = 0.79955 + 0.7162 x (0.80234 - 0.79955) = 0.80155 from the
  // normal table rows 0.84 and 0.85, so about 80.15%.
  const r = run('power-analysis-calculator');
  assert.ok(r.ok);
  assert.equal(r.values.perGroup, 64);
  const rows = r.values.rows;
  assert.deepEqual(rows.map((x) => x.n), [16, 32, 48, 64, 80, 96, 128, 192]);
  near(rows.find((x) => x.n === 64).power.n, 80.155, 0.005);
  assert.equal(rows.find((x) => x.n === 64).total, 128);
  // Power mode: the row at the entered n repeats the headline.
  const p = run('power-analysis-calculator', { mode: 'power', n: 30 });
  near(p.values.rows.find((x) => x.n === 30).power.n, p.values.result.n, 1e-12);
  // Power rises with the sample size.
  for (let i = 1; i < rows.length; i += 1) assert.ok(rows[i].power.n > rows[i - 1].power.n);
});

test('hammock-hang-calculator: hang point height above the ground for a sit height', () => {
  // By hand, 4.5 m between the trees, a 3 m hammock, 30° and a 0.45 m seat:
  // tan 30° = 0.5773503; seat below the ends = 1.5 x 0.5773503 = 0.8660 m;
  // hang point = 0.45 + 2.25 x 0.5773503 = 1.7490 m; ends at 0.45 + 0.8660 = 1.3160 m.
  const r = run('hammock-hang-calculator');
  assert.ok(r.ok);
  near(r.values.sag.n, 0.866025, 1e-6);
  near(r.values.hang.n, 1.749038, 1e-6);
  near(r.values.endHeight.n, 1.316025, 1e-6);
  // Second check: hang = end height + the strap rise already shown.
  near(r.values.hang.n, r.values.endHeight.n + r.values.rise.n, 1e-12);
  // Feet: 15 ft apart, 10 ft hammock, 30°, 1.5 ft seat: 1.5 + 7.5 x 0.5773503 = 5.8301 ft.
  const u = run('hammock-hang-calculator', { unit: 'us', weight: 180, angle: 30, distance: 15, hammock: 10, sit: 1.5 });
  assert.equal(u.values.hang.u, 'ft');
  near(u.values.hang.n, 5.830127, 1e-6);
});

test('circle-skirt-calculator: fabric to buy for the fabric width, with the layout', () => {
  // By hand, full circle, 28 in waist, 24 in long, 1 in hem, 5/8 in seams:
  // r = 28 / 2π = 4.45634, R = 29.45634 in. On 45 in fabric one piece (58.91 in
  // square) does not fit; two halves (58.91 x 30.08 in each) go one after the
  // other along the fabric: 2 x 58.91268 = 117.8254 in = 3.2729 yd; four
  // quarters (30.08 in square) take 4 x 30.08134 = 120.3254 in.
  const r = run('circle-skirt-calculator');
  assert.ok(r.ok);
  assert.equal(r.values.layout, 'halves');
  assert.equal(r.values.pieces, 2);
  near(r.values.buy.n, 117.8254, 1e-4);
  near(r.values.buyLong.n, 117.8254 / 36, 1e-5);
  assert.equal(r.values.rows[0].fits, 'tooWide');
  near(r.values.rows[2].length.n, 120.3254, 1e-4);
  // On 60 in fabric the one piece square fits: 58.91 in of fabric.
  const w = run('circle-skirt-calculator', { fabric: 60 });
  assert.equal(w.values.layout, 'one');
  near(w.values.buy.n, 2 * (28 / (2 * Math.PI) + 25), 1e-9);
  // Centimetres: a half circle, 70 cm waist, 60 cm long, 2.5 cm hem on 115 cm:
  // R = 70 / π + 62.5 = 84.7817 cm; one piece 169.56 x 84.78 cm turned with the
  // 84.78 cm side across, 169.56 cm = 1.70 m.
  const c = run('circle-skirt-calculator', { unit: 'cm', type: 'half', waist: 70, length: 60, seam: 1.5, hem: 2.5, fabric: 115 });
  assert.equal(c.values.layout, 'one');
  near(c.values.buyLong.n, (2 * (70 / Math.PI + 62.5)) / 100, 1e-9);
});

test('mortar-calculator: dry materials from the wet volume and the mix', () => {
  // By hand, default wall (215 x 65 x 102.5 mm bricks, 10 mm joints, 10 m², 10%):
  // mortar per brick = 225 x 75 x 102.5 - 215 x 65 x 102.5 mm³ = 297,250 mm³,
  // 1 / (0.225 x 0.075) = 59.259 bricks per m², so V = 10 x 59.259 x 0.00029725
  // x 1.1 = 0.193763 m³. Mix 1:4 (IS 10067: 0.96 m³ sand per m³): sand =
  // 0.186012 m³, cement = sand / 4 = 0.046503 m³ x 94 lb/ft³ (1,505.736 kg/m³)
  // = 70.021 kg, 3 bags of 25 kg; sand weight 0.186012 x 1,361.569 = 253.27 kg.
  const r = run('mortar-calculator');
  assert.ok(r.ok);
  const V = 10 * (1 / (0.225 * 0.075)) * 0.00029725 * 1.1;
  near(r.values.m3.n, V, 1e-12);
  near(r.values.sandVol.n, 0.96 * V, 1e-12);
  near(r.values.cementVol.n, (0.96 * V) / 4, 1e-12);
  near(r.values.cementMass.n, 70.021, 1e-3);
  assert.equal(r.values.cementBags, 3);
  near(r.values.sandMass.n, 253.27, 0.01);
  assert.equal(r.values.limeVol, null);
  near(r.values.dryFactor.n, 0.96 + 0.24, 1e-12);
  // 1:1:6: lime 0.16 m³ per m³, cement = sand / 6 = 0.16 m³ per m³ too; in feet the
  // volumes divide by 0.3048³ and weights by 0.45359237.
  const l = run('mortar-calculator', { mix: '1:1:6' });
  near(l.values.limeVol.n, 0.16 * V, 1e-12);
  near(l.values.cementVol.n, 0.16 * V, 1e-12);
  near(l.values.dryFactor.n, 1.28, 1e-12);
  const i = run('mortar-calculator', { unit: 'imperial', length: 7.625, height: 2.25, depth: 3.625, joint: 0.375, area: 100, waste: 10, mix: '1:6', bag: '94lb' });
  near(i.values.sandVol.n, i.values.ft3.n * 0.99, 1e-9);
  near(i.values.cementMass.n, (i.values.ft3.n * 0.99 / 6) * 94, 1e-9);
  // With no joint there is no mortar: every amount is 0 and the dry volume
  // factor is still the mix's own (1:4: 0.96 + 0.24), not 0 / 0.
  const z = run('mortar-calculator', { joint: 0 });
  assert.ok(z.ok);
  assert.equal(z.values.m3.n, 0); assert.equal(z.values.cementBags, 0); assert.equal(z.values.sandMass.n, 0);
  near(z.values.dryFactor.n, 1.2, 1e-12);
});

test('p-value-calculator: chi-square and F statistics with their degrees of freedom', () => {
  // Published table values (NIST/SEMATECH e-Handbook 1.3.6.7.4 and 1.3.6.7.3,
  // three decimals): chi-square upper critical values df 1: 3.841 (5%), df 3:
  // 11.345 (1%), df 10: 23.209 (1%), df 30: 59.703 (0.1%), df 100: 124.342
  // (5%); lower tail df 5: 1.145 (5%), 0.554 (1%); F upper 5%: (1, 10) 4.965,
  // (2, 10) 4.103, (5, 10) 3.326, (4, 30) 2.690, (10, 10) 2.978, (2, 100)
  // 3.087; F upper 1%: (1, 10) 10.044, (5, 10) 5.636, (3, 20) 4.938.
  const crit = (input, i) => run('p-value-calculator', input).values.rows[i].critical.n;
  const A = { '10%': 0, '5%': 1, '1%': 2, '0.1%': 3 };
  near(crit({ dist: 'chi2', stat: 1, df: 1, tail: 'right' }, A['5%']), 3.841, 5e-4);
  near(crit({ dist: 'chi2', stat: 1, df: 3, tail: 'right' }, A['1%']), 11.345, 5e-4);
  near(crit({ dist: 'chi2', stat: 1, df: 10, tail: 'right' }, A['1%']), 23.209, 5e-4);
  near(crit({ dist: 'chi2', stat: 1, df: 30, tail: 'right' }, A['0.1%']), 59.703, 5e-4);
  near(crit({ dist: 'chi2', stat: 1, df: 100, tail: 'right' }, A['5%']), 124.342, 5e-4);
  near(crit({ dist: 'chi2', stat: 1, df: 5, tail: 'left' }, A['5%']), 1.145, 5e-4);
  near(crit({ dist: 'chi2', stat: 1, df: 5, tail: 'left' }, A['1%']), 0.554, 5e-4);
  const F = (d1, d2, a) => crit({ dist: 'f', stat: 1, df: d1, df2: d2, tail: 'right' }, A[a]);
  for (const [d1, d2, a, v] of [[1, 10, '5%', 4.965], [2, 10, '5%', 4.103], [5, 10, '5%', 3.326], [4, 30, '5%', 2.690], [10, 10, '5%', 2.978], [2, 100, '5%', 3.087], [1, 10, '1%', 10.044], [5, 10, '1%', 5.636], [3, 20, '1%', 4.938]]) near(F(d1, d2, a), v, 5e-4);
  // Closed forms as a second method: chi-square with 2 df has P(X > x) =
  // exp(-x/2), so x = 9.2 gives 0.010052; F with 2 and 2 df has P(F > f) =
  // 1 / (1 + f), so f = 4 gives 0.2. Two tailed chi-square with 10 df at 20:
  // twice the right tail.
  const c2 = run('p-value-calculator', { dist: 'chi2', stat: 9.2, df: 2, tail: 'right' });
  near(c2.values.p.n, Math.exp(-4.6), 1e-6);
  const f22 = run('p-value-calculator', { dist: 'f', stat: 4, df: 2, df2: 2, tail: 'right' });
  near(f22.values.p.n, 0.2, 1e-6);
  const two = run('p-value-calculator', { dist: 'chi2', stat: 20, df: 10, tail: 'two' });
  near(two.values.p.n, 2 * two.values.right.n, 2e-6);
  // At α = 10% two tailed, 5% in each tail: NIST df 10 gives 3.940 and 18.307.
  near(two.values.rows[0].lowCritical.n, 3.940, 5e-4);
  near(two.values.rows[0].critical.n, 18.307, 5e-4);
  assert.equal(run('p-value-calculator', { dist: 'chi2', stat: -1, df: 3 }).ok, false);
  // The default z run keeps its headline.
  assert.equal(run('p-value-calculator').values.p.n, 0.049996);
});

test('deadweight-loss-calculator: price ceiling, price floor, subsidy and before and after', () => {
  // Second method: the loss as the integral of (demand - supply) over the
  // quantity between the two outcomes, by Simpson's rule, on demand
  // P = 100 - 2Q and supply P = 10 + Q (market: 30 units at 40).
  const simpson = (g, lo, hi, n = 200) => { const h = (hi - lo) / n; let s = g(lo) + g(hi); for (let i = 1; i < n; i += 1) s += g(lo + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
  const gap = (q) => Math.abs((100 - 2 * q) - (10 + q));
  // Ceiling 30: sellers offer 20 units; loss over 20..30.
  const ce = run('deadweight-loss-calculator', { mode: 'ceiling', ceiling: 30 });
  near(ce.values.dwl, simpson(gap, 20, 30), 1e-6);
  assert.equal(ce.values.qAfter, 20);
  assert.equal(ce.values.shortage, 15); // buyers want (100 - 30) / 2 = 35
  near(ce.values.surplusBefore - ce.values.surplusAfter, ce.values.dwl, 1e-9);
  // Floor 50: buyers take 25 units; loss over 25..30.
  const fl = run('deadweight-loss-calculator', { mode: 'floor', floor: 50 });
  near(fl.values.dwl, simpson(gap, 25, 30), 1e-6);
  assert.equal(fl.values.excess, 15); // sellers offer 40
  // Subsidy 15: 35 units, buyers pay 30, sellers get 45; the cost 525 minus the
  // surplus gain (1,837.50 - 1,350) leaves 37.50, the integral over 30..35.
  const su = run('deadweight-loss-calculator', { mode: 'subsidy', subsidy: 15 });
  near(su.values.dwl, simpson(gap, 30, 35), 1e-6);
  near(su.values.subsidyCost - (su.values.surplusAfter - su.values.surplusBefore), su.values.dwl, 1e-9);
  assert.equal(su.values.buyerPrice, 30); assert.equal(su.values.sellerPrice, 45);
  // A ceiling above the market price does not bind.
  assert.equal(run('deadweight-loss-calculator', { mode: 'ceiling', ceiling: 45 }).values.dwl, 0);
  // Textbook check (OpenStax, Principles of Economics 3e, 3.5): a floor of 12
  // on a market at 8 and 1,800 cuts the quantity demanded to 1,400. Demand
  // through both points: P = 26 - 0.01Q; with supply P = 0.8 + 0.004Q (also at
  // 8 for 1,800) the loss J + K = 0.5 x (12 - 6.4) x 400 = 1,120.
  const ox = run('deadweight-loss-calculator', { mode: 'floor', a: 26, b: 0.01, c: 0.8, d: 0.004, floor: 12 });
  near(ox.values.qAfter, 1400, 1e-6);
  near(ox.values.dwl, 1120, 1e-6);
  // Before and after: 0.5 x (50 - 40) x (30 - 25) = 25.
  assert.equal(run('deadweight-loss-calculator', { mode: 'change' }).values.dwl, 25);
  // The default tax run keeps its headline.
  assert.equal(run('deadweight-loss-calculator').values.dwl, 37.5);
});

test('heating-cost-calculator: two or three systems side by side on the same heat demand', () => {
  // By hand, 10,000 kWh of heat: gas boiler at 90% and 0.10 a kWh buys
  // 11,111 kWh for 1,111.11; a heat pump with COP 3 at 0.30 buys 3,333 kWh for
  // 1,000.00; an oil boiler at 85% and 0.11 buys 11,765 kWh for 1,294.12, plus
  // 50 of standing charges = 1,344.12.
  const r = run('heating-cost-calculator', { compare: [{ system: 'heatpump', efficiencyPct: 300, price: 0.3, standing: 0 }, { system: 'oil', efficiencyPct: 85, price: 0.11, standing: 50 }] });
  assert.ok(r.ok);
  assert.equal(r.values.cost, 1111.11);
  assert.deepEqual(r.values.rows.map((x) => [x.system, x.bought, x.cost, x.diff]), [['main', 11111, 1111.11, 0], ['heatpump', 3333, 1000, -111.11], ['oil', 11765, 1344.12, 233.01]]);
  assert.equal(r.values.cheapest, 'heatpump');
  assert.equal(r.values.saving, 111.11);
  // Without other systems the table stays empty and the stats are as before.
  const d = run('heating-cost-calculator');
  assert.deepEqual(d.values.rows, []);
  assert.equal(d.values.cheapest, null);
  assert.equal(d.values.cost, 1111.11);
});

test('discounted-cash-flow-calculator: sensitivity grid of value per share', () => {
  // Second method: the first stage as a growing annuity in closed form,
  // FCF0 x q (1 - q^n) / (1 - q) with q = (1 + g) / (1 + r) (n x FCF0 when
  // r = g), plus the Gordon
  // terminal value FCF0 (1 + g)^n (1 + gT) / (r - gT) discounted n years,
  // less net debt, over the shares. Defaults: 1,000,000, 8% for 5 years, net
  // debt 2,000,000, 1,000,000 shares.
  const value = (r, gT) => {
    const g = 0.08; const n = 5; const q = (1 + g) / (1 + r);
    const pv = Math.abs(1 - q) < 1e-12 ? 1e6 * n : 1e6 * ((q * (1 - q ** n)) / (1 - q)); // q = 1 at r = g
    const tv = (1e6 * (1 + g) ** n * (1 + gT)) / (r - gT);
    return (pv + tv / (1 + r) ** n - 2e6) / 1e6;
  };
  const r = run('discounted-cash-flow-calculator');
  assert.deepEqual(r.values.gridGrowth, [1.5, 2, 2.5, 3, 3.5]);
  assert.deepEqual(r.values.grid.map((x) => x.rate), [8, 9, 10, 11, 12]);
  for (const row of r.values.grid) {
    r.values.gridGrowth.forEach((gT, i) => near(row[`v${i}`], value(row.rate / 100, gT / 100), 0.006));
  }
  assert.equal(r.values.grid[2].v2, r.values.perShare); // the centre is the headline, 15.20
  // Steps of 2 points around a 3% rate: rates below zero are left out, and a
  // cell where the growth is not below the rate stays empty.
  const s = run('discounted-cash-flow-calculator', { discountPct: 3, terminalPct: 2, gridRateStep: 2, gridGrowthStep: 0.5 });
  assert.deepEqual(s.values.grid.map((x) => x.rate), [1, 3, 5, 7]);
  assert.equal(s.values.grid[0].v0, null); // 1% rate, 1% growth
});

test('road-trip-budget-calculator: fuel cost from the distance, the fuel economy and the price', () => {
  // By hand: 1,200 km at 7 L/100 km = 84 L, at 1.80 a litre = 151.20. Lines:
  // 151.20 + tolls 40 + 6 nights x 90 + 2 x 7 x 35 + 2 x 60 + parking 30 =
  // 1,371.20; reserve 10% = 137.12; total 1,508.32.
  const r = run('road-trip-budget-calculator', { fuelFrom: 'distance', distance: 1200, economyUnit: 'l100km', economy: 7, fuelPrice: 1.8 });
  assert.ok(r.ok);
  assert.deepEqual(r.values.fuelQty, { n: 84, u: 'L' });
  assert.equal(r.values.fuelCost, 151.2);
  assert.equal(r.values.total, 1508.32);
  // mpg (US): 500 miles at 25 mpg = 20 US gallons, at 3.50 a gallon = 70.00.
  const us = run('road-trip-budget-calculator', { fuelFrom: 'distance', distance: 500, economyUnit: 'mpg_us', economy: 25, fuelPrice: 3.5 });
  near(us.values.fuelQty.n, 20, 1e-9); assert.equal(us.values.fuelQty.u, 'US gal');
  assert.equal(us.values.fuelCost, 70);
  // mpg (UK): 300 miles at 45 mpg = 6.667 UK gallons = 30.31 L, at 1.40 a litre = 42.43.
  const uk = run('road-trip-budget-calculator', { fuelFrom: 'distance', distance: 300, economyUnit: 'mpg_uk', economy: 45, fuelPrice: 1.4 });
  near(uk.values.fuelQty.n, (300 / 45) * 4.54609, 0.05);
  near(uk.values.fuelCost, (300 / 45) * 4.54609 * 1.4, 0.005);
  // km/L: 600 km at 15 km/L = 40 L.
  assert.equal(run('road-trip-budget-calculator', { fuelFrom: 'distance', distance: 600, economyUnit: 'kml', economy: 15, fuelPrice: 2 }).values.fuelCost, 80);
  // The default, with the fuel total entered, keeps its headline.
  assert.equal(run('road-trip-budget-calculator').values.total, 1617);
});

test('road-trip-planner: fuel needed and fuel cost for the whole trip', () => {
  // By hand: 420 + 310 + 560 = 1,290 km at 6.5 L/100 km = 83.85 L, at 1.75 a
  // litre = 146.74. In miles: 1,290 miles at 30 mpg (US) = 43 US gallons, at
  // 3.20 a gallon = 137.60. Fuel economy 0 leaves fuel out (the default).
  const r = run('road-trip-planner', { economy: 6.5, economyUnit: 'l100km', fuelPrice: 1.75 });
  assert.ok(r.ok);
  assert.deepEqual(r.values.fuelQty, { n: 83.9, u: 'L' });
  assert.equal(r.values.fuelCost, 146.74);
  const mi = run('road-trip-planner', { unit: 'mi', speed: 50, economy: 30, economyUnit: 'mpg_us', fuelPrice: 3.2 });
  near(mi.values.fuelQty.n, 43, 1e-9);
  near(mi.values.fuelCost, 137.6, 1e-9);
  const d = run('road-trip-planner');
  assert.equal(d.values.fuelQty, null);
  assert.equal(d.values.days, 3);
});

test('debt-payoff-calculator: several debts, avalanche or snowball, and the payment for a date', () => {
  // By hand at 0%: debt A 1,000 paid 100 a month, debt B 500 paid 50, with 150
  // extra (300 a month). Equal rates: the smaller balance first. Month 1: B 300,
  // A 900; month 2: B 100, A 800; month 3: B paid off (50 + 50), the other 100
  // goes to A: 600; months 4 and 5: A gets 300, paid off in month 5.
  const z = { balance: 1000, aprPct: 0, payment: 100, others: [{ label: 'B', balance: 500, aprPct: 0, payment: 50 }] };
  const r = run('debt-payoff-calculator', { ...z, extra: 150 });
  assert.ok(r.ok);
  assert.deepEqual(r.values.payoff, [0, 10, 0]); // without the extra: 10 months each
  assert.deepEqual(r.values.extraPayoff, [0, 5, 0]);
  // The table follows the headline (without the extra): 10 months each.
  assert.deepEqual(r.values.rows.map((x) => [x.debt, x.paidOff[1]]).sort(), [['A', 10], ['B', 10]]);
  // Debt free within 5 months: 1,500 / 5 = 300 a month in total, by hand.
  assert.equal(run('debt-payoff-calculator', { ...z, targetMonths: 5 }).values.payNeeded, 300);
  // Avalanche pays less interest than snowball when the costlier debt is larger:
  // A 3,000 at 24% and B 1,000 at 12%, 100 and 40 a month, 200 extra.
  const two = { balance: 3000, aprPct: 24, payment: 100, extra: 200, others: [{ label: 'B', balance: 1000, aprPct: 12, payment: 40 }] };
  const av = run('debt-payoff-calculator', { ...two, strategy: 'avalanche' });
  const sn = run('debt-payoff-calculator', { ...two, strategy: 'snowball' });
  assert.ok(av.values.extraPayoff && sn.values.extraPayoff);
  const interestWithExtra = (x) => x.values.interest - x.values.extraInterestSaved;
  assert.ok(interestWithExtra(av) < interestWithExtra(sn));
  // Like for like: each "other order" figure is run on the same payments as
  // the figure it sits beside.
  near(av.values.extraInterest, interestWithExtra(av), 0.011);
  near(av.values.otherOrderExtraInterest, interestWithExtra(sn), 0.011);
  near(av.values.otherOrderInterest, sn.values.interest, 0.011);
  near(av.values.rows.reduce((x, d) => x + d.interest, 0), av.values.interest, 0.02);
  // One debt, debt free within 24 months: the annuity payment, checked by
  // running the balance down month by month with that payment.
  const one = run('debt-payoff-calculator', { targetMonths: 24 });
  let bal = 5000; const m = 0.22 / 12;
  for (let i = 0; i < 24; i += 1) bal = bal * (1 + m) - one.values.payNeeded;
  near(bal, 0, 0.12);
  // The default keeps its headline.
  assert.deepEqual(run('debt-payoff-calculator').values.payoff, [4, 4, 0]);
});

test('chmod-calculator: the permission grid reads and writes the field in use', () => {
  // By hand: 755 is owner 7 (rwx), group 5 (r-x), others 5 (r-x). Turning group
  // write on gives 775; setuid on gives 4775; owner execute off then shows a
  // capital S in the letters (rwSrwxr-x) and 4675 in octal.
  assert.deepEqual(chmodBits({ from: 'octal', octal: '755' }), [0, 7, 5, 5]);
  let s = { from: 'octal', octal: '755' };
  s = { ...s, ...chmodToggle(s, 2, 2, true) }; assert.equal(s.octal, '775');
  s = { ...s, ...chmodToggle(s, 0, 4, true) }; assert.equal(s.octal, '4775');
  s = { ...s, ...chmodToggle(s, 1, 1, false) }; assert.equal(s.octal, '4675');
  const r = run('chmod-calculator', { from: 'octal', octal: s.octal });
  assert.equal(r.values.symbolic, 'rwSrwxr-x');
  // In the letters field the grid writes letters: rw-r----- with others read
  // on is rw-r--r-- (644); the sticky bit on others without execute is T.
  let y = { from: 'symbolic', symbolic: 'rw-r-----' };
  y = { ...y, ...chmodToggle(y, 3, 4, true) }; assert.equal(y.symbolic, 'rw-r--r--');
  y = { ...y, ...chmodToggle(y, 0, 1, true) }; assert.equal(y.symbolic, 'rw-r--r-T');
  assert.equal(run('chmod-calculator', { from: 'symbolic', symbolic: y.symbolic }).values.headline, '1644');
  // An unreadable field starts the grid from nothing; the default is unchanged.
  assert.equal(chmodBits({ from: 'octal', octal: '9' }), null);
  assert.equal(run('chmod-calculator').values.headline, '755');
});

test('bpm-calculator: tap tempo from the tap times', () => {
  // By hand: taps at 0, 500, 1000, 1500 and 2000 ms are 4 beats in 2 s, so
  // 4 x 60 / 2 = 120 BPM. In counting mode the taps fill beats 4 and seconds 2,
  // and the tool then gives 120 BPM; in note length mode they fill the tempo.
  let taps = [];
  for (const t of [0, 500, 1000, 1500, 2000]) taps = tapAdd(taps, t);
  assert.deepEqual(taps, [0, 500, 1000, 1500, 2000]);
  const c = tapFields(taps, 'count');
  assert.deepEqual(c.fields, { beats: '4', seconds: '2' });
  near(run('bpm-calculator', { mode: 'count', ...c.fields }).values.bpm.n, 120);
  // Uneven taps 0, 480, 1010, 1495 ms: 3 beats in 1.495 s = 180 / 1.495 = 120.4 BPM.
  const d = tapFields([0, 480, 1010, 1495], 'delay');
  near(d.bpm, 180 / 1.495, 1e-9);
  assert.deepEqual(d.fields, { bpm: '120.4' });
  near(run('bpm-calculator', { mode: 'delay', ...d.fields }).values.quarter.n, 60000 / 120.4);
  // A pause of more than 2 s starts a new series; one tap gives no tempo yet.
  assert.deepEqual(tapAdd([0, 500], 2600), [2600]);
  assert.equal(tapFields([2600], 'count'), null);
  // Only the last 32 taps count.
  let many = [];
  for (let i = 0; i < 40; i++) many = tapAdd(many, i * 250);
  assert.equal(many.length, 32);
  assert.equal(tapFields(many, 'count').fields.beats, '31');
  assert.deepEqual(run('bpm-calculator').values.headline, { n: 120, u: 'BPM' });
});

test('streaming-bitrate-calculator: YouTube minimum and recommended bitrate for the format', () => {
  // By hand from the YouTube Help table (Mbps): 1440p60 H.264 is 8 to 34,
  // AV1 or H.265 is 6 to 24; 1080p60 H.264 is 6 to 17. With a 10 Mbps upload at
  // 75% and 160 kbps audio the video gets 7,500 - 160 = 7,340 kbps: below 8,000
  // for 1440p60 in H.264, within 6,000 to 24,000 in AV1, within 6,000 to 17,000
  // for 1080p60, and above 6,000 recommended for 720p30 in AV1 (2 to 6).
  const y = run('streaming-bitrate-calculator', { platform: 'youtube', format: '1440p60', codec: 'h264' }).values;
  near(y.video.n, 7340); near(y.platformMin.n, 8000); near(y.platformRec.n, 34000); assert.equal(y.platformFit, 'below');
  const a = run('streaming-bitrate-calculator', { platform: 'youtube', format: '1440p60', codec: 'av1hevc' }).values;
  near(a.platformMin.n, 6000); near(a.platformRec.n, 24000); assert.equal(a.platformFit, 'within');
  assert.equal(run('streaming-bitrate-calculator', { platform: 'youtube', format: '1080p60' }).values.platformFit, 'within');
  const s = run('streaming-bitrate-calculator', { platform: 'youtube', format: '720p30', codec: 'av1hevc' }).values;
  near(s.platformRec.n, 6000); assert.equal(s.platformFit, 'above');
  // 4K at 60 fps in H.264 needs at least 14 Mbps: a 50 Mbps upload at 80% gives
  // 40,000 - 320 = 39,680 kbps, within 14,000 to 50,000.
  const k = run('streaming-bitrate-calculator', { upload: 50, share: 80, audio: 320, format: '2160p60', platform: 'youtube' }).values;
  near(k.platformMin.n, 14000); near(k.platformRec.n, 50000); assert.equal(k.platformFit, 'within');
  // No platform: no comparison, and the default result is unchanged.
  const d = run('streaming-bitrate-calculator').values;
  assert.equal(d.platformMin, null); assert.equal(d.platformFit, null); near(d.video.n, 7340);
});

test('streaming-bitrate-calculator: Twitch recommended bitrate and audio maximum', () => {
  // By hand from Twitch's Broadcasting Guidelines (kbps): 1080p60 6,000; 1080p30
  // and 720p60 4,500; 720p30 3,000; no figure above 1080p; audio 160 at most.
  // Default: 10 Mbps x 75% - 160 = 7,340 kbps, above 6,000 for 1080p60.
  const d = run('streaming-bitrate-calculator', { platform: 'twitch' }).values;
  near(d.twitchRec.n, 6000); assert.equal(d.twitchFit, 'twitchOver'); assert.equal(d.twitchAudio, null); assert.equal(d.platformMin, null);
  // 5 Mbps x 70% - 128 = 3,372 kbps: above 3,000 for 720p30, below 4,500 for 720p60.
  assert.equal(run('streaming-bitrate-calculator', { upload: 5, share: 70, audio: 128, format: '720p30', platform: 'twitch' }).values.twitchFit, 'twitchOver');
  const u = run('streaming-bitrate-calculator', { upload: 5, share: 70, audio: 128, format: '720p60', platform: 'twitch' }).values;
  near(u.twitchRec.n, 4500); assert.equal(u.twitchFit, 'twitchUnder');
  // 6 Mbps x 77% - 120 = 4,620 - 120 = 4,500 kbps: at the 1080p30 figure.
  assert.equal(run('streaming-bitrate-calculator', { upload: 6, share: 77, audio: 120, format: '1080p30', platform: 'twitch' }).values.twitchFit, 'twitchAt');
  // 1440p at 60 fps: the guidelines give no figure.
  const q = run('streaming-bitrate-calculator', { format: '1440p60', platform: 'twitch' }).values;
  assert.equal(q.twitchRec, null); assert.equal(q.twitchFit, 'twitchNone');
  // Audio above 160 kbps is flagged; YouTube and no comparison leave the Twitch fields empty.
  assert.equal(run('streaming-bitrate-calculator', { audio: 320, platform: 'twitch' }).values.twitchAudio, 'twitchAudioOver');
  const y = run('streaming-bitrate-calculator', { platform: 'youtube' }).values;
  assert.equal(y.twitchRec, null); assert.equal(y.twitchFit, null); assert.equal(y.twitchAudio, null);
});

test('reverberation-time-calculator: material presets from UFC 3-450-01 Table C-4', () => {
  // By hand: a 6 x 5 x 2.5 m room has a 30 m² floor and ceiling, 2 x 11 x 2.5
  // = 55 m² of walls, 115 m² in all and 75 m³. At 500 Hz heavy carpet on felt is
  // 0.57, smooth plaster on lath 0.06, gypsum board 0.05 (Table C-4), so
  // A = 17.1 + 1.8 + 2.75 = 21.65 m² and T = 0.16100 x 75 / 21.65 = 0.5577 s;
  // Eyring: 0.16100 x 75 / (115 x -ln(1 - 21.65 / 115)) = 12.075 / 23.9856 = 0.5034 s.
  const K = 0.161; // 24 ln(10) / 343.24 m/s, as the method states
  const v = run('reverberation-time-calculator', { length: 6, width: 5, height: 2.5, floorMat: 'carpetPad', ceilingMat: 'plasterLath', wallsMat: 'gypsum' }).values;
  near(v.absorption.n, 21.65, 1e-9);
  near(v.sabine.n, (K * 75) / 21.65, 1e-4);
  near(v.sabine.n, 0.5577, 1e-4);
  near(v.eyring.n, 0.5034, 1e-4);
  assert.deepEqual(v.rows.map((r) => [r.surface, r.alpha.n, r.absorption.n]), [['floor', 0.57, 30 * 0.57], ['ceiling', 0.06, 30 * 0.06], ['walls', 0.05, 55 * 0.05]]);
  // At 125 Hz the same room: 0.08, 0.14, 0.29: A = 2.4 + 4.2 + 15.95 = 22.55 m².
  near(run('reverberation-time-calculator', { length: 6, width: 5, height: 2.5, floorMat: 'carpetPad', ceilingMat: 'plasterLath', wallsMat: 'gypsum', band: '125' }).values.absorption.n, 22.55, 1e-9);
  // A typed coefficient still counts for a surface left on "Enter a coefficient":
  // floor 0.1 typed, ceiling plaster smooth on brick at 1 kHz 0.03, walls brick 0.04.
  // 6 x 5 x 3 m: 30 x 0.1 + 30 x 0.03 + 66 x 0.04 = 3 + 0.9 + 2.64 = 6.54 m².
  near(run('reverberation-time-calculator', { floor: 0.1, ceilingMat: 'plasterSmooth', wallsMat: 'brick', band: '1000' }).values.absorption.n, 6.54, 1e-9);
  // The default keeps the typed coefficients: 0.5963 s.
  near(run('reverberation-time-calculator').values.sabine.n, 0.5963, 1e-4);
});

test('antipode-calculator: start from a place, nearest listed city to the antipode', () => {
  const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));
  const t = engineToolBySlug('antipode-calculator');
  const at = (input) => runTool(t, { ...resolveDefaults(t, { today: '2026-12-26' }), ...input }, { places });
  // Second method: the spherical law of cosines on the same 6,371.0088 km sphere
  // (the tool uses the haversine form), over every listed city.
  const R = 6371.0088, rad = Math.PI / 180;
  const cosLaw = (a, b) => R * Math.acos(Math.min(1, Math.sin(a.lat * rad) * Math.sin(b.lat * rad) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos((b.lon - a.lon) * rad)));
  const closest = (p) => places.cities.reduce((best, c) => { const km = cosLaw(p, c); return !best || km < best.km ? { c, km } : best; }, null);
  // Madrid (the default, 40.4168, -3.7038): antipode -40.4168, 176.2962, nearest
  // listed city Wellington (NZ) at -41.287, 174.776 in the list, about 160 km away.
  const d = at({});
  assert.equal(d.values.latDms, '40° 25′ 0.5″ S');
  const m = closest({ lat: -40.4168, lon: 176.2962 });
  assert.equal(m.c.name, 'Wellington');
  near(d.values.nearest.km, m.km, 1e-6);
  assert.equal(d.values.nearestCity, `Wellington (NZ), ${Math.round(m.km)} km`);
  assert.equal(Math.round(m.km), 160);
  // Picking Shanghai (31.222, 121.458) gives -31.222, -58.542: Paraná (AR), 197 km.
  const sh = places.cities.find((c) => c.name === 'Shanghai');
  const s = at({ from: 'place', place: sh });
  near(s.values.latitude.n, -31.222); near(s.values.longitude.n, -58.542);
  const ps = closest({ lat: -31.222, lon: -58.542 });
  assert.equal(s.values.nearestCity, `${ps.c.name} (${ps.c.country}), ${Math.round(ps.km)} km`);
  assert.equal(ps.c.name, 'Paraná');
  // An airport works too: JFK (40.63945, -73.77932) has its antipode at
  // -40.63945, 106.22068, and the result matches typing those coordinates.
  const j = at({ from: 'place', place: places.get('JFK') });
  const typed = at({ lat: 40.63945, lon: -73.77932 });
  assert.equal(j.values.latDms, typed.values.latDms); assert.equal(j.values.nearestCity, typed.values.nearestCity);
  // Without the place index (the page before it loads) the antipode still shows.
  const none = runTool(t, resolveDefaults(t, { today: '2026-12-26' }));
  assert.equal(none.ok, true); assert.equal(none.values.nearestCity, null); assert.equal(none.values.lonDms, '176° 17′ 46.3″ E');
  // A place outside the globe is an error on the place field.
  assert.equal(runTool(t, { ...resolveDefaults(t, { today: '2026-12-26' }), from: 'place', place: { kind: 'point', name: 'X', lat: 95, lon: 0 } }).field, 'place');
});

test('moving-volume-calculator: smallest listed van or truck that holds the move', () => {
  // By hand: the default flat is 30 boxes of 0.08 m³ (2.4), a sofa 1.53, a bed
  // 1.6 and two wardrobes of 1.2: 7.93 m³, plus 15% = 9.1195 m³. The published
  // load volumes in m³ (x 0.028316846592): cargo van 246 ft³ = 6.966 m³ (too
  // small: 131%, 2 loads), 10 ft truck 402 ft³ = 11.383 m³: 9.1195 / 11.383 = 80%.
  const ft3 = 0.028316846592;
  const v = run('moving-volume-calculator').values;
  near(v.m3, 9.12, 1e-9);
  assert.equal(v.vehicle, 'truck10');
  assert.equal(v.vehicleFill, Math.round((9.1195 / (402 * ft3)) * 100));
  assert.equal(v.vehicleFill, 80);
  const van = v.vehicles.find((x) => x.vehicle === 'van');
  near(van.m3, 6.97, 1e-9); assert.equal(van.fill, 131); assert.equal(van.loads, 2);
  assert.deepEqual(v.vehicles.map((x) => x.vehicle), ['pickup', 'van', 'truck10', 'truck15', 'truck20', 'truck26', 'truck29']);
  // The three bedroom house: 80 boxes 6.4, two sofas 3.06, three beds 4.8,
  // three wardrobes 3.6 and a table 1.215: 19.075 m³ + 15% = 21.936 m³. A 15 ft
  // truck holds 764 ft³ = 21.634 m³ (just too small), a 20 ft truck 1,016 ft³ =
  // 28.770 m³: 76% full.
  const h = run('moving-volume-calculator', engineToolBySlug('moving-volume-calculator').examples.find((e) => e.id === 'house').input).values;
  assert.equal(h.vehicle, 'truck20'); assert.equal(h.vehicleFill, Math.round((21.93625 / (1016 * ft3)) * 100));
  assert.equal(h.vehicles.find((x) => x.vehicle === 'truck15').loads, 2);
  // Over 2,057 ft³ (58.25 m³) no listed truck holds it in one load.
  const big = run('moving-volume-calculator', { items: [{ label: 'Box', length: 100, width: 100, height: 100, qty: 60 }], packingPct: 0 }).values;
  assert.equal(big.vehicle, 'none'); assert.equal(big.vehicleFill, null);
  assert.equal(big.vehicles.find((x) => x.vehicle === 'truck29').loads, 2);
  // Existing outputs are unchanged.
  near(v.ft3, 322.1, 1e-9); assert.equal(v.container20, 27);
});

test('generator-wattage-calculator: typical appliances added from the cited list', () => {
  const t = engineToolBySlug('generator-wattage-calculator');
  const w = t.widgets.find((x) => x.kind === 'presetPicker');
  const p = (v) => w.presets.find((x) => x.value === v);
  // EWEB figures: refrigerator 700 W running + 2,200 W additional starting,
  // sump pump 1/2 hp 1,050 + 2,200, window air conditioner 3,250 + 3,950,
  // a 60 W bulb 60 + 0. Starting watts in a row are the totals.
  assert.deepEqual([p('fridge').running, p('fridge').starting], [700, 2900]);
  assert.deepEqual([p('sump12').running, p('sump12').starting], [1050, 3250]);
  assert.deepEqual([p('windowAc').running, p('windowAc').starting], [3250, 7200]);
  assert.deepEqual(presetRow(p('bulb60'), w.labels.bulb60), { name: 'Light bulb, 60 W', running: '60', starting: '60', qty: '1' });
  assert.equal(w.presets.length, 21);
  // By hand: refrigerator, sump pump 1/2 hp and four 60 W bulbs run at
  // 700 + 1,050 + 240 = 1,990 W; the largest extra surge is 2,200 W (both
  // motors), so the peak is 4,190 W and with a 20% reserve 5,028 W.
  const rows = [presetRow(p('fridge'), 'Refrigerator or freezer'), presetRow(p('sump12'), 'Sump pump, 1/2 hp'), { ...presetRow(p('bulb60'), 'Light bulb, 60 W'), qty: '4' }];
  const r = run('generator-wattage-calculator', { appliances: rows, margin: 20 }).values;
  near(r.running.n, 1990); near(r.peak.n, 4190); near(r.recommended.n, 5028);
  // The default list and its result are unchanged: 4,440 W.
  near(run('generator-wattage-calculator').values.recommended.n, 4440);
});

test('heating-cost-calculator: a comparison where the main system is cheapest shows a saving of 0, not -0', () => {
  // 10,000 kWh at 60% = 16,666.67 kWh x 0.10 = 1,666.6667, shown as 1,666.67;
  // the other system at 50% costs 2,000.00. The cheapest is the main system,
  // so the saving and its own difference are exactly 0 (plus zero), and the
  // other system's difference is 2,000.00 - 1,666.67 = 333.33.
  const v = run('heating-cost-calculator', { demandKwh: 10000, efficiencyPct: 60, price: 0.1, standing: 0, compare: [{ system: 'oil', efficiencyPct: 50, price: 0.1, standing: 0 }] }).values;
  assert.equal(v.cheapest, 'main');
  assert.ok(Object.is(v.saving, 0));
  assert.ok(Object.is(v.rows[0].diff, 0));
  near(v.rows[1].diff, 333.33, 1e-9);
});
