// Unit converters (batch 5, discovery 2026-12-17): exact factors from NIST
// SP 811, both directions, edge cases, registry and gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as u from '../lib/tools-engine/engines/units.js';
import { formatValue } from '../lib/tools-engine/format.js';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool } from '../lib/tools-engine/run.js';
import { routedEngineTools } from '../lib/tools-engine/routing.js';

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} != ${b}`);
const code = (fn) => { try { fn(); return null; } catch (e) { return e.code; } };

test('temperature: fixed points both ways', () => {
  close(u.temperatureConvert({ value: 0, from: 'c' }).values.f.n, 32);
  close(u.temperatureConvert({ value: 100, from: 'c' }).values.f.n, 212);
  close(u.temperatureConvert({ value: -40, from: 'f' }).values.c.n, -40);
  close(u.temperatureConvert({ value: 98.6, from: 'f' }).values.c.n, 37);
  close(u.temperatureConvert({ value: 0, from: 'k' }).values.c.n, -273.15);
  assert.equal(u.temperatureConvert({ value: 20, from: 'c' }).values.headline.u, '°F');
  assert.equal(u.temperatureConvert({ value: 68, from: 'f' }).values.headline.u, '°C');
  assert.equal(code(() => u.temperatureConvert({ value: -300, from: 'c' })), 'below_absolute_zero');
  assert.equal(code(() => u.temperatureConvert({ value: 1, from: 'x' })), 'unknown_unit');
  assert.equal(u.temperatureConvert({ value: -5, from: 'c' }).values.feel, 'freezing');
  assert.equal(u.temperatureConvert({ value: 35, from: 'c' }).values.feel, 'hot');
});

test('distance, speed: exact international mile', () => {
  close(u.distanceConvert({ value: 1, from: 'mi' }).values.km.n, 1.609344);
  close(u.distanceConvert({ value: 100, from: 'km' }).values.mi.n, 62.13711922373339);
  close(u.distanceConvert({ value: 1.852, from: 'km' }).values.nmi.n, 1);
  close(u.speedConvert({ value: 70, from: 'mph' }).values.kmh.n, 112.65408);
  close(u.speedConvert({ value: 36, from: 'kmh' }).values.ms.n, 10);
  assert.equal(code(() => u.distanceConvert({ value: -1, from: 'km' })), 'negative_value');
});

test('length and height', () => {
  close(u.lengthConvert({ value: 2.54, from: 'cm' }).values.in.n, 1);
  close(u.lengthConvert({ value: 1, from: 'ft' }).values.m.n, 0.3048);
  assert.equal(u.lengthConvert({ value: 175, from: 'cm' }).values.feetInches, '5 ft 8.9 in');
  assert.equal(u.lengthConvert({ value: 182.88, from: 'cm' }).values.feetInches, '6 ft 0 in');
  assert.equal(u.lengthConvert({ value: 6, from: 'ft' }).values.headline.u, 'm');
});

test('mass, volume, pressure', () => {
  close(u.massConvert({ value: 1, from: 'lb' }).values.kg.n, 0.45359237);
  close(u.massConvert({ value: 1, from: 'st' }).values.lb.n, 14);
  close(u.massConvert({ value: 1, from: 'lb' }).values.oz.n, 16);
  assert.equal(u.massConvert({ value: 23, from: 'kg' }).values.stonePounds, '3 st 8.7 lb');
  close(u.volumeConvert({ value: 1, from: 'galUs' }).values.l.n, 3.785411784);
  close(u.volumeConvert({ value: 1, from: 'galUk' }).values.l.n, 4.54609);
  close(u.volumeConvert({ value: 1, from: 'galUs' }).values.flozUs.n, 128);
  close(u.pressureConvert({ value: 1, from: 'bar' }).values.psi.n, 14.503773773, 1e-9);
  close(u.pressureConvert({ value: 1, from: 'atm' }).values.kpa.n, 101.325);
});

test('nearby table stays non-negative and matches the headline unit', () => {
  const v = u.distanceConvert({ value: 5, from: 'km' }).values;
  assert.ok(v.nearby.every((r) => r.from.n >= 0));
  assert.ok(v.nearby.every((r) => r.to.u === v.headline.u));
});

test('qty format rounds for display, not in the engine', () => {
  assert.equal(formatValue('qty', { n: 62.13711922, u: 'mi' }), '62.14 mi');
  assert.equal(formatValue('qty', { n: 1690.7, u: 'US fl oz' }), '1,690.7 US fl oz');
  assert.equal(formatValue('qty', { n: 0.0254, u: 'm' }), '0.0254 m');
  assert.equal(formatValue('qty', { n: 0, u: 'km' }), '0 km');
});

test('batch 5: the Wave 2 pilot converters are approved and routed in production, the rest stay HOLD', () => {
  // Wave 2 pilot plus the other batch 5 converters published in Wave 9 (2026-12-21).
  const pilot = ['celsius-to-fahrenheit', 'kg-to-lbs', 'km-to-miles', 'cm-to-inches', 'grams-to-ounces', 'liters-to-gallons', 'kph-to-mph', 'psi-to-bar'];
  const b5 = PAGE_TOOLS.filter((t) => t.batch === 5);
  assert.equal(b5.length, 7);
  const prod = routedEngineTools({ VERCEL_ENV: 'production' }).map((t) => t.slug);
  for (const t of b5) {
    const live = pilot.includes(t.slug);
    assert.equal(t.status, live ? 'APPROVED' : 'HOLD', t.slug);
    assert.ok(/^D\d{4}$/.test(t.id), t.id);
    const g = checkTool(t);
    assert.ok(g.passed, `${t.slug}: ${g.failed.join(', ')}`);
    assert.equal(g.indexable, live, t.slug);
    assert.equal(prod.includes(t.slug), live, t.slug);
    for (const ex of t.examples) assert.ok(runTool(t, ex.input, {}).ok, `${t.slug} example ${ex.id}`);
    assert.equal(runTool(t, { value: 'abc', from: t.inputs[1].default }, {}).errorCode, 'not_a_number');
  }
});
