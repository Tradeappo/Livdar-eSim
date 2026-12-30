// Universal Tools Engine: engine functions, validation, registry contract and
// edge cases. Pure functions only; no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { validate, toNumber, round, isIsoDate, EngineInputError } from '../lib/tools-engine/core.js';
import { distanceKm, nearest, durationHours, placeDistance, walkingDuration, initialBearing } from '../lib/tools-engine/engines/geo.js';
import { instantsForWallTime, convertTime, arrivalTime, dateDifference, businessDays, workHours } from '../lib/tools-engine/engines/time.js';
import * as money from '../lib/tools-engine/engines/money.js';
import { ENGINE_TOOLS, PAGE_TOOLS, REUSED_OR_HELD, engineToolBySlug } from '../lib/tools-engine/tools.js';
import { ENGINE_GROUPS, ENGINE_FUNCTIONS } from '../lib/tools-engine/engines/index.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { placeIndex, searchPlaces } from '../lib/tools-engine/places.js';
import { compactPlaces } from '../lib/tools-engine/places-build.js';

const fixtures = JSON.parse(readFileSync(new URL('./fixtures/geo-reference.json', import.meta.url), 'utf8')).rows;
const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));

// ---- GEO -------------------------------------------------------------------

test('geo: 37 reference fixtures within 0.1 km and the illustrative hours', () => {
  assert.equal(fixtures.length, 37);
  for (const f of fixtures) {
    const km = distanceKm({ lat: f.olat, lon: f.olon }, { lat: f.dlat, lon: f.dlon });
    assert.ok(Math.abs(km - f.km) <= 0.1, `${f.origin}-${f.destination}: ${km} vs ${f.km}`);
    assert.ok(Math.abs(durationHours(km, 800, 30) - f.hours) < 0.001, `${f.origin}-${f.destination} hours`);
  }
});

test('geo: identical points, symmetry, poles and the dateline', () => {
  assert.equal(distanceKm({ lat: 10, lon: 20 }, { lat: 10, lon: 20 }), 0);
  const a = { lat: 48.85, lon: 2.35 }, b = { lat: -33.87, lon: 151.21 };
  assert.ok(Math.abs(distanceKm(a, b) - distanceKm(b, a)) < 1e-9);
  // Pole to pole is half the circumference.
  assert.ok(Math.abs(distanceKm({ lat: 90, lon: 0 }, { lat: -90, lon: 0 }) - Math.PI * 6371.0088) < 1e-6);
  // Across the antimeridian the short way round: 179.5 E to 179.5 W at the equator is 1 degree.
  const d = distanceKm({ lat: 0, lon: 179.5 }, { lat: 0, lon: -179.5 });
  assert.ok(Math.abs(d - (Math.PI * 6371.0088) / 180) < 1e-6, String(d));
  assert.ok(Math.abs(initialBearing({ lat: 0, lon: 0 }, { lat: 10, lon: 0 })) < 1e-9);
});

test('geo: invalid coordinates are rejected with the field', () => {
  assert.throws(() => distanceKm({ lat: 91, lon: 0 }, { lat: 0, lon: 0 }), (e) => e instanceof EngineInputError && e.code === 'invalid_coordinate' && e.field === 'origin');
  assert.throws(() => distanceKm({ lat: 0, lon: 0 }, { lat: 0, lon: NaN }), (e) => e.field === 'destination');
});

test('geo: nearest airports search the whole list and sort by distance', () => {
  assert.equal(places.airports.length, 3244);
  const bcn = nearest({ lat: 41.389, lon: 2.159 }, places.airports, 3);
  assert.equal(bcn[0].iata, 'BCN');
  assert.ok(bcn[0].km < bcn[1].km && bcn[1].km <= bcn[2].km);
  // A point in the middle of the Pacific still gets an answer.
  const far = nearest({ lat: -30, lon: -140 }, places.airports, 1);
  assert.equal(far.length, 1);
  assert.throws(() => nearest({ lat: 0, lon: 0 }, places.airports, 0), (e) => e.code === 'invalid_k');
  // Geneva sits on the French border: the nearest list crosses it.
  const gva = nearest({ lat: 46.204, lon: 6.143 }, places.airports, 1);
  assert.equal(gva[0].iata, 'GVA');
});

test('geo: placeDistance gives km, miles, nautical miles and air time', () => {
  const r = placeDistance({ origin: places.get('JFK'), destination: places.get('LHR'), speed: 800, buffer: 30 });
  const ref = fixtures.find((f) => f.origin === 'JFK' && f.destination === 'LHR');
  assert.ok(Math.abs(r.values.km - ref.km) <= 1);
  assert.ok(Math.abs(r.values.miles - ref.km / 1.609344) <= 1);
  assert.equal(r.values.duration.h, 7);
  const same = placeDistance({ origin: places.get('JFK'), destination: places.get('JFK'), speed: 800, buffer: 30 });
  assert.deepEqual(same.warnings, ['same_place']);
});

test('duration: walking time, miles converted', () => {
  assert.deepEqual(walkingDuration({ distance: 5, unit: 'km', speed: 5 }).values.duration, { h: 1, m: 0, minutes: 60 });
  assert.equal(walkingDuration({ distance: 1, unit: 'mi', speed: 5 }).values.duration.minutes, 19);
  assert.throws(() => durationHours(10, 0), (e) => e.field === 'speed');
});

test('places: search by IATA, city name with accents, and duplicate names keep the country', () => {
  assert.equal(searchPlaces(places, 'lhr')[0].iata, 'LHR');
  const z = searchPlaces(places, 'zurich');
  assert.ok(z.some((x) => x.kind === 'city' && x.country === 'CH'));
  const cordoba = searchPlaces(places, 'cordoba', { kinds: ['city'] });
  assert.ok(new Set(cordoba.map((c) => c.country)).size >= 2, 'Córdoba exists in more than one country');
  assert.deepEqual(searchPlaces(places, 'a'), []);
});

test('places: the compact file is deterministic', () => {
  const a = [{ iata: 'BBB', name: 'B', country: 'X', lat: 1, lon: 2, municipality: '' }, { iata: 'AAA', name: 'A', country: 'X', lat: 3, lon: 4 }];
  const c = [{ id: 2, name: 'C', country: 'X', lat: 1, lon: 1, tz: 'UTC', population: 200000 }, { id: 1, name: 'D', country: 'X', lat: 1, lon: 1, tz: 'UTC', population: 900000 }, { id: 3, name: 'small', country: 'X', lat: 1, lon: 1, tz: 'UTC', population: 10 }];
  const x = compactPlaces(a, c), y = compactPlaces([...a].reverse(), [...c].reverse());
  assert.equal(x.version, y.version);
  assert.deepEqual(x.airports.map((r) => r[0]), ['AAA', 'BBB']);
  assert.deepEqual(x.cities.map((r) => r[0]), [1, 2]);
});

// ---- TIME ------------------------------------------------------------------

test('time: DST gap and overlap are detected, not guessed', () => {
  // 2027-03-28 02:30 does not exist in Berlin (clocks 02:00 -> 03:00).
  assert.equal(instantsForWallTime('2027-03-28T02:30', 'Europe/Berlin').length, 0);
  // 2027-10-31 02:30 happens twice in Berlin.
  assert.equal(instantsForWallTime('2027-10-31T02:30', 'Europe/Berlin').length, 2);
  assert.equal(instantsForWallTime('2027-06-01T12:00', 'Europe/Berlin').length, 1);
  assert.throws(() => convertTime({ datetime: '2027-03-28T02:30', from: 'Europe/Berlin', to: 'UTC', fold: 'earlier' }), (e) => e.code === 'nonexistent_local_time');
  const amb = convertTime({ datetime: '2027-10-31T02:30', from: 'Europe/Berlin', to: 'UTC', fold: 'later' });
  assert.deepEqual(amb.warnings, ['ambiguous_local_time']);
  assert.equal(amb.values.to.time, '01:30');
  assert.equal(convertTime({ datetime: '2027-10-31T02:30', from: 'Europe/Berlin', to: 'UTC', fold: 'earlier' }).values.to.time, '00:30');
});

test('time: New York to Tokyo across seasons, half-hour zones, dateline day shift', () => {
  const winter = convertTime({ datetime: '2027-01-15T09:00', from: 'America/New_York', to: 'Asia/Tokyo', fold: 'earlier' }).values;
  assert.equal(winter.to.time, '23:00');
  assert.equal(winter.differenceMinutes, 14 * 60);
  const summer = convertTime({ datetime: '2027-07-15T09:00', from: 'America/New_York', to: 'Asia/Tokyo', fold: 'earlier' }).values;
  assert.equal(summer.to.time, '22:00');
  const india = convertTime({ datetime: '2027-07-15T12:00', from: 'UTC', to: 'Asia/Kolkata', fold: 'earlier' }).values;
  assert.equal(india.to.time, '17:30');
  assert.equal(india.to.offset, 'UTC+05:30');
  const kiri = convertTime({ datetime: '2027-07-15T12:00', from: 'Pacific/Honolulu', to: 'Pacific/Kiritimati', fold: 'earlier' }).values;
  assert.equal(kiri.dayShift, 1);
  assert.equal(kiri.to.time, '12:00');
});

test('time: arrival local time crosses midnight and the date line', () => {
  const r = arrivalTime({ departure: '2027-06-01T22:00', from: 'Europe/London', to: 'Asia/Tokyo', hours: 12, minutes: 0, fold: 'earlier' }).values;
  // 22:00 BST = 21:00 UTC; +12 h = 09:00 UTC = 18:00 JST next day.
  assert.equal(r.arrival.date, '2027-06-02');
  assert.equal(r.arrival.time, '18:00');
  assert.equal(r.dayShift, 1);
});

test('calendar: date difference, inclusive, leap years, months', () => {
  assert.equal(dateDifference({ start: '2027-01-01', end: '2027-12-31', inclusive: true }).values.days, 365);
  assert.equal(dateDifference({ start: '2028-01-01', end: '2028-12-31', inclusive: true }).values.days, 366);
  assert.equal(dateDifference({ start: '2027-02-28', end: '2027-03-01', inclusive: false }).values.days, 1);
  assert.equal(dateDifference({ start: '2028-02-28', end: '2028-03-01', inclusive: false }).values.days, 2);
  const m = dateDifference({ start: '2027-01-31', end: '2027-03-01', inclusive: false }).values;
  assert.equal(m.months, 1);
  assert.equal(m.days, 29);
  assert.throws(() => dateDifference({ start: '2027-02-01', end: '2027-01-01', inclusive: false }), (e) => e.code === 'end_before_start');
});

test('calendar: business days with weekend masks and holidays', () => {
  // January 2027: 31 days, 21 weekdays (Sat-Sun weekend).
  assert.equal(businessDays({ start: '2027-01-01', end: '2027-01-31', weekend: [6, 0], holidays: [] }).values.business, 21);
  // With 1 January (Friday) as a holiday.
  const h = businessDays({ start: '2027-01-01', end: '2027-01-31', weekend: [6, 0], holidays: ['2027-01-01', '2027-01-02'] }).values;
  assert.equal(h.business, 20);
  assert.equal(h.holidayDays, 1, 'a holiday on Saturday counts as a weekend day');
  assert.equal(businessDays({ start: '2027-01-01', end: '2027-01-31', weekend: [5, 6], holidays: [] }).values.business, 21);
  assert.equal(businessDays({ start: '2027-01-04', end: '2027-01-04', weekend: [6, 0], holidays: [] }).values.business, 1);
});

test('time: work hours, overnight shifts and impossible breaks', () => {
  assert.equal(workHours({ start: '09:00', end: '17:30', breakMinutes: 30, days: 5 }).values.minutes, 480);
  const night = workHours({ start: '22:00', end: '06:00', breakMinutes: 30, days: 4 }).values;
  assert.equal(night.minutes, 450);
  assert.equal(night.overnight, true);
  assert.throws(() => workHours({ start: '09:00', end: '10:00', breakMinutes: 90, days: 1 }), (e) => e.code === 'break_longer_than_shift');
});

// ---- MONEY -----------------------------------------------------------------

test('pay: conversion round trip and the inverse modes', () => {
  const h = money.payConversion({ amount: 25, period: 'hour', hoursPerWeek: 40, paidWeeks: 52, daysPerWeek: 5 }).values;
  assert.equal(h.annual, 52000);
  assert.equal(h.monthly, 4333.33);
  const back = money.payConversion({ amount: 52000, period: 'year', hoursPerWeek: 40, paidWeeks: 52, daysPerWeek: 5 }).values;
  assert.equal(back.hourly, 25);
  assert.equal(money.payRaise({ current: 45000, mode: 'percent', change: 5 }).values.next, 47250);
  assert.equal(money.payRaise({ current: 45000, mode: 'amount', change: 49500 }).values.percent, 10);
  assert.throws(() => money.payRaise({ current: 0, mode: 'amount', change: 10 }), (e) => e.field === 'current');
  const o = money.overtimePay({ rate: 20, regularHours: 40, overtimeHours: 5, multiplier: 1.5 }).values;
  assert.deepEqual([o.regular, o.overtime, o.total], [800, 150, 950]);
});

test('housing: rent increase and move-in cash keep the deposit apart', () => {
  const r = money.rentIncrease({ rent: 1200, mode: 'percent', change: 4 }).values;
  assert.deepEqual([r.next, r.monthlyDifference, r.yearlyDifference], [1248, 48, 576]);
  const m = money.moveInCash({ rent: 1200, depositMonths: 2, advanceMonths: 1, fees: 150.1 }).values;
  assert.deepEqual([m.deposit, m.total, m.nonRefundable], [2400, 3750.1, 1350.1]);
});

test('mobility: gallon conversions, EV against fuel, range, carpool', () => {
  // 30 mpg (US) is 7.84 L/100 km; 30 mpg (UK) is 9.42 L/100 km.
  assert.equal(round(money.toLitresPer100km(30, 'mpg_us'), 2), 7.84);
  assert.equal(round(money.toLitresPer100km(30, 'mpg_uk'), 2), 9.42);
  assert.equal(round(money.toLitresPer100km(20, 'kml'), 2), 5);
  const back = money.fromLitresPer100km(money.toLitresPer100km(42, 'mpg_uk'), 'mpg_uk');
  assert.ok(Math.abs(back - 42) < 1e-9);
  const ev = money.evVsFuel({ distanceKm: 300, kwhPer100km: 17, tariff: 0.3, chargingLossPct: 10, l100km: 6.5, fuelPrice: 1.75 }).values;
  assert.equal(ev.kwh, 56.7);
  assert.equal(ev.evCost, 17);
  assert.equal(ev.fuelCost, 34.13);
  assert.equal(ev.cheaper, 'ev');
  assert.equal(money.fuelRange({ litres: 40, l100km: 6.5, reserveLitres: 5 }).values.km, 538);
  // The consumption stat the page declares: the economy entered, in L/100 km.
  assert.equal(money.fuelRange({ litres: 40, l100km: 100 / 15, reserveLitres: 5 }).values.l100km, 6.67);
  // Less fuel than the reserve (the fuel light is on): the range uses all of it and says so.
  const low = money.fuelRange({ litres: 4, l100km: 6.5, reserveLitres: 5 });
  assert.equal(low.values.km, 62);
  assert.deepEqual(low.warnings, ['reserve_above_tank']);
  const c = money.carpool({ distanceKm: 120, l100km: 6.5, fuelPrice: 1.75, tolls: 6, parking: 0, people: 3 }).values;
  assert.equal(c.total, 19.65);
  assert.equal(c.perPerson, 6.55);
});

test('budget: line items sum in cents, reserve, tip split rounding', () => {
  const b = money.lineBudget({ items: [{ label: 'a', quantity: 3, price: 0.1 }, { label: 'b', quantity: 1, price: 0.2 }], reservePct: 10, people: 1 }).values;
  assert.equal(b.base, 0.5);
  assert.equal(b.reserve, 0.05);
  assert.equal(b.total, 0.55);
  const t = money.tipSplit({ bill: 80, tipPct: 10, people: 3, roundUp: true }).values;
  assert.equal(t.each, 30);
  assert.equal(t.collected, 90);
  assert.equal(money.perDiem({ days: 5, rate: 60, partialFactor: 0.75, partialDays: 2 }).values.total, 270);
  assert.throws(() => money.perDiem({ days: 1, rate: 60, partialFactor: 0.75, partialDays: 2 }), (e) => e.field === 'partialDays');
});

test('compare: points value, weighted average, break-even, quotes', () => {
  assert.equal(money.pointsValue({ cashPrice: 450, awardFees: 80, points: 30000 }).values.centsPerPoint, 1.23);
  assert.deepEqual(money.pointsValue({ cashPrice: 50, awardFees: 80, points: 1000 }).warnings, ['fees_above_cash_price']);
  assert.equal(money.weightedAverage({ items: [{ grade: 3.7, weight: 6 }, { grade: 3.3, weight: 4 }, { grade: 4, weight: 5 }] }).values.average, 3.693);
  assert.throws(() => money.weightedAverage({ items: [{ grade: 3, weight: 0 }] }), (e) => e.field === 'items');
  const be = money.breakEven({ packagePerDay: 70, days: 7, unitPrice: 12, unitsPerDay: 5 }).values;
  assert.equal(be.breakEvenUnitsPerDay, 5.83);
  assert.equal(be.better, 'pay-as-you-go');
  const q = money.compareQuotes({ quotes: [{ label: 'A', price: 3000, travel: 400, stay: 600, rate: 1 }, { label: 'B', price: 2500, travel: 500, stay: 500, rate: 1.1 }] }).values;
  assert.equal(q.lowest, 'B');
  assert.equal(q.rows[0].aboveLowest, 150);
});

// ---- VALIDATION ------------------------------------------------------------

test('validation: empty, invalid, extreme, negative and decimal-comma inputs', () => {
  const schema = [{ name: 'x', type: 'number', min: 0, max: 100, required: true }, { name: 'n', type: 'integer', min: 1, default: 2 }];
  assert.throws(() => validate(schema, { x: '' }), (e) => e.code === 'required' && e.field === 'x');
  assert.throws(() => validate(schema, { x: 'abc' }), (e) => e.code === 'not_a_number');
  assert.throws(() => validate(schema, { x: -1 }), (e) => e.code === 'below_min');
  assert.throws(() => validate(schema, { x: 1e9 }), (e) => e.code === 'above_max');
  assert.throws(() => validate(schema, { x: 'Infinity' }), (e) => e.code === 'not_a_number');
  assert.throws(() => validate(schema, { x: 1, n: 1.5 }), (e) => e.code === 'not_an_integer');
  assert.deepEqual(validate(schema, { x: '12,5' }), { x: 12.5, n: 2 });
  assert.equal(toNumber('1,234.5'), 1234.5);
  assert.equal(isIsoDate('2027-02-29'), false);
  assert.equal(isIsoDate('2028-02-29'), true);
  assert.throws(() => validate([{ name: 'z', type: 'zone', required: true }], { z: 'Mars/Olympus' }), (e) => e.code === 'invalid_zone');
  assert.throws(() => validate([{ name: 'p', type: 'place', required: true }], { p: { lat: 100, lon: 0 } }), (e) => e.code === 'invalid_place');
});

// ---- REGISTRY CONTRACT -------------------------------------------------------

test('registry: every page tool is complete, unique and runnable on its defaults', () => {
  const slugs = new Set(), ids = new Set();
  for (const t of ENGINE_TOOLS) {
    assert.ok(!ids.has(t.id), `duplicate id ${t.id}`);
    ids.add(t.id);
    assert.ok(['HOLD', 'APPROVED', 'BLOCKED', 'MODE'].includes(t.status), t.id);
    if (t.status === 'MODE') { assert.ok(ENGINE_TOOLS.some((p) => p.id === t.parent), `${t.id} parent`); assert.equal(t.slug, null); continue; }
    assert.ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.slug), t.slug);
    assert.ok(!slugs.has(t.slug), `duplicate slug ${t.slug}`);
    slugs.add(t.slug);
    for (const k of ['name', 'title', 'description', 'h1', 'intro', 'answer']) assert.ok(t[k] && t[k].length > 3, `${t.id}.${k}`);
    assert.ok(t.title.length <= 70, `${t.slug} title ${t.title.length}`);
    assert.ok(t.description.length >= 70 && t.description.length <= 170, `${t.slug} description ${t.description.length}`);
    assert.ok(t.method.length && t.limits.length, t.slug);
    assert.ok(ENGINE_FUNCTIONS[t.engineId]?.[t.fn], `${t.slug} engine ${t.engineId}.${t.fn}`);
    if (t.status === 'BLOCKED') assert.ok(t.blocked, `${t.slug} blocked reason`);
    const raw = resolveDefaults(t, { today: '2027-03-15', nowTime: '09:00', localZone: 'Europe/London' });
    const r = runTool(t, raw, { places });
    assert.ok(r.ok, `${t.slug} defaults: ${r.errorCode} ${r.field}`);
  }
  assert.ok(PAGE_TOOLS.length >= 20);
});

test('registry: no new tool collides with an existing Toolkit slug and related links resolve', async () => {
  const { TOOL_SLUGS } = await import('../lib/toolkit/registry.js');
  const all = new Set([...TOOL_SLUGS, ...PAGE_TOOLS.map((t) => t.slug)]);
  for (const t of PAGE_TOOLS) {
    assert.ok(!TOOL_SLUGS.includes(t.slug), `${t.slug} collides with the Toolkit`);
    for (const r of t.related || []) assert.ok(all.has(r), `${t.slug} related ${r}`);
  }
  for (const r of REUSED_OR_HELD) assert.ok(!ENGINE_TOOLS.some((t) => t.id === r.id), `${r.id} both built and reused`);
});

test('registry: engine groups cover the fourteen research groups (plus the cited-rules, checklist, country-facts, everyday and weather-index groups) with a status', () => {
  assert.deepEqual(Object.keys(ENGINE_GROUPS).sort(), ['BUDGET', 'CALENDAR', 'CHECKLIST', 'CHECKLIST_GEN', 'CLIMATE', 'COMPARE', 'COMPENSATION', 'COUNTRY_FACTS', 'DURATION', 'EVERYDAY', 'GEO', 'HOUSING', 'LIVE', 'MATCH', 'MOBILITY_COST', 'RULES', 'RULES_CITED', 'TIME', 'UNITS', 'WEATHER_INDEX']);
  for (const [k, g] of Object.entries(ENGINE_GROUPS)) if (g.status === 'BLOCKED') assert.ok(g.blocker, k);
});

test('runTool: bad input comes back as an error code with the field, never a throw', () => {
  const t = engineToolBySlug('tip-calculator');
  const r = runTool(t, { bill: '-3', tipPct: 10, people: 2, roundUp: false, currency: 'EUR' });
  assert.equal(r.ok, false);
  assert.equal(r.errorCode, 'below_min');
  assert.equal(r.field, 'bill');
  const nearestTool = engineToolBySlug('nearest-airport-finder');
  assert.equal(runTool(nearestTool, { place: { lat: 41.4, lon: 2.2 }, k: 3 }, {}).errorCode, 'data_unavailable');
  const study = runTool(engineToolBySlug('study-abroad-budget-calculator'), { months: 10, tuition: 1000, rent: 600, living: 400, travel: 500, insurance: 0, grants: 2000, reservePct: 10, currency: 'EUR' });
  // 1000 + 6000 + 4000 + 0 + 500 = 11500, +10% reserve = 12650, minus 2000 grants.
  assert.equal(study.values.total, 10650);
  assert.equal(study.values.perMonth, 1065);
});
