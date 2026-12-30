// Regressions from the second audit of the time tools (December 2026): a
// converter that works in both directions leads with the converted date, not
// with the date the reader typed in, and the Hijri converter accepts the whole
// range its limits state. Expected values come from independent sources: the
// Umm al-Qura tables (hijridate), the Hong Kong Observatory lunar tables
// (lunardate), the Era Name Act start dates and the Gregorian calendar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults, outputFor } from '../lib/tools-engine/run.js';
import { exampleResults } from '../lib/tools-engine/examples.js';

const ctx = { today: '2026-12-16', localZone: 'UTC' };
const run = (slug, input) => {
  const t = engineToolBySlug(slug);
  const r = runTool(t, { ...resolveDefaults(t, ctx), ...input });
  assert.ok(r.ok, `${slug}: ${r.errorCode} ${r.field}`);
  return r;
};
// The headline the page shows for a result: its label and its value.
const lead = (slug, input) => {
  const r = run(slug, input);
  const h = outputFor(engineToolBySlug(slug).output, r.input).headline;
  return [h.label, r.values[h.path]];
};
const caption = (slug, id) => exampleResults(engineToolBySlug(slug)).find((e) => e.id === id).resultText;

test('Hijri to Gregorian leads with the Gregorian date', () => {
  // 1 Ramadan 1448 AH is 8 February 2027 on the Umm al-Qura calendar.
  assert.deepEqual(lead('hijri-date-converter', { mode: 'toGregorian', hYear: 1448, hMonth: '9', hDay: 1 }), ['Gregorian date', '2027-02-08']);
  assert.match(caption('hijri-date-converter', 'ramadan'), /^Gregorian date: .*8 Feb 2027/);
  // The other direction still leads with the Hijri date.
  assert.deepEqual(lead('hijri-date-converter', { mode: 'toHijri', date: '2026-12-18' }), ['Hijri date', '1448-07-09']);
});

test('Hijri converter: Gregorian dates up to the end of 1500 AH, as the limits state', () => {
  // Tabular (civil) calendar, checked with convertdate: 1 January 2076 is
  // 24 Muharram 1499, 1 Muharram 1500 is 28 November 2076 and 29 Dhu al-Hijjah
  // 1500 is 16 November 2077, the last day of 1500 AH.
  const civil = { calendar: 'civil' };
  assert.equal(run('hijri-date-converter', { ...civil, mode: 'toHijri', date: '2076-01-01' }).values.hijri, '1499-01-24');
  assert.equal(run('hijri-date-converter', { ...civil, mode: 'toHijri', date: '2076-11-28' }).values.hijri, '1500-01-01');
  assert.equal(run('hijri-date-converter', { ...civil, mode: 'toHijri', date: '2077-11-16' }).values.hijri, '1500-12-29');
  assert.equal(run('hijri-date-converter', { ...civil, mode: 'toGregorian', hYear: 1500, hMonth: '12', hDay: 29 }).values.gregorian, '2077-11-16');
  // Umm al-Qura: every Gregorian date of 1500 AH converts, and back to the same day.
  for (const [m, d] of [[1, 1], [12, 29]]) {
    const g = run('hijri-date-converter', { mode: 'toGregorian', hYear: 1500, hMonth: String(m), hDay: d }).values.gregorian;
    const h = run('hijri-date-converter', { mode: 'toHijri', date: g }).values;
    assert.deepEqual([h.hYear, h.hijri.slice(5)], [1500, `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`], g);
  }
  // The first day of 1501 AH is outside the range on both calendars.
  const t = engineToolBySlug('hijri-date-converter');
  for (const calendar of ['umalqura', 'civil']) {
    const last = run('hijri-date-converter', { mode: 'toGregorian', hYear: 1500, hMonth: '12', hDay: 29, calendar }).values.gregorian;
    const next = new Date(Date.parse(last) + 86400000).toISOString().slice(0, 10);
    const r = runTool(t, { ...resolveDefaults(t, ctx), mode: 'toHijri', date: next, calendar });
    if (r.ok) assert.notEqual(r.values.hYear, 1501, `${calendar} ${next}`);
    else assert.equal(r.errorCode, 'above_max');
  }
});

test('Solar to lunar leads with the lunar date', () => {
  // 18 December 2026 is the 10th day of the 11th month of the Chinese lunar year 2026 (HKO).
  assert.deepEqual(lead('lunar-calendar-converter', { mode: 'toLunar', date: '2026-12-18', calendar: 'chinese' }), ['Lunar date (year-month-day)', '2026-11-10']);
  assert.match(caption('lunar-calendar-converter', 'today'), /^Lunar date \(year-month-day\): 2026-11-10/);
  assert.deepEqual(lead('lunar-calendar-converter', { mode: 'toSolar', lYear: 2027, lMonth: '8', lDay: 15, leap: 'no', calendar: 'korean' }), ['Solar date', '2027-09-15']);
});

test('Day number to date leads with the date', () => {
  // Day 100 of 2027 is 10 April 2027; day 60 of the leap year 2028 is 29 February.
  assert.deepEqual(lead('day-of-the-year-calculator', { mode: 'fromNumber', year: 2027, dayNumber: 100 }), ['Date', '2027-04-10']);
  assert.deepEqual(lead('day-of-the-year-calculator', { mode: 'fromNumber', year: 2028, dayNumber: 60 }), ['Date', '2028-02-29']);
  assert.deepEqual(lead('day-of-the-year-calculator', { mode: 'fromDate', date: '2026-12-18' }), ['Day of the year', 352]);
  // The worked example "Day 256 of 2027" answers with 13 September 2027.
  assert.match(caption('day-of-the-year-calculator', 'day-256'), /^Date: .*13 Sep 2027/);
});

test('Japanese era to Western year leads with the Western year', () => {
  // Reiwa 8 is 2018 + 8 = 2026.
  assert.deepEqual(lead('japanese-era-converter', { mode: 'fromEra', era: 'reiwa', eraYear: 8 }), ['Western year', 2026]);
  assert.match(caption('japanese-era-converter', 'reiwa8'), /^Western year: 2026$/);
  assert.equal(lead('japanese-era-converter', { mode: 'fromYear', year: 1990 })[0], 'Japanese era');
});
