// Family mechanics: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pmGravForce, pmPendulum, pmAngularVelocity, pmEfficiency, pmMomentum, pmCentripetal, pmAngularAccel,
  pmBraking, pmDisplacement, pmEscape, pmLever, pmTerminal, pmThermal,
  pmScaled, pmNum, pmAgm, pmIsaDensity, pmWaterDensity, PM_G, PM_MASS, PM_BODY, PM_AU,
} from '../lib/tools-engine/families/mechanics/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/mechanics/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex });
};

// ---- helpers --------------------------------------------------------------------------

test('helpers: SI prefixes, working numbers, AGM, ISA density, water density', () => {
  assert.deepEqual(pmScaled(3.270407e-7, 'N'), { n: 327.041, u: 'nN' });
  assert.deepEqual(pmScaled(3.5415e22, 'N'), { n: 35.415, u: 'ZN' });
  assert.deepEqual(pmScaled(686, 'N'), { n: 686, u: 'N' });
  assert.deepEqual(pmScaled(999999.9999, 'J'), { n: 1, u: 'MJ' }); // rounds up into the next prefix
  assert.deepEqual(pmScaled(0, 'N'), { n: 0, u: 'N' });
  assert.equal(pmNum(1234.567), '1,234.6');
  assert.equal(pmNum(0), '0');
  assert.match(pmNum(6.6743e-11), /^6\.6743 × 10/);
  // agm(1, cos 45°) = 0.847213...: a pendulum swinging 90° is 18.03% slower.
  close(1 / pmAgm(1, Math.cos(Math.PI / 4)), 1.18034060, 1e-8);
  close(pmAgm(1, 1), 1);
  // US Standard Atmosphere 1976 (geometric altitude converted to geopotential
  // height): 1.225 at sea level, 0.90925 at 3 km; 11 km geometric is 10,981 m
  // geopotential, so a little denser than the 0.36392 at the tropopause.
  close(pmIsaDensity(0), 1.225);
  assert.equal(Math.round(pmIsaDensity(3000) * 1e4) / 1e4, 0.9093);
  assert.equal(Math.round(pmIsaDensity(11000) * 1e4) / 1e4, 0.3648);
  assert.equal(Math.round(pmIsaDensity(11019.06) * 1e5) / 1e5, 0.36392); // geopotential 11,000 m
  assert.equal(Math.round(pmIsaDensity(20000) * 1e5) / 1e5, 0.08891);
  // Kell 1975: maximum density near 4 °C, 998.20 at 20 °C, 958.36 at 100 °C.
  assert.equal(Math.round(pmWaterDensity(4) * 1000) / 1000, 999.972);
  assert.equal(Math.round(pmWaterDensity(20) * 100) / 100, 998.2);
  assert.equal(Math.round(pmWaterDensity(100) * 100) / 100, 958.36);
  assert.ok(pmWaterDensity(4) > pmWaterDensity(0) && pmWaterDensity(4) > pmWaterDensity(8));
  // Constants: CODATA 2018 G and masses from IAU / NASA GM values.
  assert.equal(PM_G, 6.6743e-11);
  assert.equal(PM_AU, 149597870700);
  assert.equal(Math.round(PM_MASS.earth / 1e20) / 1e4, 5.9722);
  assert.equal(Math.round(PM_MASS.sun / 1e26) / 1e4, 1.9884);
  assert.equal(Math.round(PM_MASS.moon / 1e18) / 1e4, 7.3458);
});

// ---- 1. gravitational force --------------------------------------------------------------

test('gravitational force: two people, Earth and Moon, solving for distance and mass', () => {
  const v = pmGravForce({ m1: 70, m2: 70, distance: 1 }).values; // 6.6743e-11 x 4,900 = 3.270407e-7 N
  assert.deepEqual(v.result, { n: 327.041, u: 'nN' });
  assert.equal(v.resultSci, '3.2704 × 10⁻⁷ N');
  assert.deepEqual(v.weightOf, { n: 33.3489, u: 'µg' }); // 3.270407e-7 / 9.80665 kg
  assert.deepEqual(v.accel1, { n: 4.67201, u: 'nm/s²' }); // G x 70
  assert.equal(v.lbf, null); // below a micro pound force: hidden
  assert.equal(v.rows.length, 4);
  // Same pair through the preset.
  assert.deepEqual(pmGravForce({ pair: 'people' }).values.result, v.result);
  // Earth and Moon: GM_E x GM_M / (G x r²).
  const em = pmGravForce({ pair: 'earthMoon' }).values;
  close(em.result.n * 1e18, (3.986004e14 * 4.9028e12) / (6.6743e-11 * 3.844e8 ** 2), 1e-5);
  assert.deepEqual(em.result, { n: 198.157, u: 'EN' });
  assert.deepEqual(em.distance, { n: 384400, u: 'km' });
  assert.equal(em.weightOf, null);
  // Earth and Sun at 1 au: about 3.54 x 10^22 N.
  assert.deepEqual(pmGravForce({ pair: 'earthSun' }).values.result, { n: 35.4154542404, u: 'ZN' });
  // A 70 kg person on the equator: GM_E x 70 / R² = 685.89 N (g there 9.7984 m/s²).
  const pe = pmGravForce({ pair: 'personEarth' }).values;
  assert.deepEqual(pe.result, { n: 685.888, u: 'N' });
  assert.deepEqual(pe.accel1, { n: 9.7984, u: 'm/s²' });
  // Distance for 1 micronewton between two tonnes: √(6.6743e-11 x 1e6 / 1e-6) = √66.743 m.
  const d = pmGravForce({ find: 'distance', m1: 1000, m2: 1000, force: 1e-6 }).values;
  close(d.result.n, Math.sqrt(66.743), 1e-5);
  assert.deepEqual(d.result, { n: 8.16964, u: 'm' });
  // Mass from force: back to 70 kg.
  close(pmGravForce({ find: 'm2', m1: 70, distance: 1, force: 3.270407e-7 }).values.result.n, 70, 1e-6);
  // Units: 1 tonne and 1,000 kg agree; pounds.
  assert.deepEqual(pmGravForce({ m1: 1, m1Unit: 't', m2: 1, m2Unit: 't', distance: 1 }).values.result, pmGravForce({ m1: 1000, m2: 1000, distance: 1 }).values.result);
  close(pmGravForce({ m1: 100, m1Unit: 'lb', m2: 100, m2Unit: 'lb', distance: 1, dUnit: 'ft' }).values.newtons.n * 1e-9, (6.6743e-11 * 45.359237 ** 2) / 0.3048 ** 2, 1e-5);
  // Bad input.
  assert.deepEqual(code(pmGravForce, { m1: 0, m2: 70, distance: 1 }), ['below_min', 'm1']);
  assert.deepEqual(code(pmGravForce, { m1: 70, m2: 70, distance: 0 }), ['below_min', 'distance']);
  assert.deepEqual(code(pmGravForce, { m1: 2e31, m2: 70, distance: 1 }), ['above_max', 'm1']);
  assert.deepEqual(code(pmGravForce, { m1: 70, m2: 70, distance: 1, find: 'x' }), ['invalid_option', 'find']);
  assert.deepEqual(code(pmGravForce, { pair: 'mars' }), ['invalid_option', 'pair']);
  assert.deepEqual(code(pmGravForce, { m1: 70, m1Unit: 'oz', m2: 70, distance: 1 }), ['invalid_option', 'm1Unit']);
});

// ---- 2. pendulum ----------------------------------------------------------------------------

test('pendulum: period, length, g and the amplitude correction', () => {
  const T0 = 2 * Math.PI * Math.sqrt(1 / 9.80665); // 2.006409 s
  const flat = pmPendulum({ length: 1, amplitude: 0 }).values;
  close(flat.period.n, T0, 1e-5);
  assert.equal(flat.correction, 0);
  assert.equal(flat.vmax, null);
  const v = pmPendulum({ length: 1, amplitude: 5 }).values;
  assert.deepEqual(v.smallPeriod, { n: 2.00641, u: 's' });
  assert.deepEqual(v.result, { n: 2.00736, u: 's' });
  assert.equal(v.correction, 0.048);
  assert.deepEqual(v.swing, { n: 1.00368, u: 's' });
  const wide = pmPendulum({ length: 1, amplitude: 90 }).values;
  assert.deepEqual(wide.result, { n: 2.36824634629, u: 's' }); // T0 x 1.180341
  assert.equal(wide.correction, 18.034);
  close(wide.vmax.n, Math.sqrt(2 * 9.80665), 1e-5); // from 90°, v = √(2 g L)
  // Length for a 2 s period, small swing: g / π² = 0.993621 m.
  close(pmPendulum({ find: 'length', period: 2, amplitude: 0 }).values.metres.n, 9.80665 / Math.PI ** 2, 1e-5);
  assert.deepEqual(pmPendulum({ find: 'length', period: 2, amplitude: 5 }).values.result, { n: 0.992676, u: 'm' });
  // Measured g: L = 0.5 m, T = 1.42 s (5° swing).
  assert.deepEqual(pmPendulum({ find: 'gravity', length: 50, lUnit: 'cm', period: 1.42, amplitude: 5 }).values.result, { n: 9.79866, u: 'm/s²' });
  // Moon: g = GM / R² = 1.62291; feet.
  assert.deepEqual(pmPendulum({ length: 1, amplitude: 0, body: 'moon' }).values.g, { n: 1.62291, u: 'm/s²' });
  close(pmPendulum({ length: 1, lUnit: 'ft', amplitude: 0 }).values.period.n, 2 * Math.PI * Math.sqrt(0.3048 / 9.80665), 1e-5);
  assert.deepEqual(pmPendulum({ length: 1, amplitude: 0, body: 'custom', gravity: 9.81 }).values.g, { n: 9.81, u: 'm/s²' });
  // Bad input.
  assert.deepEqual(code(pmPendulum, { length: 1, amplitude: 171 }), ['above_max', 'amplitude']);
  assert.deepEqual(code(pmPendulum, { length: 1, amplitude: -1 }), ['below_min', 'amplitude']);
  assert.deepEqual(code(pmPendulum, { length: 0, amplitude: 5 }), ['below_min', 'length']);
  assert.deepEqual(code(pmPendulum, { length: 1, amplitude: 5, body: 'custom', gravity: 0 }), ['below_min', 'gravity']);
  assert.deepEqual(code(pmPendulum, { length: 1, amplitude: 5, body: 'pluto' }), ['invalid_option', 'body']);
  assert.deepEqual(code(pmPendulum, { find: 'x', length: 1 }), ['invalid_option', 'find']);
});

// ---- 3. angular velocity ----------------------------------------------------------------------

test('angular velocity: rpm, angle over time, speed over radius', () => {
  const v = pmAngularVelocity({ rate: 1200, radius: 25 }).values; // 40π rad/s
  close(v.result.n, 40 * Math.PI, 1e-5);
  assert.deepEqual(v.hz, { n: 20, u: 'Hz' });
  assert.deepEqual(v.degs, { n: 7200, u: '°/s' });
  assert.deepEqual(v.period, { n: 0.05, u: 's' });
  close(v.speed.n, 10 * Math.PI, 1e-5); // 40π x 0.25
  close(v.accel.n * 1e3, 400 * Math.PI ** 2, 1e-5); // (40π)² x 0.25 = 3,947.84 m/s², shown as 3.94784 km/s²
  assert.deepEqual(v.accelG, { n: 402.568, u: 'g' }); // 3,947.84 / 9.80665
  // Other rate units: 20 Hz, 125.66 rad/s, 7,200 °/s all equal 1,200 rpm.
  close(pmAngularVelocity({ rate: 20, rateUnit: 'hz', radius: 1 }).values.rpm.n, 1200, 1e-6);
  close(pmAngularVelocity({ rate: 7200, rateUnit: 'degs', radius: 1 }).values.rpm.n, 1200, 1e-6);
  close(pmAngularVelocity({ rate: 1, rateUnit: 'rads', radius: 1 }).values.rpm.n, 60 / (2 * Math.PI), 1e-5);
  // A minute hand: one revolution an hour.
  close(pmAngularVelocity({ mode: 'angle', angle: 1, angleUnit: 'rev', time: 60, tUnit: 'min', radius: 10 }).values.result.n, (2 * Math.PI) / 3600, 1e-5);
  close(pmAngularVelocity({ mode: 'angle', angle: 90, angleUnit: 'deg', time: 2, radius: 1 }).values.result.n, Math.PI / 4, 1e-5);
  // A wheel of 31.5 cm at 100 km/h: 27.7778 / 0.315 = 88.1834 rad/s, 842.09 rpm.
  const w = pmAngularVelocity({ mode: 'linear', speed: 100, vUnit: 'kmh', radius: 31.5 }).values;
  assert.deepEqual(w.result, { n: 88.1834, u: 'rad/s' });
  assert.deepEqual(w.rpm, { n: 842.09, u: 'rpm' });
  assert.deepEqual(w.speedKmh, { n: 100, u: 'km/h' });
  close(pmAngularVelocity({ mode: 'linear', speed: 60, vUnit: 'mph', radius: 1, rUnit: 'ft' }).values.result.n, (60 * 0.44704) / 0.3048, 1e-5);
  // Bad input.
  assert.deepEqual(code(pmAngularVelocity, { rate: 0, radius: 1 }), ['below_min', 'rate']);
  assert.deepEqual(code(pmAngularVelocity, { rate: 10, radius: 0 }), ['below_min', 'radius']);
  assert.deepEqual(code(pmAngularVelocity, { mode: 'angle', angle: 90, time: 0, radius: 1 }), ['below_min', 'time']);
  assert.deepEqual(code(pmAngularVelocity, { rate: 10, rateUnit: 'x', radius: 1 }), ['invalid_option', 'rateUnit']);
  assert.deepEqual(code(pmAngularVelocity, { mode: 'x', radius: 1 }), ['invalid_option', 'mode']);
});

// ---- 4. efficiency ---------------------------------------------------------------------------

test('efficiency: ratio, output, input, chains of stages', () => {
  const v = pmEfficiency({ output: 7.5, input: 10 }).values;
  assert.deepEqual(v.result, { n: 75, u: '%' });
  assert.equal(v.efficiency, 75);
  assert.equal(v.ratio, 0.75);
  assert.deepEqual(v.losses, { n: 2.5, u: 'kW' });
  assert.equal(v.lossShare, 25);
  assert.deepEqual(v.outputSi, { n: 7.5, u: 'kW' });
  assert.equal(pmEfficiency({ output: 750, input: 1000, unit: 'w' }).values.outputSi, null);
  // Output and input from an efficiency.
  assert.deepEqual(pmEfficiency({ mode: 'output', input: 10, efficiency: 85 }).values.result, { n: 8.5, u: 'kW' });
  assert.deepEqual(pmEfficiency({ mode: 'input', output: 100, efficiency: 85, unit: 'hp' }).values.result, { n: 117.647, u: 'hp' });
  // 100 hp = 74,569.987 W.
  assert.deepEqual(pmEfficiency({ mode: 'input', output: 100, efficiency: 85, unit: 'hp' }).values.outputSi, { n: 74.57, u: 'kW' });
  assert.deepEqual(pmEfficiency({ output: 3, input: 4, unit: 'kwh' }).values.outputSi, { n: 10.8, u: 'MJ' });
  // Chain: 0.95 x 0.9 x 0.8 = 0.684.
  const c = pmEfficiency({ mode: 'chain', input: 10, stages: [{ eff: 95 }, { eff: 90 }, { eff: 80 }] }).values;
  assert.equal(c.efficiency, 68.4);
  assert.deepEqual(c.output, { n: 6.84, u: 'kW' });
  assert.deepEqual(c.losses, { n: 3.16, u: 'kW' });
  assert.equal(c.rows.length, 5);
  // Bad input.
  assert.deepEqual(code(pmEfficiency, { output: 11, input: 10 }), ['above_max', 'output']);
  assert.deepEqual(code(pmEfficiency, { output: 1, input: 0 }), ['below_min', 'input']);
  assert.deepEqual(code(pmEfficiency, { mode: 'output', input: 10, efficiency: 101 }), ['above_max', 'efficiency']);
  assert.deepEqual(code(pmEfficiency, { mode: 'chain', input: 10, stages: [] }), ['required', 'stages']);
  assert.deepEqual(code(pmEfficiency, { mode: 'chain', input: 10, stages: [{ eff: 90 }, { eff: 0 }] }), ['below_min', 'stages.1.eff']);
  assert.deepEqual(code(pmEfficiency, { output: 1, input: 2, unit: 'mph' }), ['invalid_option', 'unit']);
});

// ---- 5. momentum --------------------------------------------------------------------------------

test('momentum: p = mv three ways, inelastic and elastic collisions', () => {
  const v = pmMomentum({ mass: 1500, velocity: 20 }).values;
  assert.deepEqual(v.result, { n: 30000, u: 'kg m/s' });
  assert.deepEqual(v.momentumUs, { n: 216990, u: 'lb ft/s' }); // 30,000 / 0.138254954376
  assert.deepEqual(v.energy, { n: 300, u: 'kJ' });
  assert.equal(v.v1After, null);
  assert.deepEqual(pmMomentum({ mass: 1500, velocity: -72, vUnit: 'kmh' }).values.result, { n: -30000, u: 'kg m/s' });
  assert.deepEqual(pmMomentum({ find: 'm', momentum: 30000, velocity: 20 }).values.result, { n: 1500, u: 'kg' });
  assert.deepEqual(pmMomentum({ find: 'v', momentum: 30000, mass: 1500, vUnit: 'kmh' }).values.result, { n: 72, u: 'km/h' });
  close(pmMomentum({ mass: 1, mUnit: 'lb', velocity: 1, vUnit: 'fts', pUnit: 'lbfts' }).values.result.n, 1, 1e-6);
  // Perfectly inelastic: 30,000 / 2,500 = 12 m/s; energy 300 kJ to 180 kJ, 40% lost.
  const c = pmMomentum({ mode: 'collision', m1: 1500, v1: 20, m2: 1000, v2: 0 }).values;
  assert.deepEqual(c.v1After, { n: 12, u: 'm/s' });
  assert.deepEqual(c.v2After, { n: 12, u: 'm/s' });
  assert.deepEqual(c.keAfter, { n: 180, u: 'kJ' });
  assert.equal(c.keLost, 40);
  assert.equal(c.mass, null);
  // Elastic, equal masses: the velocities swap and no energy is lost.
  const e = pmMomentum({ mode: 'collision', kind: 'elastic', m1: 170, v1: 2, m2: 170, v2: 0, mUnit: 'g' }).values;
  assert.deepEqual(e.v1After, { n: 0, u: 'm/s' });
  assert.deepEqual(e.v2After, { n: 2, u: 'm/s' });
  assert.equal(e.keLost, 0);
  // Elastic, 2 kg at 3 m/s into 1 kg at rest: v1' = 1, v2' = 4.
  const e2 = pmMomentum({ mode: 'collision', kind: 'elastic', m1: 2, v1: 3, m2: 1, v2: 0 }).values;
  close(e2.v1After.n, 1, 1e-6);
  close(e2.v2After.n, 4, 1e-6);
  // Head on: equal and opposite momenta stop dead.
  assert.deepEqual(pmMomentum({ mode: 'collision', m1: 1000, v1: 10, m2: 1000, v2: -10 }).values.result, { n: 0, u: 'm/s' });
  // Bad input.
  assert.deepEqual(code(pmMomentum, { find: 'm', momentum: 100, velocity: 0 }), ['division_by_zero', 'velocity']);
  assert.deepEqual(code(pmMomentum, { find: 'm', momentum: 100, velocity: -5 }), ['negative_value', 'momentum']);
  assert.deepEqual(code(pmMomentum, { mass: 0, velocity: 1 }), ['below_min', 'mass']);
  assert.deepEqual(code(pmMomentum, { mass: 1, velocity: 2e5 }), ['above_max', 'velocity']);
  assert.deepEqual(code(pmMomentum, { mode: 'collision', kind: 'x', m1: 1, v1: 1, m2: 1, v2: 0 }), ['invalid_option', 'kind']);
});

// ---- 6. centripetal force ---------------------------------------------------------------------------

test('centripetal force: speed, rpm and period, friction and banking', () => {
  const v = pmCentripetal({ mass: 1500, radius: 50, speed: 50 }).values; // v = 13.8889, a = 3.85802
  assert.deepEqual(v.result, { n: 5.78704, u: 'kN' });
  assert.deepEqual(v.accel, { n: 3.85802, u: 'm/s²' });
  assert.equal(v.friction, 0.393);
  assert.deepEqual(v.bank, { n: 21.4751, u: '°' });
  close(v.lbf.n, 5787.037 / 4.4482216152605, 1e-5);
  // A 200 g ball on 1 m at 120 rpm: ω = 4π, a = 16π², F = 3.2π².
  const b = pmCentripetal({ mass: 200, mUnit: 'g', radius: 1, given: 'rpm', rpm: 120 }).values;
  close(b.result.n, 3.2 * Math.PI ** 2, 1e-5);
  assert.deepEqual(b.period, { n: 0.5, u: 's' });
  assert.equal(b.friction, null); // 16 g: no road can supply it
  assert.equal(b.bank, null);
  // Period: one turn in 2 s at 1 m: v = π, a = π².
  close(pmCentripetal({ mass: 1, radius: 1, given: 'period', period: 2 }).values.accel.n, Math.PI ** 2, 1e-5);
  // US units: 3,300 lb at 20 mph on a 100 ft radius.
  close(pmCentripetal({ mass: 3300, mUnit: 'lb', radius: 100, rUnit: 'ft', speed: 20, vUnit: 'mph' }).values.accel.n, (20 * 0.44704) ** 2 / 30.48, 1e-5);
  // Bad input.
  assert.deepEqual(code(pmCentripetal, { mass: 1, radius: 0, speed: 1 }), ['below_min', 'radius']);
  assert.deepEqual(code(pmCentripetal, { mass: 1, radius: 1, given: 'rpm', rpm: 0 }), ['below_min', 'rpm']);
  assert.deepEqual(code(pmCentripetal, { mass: 1, radius: 1, given: 'x' }), ['invalid_option', 'given']);
});

// ---- 7. angular acceleration ---------------------------------------------------------------------------

test('angular acceleration: change of speed, torque, tangential acceleration', () => {
  const v = pmAngularAccel({ w1: 0, w2: 3000, time: 5, radius: 0.1 }).values; // 100π / 5 = 20π
  close(v.result.n, 20 * Math.PI, 1e-5);
  assert.deepEqual(v.rpmPerS, { n: 600, u: 'rpm per s' });
  assert.deepEqual(v.revs2, { n: 10, u: 'rev/s²' });
  assert.deepEqual(v.turned, { n: 125, u: 'rev' }); // average 1,500 rpm for 5 s
  close(v.tangential.n, 2 * Math.PI, 1e-5);
  assert.equal(v.timeToStop, null);
  // Slowing from 600 to 200 rpm in 4 s: -100 rpm per s, 26.67 turns, 2 s more to stop.
  const s = pmAngularAccel({ w1: 600, w2: 200, time: 4, radius: 12, rUnit: 'in' }).values;
  assert.deepEqual(s.rpmPerS, { n: -100, u: 'rpm per s' });
  assert.deepEqual(s.turned, { n: 26.6667, u: 'rev' });
  assert.deepEqual(s.timeToStop, { n: 2, u: 's' });
  // Torque: 10 N m on 0.5 kg m² = 20 rad/s²; 1 lbf ft on 1 lb ft².
  assert.deepEqual(pmAngularAccel({ mode: 'torque', torque: 10, inertia: 0.5, radius: 0.3 }).values.result, { n: 20, u: 'rad/s²' });
  close(pmAngularAccel({ mode: 'torque', torque: 1, tqUnit: 'lbfft', inertia: 1, iUnit: 'lbft2', radius: 1 }).values.result.n, (4.4482216152605 * 0.3048) / (0.45359237 * 0.3048 ** 2), 1e-5);
  assert.equal(pmAngularAccel({ mode: 'torque', torque: 10, inertia: 0.5, radius: 0.3 }).values.turned, null);
  // Tangential: 2 m/s² at 0.1 m = 20 rad/s²; 1 g at 1 m.
  assert.deepEqual(pmAngularAccel({ mode: 'tangential', at: 2, radius: 0.1 }).values.result, { n: 20, u: 'rad/s²' });
  close(pmAngularAccel({ mode: 'tangential', at: 1, atUnit: 'g', radius: 1 }).values.result.n, 9.80665);
  // Bad input.
  assert.deepEqual(code(pmAngularAccel, { w1: 0, w2: 100, time: 0, radius: 1 }), ['below_min', 'time']);
  assert.deepEqual(code(pmAngularAccel, { mode: 'torque', torque: 1, inertia: 0, radius: 1 }), ['below_min', 'inertia']);
  assert.deepEqual(code(pmAngularAccel, { mode: 'x', radius: 1 }), ['invalid_option', 'mode']);
});

// ---- 8. braking distance -----------------------------------------------------------------------------------

test('braking distance: reaction plus v² / (2 μ g), slopes, table', () => {
  const v = pmBraking({ speed: 100 }).values; // 27.7778 m/s, μ 0.7
  assert.deepEqual(v.reactionDist, { n: 41.6667, u: 'm' });
  close(v.brakingDist.n, (100 / 3.6) ** 2 / (2 * 0.7 * 9.80665), 1e-5);
  assert.deepEqual(v.brakingDist, { n: 56.2013, u: 'm' });
  assert.deepEqual(v.result, { n: 97.868, u: 'm' });
  assert.deepEqual(v.decelG, { n: 0.7, u: 'g' });
  assert.equal(v.rows.length, 7); // 30 to 130 km/h plus 100
  assert.deepEqual(v.rows[3].speed, { n: 90, u: 'km/h' });
  // Double the speed, four times the braking distance.
  close(pmBraking({ speed: 100, reaction: 0 }).values.brakingDist.n * 4, pmBraking({ speed: 200, reaction: 0 }).values.brakingDist.n, 1e-5);
  // mph gives feet: 60 mph for 1.5 s is exactly 132 ft.
  const m = pmBraking({ speed: 60, vUnit: 'mph', surface: 'wet' }).values;
  assert.deepEqual(m.reactionDist, { n: 132, u: 'ft' });
  close(m.brakingDist.n * 0.3048, (60 * 0.44704) ** 2 / (2 * 0.4 * 9.80665), 1e-5);
  // Slope: 5% downhill on snow, a = g (0.2 cos θ - sin θ).
  const th = Math.atan(0.05);
  close(pmBraking({ speed: 50, surface: 'snow', grade: -5, reaction: 0 }).values.brakingDist.n, (50 / 3.6) ** 2 / (2 * 9.80665 * (0.2 * Math.cos(th) - Math.sin(th))), 1e-5);
  assert.ok(pmBraking({ speed: 50, grade: 10 }).values.brakingDist.n < pmBraking({ speed: 50, grade: 0 }).values.brakingDist.n);
  assert.equal(pmBraking({ speed: 50, surface: 'custom', mu: 0.9 }).values.mu, 0.9);
  // Bad input.
  assert.deepEqual(code(pmBraking, { speed: 50, surface: 'ice', grade: -15 }), ['below_min', 'grade']);
  assert.deepEqual(code(pmBraking, { speed: 0 }), ['below_min', 'speed']);
  assert.deepEqual(code(pmBraking, { speed: 301 }), ['above_max', 'speed']);
  assert.deepEqual(code(pmBraking, { speed: 50, reaction: 6 }), ['above_max', 'reaction']);
  assert.deepEqual(code(pmBraking, { speed: 50, surface: 'custom', mu: 0.01 }), ['below_min', 'mu']);
  assert.deepEqual(code(pmBraking, { speed: 50, surface: 'gravel' }), ['invalid_option', 'surface']);
  assert.deepEqual(code(pmBraking, { speed: 50, vUnit: 'ms' }), ['invalid_option', 'vUnit']);
});

// ---- 9. engine displacement ------------------------------------------------------------------------------

test('engine displacement: cc, litres, cubic inches, compression ratio', () => {
  const v = pmDisplacement({ bore: 86, stroke: 86, cylinders: 4, chamber: 50 }).values; // π x 8.6³ cc
  close(v.result.n, Math.PI * 8.6 ** 3, 1e-5);
  assert.deepEqual(v.result, { n: 1998.23, u: 'cc' });
  assert.deepEqual(v.perCylinder, { n: 499.557, u: 'cc' });
  assert.deepEqual(v.compression, { n: 10.9911, u: ': 1' });
  assert.equal(v.shape, 'square');
  assert.equal(pmDisplacement({ bore: 86, stroke: 86 }).values.compression, null);
  // The 350: π / 4 x 4² x 3.48 x 8 = 111.36π in³.
  const c = pmDisplacement({ bore: 4, stroke: 3.48, unit: 'in', cylinders: 8 }).values;
  close(c.cubicInches.n, 111.36 * Math.PI, 1e-5);
  assert.deepEqual(c.result, { n: 5732.98, u: 'cc' });
  assert.equal(c.shape, 'oversquare');
  assert.equal(c.ratio, 1.149);
  assert.equal(pmDisplacement({ bore: 80, stroke: 90 }).values.shape, 'undersquare');
  assert.deepEqual(pmDisplacement({ bore: 8.6, stroke: 8.6, unit: 'cm' }).values.result, v.result);
  // Bad input.
  assert.deepEqual(code(pmDisplacement, { bore: 86, stroke: 86, cylinders: 2.5 }), ['not_an_integer', 'cylinders']);
  assert.deepEqual(code(pmDisplacement, { bore: 86, stroke: 86, cylinders: 0 }), ['below_min', 'cylinders']);
  assert.deepEqual(code(pmDisplacement, { bore: 0, stroke: 86 }), ['below_min', 'bore']);
  assert.deepEqual(code(pmDisplacement, { bore: 86, stroke: 86, chamber: -1 }), ['below_min', 'chamber']);
  assert.deepEqual(code(pmDisplacement, { bore: 86, stroke: 86, unit: 'ft' }), ['invalid_option', 'unit']);
});

// ---- 10. escape velocity --------------------------------------------------------------------------------

test('escape velocity: named bodies, heights, custom mass and radius', () => {
  const e = pmEscape({ body: 'earth' }).values;
  close(e.ms.n, Math.sqrt((2 * 3.986004e14) / 6.3781e6), 1e-5);
  assert.deepEqual(e.result, { n: 11.1799, u: 'km/s' });
  assert.deepEqual(e.orbit, { n: 7.90539, u: 'km/s' });
  assert.equal(e.vsEarth, 1);
  assert.equal(e.lightShare, null);
  assert.equal(e.massSci, '5.9722 × 10²⁴ kg');
  assert.deepEqual(pmEscape({ body: 'moon' }).values.result, { n: 2.3752, u: 'km/s' });
  assert.deepEqual(pmEscape({ body: 'mars' }).values.result, { n: 5.02206, u: 'km/s' });
  assert.deepEqual(pmEscape({ body: 'jupiter' }).values.result, { n: 59.5321, u: 'km/s' });
  assert.deepEqual(pmEscape({ body: 'sun' }).values.result, { n: 617.674700275, u: 'km/s' });
  // 400 km up: r = 6,778.1 km.
  const iss = pmEscape({ body: 'earth', altitude: 400 }).values;
  close(iss.ms.n, Math.sqrt((2 * 3.986004e14) / 6.7781e6), 1e-5);
  assert.deepEqual(iss.distance, { n: 6778.1, u: 'km' });
  close(pmEscape({ body: 'earth', altitude: 100, hUnit: 'mi' }).values.ms.n, Math.sqrt((2 * 3.986004e14) / (6.3781e6 + 160934.4)), 1e-5);
  // Custom: one Earth mass and one Earth radius is the Earth again; kg in, miles in.
  close(pmEscape({ body: 'custom', mass: 1, mUnit: 'earth', radius: 1, rUnit: 'earth' }).values.ms.n, e.ms.n, 1e-9);
  close(pmEscape({ body: 'custom', mass: 5.97e24, mUnit: 'kg', radius: 6371, rUnit: 'km' }).values.ms.n, Math.sqrt((2 * 6.6743e-11 * 5.97e24) / 6.371e6), 1e-5);
  // A compact star: 1 solar mass in 10 km is near light speed, so the share shows.
  assert.ok(pmEscape({ body: 'custom', mass: 1, mUnit: 'sun', radius: 10, rUnit: 'km' }).values.lightShare > 50);
  assert.equal(PM_BODY.moon.r, 1.7381e6);
  // Bad input.
  assert.deepEqual(code(pmEscape, { body: 'custom', mass: 0, radius: 1 }), ['below_min', 'mass']);
  assert.deepEqual(code(pmEscape, { body: 'custom', mass: 1, radius: 0 }), ['below_min', 'radius']);
  assert.deepEqual(code(pmEscape, { body: 'earth', altitude: -1 }), ['below_min', 'altitude']);
  assert.deepEqual(code(pmEscape, { body: 'venus' }), ['invalid_option', 'body']);
  assert.deepEqual(code(pmEscape, { body: 'custom', mass: 1, mUnit: 'lb', radius: 1 }), ['invalid_option', 'mUnit']);
});

// ---- 11. lever -----------------------------------------------------------------------------------------

test('lever: four unknowns, classes, fulcrum force', () => {
  const v = pmLever({ load: 100, loadArm: 0.25, effortArm: 1.5 }).values;
  assert.deepEqual(v.result, { n: 16.6667, u: 'kgf' });
  assert.equal(v.advantage, 6);
  assert.deepEqual(v.fulcrum, { n: 116.667, u: 'kgf' });
  assert.deepEqual(v.barLength, { n: 1.75, u: 'm' });
  assert.deepEqual(v.effortN, { n: 163.444, u: 'N' }); // 16.667 x 9.80665
  close(v.moment.n, 100 * 9.80665 * 0.25, 1e-5);
  assert.deepEqual(pmLever({ find: 'load', effort: 20, loadArm: 0.25, effortArm: 1.5 }).values.result, { n: 120, u: 'kgf' });
  assert.deepEqual(pmLever({ find: 'effortArm', load: 30, effort: 20, loadArm: 1.5 }).values.result, { n: 2.25, u: 'm' });
  assert.deepEqual(pmLever({ find: 'loadArm', load: 30, effort: 20, effortArm: 2.25 }).values.result, { n: 1.5, u: 'm' });
  // Second class (wheelbarrow): fulcrum carries load - effort.
  const w = pmLever({ leverClass: 'second', load: 220, fUnit: 'lbf', loadArm: 1, effortArm: 5, dUnit: 'ft' }).values;
  assert.deepEqual(w.result, { n: 44, u: 'lbf' });
  assert.deepEqual(w.fulcrum, { n: 176, u: 'lbf' });
  assert.deepEqual(w.barLength, { n: 5, u: 'ft' });
  close(w.moment.n, 220 * 4.4482216152605 * 0.3048, 1e-5);
  // Third class (forearm): effort larger than the load.
  const t = pmLever({ leverClass: 'third', load: 5, loadArm: 0.35, effortArm: 0.05 }).values;
  assert.deepEqual(t.result, { n: 35, u: 'kgf' });
  assert.deepEqual(t.fulcrum, { n: 30, u: 'kgf' });
  // Bad input.
  assert.deepEqual(code(pmLever, { leverClass: 'second', load: 100, loadArm: 2, effortArm: 1 }), ['invalid_option', 'leverClass']);
  assert.deepEqual(code(pmLever, { leverClass: 'third', load: 100, loadArm: 1, effortArm: 2 }), ['invalid_option', 'leverClass']);
  assert.deepEqual(code(pmLever, { leverClass: 'fourth', load: 100, loadArm: 1, effortArm: 2 }), ['invalid_option', 'leverClass']);
  assert.deepEqual(code(pmLever, { load: 0, loadArm: 1, effortArm: 2 }), ['below_min', 'load']);
  assert.deepEqual(code(pmLever, { load: 1, loadArm: 1, effortArm: 2e4 }), ['above_max', 'effortArm']);
  assert.deepEqual(code(pmLever, { find: 'x', load: 1, loadArm: 1, effortArm: 1 }), ['invalid_option', 'find']);
});

// ---- 12. terminal velocity -----------------------------------------------------------------------------------

test('terminal velocity: baseball, area input, altitude, build-up table', () => {
  const A = Math.PI * 0.037 ** 2;
  const vt = Math.sqrt((2 * 0.145 * 9.80665) / (1.225 * A * 0.47));
  const v = pmTerminal({ mass: 0.145, diameter: 7.4 }).values;
  close(v.ms.n, vt, 1e-5);
  assert.deepEqual(v.ms, { n: 33.8895422652, u: 'm/s' });
  assert.deepEqual(v.result, { n: 122.002, u: 'km/h' });
  assert.equal(v.density, 1.225);
  close(v.t90.n, (vt / 9.80665) * Math.atanh(0.9), 1e-5);
  close(v.d90.n, -((vt * vt) / (2 * 9.80665)) * Math.log(1 - 0.81), 1e-5);
  assert.deepEqual(v.rows[0], { t: { n: 1, u: 's' }, speed: { n: 34.3504647946, u: 'km/h' }, share: 28.2, fallen: { n: 4.83638, u: 'm' } });
  assert.equal(v.rows[v.rows.length - 1].share, 99);
  // US units switch the outputs to mph and feet.
  const us = pmTerminal({ mass: 0.32, mUnit: 'lb', diameter: 2.9, dUnit: 'in' }).values;
  assert.equal(us.result.u, 'mph');
  assert.equal(us.d90.u, 'ft');
  // Frontal area and custom Cd at 3,000 m: √(2 x 80 x g / (0.90925 x 0.5 x 1)).
  const s = pmTerminal({ mass: 80, sizeBy: 'area', area: 0.5, shape: 'custom', cd: 1, altitude: 3000 }).values;
  close(s.ms.n, Math.sqrt((2 * 80 * 9.80665) / (pmIsaDensity(3000) * 0.5)), 1e-5);
  assert.deepEqual(s.dragArea, { n: 0.5, u: 'm²' });
  // Four times the mass, twice the terminal velocity.
  close(pmTerminal({ mass: 4, diameter: 10, shape: 'cube' }).values.ms.n, 2 * pmTerminal({ mass: 1, diameter: 10, shape: 'cube' }).values.ms.n, 1e-5);
  // Bad input.
  assert.deepEqual(code(pmTerminal, { mass: 0, diameter: 1 }), ['below_min', 'mass']);
  assert.deepEqual(code(pmTerminal, { mass: 1, diameter: 1, altitude: 20001 }), ['above_max', 'altitude']);
  assert.deepEqual(code(pmTerminal, { mass: 1, diameter: 1, shape: 'custom', cd: 0 }), ['below_min', 'cd']);
  assert.deepEqual(code(pmTerminal, { mass: 1, diameter: 1, shape: 'star' }), ['invalid_option', 'shape']);
  assert.deepEqual(code(pmTerminal, { mass: 1, sizeBy: 'x' }), ['invalid_option', 'sizeBy']);
});

// ---- 13. thermal expansion ----------------------------------------------------------------------------------

test('thermal expansion: linear, area, volume, water by density, units and limits', () => {
  const v = pmThermal({ length: 10, t1: 20, t2: 60 }).values; // 12e-6 x 10 x 40
  assert.deepEqual(v.result, { n: 0.0048, u: 'm' });
  assert.deepEqual(v.mm, { n: 4.8, u: 'mm' });
  assert.deepEqual(v.finalFine, { n: 10004.8, u: 'mm' });
  assert.equal(v.percent, 0.048);
  assert.deepEqual(v.coef, { n: 12, u: 'x 10^-6 /K' });
  // Cooling shrinks.
  assert.deepEqual(pmThermal({ length: 10, t1: 60, t2: 20 }).values.result, { n: -0.0048, u: 'm' });
  // Area 2α, solid volume 3α.
  assert.deepEqual(pmThermal({ mode: 'area', area: 1, t1: 20, t2: 120, material: 'aluminium' }).values.result, { n: 0.00462, u: 'm²' });
  assert.deepEqual(pmThermal({ mode: 'volume', volume: 1, t1: 20, t2: 120, material: 'copper' }).values.result, { n: 0.00495, u: 'L' });
  // Fahrenheit: 88 °F = 48.889 K; 20 ft of aluminium grows 0.022587 ft.
  close(pmThermal({ length: 20, lUnit: 'ft', t1: 32, t2: 120, tUnit: 'f', material: 'aluminium' }).values.result.n, 23.1e-6 * 20 * (88 / 1.8), 1e-5);
  // Kelvin gives the same as Celsius.
  assert.deepEqual(pmThermal({ length: 10, t1: 293.15, t2: 333.15, tUnit: 'k' }).values.result, v.result);
  // Custom coefficient per °F: 6.5e-6 /°F = 11.7e-6 /°C.
  close(pmThermal({ material: 'custom', coef: 6.5, coefUnit: 'perF', length: 10, t1: 20, t2: 60 }).values.result.n, 6.5e-6 * 1.8 * 10 * 40, 1e-5);
  // Petrol: 950e-6 x 50 x 25 = 1.1875 L; custom volume coefficient used as β.
  assert.deepEqual(pmThermal({ mode: 'volume', material: 'petrol', volume: 50, t1: 10, t2: 35 }).values.result, { n: 1.1875, u: 'L' });
  close(pmThermal({ mode: 'volume', material: 'custom', coef: 1000, volume: 1, t1: 0, t2: 10 }).values.result.n, 0.01, 1e-9);
  // Water: from the densities, 200 L from 15 to 60 °C gains 200 x (ρ15 / ρ60 - 1).
  const w = pmThermal({ mode: 'volume', material: 'water', volume: 200, t1: 15, t2: 60 }).values;
  close(w.result.n, 200 * (pmWaterDensity(15) / pmWaterDensity(60) - 1), 1e-5);
  assert.deepEqual(w.result, { n: 3.23449, u: 'L' });
  assert.equal(w.litres, null); // already litres
  assert.deepEqual(pmThermal({ mode: 'volume', material: 'water', volume: 1, vUnit: 'gal', t1: 59, t2: 140, tUnit: 'f' }).values.litres.u, 'L');
  // Water shrinks from 0 to 4 °C.
  assert.ok(pmThermal({ mode: 'volume', material: 'water', volume: 1, t1: 0, t2: 4 }).values.result.n < 0);
  // Bad input.
  assert.deepEqual(code(pmThermal, { length: 1, t1: -300, t2: 20 }), ['below_absolute_zero', 't1']);
  assert.deepEqual(code(pmThermal, { length: 1, t1: 20, t2: -1, tUnit: 'k' }), ['below_absolute_zero', 't2']);
  assert.deepEqual(code(pmThermal, { length: 1, t1: 20, t2: 1600 }), ['above_max', 't2']);
  assert.deepEqual(code(pmThermal, { material: 'water', length: 1, t1: 20, t2: 60 }), ['invalid_option', 'material']);
  assert.deepEqual(code(pmThermal, { mode: 'volume', material: 'water', volume: 1, t1: 20, t2: 120 }), ['above_max', 't2']);
  assert.deepEqual(code(pmThermal, { mode: 'volume', material: 'water', volume: 1, t1: -5, t2: 20 }), ['below_min', 't1']);
  assert.deepEqual(code(pmThermal, { material: 'wood', length: 1, t1: 20, t2: 60 }), ['invalid_option', 'material']);
  assert.deepEqual(code(pmThermal, { length: 0, t1: 20, t2: 60 }), ['below_min', 'length']);
  assert.deepEqual(code(pmThermal, { length: 1, t1: 20, t2: 60, tUnit: 'r' }), ['invalid_option', 'tUnit']);
});

// ---- tool definitions ------------------------------------------------------------------------------------------

test('tools: ids, art, answers reproduced by the engine', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 13);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 13 }, (_, i) => `PM${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.ok(ART[t.slug], t.slug);
    assert.equal(t.batch, 26);
    assert.equal(t.status, 'HOLD');
  }
  // Figures quoted in the answers.
  assert.deepEqual(runEx('gravitational-force-calculator').values.result, { n: 327.041, u: 'nN' });
  assert.deepEqual(runEx('gravitational-force-calculator', 'earth-moon').values.resultSci, '1.9816 × 10²⁰ N');
  assert.deepEqual(runEx('pendulum-calculator').values.result, { n: 2.00736, u: 's' });
  assert.equal(Math.round(runEx('angular-velocity-calculator').values.accelG.n), 403);
  assert.equal(runEx('efficiency-calculator', 'chain').values.efficiency, 68.4);
  assert.equal(runEx('momentum-calculator', 'crash').values.keLost, 40);
  assert.equal(Math.round(runEx('centripetal-force-calculator').values.result.n * 1000), 5787);
  assert.deepEqual(runEx('angular-acceleration-calculator').values.turned, { n: 125, u: 'rev' });
  assert.equal(Math.round(runEx('braking-distance-calculator').values.result.n * 10) / 10, 97.9);
  assert.equal(Math.round(runEx('engine-displacement-calculator', 'v8-350').values.cubicInches.n * 10) / 10, 349.8);
  assert.equal(Math.round(runEx('escape-velocity-calculator').values.kmh.n / 10) * 10, 40250);
  assert.equal(Math.round(runEx('lever-calculator').values.effortN.n), 163);
  assert.equal(Math.round(runEx('terminal-velocity-calculator', 'baseball').values.d90.n), 97);
  assert.equal(Math.round(runEx('thermal-expansion-calculator', 'hot-water').values.result.n * 10) / 10, 3.2);
  // Examples in other units run through the form.
  assert.equal(runEx('pendulum-calculator', 'measure-g').ok, true);
  assert.equal(runEx('lever-calculator', 'seesaw').values.result.n, 2.25);
});
