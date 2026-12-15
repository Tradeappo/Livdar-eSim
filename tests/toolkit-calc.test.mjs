// LIVDAR Tools: calculators. Each formula is checked against a hand-worked
// result and against the edge cases a reader can type: zero, negative, empty,
// extreme, DST changes, leap years and rounding.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { assess, readStays, usedOn, LIMIT } from '../lib/toolkit/calc/schengen.js';
import { planYear } from '../lib/toolkit/calc/long-weekends.js';
import { usFederalHolidays, observedDate } from '../lib/toolkit/calc/us-holidays.js';
import { overlap, zonedToUtc, offsetMinutes, parseHm, isTimeZone, nextTransition } from '../lib/toolkit/calc/time-zones.js';
import { toLitresPer100Km, tripCost, pricePerLitre, toKm } from '../lib/toolkit/calc/fuel.js';
import { commuteOption, compare } from '../lib/toolkit/calc/commute.js';
import { splitTrip, balances, settle } from '../lib/toolkit/calc/expense-split.js';
import { splitRent } from '../lib/toolkit/calc/rent-split.js';
import { packingList, countItems } from '../lib/toolkit/calc/packing.js';
import { movingChecklist } from '../lib/toolkit/calc/moving-checklist.js';
import { findDestinations, scoreCity, toFahrenheit } from '../lib/toolkit/calc/weather-finder.js';
import { allocate, toMinor, fromMinor, formatMoney, minorUnits } from '../lib/toolkit/money.js';
import { readNumber, clampText } from '../lib/toolkit/validate.js';
import { addDays, diffDays, isIsoDate, weekday, todayIso } from '../lib/toolkit/dates.js';
import holidays from '../lib/toolkit/data/holidays.json' with { type: 'json' };
import climate from '../lib/toolkit/data/climate.json' with { type: 'json' };
import fuel from '../lib/toolkit/data/fuel-prices.json' with { type: 'json' };

const sum = (a) => a.reduce((x, y) => x + y, 0);

// ---------- dates, money, validation ----------

test('dates: ISO validation, leap years, arithmetic', () => {
  assert.equal(isIsoDate('2028-02-29'), true);
  assert.equal(isIsoDate('2027-02-29'), false);
  assert.equal(isIsoDate('2026-13-01'), false);
  assert.equal(isIsoDate(''), false);
  assert.equal(isIsoDate('15/12/2026'), false);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(diffDays('2026-01-01', '2026-12-31'), 364);
  assert.equal(weekday('2026-12-15'), 2); // Tuesday
  assert.equal(todayIso(new Date(2026, 11, 15, 23, 59)), '2026-12-15');
});

test('money: allocate always sums exactly and is deterministic', () => {
  assert.deepEqual(allocate(100, [1, 1, 1]), [34, 33, 33]);
  assert.equal(sum(allocate(210000, [3, 2, 5, 7])), 210000);
  assert.deepEqual(allocate(0, [1, 2]), [0, 0]);
  for (let total = 1; total < 500; total += 37) assert.equal(sum(allocate(total, [0.3, 0.3, 0.4])), total);
  assert.equal(minorUnits('JPY'), 1);
  assert.equal(minorUnits('EUR'), 100);
  assert.equal(toMinor(12.345, 'EUR'), 1235);
  assert.equal(toMinor(1200, 'JPY'), 1200);
  assert.equal(fromMinor(1235, 'EUR'), 12.35);
  assert.ok(!formatMoney(-0, 'EUR').includes('-'), 'negative zero is shown as zero');
});

test('validate: empty, letters, negatives, bounds, decimal comma', () => {
  assert.equal(readNumber('', { label: 'X' }).error, 'X is required.');
  assert.equal(readNumber('', { required: false }).error, null);
  assert.ok(readNumber('abc').error);
  assert.ok(readNumber('1e9').error, 'exponent notation is refused');
  assert.ok(readNumber('-5', { min: 0 }).error);
  assert.ok(readNumber('2.5', { integer: true }).error);
  assert.equal(readNumber('6,5').value, 6.5);
  assert.equal(readNumber(' 12 ').value, 12);
  assert.ok(readNumber('1000001', { max: 1000000 }).error);
  assert.equal(clampText('a\u0000b', 10), 'ab');
  assert.equal(clampText('x'.repeat(100), 30).length, 30);
});

// ---------- Schengen ----------

test('schengen: 90 consecutive days is allowed, 91 is not', () => {
  const ok = assess([{ entry: '2026-01-01', exit: '2026-03-31' }], '2026-03-31');
  assert.equal(ok.ok, true);
  assert.equal(ok.usedOnRef, 90);
  assert.deepEqual(ok.overstays, []);
  assert.equal(ok.remainingOnRef, 0);
  assert.equal(ok.nextFullReset, '2026-09-27');
  const over = assess([{ entry: '2026-01-01', exit: '2026-04-01' }], '2026-04-01');
  assert.equal(over.usedOnRef, 91);
  assert.ok(over.overstays.length >= 1);
  assert.equal(over.firstOverstay, '2026-04-01');
});

test('schengen: entry and exit days both count; overlapping trips merge', () => {
  const r = assess([{ entry: '2026-05-01', exit: '2026-05-01' }], '2026-05-01');
  assert.equal(r.usedOnRef, 1);
  const m = assess([{ entry: '2026-05-01', exit: '2026-05-10' }, { entry: '2026-05-05', exit: '2026-05-12' }], '2026-05-12');
  assert.equal(m.usedOnRef, 12);
});

test('schengen: rolling window drops days older than 179 days', () => {
  const trips = [{ entry: '2026-01-01', exit: '2026-01-10' }];
  assert.equal(assess(trips, addDays('2026-01-10', 179)).usedOnRef, 1);
  assert.equal(assess(trips, addDays('2026-01-10', 180)).usedOnRef, 0);
  const set = new Set([100, 101]);
  assert.equal(usedOn(set, 101), 2);
  assert.equal(usedOn(set, 101 + 179), 1);
});

test('schengen: worked example from the page (70 used, 20 left, stay until 20 Jun)', () => {
  const r = assess([{ entry: '2026-01-10', exit: '2026-02-28' }, { entry: '2026-04-01', exit: '2026-04-20' }], '2026-06-01');
  assert.equal(r.usedOnRef, 70);
  assert.equal(r.remainingOnRef, 20);
  assert.equal(r.lastPermittedDay, '2026-06-20');
  assert.ok(r.usedOnRef <= LIMIT);
});

test('schengen: invalid input is rejected, not guessed', () => {
  assert.ok(readStays([{ entry: '2026-05-10', exit: '2026-05-01' }]).errors.length, 'exit before entry');
  assert.ok(readStays([{ entry: 'nope', exit: '2026-05-01' }]).errors.length, 'bad date');
  const empty = assess([], '2026-06-01');
  assert.equal(empty.usedOnRef, 0);
  assert.equal(empty.remainingOnRef, 90);
});

// ---------- holidays and long weekends ----------

test('US federal holidays match the OPM list for 2026 and 2027', () => {
  const d26 = usFederalHolidays(2026).map((h) => h.observed);
  ['2026-01-01', '2026-01-19', '2026-02-16', '2026-05-25', '2026-06-19', '2026-07-03', '2026-09-07', '2026-10-12', '2026-11-11', '2026-11-26', '2026-12-25'].forEach((d) => assert.ok(d26.includes(d), d));
  const d27 = usFederalHolidays(2027).map((h) => h.observed);
  ['2027-01-01', '2027-01-18', '2027-02-15', '2027-05-31', '2027-06-18', '2027-07-05', '2027-12-24', '2027-12-31'].forEach((d) => assert.ok(d27.includes(d), d));
  assert.equal(observedDate('2026-07-04'), '2026-07-03'); // Saturday to Friday
  assert.equal(observedDate('2027-07-04'), '2027-07-05'); // Sunday to Monday
});

test('holiday data: 40 calendars, both years, sorted ISO dates', () => {
  const cals = Object.keys(holidays.countries);
  assert.equal(cals.length, 40);
  assert.deepEqual(holidays.years, [2026, 2027]);
  for (const code of cals) {
    const c = holidays.countries[code];
    assert.ok(holidays.sources[c.source], code + ' has a source');
    // The source store can lack a year for a country (Spain has no 2027 yet);
    // the planner then does not offer that year. Every calendar has one year.
    assert.ok(Object.values(c.years).some((l) => l.length >= 3), code + ' has a year of holidays');
    for (const y of ['2026', '2027']) {
      const list = c.years[y] || [];
      const dates = list.map(([d]) => d);
      for (const d of dates) assert.ok(isIsoDate(d) && d.startsWith(y), `${code} ${d}`);
      assert.deepEqual(dates, [...dates].sort(), `${code} ${y} sorted`);
      assert.equal(new Set(dates).size, dates.length, `${code} ${y} no duplicates`);
    }
  }
  // UK bank holidays come from GOV.UK, the US list from 5 U.S.C. 6103.
  assert.equal(holidays.countries['GB-EAW'].source, 'govuk');
  assert.ok(holidays.countries.US.years['2026'].some(([d]) => d === '2026-07-03'));
});

function holidaysFor(code, years) {
  return years.flatMap((y) => holidays.countries[code].years[String(y)] || []);
}

test('long weekends: never spends more leave than allowed and never outside the year', () => {
  for (const code of ['DE', 'US', 'FR', 'GB-EAW', 'PL']) {
    assert.ok(holidays.countries[code], code);
    for (const budget of [0, 1, 5, 25]) {
      const r = planYear({ holidays: holidaysFor(code, [2026, 2027, 2028]), year: 2027, leaveBudget: budget, maxLeavePerBreak: 4 });
      assert.ok(r.plan.leaveUsed <= budget, `${code} budget ${budget}`);
      for (const b of [...r.plan.breaks, ...r.bridges]) {
        assert.ok(b.leave <= 4);
        for (const d of b.leaveDays) assert.ok(d.startsWith('2027'), `${code} leave day ${d}`);
        assert.ok(b.length >= 3);
      }
      for (const b of r.free) assert.equal(b.leave, 0);
    }
  }
});

test('long weekends: Germany 2027 (page example) and US free weekends', () => {
  const r = planYear({ holidays: holidaysFor('DE', [2026, 2027]), year: 2027, leaveBudget: 10, maxLeavePerBreak: 4 });
  assert.equal(r.plan.leaveUsed, 9);
  assert.equal(r.plan.daysOff, 23);
  // Easter 2027: Good Friday 26 Mar, Easter Monday 29 Mar; four days of leave before it.
  assert.ok(r.plan.breaks.some((b) => b.start === '2027-03-20' && b.end === '2027-03-29' && b.leave === 4));
  const us = planYear({ holidays: holidaysFor('US', [2027]), year: 2027, leaveBudget: 0, maxLeavePerBreak: 0 });
  assert.equal(us.free.length, 10);
  assert.equal(us.plan.leaveUsed, 0);
});

// ---------- time zones ----------

test('time zones: London and New York overlap 3 h in June, 4 h in the US-only DST gap', () => {
  const people = [{ tz: 'Europe/London', start: 540, end: 1050 }, { tz: 'America/New_York', start: 540, end: 1050 }];
  const june = overlap(people, '2026-06-17');
  assert.equal(june.minutes, 210); // 09:00 to 17:30 each: NY 09:00 is London 14:00, overlap 14:00 to 17:30
  const gap = overlap(people, '2027-03-22'); // US on DST since 14 Mar, UK changes 28 Mar
  assert.equal(gap.minutes, june.minutes + 60);
});

test('time zones: DST gap and offsets are handled by Intl', () => {
  assert.equal(offsetMinutes('Asia/Kolkata', Date.UTC(2026, 0, 1)), 330);
  assert.equal(offsetMinutes('Europe/Berlin', Date.UTC(2026, 6, 1)), 120);
  // 02:30 on 29 Mar 2026 does not exist in Berlin; the result must still be a real instant.
  const ms = zonedToUtc('2026-03-29', 150, 'Europe/Berlin');
  assert.ok(Number.isFinite(ms));
  assert.equal(parseHm('09:30'), 570);
  assert.equal(parseHm('24:00'), 1440); // end of day, used for shifts ending at midnight
  assert.equal(parseHm('24:30'), null);
  assert.equal(parseHm('9.30'), null);
  assert.equal(isTimeZone('Mars/Olympus'), false);
  assert.equal(isTimeZone('America/Sao_Paulo'), true);
  const t = nextTransition('Europe/London', Date.UTC(2027, 2, 1), 60);
  assert.ok(t && t.date === '2027-03-28', JSON.stringify(t));
});

test('time zones: no overlap is reported as zero, not negative', () => {
  const r = overlap([{ tz: 'Pacific/Auckland', start: 540, end: 1020 }, { tz: 'Europe/London', start: 540, end: 1020 }], '2026-07-15');
  assert.equal(r.minutes, 0);
});

// ---------- fuel ----------

test('fuel: unit conversions', () => {
  assert.equal(toLitresPer100Km(5, 'l100km'), 5);
  assert.ok(Math.abs(toLitresPer100Km(20, 'kmpl') - 5) < 1e-9);
  assert.ok(Math.abs(toLitresPer100Km(30, 'mpg-us') - 7.84) < 0.01);
  assert.ok(Math.abs(toLitresPer100Km(30, 'mpg-uk') - 9.42) < 0.01);
  assert.equal(toLitresPer100Km(0, 'mpg-us'), null);
  assert.equal(toLitresPer100Km(-1, 'l100km'), null);
  assert.ok(Math.abs(toKm(100, 'mi') - 160.9344) < 1e-9);
  assert.ok(Math.abs(pricePerLitre(3.785411784, 'per-us-gal') - 1) < 1e-9);
});

test('fuel: Paris to Lyon round trip (page example)', () => {
  const r = tripCost({ distance: 465, consumption: 6.5, price: 1.958, roundTrip: true, people: 3 });
  assert.ok(Math.abs(r.quantity - 60.45) < 0.01);
  assert.ok(Math.abs(r.total - 118.36) < 0.2);
  assert.ok(Math.abs(r.perPerson * 3 - r.total) < 1e-9);
  assert.equal(tripCost({ distance: 0, consumption: 6, price: 2 }).total, 0);
  assert.equal(tripCost({ distance: 10, consumption: 6, price: 2, people: 0 }), null);
});

test('fuel data: 27 member states, plausible EUR prices, dated', () => {
  assert.equal(Object.keys(fuel.countries).length, 27);
  assert.ok(isIsoDate(fuel.asOf));
  for (const [code, c] of Object.entries(fuel.countries)) {
    for (const k of ['petrol95', 'diesel']) assert.ok(c[k] > 0.8 && c[k] < 3.5, `${code} ${k} ${c[k]}`);
    if (c.lpg !== null) assert.ok(c.lpg > 0.3 && c.lpg < 2.5, `${code} lpg`);
  }
});

// ---------- commute ----------

test('commute: car and transit year costs (page example)', () => {
  const a = commuteOption({ mode: 'transit', oneWayKm: 6, oneWayMinutes: 25, daysPerWeek: 5, weeksPerYear: 46, passPerMonth: 86 });
  assert.equal(a.yearCost, 1032);
  assert.ok(Math.abs(a.hours - 191.67) < 0.01);
  const b = commuteOption({ mode: 'car', oneWayKm: 28, oneWayMinutes: 40, daysPerWeek: 5, weeksPerYear: 46, consumption: 6.5, fuelPrice: 1.8, parkingPerDay: 4 });
  assert.ok(Math.abs(b.yearCost - 2426.96) < 0.01);
  const c = compare({ mode: 'transit', oneWayKm: 6, oneWayMinutes: 25, daysPerWeek: 5, weeksPerYear: 46, passPerMonth: 86 }, { mode: 'car', oneWayKm: 28, oneWayMinutes: 40, daysPerWeek: 5, weeksPerYear: 46, consumption: 6.5, fuelPrice: 1.8, parkingPerDay: 4 });
  assert.ok(Math.abs(c.costDifference - 1394.96) < 0.01);
  const walk = commuteOption({ mode: 'walk', oneWayKm: 1, oneWayMinutes: 12, daysPerWeek: 5, weeksPerYear: 46 });
  assert.equal(walk.yearCost, 0);
  const fare = commuteOption({ mode: 'transit', oneWayKm: 5, oneWayMinutes: 20, daysPerWeek: 2, weeksPerYear: 40, farePerTrip: 3 });
  assert.equal(fare.yearCost, 3 * 2 * 80);
});

// ---------- expense split ----------

test('expense split: balances sum to zero and transfers settle every balance', () => {
  const people = ['Ana', 'Ben', 'Chloe', 'Dan'];
  const r = splitTrip(people, [
    { payer: 3, amount: 48000, shares: [0, 1, 2, 3] },
    { payer: 0, amount: 9000, shares: [0, 1, 2, 3] },
    { payer: 1, amount: 12001, shares: [0, 1, 2] },
  ]);
  assert.equal(sum(r.balances.map((b) => b.balance)), 0);
  const after = r.balances.map((b) => b.balance);
  for (const t of r.transfers) { after[t.from] += t.amount; after[t.to] -= t.amount; }
  assert.ok(after.every((x) => x === 0));
  assert.ok(r.transfers.length <= people.length - 1);
});

test('expense split: invalid rows are ignored, not counted', () => {
  const b = balances(['A', 'B'], [{ payer: 0, amount: -5, shares: [0, 1] }, { payer: 9, amount: 100, shares: [0] }, { payer: 0, amount: 100, shares: [] }, { payer: 0, amount: 10.5, shares: [0, 1] }]);
  assert.ok(b.every((x) => x.paid === 0 && x.owed === 0));
  assert.deepEqual(settle(b), []);
});

// ---------- rent split ----------

test('rent split: page example sums exactly to the rent', () => {
  const r = splitRent({ rent: 210000, method: 'area', sharedPercent: 40, rooms: [{ name: 'A', area: 14, people: 1, extra: 5000 }, { name: 'B', area: 11, people: 1 }, { name: 'C', area: 9, people: 2 }] });
  assert.equal(r.ok, true);
  assert.equal(r.sum, 210000);
  for (const room of r.rooms) assert.equal(sum(room.perPerson), room.total);
});

test('rent split: equal method, total area, errors', () => {
  const eq = splitRent({ rent: 100000, method: 'equal', rooms: [{ name: 'A', people: 1 }, { name: 'B', people: 2 }] });
  assert.deepEqual(eq.rooms.map((x) => x.total), [33334, 66666]);
  const ta = splitRent({ rent: 150000, method: 'area', totalArea: 80, rooms: [{ name: 'A', area: 20, people: 1 }, { name: 'B', area: 20, people: 1 }] });
  assert.equal(ta.sum, 150000);
  assert.equal(ta.rooms[0].total, ta.rooms[1].total);
  assert.equal(splitRent({ rent: 0, rooms: [] }).ok, false);
  assert.equal(splitRent({ rent: 1000, method: 'area', totalArea: 10, rooms: [{ name: 'A', area: 20, people: 1 }] }).ok, false);
  assert.equal(splitRent({ rent: 1000, method: 'area', rooms: [{ name: 'A', area: 10, people: 1, extra: 1000 }] }).ok, false);
  assert.equal(splitRent({ rent: 1000, method: 'area', rooms: [{ name: 'A', area: 0, people: 1 }] }).ok, false);
});

// ---------- packing ----------

test('packing: quantities scale with days and laundry, carry-on swaps liquids', () => {
  const short = packingList({ days: 3, climate: 'mild', type: 'city' });
  const long = packingList({ days: 14, climate: 'mild', type: 'city' });
  const washed = packingList({ days: 14, climate: 'mild', type: 'city', laundry: true });
  assert.ok(countItems(long) > countItems(short));
  assert.ok(countItems(washed) < countItems(long));
  const cabin = packingList({ days: 5, climate: 'hot', type: 'beach', carryOnOnly: true }).flatMap((g) => g.items.map((i) => i.name));
  assert.ok(cabin.some((n) => n.startsWith('Transparent liquids bag')));
  const all = packingList({ days: 60, climate: 'cold', type: 'ski', children: true, rain: true, international: true });
  for (const g of all) for (const it of g.items) assert.ok(it.qty >= 1 && it.qty <= 30, it.name);
});

// ---------- moving checklist ----------

test('moving checklist: overdue counting and invalid date', () => {
  const r = movingChecklist({ moveDate: '2027-04-01', today: '2027-01-15', international: true, children: true });
  assert.equal(r.ok, true);
  assert.equal(r.daysLeft, 76);
  assert.equal(r.overdue, r.tasks.filter((t) => t.status === 'overdue').length);
  const sorted = [...r.tasks].sort((a, b) => a.due.localeCompare(b.due));
  assert.deepEqual(r.tasks.map((t) => t.due), sorted.map((t) => t.due));
  const local = movingChecklist({ moveDate: '2027-04-01', today: '2027-01-15' });
  assert.ok(local.tasks.length < r.tasks.length);
  assert.equal(movingChecklist({ moveDate: '', today: '2027-01-15' }).ok, false);
  const past = movingChecklist({ moveDate: '2026-01-01', today: '2027-01-15' });
  assert.equal(past.overdue, 0);
});

// ---------- weather ----------

test('weather finder: scoring and filters', () => {
  const city = { t: new Array(12).fill(25), p: new Array(12).fill(50) };
  assert.equal(scoreCity(city, { month: 0, min: 22, max: 30, maxRain: 80 }).score, 100);
  assert.equal(scoreCity(city, { month: 0, min: 27, max: 30, maxRain: 80 }).score, 88);
  assert.equal(scoreCity(city, { month: 0, min: 22, max: 30, maxRain: 0 }).score, 90);
  const r = findDestinations(climate.cities, { month: 0, min: 22, max: 30, maxRain: 80, continent: 'EU' });
  assert.equal(r.ok, true);
  assert.ok(r.results.every((x) => x.city.continent === 'EU'));
  assert.equal(findDestinations(climate.cities, { month: 12, min: 0, max: 1 }).ok, false);
  assert.equal(findDestinations(climate.cities, { month: 1, min: 30, max: 10 }).ok, false);
  assert.equal(toFahrenheit(100), 212);
});

test('climate data: every city links to a published Atlas weather page', () => {
  assert.ok(climate.cities.length >= 300);
  for (const c of climate.cities) {
    assert.match(c.path, /^\/en\/weather\/[a-z0-9-]+\/$/);
    assert.equal(c.t.length, 12);
    assert.equal(c.p.length, 12);
    assert.ok(c.t.every((x) => x > -60 && x < 50));
    assert.ok(c.p.every((x) => x >= 0 && x < 2000));
  }
});

// ---------- weather finder: official travel advice ----------

import advice from '../lib/toolkit/data/travel-advice.json' with { type: 'json' };
import { applyTravelAdvice } from '../lib/toolkit/calc/weather-finder.js';

test('travel advice: snapshot is dated, licensed and covers both governments', () => {
  assert.ok(isIsoDate(advice.asOf));
  assert.match(advice.sources.us.licence, /Public domain/);
  assert.match(advice.sources.uk.licence, /Open Government Licence/);
  const ex = Object.values(advice.countries).filter((a) => a.action === 'exclude');
  assert.ok(ex.length >= 10, 'severe advice exists for many countries');
  for (const a of Object.values(advice.countries)) {
    assert.ok(['exclude', 'partial'].includes(a.action));
    assert.ok(a.reasons.length >= 1);
    if (a.action === 'partial') assert.match(a.uk, /^https:\/\/www\.gov\.uk\/foreign-travel-advice\//);
  }
  // Countries under a US Level 4 advisory in the capture must be excluded.
  for (const code of ['AF', 'SY', 'YE', 'SO', 'SD', 'UA', 'RU', 'KP', 'IR', 'IQ', 'LY', 'ML', 'HT', 'MM']) {
    assert.equal(advice.countries[code]?.action, 'exclude', code);
  }
});

test('weather finder never suggests a city in an excluded country, in any month or range', () => {
  const safe = applyTravelAdvice(climate.cities, advice);
  const banned = new Set(Object.entries(advice.countries).filter(([, a]) => a.action === 'exclude').map(([c]) => c));
  assert.ok(safe.cities.every((c) => !banned.has(c.country)));
  assert.equal(safe.cities.length + safe.excludedCities, climate.cities.length);
  for (let month = 0; month < 12; month++) {
    for (const [min, max] of [[-30, 45], [22, 30], [10, 18], [28, 40]]) {
      const r = findDestinations(safe.cities, { month, min, max, limit: 50 });
      for (const x of r.results) {
        assert.ok(!banned.has(x.city.country), `${x.city.name} ${month}`);
        if (advice.countries[x.city.country]?.action === 'partial') assert.ok(x.city.advice && x.city.advice.uk, x.city.name + ' carries its advice link');
      }
    }
  }
});
