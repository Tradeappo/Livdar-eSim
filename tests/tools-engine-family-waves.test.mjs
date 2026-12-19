// Family waves: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pwEarthCurvature, pwThreePhase, pwWireSize, pwTimeDilation, pwMassEnergy, pwSchwarzschild, pwSnell,
  pwCarnot, pwDoppler, pwRedshift, pwRlc, pwRms, pwTnt,
  pwScaled, pwTime, pwLength, pwMass, pwTntQty, pwCurve, pwReflectance, pwImpedance,
  PW_C, PW_G, PW_EARTH_R, PW_MASS, PW_AWG_LIST, PW_MM2_SIZES, PW_TNT, PW_PC, PW_LY,
} from '../lib/tools-engine/families/waves/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/waves/tools.js';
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
const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
const C2 = PW_C * PW_C;

// ---- helpers ------------------------------------------------------------------------

test('helpers: SI prefixes, times, lengths, masses, TNT', () => {
  assert.deepEqual(pwScaled(1500, 'Ω'), { n: 1.5, u: 'kΩ' });
  assert.deepEqual(pwScaled(0.00002, 's'), { n: 20, u: 'µs' });
  assert.deepEqual(pwScaled(999999.9999, 'Hz'), { n: 1, u: 'MHz' }); // rounds up into the next prefix
  assert.deepEqual(pwScaled(0, 'J'), { n: 0, u: 'J' });
  assert.deepEqual(pwScaled(1.5e-30, 'm'), { n: 1.5, u: 'qm' });
  assert.deepEqual(pwTime(90), { n: 90, u: 's' });
  assert.deepEqual(pwTime(600), { n: 10, u: 'min' });
  assert.deepEqual(pwTime(36000), { n: 10, u: 'h' });
  assert.deepEqual(pwTime(10 * 86400), { n: 10, u: 'days' });
  assert.deepEqual(pwTime(3 * 365.25 * 86400), { n: 3, u: 'years' });
  assert.deepEqual(pwLength(0.5), { n: 500, u: 'mm' });
  assert.deepEqual(pwLength(2500), { n: 2.5, u: 'km' });
  assert.deepEqual(pwLength(149597870700 * 2), { n: 2, u: 'au' });
  assert.deepEqual(pwMass(0.5), { n: 500, u: 'g' });
  assert.deepEqual(pwMass(5), { n: 5, u: 'kg' });
  assert.deepEqual(pwMass(5000), { n: 5, u: 't' });
  assert.deepEqual(pwTntQty(4184), { n: 1, u: 'g TNT' }); // 1 g of TNT = 4,184 J
  assert.deepEqual(pwTntQty(4.184e12), { n: 1, u: 'kt TNT' });
  assert.deepEqual(pwTntQty(4.184e15), { n: 1, u: 'Mt TNT' });
  assert.equal(PW_C, 299792458);
  assert.equal(PW_G, 6.6743e-11);
  close(PW_PC / PW_LY, 3.26156, 1e-5);
});

// ---- 1. Earth curvature ------------------------------------------------------------

test('earth curvature: drop, horizon, hidden height, refraction k = 0.13', () => {
  const R = PW_EARTH_R;
  // Drop over 10 km: R (1 - cos(d / R)), about d² / 2R = 7.848 m.
  const g = pwCurve(10000, 0, R);
  close(g.drop, R * (1 - Math.cos(10000 / R)), 1e-9);
  close(g.drop, 1e8 / (2 * R), 1e-6);
  assert.equal(g.horizon, 0);
  // Horizon from 2 m: about √(2Rh) = 5,048 m.
  close(pwCurve(1, 2, R).horizon, Math.sqrt(2 * R * 2), 1e-6);
  const v = pwEarthCurvature({ distance: 20, observer: 2, target: 100 }).values;
  const rest = 20000 - R * Math.atan(Math.sqrt(2 * (2 * R + 2)) / R);
  close(v.hiddenGeo.n, R * (1 / Math.cos(rest / R) - 1), 1e-6);
  assert.equal(Math.round(v.hiddenGeo.n * 100) / 100, 17.54);
  assert.equal(Math.round(v.hiddenRefr.n * 100) / 100, 14.53);
  assert.deepEqual(v.result, v.hiddenRefr);
  assert.equal(Math.round(v.dropGeo.n * 100) / 100, 31.39);
  close(v.dropRefr.n, v.dropGeo.n * 0.87, 1e-4); // the drop scales with 1 - k
  assert.equal(Math.round(v.horizon.n * 100) / 100, 5.41);
  close(v.visible.n, 100 - v.hiddenRefr.n, 1e-9);
  assert.equal(v.hiddenShare, 14.53);
  assert.deepEqual(v.radius, { n: 7322.9986, u: 'km' }); // 6,371.0088 / 0.87
  assert.equal(v.rows.length, 9);
  // No refraction: the headline is the geometric hidden height; the target is optional.
  const n = pwEarthCurvature({ distance: 10, observer: 0, target: 0, refraction: 'none' }).values;
  assert.equal(n.result.n, n.hiddenGeo.n);
  assert.equal(n.visible, null);
  assert.equal(n.hiddenShare, null);
  // A target below the horizon is not hidden at all.
  assert.equal(pwEarthCurvature({ distance: 2, observer: 2, target: 10 }).values.result.n, 0);
  // US units: 12 miles from 6 ft; 8 inches x miles² is the old rule for the drop.
  const us = pwEarthCurvature({ units: 'us', distance: 1, observer: 0, target: 0, refraction: 'none' }).values;
  assert.equal(Math.round(us.dropGeo.n * 12 * 10) / 10, 8);
  assert.deepEqual(code(pwEarthCurvature, { distance: 0, observer: 2, target: 0 }), ['below_min', 'distance']);
  assert.deepEqual(code(pwEarthCurvature, { distance: 2001, observer: 2, target: 0 }), ['above_max', 'distance']);
  assert.deepEqual(code(pwEarthCurvature, { distance: 20, observer: -1, target: 0 }), ['below_min', 'observer']);
  assert.deepEqual(code(pwEarthCurvature, { units: 'nm', distance: 20, observer: 2, target: 0 }), ['invalid_option', 'units']);
  assert.deepEqual(code(pwEarthCurvature, { distance: 20, observer: 2, target: 0, refraction: 'x' }), ['invalid_option', 'refraction']);
});

// ---- 2. Three phase current ----------------------------------------------------------

test('three phase: current from kW, kVA and hp, power from current', () => {
  const v = pwThreePhase({ power: 10, voltage: 400, pf: 0.85 }).values;
  close(v.result.n, 10000 / (Math.sqrt(3) * 400 * 0.85), 1e-7); // 16.98 A
  assert.equal(Math.round(v.result.n * 100) / 100, 16.98);
  assert.equal(Math.round(v.apparent.n * 100) / 100, 11.76);
  assert.equal(v.real.n, 10);
  close(v.reactive.n, Math.sqrt(v.apparent.n ** 2 - 100), 1e-6);
  assert.equal(Math.round(v.single.n * 100) / 100, 50.94);
  assert.equal(v.output, null);
  assert.equal(v.rows.length, 6);
  // kVA: the power factor does not change the current.
  close(pwThreePhase({ power: 12, pUnit: 'kva', voltage: 400, pf: 0.5 }).values.result.n, 12000 / (Math.sqrt(3) * 400), 1e-7);
  // Line to neutral 230 V is 398.37 V line to line.
  close(pwThreePhase({ power: 10, voltage: 230, vType: 'ln', pf: 1 }).values.vll.n, 230 * Math.sqrt(3), 1e-7);
  // A 15 hp motor, 91% efficient, PF 0.88 at 480 V: 11,185.5 W / 0.91 / 0.88 / (√3 x 480) = 16.80 A.
  const m = pwThreePhase({ power: 15, pUnit: 'hp', voltage: 480, pf: 0.88, eff: 91 }).values;
  close(m.result.n, (15 * 745.69987158227022) / 0.91 / 0.88 / (Math.sqrt(3) * 480), 1e-7);
  close(m.output.n, 11.1855, 1e-4);
  // Power from 32 A at 400 V, PF 0.9: √3 x 400 x 32 x 0.9 = 19.95 kW.
  const p = pwThreePhase({ find: 'power', current: 32, voltage: 400, pf: 0.9 }).values;
  close(p.result.n, (Math.sqrt(3) * 400 * 32 * 0.9) / 1000, 1e-7);
  assert.equal(p.result.u, 'kW');
  assert.equal(pwThreePhase({ find: 'power', current: 32, voltage: 400, pUnit: 'kva' }).values.result.u, 'kVA');
  assert.deepEqual(code(pwThreePhase, { power: 10, voltage: 400, pf: 0 }), ['below_min', 'pf']);
  assert.deepEqual(code(pwThreePhase, { power: 10, voltage: 400, pf: 1.1 }), ['above_max', 'pf']);
  assert.deepEqual(code(pwThreePhase, { power: 10, voltage: 400, eff: 0 }), ['below_min', 'eff']);
  assert.deepEqual(code(pwThreePhase, { power: 0, voltage: 400 }), ['below_min', 'power']);
  assert.deepEqual(code(pwThreePhase, { power: 10, voltage: 0 }), ['below_min', 'voltage']);
  assert.deepEqual(code(pwThreePhase, { find: 'x', power: 10, voltage: 400 }), ['invalid_option', 'find']);
  assert.deepEqual(code(pwThreePhase, { power: 10, voltage: 400, vType: 'x' }), ['invalid_option', 'vType']);
});

// ---- 3. Wire size -----------------------------------------------------------------------

test('wire size: minimum area for a drop limit, next metric and AWG sizes', () => {
  const v = pwWireSize({ length: 30, current: 16, voltage: 230 }).values;
  close(v.result.n, (2 * 30 * 16 * (1 / 58)) / 6.9, 1e-7); // 2.3988 mm²
  assert.deepEqual(v.metric, { n: 2.5, u: 'mm²' });
  assert.equal(v.metricDrop, 2.88); // the same run in the voltage drop calculator
  assert.equal(v.awg, '12 AWG');
  assert.deepEqual(v.allowed, { n: 6.9, u: 'V' });
  close(v.kcmil.n, v.result.n / 0.506707479, 1e-7);
  assert.equal(v.rows.length, PW_MM2_SIZES.length);
  assert.equal(v.rows.find((r) => r.size === '1.5 mm²').ok, 'over');
  assert.equal(v.rows.find((r) => r.size === '2.5 mm²').ok, 'ok');
  // 100 ft, 15 A at 120 V: 4.38 mm², so 10 AWG (5.26 mm²) at 2.50%.
  const us = pwWireSize({ length: 100, lUnit: 'ft', current: 15, voltage: 120, sizes: 'awg' }).values;
  close(us.result.n, (2 * 30.48 * 15 * (1 / 58)) / 3.6, 1e-7);
  assert.equal(us.awg, '10 AWG');
  assert.equal(us.awgDrop, 2.5);
  assert.deepEqual(us.metric, { n: 6, u: 'mm²' });
  assert.equal(us.rows.length, PW_AWG_LIST.length);
  // Three phase aluminium uses √3 and 0.028264 ohm mm²/m.
  const al = pwWireSize({ phase: 'three', material: 'al', length: 80, current: 40, voltage: 400, maxDrop: 2 }).values;
  close(al.result.n, (Math.sqrt(3) * 80 * 40 * 0.028264) / 8, 1e-7);
  assert.deepEqual(al.metric, { n: 25, u: 'mm²' });
  // A warmer conductor needs more copper: ρ x (1 + 0.00393 x 50).
  close(pwWireSize({ length: 30, current: 16, voltage: 230, temp: 70 }).values.result.n, v.result.n * (1 + 0.00393 * 50), 1e-7);
  // Beyond 630 mm² and 1,000 kcmil no size is offered.
  const big = pwWireSize({ length: 10000, current: 2000, voltage: 230, maxDrop: 1 });
  assert.equal(big.values.metric, null);
  assert.equal(big.values.awg, null);
  assert.equal(big.assumptions.length, 3);
  assert.deepEqual(code(pwWireSize, { length: 30, current: 16, voltage: 230, maxDrop: 0 }), ['below_min', 'maxDrop']);
  assert.deepEqual(code(pwWireSize, { length: 30, current: 16, voltage: 230, maxDrop: 21 }), ['above_max', 'maxDrop']);
  assert.deepEqual(code(pwWireSize, { length: 30, current: 16, voltage: 230, material: 'fe' }), ['invalid_option', 'material']);
  assert.deepEqual(code(pwWireSize, { length: 30, current: 16, voltage: 230, sizes: 'x' }), ['invalid_option', 'sizes']);
  assert.deepEqual(code(pwWireSize, { length: 30, current: 16, voltage: 230, temp: 151 }), ['above_max', 'temp']);
});

// ---- 4. Time dilation ----------------------------------------------------------------------

test('time dilation: Lorentz factor, orbit speed, gravity, both, either clock', () => {
  const v = pwTimeDilation({ time: 1, speed: 0.8 }).values;
  close(v.gamma, 5 / 3, 1e-6);
  close(v.result.n, 5 / 3, 1e-7);
  assert.equal(v.result.u, 'years');
  close(v.travelled.n, 0.8 * (5 / 3), 1e-7); // light-years
  assert.equal(v.rs, null);
  close(v.perDay.n, 0.4 * 24, 1e-7); // 1 - 0.6 of a day: 9.6 h
  // Observer time given: the traveller's clock shows 0.6 of it.
  close(pwTimeDilation({ given: 'observer', time: 1, speed: 0.8 }).values.result.n, 0.6, 1e-7);
  // 7.66 km/s: about v² / 2c² x 86,400 s = 28.2 µs a day.
  const o = pwTimeDilation({ time: 1, tUnit: 'days', speed: 7.66, sUnit: 'kms' }).values;
  assert.equal(o.perDay.u, 'µs');
  close(o.perDay.n, 0.5 * (7660 / PW_C) ** 2 * 86400 * 1e6, 1e-6);
  assert.equal(Math.round(o.perDay.n * 10) / 10, 28.2);
  // Gravity at the Earth's surface: GM / (r c²) x 86,400 s = 60.1 µs a day.
  const g = pwTimeDilation({ mode: 'gravity', time: 1, tUnit: 'days', mass: 1, mUnit: 'earth', radius: 6371 }).values;
  close(g.perDay.n, ((PW_G * PW_MASS.earth) / (6371000 * C2)) * 86400 * 1e6, 1e-6);
  assert.equal(Math.round(g.perDay.n * 10) / 10, 60.1);
  assert.equal(g.gamma, null);
  close(g.rs.n, ((2 * PW_G * PW_MASS.earth) / C2) * 1000, 1e-7);
  assert.equal(g.rs.u, 'mm');
  assert.equal(g.rows.length, 5);
  // Both effects multiply: the per day losses add up to first order.
  const b = pwTimeDilation({ mode: 'both', time: 1, tUnit: 'days', speed: 7.66, sUnit: 'kms', mass: 1, mUnit: 'earth', radius: 6371 }).values;
  close(b.perDay.n, o.perDay.n + g.perDay.n, 1e-6);
  assert.deepEqual(code(pwTimeDilation, { time: 1, speed: 1 }), ['above_max', 'speed']);
  assert.deepEqual(code(pwTimeDilation, { time: 1, speed: 299792.458, sUnit: 'kms' }), ['above_max', 'speed']);
  assert.deepEqual(code(pwTimeDilation, { time: 0, speed: 0.5 }), ['below_min', 'time']);
  assert.deepEqual(code(pwTimeDilation, { mode: 'gravity', time: 1, mass: 1, mUnit: 'sun', radius: 2, rUnit: 'km' }), ['below_min', 'radius']); // inside 2.95 km
  assert.deepEqual(code(pwTimeDilation, { mode: 'x', time: 1, speed: 0.5 }), ['invalid_option', 'mode']);
  assert.deepEqual(code(pwTimeDilation, { time: 1, speed: 0.5, given: 'x' }), ['invalid_option', 'given']);
});

// ---- 5. Mass energy --------------------------------------------------------------------------

test('mass energy: E = mc² both ways', () => {
  const v = pwMassEnergy({ mass: 1, mUnit: 'g', eUnit: 'gwh' }).values;
  close(v.result.n, (1e-3 * C2) / 3.6e12, 1e-7); // 24.97 GWh
  assert.equal(Math.round(v.result.n * 100) / 100, 24.97);
  assert.deepEqual(v.joules, { n: 89.875518, u: 'TJ' });
  assert.equal(Math.round(v.tnt.n * 100) / 100, 21.48);
  assert.equal(v.tnt.u, 'kt TNT');
  assert.equal(v.ev, null); // too large to read in eV
  assert.equal(v.sci, '8.988 × 10¹³');
  // 1 kWh is 40.06 ng.
  const m = pwMassEnergy({ find: 'mass', energy: 1, eUnit: 'kwh' }).values;
  assert.equal(m.result.u, 'ng');
  close(m.result.n, (3.6e6 / C2) * 1e12, 1e-7);
  // 1 u = 931.494 MeV.
  const u = pwMassEnergy({ mass: 1, mUnit: 'u', eUnit: 'mev' }).values;
  assert.equal(Math.round(u.result.n * 1000) / 1000, 931.494);
  assert.equal(pwMassEnergy({ find: 'mass', energy: 931.494, eUnit: 'mev', mUnit: 'u' }).values.result.u, 'u');
  assert.deepEqual(code(pwMassEnergy, { mass: 0 }), ['below_min', 'mass']);
  assert.deepEqual(code(pwMassEnergy, { find: 'mass', energy: -1 }), ['below_min', 'energy']);
  assert.deepEqual(code(pwMassEnergy, { mass: 1, mUnit: 'oz' }), ['invalid_option', 'mUnit']);
  assert.deepEqual(code(pwMassEnergy, { find: 'x', mass: 1 }), ['invalid_option', 'find']);
});

// ---- 6. Schwarzschild radius -------------------------------------------------------------------

test('schwarzschild radius: Sun, Earth, mass from radius, Hawking temperature', () => {
  const v = pwSchwarzschild({ mass: 1, mUnit: 'sun' }).values;
  close(v.rs.n * 1000, (2 * PW_G * 1.9885e30) / C2, 1e-7);
  assert.equal(Math.round(v.rs.n * 100) / 100, 2.95);
  assert.equal(v.rs.u, 'km');
  close(v.photon.n, 1.5 * v.rs.n, 1e-7);
  close(v.isco.n, 3 * v.rs.n, 1e-7);
  close(v.circumference.n, 2 * Math.PI * v.rs.n, 1e-7);
  assert.equal(Math.round(v.temperature.n * 10) / 10, 61.7);
  assert.equal(v.temperature.u, 'nK');
  assert.equal(v.kgSci, '1.9885 × 10³⁰ kg');
  const e = pwSchwarzschild({ mass: 1, mUnit: 'earth' }).values;
  close(e.result.n, ((2 * PW_G * PW_MASS.earth) / C2) * 1000, 1e-7);
  assert.equal(Math.round(e.result.n * 100) / 100, 8.87);
  // A 70 kg person: about 1.04 x 10⁻²⁵ m, 104 rontometres (10⁻²⁷ m).
  const p = pwSchwarzschild({ mass: 70, mUnit: 'kg' }).values;
  assert.equal(p.result.u, 'rm');
  assert.equal(p.sci, '1.0397 × 10⁻²⁵ m');
  assert.equal(Math.round(p.result.n), 104);
  assert.equal(p.sun, null);
  // Mass from radius: 2.953 km is one solar mass.
  close(pwSchwarzschild({ find: 'mass', radius: v.rs.n, rUnit: 'km', mUnit: 'sun' }).values.result.n, 1, 1e-6);
  assert.equal(pwSchwarzschild({ find: 'mass', radius: 1, rUnit: 'au', mUnit: 'sun' }).values.result.u, 'solar masses');
  assert.equal(v.rows.length, 6);
  assert.deepEqual(code(pwSchwarzschild, { mass: 0.0001 }), ['below_min', 'mass']);
  assert.deepEqual(code(pwSchwarzschild, { find: 'mass', radius: 0 }), ['below_min', 'radius']);
  assert.deepEqual(code(pwSchwarzschild, { mass: 1, mUnit: 'x' }), ['invalid_option', 'mUnit']);
});

// ---- 7. Snell's law -------------------------------------------------------------------------------

test('snell: refraction, incidence, critical angle, total internal reflection, Fresnel', () => {
  const v = pwSnell({ angle: 30, medium1: 'air', medium2: 'water' }).values;
  assert.equal(v.result.n, Math.round((Math.asin((1.000293 * 0.5) / 1.333) * 180) / Math.PI * 100) / 100);
  assert.deepEqual(v.result, { n: 22.04, u: '°' });
  assert.equal(v.critical, null);
  assert.equal(v.state, 'refracted');
  assert.equal(v.reflect, 2.14);
  assert.deepEqual(v.brewster, { n: 53.12, u: '°' });
  // Normal incidence: R = ((n1 - n2) / (n1 + n2))², 2% for air to water.
  close(pwReflectance(1, 1.333, 0, 0), (0.333 / 2.333) ** 2, 1e-12);
  // Water to air: critical angle 48.63°; at 50° the light is totally reflected.
  const w = pwSnell({ angle: 50, medium1: 'water', medium2: 'air' }).values;
  assert.deepEqual(w.critical, { n: 48.63, u: '°' });
  assert.equal(w.state, 'tir');
  assert.equal(w.result, null);
  assert.equal(w.reflect, 100);
  assert.deepEqual(pwSnell({ angle: 45, medium1: 'water', medium2: 'air' }).values.result, { n: 70.44, u: '°' });
  // Custom indices are used only with Other.
  assert.deepEqual(pwSnell({ angle: 30, medium1: 'custom', n1: 1, medium2: 'custom', n2: 2 }).values.result, { n: 14.48, u: '°' });
  assert.deepEqual(pwSnell({ angle: 30, medium1: 'air', n1: 3, medium2: 'water', n2: 3 }).values.result, { n: 22.04, u: '°' });
  // Reverse: a 20° ray inside crown glass came in from air at 31.31°.
  assert.deepEqual(pwSnell({ find: 'incidence', angle: 20, medium1: 'air', medium2: 'crown' }).values.result, { n: 31.31, u: '°' });
  assert.equal(pwSnell({ angle: 30 }).values.rows.length, 10);
  assert.deepEqual(code(pwSnell, { find: 'incidence', angle: 80, medium1: 'air', medium2: 'water' }), ['above_max', 'angle']);
  assert.deepEqual(code(pwSnell, { angle: 91 }), ['above_max', 'angle']);
  assert.deepEqual(code(pwSnell, { angle: 30, medium1: 'custom', n1: 0.5 }), ['below_min', 'n1']);
  assert.deepEqual(code(pwSnell, { angle: 30, medium2: 'gold' }), ['invalid_option', 'medium2']);
});

// ---- 8. Carnot ------------------------------------------------------------------------------------

test('carnot: efficiency in °C, °F and K, COP, bad temperatures', () => {
  const v = pwCarnot({ hot: 500, cold: 25 }).values;
  assert.equal(v.result, 61.44); // 1 - 298.15 / 773.15
  close(v.work.n, 100 * (1 - 298.15 / 773.15), 1e-7);
  close(v.work.n + v.rejected.n, 100, 1e-9);
  assert.equal(v.copHeating, 1.628);
  assert.equal(v.rows.length, 5);
  assert.equal(pwCarnot({ hot: 35, cold: 0 }).values.copHeating, 8.804); // 308.15 / 35
  assert.equal(pwCarnot({ unit: 'f', hot: 932, cold: 77 }).values.result, 61.44);
  assert.equal(pwCarnot({ unit: 'k', hot: 773.15, cold: 298.15 }).values.result, 61.44);
  assert.deepEqual(code(pwCarnot, { hot: 25, cold: 25 }), ['above_max', 'cold']);
  assert.deepEqual(code(pwCarnot, { hot: 25, cold: -300 }), ['below_absolute_zero', 'cold']);
  assert.deepEqual(code(pwCarnot, { unit: 'k', hot: -1, cold: 0 }), ['below_absolute_zero', 'hot']);
  assert.deepEqual(code(pwCarnot, { hot: 500, cold: 25, heat: 0 }), ['below_min', 'heat']);
  assert.deepEqual(code(pwCarnot, { unit: 'r', hot: 500, cold: 25 }), ['invalid_option', 'unit']);
});

// ---- 9. Doppler ----------------------------------------------------------------------------------

test('doppler: moving source, moving listener, passing, sonic limit', () => {
  const v = pwDoppler({ freq: 440, sound: 343, vs: 25, vo: 0 }).values;
  close(v.result.n, (440 * 343) / 318, 1e-7);
  close(v.recede.n, (440 * 343) / 368, 1e-7);
  assert.equal(v.passDrop, 2.53);
  assert.equal(v.semitones, Math.round(1200 * Math.log2(343 / 318)) / 100);
  close(v.wavelength.n, 318 / 440, 1e-7);
  // Listener moving towards a still source: f (c + vo) / c.
  close(pwDoppler({ freq: 1000, sound: 340, vs: 0, vo: 34 }).values.result.n, 1100, 1e-9);
  // Source moving away: f c / (c + vs).
  close(pwDoppler({ freq: 1000, sound: 340, vs: 60, sDir: 'away', vo: 0 }).values.result.n, 850, 1e-9);
  // km/h: same ratio as m/s.
  close(pwDoppler({ unit: 'kmh', freq: 500, sound: 1235, vs: 120, sDir: 'away', vo: 0 }).values.result.n, (500 * 1235) / 1355, 1e-7);
  // A supersonic source moving away still works; approaching it does not.
  assert.equal(pwDoppler({ freq: 440, sound: 343, vs: 400, sDir: 'away', vo: 0 }).values.approach, null);
  assert.deepEqual(code(pwDoppler, { freq: 440, sound: 343, vs: 343, vo: 0 }), ['above_max', 'vs']);
  assert.deepEqual(code(pwDoppler, { freq: 440, sound: 343, vs: 0, vo: 400, oDir: 'away' }), ['above_max', 'vo']);
  assert.deepEqual(code(pwDoppler, { freq: 0, sound: 343, vs: 0, vo: 0 }), ['below_min', 'freq']);
  assert.deepEqual(code(pwDoppler, { freq: 440, sound: 343, vs: -1, vo: 0 }), ['below_min', 'vs']);
  assert.deepEqual(code(pwDoppler, { freq: 440, sound: 343, vs: 1, vo: 0, sDir: 'up' }), ['invalid_option', 'sDir']);
});

// ---- 10. Redshift ----------------------------------------------------------------------------------

test('redshift: z from wavelengths, from velocity, Hubble distance, blueshift', () => {
  const v = pwRedshift({ emitted: 656.28, observed: 700 }).values;
  close(v.result.n, 700 / 656.28 - 1, 1e-7);
  assert.equal(v.kind, 'red');
  const s = (700 / 656.28) ** 2;
  close(v.velocity.n, ((s - 1) / (s + 1)) * 299792.458, 1e-7);
  close(v.cz.n, 299792.458 * (700 / 656.28 - 1), 1e-7);
  close(v.distance.n, v.cz.n / 70, 1e-7);
  assert.equal(Math.round(v.distance.n), 285);
  close(v.distanceLy.n, v.distance.n * 3.26156, 1e-5);
  // From a velocity: 3,000 km/s gives 1 + z = √((1 + β) / (1 - β)).
  const b = 3000 / 299792.458;
  const r = pwRedshift({ mode: 'velocity', emitted: 656.28, velocity: 3000 }).values;
  close(r.result.n, Math.sqrt((1 + b) / (1 - b)) - 1, 1e-7);
  close(r.velocity.n, 3000, 1e-7);
  close(r.observed.n, 656.28 * (1 + r.result.n), 1e-7);
  // H0 scales the distance as 1 / H0.
  close(pwRedshift({ mode: 'z', z: 0.05, emitted: 500, h0: 50 }).values.distance.n, (0.05 * 299792.458) / 50, 1e-7);
  // Above z = 0.1 no Hubble distance; a blueshift has none either.
  assert.equal(pwRedshift({ mode: 'z', z: 2, emitted: 500 }).values.distance, null);
  const bl = pwRedshift({ emitted: 656.28, observed: 650 }).values;
  assert.equal(bl.kind, 'blue');
  assert.equal(bl.distance, null);
  assert.ok(bl.velocity.n < 0);
  assert.equal(pwRedshift({ emitted: 500, observed: 500 }).values.kind, 'none');
  // Ångström and micrometres give the same z.
  close(pwRedshift({ lUnit: 'a', emitted: 6562.8, observed: 7000 }).values.result.n, v.result.n, 1e-7);
  assert.deepEqual(code(pwRedshift, { mode: 'z', z: -1, emitted: 500 }), ['below_min', 'z']);
  assert.deepEqual(code(pwRedshift, { mode: 'velocity', velocity: 299792.458, emitted: 500 }), ['above_max', 'velocity']);
  assert.deepEqual(code(pwRedshift, { emitted: 0, observed: 500 }), ['below_min', 'emitted']);
  assert.deepEqual(code(pwRedshift, { emitted: 500, observed: 500, h0: 0.5 }), ['below_min', 'h0']);
  assert.deepEqual(code(pwRedshift, { mode: 'x', emitted: 500 }), ['invalid_option', 'mode']);
});

// ---- 11. RLC impedance ------------------------------------------------------------------------------

test('rlc: series and parallel impedance, phase, resonance, missing parts', () => {
  const w = 2 * Math.PI * 1000;
  const XL = w * 0.01; const XC = 1 / (w * 1e-6);
  const v = pwRlc({ r: 10, l: 10, c: 1, freq: 1000 }).values;
  close(v.result.n, Math.hypot(10, XL - XC), 1e-7); // 96.84 Ω
  assert.deepEqual(v.phase, { n: -84.07, u: '°' });
  assert.equal(v.nature, 'capacitive');
  close(v.f0.n * 1000, 1 / (2 * Math.PI * Math.sqrt(0.01 * 1e-6)), 1e-7); // 1,591.5 Hz
  assert.equal(v.q, 10);
  close(v.bandwidth.n, 159.1549431, 1e-7);
  close(v.current.n, (10 / v.result.n) * 1000, 1e-7); // mA
  assert.equal(v.rows.length, 11);
  assert.deepEqual(v.rows[5].phase, { n: 0, u: '°' }); // purely resistive at resonance
  // Parallel: Z = 1 / (1/R + j (ωC - 1/(ωL))).
  const p = pwRlc({ circuit: 'parallel', r: 1000, l: 10, c: 1, freq: 1000 }).values;
  close(p.result.n, 1 / Math.hypot(1 / 1000, w * 1e-6 - 1 / XL), 1e-7);
  assert.equal(p.nature, 'inductive');
  assert.equal(p.q, 10); // R √(C/L)
  // RC only: L = 0 leaves the coil out; no resonance.
  const rc = pwRlc({ r: 1000, l: 0, c: 100, cUnit: 'nf', freq: 1000 }).values;
  close(rc.result.n * 1000, Math.hypot(1000, 1 / (w * 1e-7)), 1e-7);
  assert.equal(rc.f0, null);
  assert.equal(rc.xl, null);
  // Units: 10,000 µH and 1,000 nF are the defaults again.
  close(pwRlc({ r: 10, l: 10000, lUnit: 'uh', c: 1000, cUnit: 'nf', freq: 1, fUnit: 'khz' }).values.result.n, v.result.n, 1e-9);
  assert.deepEqual(pwImpedance('series', 5, 0, 0, 1), [5, 0]);
  assert.equal(pwImpedance('parallel', 0, 0, 0, 1), null);
  assert.deepEqual(code(pwRlc, { r: 0, l: 0, c: 0, freq: 1000 }), ['required', 'r']);
  assert.deepEqual(code(pwRlc, { r: -1, l: 10, c: 1, freq: 1000 }), ['below_min', 'r']);
  assert.deepEqual(code(pwRlc, { r: 10, l: 10, c: 1, freq: 0 }), ['below_min', 'freq']);
  assert.deepEqual(code(pwRlc, { r: 10, l: 10, c: 1, freq: 1000, cUnit: 'f' }), ['invalid_option', 'cUnit']);
  assert.deepEqual(code(pwRlc, { circuit: 'bridge', r: 10, l: 10, c: 1, freq: 1000 }), ['invalid_option', 'circuit']);
});

// ---- 12. RMS -----------------------------------------------------------------------------------------

test('rms: sine, square, triangle from any known value', () => {
  const v = pwRms({ value: 230 }).values;
  close(v.result.n, 230 * Math.SQRT2, 1e-7); // 325.27 V peak
  close(v.pp.n, 460 * Math.SQRT2, 1e-7);
  close(v.avg.n, (2 * 230 * Math.SQRT2) / Math.PI, 1e-7);
  assert.equal(v.crest, 1.4142);
  assert.equal(v.form, 1.1107);
  assert.equal(v.rows.length, 3);
  close(pwRms({ wave: 'triangle', given: 'peak', value: 10 }).values.result.n, 10 / Math.sqrt(3), 1e-7);
  assert.equal(pwRms({ wave: 'square', given: 'pp', value: 10 }).values.rms.n, 5);
  close(pwRms({ wave: 'sine', given: 'avg', value: 100 }).values.rms.n, (100 * Math.PI) / 2 / Math.SQRT2, 1e-7);
  assert.deepEqual(code(pwRms, { value: 0 }), ['below_min', 'value']);
  assert.deepEqual(code(pwRms, { wave: 'saw', value: 1 }), ['invalid_option', 'wave']);
  assert.deepEqual(code(pwRms, { given: 'mean', value: 1 }), ['invalid_option', 'given']);
});

// ---- 13. TNT ------------------------------------------------------------------------------------------

test('tnt: energy to TNT and back at 4.184 GJ per tonne', () => {
  const v = pwTnt({ energy: 1000, eUnit: 'kwh' }).values;
  close(v.tonnes.n, 3.6e9 / PW_TNT, 1e-7); // 0.8604 t
  assert.deepEqual(v.result, { n: 860.42065, u: 'kg TNT' });
  assert.deepEqual(v.joules, { n: 3.6, u: 'GJ' });
  assert.equal(v.rows.length, 5);
  const y = pwTnt({ direction: 'fromTnt', tnt: 15, tUnit: 'kt', eUnit: 'gwh' }).values;
  close(y.result.n, (15e3 * PW_TNT) / 3.6e12, 1e-7); // 17.43 GWh
  assert.deepEqual(y.joules, { n: 62.76, u: 'TJ' });
  // A kilocalorie is a gram of TNT.
  assert.deepEqual(pwTnt({ energy: 2000, eUnit: 'kcal' }).values.result, { n: 2, u: 'kg TNT' });
  assert.deepEqual(code(pwTnt, { energy: 0 }), ['below_min', 'energy']);
  assert.deepEqual(code(pwTnt, { direction: 'fromTnt', tnt: 0 }), ['below_min', 'tnt']);
  assert.deepEqual(code(pwTnt, { energy: 1, eUnit: 'erg' }), ['invalid_option', 'eUnit']);
  assert.deepEqual(code(pwTnt, { direction: 'x', energy: 1 }), ['invalid_option', 'direction']);
});

// ---- tool definitions ---------------------------------------------------------------------------------

test('tools: 13 HOLD tools of batch 26 with art; answers match the engines', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 13);
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 26);
    assert.ok(/^PW\d{3}$/.test(t.id));
    assert.ok(ART[t.slug]);
  }
  assert.equal(tool('wire-size-calculator').riskClass, 'regulated');
  // Defaults run, and the worked numbers of the answers are reproduced.
  for (const t of tools) assert.equal(runEx(t.slug).ok, true, t.slug);
  assert.equal(Math.round(runEx('earth-curvature-calculator').values.hiddenGeo.n * 100) / 100, 17.54);
  assert.equal(Math.round(runEx('three-phase-current-calculator').values.result.n * 100) / 100, 16.98);
  assert.equal(runEx('wire-size-calculator').values.metric.n, 2.5);
  assert.equal(Math.round(runEx('time-dilation-calculator').values.result.n * 1000) / 1000, 1.667);
  assert.equal(Math.round(runEx('mass-energy-calculator', 'one-gram').values.tnt.n * 100) / 100, 21.48);
  assert.equal(Math.round(runEx('schwarzschild-radius-calculator').values.result.n * 100) / 100, 2.95);
  assert.equal(runEx('angle-of-incidence-calculator').values.result.n, 22.04);
  assert.equal(runEx('carnot-efficiency-calculator').values.result, 61.44);
  assert.equal(Math.round(runEx('doppler-effect-calculator').values.result.n * 10) / 10, 474.6);
  assert.equal(Math.round(runEx('redshift-calculator').values.result.n * 10000) / 10000, 0.0666);
  assert.equal(Math.round(runEx('rlc-impedance-calculator').values.result.n * 100) / 100, 96.84);
  assert.equal(Math.round(runEx('rms-voltage-calculator').values.result.n * 100) / 100, 325.27);
  assert.equal(Math.round(runEx('tnt-equivalent-calculator').values.kg.n * 10) / 10, 860.4);
});
