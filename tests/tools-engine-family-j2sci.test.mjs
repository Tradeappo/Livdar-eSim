// Family j2sci (round J, group j2): values checked by hand against the cited
// references (U.S. Standard Atmosphere 1976, FAA Pilot's Handbook, Magnus
// form of Alduchov and Eskridge, Arrhenius and Beer-Lambert laws in the IUPAC
// Gold Book, OligoCalc and Rychlik, POSIX chmod, MathWorld birthday problem,
// ISO 8601 year numbering, USNO Easter algorithm, 27 CFR 30.11, 9 CFR 424.22,
// King Arthur baker's percentage, MLB and USBC definitions).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES } from '../lib/tools-engine/families/j2sci/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j2sci/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const RAW = ENGINES.EVERYDAY;
const E = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (input) => fn(input).values]));
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tool = (slug) => TOOLS().find((t) => t.slug === slug);
const runEx = (slug, id) => {
  const t = tool(slug);
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  const r = runTool(t, { ...resolveDefaults(t, {}), ...ex });
  assert.ok(r.ok, `${slug} ${id}`);
  return r.values;
};
const near = (q, b, abs = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Number.isFinite(a) && Math.abs(a - b) <= abs, `${a} vs ${b}`);
};

test('j2sci: 23 HOLD tools, batch 32, ids QF001 to QF023, art for each, gate passes', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 23);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 23 }, (_, i) => `QF${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 32);
    assert.equal(t.family, 'j2sci');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed.filter((f) => f !== 'risk.reviewed'), [], t.slug);
  }
  assert.equal(tool('bacon-curing-calculator').riskClass, 'regulated');
});

test('density altitude: ISA pressure altitude and virtual temperature (USSA 1976, FAA PHAK)', () => {
  // 5,000 ft, 29.92 inHg, 30 °C dry: about 7,800 ft; humid air (dew 15 °C) is higher.
  near(runEx('density-altitude-calculator', 'hot').daFt, 7802.0854, 0.01);
  near(runEx('density-altitude-calculator', 'humid').daFt, 8049.6152, 0.01);
  near(runEx('density-altitude-calculator', 'metric').daM, 2348.6119, 0.01);
  // ISA day at sea level: density altitude = 0.
  near(E.qfDensityAltitude({ elevation: 0, elevUnit: 'ft', altUnit: 'hPa', altHpa: 1013.25, tempUnit: 'c', tempC: 15, humidity: 'dry' }).daFt, 0, 1);
  assert.deepEqual(code(RAW.qfDensityAltitude, { elevation: 5000, altUnit: 'inHg', altInHg: 29.92, tempUnit: 'c', tempC: 20, humidity: 'dewC', dewC: 25 }), ['above_max', 'dewC']);
});

test('air pressure at altitude: barometric formula of the standard atmosphere', () => {
  near(runEx('air-pressure-at-altitude-calculator', 'twokm').headline, 794.9522, 0.001);
  near(runEx('air-pressure-at-altitude-calculator', 'mile').headline, 834.2759, 0.001);
  near(runEx('air-pressure-at-altitude-calculator', 'everest').headline, 314.3934, 0.001);
  near(E.qfAirPressure({ unit: 'm', altM: 0 }).headline, 1013.25, 1e-9);
});

test('crosswind: V sin and V cos of the angle off the runway', () => {
  const v = runEx('crosswind-calculator', 'thirty');
  near(v.headline, 10, 1e-9); near(v.headwind, 17.3205, 1e-4); near(v.gustCross, 14, 1e-9);
  assert.equal(v.side, 'right');
  const d = runEx('crosswind-calculator', 'direct');
  near(d.headline, 15, 1e-9); near(d.headwind, 0, 1e-9);
  // Wind from behind: runway 36, wind from 180 at 10 kt is a 10 kt tailwind.
  near(E.qfCrosswind({ runway: 36, windDir: 180, windSpeed: 10 }).headwind, -10, 1e-9);
});

test('absolute humidity: 25 °C at 50% is 11.49 g/m³ with a 13.86 °C dew point', () => {
  const v = runEx('absolute-humidity-calculator', 'room');
  near(v.headline, 11.4887, 1e-3); near(v.dew, 13.8576, 1e-3);
  assert.deepEqual(code(RAW.qfAbsoluteHumidity, { tempUnit: 'c', tempC: 25, rh: 0 }), ['below_min', 'rh']);
  near(E.qfAbsoluteHumidity({ tempUnit: 'c', tempC: 25, rh: 100 }).headline, v.saturation.n, 1e-9);
});

test('activation energy: Arrhenius two point form with R = 8.314462618', () => {
  // k doubles... k2 / k1 = 2.2 between 25 and 35 °C: Ea = R ln 2.2 / (1/298.15 - 1/308.15) = 60.23 kJ/mol.
  near(runEx('activation-energy-calculator', 'ea').headline, 60.2295, 1e-3);
  near(runEx('activation-energy-calculator', 'k2').headline, 1.9091, 1e-3);
  assert.ok(code(RAW.qfActivationEnergy, { find: 'ea', tempUnit: 'c', t1: 25, t2: 25, k1: 1, k2: 2 }));
});

test('Beer-Lambert: A = ε l c and T = 10^-A', () => {
  const v = runEx('beer-lambert-law-calculator', 'absorbance');
  near(v.headline, 0.5, 1e-12); near(v.tPct, 31.6228, 1e-3);
  near(runEx('beer-lambert-law-calculator', 'conc').headline, 0.00005, 1e-12);
});

test('annealing temperature: Rychlik Ta = 0.3 Tm primer + 0.7 Tm product - 14.9', () => {
  near(runEx('annealing-temperature-calculator', 'm13').headline, 54.5529, 1e-3);
  const s = runEx('annealing-temperature-calculator', 'short');
  near(s.tmF, 36, 1e-9); near(s.tmR, 40, 1e-9); // Wallace rule 2(A+T) + 4(G+C)
  assert.ok(code(RAW.qfAnnealing, { forward: 'ACGTX', reverse: 'ACGT', productLength: 200, productGc: 50 }));
});

test('angle of impact: sin a = width / length', () => {
  near(runEx('angle-of-impact-calculator', 'thirty').headline, 30, 1e-9);
  near(runEx('angle-of-impact-calculator', 'steep').headline, 51.0576, 1e-4);
  near(E.qfAngleOfImpact({ width: 5, length: 5 }).headline, 90, 1e-9);
  assert.deepEqual(code(RAW.qfAngleOfImpact, { width: 6, length: 5 }), ['above_max', 'width']);
});

test('bit shift: left, arithmetic right and rotate on 8 bits', () => {
  assert.equal(runEx('bit-shift-calculator', 'left').headline, 44); // 11 << 2
  const a = runEx('bit-shift-calculator', 'arith');
  assert.equal(a.headline, 252); assert.equal(a.resultSigned, -4); // -16 >> 2
  assert.equal(runEx('bit-shift-calculator', 'rotate').headline, 3); // 0x81 rotated left by 1
});

test('chmod: octal and symbolic modes (POSIX)', () => {
  assert.equal(runEx('chmod-calculator', 'oct').symbolic, 'rwxr-xr-x');
  assert.equal(runEx('chmod-calculator', 'sym').headline, '640');
  assert.equal(runEx('chmod-calculator', 'setuid').symbolic, 'rwsr-xr-x');
  assert.ok(code(RAW.qfChmod, { from: 'octal', octal: '789' }));
});

test('birthday paradox: 23 people give 50.73%, 57 people give 99%', () => {
  near(runEx('birthday-paradox-calculator', 'class').headline, 50.7297, 1e-3);
  near(runEx('birthday-paradox-calculator', 'fifty').headline, 97.0374, 1e-3);
  assert.equal(runEx('birthday-paradox-calculator', 'target').headline, 57);
  near(E.qfBirthday({ find: 'prob', people: 366, days: 365 }).headline, 100, 1e-9);
});

test('BC to AD: there is no year 0, so subtract one from the naive sum', () => {
  near(runEx('bc-to-ad-calculator', 'today').headline, 2523, 1e-9);
  near(runEx('bc-to-ad-calculator', 'augustus').headline, 57, 1e-9);
  near(runEx('bc-to-ad-calculator', 'rome').headline, 1228, 1e-9);
  near(E.qfBcToAd({ fromYear: 1, fromEra: 'bc', toYear: 1, toEra: 'ad' }).headline, 1, 1e-9);
});

test('Easter: Western and Orthodox dates (USNO)', () => {
  const y24 = runEx('easter-date-calculator', 'y2024');
  assert.equal(y24.headline, '2024-03-31'); assert.equal(y24.orthodox, '2024-05-05'); assert.equal(y24.gap, 35);
  const y25 = runEx('easter-date-calculator', 'y2025');
  assert.equal(y25.headline, '2025-04-20'); assert.equal(y25.orthodox, '2025-04-20');
  assert.equal(E.qfEaster({ year: 2000 }).headline, '2000-04-23');
});

test('ABV: (OG - FG) x 131.25, mixing and diluting; proof is twice ABV', () => {
  const b = runEx('alcohol-by-volume-calculator', 'beer');
  near(b.headline, 5.25, 1e-9); near(b.proof, 10.5, 1e-9);
  near(runEx('alcohol-by-volume-calculator', 'mix').abv, 10, 1e-9);
  near(runEx('alcohol-by-volume-calculator', 'dilute').headline, 350, 1e-9);
  assert.ok(code(RAW.qfAbv, { mode: 'brew', og: 1.01, fg: 1.05 }));
});

test('brine: salt = water x p / (1 - p), and equilibrium brine', () => {
  near(runEx('brine-calculator', 'pickles').headline, 105.2632, 1e-3); // 2 L at 5%
  near(runEx('brine-calculator', 'equilibrium').headline, 50, 1e-9);
  near(runEx('brine-calculator', 'gallon').headline, 241.622, 1e-3);
});

test('bacon cure: 120 ppm nitrite from a 6.25% curing salt', () => {
  const v = runEx('bacon-curing-calculator', 'kg');
  near(v.headline, 3.84, 1e-9); near(v.salt, 46.4, 1e-9); near(v.sugar, 20, 1e-9);
  near(runEx('bacon-curing-calculator', 'lb').headline, 4.3545, 1e-3);
  assert.equal(RAW.qfBaconCure({ weight: 2, unit: 'kg', saltPct: 2.5, nitritePpm: 150, curePct: 6.25, sugarPct: 1 }).assumptions.length, 2);
  assert.equal(RAW.qfBaconCure({ weight: 2, unit: 'kg', saltPct: 2.5, nitritePpm: 120, curePct: 6.25, sugarPct: 1 }).assumptions.length, 1);
  assert.deepEqual(code(RAW.qfBaconCure, { weight: 2, unit: 'kg', saltPct: 2.5, nitritePpm: 250, curePct: 6.25, sugarPct: 1 }), ['above_max', 'nitritePpm']);
  // Domain review 2026-12-20 (eCFR 9 CFR 424.22(b)): the limits count on the skin free green weight.
  const t = tool('bacon-curing-calculator');
  assert.ok(t.method.some((m) => /skin free green weight/.test(m)));
  assert.ok(t.sources.some((s) => /ecfr\.gov/.test(s.url) && /read on 20 December 2026/.test(s.name)));
});

test('baker’s percentage: hydration and recipe weights from a dough total', () => {
  near(runEx('bakers-percentage-calculator', 'weights').hydration, 70, 1e-9);
  near(runEx('bakers-percentage-calculator', 'formula').flour, 578.0347, 1e-3); // 1000 / 1.73
});

test('coffee ratio: coffee = water / ratio', () => {
  near(runEx('coffee-ratio-calculator', 'pour').headline, 31.25, 1e-9);
  near(runEx('coffee-ratio-calculator', 'mug').headline, 22.1801, 1e-3);
  near(runEx('coffee-ratio-calculator', 'water').headline, 300, 1e-9);
});

test('audiobook: time / speed and days at your pace', () => {
  const v = runEx('audiobook-speed-calculator', 'oneHalf');
  near(v.headline, 420, 1e-9); assert.equal(v.days, 10);
  near(runEx('audiobook-speed-calculator', 'double').headline, 630, 1e-9);
});

test('bowling: average and handicap at basis 220 and 90%', () => {
  const v = runEx('bowling-average-calculator', 'three');
  assert.equal(v.headline, 182); assert.equal(v.handicap, 34);
  assert.equal(runEx('bowling-average-calculator', 'league').handicap, 28);
  assert.equal(v.high, 201); assert.equal(v.low, 165);
  // From totals the single games are unknown: no high or low game is shown
  // (it used to repeat the average as both, audit of 28 December 2026).
  const t = runEx('bowling-average-calculator', 'league');
  assert.equal(t.high, null); assert.equal(t.low, null);
});

test('ERA = 9 x earned runs / innings; WHIP = (walks + hits) / innings', () => {
  const v = runEx('earned-run-average-calculator', 'season');
  near(v.headline, 1.1973, 1e-3); near(v.whip, 1.0976, 1e-3);
  near(runEx('earned-run-average-calculator', 'seven').headline, 3.15, 1e-9);
  assert.ok(code(RAW.qfEra, { earnedRuns: 1, innings: 0, outs: '0', gameInnings: '9', hits: 0, walks: 0 }));
});

test('dunk: rim height + clearance - standing reach', () => {
  near(runEx('dunk-calculator', 'eight').headline, 30, 1e-9);
  near(runEx('dunk-calculator', 'metric').headline, 90, 1e-9);
});

test('BPM: beats x 60 / seconds and note lengths', () => {
  near(runEx('bpm-calculator', 'count').headline, 120, 1e-9);
  near(runEx('bpm-calculator', 'delay').headline, 500, 1e-9);
});

test('every example and default of j2sci gives finite numbers', () => {
  for (const t of TOOLS()) {
    for (const ex of [{ input: {} }, ...t.examples]) {
      const r = runTool(t, { ...resolveDefaults(t, {}), ...ex.input });
      assert.ok(r.ok, t.slug);
      for (const v of Object.values(r.values)) {
        const n = typeof v === 'object' && v !== null && 'n' in v ? v.n : v;
        if (typeof n === 'number') assert.ok(Number.isFinite(n), `${t.slug} ${n}`);
      }
    }
  }
});
