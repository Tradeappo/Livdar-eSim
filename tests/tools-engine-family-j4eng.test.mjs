// Family j4eng: values checked by hand against the cited references
// (Sandvik milling formulas, ISO 68-1 thread profile, ISO 1119 tapers,
// ASME Y14.5 position, Caltrans HDM 204.4 vertical curve example, US Standard
// Atmosphere gas constant, NIST SP 811 factors, FAA PHAK chapter 16, Tanaka
// 2001 and Kell 1975 density, Kestin 1978 viscosity, USGS hardness classes,
// OpenStax water potential, NIST e-Handbook and Guenther 1981 sample sizes,
// OpenPowerlifting Wilks and DOTS coefficients, MLB WHIP).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, J4E_R_AIR, j4eProbit, j4ePhi, j4eWaterDensity } from '../lib/tools-engine/families/j4eng/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j4eng/tools.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const RAW = ENGINES.EVERYDAY;
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const near = (q, b, tol = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
};

test('j4eng: eighteen HOLD tools, batch 34, ids QM001 to QM018, art for each', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 18);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 18 }, (_, i) => `QM${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 34);
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
});

test('spindle: 1,000 x 100 / (π x 10) = 3,183 rpm, x 4 x 0.05 = 637 mm/min; 12 x 300 / (π x 0.5) = 2,292 rpm', () => {
  const v = E.ecSpindle({ unit: 'metric', diameter: 10, speed: 100, teeth: 4, feed: 0.05 });
  near(v.rpm, 10000 / Math.PI); near(v.feedRate, (10000 / Math.PI) * 0.2);
  const u = E.ecSpindle({ unit: 'us', diameter: 0.5, speed: 300, teeth: 4, feed: 0.002 });
  near(u.rpm, 7200 / Math.PI); near(u.feedRate, (7200 / Math.PI) * 0.008); near(u.speedOther, 91.44);
});

test('thread: M10 x 1.5 has H 1.299, d2 9.026, D1 8.376, d3 8.160; 75% tap drill 8.54 mm', () => {
  const v = E.ecThread({ system: 'metric', diameter: 10, pitch: 1.5, engagement: 75, starts: 1 });
  near(v.height, 0.8660254 * 1.5, 1e-7); near(v.pitchDiameter, 10 - 0.6495191 * 1.5, 1e-7);
  near(v.minorInternal, 10 - 1.0825318 * 1.5, 1e-7); near(v.minorExternal, 10 - 1.2268693 * 1.5, 1e-7);
  near(v.drill, 10 - 1.2990381 * 1.5 * 0.75, 1e-7); near(v.other, 25.4 / 1.5);
  const u = E.ecThread({ system: 'tpi', diameter: 0.5, pitch: 13, engagement: 75, starts: 2 });
  near(u.pitchDiameter, 0.5 - 0.649519 / 13, 1e-6); near(u.lead, 2 / 13);
  assert.deepEqual(code(RAW.ecThread, { system: 'metric', diameter: 1, pitch: 5, engagement: 75, starts: 1 }), ['above_max', 'pitch']);
});

test('taper: (20 - 15) / 50 = 1:10, half angle atan(0.05) = 2.862°; 0.75 in per foot', () => {
  const v = E.ecTaper({ unit: 'mm', large: 20, small: 15, length: 50 });
  near(v.ratio, 10); near(v.half, (Math.atan(0.05) * 180) / Math.PI); near(v.included, (2 * Math.atan(0.05) * 180) / Math.PI);
  near(E.ecTaper({ unit: 'in', large: 1, small: 0.75, length: 4 }).perUnit, 0.75);
  assert.equal(E.ecTaper({ unit: 'mm', large: 20, small: 20, length: 50 }).ratio, null);
  assert.deepEqual(code(RAW.ecTaper, { unit: 'mm', large: 10, small: 12, length: 50 }), ['above_max', 'small']);
});

test('true position: 2 √(0.03² + 0.04²) = 0.1; bonus for a hole at MMC', () => {
  const v = E.ecTruePosition({ unit: 'mm', dx: 0.03, dy: 0.04, tolerance: 0.1, feature: 'rfs' });
  near(v.position, 0.1); assert.equal(v.verdict, 'pass');
  const h = E.ecTruePosition({ unit: 'mm', dx: 0.06, dy: 0.03, tolerance: 0.1, feature: 'hole', mmc: 10, actual: 10.05 });
  near(h.bonus, 0.05, 1e-9); near(h.allowed, 0.15, 1e-9); near(h.position, 2 * Math.hypot(0.06, 0.03));
  assert.equal(E.ecTruePosition({ unit: 'mm', dx: 0.06, dy: 0.03, tolerance: 0.1, feature: 'rfs' }).verdict, 'fail');
  assert.deepEqual(code(RAW.ecTruePosition, { unit: 'mm', dx: 0, dy: 0, tolerance: 0.1, feature: 'hole', mmc: 10, actual: 9.9 }), ['below_min', 'actual']);
});

test('rolling offset: √(12² + 16²) = 20; travel 28.28 at 45°, 23.09 at 60°', () => {
  const v = E.ecRollingOffset({ unit: 'in', rise: 12, roll: 16, angle: '45' });
  near(v.trueOffset, 20); near(v.travel, 20 * Math.SQRT2); near(v.run, 20);
  const s = E.ecRollingOffset({ unit: 'in', rise: 12, roll: 16, angle: '60' });
  near(s.travel, 40 / Math.sqrt(3)); near(s.run, 20 / Math.sqrt(3));
  assert.deepEqual(code(RAW.ecRollingOffset, { unit: 'in', rise: 0, roll: 0, angle: '45' }), ['below_min', 'rise']);
});

test('roll length: π (200² - 76²) / (4 x 0.1) mm = 268.79 m, 620 wraps; and back', () => {
  const v = E.ecRollLength({ mode: 'length', unit: 'mm', outer: 200, core: 76, thickness: 0.1 });
  near(v.length, (Math.PI * (40000 - 5776)) / 0.4 / 1000); near(v.wraps, 620);
  const d = E.ecRollLength({ mode: 'diameter', unit: 'mm', core: 76, thickness: 0.1, length: v.length.n });
  near(d.diameter, 200);
  assert.deepEqual(code(RAW.ecRollLength, { mode: 'length', unit: 'mm', outer: 50, core: 76, thickness: 0.1 }), ['above_max', 'core']);
});

test('vertical curve: Caltrans crest g1 +3%, g2 -2%, L 400, PVI 1000 at 100', () => {
  const v = E.ecVerticalCurve({ unit: 'ft', g1: 3, g2: -2, length: 400, pviStation: 1000, pviElevation: 100, interval: 50 });
  near(v.pvcStation, 800); near(v.pvcElevation, 94); near(v.pvtStation, 1200); near(v.pvtElevation, 96);
  near(v.turnStation, 1040); near(v.turnElevation, 97.6); near(v.k, 80); near(v.curveAtPvi, 97.5); assert.equal(v.shape, 'crest');
  assert.equal(v.rows.length, 9);
  const s = E.ecVerticalCurve({ unit: 'm', g1: 1, g2: 4, length: 200, pviStation: 500, pviElevation: 80, interval: 25 });
  assert.equal(s.turnStation, null); assert.equal(s.shape, 'sag');
  assert.deepEqual(code(RAW.ecVerticalCurve, { unit: 'ft', g1: 3, g2: -2, length: 400, pviStation: 1000, pviElevation: 100, interval: 0.1 }), ['below_min', 'interval']);
});

test('turbo: 400 hp x 12 x 0.55 / 60 = 44 lb/min; MAP 41.09 psia; PR 3.146', () => {
  const v = E.ecTurbo({ unit: 'us', power: 400, afr: 12, bsfc: 0.55, displacement: 2, rpm: 7200, ve: 92, temp: 130, ambient: 14.7, lossBefore: 1, lossAfter: 2 });
  near(v.airflow, 44, 1e-9);
  // MAP = m R T / (VE N/120 Vd) in SI.
  const m = (44 * 0.45359237) / 60;
  const map = (m * J4E_R_AIR * ((130 - 32) / 1.8 + 273.15)) / (0.92 * 60 * 0.002) / 6894.757293168361;
  near(v.map, map); near(v.map, 41.09, 1e-3); near(v.pr, (map + 2) / 13.7);
  const s = E.ecTurbo({ unit: 'metric', power: 300, afr: 12, bsfc: 335, displacement: 2, rpm: 7200, ve: 92, temp: 55, ambient: 101.3, lossBefore: 7, lossAfter: 14 });
  near(s.airflowSI, 0.335);
  assert.deepEqual(code(RAW.ecTurbo, { unit: 'us', power: 400, afr: 12, bsfc: 0.55, displacement: 2, rpm: 7200, ve: 92, temp: 130, ambient: 5, lossBefore: 6, lossAfter: 2 }), ['above_max', 'lossBefore']);
});

test('power to weight: 300 hp / 1,500 kg = 149.1 W/kg, 200 hp/t, 5 kg/hp; 250 W / 75 kg = 3.33 W/kg', () => {
  const v = E.ecPowerWeight({ power: 300, pUnit: 'hp', weight: 1500, wUnit: 'kg' });
  near(v.wPerKg, (300 * 745.69987158227022) / 1500); near(v.hpPerTonne, 200); near(v.kgPerHp, 5); near(v.lbPerHp, 5 / 0.45359237);
  near(E.ecPowerWeight({ power: 250, pUnit: 'W', weight: 75, wUnit: 'kg' }).wPerKg, 10 / 3);
  near(E.ecPowerWeight({ power: 100, pUnit: 'PS', weight: 1000, wUnit: 'kg' }).psPerTonne, 100);
});

test('wind correction: course 090, 120 kt, wind 045 at 20 kt gives WCA -6.77°, heading 083.2°, GS 105.0 kt (FAA)', () => {
  const v = E.ecWindCorrection({ course: 90, tas: 120, windDir: 45, windSpeed: 20 });
  const wca = Math.asin((20 * Math.sin(-Math.PI / 4)) / 120);
  near(v.wca, (wca * 180) / Math.PI); near(v.heading, 90 + (wca * 180) / Math.PI);
  near(v.groundspeed, 120 * Math.cos(wca) - 20 * Math.cos(-Math.PI / 4)); assert.equal(v.side, 'left');
  const h = E.ecWindCorrection({ course: 270, tas: 100, windDir: 270, windSpeed: 25 });
  near(h.wca, 0); near(h.groundspeed, 75); near(h.headwind, 25);
  near(E.ecWindCorrection({ course: 10, tas: 100, windDir: 350, windSpeed: 0 }).heading, 10);
  assert.deepEqual(code(RAW.ecWindCorrection, { course: 0, tas: 50, windDir: 90, windSpeed: 60 }), ['above_max', 'windSpeed']);
});

test('water density: 999.975 at 4 °C, 998.2067 at 20 °C (CIPM), 958.36 at 100 °C (Kell)', () => {
  near(E.ecWaterDensity({ tempUnit: 'C', tempC: 20 }).density, 998.2067, 1e-7);
  near(E.ecWaterDensity({ tempUnit: 'C', tempC: 4 }).density, 999.975, 1e-6);
  near(E.ecWaterDensity({ tempUnit: 'F', tempF: 212 }).density, 958.364, 1e-6);
  // The two formulas meet within 0.001 kg/m³ at 40 °C.
  assert.ok(Math.abs(j4eWaterDensity(40) - j4eWaterDensity(40.000001)) < 1e-3);
  assert.deepEqual(code(RAW.ecWaterDensity, { tempUnit: 'C', tempC: 101 }), ['above_max', 'tempC']);
});

test('water viscosity: 1.0016 mPa·s at 20 °C, 0.6527 at 40 °C, 0.282 at 100 °C', () => {
  const v = E.ecWaterViscosity({ tempUnit: 'C', tempC: 20 });
  near(v.dynamic, 1.0016, 1e-9); near(v.kinematic, (1.0016 / j4eWaterDensity(20)) * 1000);
  near(E.ecWaterViscosity({ tempUnit: 'C', tempC: 40 }).dynamic, 0.65265, 1e-4);
  near(E.ecWaterViscosity({ tempUnit: 'C', tempC: 100 }).dynamic, 0.2820, 1e-3);
});

test('water hardness: 150 mg/L = 8.76 gpg = 8.40 °dH = 15 °fH, hard; Ca 40 and Mg 10 = 141.07 mg/L', () => {
  const v = E.ecWaterHardness({ mode: 'convert', value: 150, unit: 'mgL' });
  near(v.gpg, 150 / 17.1181); near(v.dH, 150 / 17.848); near(v.fH, 15); near(v.mmol, 150 / 100.086); assert.equal(v.cls, 'hard');
  const i = E.ecWaterHardness({ mode: 'ions', calcium: 40, magnesium: 10 });
  near(i.mgL, 2.4973 * 40 + 4.1179 * 10);
  assert.equal(E.ecWaterHardness({ mode: 'convert', value: 60, unit: 'mgL' }).cls, 'soft');
  assert.equal(E.ecWaterHardness({ mode: 'convert', value: 10.6, unit: 'gpg' }).cls, 'veryHard');
});

test('water potential: -1 x 0.1 x 0.08314 x 295.15 = -2.454 bar', () => {
  const v = E.ecWaterPotential({ ionization: 1, concentration: 0.1, tempC: 22, pressure: 0 });
  near(v.solute, -0.1 * 0.08314462618 * 295.15); near(v.total, v.solute.n);
  const c = E.ecWaterPotential({ ionization: 1, concentration: 0.3, tempC: 20, pressure: 4 });
  near(c.total, -0.3 * 0.08314462618 * 293.15 + 4);
});

test('power analysis: d = 0.5, α 0.05 two sided, 80% power = 64 per group (NIST, Guenther) and 34 paired', () => {
  near(j4eProbit(0.975), 1.959963984540054, 1e-9);
  near(j4eProbit(0.8), 0.8416212335729143, 1e-8);
  near(j4ePhi(1.959963984540054), 0.975, 1e-7);
  const v = E.ecPowerAnalysis({ mode: 'n', design: 'two', tails: '2', alpha: 0.05, effect: 0.5, power: 80 });
  assert.equal(v.perGroup, 64); assert.equal(v.total, 128);
  assert.equal(E.ecPowerAnalysis({ mode: 'n', design: 'one', tails: '2', alpha: 0.05, effect: 0.5, power: 80 }).perGroup, 34);
  const p = E.ecPowerAnalysis({ mode: 'power', design: 'two', tails: '2', alpha: 0.05, effect: 0.5, n: 64 });
  assert.ok(p.result.n > 80 && p.result.n < 80.5);
});

test('Wilks and DOTS: OpenPowerlifting coefficients', () => {
  const v = E.ecWilks({ sex: 'male', unit: 'kg', bodyweight: 100, total: 1000 });
  near(v.wilks, 608.5890719066511, 1e-9); near(v.wilksCoef, 0.6085890719066511, 1e-9);
  const w = E.ecWilks({ sex: 'female', unit: 'kg', bodyweight: 60, total: 500 });
  near(w.wilks, 557.4434, 1e-6);
  // Body weight is clamped: 250 kg scores as 201.9 kg for Wilks.
  near(E.ecWilks({ sex: 'male', unit: 'kg', bodyweight: 250, total: 1000 }).wilksCoef, E.ecWilks({ sex: 'male', unit: 'kg', bodyweight: 201.9, total: 1000 }).wilksCoef.n);
  near(E.ecWilks({ sex: 'male', unit: 'lb', bodyweight: 220.462262, total: 2204.62262 }).wilks, 608.589, 1e-6);
});

test('WHIP: (45 + 160) / 180 1/3 = 1.137', () => {
  const v = E.ecWhip({ walks: 45, hits: 160, innings: 180, outs: '1', strikeouts: 200 });
  near(v.whip, 205 / (180 + 1 / 3)); near(v.k9, (9 * 200) / (180 + 1 / 3)); near(v.kbb, 200 / 45);
  assert.equal(E.ecWhip({ walks: 0, hits: 3, innings: 2, outs: '0', strikeouts: 1 }).kbb, null);
  assert.deepEqual(code(RAW.ecWhip, { walks: 0, hits: 3, innings: 0, outs: '0', strikeouts: 1 }), ['below_min', 'innings']);
});

test('triathlon: Olympic 30 + 2 + 80 + 1 + 55 = 168 min', () => {
  const v = E.ecTriathlon({ swim: 1500, bike: 40, run: 10, swimMin: 2, swimSec: 0, bikeSpeed: 30, runMin: 5, runSec: 30, t1: 2, t2: 1 });
  near(v.total, 168); near(v.swim, 30); near(v.bike, 80); near(v.run, 55); near(v.afterBike, 113);
  const s = E.ecTriathlon({ swim: 750, bike: 20, run: 5, swimMin: 2, swimSec: 30, bikeSpeed: 25, runMin: 6, runSec: 30, t1: 3, t2: 2 });
  near(s.total, 18.75 + 3 + 48 + 2 + 32.5);
});

test('j4eng: edges stay finite and never throw anything but input errors', () => {
  for (const t of TOOLS()) {
    const base = Object.fromEntries(t.inputs.map((f) => [f.name, f.default]));
    RAW[t.fn](base);
    for (const f of t.inputs.filter((x) => x.type === 'number' || x.type === 'integer')) {
      for (const v of [f.min, f.max, 0, 1e12]) {
        if (typeof v !== 'number') continue;
        try {
          const out = RAW[t.fn]({ ...base, [f.name]: v }).values;
          for (const x of Object.values(out)) { const n = x && typeof x === 'object' && 'n' in x ? x.n : x; if (typeof n === 'number') assert.ok(Number.isFinite(n), `${t.slug} ${f.name}=${v}`); }
        } catch (e) { assert.ok(e.code, `${t.slug} ${f.name}=${v}: ${e.message}`); }
      }
    }
  }
});
