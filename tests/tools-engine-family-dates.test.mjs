// Family dates: exact values of the engine functions, checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dtDayOfYear, dtIsLeap } from '../lib/tools-engine/families/dates/engines.js';

const code = (input) => {
  try { dtDayOfYear(input); } catch (e) { return `${e.code} ${e.field}`; }
  return 'no error';
};
const of = (date) => dtDayOfYear({ mode: 'fromDate', date }).values;

test('day of the year: day number of a date', () => {
  const v = of('2026-12-18');
  // 334 days in January to November + 18
  assert.deepEqual([v.dayOfYear, v.daysLeft, v.pctElapsed, v.isoWeek, v.leap, v.daysInYear, v.date], [352, 13, 96.44, '2026-W51', 'common', 365, '2026-12-18']);
  assert.deepEqual([of('2027-01-01').dayOfYear, of('2027-01-01').daysLeft, of('2027-01-01').isoWeek], [1, 364, '2026-W53']);
  assert.equal(of('2027-01-01').pctElapsed, 0.27, '1 / 365');
  assert.equal(of('2027-03-01').dayOfYear, 60);
  assert.equal(of('2028-02-29').dayOfYear, 60, 'leap day');
  assert.equal(of('2028-03-01').dayOfYear, 61, 'one day later in a leap year');
  const end = of('2028-12-31');
  assert.deepEqual([end.dayOfYear, end.daysLeft, end.pctElapsed, end.leap, end.daysInYear, end.isoWeek], [366, 0, 100, 'leap', 366, '2028-W52']);
});

test('day of the year: date of a day number', () => {
  const v = dtDayOfYear({ mode: 'fromNumber', year: 2027, dayNumber: 256 }).values;
  assert.deepEqual([v.date, v.dayOfYear, v.daysLeft, v.pctElapsed, v.isoWeek], ['2027-09-13', 256, 109, 70.14, '2027-W37']);
  assert.equal(dtDayOfYear({ mode: 'fromNumber', year: 2028, dayNumber: 256 }).values.date, '2028-09-12');
  assert.equal(dtDayOfYear({ mode: 'fromNumber', year: 2028, dayNumber: 366 }).values.date, '2028-12-31');
  assert.equal(dtDayOfYear({ mode: 'fromNumber', year: 2027, dayNumber: 1 }).values.date, '2027-01-01');
});

test('day of the year: month table', () => {
  const m = of('2027-05-05').months;
  assert.equal(m.length, 12);
  assert.deepEqual(m[0], { month: '2027-01-01', firstDay: 1, lastDay: 31, days: 31 });
  assert.deepEqual(m[1], { month: '2027-02-01', firstDay: 32, lastDay: 59, days: 28 });
  assert.deepEqual(m[11], { month: '2027-12-01', firstDay: 335, lastDay: 365, days: 31 });
  const l = of('2028-05-05').months;
  assert.deepEqual(l[1], { month: '2028-02-01', firstDay: 32, lastDay: 60, days: 29 });
  assert.equal(l[11].lastDay, 366);
});

test('day of the year: Gregorian leap year rule', () => {
  assert.deepEqual([2024, 2026, 2028, 1900, 2000, 2100, 2400].map(dtIsLeap), [true, false, true, false, true, false, true]);
  assert.equal(of('2100-12-31').dayOfYear, 365);
  assert.equal(of('2000-12-31').dayOfYear, 366);
});

test('day of the year: bad input codes', () => {
  assert.equal(code({ mode: 'julian', date: '2027-01-01' }), 'invalid_option mode');
  assert.equal(code({ mode: 'fromDate', date: '2027-02-29' }), 'invalid_date date');
  assert.equal(code({ mode: 'fromDate', date: '1582-12-31' }), 'below_min date');
  assert.equal(code({ mode: 'fromNumber', year: 2027, dayNumber: 366 }), 'above_max dayNumber');
  assert.equal(code({ mode: 'fromNumber', year: 2027, dayNumber: 0 }), 'below_min dayNumber');
  assert.equal(code({ mode: 'fromNumber', year: 2027 }), 'required dayNumber');
  assert.equal(code({ mode: 'fromNumber', year: 1500, dayNumber: 5 }), 'below_min year');
  assert.equal(code({ mode: 'fromNumber', year: 10000, dayNumber: 5 }), 'above_max year');
});
