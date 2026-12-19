import { test } from 'node:test';
import assert from 'node:assert/strict';
import { floorArea, dstChanges, clockChanges } from '../lib/tools-engine/engines/batch15.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool } from '../lib/tools-engine/run.js';
import { localizeTool, translateAssumption } from '../lib/tools-engine/i18n/client.js';
import { heldOrRecorded, isRecordedApproval, APPROVED_TOOL_COUNT } from './helpers/approval-state.mjs';

const rect = (a, b, label = 'r1') => ({ label, shape: 'rect', a, b });

test('square footage: rectangles, triangles, circles and cut outs add up', () => {
  const v = floorArea({ unit: 'ft', areas: [rect(12, 10), rect(8, 6, 'r2')] }).values;
  assert.deepEqual(v.total, { n: 168, u: 'ft²' });
  assert.deepEqual([v.ft2, v.m2, v.yd2], [168, 15.61, 18.67]);
  assert.equal(v.withWaste, null, 'no waste allowance: no repeated total');
  assert.equal(v.rows.length, 2);
  assert.deepEqual(v.rows[0].area, { n: 120, u: 'ft²' });
  assert.equal(floorArea({ unit: 'ft', areas: [{ shape: 'tri', a: 10, b: 6 }] }).values.total.n, 30);
  assert.equal(floorArea({ unit: 'ft', areas: [{ shape: 'circle', a: 10 }] }).values.total.n, 78.54, 'π x 10² / 4');
  const l = floorArea({ unit: 'm', areas: [rect(6, 4), rect(3, 2.5, 'r2'), { label: 'r3', shape: 'cut', a: 1, b: 0.8 }], wastePct: 10, price: 30, priceBasis: 'sqm' });
  assert.deepEqual(l.values.total, { n: 30.7, u: 'm²' });
  assert.deepEqual(l.values.withWaste, { n: 33.77, u: 'm²' });
  assert.equal(l.values.cost, 1013.1, '30 per m² x 30.7 m² x 1.1');
  assert.equal(l.values.rows[2].m2, -0.8);
  assert.equal(l.assumptions.length, 2, 'the cut out is explained');
});

test('square footage: exact unit conversions and price per square foot', () => {
  assert.equal(floorArea({ unit: 'm', areas: [rect(1, 1)] }).values.ft2, 10.76);
  assert.equal(floorArea({ unit: 'yd', areas: [rect(1, 1)] }).values.ft2, 9);
  assert.equal(floorArea({ unit: 'in', areas: [rect(12, 12)] }).values.ft2, 1);
  assert.equal(floorArea({ unit: 'cm', areas: [rect(100, 100)] }).values.m2, 1);
  assert.equal(floorArea({ unit: 'm', areas: [rect(10, 10)], price: 2, priceBasis: 'sqft' }).values.cost, 2152.78, '100 m² is 1,076.39 ft²');
  assert.equal(floorArea({ unit: 'ft', areas: [rect(10, 10)] }).values.cost, null, 'no price, no cost');
});

test('square footage: bad input names the field', () => {
  assert.throws(() => floorArea({ unit: 'ft', areas: [{ shape: 'rect', a: 5 }] }), (e) => e.code === 'required' && e.field === 'areas.0.b');
  assert.throws(() => floorArea({ unit: 'ft', areas: [rect(0, 5)] }), (e) => e.code === 'below_min' && e.field === 'areas.0.a');
  assert.throws(() => floorArea({ unit: 'ft', areas: [rect(2, 2), { shape: 'cut', a: 3, b: 3 }] }), (e) => e.code === 'below_min' && e.field === 'areas');
  assert.throws(() => floorArea({ unit: 'mi', areas: [rect(1, 1)] }), /invalid_option/);
  assert.throws(() => floorArea({ unit: 'ft', areas: [] }), /too_few_items/);
  assert.throws(() => floorArea({ unit: 'ft', areas: [{ shape: 'hex', a: 1, b: 1 }] }), /invalid_option/);
});

test('batch 15 tool: HOLD, quality gate, examples, and metric pages in de, pt and it', () => {
  const t = engineToolBySlug('square-footage-calculator');
  assert.ok(heldOrRecorded(t), t.slug + ' is ' + t.status + ' without a recorded approval');
  assert.deepEqual(checkTool(t).checks.filter((c) => !c.pass).map((c) => c.id), []);
  const defaults = Object.fromEntries(t.inputs.map((f) => [f.name, f.default]));
  assert.equal(runTool(t, defaults).values.total.n, 168);
  for (const e of t.examples) assert.equal(runTool(t, { ...defaults, ...e.input }).ok, true, e.id);
  for (const [lang, slug, shape] of [['de', 'quadratmeter-rechner', 'Rechteck'], ['pt', 'calculadora-metro-quadrado', 'Retângulo'], ['it', 'calcolo-metri-quadri', 'Rettangolo']]) {
    const x = localizeTool(t, lang);
    assert.equal(x.slug, slug);
    const d = Object.fromEntries(x.inputs.map((f) => [f.name, f.default]));
    assert.equal(d.unit, 'm', lang + ' measures in metres');
    assert.equal(d.priceBasis, 'sqm');
    const r = runTool(x, d);
    assert.deepEqual(r.values.total, { n: 17, u: 'm²' }, lang);
    assert.equal(x.terms.rect, shape);
    for (const a of r.assumptions.concat(runTool(t, { ...defaults, ...t.examples[1].input }).assumptions)) assert.notEqual(translateAssumption(lang, a), a, lang + ' assumption translated');
  }
});

test('daylight saving: next change and five years of changes per zone (IANA database)', () => {
  const ny = dstChanges({ zone: 'America/New_York', from: '2027-01-10' }).values;
  assert.deepEqual([ny.nextDate, ny.direction, ny.at.time, ny.to.time, ny.shift, ny.daysUntil, ny.offsetNow, ny.offsetAfter], ['2027-03-14', 'forward', '02:00', '03:00', 60, 63, 'UTC-05:00', 'UTC-04:00']);
  assert.equal(ny.changes.length, 10);
  assert.deepEqual(ny.changes[1], { date: '2027-11-07', direction: 'back', at: { time: '02:00' }, to: { time: '01:00' }, shift: -60, offset: 'UTC-05:00' });
  const london = clockChanges('Europe/London', 2027, 1);
  assert.deepEqual(london.map((c) => [c.date, c.at.time, c.to.time]), [['2027-03-28', '01:00', '02:00'], ['2027-10-31', '02:00', '01:00']]);
  const sydney = clockChanges('Australia/Sydney', 2027, 1);
  assert.deepEqual(sydney.map((c) => [c.date, c.direction]), [['2027-04-04', 'back'], ['2027-10-03', 'forward']], 'southern hemisphere');
  assert.equal(clockChanges('Australia/Lord_Howe', 2027, 1)[0].shift, -30, 'half hour change');
  assert.equal(dstChanges({ zone: 'Europe/Berlin', from: '2027-03-28' }).values.daysUntil, 0, 'the day of the change counts');
  assert.equal(dstChanges({ zone: 'Europe/Berlin', from: '2027-11-01' }).values.nextDate, '2028-03-26');
});

test('daylight saving: zones without changes, and bad input', () => {
  const tokyo = dstChanges({ zone: 'Asia/Tokyo', from: '2027-01-01' });
  assert.equal(tokyo.values.nextDate, false, 'no change: the headline says so');
  assert.equal(tokyo.values.offsetNow, 'UTC+09:00');
  assert.equal(tokyo.values.changes.length, 0);
  assert.equal(tokyo.assumptions.length, 2);
  assert.throws(() => dstChanges({ zone: 'Mars/Base', from: '2027-01-01' }), /invalid_zone/);
  assert.throws(() => dstChanges({ zone: 'UTC', from: '1969-12-31' }), /below_min/);
});

test('batch 15 daylight saving tool: HOLD, quality gate, defaults and examples run', () => {
  const t = engineToolBySlug('daylight-saving-time-dates');
  assert.ok(heldOrRecorded(t), t.slug + ' is ' + t.status + ' without a recorded approval');
  assert.deepEqual(checkTool(t).checks.filter((c) => !c.pass).map((c) => c.id), []);
  const d = { zone: 'Europe/Berlin', from: '2026-12-18' };
  assert.equal(runTool(t, d).values.nextDate, '2027-03-28');
  for (const e of t.examples) assert.equal(runTool(t, e.input).ok, true, e.id);
});
