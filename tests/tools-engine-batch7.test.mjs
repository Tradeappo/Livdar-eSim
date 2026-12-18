// Batch 7: feels-like temperature (NWS heat index and wind chill, Magnus dew
// point) and floor area (ft², m², tsubo), checked against published values.
import test from 'node:test';
import assert from 'node:assert/strict';
import { heatIndexF, windChillF, dewPointC, feelsLike } from '../lib/tools-engine/engines/weather.js';
import { floorArea } from '../lib/tools-engine/engines/area.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

test('heat index matches the NWS table', () => {
  // NWS heat index chart: 90 °F at 60% is 100 °F; 100 °F at 40% is 109 °F.
  assert.equal(Math.round(heatIndexF(90, 60)), 100);
  assert.equal(Math.round(heatIndexF(100, 40)), 109);
  // Below about 80 °F the simple formula averaged with the temperature is used.
  assert.ok(Math.abs(heatIndexF(70, 50) - 69.5) < 1);
});

test('wind chill matches the NWS chart and is null outside its range', () => {
  // NWS chart: 0 °F with a 15 mph wind is -19 °F; 30 °F at 10 mph is 21 °F.
  assert.equal(Math.round(windChillF(0, 15)), -19);
  assert.equal(Math.round(windChillF(30, 10)), 21);
  assert.equal(windChillF(55, 20), null);
  assert.equal(windChillF(30, 2), null);
});

test('dew point (Magnus) and feels-like choice', () => {
  assert.ok(Math.abs(dewPointC(20, 50) - 9.3) < 0.1);
  assert.equal(feelsLike({ temperature: 20, unit: 'c', humidity: 50, wind: 10 }).values.basis, 'air');
  assert.equal(feelsLike({ temperature: 0, unit: 'c', humidity: 70, wind: 30 }).values.basis, 'windChill');
  assert.equal(feelsLike({ temperature: 95, unit: 'f', humidity: 50, wind: 5 }).values.feels.u, '°F');
});

test('floor area uses exact factors', () => {
  const v = floorArea({ area: 100, unit: 'm2', price: 1500 }).values;
  assert.equal(v.ft2.n, 1076.39);
  assert.equal(v.tsubo.n, 30.25);
  assert.equal(v.perM2, 15);
  assert.equal(floorArea({ area: 1, unit: 'tsubo', price: 0 }).values.m2.n, 3.31);
  assert.equal(floorArea({ area: 750, unit: 'ft2', price: 0 }).values.perM2, null);
});

test('batch 7 tools pass the quality gate and stay HOLD', () => {
  for (const s of ['feels-like-temperature-calculator', 'square-feet-to-square-meters']) {
    const t = engineToolBySlug(s);
    assert.equal(t.status, 'HOLD');
    assert.ok(checkTool(t).passed, s);
  }
});

test('land units: hectare and international acre', () => {
  const v = floorArea({ area: 1, unit: 'ha', price: 0 }).values;
  assert.equal(v.acre.n, 2.4711);
  assert.equal(v.headline.u, 'acre');
  assert.equal(floorArea({ area: 1, unit: 'acre', price: 0 }).values.m2.n, 4046.86);
});
