// Family bizcalc: engine values checked by hand against textbook and
// standard definitions (each test names its reference), plus the converter
// hubs added with it. Every worked answer on the pages is reproduced here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bzBondPrice, bzCapRate, bzGrm, bzLtv, bzNetEffectiveRent, bzCommission, bzStockProfit, bzStockAverage, bzPvifa,
  bzEbit, bzRatios, bzGdp, bzWacc, bzMovingAverage, bzElasticity, bzWinningPct, bzBatting, bzCyclingPower,
  bzCookedRice, bzTurkey, bzDogPregnancy, bzDogCalories, bzDogWater, bzRer, bzPaperWeight, bzGsmPerLb, bzMoneyWeight,
  bzWheelOffset, bzAgeDifference, bzYmd, bzLongAddition, bzTorus, BZ_NOTE_G,
} from '../lib/tools-engine/families/bizcalc/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/bizcalc/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { hubEngine } from '../lib/tools-engine/families/convert.js';
import { BIZCALC_HUB_SPECS } from '../lib/tools-engine/families/convert-specs/bizcalc.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { schemaField } from '../lib/tools-engine/core.js';

const cur = () => schemaField('currency', 'select', { label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }, { value: 'EUR', label: 'EUR' }] });
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2026-12-19' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test('bizcalc: 29 tools, ids BZ001 to BZ029, batch 20 on HOLD, art for each, money tools are simulations', () => {
  const tools = TOOLS(cur);
  assert.equal(tools.length, 29);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 29 }, (_, i) => `BZ${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD'); assert.equal(t.batch, 20);
    assert.ok(ART[t.slug]?.length === 2, t.slug);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, `${t.slug} method`);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, `${t.slug} limits`);
    assert.ok(t.examples.length >= 2 && t.examples.length <= 3, `${t.slug} examples`);
    // Money and rates of return are simulations; the currency is the reader's.
    if (t.category === 'finance') assert.equal(t.simulation, true, t.slug);
    const money = [t.output.headline, ...t.output.stats].some((o) => /^money/.test(o.format || ''));
    if (money) assert.ok(t.inputs.some((i) => i.name === 'currency'), t.slug);
  }
  for (const t of tools.filter((x) => x.family === 'pets')) {
    assert.equal(t.riskClass, 'health');
    assert.ok(t.limits.some((l) => /ask your vet/.test(l)), t.slug);
  }
});

// ---- Finance and real estate -------------------------------------------------------------

test('bond price: present value of coupons and face value (OpenStax Principles of Finance 10.2)', () => {
  // 1,000 face, 5% coupon, 6% yield, 10 years, semiannual: 25 x (1 - 1.03^-20) / 0.03 + 1,000 / 1.03^20.
  const r = bzBondPrice({ face: 1000, couponPct: 5, ytmPct: 6, years: 10, freq: '2' });
  assert.equal(r.values.price, 925.61);
  assert.equal(r.values.pvCoupons, 371.94); assert.equal(r.values.pvFace, 553.68);
  assert.equal(r.values.payments, 20); assert.equal(r.values.premium, -74.39);
  near(r.values.currentYieldPct, 50 / 925.6126 * 100, 1e-3);
  near(r.values.macaulay, 7.895, 1e-3); near(r.values.modified, 7.895 / 1.03, 1e-3);
  // Premium bond: 6% annual coupon at 4% for 5 years = 60 x 4.451822 + 1,000 x 0.821927 = 1,089.04.
  const p = bzBondPrice({ face: 1000, couponPct: 6, ytmPct: 4, years: 5, freq: '1' });
  assert.equal(p.values.price, 1089.04); near(p.values.macaulay, 4.4902, 1e-4);
  // Par bond: coupon = yield gives the face value; zero coupon: Macaulay duration = maturity.
  assert.equal(bzBondPrice({ face: 1000, couponPct: 5, ytmPct: 5, years: 7, freq: '2' }).values.price, 1000);
  assert.equal(bzBondPrice({ face: 1000, couponPct: 0, ytmPct: 4.5, years: 20, freq: '2' }).values.macaulay, 20);
  assert.deepEqual(code(bzBondPrice, { face: 1000, couponPct: 5, ytmPct: 6, years: 10, freq: '3' }), ['invalid_option', 'freq']);
});

test('cap rate and gross rent multiplier: NOI / value and price / gross rent', () => {
  assert.equal(bzCapRate({ find: 'rate', noi: 60000, value: 1000000 }).values.ratePct, 6);
  assert.equal(bzCapRate({ find: 'value', noi: 65000, ratePct: 6.5 }).values.value, 1000000);
  assert.equal(bzCapRate({ find: 'value', noi: 65000, ratePct: 6 }).values.value, 1083333.33);
  assert.equal(bzCapRate({ find: 'noi', value: 850000, ratePct: 7 }).values.noi, 59500);
  const g = bzGrm({ find: 'grm', price: 500000, annualRent: 50000 }).values;
  assert.equal(g.grm, 10); assert.equal(g.monthlyGrm, 120); assert.equal(g.grossYieldPct, 10);
  assert.equal(bzGrm({ find: 'price', annualRent: 36000, grm: 12 }).values.price, 432000);
  assert.equal(bzGrm({ find: 'rent', price: 300000, grm: 8 }).values.annualRent, 37500);
});

test('loan to value, net effective rent and commission', () => {
  const l = bzLtv({ value: 400000, loan: 320000, loan2: 20000, targetPct: 80 }).values;
  assert.deepEqual([l.ltvPct, l.cltvPct, l.equity, l.equityPct, l.maxLoan, l.room], [80, 85, 60000, 15, 320000, -20000]);
  // Net effective rent = (rent x term - concessions) / term.
  const n = bzNetEffectiveRent({ rent: 3000, termMonths: 12, freeMonths: 1, otherConcessions: 0 }).values;
  assert.equal(n.netMonthly, 2750); near(n.discountPct, 100 / 12, 1e-4);
  assert.equal(bzNetEffectiveRent({ rent: 25000, termMonths: 60, freeMonths: 4, otherConcessions: 50000 }).values.netMonthly, 22500);
  assert.deepEqual(code(bzNetEffectiveRent, { rent: 3000, termMonths: 12, freeMonths: 13, otherConcessions: 0 }), ['above_max', 'freeMonths']);
  const c = bzCommission({ price: 400000, ratePct: 5, listingSharePct: 50, agentSplitPct: 70, flatFee: 0 }).values;
  assert.deepEqual([c.commission, c.listingSide, c.buyerSide, c.listingAgent, c.listingBroker, c.sellerNet], [20000, 10000, 10000, 7000, 3000, 380000]);
  near(bzCommission({ price: 300000, ratePct: 1, listingSharePct: 100, agentSplitPct: 100, flatFee: 2000 }).values.effectivePct, 5000 / 3000, 1e-4);
});

test('stock profit and average cost', () => {
  const s = bzStockProfit({ shares: 100, buyPrice: 50, sellPrice: 65, buyFee: 5, sellFee: 5 }).values;
  assert.deepEqual([s.profit, s.cost, s.proceeds, s.breakEven], [1490, 5005, 6495, 50.1]);
  near(s.returnPct, 1490 / 5005 * 100, 1e-4);
  // Average cost is weighted by shares: 8,500 / 200 = 42.50, not the mean of the prices (40).
  const a = bzStockAverage({ lots: [{ shares: 100, price: 50 }, { shares: 50, price: 40 }, { shares: 50, price: 30 }], currentPrice: 45 }).values;
  assert.deepEqual([a.average, a.shares, a.cost, a.value, a.gain], [42.5, 200, 8500, 9000, 500]);
  near(a.gainPct, 500 / 8500 * 100, 1e-4);
  assert.equal(bzStockAverage({ lots: [{ shares: 30, price: 12.5 }, { shares: 70, price: 9.8 }], currentPrice: 0 }).values.gain, null);
});

test('PVIFA and FVIFA: textbook annuity factors (OpenStax Principles of Finance 8.2)', () => {
  // Factor tables: PVIFA(5%, 10) = 7.7217, FVIFA(5%, 10) = 12.5779, PVIF = 0.6139, FVIF = 1.6289.
  const r = bzPvifa({ ratePct: 5, periods: 10, timing: 'end', payment: 1000 }).values;
  near(r.pvifa, 7.7217, 1e-4); near(r.fvifa, 12.5779, 1e-4); near(r.pvif, 0.6139, 1e-4); near(r.fvif, 1.6289, 1e-4);
  assert.equal(r.pv, 7721.73);
  near(bzPvifa({ ratePct: 5, periods: 10, timing: 'begin', payment: 0 }).values.pvifa, 7.721735 * 1.05, 1e-5);
  assert.equal(bzPvifa({ ratePct: 0, periods: 12, timing: 'end', payment: 0 }).values.pvifa, 12);
});

test('EBIT, financial ratios and DuPont (OpenStax Principles of Finance ch. 5 and 6)', () => {
  const e = bzEbit({ revenue: 1000000, cogs: 600000, opex: 200000, da: 50000, interest: 20000, tax: 30000, otherIncome: 0 }).values;
  assert.deepEqual([e.gross, e.ebitda, e.ebit, e.ebt, e.net, e.ebitMarginPct], [400000, 200000, 150000, 130000, 100000, 15]);
  const i = { currentAssets: 500000, inventory: 150000, cash: 100000, currentLiabilities: 250000, totalAssets: 2000000, totalLiabilities: 1200000, revenue: 3000000, cogs: 1800000, ebit: 400000, interest: 50000, netIncome: 240000 };
  const r = bzRatios(i).values;
  assert.deepEqual([r.currentRatio, r.quickRatio, r.cashRatio, r.debtToEquity, r.debtRatioPct, r.equityMultiplier, r.interestCoverage], [2, 1.4, 0.4, 1.5, 60, 2.5, 8]);
  assert.deepEqual([r.netMarginPct, r.roaPct, r.roePct, r.assetTurnover, r.inventoryTurnover], [8, 12, 30, 1.5, 12]);
  near(r.roePct, r.netMarginPct * r.assetTurnover * r.equityMultiplier, 1e-9); // DuPont identity
  assert.deepEqual(code(bzRatios, { ...i, inventory: 600000 }), ['above_max', 'inventory']);
});

test('GDP by the expenditure approach and WACC', () => {
  // GDP = C + I + G + (X - M) (OpenStax Principles of Macroeconomics 6.1; BEA NIPA primer).
  const g = bzGdp({ consumption: 14000, investment: 4000, government: 3500, exports: 2500, imports: 3000, population: 330 }).values;
  assert.equal(g.gdp, 21000); assert.equal(g.netExports, -500); assert.equal(g.perCapita, 63.64);
  near(g.consumptionPct, 200 / 3, 1e-4); near(g.netExportsPct, -500 / 210, 1e-3);
  // WACC = E/V Re + D/V Rd (1 - T) = 0.6 x 10 + 0.4 x 6 x 0.75 = 7.8%.
  const w = bzWacc({ equity: 600, debt: 400, preferred: 0, costEquityPct: 10, costDebtPct: 6, costPreferredPct: 0, taxPct: 25 }).values;
  assert.deepEqual([w.waccPct, w.afterTaxDebtPct, w.weightEquityPct, w.taxShieldPct], [7.8, 4.5, 60, 0.6]);
  assert.deepEqual(code(bzWacc, { equity: 0, debt: 0, preferred: 0, costEquityPct: 10, costDebtPct: 6, costPreferredPct: 0, taxPct: 25 }), ['division_by_zero', 'equity']);
});

test('moving averages: simple and exponential (NIST/SEMATECH e-Handbook 6.4.2.1 and 6.4.3.1)', () => {
  const r = bzMovingAverage({ numbers: '22, 24, 23, 26, 28, 27, 29, 31', window: 4 }).values;
  assert.equal(r.sma, 28.75); assert.equal(r.alpha, 0.4); assert.equal(r.averages, 5);
  // EMA from the first SMA 23.75: 25.45, 26.07, 27.242, 28.7452.
  near(r.ema, 28.7452, 1e-4);
  assert.deepEqual(code(bzMovingAverage, { numbers: '1 2 3', window: 4 }), ['above_max', 'window']);
});

test('price elasticity of demand, midpoint method (OpenStax Principles of Economics 3e 5.1)', () => {
  const e = bzElasticity({ p1: 10, p2: 12, q1: 100, q2: 80 }).values;
  near(e.elasticity, (-20 / 90) / (2 / 11), 1e-4); assert.equal(e.revenue2, 960); assert.match(e.kind, /^Elastic/);
  near(bzElasticity({ p1: 2, p2: 2.5, q1: 1000, q2: 950 }).values.elasticity, -0.2308, 1e-4);
  assert.deepEqual(code(bzElasticity, { p1: 10, p2: 10, q1: 100, q2: 80 }), ['division_by_zero', 'p2']);
});

// ---- Sports, food, pets ----------------------------------------------------------------------

test('winning percentage, games behind and batting statistics (MLB glossary, NFL tie rule)', () => {
  const w = bzWinningPct({ wins: 10, losses: 6, ties: 1, tieMode: 'half', leaderWins: 12, leaderLosses: 5 }).values;
  assert.equal(w.decimal, '.618'); assert.equal(w.gamesBehind, 1.5); near(w.pct, 10.5 / 17 * 100, 1e-4);
  assert.equal(bzWinningPct({ wins: 95, losses: 67, ties: 0, tieMode: 'half', leaderWins: 0, leaderLosses: 0 }).values.decimal, '.586');
  assert.equal(bzWinningPct({ wins: 8, losses: 4, ties: 2, tieMode: 'ignore', leaderWins: 0, leaderLosses: 0 }).values.decimal, '.667');
  const b = bzBatting({ atBats: 500, hits: 150, doubles: 30, triples: 5, homeRuns: 20, walks: 60, hitByPitch: 5, sacFlies: 5 }).values;
  assert.deepEqual([b.avgText, b.obpText, b.slgText, b.opsText, b.totalBases, b.singles], ['.300', '.377', '.500', '.877', 250, 95]);
  assert.deepEqual(code(bzBatting, { atBats: 10, hits: 11, doubles: 0, triples: 0, homeRuns: 0, walks: 0, hitByPitch: 0, sacFlies: 0 }), ['above_max', 'hits']);
});

test('cycling power: rolling, gravity and aerodynamic drag (Martin et al. 1998)', () => {
  // 30 km/h flat: v = 8.3333 m/s; rolling = 84 x 9.80665 x 0.005 x v = 34.32 W;
  // aero = 0.5 x 1.225 x 0.32 x v³ = 113.43 W; pedals = 147.75 / 0.977 = 151.23 W.
  const r = bzCyclingPower({ mode: 'power', speedKmh: 30, riderKg: 75, bikeKg: 9, gradePct: 0, windKmh: 0, crr: 0.005, cda: 0.32, rho: 1.225, efficiencyPct: 97.7 }).values;
  near(r.rollingW, 34.3, 0.05); near(r.aeroW, 113.4, 0.05); near(r.powerW, 151.2, 0.05);
  // The speed solver inverts the power model.
  const s = bzCyclingPower({ mode: 'speed', powerW: 250, riderKg: 75, bikeKg: 9, gradePct: 5, windKmh: 0, crr: 0.005, cda: 0.32, rho: 1.225, efficiencyPct: 97.7 }).values;
  near(s.speedKmh, 17.61, 0.01);
  near(bzCyclingPower({ mode: 'power', speedKmh: s.speedKmh, riderKg: 75, bikeKg: 9, gradePct: 5, windKmh: 0, crr: 0.005, cda: 0.32, rho: 1.225, efficiencyPct: 97.7 }).values.powerW, 250, 0.5);
});

test('cooked rice (USA Rice 1:2:3) and turkey size and thawing (USDA FSIS)', () => {
  const r = bzCookedRice({ mode: 'people', people: 6, cookedPerPerson: 1, yieldRatio: 3, waterRatio: 2 }).values;
  assert.deepEqual([r.dryCups, r.waterCups, r.cookedCups, r.dryMl, r.halfCupServings], [2, 4, 6, 473, 12]);
  const t = bzTurkey({ guests: 12, kind: 'whole', perPersonLb: 1, leftoversPct: 0 }).values;
  assert.deepEqual([t.lb.n, t.kg.n, t.fridgeDays, t.coldWaterHours], [12, 5.44, 3, 6]);
  const l = bzTurkey({ guests: 12, kind: 'whole', perPersonLb: 1, leftoversPct: 50 }).values;
  assert.deepEqual([l.lb.n, l.fridgeDays, l.coldWaterHours], [18, 5, 9]);
});

test('dog pregnancy: 63 days from mating or ovulation, 65 from the LH peak (Concannon 2011)', () => {
  const r = bzDogPregnancy({ date: '2026-11-01', basis: 'mating', today: '2026-12-19' }).values;
  assert.deepEqual([r.due, r.from, r.to, r.elapsed, r.toGo], ['2027-01-03', '2026-12-28', '2027-01-12', 48, 15]);
  assert.deepEqual(r.weeksDays, [6, 6]);
  assert.equal(bzDogPregnancy({ date: '2026-10-20', basis: 'lh', today: '2026-12-19' }).values.due, '2026-12-24');
  assert.deepEqual(code(bzDogPregnancy, { date: '2026-12-20', basis: 'mating', today: '2026-12-19' }), ['end_before_start', 'date']);
});

test('dog energy and water: RER = 70 x kg^0.75 (Ohio State VMC), about 1 ml per kcal (NRC 2006)', () => {
  near(bzRer(20), 70 * 20 ** 0.75, 1e-9);
  const c = bzDogCalories({ weight: 20, unit: 'kg', stage: 'neutered', kcalPerCup: 350 }).values;
  assert.deepEqual([c.rer, c.kcal, c.cups], [662, 1059, 3.03]);
  assert.equal(bzDogCalories({ weight: 10, unit: 'kg', stage: 'neutered', kcalPerCup: 0 }).values.kcal, 630);
  const w = bzDogWater({ weight: 20, unit: 'kg', stage: 'neutered' }).values;
  assert.deepEqual([w.ml, w.mlPerKg, w.limitMl], [1059, 53, 2000]);
});

// ---- Everyday -------------------------------------------------------------------------------------

test('paper weight: basis weights over 500 sheets of the basis size (TAPPI T 410, NIST SP 811)', () => {
  // 1 lb bond = 453.59237 g / (500 x 17 x 22 in² x 0.00064516 m²/in²) = 3.7597 g/m².
  near(bzGsmPerLb('bond'), 3.7597, 1e-4); near(bzGsmPerLb('text'), 1.4801, 1e-4); near(bzGsmPerLb('cover'), 2.7041, 1e-4);
  const r = bzPaperWeight({ value: 20, from: 'bond', sheet: 'letter', sheets: 500 }).values;
  assert.equal(r.gsm.n, 75.2); assert.equal(r.text.n, 50.8); assert.equal(r.totalKg, 2.268);
  assert.equal(bzPaperWeight({ value: 80, from: 'gsm', sheet: 'a4', sheets: 500 }).values.bond.n, 21.3);
  assert.equal(bzPaperWeight({ value: 65, from: 'cover', sheet: 'letter', sheets: 1 }).values.gsm.n, 175.8);
});

test('money weight: 3.52 oz per strap of 100 notes (Federal Reserve) and US Mint coin weights', () => {
  near(BZ_NOTE_G, 0.997903, 1e-6);
  const r = bzMoneyWeight({ amount: 1000000, piece: '100' }).values;
  assert.equal(r.count, 10000); assert.equal(r.kg.n, 9.979); assert.equal(r.lb.n, 22);
  const q = bzMoneyWeight({ amount: 10, piece: 'quarter' }).values;
  assert.equal(q.count, 40); assert.equal(q.g.n, 226.8);
});

test('wheel offset, age difference, long addition, torus', () => {
  const w = bzWheelOffset({ width1: 8, offset1: 45, width2: 9, offset2: 35 }).values;
  assert.deepEqual([w.innerChange, w.outerChange, w.trackChange], [2.7, 22.7, 45.4]);
  assert.deepEqual(bzYmd('1990-03-15', '1994-07-30'), [4, 4, 15]);
  const a = bzAgeDifference({ birth1: '1990-03-15', birth2: '1994-07-30', today: '2026-12-19' }).values;
  assert.deepEqual([a.days, a.twiceDate, a.ratio], [1598, '1998-12-14', 1.135]);
  assert.deepEqual(a.ageOlder, [36, 9, 4]);
  const l = bzLongAddition({ numbers: '4587 + 2965 + 318' }).values;
  assert.equal(l.sum, '7,870'); assert.equal(l.carries, 3);
  assert.equal(bzLongAddition({ numbers: '12.5 + 3.75 + 0.125' }).values.sum, '16.375');
  assert.deepEqual(code(bzLongAddition, { numbers: '7' }), ['too_few_items', 'numbers']);
  // Pappus: V = 2π²Rr², A = 4π²Rr (OpenStax Calculus Volume 1, 6.6).
  const t = bzTorus({ input: 'radii', major: 10, minor: 3, unit: 'cm' }).values;
  near(t.volume.n, 180 * Math.PI ** 2, 1e-9); near(t.area.n, 120 * Math.PI ** 2, 1e-9);
  const d = bzTorus({ input: 'diameters', major: 10, minor: 4, unit: 'cm' }).values;
  assert.deepEqual([d.R.n, d.r.n], [3.5, 1.5]);
  assert.deepEqual(code(bzTorus, { input: 'radii', major: 3, minor: 4, unit: 'cm' }), ['above_max', 'minor']);
});

test('every page answer is reproduced by its example', () => {
  assert.equal(runEx('bond-price-calculator', 'discount').values.price, 925.61);
  assert.equal(runEx('cap-rate-calculator', 'value').values.value, 1000000);
  assert.equal(runEx('gross-rent-multiplier-calculator', 'price').values.price, 432000);
  assert.equal(runEx('loan-to-value-calculator', 'heloc').values.cltvPct, 85);
  assert.equal(runEx('net-effective-rent-calculator', 'office').values.netMonthly, 22500);
  assert.equal(runEx('real-estate-commission-calculator', 'sale').values.listingAgent, 7000);
  assert.equal(runEx('stock-profit-calculator', 'gain').values.profit, 1490);
  assert.equal(runEx('stock-average-calculator', 'average-down').values.average, 42.5);
  assert.equal(runEx('pvifa-calculator', 'due').values.pvifa, 8.107822);
  assert.equal(runEx('ebit-calculator', 'company').values.ebit, 150000);
  assert.equal(runEx('financial-ratios-calculator', 'company').values.roePct, 30);
  assert.equal(runEx('gdp-calculator', 'country').values.gdp, 21000);
  assert.equal(runEx('wacc-calculator', 'textbook').values.waccPct, 7.8);
  assert.equal(runEx('moving-average-calculator', 'prices').values.sma, 28.75);
  near(runEx('elasticity-calculator', 'elastic').values.elasticity, -1.22, 0.005);
  assert.equal(runEx('winning-percentage-calculator', 'baseball').values.decimal, '.586');
  assert.equal(runEx('batting-average-calculator', 'season').values.opsText, '.877');
  assert.equal(runEx('cycling-power-calculator', 'flat').values.powerW, 151.2);
  near(runEx('cycling-power-calculator', 'climb').values.gravityW, 201, 0.5);
  assert.equal(runEx('cooked-rice-calculator', 'dinner').values.waterMl, 946);
  assert.equal(runEx('turkey-size-calculator', 'leftovers').values.lb.n, 18);
  assert.equal(runEx('dog-pregnancy-calculator', 'mating').values.due, '2027-01-03');
  assert.equal(runEx('dog-calorie-calculator', 'small').values.kcal, 630);
  assert.equal(runEx('dog-water-intake-calculator', 'adult').values.limitMl, 2000);
  assert.equal(runEx('paper-weight-calculator', 'bond').values.totalLb, 5);
  assert.equal(runEx('money-weight-calculator', 'million').values.count, 10000);
  assert.equal(runEx('wheel-offset-calculator', 'wider').values.inner2, 149.3);
  assert.deepEqual(runEx('age-difference-calculator', 'couple').values.ageYounger, [32, 4, 19]);
  assert.equal(runEx('long-addition-calculator', 'three').values.sum, '7,870');
  near(runEx('torus-calculator', 'radii').values.volume.n, 1776.53, 0.005);
});

// ---- Converter hubs -----------------------------------------------------------------------------

test('batch 20 converter hubs: registered, examples and reference values', () => {
  for (const spec of BIZCALC_HUB_SPECS) {
    assert.equal(ENGINE_TOOLS.filter((t) => t.slug === spec.slug).length, 1, spec.slug);
    for (const [, , value, from, to] of spec.examples) assert.ok(Number.isFinite(hubEngine(spec.dim)({ value, from, to }).values.headline.n), spec.slug);
  }
  const h = (dim, value, from, to) => hubEngine(dim)({ value, from, to }).values.headline.n;
  near(h('angularSpeed', 3000, 'rpm', 'rads'), 100 * Math.PI, 1e-9); // 1 rev = 2π rad
  near(h('angularSpeed', 45, 'rpm', 'degs'), 270, 1e-9);
  near(h('frequency', 60, 'hz', 'cpm'), 3600, 1e-9);
  near(h('current', 1, 'aba', 'a'), 10, 1e-12); // NIST SP 811 B: abampere = 10 A
  near(h('current', 1, 'stata', 'a'), 3.335641e-10, 1e-16); // statampere = 3.335641 E-10 A
  near(h('charge', 3000, 'mah', 'c'), 10800, 1e-9);
  near(h('charge', 1, 'c', 'e') / 1e18, 6.241509074, 1e-9); // 1 / 1.602176634e-19 (CODATA, exact e)
  near(h('voltage', 1, 'statv', 'v'), 299.792458, 1e-9);
  near(h('voltage', 1, 'abv', 'v'), 1e-8, 1e-20);
  near(h('illuminance', 1, 'fc', 'lx'), 10.76391042, 1e-8); // NIST SP 811 B: footcandle = 1.076391 E+01 lx
  near(h('illuminance', 1, 'ph', 'lx'), 1e4, 1e-9);
  near(h('dataRate', 100, 'mbps', 'mbyps'), 12.5, 1e-12);
  near(h('dataRate', 100, 'mbps', 'mibyps'), 1e8 / 8 / 1048576, 1e-12); // IEC 80000-13: Mi = 2^20
});
