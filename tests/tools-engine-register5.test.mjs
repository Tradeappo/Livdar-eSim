import { test } from 'node:test';
import assert from 'node:assert/strict';
import { languageHours, meetingCost, commuteTimeValue, evTripCost, gallonsPounds, FSI_LANGUAGES, LIQUIDS } from '../lib/tools-engine/engines/batch16.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool } from '../lib/tools-engine/run.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { ISO_4217 } from '../lib/tools-engine/currencies.js';
import { heldOrRecorded } from './helpers/approval-state.mjs';

const SLUGS = ['language-learning-hours-calculator', 'meeting-cost-calculator', 'commute-time-value-calculator', 'ev-trip-charging-cost-calculator', 'gallons-to-pounds'];

test('language hours: FSI class hours per category and the reader\'s pace', () => {
  const es = languageHours({ language: 'spanish', hoursPerWeek: 10 }).values;
  assert.deepEqual([es.hours, es.category, es.fsiWeeks, es.weeks, es.months, es.years], [600, 'c1', 24, 60, 13.8, 1.2]);
  assert.equal(languageHours({ language: 'french', hoursPerWeek: 25 }).values.hours, 750, 'French is 30 weeks');
  assert.equal(languageHours({ language: 'french', hoursPerWeek: 25 }).values.weeks, 30, 'at the FSI pace the weeks are the FSI weeks');
  const de = languageHours({ language: 'german', hoursPerWeek: 5 }).values;
  assert.deepEqual([de.hours, de.category, de.weeks, de.months, de.years], [900, 'c2', 180, 41.5, 3.5]);
  assert.deepEqual([languageHours({ language: 'russian', hoursPerWeek: 10 }).values.hours, languageHours({ language: 'russian', hoursPerWeek: 10 }).values.category], [1100, 'c3']);
  const ja = languageHours({ language: 'japanese', hoursPerWeek: 15 }).values;
  assert.deepEqual([ja.hours, ja.category, ja.fsiWeeks, ja.weeks, ja.months, ja.years], [2200, 'c4', 88, 146.7, 33.8, 2.8]);
  assert.deepEqual(es.table.map((r) => [r.category, r.hours, r.weeks]), [['c1', 600, 60], ['c2', 900, 90], ['c3', 1100, 110], ['c4', 2200, 220]]);
  const counts = Object.values(FSI_LANGUAGES).reduce((a, l) => ({ ...a, [l.cat]: (a[l.cat] || 0) + 1 }), {});
  assert.deepEqual(counts, { c1: 9, c2: 5, c3: 47, c4: 5 }, 'the languages listed on the FSI page');
  assert.throws(() => languageHours({ language: 'klingon', hoursPerWeek: 10 }), /invalid_option/);
  assert.throws(() => languageHours({ language: 'spanish', hoursPerWeek: 0 }), (e) => e.code === 'below_min' && e.field === 'hoursPerWeek');
});

test('meeting cost: hourly and annual pay, employer costs, per week and per year', () => {
  const v = meetingCost({ attendees: 6, pay: 50, payPer: 'hour', minutes: 60, perWeek: 1, weeksPerYear: 46 }).values;
  assert.deepEqual([v.perMeeting, v.perWeek, v.perYear, v.personHours, v.personHoursYear, v.perMinute, v.hourlyPerPerson], [300, 300, 13800, 6, 276, 5, 50]);
  const s = meetingCost({ attendees: 8, pay: 70000, payPer: 'year', hoursPerYear: 2080, overheadPct: 25, minutes: 30, perWeek: 5, weeksPerYear: 46 });
  assert.deepEqual([s.values.hourlyPerPerson, s.values.perMeeting, s.values.perWeek, s.values.perYear, s.values.personHoursYear], [42.07, 168.27, 841.35, 38701.92, 920], '70,000 / 2,080 x 1.25 = 42.07 an hour');
  assert.equal(s.assumptions.length, 2);
  assert.equal(meetingCost({ attendees: 4, pay: 30, minutes: 45, perWeek: 0 }).values.perYear, 0, 'a one off meeting has no yearly cost');
  assert.throws(() => meetingCost({ attendees: 0, pay: 30, minutes: 30 }), (e) => e.code === 'below_min' && e.field === 'attendees');
  assert.throws(() => meetingCost({ attendees: 2, pay: 30, minutes: 0 }), (e) => e.code === 'below_min' && e.field === 'minutes');
  assert.throws(() => meetingCost({ attendees: 2, pay: 30, payPer: 'month', minutes: 30 }), /invalid_option/);
});

test('commute time value: hours, working days, time value and direct cost a year', () => {
  const v = commuteTimeValue({ minutesOneWay: 30, daysPerWeek: 5, weeksPerYear: 46, valuePerHour: 20, costPerDay: 0 }).values;
  assert.deepEqual([v.hoursYear, v.workdays, v.daysYear, v.minutesDay, v.timeValue, v.directYear, v.totalYear, v.perDay], [230, 28.8, 230, 60, 4600, 0, 4600, 20]);
  const h = commuteTimeValue({ minutesOneWay: 45, daysPerWeek: 3, weeksPerYear: 46, valuePerHour: 25, costPerDay: 8 }).values;
  assert.deepEqual([h.hoursYear, h.workdays, h.timeValue, h.directYear, h.totalYear, h.perDay], [207, 25.9, 5175, 1104, 6279, 45.5]);
  assert.equal(commuteTimeValue({ minutesOneWay: 20, daysPerWeek: 0, weeksPerYear: 46, valuePerHour: 20 }).values.perDay, 0, 'no commuting days: nothing to divide');
  assert.throws(() => commuteTimeValue({ minutesOneWay: 30, daysPerWeek: 8, weeksPerYear: 46, valuePerHour: 20 }), (e) => e.code === 'above_max' && e.field === 'daysPerWeek');
});

test('EV trip charging cost: energy, losses, home and fast charging split, per 100 km and miles', () => {
  const v = evTripCost({ distance: 400, unit: 'km', kwhPer100km: 17, homePrice: 0.25, fastPrice: 0.6, fastSharePct: 50, lossPct: 10 }).values;
  assert.deepEqual([v.used, v.drawn, v.homeKwh, v.fastKwh, v.homeCost, v.fastCost, v.total, v.per100km, v.per100mi], [68, 75.6, 37.8, 37.8, 9.44, 22.67, 32.11, 8.03, 12.92]);
  const mi = evTripCost({ distance: 300, unit: 'mi', kwhPer100km: 19, homePrice: 0.17, fastPrice: 0.48, fastSharePct: 100, lossPct: 10 }).values;
  assert.deepEqual([mi.km, mi.used, mi.drawn, mi.homeCost, mi.total, mi.per100km, mi.per100mi], [482.8, 91.7, 101.9, 0, 48.92, 10.13, 16.31]);
  const noLoss = evTripCost({ distance: 100, kwhPer100km: 20, homePrice: 0.3, fastPrice: 0.6, fastSharePct: 0, lossPct: 0 });
  assert.equal(noLoss.values.total, 6, '20 kWh at 0.30');
  assert.match(noLoss.assumptions[0], /Charging losses of 0%/);
  assert.throws(() => evTripCost({ distance: 0, kwhPer100km: 17, homePrice: 0.3, fastPrice: 0.6, fastSharePct: 0 }), (e) => e.code === 'below_min' && e.field === 'distance');
  assert.throws(() => evTripCost({ distance: 10, unit: 'nmi', kwhPer100km: 17, homePrice: 0.3, fastPrice: 0.6, fastSharePct: 0 }), /invalid_option/);
});

test('gallons to pounds: cited densities, both directions, litres and kilograms', () => {
  const w = gallonsPounds({ value: 1, from: 'gal', liquid: 'water4' }).values;
  assert.deepEqual(w.headline, { n: 8.345404, u: 'lb' });
  assert.deepEqual([w.l.n, w.kg.n, w.lbPerGal, w.kgPerL], [3.785412, 3.785412, 8.345, 1]);
  assert.equal(gallonsPounds({ value: 1, liquid: 'water21' }).values.lbPerGal, 8.329);
  assert.deepEqual(gallonsPounds({ value: 100, from: 'lb', liquid: 'water4' }).values.headline, { n: 11.982643, u: 'US gal' });
  const g = gallonsPounds({ value: 15, from: 'gal', liquid: 'gasoline' }).values;
  assert.deepEqual([g.headline.n, g.kg.n, g.lbPerGal, g.kgPerL], [93.222468, 42.285, 6.215, 0.7447], '2,819 g per gallon');
  const d = gallonsPounds({ value: 500, from: 'lb', liquid: 'diesel' }).values;
  assert.deepEqual([d.headline.n, d.headline.u, d.lbPerGal, d.kg.n], [70.741168, 'US gal', 7.068, 226.796185], '3,206 g per gallon');
  assert.equal(gallonsPounds({ value: 1, liquid: 'ethanol' }).values.lbPerGal, 6.587);
  assert.equal(gallonsPounds({ value: 1, liquid: 'biodiesel' }).values.lbPerGal, 7.41);
  assert.deepEqual(gallonsPounds({ value: 10, from: 'l', liquid: 'water4' }).values.headline, { n: 22.046226, u: 'lb' });
  assert.deepEqual(gallonsPounds({ value: 1, from: 'kg', liquid: 'water4' }).values.headline, { n: 0.264172, u: 'US gal' });
  assert.equal(g.liquids.length, Object.keys(LIQUIDS).length, 'every liquid in the comparison table');
  assert.throws(() => gallonsPounds({ value: 1, liquid: 'milk' }), /invalid_option/, 'no liquid without a cited density');
  assert.throws(() => gallonsPounds({ value: -1, liquid: 'water4' }), /below_min/);
});

test('register 5 tools: HOLD, quality gate, sources registered, currencies, defaults and examples run', () => {
  for (const slug of SLUGS) {
    const t = engineToolBySlug(slug);
    assert.ok(t, slug + ' is registered');
    assert.equal(t.status, ['gallons-to-pounds', 'meeting-cost-calculator', 'language-learning-hours-calculator'].includes(slug) ? 'APPROVED' : 'HOLD', slug + ' starts as HOLD (gallons-to-pounds: Wave 9, meeting-cost-calculator: Wave 10, language-learning-hours-calculator: Wave 12, 2026-12-21)');
    assert.ok(heldOrRecorded(t), slug);
    assert.equal(t.riskClass, 'low', slug);
    assert.deepEqual(checkTool(t).checks.filter((c) => !c.pass).map((c) => c.id), [], slug);
    for (const id of t.sourceIds) assert.ok(ENGINE_SOURCES[id]?.commercialReuse, slug + ' ' + id);
    const cur = t.inputs.find((f) => f.name === 'currency');
    if (['meeting-cost-calculator', 'commute-time-value-calculator', 'ev-trip-charging-cost-calculator'].includes(slug)) assert.equal(cur.options.length, ISO_4217.length, slug + ' offers every currency');
    else assert.equal(cur, undefined, slug + ' has no money');
    const d = Object.fromEntries(t.inputs.map((f) => [f.name, f.default]));
    assert.equal(runTool(t, d).ok, true, slug + ' defaults');
    for (const e of t.examples) assert.equal(runTool(t, { ...d, ...e.input }).ok, true, slug + '/' + e.id);
  }
  const ev = engineToolBySlug('ev-trip-charging-cost-calculator');
  assert.match(ev.intro, /examples only/, 'the prices are presented as examples');
  assert.equal(ev.inputs.find((f) => f.name === 'lossPct').default, 10);
  assert.equal(runTool(engineToolBySlug('language-learning-hours-calculator'), { language: 'spanish', hoursPerWeek: 10 }).values.hours, 600);
});
