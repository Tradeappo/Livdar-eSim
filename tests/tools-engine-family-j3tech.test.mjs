// Family j3tech: values checked by hand against the cited formulas (Ohm's
// law and the IEC 60063 E series; IPC-2221 trace current; matched pi pad;
// sound level in dB; BSFC fuel flow with NIST factors; hull speed 1.34
// sqrt(LWL); SOLIDWORKS bend allowance; IEEE 754 round to nearest even;
// Cohen's d and Hedges' g (Lakens 2013); PERT (Malcolm et al. 1959);
// engagement rate; the mean Gregorian year; the GMT Maya correlation).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, j3tSeriesUp, J3T_E12, J3T_E24, j3tParseDecimal, j3tJdn } from '../lib/tools-engine/families/j3tech/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/j3tech/tools.js';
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
  assert.ok(r.ok, `${slug} ${id} ${r.errorCode} ${r.field}`);
  return r.values;
};
const near = (q, b, rel = 1e-6) => {
  const a = typeof q === 'object' && q !== null ? q.n : q;
  assert.ok(Math.abs(a - b) <= rel * Math.abs(b) + 1e-9, `${a} vs ${b}`);
};
const finite = (v, path = '') => {
  if (typeof v === 'number') assert.ok(Number.isFinite(v), `non finite at ${path}`);
  else if (Array.isArray(v)) v.forEach((x, i) => finite(x, `${path}.${i}`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) finite(x, `${path}.${k}`);
};

test('j3tech: sixteen HOLD tools, batch 33, ids QH001 to QH016, art and gate', () => {
  const tools = TOOLS();
  assert.equal(tools.length, 16);
  assert.deepEqual(tools.map((t) => t.id), Array.from({ length: 16 }, (_, i) => `QH${String(i + 1).padStart(3, '0')}`));
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.batch, 33);
    assert.equal(t.family, 'j3tech');
    assert.equal(t.riskClass, 'low');
    assert.ok(RAW[t.fn], `${t.slug} engine`);
    assert.ok(ART[t.slug], `${t.slug} art`);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
});

test('j3tech: defaults and every example run with finite values', () => {
  for (const t of TOOLS()) {
    for (const e of [{ id: 'defaults', input: {} }, ...t.examples]) {
      const r = runTool(t, { ...resolveDefaults(t, {}), ...e.input });
      assert.ok(r.ok, `${t.slug} ${e.id}`);
      finite(r.values, `${t.slug}.${e.id}`);
    }
  }
});

test('LED resistor: Ohm\'s law and the next E12 / E24 value', () => {
  const v = runEx('led-resistor-calculator');
  near(v.r, 150); // (12 - 3 x 3) / 0.020
  near(v.e12, 150);
  near(v.power, 60); // 0.02² x 150 W = 60 mW
  const red = runEx('led-resistor-calculator', 'red9v');
  near(red.r, 7 / 0.015);
  near(red.e12, 470);
  near(red.current12, (7 / 470) * 1000);
  assert.equal(j3tSeriesUp(190, J3T_E12), 220);
  assert.equal(j3tSeriesUp(190, J3T_E24), 200);
  assert.equal(j3tSeriesUp(1000, J3T_E12), 1000);
  assert.equal(j3tSeriesUp(4.8, J3T_E12), 5.6);
  assert.deepEqual(code(RAW.j3tLedResistor, { supply: 5, vf: 3, current: 20, count: 2 }), ['below_min', 'supply']);
});

test('PCB trace width: IPC-2221 I = k ΔT^0.44 A^0.725', () => {
  const A = (1 / (0.048 * 10 ** 0.44)) ** (1 / 0.725);
  const v = runEx('pcb-trace-width-calculator');
  near(v.area, A); // 16.30 mil²
  near(v.widthMil, A / 1.378);
  near(v.resistance, ((1 / 58e6) * 0.05) / (A * (0.0254e-3) ** 2) * 1000);
  const inner = runEx('pcb-trace-width-calculator', 'inner');
  near(inner.area, (3 / (0.024 * 20 ** 0.44)) ** (1 / 0.725));
  assert.deepEqual(code(RAW.j3tTraceWidth, { current: 1, copper: '4' }), ['invalid_option', 'copper']);
});

test('pi attenuator: 10 dB at 50 Ω', () => {
  const K = Math.sqrt(10);
  const v = runEx('pi-attenuator-calculator');
  near(v.shunt, (50 * (K + 1)) / (K - 1)); // 96.25 Ω
  near(v.series, (50 * (K * K - 1)) / (2 * K)); // 71.15 Ω
  near(v.powerRatio, 10);
  const big = runEx('pi-attenuator-calculator', 'twenty600');
  near(big.series, 2.97, 1e-3); // kΩ: 600 x 99 / 20 = 2,970 Ω
  assert.equal(big.series.u, 'kΩ');
  assert.deepEqual(code(RAW.j3tPiAttenuator, { db: 0, z: 50 }), ['below_min', 'db']);
});

test('headphone power from sensitivity', () => {
  const v = runEx('headphone-power-calculator');
  near(v.power, 10); // 10^((110 - 100) / 10) mW
  near(v.vrms, Math.sqrt(0.01 * 32));
  near(v.sensV, 100 + 10 * Math.log10(1000 / 32));
  const studio = runEx('headphone-power-calculator', 'studio');
  near(studio.power, 10 ** ((110 - (96 - 10 * Math.log10(1000 / 250))) / 10));
  near(runEx('headphone-power-calculator', 'amp').spl, 97 + 10 * Math.log10(50));
});

test('fuel injector and fuel pump flow', () => {
  const inj = runEx('fuel-injector-calculator');
  near(inj.lbh, (400 * 0.5) / (8 * 0.8)); // 31.25 lb/h
  near(inj.ccmin, (31.25 * 453.59237) / 60 / 0.745); // 317.1 cc/min
  near(runEx('fuel-injector-calculator', 'kw').hp, 150000 / 745.69987158227022);
  const pump = runEx('fuel-pump-calculator');
  near(pump.lbh, 240);
  near(pump.lph, (240 * 0.45359237) / 0.745);
  near(pump.gph, (240 * 0.45359237) / 0.745 / 3.785411784);
  assert.deepEqual(code(RAW.j3tInjector, { power: 400, injectors: 0 }), ['below_min', 'injectors']);
});

test('engine hours to miles and hull speed', () => {
  near(runEx('engine-hours-to-miles-converter').miles, 30000);
  near(runEx('engine-hours-to-miles-converter', 'boat').km, 12500); // 500 h x 25 km/h
  near(runEx('engine-hours-to-miles-converter', 'back').hours, 60000 / 35);
  near(runEx('hull-speed-calculator').knots, 6.7); // 1.34 x sqrt(25)
  near(runEx('hull-speed-calculator', 'metric').knots, 1.34 * Math.sqrt(10 / 0.3048));
  near(runEx('hull-speed-calculator').kmh, 6.7 * 1.852);
  assert.deepEqual(code(RAW.j3tHullSpeed, { unit: 'ft', lwl: 0.5 }), ['below_min', 'lwl']);
});

test('metric and SAE wrench sizes', () => {
  const v = runEx('metric-to-sae-converter');
  near(v.inches, 13 / 25.4);
  assert.equal(v.nearestSae, '1/2 in');
  near(v.saeDiff, 12.7 - 13);
  const s = runEx('metric-to-sae-converter', 'nine16');
  near(s.mm, (9 / 16) * 25.4);
  near(s.nearestMetric, 14);
  assert.deepEqual(code(RAW.j3tMetricSae, { mode: 'sae', sae: '2' }), ['invalid_option', 'sae']);
});

test('K factor: bend allowance, deduction and the reverse', () => {
  const BA = (Math.PI / 2) * (2 + 0.33 * 2);
  const v = runEx('k-factor-calculator');
  near(v.ba, BA); // 4.178 mm
  near(v.bd, 8 - BA);
  near(v.flat, 100 - (8 - BA)); // 96.178 mm
  const k = runEx('k-factor-calculator', 'test');
  near(k.k, ((14 - (100 - 94.17)) / (Math.PI / 2) - 4) / 3);
  assert.deepEqual(code(RAW.j3tKFactor, { thickness: 2, radius: 2, angle: 90, k: 0.33, flange1: 3, flange2: 50 }), ['below_min', 'flange1']);
});

test('IEEE 754: exact stored values and bits', () => {
  const f = runEx('floating-point-calculator');
  assert.equal(f.hex, '0x3DCCCCCD');
  assert.equal(f.stored, '0.100000001490116119384765625'); // 13,421,773 x 2^-27
  assert.equal(f.biased, 123);
  const d = runEx('floating-point-calculator', 'double');
  assert.equal(d.hex, '0x3FB999999999999A');
  assert.equal(d.stored, '0.1000000000000000055511151231257827021181583404541015625');
  const big = runEx('floating-point-calculator', 'big');
  assert.equal(big.stored, '16777216'); // ties to even
  assert.equal(E.j3tFloat({ value: '16777219', format: 'binary32' }).stored, '16777220');
  assert.equal(E.j3tFloat({ value: '-2.5', format: 'binary64' }).hex, '0xC004000000000000');
  assert.equal(E.j3tFloat({ value: '1e-45', format: 'binary32' }).kind, 'subnormal');
  assert.equal(E.j3tFloat({ value: '1e-45', format: 'binary32' }).hex, '0x00000001');
  assert.equal(E.j3tFloat({ value: '3.5e38', format: 'binary32' }).kind, 'infinity');
  assert.equal(E.j3tFloat({ value: '-0', format: 'binary32' }).hex, '0x80000000');
  assert.equal(E.j3tFloat({ value: '5e-324', format: 'binary64' }).hex, '0x0000000000000001');
  assert.deepEqual(j3tParseDecimal('1.5e2'), { neg: false, n: 150n, d: 1n }); // 15 x 10^(2 - 1)
  assert.deepEqual(j3tParseDecimal('-0.25'), { neg: true, n: 25n, d: 100n });
  assert.equal(j3tParseDecimal('1.2.3'), null);
  assert.deepEqual(code(RAW.j3tFloat, { value: 'abc', format: 'binary32' }), ['not_a_number', 'value']);
  assert.deepEqual(code(RAW.j3tFloat, { value: '1e999', format: 'binary64' }), ['above_max', 'value']);
});

test('effect size: Cohen\'s d and Hedges\' g', () => {
  const v = runEx('effect-size-calculator');
  near(v.d, 10 / 15);
  near(v.g, (10 / 15) * (1 - 3 / (4 * 60 - 9)));
  assert.equal(v.size, 'medium');
  const s = runEx('effect-size-calculator', 'small');
  const sp = Math.sqrt((11 * 36 + 9 * 16) / 20);
  near(s.d, 4 / sp);
  near(s.glass, 1); // 4 / 4
  assert.equal(runEx('effect-size-calculator', 'negative').size, 'negligible');
  assert.deepEqual(code(RAW.j3tEffectSize, { mean1: 1, sd1: 0, n1: 10, mean2: 0, sd2: 1, n2: 10 }), ['below_min', 'sd1']);
});

test('PERT: expected time, spread and chance', () => {
  const v = runEx('pert-calculator');
  near(v.expected, 4 + 32 / 6 + 2); // 11.333
  near(v.sd, Math.sqrt((4 / 6) ** 2 + 1 + (2 / 6) ** 2));
  near(v.prob, 70.351, 1e-4); // Φ(0.5345)
  near(runEx('pert-calculator', 'one').expected, (10 + 64 + 30) / 6);
  assert.deepEqual(code(RAW.j3tPert, { tasks: [{ optimistic: 5, likely: 4, pessimistic: 6 }], target: 5 }), ['below_min', 'tasks.0.likely']);
});

test('engagement rate', () => {
  near(runEx('engagement-rate-calculator').rate, 3); // 300 / 10,000 x 100
  near(runEx('engagement-rate-calculator', 'reach').rate, 5);
  near(runEx('engagement-rate-calculator', 'month').rate, (5520 / 12 / 25000) * 100);
  assert.deepEqual(code(RAW.j3tEngagement, { likes: 1, audience: 0 }), ['below_min', 'audience']);
});

test('miles per year', () => {
  near(runEx('miles-per-year-calculator').perYear, (12000 / 365) * 365.2425);
  near(runEx('miles-per-year-calculator', 'routine').perYear, (15 * 2 * 5 + 50) * 48); // 9,600
  near(runEx('miles-per-year-calculator', 'km').perYear, (9600 / 214) * 365.2425);
  assert.deepEqual(code(RAW.j3tMilesPerYear, { mode: 'odometer', start: 100, end: 200, startDate: '2026-02-01', endDate: '2026-01-01' }), ['end_before_start', 'endDate']);
  assert.deepEqual(code(RAW.j3tMilesPerYear, { mode: 'odometer', start: 300, end: 200, startDate: '2026-01-01', endDate: '2026-02-01' }), ['below_min', 'end']);
});

test('Maya calendar: 21 December 2012 is 13.0.0.0.0 4 Ajaw 3 K\'ank\'in', () => {
  assert.equal(j3tJdn(2012, 12, 21), 2456283);
  assert.equal(j3tJdn(2000, 1, 1), 2451545);
  const v = runEx('mayan-calendar-converter');
  assert.equal(v.longCount, '13.0.0.0.0');
  assert.equal(v.round, '4 Ajaw 3 K\'ank\'in');
  assert.equal(v.lord, 'G9');
  const alt = runEx('mayan-calendar-converter', 'alt');
  assert.equal(alt.longCount, '12.19.19.17.18');
  assert.equal(runEx('mayan-calendar-converter', 'today').days, 2461394 - 584283);
  assert.deepEqual(code(RAW.j3tMaya, { date: '2012-13-01' }), ['invalid_date', 'date']);
});
