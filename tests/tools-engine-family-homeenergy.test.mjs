// Family homeenergy: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heSolarPanels, heInsulation, heGrout, heLumber, heShiplap, heLedSavings } from '../lib/tools-engine/families/homeenergy/engines.js';
import { TOOLS } from '../lib/tools-engine/families/homeenergy/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (c, field) => (e) => e.code === c && e.field === field;
const currency = () => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }] });
const tool = (slug) => TOOLS(currency).find((t) => t.slug === slug);

test('solar: 10,000 kWh a year, 4.5 sun hours, 14% losses, 400 W panels', () => {
  // 1 kW: 4.5 x 365 x 0.86 = 1,412.55 kWh; 10,000 / 1,412.55 = 7.079 kW; 7,079 / 400 = 17.7 -> 18 panels
  // 18 x 400 = 7.2 kW x 1,412.55 = 10,170.4 kWh; 18 x 1.95 = 35.1 m² = 377.8 ft²
  const v = heSolarPanels({ usage: 10000 }).values;
  assert.equal(v.panels, 18);
  assert.deepEqual([v.kwNeeded, v.kw, v.output, v.perKw], [{ n: 7.08, u: 'kW' }, { n: 7.2, u: 'kW' }, { n: 10170, u: 'kWh a year' }, { n: 1412.6, u: 'kWh per kW a year' }]);
  assert.deepEqual([v.roof, v.roofAlt, v.coverage, v.monthly.n, v.daily.n], [{ n: 35.1, u: 'm²' }, { n: 378, u: 'ft²' }, 101.7, 848, 27.9]);
  assert.deepEqual([v.cost, v.savings, v.payback], [null, null, null]);
  // table at 3 sun hours: 3 x 365 x 0.86 = 941.7; 10,000 / 941.7 = 10.62 kW -> 26.55 -> 27 panels
  assert.deepEqual(v.rows[0], { sun: 3, kwNeeded: 10.62, panels: 27, output: 10170 });
  assert.equal(v.rows.length, 8);
});

test('solar: monthly use, US roof area, cost and payback', () => {
  // 900 x 12 = 10,800 kWh; 1 kW: 5.5 x 365 x 0.86 = 1,726.45; 6.256 kW -> 15.64 -> 16 panels = 6.4 kW
  // output 6.4 x 1,726.45 = 11,049.3; cost 6,400 x 2.8 = 17,920; savings min(11,049, 10,800) x 0.16 = 1,728; payback 10.37
  const v = heSolarPanels({ unit: 'us', period: 'month', usage: 900, sunHours: 5.5, panelArea: 21, costPerWatt: 2.8, price: 0.16 }).values;
  assert.deepEqual([v.panels, v.kw.n, v.output.n, v.annual.n], [16, 6.4, 11049, 10800]);
  assert.deepEqual([v.roof, v.roofAlt], [{ n: 336, u: 'ft²' }, { n: 31.2, u: 'm²' }]);
  assert.deepEqual([v.cost, v.savings, v.payback], [17920, 1728, 10.4]);
});

test('solar: no losses and bad input', () => {
  // 1 kW at 5 h and 0% losses: 1,825 kWh; 1,825 kWh of use needs exactly 1 kW = 2.5 -> 3 panels of 400 W
  assert.equal(heSolarPanels({ usage: 1825, sunHours: 5, lossesPct: 0 }).values.panels, 3);
  assert.equal(heSolarPanels({ usage: 1, sunHours: 12 }).values.panels, 1, 'at least one panel');
  assert.throws(() => heSolarPanels({ usage: 0 }), code('below_min', 'usage'));
  assert.throws(() => heSolarPanels({ usage: 5000, sunHours: 0.4 }), code('below_min', 'sunHours'));
  assert.throws(() => heSolarPanels({ usage: 5000, lossesPct: 51 }), code('above_max', 'lossesPct'));
  assert.throws(() => heSolarPanels({ usage: 5000, period: 'week' }), code('invalid_option', 'period'));
  assert.throws(() => heSolarPanels({ unit: 'imperial', usage: 5000 }), code('invalid_option', 'unit'));
  assert.throws(() => heSolarPanels({}), code('required', 'usage'));
});

test('insulation: R-38 attic with fiberglass, US', () => {
  // 38 / 3.2 = 11.875 in = 301.6 mm; packs: 1,000 x 1.05 / 40 = 26.25 -> 27; 1,000 x 11.875 / 12 = 989.6 ft³
  // RSI 38 x 0.1761102 = 6.692; U = 0.1494 W/m²K; US U = 1 / 38 = 0.0263
  const v = heInsulation({ area: 1000, rValue: 38, coverage: 40 }).values;
  assert.deepEqual([v.thickness, v.thicknessAlt, v.units, v.layers], [{ n: 11.88, u: 'in' }, { n: 302, u: 'mm' }, 27, null]);
  assert.deepEqual([v.volume, v.rUs, v.rsi, v.uSi, v.uUs], [{ n: 989.6, u: 'ft³' }, 38, 6.69, 0.149, 0.0263]);
  // λ = 0.0254 / (3.2 x 0.1761102) = 0.04507
  assert.deepEqual([v.rPerInch, v.lambda, v.cost], [3.2, 0.0451, null]);
  // table: closed cell 38 / 6.5 = 5.846 in; XPS 38 / 5 = 7.6 in
  assert.deepEqual(v.rows.find((r) => r.material === 'closedCell'), { material: 'closedCell', rPerInch: 6.5, lambda: 0.022, thickness: { n: 5.85, u: 'in' } });
  assert.deepEqual(v.rows.find((r) => r.material === 'xps').thickness, { n: 7.6, u: 'in' });
});

test('insulation: top up, U-value target, metric boards in layers, custom λ, price', () => {
  // R-49 - R-19 = R-30 of cellulose: 30 / 3.5 = 8.571 in; 1,260 / 50 = 25.2 -> 26 bags
  const t = heInsulation({ area: 1200, rValue: 49, existingR: 19, material: 'cellulose', coverage: 50, price: 12 }).values;
  assert.deepEqual([t.thickness, t.units, t.cost, t.rUs], [{ n: 8.57, u: 'in' }, 26, 312, 49]);
  // metric wall 10 x 2.5 m to U 0.25: RSI 4 = US R 22.713; XPS 22.713 / 5 = 4.543 in = 115.4 mm
  // layers of 100 mm: 2; boards 25 x 1.05 / 0.72 = 36.46 -> 37 x 2 = 74
  const w = heInsulation({ unit: 'metric', areaMode: 'dims', length: 10, height: 2.5, target: 'u', uValue: 0.25, material: 'xps', coverage: 0.72, unitThickness: 100 }).values;
  assert.deepEqual([w.thickness, w.thicknessAlt, w.layers, w.units, w.rsi, w.uSi], [{ n: 115, u: 'mm' }, { n: 4.54, u: 'in' }, 2, 74, 4, 0.25]);
  assert.deepEqual([w.area, w.volume], [{ n: 25, u: 'm²' }, { n: 2.88, u: 'm³' }]);
  // custom λ 0.032: RSI 5 x 0.032 = 0.16 m = 160 mm
  const c = heInsulation({ unit: 'metric', area: 50, rValue: 5, coverage: 5, custom: 0.032 }).values;
  assert.deepEqual([c.thickness, c.lambda], [{ n: 160, u: 'mm' }, 0.032]);
  // custom R per inch in US: R-20 at 5 per inch = 4 in
  assert.deepEqual(heInsulation({ area: 100, rValue: 20, coverage: 32, custom: 5 }).values.thickness, { n: 4, u: 'in' });
});

test('insulation: target already met and bad input', () => {
  const v = heInsulation({ area: 500, rValue: 30, existingR: 38, coverage: 40, unitThickness: 3.5 }).values;
  assert.deepEqual([v.thickness, v.units, v.layers], [{ n: 0, u: 'in' }, 0, 0]);
  assert.throws(() => heInsulation({ area: 0, rValue: 38, coverage: 40 }), code('below_min', 'area'));
  assert.throws(() => heInsulation({ areaMode: 'dims', length: 10, height: 0, rValue: 38, coverage: 40 }), code('below_min', 'height'));
  assert.throws(() => heInsulation({ area: 100, rValue: 101, coverage: 40 }), code('above_max', 'rValue'));
  assert.throws(() => heInsulation({ area: 100, target: 'u', uValue: 0, coverage: 40 }), code('below_min', 'uValue'));
  assert.throws(() => heInsulation({ area: 100, rValue: 38, coverage: 0 }), code('below_min', 'coverage'));
  assert.throws(() => heInsulation({ area: 100, rValue: 38, coverage: 40, material: 'straw' }), code('invalid_option', 'material'));
});

test('grout: 300 x 300 x 8 mm tiles, 3 mm joints, 10 m²', () => {
  // 600 / 90,000 x 3 x 8 = 0.16 L/m² x 1.6 = 0.256 kg/m²; x 10 = 2.56 kg; x 1.1 = 2.816 kg = 6.21 lb -> 1 bag of 5 kg
  const v = heGrout({ area: 10, tileLength: 300, tileWidth: 300, tileThickness: 8, joint: 3, bagSize: 5 }).values;
  assert.deepEqual([v.total, v.kg, v.lb, v.bags, v.net, v.kgPerM2], [{ n: 2.82, u: 'kg' }, 2.82, 6.2, 1, { n: 2.56, u: 'kg' }, 0.256]);
  // 0.16 x 10 x 1.1 = 1.76 L; joints 6.667 m/m² x 10 = 66.7 m; 0.256 x 0.0929 x 100 / 0.4536 = 5.24 lb per 100 ft²
  assert.deepEqual([v.litres, v.jointLength, v.lbPer100], [1.76, { n: 66.7, u: 'm' }, 5.24]);
  assert.deepEqual(v.steps.map((s) => s.value.n), [6.667, 0.16, 0.256, 10, 2.56, 2.82, 1]);
});

test('grout: US 12 x 24 in porcelain and a metric wall with small bags', () => {
  // 609.6 + 304.8 = 914.4 / 185,806 = 0.0049213 /mm; x 1.5875 x 9.525 x 1.6 = 0.11906 kg/m²
  // 200 ft² = 18.581 m² -> 2.212 kg x 1.1 = 2.434 kg = 5.37 lb -> 1 bag of 10 lb
  const u = heGrout({ unit: 'us', area: 200, tileLength: 24, tileWidth: 12, tileThickness: 0.375, joint: 0.0625, bagSize: 10 }).values;
  assert.deepEqual([u.total, u.kg, u.bags, u.kgPerM2, u.jointLength], [{ n: 5.4, u: 'lb' }, 2.43, 1, 0.119, { n: 300, u: 'ft' }]);
  // 300 / 20,000 x 2 x 7 x 1.6 = 0.336 kg/m² x 6 = 2.016 x 1.1 = 2.2176 kg -> 2 bags of 2 kg
  const m = heGrout({ area: 6, tileLength: 200, tileWidth: 100, tileThickness: 7, joint: 2, bagSize: 2 }).values;
  assert.deepEqual([m.total.n, m.bags, m.kgPerM2], [2.22, 2, 0.336]);
});

test('grout: bad input', () => {
  const ok = { area: 10, tileLength: 300, tileWidth: 300, tileThickness: 8, joint: 3, bagSize: 5 };
  assert.throws(() => heGrout({ ...ok, joint: 0 }), code('below_min', 'joint'));
  assert.throws(() => heGrout({ ...ok, density: 3.5 }), code('above_max', 'density'));
  assert.throws(() => heGrout({ ...ok, tileWidth: 2001 }), code('above_max', 'tileWidth'));
  assert.throws(() => heGrout({ ...ok, wastePct: 60 }), code('above_max', 'wastePct'));
  assert.throws(() => heGrout({ ...ok, bagSize: undefined }), code('required', 'bagSize'));
});

test('lumber: cover a 12 x 10 ft area with 1 x 6 boards', () => {
  // rows (120 + 0.125) / 5.625 = 21.36 -> 22; 22 x 12 = 264 ft; x 1.1 = 290.4 ft / 8 = 36.3 -> 37 boards
  // board feet 37 x 0.75 x 5.5 x 8 / 12 = 101.75; 290.4 ft = 88.51 m
  const v = heLumber({ length: 12, width: 10, boardWidth: 5.5, thickness: 0.75, gap: 0.125, boardLength: 8 }).values;
  assert.deepEqual([v.boards, v.rows, v.linear, v.order, v.orderAlt], [37, 22, { n: 264, u: 'ft' }, { n: 290.4, u: 'ft' }, { n: 88.51, u: 'm' }]);
  assert.deepEqual([v.area, v.boardFeet, v.m3, v.cost], [{ n: 120, u: 'ft²' }, 101.75, 0.2401, null]);
  assert.deepEqual(v.steps.map((s) => s.step), ['rowsArea', 'linear', 'order', 'boards', 'boardFeet']);
});

test('lumber: rails end to end, metric cladding with exact rows, bad input', () => {
  // 100 ft x 3 rails = 300 ft x 1.05 = 315 / 8 = 39.4 -> 40 boards x 4.5 = 180; 40 x 1.5 x 3.5 x 8 / 12 = 140 bf
  const r = heLumber({ mode: 'run', length: 100, width: 10, courses: 3, boardWidth: 3.5, thickness: 1.5, gap: 0, boardLength: 8, wastePct: 5, price: 4.5 }).values;
  assert.deepEqual([r.boards, r.rows, r.order.n, r.boardFeet, r.cost, r.area], [40, 3, 315, 140, 180, null]);
  // 2.4 m / 0.12 m = exactly 20 rows (no float noise); 20 x 6 = 120 m x 1.1 = 132 / 4.8 = 27.5 -> 28 boards x 7 = 196
  const m = heLumber({ unit: 'metric', length: 6, width: 2.4, boardWidth: 120, thickness: 18, gap: 0, boardLength: 4.8, price: 7 }).values;
  assert.deepEqual([m.rows, m.linear, m.order, m.boards, m.cost, m.area], [20, { n: 120, u: 'm' }, { n: 132, u: 'm' }, 28, 196, { n: 14.4, u: 'm²' }]);
  const ok = { length: 12, width: 10, boardWidth: 5.5, thickness: 0.75, boardLength: 8 };
  assert.throws(() => heLumber({ ...ok, boardLength: 0 }), code('below_min', 'boardLength'));
  assert.throws(() => heLumber({ ...ok, courses: 1.5 }), code('required', 'courses'));
  assert.throws(() => heLumber({ ...ok, mode: 'volume' }), code('invalid_option', 'mode'));
  assert.throws(() => heLumber({ ...ok, gap: -1 }), code('below_min', 'gap'));
});

test('shiplap: 12 x 8 ft wall with a window', () => {
  // 96 - 12 = 84 ft²; exposed 5 in; 84 / (5 / 12) = 201.6 ft x 1.1 = 221.76 / 8 = 27.72 -> 28; rows 96 / 5 = 19.2 -> 20
  const v = heShiplap({ wallWidth: 12, wallHeight: 8, windows: 1, windowWidth: 3, windowHeight: 4, doorWidth: 3, doorHeight: 6.67, boardWidth: 5.5, overlap: 0.5, boardLength: 8 }).values;
  assert.deepEqual([v.boards, v.linear, v.order, v.rowsPerWall], [28, { n: 201.6, u: 'ft' }, { n: 221.8, u: 'ft' }, 20]);
  assert.deepEqual([v.net, v.gross, v.openings, v.exposed, v.netAlt, v.cost], [{ n: 84, u: 'ft²' }, { n: 96, u: 'ft²' }, { n: 12, u: 'ft²' }, { n: 5, u: 'in' }, { n: 7.8, u: 'm²' }, null]);
});

test('shiplap: two walls with a door, metric, price, bad input', () => {
  // 2 x 14 x 9 = 252; door 3 x 6.67 = 20.01, windows 2 x 12 = 24: net 207.99 ft²
  // exposed 6.75 in: 207.99 / 0.5625 = 369.76 ft x 1.1 = 406.7 / 12 = 33.9 -> 34 boards x 18 = 612; rows 108 / 6.75 = 16
  const r = heShiplap({ wallWidth: 14, wallHeight: 9, walls: 2, doors: 1, doorWidth: 3, doorHeight: 6.67, windows: 2, windowWidth: 3, windowHeight: 4, boardWidth: 7.25, overlap: 0.5, boardLength: 12, price: 18 }).values;
  assert.deepEqual([r.boards, r.linear.n, r.order.n, r.rowsPerWall, r.cost, r.openings.n], [34, 369.8, 406.7, 16, 612, 44]);
  // 8.64 - 1.2 = 7.44 m² / 0.13 m = 57.23 m x 1.1 = 62.95 / 2.4 = 26.2 -> 27 x 6 = 162; rows 2.4 / 0.13 = 18.5 -> 19
  const m = heShiplap({ unit: 'metric', wallWidth: 3.6, wallHeight: 2.4, windows: 1, windowWidth: 1, windowHeight: 1.2, boardWidth: 145, overlap: 15, boardLength: 2.4, price: 6 }).values;
  assert.deepEqual([m.boards, m.linear, m.order, m.rowsPerWall, m.cost, m.exposed], [27, { n: 57.23, u: 'm' }, { n: 62.95, u: 'm' }, 19, 162, { n: 130, u: 'mm' }]);
  assert.equal(heShiplap({ wallWidth: 10, wallHeight: 8, boardWidth: 5.5, boardLength: 8 }).values.openings, null);
  const ok = { wallWidth: 12, wallHeight: 8, boardWidth: 5.5, overlap: 0.5, boardLength: 8 };
  assert.throws(() => heShiplap({ ...ok, overlap: 5.5 }), code('above_max', 'overlap'));
  assert.throws(() => heShiplap({ ...ok, doors: 5, doorWidth: 3, doorHeight: 7 }), code('above_max', 'doors'));
  assert.throws(() => heShiplap({ ...ok, windows: 9, windowWidth: 3, windowHeight: 4 }), code('above_max', 'windows'));
  assert.throws(() => heShiplap({ ...ok, walls: 0 }), code('below_min', 'walls'));
});

test('LED: ten 60 W bulbs to 9 W, 3 hours a day', () => {
  // 10 x 60 x 3 x 365 / 1000 = 657 kWh; LED 98.55; saved 558.45 kWh x 0.2 = 111.69
  // LEDs 10 x 3 = 30; payback 30 / 111.69 x 12 = 3.22 months; ten years 1,116.9 - 30 = 1,086.9
  const v = heLedSavings({ bulbs: 10, oldWatts: 60, ledWatts: 9, hours: 3, price: 0.2, ledCost: 3 }).values;
  assert.deepEqual([v.saved, v.oldKwh, v.ledKwh], [{ n: 558.5, u: 'kWh a year' }, { n: 657, u: 'kWh a year' }, { n: 98.6, u: 'kWh a year' }]);
  assert.deepEqual([v.moneySaved, v.pct, v.oldCost, v.ledCostYear, v.outlay, v.paybackMonths, v.tenYearNet, v.co2], [111.69, 85, 131.4, 19.71, 30, 3.2, 1086.9, null]);
  assert.deepEqual(v.rows.map((r) => [r.period, r.saved, r.money]), [['day', 1.53, 0.31], ['month', 46.54, 9.31], ['year', 558.45, 111.69], ['tenYears', 5584.5, 1116.9]]);
});

test('LED: CO2 at an entered factor, no price, bad input', () => {
  // 20 x 45 x 5 x 365 / 1000 = 1,642.5 kWh x 0.25 = 410.6 kg
  const h = heLedSavings({ bulbs: 20, oldWatts: 50, ledWatts: 5, hours: 5, price: 0.3, ledCost: 4, gridFactor: 0.25 }).values;
  assert.deepEqual([h.saved.n, h.co2, h.moneySaved, h.paybackMonths, h.pct], [1642.5, 410.6, 492.75, 1.9, 90]);
  // 250 days: 40 x 34 x 10 x 250 / 1000 = 3,400 kWh
  assert.equal(heLedSavings({ bulbs: 40, oldWatts: 58, ledWatts: 24, hours: 10, days: 250 }).values.saved.n, 3400);
  const n = heLedSavings({ bulbs: 1, oldWatts: 100, ledWatts: 14, hours: 8, ledCost: 5 }).values;
  assert.deepEqual([n.moneySaved, n.paybackMonths, n.oldCost, n.rows[2].money], [null, null, null, null]);
  const ok = { bulbs: 10, oldWatts: 60, ledWatts: 9, hours: 3 };
  assert.throws(() => heLedSavings({ ...ok, ledWatts: 60 }), code('above_max', 'ledWatts'));
  assert.throws(() => heLedSavings({ ...ok, hours: 25 }), code('above_max', 'hours'));
  assert.throws(() => heLedSavings({ ...ok, bulbs: 0 }), code('below_min', 'bulbs'));
  assert.throws(() => heLedSavings({ ...ok, days: 367 }), code('above_max', 'days'));
  assert.throws(() => heLedSavings({ ...ok, gridFactor: 3 }), code('above_max', 'gridFactor'));
});

test('tools: defaults reproduce the answers, money tools are simulations, ids and slugs', () => {
  const all = TOOLS(currency);
  assert.deepEqual(all.map((t) => t.id), ['HE001', 'HE002', 'HE003', 'HE004', 'HE005', 'HE006']);
  assert.deepEqual(all.filter((t) => t.simulation).map((t) => t.slug), ['solar-panel-calculator', 'led-savings-calculator']);
  for (const t of all) assert.deepEqual([t.status, t.batch, t.riskClass, t.category], ['HOLD', 30, 'low', 'relocation']);
  const run = (slug, input = {}) => { const t = tool(slug); return runTool(t, { ...resolveDefaults(t, {}), ...input }); };
  assert.equal(run('solar-panel-calculator').values.panels, 18);
  assert.deepEqual(run('insulation-calculator').values.thickness, { n: 11.88, u: 'in' });
  assert.equal(run('grout-calculator').values.kgPerM2, 0.256);
  assert.equal(run('lumber-calculator').values.boards, 37);
  assert.equal(run('shiplap-calculator').values.boards, 28);
  assert.equal(run('led-savings-calculator').values.moneySaved, 111.69);
  // metric presets
  assert.equal(run('insulation-calculator', { unit: 'metric', area: 90, rValue: 6.7, coverage: 3.7 }).values.thickness.n, 302);
  assert.equal(run('grout-calculator', { unit: 'us', area: 100, tileLength: 12, tileWidth: 12, tileThickness: 0.375, joint: 0.125, bagSize: 25 }).values.total.n, 7.2);
});
