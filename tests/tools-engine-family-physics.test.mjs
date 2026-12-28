// Family physics: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  phPotentialEnergy, phFreeFall, phAverageVelocity, phAcceleration, phVoltageDrop, phResistorColor,
  phMixingRatio, phPoolSalt, phAquariumVolume, phSteps, phAwgArea, phNearest, phOhms, phSegmentArea,
  PH_E12, PH_E24, PH_E96, PH_AWG,
} from '../lib/tools-engine/families/physics/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/physics/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} vs ${b}`);

// ---- helpers ------------------------------------------------------------------------

test('helpers: time steps, AWG areas, E series, nearest values, segment area', () => {
  assert.deepEqual(phSteps(0.5), [0.1, 0.2, 0.3, 0.4, 0.5]);
  assert.deepEqual(phSteps(6.5), [1, 2, 3, 4, 5, 6, 6.5]);
  const s = phSteps(100); // 5 s steps: 100 / 2 = 50 rows is too many
  assert.equal(s.length, 20);
  assert.equal(s[0], 5);
  assert.equal(s[19], 100);
  assert.equal(phSteps(2.0196).length, 9); // 0.25 s steps, then the end time
  // AWG: d = 0.127 mm x 92^((36 - n) / 39); 4/0 is n = -3, so d = 0.127 x 92 = 11.684 mm.
  close(phAwgArea(-3), (Math.PI / 4) * 11.684 ** 2);
  assert.equal(Math.round(phAwgArea(-3) * 100) / 100, 107.22);
  assert.equal(Math.round(phAwgArea(10) * 100) / 100, 5.26);
  assert.equal(Math.round(phAwgArea(12) * 100) / 100, 3.31);
  assert.equal(Math.round(phAwgArea(14) * 100) / 100, 2.08);
  assert.equal(PH_AWG['1/0'], 0);
  assert.equal(Object.keys(PH_AWG).length, 28);
  assert.equal(PH_E12.length, 12);
  assert.equal(PH_E24.length, 24);
  assert.equal(PH_E96.length, 96);
  assert.equal(phNearest(4700, PH_E12), 4700);
  assert.equal(phNearest(4700, PH_E96), 4750); // 470 lies between 464 and 475, nearer 475 by ratio
  assert.equal(phNearest(9.8, PH_E12), 10); // wraps to the next decade
  assert.equal(phNearest(950, PH_E24), 910); // 95/91 < 100/95
  assert.equal(phNearest(0, PH_E12), null);
  assert.deepEqual(phOhms(4700), { n: 4.7, u: 'kΩ' });
  assert.deepEqual(phOhms(0.47), { n: 0.47, u: 'Ω' });
  assert.deepEqual(phOhms(2.2e6), { n: 2.2, u: 'MΩ' });
  close(phSegmentArea(2, 1), Math.PI / 2); // a half disc of radius 1
});

// ---- 1. potential energy ------------------------------------------------------------

test('potential energy: mgh solved four ways, other bodies, springs', () => {
  const v = phPotentialEnergy({ mass: 10, height: 5 }).values; // 10 x 9.80665 x 5 = 490.3325 J
  assert.deepEqual(v.result, { n: 490.332, u: 'J' });
  assert.deepEqual(v.speed, { n: 9.90285312423, u: 'm/s' }); // √(2 x 9.80665 x 5)
  assert.deepEqual(v.rows.find((r) => r.label === 'Moon').energy, { n: 80, u: 'J' }); // 10 x 1.6 x 5
  assert.deepEqual(v.rows.find((r) => r.label === 'Jupiter').energy, { n: 1.155, u: 'kJ' });
  assert.equal(v.springForce, null);
  assert.deepEqual(phPotentialEnergy({ mass: 10, height: 5, body: 'moon' }).values.result, { n: 80, u: 'J' });
  // h = 1,000 / (70 x 9.80665) = 1.45674 m
  assert.deepEqual(phPotentialEnergy({ find: 'height', energy: 1, eUnit: 'kj', mass: 70 }).values.result, { n: 1.45674, u: 'm' });
  // m = 490.3325 / (9.80665 x 5) = 10 kg, shown in lb: 22.0462
  assert.deepEqual(phPotentialEnergy({ find: 'mass', energy: 490.3325, height: 5, mUnit: 'lb' }).values.result, { n: 22.0462, u: 'lb' });
  // g = 80 / (10 x 5) = 1.6 m/s²
  const g = phPotentialEnergy({ find: 'gravity', energy: 80, mass: 10, height: 5 }).values;
  assert.deepEqual(g.result, { n: 1.6, u: 'm/s²' });
  assert.equal(g.gRatio, 0.163);
  // 1 ft lbf = 1.3558179483 J: 22 lb lifted 16 ft
  const us = phPotentialEnergy({ mass: 22, mUnit: 'lb', height: 16, hUnit: 'ft', eUnit: 'ftlbf' }).values;
  close(us.result.n, 352, 1e-5); // in ft lbf: 22 lb x 16 ft x g0 / lbf = 352 ft lbf exactly
  // Spring: 1/2 x 200 x 0.1² = 1 J; force 200 x 0.1 = 20 N
  const sp = phPotentialEnergy({ mode: 'elastic', k: 200, x: 10 }).values;
  assert.deepEqual(sp.result, { n: 1, u: 'J' });
  assert.deepEqual(sp.springForce, { n: 20, u: 'N' });
  assert.deepEqual(sp.rows.map((r) => r.energy), [{ n: 62.5, u: 'mJ' }, { n: 250, u: 'mJ' }, { n: 562.5, u: 'mJ' }, { n: 1, u: 'J' }, { n: 2.25, u: 'J' }, { n: 4, u: 'J' }]);
  assert.equal(sp.kg, null);
  assert.deepEqual(phPotentialEnergy({ mode: 'elastic', findSpring: 'k', energy: 1, x: 10 }).values.result, { n: 200, u: 'N/m' });
  assert.deepEqual(phPotentialEnergy({ mode: 'elastic', findSpring: 'x', energy: 1, k: 200 }).values.result, { n: 10, u: 'cm' });
  assert.deepEqual(phPotentialEnergy({ mode: 'elastic', findSpring: 'k', energy: 1, x: 100, xUnit: 'mm', kUnit: 'nmm' }).values.result, { n: 0.2, u: 'N/mm' });
  assert.deepEqual(code(phPotentialEnergy, { find: 'speed', mass: 1, height: 1 }), ['invalid_option', 'find']);
  assert.deepEqual(code(phPotentialEnergy, { mass: 0, height: 1 }), ['below_min', 'mass']);
  assert.deepEqual(code(phPotentialEnergy, { mass: 1, height: 2e6 }), ['above_max', 'height']);
  assert.deepEqual(code(phPotentialEnergy, { mode: 'heat' }), ['invalid_option', 'mode']);
  assert.deepEqual(code(phPotentialEnergy, { mass: 1, height: 1, body: 'sun' }), ['invalid_option', 'body']);
});

// ---- 2. free fall ----------------------------------------------------------------------

test('free fall: from a height, from a time, US units, the Moon', () => {
  const v = phFreeFall({ height: 20 }).values; // t = √(40 / 9.80665) = 2.01962 s
  assert.deepEqual(v.result, { n: 2.01962, u: 's' });
  assert.deepEqual(v.speed, { n: 19.8057, u: 'm/s' });
  assert.deepEqual(v.speedRoad, { n: 71.3005424944, u: 'km/h' });
  assert.deepEqual(v.average, { n: 9.90285312423, u: 'm/s' });
  assert.equal(v.rows.length, 9);
  assert.deepEqual(v.rows[3], { t: { n: 1, u: 's' }, fallen: { n: 4.90332, u: 'm' }, speed: { n: 9.80665, u: 'm/s' }, speedRoad: { n: 35.3039, u: 'km/h' } });
  assert.deepEqual(v.rows[8].fallen, { n: 20, u: 'm' });
  // 1/2 x 9.80665 x 3² = 44.1299 m, v = 29.42 m/s
  const t = phFreeFall({ given: 'time', time: 3 }).values;
  assert.deepEqual(t.result, { n: 44.1299, u: 'm' });
  assert.deepEqual(t.speed, { n: 29.42, u: 'm/s' });
  // 65 ft = 19.812 m: t = √(2 x 19.812 / 9.80665) = 2.01011 s
  const us = phFreeFall({ height: 65, units: 'us' }).values;
  assert.deepEqual(us.result, { n: 2.01011, u: 's' });
  assert.equal(us.speed.u, 'ft/s');
  assert.equal(us.speedRoad.u, 'mph');
  // Moon: t = √(2 x 20 / 1.6) = 5 s exactly, v = 8 m/s
  const moon = phFreeFall({ height: 20, body: 'moon' }).values;
  assert.deepEqual(moon.result, { n: 5, u: 's' });
  assert.deepEqual(moon.speed, { n: 8, u: 'm/s' });
  assert.deepEqual(code(phFreeFall, { height: 0 }), ['below_min', 'height']);
  assert.deepEqual(code(phFreeFall, { given: 'time', time: 1001 }), ['above_max', 'time']);
  assert.deepEqual(code(phFreeFall, { height: 1, units: 'imperial' }), ['invalid_option', 'units']);
  assert.deepEqual(code(phFreeFall, { given: 'speed' }), ['invalid_option', 'given']);
});

// ---- 3. average velocity ----------------------------------------------------------------

test('average velocity: displacement, constant acceleration, legs weighted by time', () => {
  const v = phAverageVelocity({ distance: 150, time: 2 }).values;
  assert.deepEqual(v.result, { n: 75, u: 'km/h' });
  assert.deepEqual(v.ms, { n: 20.8333, u: 'm/s' });
  assert.deepEqual(v.mph, { n: 46.6028, u: 'mph' });
  assert.equal(v.mean, null);
  assert.deepEqual(phAverageVelocity({ distance: -150, time: 2 }).values.result, { n: -75, u: 'km/h' });
  // (0 + 60) / 2 = 30 mph; 13.4112 m/s x 8 s = 107.2896 m = 352 ft; a = 26.8224 / 8
  const a = phAverageVelocity({ mode: 'accel', u: 0, v: 60, vUnit: 'mph', time: 8, tUnit: 's', dUnit: 'ft' }).values;
  assert.deepEqual(a.result, { n: 30, u: 'mph' });
  assert.deepEqual(a.distance, { n: 352, u: 'ft' });
  assert.deepEqual(a.accel, { n: 3.3528, u: 'm/s²' });
  assert.equal(a.rows.length, 3);
  // 120 km in 1.5 h + 30 km in 0.5 h = 150 km in 2 h: 75 km/h, not (80 + 60) / 2 = 70
  const l = phAverageVelocity({ mode: 'legs', legs: [{ distance: 120, time: 1.5 }, { distance: 30, time: 0.5 }] }).values;
  assert.deepEqual(l.result, { n: 75, u: 'km/h' });
  assert.deepEqual(l.mean, { n: 70, u: 'km/h' });
  assert.deepEqual(l.rows.map((r) => r.share), [75, 25, 100]);
  assert.deepEqual(l.rows[0].speed, { n: 80, u: 'km/h' });
  // 400 m in 50 s = 8 m/s = 28.8 km/h
  assert.deepEqual(phAverageVelocity({ distance: 400, dUnit: 'm', time: 50, tUnit: 's', vUnit: 'ms' }).values.result, { n: 8, u: 'm/s' });
  assert.deepEqual(phAverageVelocity({ distance: 1, dUnit: 'mi', time: 1, tUnit: 'min', vUnit: 'mph' }).values.result, { n: 60, u: 'mph' });
  assert.deepEqual(code(phAverageVelocity, { distance: 1, time: 0 }), ['below_min', 'time']);
  assert.deepEqual(code(phAverageVelocity, { mode: 'legs', legs: [] }), ['required', 'legs']);
  assert.deepEqual(code(phAverageVelocity, { mode: 'legs', legs: [{ distance: 1, time: 0 }] }), ['below_min', 'legs.0.time']);
  assert.deepEqual(code(phAverageVelocity, { distance: 1, time: 1, vUnit: 'c' }), ['invalid_option', 'vUnit']);
});

// ---- 4. acceleration ----------------------------------------------------------------------

test('acceleration: speeds, distance, 0 to 100 km/h and 0 to 60 mph', () => {
  // 27.7778 / 6.5 = 4.2735 m/s² = 0.435776 g; 60 mph (26.8224 m/s) at that rate takes 6.27644 s
  const s = phAcceleration({ mode: 'sprint', time: 6.5 }).values;
  assert.deepEqual(s.result, { n: 4.2735042735, u: 'm/s²' });
  assert.deepEqual(s.g, { n: 0.435776, u: 'g' });
  assert.deepEqual(s.distance, { n: 90.2778, u: 'm' });
  assert.equal(s.otherLabel, '0 to 60 mph');
  assert.deepEqual(s.otherTime, { n: 6.27644, u: 's' });
  assert.deepEqual(s.rows.map((r) => r.t.n), [1, 2, 3, 4, 5, 6, 6.5]);
  assert.deepEqual(s.rows[6].speed, { n: 100, u: 'km/h' });
  // 0 to 60 mph in 5 s: 5.36448 m/s²; 100 km/h at that rate: 27.7778 / 5.36448 = 5.17809 s
  const m = phAcceleration({ mode: 'sprint', bench: 'mph60', time: 5, vUnit: 'mph' }).values;
  assert.deepEqual(m.result, { n: 5.36448, u: 'm/s²' });
  assert.deepEqual(m.otherTime, { n: 5.17809, u: 's' });
  assert.deepEqual(m.final, { n: 60, u: 'mph' });
  // Braking 60 mph to 0 in 3 s: -26.8224 / 3 = -8.9408 m/s², -20 mph per s, 132 ft
  const b = phAcceleration({ mode: 'velocity', u: 60, v: 0, vUnit: 'mph', time: 3, dUnit: 'ft' }).values;
  assert.deepEqual(b.result, { n: -8.9408, u: 'm/s²' });
  assert.deepEqual(b.mphs, { n: -20, u: 'mph per s' });
  assert.deepEqual(b.distance, { n: 132, u: 'ft' });
  assert.equal(b.otherTime, null);
  // 100 m from rest in 10 s: a = 2 x 100 / 10² = 2 m/s², end speed 20 m/s
  const d = phAcceleration({ mode: 'distance', u: 0, distance: 100, time: 10, vUnit: 'ms' }).values;
  assert.deepEqual(d.result, { n: 2, u: 'm/s²' });
  assert.deepEqual(d.final, { n: 20, u: 'm/s' });
  assert.deepEqual(d.kmhs, { n: 7.2, u: 'km/h per s' });
  // with a start speed of 5 m/s: a = 2 (100 - 50) / 100 = 1 m/s², v = 15 m/s
  assert.deepEqual(phAcceleration({ mode: 'distance', u: 5, distance: 100, time: 10, vUnit: 'ms' }).values.result, { n: 1, u: 'm/s²' });
  assert.deepEqual(code(phAcceleration, { time: 0, u: 0, v: 1 }), ['below_min', 'time']);
  assert.deepEqual(code(phAcceleration, { time: 1, u: -1, v: 1 }), ['below_min', 'u']);
  assert.deepEqual(code(phAcceleration, { mode: 'sprint', time: 1, bench: 'kmh200' }), ['invalid_option', 'bench']);
  assert.deepEqual(code(phAcceleration, { mode: 'jerk', time: 1 }), ['invalid_option', 'mode']);
});

// ---- 5. voltage drop ---------------------------------------------------------------------------

test('voltage drop: single phase copper, AWG, three phase aluminium, temperature', () => {
  // 2 x 30 x 16 x (1/58) / 2.5 = 960 / 145 = 6.62069 V = 2.88% of 230 V
  const v = phVoltageDrop({ size: 2.5, length: 30, current: 16, voltage: 230 }).values;
  assert.equal(v.result, 2.88);
  assert.deepEqual(v.drop, { n: 6.62069, u: 'V' });
  assert.deepEqual(v.end, { n: 223.379, u: 'V' });
  assert.deepEqual(v.loss, { n: 105.931, u: 'W' }); // 16 A x 6.62069 V
  assert.deepEqual(v.ohmKm, { n: 6.89655172414, u: 'Ω/km' }); // 1000 / 58 / 2.5
  assert.equal(v.rows.length, 15);
  assert.equal(v.rows[2].size, '4 mm²');
  assert.equal(v.rows[2].pct, 1.8); // 4.13793 V
  // 12 AWG = 3.30877 mm²: 2 x 30.48 x 15 x 0.017241 / 3.30877 = 4.76476 V, 3.97% of 120 V
  const us = phVoltageDrop({ sizeUnit: 'awg', awg: '12', length: 100, lUnit: 'ft', current: 15, voltage: 120 }).values;
  assert.deepEqual(us.drop, { n: 4.76476, u: 'V' });
  assert.equal(us.result, 3.97);
  assert.equal(us.sizeText, '12 AWG');
  assert.equal(us.rows.length, 13);
  assert.equal(us.rows[12].size, '4/0 AWG');
  // Three phase aluminium: √3 x 80 x 40 x 0.028264 / 16 = 9.79094 V, loss 3 x 40² x 80 x 0.0017665 = 678.336 W
  const al = phVoltageDrop({ phase: 'three', material: 'al', size: 16, length: 80, current: 40, voltage: 400 }).values;
  assert.deepEqual(al.drop, { n: 9.79094, u: 'V' });
  assert.equal(al.result, 2.45);
  assert.deepEqual(al.loss, { n: 678.336, u: 'W' });
  // At 70 °C copper resistance is 1 + 0.00393 x 50 = 1.1965 times higher: 6.62069 x 1.1965
  assert.deepEqual(phVoltageDrop({ size: 2.5, length: 30, current: 16, voltage: 230, temp: 70 }).values.drop, { n: 7.92166, u: 'V' });
  // A drop larger than the supply: no end voltage, and a fixed warning sentence
  const big = phVoltageDrop({ size: 2.5, length: 30, current: 2000, voltage: 230 });
  assert.equal(big.values.end, null);
  assert.equal(big.assumptions.length, 3);
  assert.deepEqual(code(phVoltageDrop, { sizeUnit: 'awg', awg: '5/0', length: 1, current: 1, voltage: 1 }), ['invalid_option', 'awg']);
  assert.deepEqual(code(phVoltageDrop, { phase: 'two', size: 1, length: 1, current: 1, voltage: 1 }), ['invalid_option', 'phase']);
  assert.deepEqual(code(phVoltageDrop, { material: 'steel', size: 1, length: 1, current: 1, voltage: 1 }), ['invalid_option', 'material']);
  assert.deepEqual(code(phVoltageDrop, { size: 1, length: 1, current: 1, voltage: 1001 }), ['above_max', 'voltage']);
  assert.deepEqual(code(phVoltageDrop, { size: 1, length: 1, current: 1, voltage: 230, temp: -41 }), ['below_min', 'temp']);
});

// ---- 6. resistor colour code -----------------------------------------------------------------

test('resistor colour code: 4, 5 and 6 bands, value to bands, rounding and carry', () => {
  const v = phResistorColor({}).values; // yellow violet red gold = 47 x 100 = 4.7 kΩ ±5%
  assert.deepEqual(v.result, { n: 4.7, u: 'kΩ' });
  assert.equal(v.colours, 'Yellow, Violet, Red, Gold');
  assert.deepEqual(v.min, { n: 4.465, u: 'kΩ' });
  assert.deepEqual(v.max, { n: 4.935, u: 'kΩ' });
  assert.equal(v.tolerance, '±5%');
  assert.equal(v.tcr, null);
  assert.equal(v.exact, null);
  assert.equal(v.series, 'E12, E24');
  assert.deepEqual(v.e96, { n: 4.75, u: 'kΩ' });
  assert.equal(v.rows[2].meaning, 'Multiplier: x 100');
  // 6 bands: red red black brown brown brown = 220 x 10 = 2.2 kΩ ±1%, 100 ppm/K
  const six = phResistorColor({ bands: '6', b1: 'red', b2: 'red', b3: 'black', mult: 'brown', tol: 'brown', tcr: 'brown' }).values;
  assert.deepEqual(six.result, { n: 2.2, u: 'kΩ' });
  assert.equal(six.tcr, '100 ppm/K');
  assert.equal(six.rows.length, 6);
  // 5 bands with a gold multiplier: 100 x 0.1 = 10 Ω
  assert.deepEqual(phResistorColor({ bands: '5', b1: 'brown', b2: 'black', b3: 'black', mult: 'gold', tol: 'brown' }).values.result, { n: 10, u: 'Ω' });
  // Pink multiplier: 47 x 0.001 = 0.047 Ω
  assert.deepEqual(phResistorColor({ mult: 'pink' }).values.result, { n: 0.047, u: 'Ω' });
  // Zero ohm: no nearest series value
  const zero = phResistorColor({ b1: 'black', b2: 'black', mult: 'black' }).values;
  assert.deepEqual(zero.result, { n: 0, u: 'Ω' });
  assert.equal(zero.e12, null);
  // No tolerance band: ±20%, only on 4 band codes
  const none = phResistorColor({ tol: 'none' }).values;
  assert.equal(none.colours, 'Yellow, Violet, Red');
  assert.deepEqual(none.max, { n: 5.64, u: 'kΩ' });
  assert.deepEqual(code(phResistorColor, { bands: '5', tol: 'none' }), ['invalid_option', 'tol']);
  // Value to colours
  const enc = phResistorColor({ mode: 'encode', bands: '5', value: 249, vUnit: 'k', tol: 'brown' }).values;
  assert.equal(enc.colours, 'Red, Yellow, White, Orange, Brown');
  assert.equal(enc.exact, 'Yes, exactly');
  assert.equal(enc.series, 'E96');
  assert.deepEqual(enc.e24, { n: 240, u: 'kΩ' });
  // 4.75 kΩ on 2 digits rounds to 48 x 100 = 4.8 kΩ
  const r = phResistorColor({ mode: 'encode', value: 4.75, vUnit: 'k' }).values;
  assert.equal(r.colours, 'Yellow, Grey, Red, Gold');
  assert.deepEqual(r.result, { n: 4.8, u: 'kΩ' });
  assert.equal(r.exact, 'No: rounded to the digits the bands can show');
  // 99.6 Ω rounds up to 100 = 10 x 10: brown, black, brown
  assert.equal(phResistorColor({ mode: 'encode', value: 99.6, vUnit: 'ohm' }).values.colours, 'Brown, Black, Brown, Gold');
  assert.equal(phResistorColor({ mode: 'encode', value: 0.47, vUnit: 'ohm' }).values.colours, 'Yellow, Violet, Silver, Gold');
  assert.equal(phResistorColor({ mode: 'encode', value: 1000, vUnit: 'M' }).values.colours, 'Brown, Black, Grey, Gold');
  assert.deepEqual(code(phResistorColor, { mode: 'encode', value: 0.001, vUnit: 'ohm' }), ['below_min', 'value']);
  assert.deepEqual(code(phResistorColor, { b1: 'gold' }), ['invalid_option', 'b1']);
  assert.deepEqual(code(phResistorColor, { bands: '3' }), ['invalid_option', 'bands']);
});

// ---- 7. mixing ratio ----------------------------------------------------------------------

test('mixing ratio: 50:1 fuel, gallons, parts in total, percent, from one part', () => {
  // 5 L at 1:50: 5 / 51 = 0.0980392 L of oil, 4.90196 L of petrol, 20 ml per litre
  const v = phMixingRatio({ amount: 5, a: 1, b: 50 }).values;
  assert.deepEqual(v.result, { n: 98.0392, u: 'ml' });
  assert.deepEqual(v.partB, { n: 4.90196, u: 'L' });
  assert.equal(v.ratio, '1:50');
  assert.equal(v.share, 1.96);
  assert.deepEqual(v.perLitre, { n: 20, u: 'ml per L' });
  assert.deepEqual(v.perGallon, { n: 2.56, u: 'fl oz per gal' });
  assert.deepEqual(v.rows[1], { total: { n: 1, u: 'L' }, a: { n: 19.6078, u: 'ml' }, b: { n: 0.980392, u: 'L' } });
  // 1 US gallon at 40:1: 128 / 41 = 3.12195 fl oz of oil
  const g = phMixingRatio({ amount: 1, unit: 'gal', a: 1, b: 40 }).values;
  assert.deepEqual(g.result, { n: 3.12195121951, u: 'US fl oz' });
  assert.deepEqual(g.partB, { n: 0.97561, u: 'US gal' });
  assert.deepEqual(g.aMl, { n: 92.3271, u: 'ml' }); // 3.785411784 / 41 L
  assert.equal(g.rows[0].total.u, 'US gal');
  // Epoxy 2:1 from 200 ml of resin: 100 ml hardener, 300 ml in all
  const e = phMixingRatio({ find: 'fromA', amount: 200, unit: 'ml', a: 2, b: 1 }).values;
  assert.deepEqual(e.partB, { n: 100, u: 'ml' });
  assert.deepEqual(e.total, { n: 300, u: 'ml' });
  assert.equal(e.ratio, '2:1');
  // 1 in 10 of 1 L: 100 ml concentrate and 900 ml water
  const t = phMixingRatio({ ratioType: 'inTotal', a: 1, b: 10, amount: 1 }).values;
  assert.deepEqual(t.result, { n: 100, u: 'ml' });
  assert.deepEqual(t.partB, { n: 900, u: 'ml' });
  assert.equal(t.ratio, '1:9');
  // 2% from 10 L of the second part: 10 x 0.02 / 0.98 = 0.204082 L
  assert.deepEqual(phMixingRatio({ ratioType: 'percent', pct: 2, find: 'fromB', amount: 10 }).values.result, { n: 204.082, u: 'ml' });
  assert.deepEqual(code(phMixingRatio, { ratioType: 'inTotal', a: 10, b: 10, amount: 1 }), ['below_min', 'b']);
  assert.deepEqual(code(phMixingRatio, { ratioType: 'percent', pct: 100, amount: 1 }), ['above_max', 'pct']);
  assert.deepEqual(code(phMixingRatio, { a: 1, b: 1, amount: 1, unit: 'cup' }), ['invalid_option', 'unit']);
  assert.deepEqual(code(phMixingRatio, { a: 1, b: 1, amount: 1, find: 'both' }), ['invalid_option', 'find']);
});

// ---- 8. pool salt -------------------------------------------------------------------------

test('pool salt: mass balance, bags, US gallons, lowering the level', () => {
  // (3,200 - 1,500) x 50,000 L / 1,000,000 = 85 kg = 4.25 bags of 20 kg
  const v = phPoolSalt({ volume: 50, current: 1500, target: 3200 }).values;
  assert.deepEqual(v.result, { n: 85, u: 'kg' });
  assert.equal(v.bags, 4.25);
  assert.equal(v.bagsWhole, 5);
  assert.equal(v.ppmWholeBags, 3500);
  assert.deepEqual(v.inPool, { n: 75, u: 'kg' });
  assert.deepEqual(v.rows.map((r) => r.ppm), [1900, 2300, 2700, 3100, 3500]); // each bag adds 400 ppm
  assert.equal(v.drain, null);
  // 15,000 US gal = 56,781.2 L; 3,200 ppm = 181.700 kg = 400.579 lb = 10.01 bags of 40 lb
  const us = phPoolSalt({ volume: 15000, vUnit: 'usgal', current: 0, target: 3200, massUnit: 'lb', bag: '40lb' }).values;
  assert.deepEqual(us.result, { n: 400.579, u: 'lb' });
  assert.equal(us.bags, 10.01);
  assert.equal(us.bagsWhole, 11);
  // Exact bag count: 40,000 L from 0 to 2,500 ppm = 100 kg = 4 bags of 25 kg
  const exact = phPoolSalt({ volume: 40000, vUnit: 'l', current: 0, target: 2500, bag: '25kg' }).values;
  assert.equal(exact.bagsWhole, 4);
  assert.equal(exact.rows.length, 4);
  // Lowering 4,500 to 3,500 ppm: replace 1 - 3,500 / 4,500 = 22.2% of 40 m³ = 8.88889 m³
  const low = phPoolSalt({ volume: 40, current: 4500, target: 3500 }).values;
  assert.deepEqual(low.result, { n: 0, u: 'kg' });
  assert.equal(low.drainPct, 22.2);
  assert.deepEqual(low.drain, { n: 8.88889, u: 'm³' });
  assert.deepEqual(low.rows, []);
  assert.equal(low.ppmWholeBags, null);
  // Many bags: the table keeps at most about 30 rows and ends on the last bag
  const big = phPoolSalt({ volume: 1e6, vUnit: 'l', current: 0, target: 50000 }).values; // 50,000 kg = 2,500 bags
  assert.ok(big.rows.length <= 31);
  assert.equal(big.rows[big.rows.length - 1].bags, 2500);
  assert.deepEqual(code(phPoolSalt, { volume: 0, current: 0, target: 1 }), ['below_min', 'volume']);
  assert.deepEqual(code(phPoolSalt, { volume: 1, current: -1, target: 1 }), ['below_min', 'current']);
  assert.deepEqual(code(phPoolSalt, { volume: 1, current: 0, target: 50001 }), ['above_max', 'target']);
  assert.deepEqual(code(phPoolSalt, { volume: 1, current: 0, target: 1, bag: '10kg' }), ['invalid_option', 'bag']);
});

// ---- 9. aquarium volume ---------------------------------------------------------------------

test('aquarium volume: five shapes, water level, substrate, weight', () => {
  const v = phAquariumVolume({ length: 100, width: 40, height: 50, gap: 2, substrate: 5 }).values;
  assert.deepEqual(v.grossL, { n: 200, u: 'L' });
  assert.deepEqual(v.filledL, { n: 192, u: 'L' });
  assert.deepEqual(v.result, { n: 172, u: 'L' });
  assert.deepEqual(v.netGal, { n: 45.4376, u: 'US gal' }); // 172 / 3.785411784
  assert.deepEqual(v.weightKg, { n: 172, u: 'kg' });
  assert.deepEqual(v.perDepth, { n: 4, u: 'L per cm' });
  assert.deepEqual(v.rows[0].ukGal, { n: 43.9938, u: 'UK gal' }); // 200 / 4.54609
  // 48 x 13 x 21 in = 13,104 in³ x 0.016387064 = 214.736 L = 56.7273 US gal
  const us = phAquariumVolume({ unit: 'in', length: 48, width: 13, height: 21 }).values;
  assert.deepEqual(us.result, { n: 56.7273, u: 'US gal' });
  assert.deepEqual(us.grossL, { n: 214.736, u: 'L' });
  // Cylinder 50 x 50 cm: π/4 x 2,500 x 50 / 1,000 = 98.1748 L
  assert.deepEqual(phAquariumVolume({ shape: 'cylinder', diameter: 50, height: 50 }).values.grossL, { n: 98.1748, u: 'L' });
  // Hexagon side 30 cm: 3√3/2 x 900 = 2,338.27 cm², x 60 cm = 140.296 L
  const hex = phAquariumVolume({ shape: 'hex', side: 30, height: 60, gap: 2, substrate: 3, water: 'marine' }).values;
  assert.deepEqual(hex.grossL, { n: 140.296, u: 'L' });
  assert.deepEqual(hex.weightKg, { n: 131.82, u: 'kg' }); // 128.605 L x 1.025
  // Corner, quarter circle r = 60 cm: π/4 x 3,600 x 50 / 1,000 = 141.372 L
  assert.deepEqual(phAquariumVolume({ shape: 'corner', radius: 60, height: 50 }).values.grossL, { n: 141.372, u: 'L' });
  // Bow front 100 x 40, 50 at the centre: 4,000 + segment(chord 100, height 10) = 4,671.97 cm², x 50 = 233.598 L
  assert.deepEqual(phAquariumVolume({ shape: 'bow', length: 100, width: 40, centre: 50, height: 50 }).values.grossL, { n: 233.598, u: 'L' });
  assert.deepEqual(code(phAquariumVolume, { shape: 'bow', length: 100, width: 40, centre: 40, height: 50 }), ['below_min', 'centre']);
  assert.deepEqual(code(phAquariumVolume, { shape: 'bow', length: 100, width: 40, centre: 91, height: 50 }), ['above_max', 'centre']);
  assert.deepEqual(code(phAquariumVolume, { length: 1, width: 1, height: 10, gap: 10 }), ['above_max', 'gap']);
  assert.deepEqual(code(phAquariumVolume, { length: 1, width: 1, height: 10, gap: 2, substrate: 8 }), ['above_max', 'substrate']);
  assert.deepEqual(code(phAquariumVolume, { shape: 'sphere', height: 10 }), ['invalid_option', 'shape']);
  assert.deepEqual(code(phAquariumVolume, { length: 1, width: 1, height: 10, unit: 'ft' }), ['invalid_option', 'unit']);
});

// ---- tool definitions ----------------------------------------------------------------------

test('tools: ids, slugs, examples reproduce the answers, art', () => {
  const tools = TOOLS();
  assert.deepEqual(tools.map((t) => t.id), ['PH001', 'PH002', 'PH003', 'PH004', 'PH005', 'PH006', 'PH007', 'PH008', 'PH009']);
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 25);
    assert.equal(t.riskClass, 'low');
    assert.ok(t.title.length <= 70 && t.title.endsWith(' | LIVDAR'), t.slug);
    assert.ok(t.description.length >= 70 && t.description.length <= 170, t.slug);
    assert.ok(ART[t.slug], t.slug);
  }
  assert.deepEqual(runEx('potential-energy-calculator', 'lift-10kg').values.result, { n: 490.332, u: 'J' });
  assert.deepEqual(runEx('free-fall-calculator', 'twenty-metres').values.speedRoad, { n: 71.3005424944, u: 'km/h' });
  assert.deepEqual(runEx('average-velocity-calculator', 'two-legs').values.mean, { n: 70, u: 'km/h' });
  assert.deepEqual(runEx('acceleration-calculator', 'car-0-100').values.otherTime, { n: 6.27644, u: 's' });
  assert.equal(runEx('voltage-drop-calculator').values.result, 2.88);
  assert.equal(runEx('resistor-color-code-calculator', 'encode-249k').values.colours, 'Red, Yellow, White, Orange, Brown');
  assert.deepEqual(runEx('mixing-ratio-calculator', 'epoxy').values.partB, { n: 100, u: 'ml' });
  assert.deepEqual(runEx('pool-salt-calculator').values.result, { n: 85, u: 'kg' });
  assert.deepEqual(runEx('aquarium-volume-calculator').values.result, { n: 172, u: 'L' });
});
