// Batch 13 engines: worked examples from each tool's answer text, the rules
// the tools cite, and the edges a reader can reach. Every example of every
// batch 13 tool runs, and every output it shows is formatted, in English.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prayerTimes, holidayEntitlement, decimalHours, partTimeSalary, goldenHour, stepsToMiles, gloveSize, creditCardInterest } from '../lib/tools-engine/engines/batch13.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { placeIndex } from '../lib/tools-engine/places.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { formatValue, pick } from '../lib/tools-engine/format.js';
import { exampleResults } from '../lib/tools-engine/examples.js';

const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));
const JAKARTA = { kind: 'city', name: 'Jakarta', lat: -6.215, lon: 106.845, tz: 'Asia/Jakarta' };
const LONDON = { kind: 'city', name: 'London', lat: 51.509, lon: -0.126, tz: 'Europe/London' };
const times = (v) => ['imsak', 'fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k) => v[k]?.time);

test('prayer times: Jakarta by Kemenag, imsak 10 minutes before Fajr, Ramadan 1448', () => {
  const v = prayerTimes({ place: JAKARTA, date: '2026-12-18', method: 'kemenag' }).values;
  assert.deepEqual(times(v), ['04:02', '04:12', '05:33', '11:51', '15:19', '18:06', '19:22']);
  assert.equal(v.rows.length, 7);
  const r = prayerTimes({ place: JAKARTA, date: '2026-12-18', method: 'kemenag', table: 'ramadan' }).values;
  assert.deepEqual([r.ramadanStarts, r.ramadanDays, r.eid, r.rows.length], ['2027-02-08', 29, '2027-03-09', 29]);
  // A date inside Ramadan gives that Ramadan, not the next one.
  assert.equal(prayerTimes({ place: JAKARTA, date: '2027-02-20', table: 'ramadan' }).values.ramadanStarts, '2027-02-08');
  // After Ramadan, the next one.
  assert.equal(prayerTimes({ place: JAKARTA, date: '2027-04-01', table: 'ramadan' }).values.ramadanStarts.slice(0, 7), '2028-01');
});

test('prayer times: methods, Hanafi Asr, Umm al-Qura Isha, high latitude fallback', () => {
  const mwl = prayerTimes({ place: LONDON, date: '2027-03-01', method: 'mwl' }).values;
  const isna = prayerTimes({ place: LONDON, date: '2027-03-01', method: 'isna' }).values;
  assert.ok(isna.fajr.time > mwl.fajr.time, 'a smaller angle gives a later Fajr');
  const han = prayerTimes({ place: LONDON, date: '2027-03-01', asr: 'hanafi' }).values;
  assert.ok(han.asr.time > mwl.asr.time);
  const mk = prayerTimes({ place: LONDON, date: '2027-03-01', method: 'makkah' }).values;
  const [mh, mm] = mk.maghrib.time.split(':').map(Number); const [ih, im] = mk.isha.time.split(':').map(Number);
  assert.equal(ih * 60 + im - (mh * 60 + mm), 90);
  const june = prayerTimes({ place: LONDON, date: '2027-06-21', method: 'mwl' });
  assert.ok(june.assumptions.some((a) => /one seventh of the night/.test(a)));
  assert.throws(() => prayerTimes({ place: { lat: 70, lon: 20, tz: 'Europe/Oslo' }, date: '2027-06-21' }), /above_max/);
  assert.throws(() => prayerTimes({ place: JAKARTA, date: '2027-02-30' }), /invalid_date/);
  assert.throws(() => prayerTimes({ place: JAKARTA, date: '2027-02-01', method: 'x' }), /invalid_option/);
});

test('holiday entitlement: UK, Germany, France, Spain and Poland rules', () => {
  assert.equal(holidayEntitlement({ country: 'uk', daysPerWeek: 5 }).values.days, 28);
  assert.equal(holidayEntitlement({ country: 'uk', daysPerWeek: 6 }).values.days, 28, 'capped at 28');
  assert.equal(holidayEntitlement({ country: 'uk', daysPerWeek: 3 }).values.days, 16.8);
  assert.equal(holidayEntitlement({ country: 'uk', daysPerWeek: 5, months: 7 }).values.days, 16.5, '16.33 rounds up to the half day');
  assert.equal(holidayEntitlement({ country: 'de', daysPerWeek: 5 }).values.days, 20);
  assert.equal(holidayEntitlement({ country: 'de', daysPerWeek: 6 }).values.days, 24);
  assert.equal(holidayEntitlement({ country: 'de', daysPerWeek: 5, months: 7 }).values.days, 20, '7 months: full leave after the waiting period (BUrlG 5)');
  assert.equal(holidayEntitlement({ country: 'de', daysPerWeek: 5, months: 6 }).values.days, 10);
  assert.equal(holidayEntitlement({ country: 'de', daysPerWeek: 5, months: 4 }).values.days, 7, '6.67 rounds up');
  assert.equal(holidayEntitlement({ country: 'de', daysPerWeek: 5, months: 5 }).values.days, 8.3, '8.33 is kept, not rounded down');
  const fr = holidayEntitlement({ country: 'fr', months: 7 }).values;
  assert.deepEqual([fr.days, fr.ouvres], [18, 15]);
  assert.equal(holidayEntitlement({ country: 'fr' }).values.days, 30);
  assert.equal(holidayEntitlement({ country: 'es' }).values.days, 30);
  assert.equal(holidayEntitlement({ country: 'pl', plYears: 4, fullTimePct: 50 }).values.days, 10);
  assert.equal(holidayEntitlement({ country: 'pl', plYears: 12 }).values.days, 26);
  assert.equal(holidayEntitlement({ country: 'pl', plYears: 12, fullTimePct: 75 }).values.days, 20, '19.5 rounds up');
  const plHalf = holidayEntitlement({ country: 'pl', plYears: 4, fullTimePct: 50 }).values;
  assert.equal(plHalf.fullYear, 10, 'part time share of the full year');
  assert.equal(plHalf.perMonth, 0.83);
  assert.equal(holidayEntitlement({ country: 'uk', daysPerWeek: 5, contractDays: 33 }).values.days, 33);
  assert.throws(() => holidayEntitlement({ country: 'it' }), /invalid_option/);
});

test('decimal hours: both directions and industrial minutes', () => {
  assert.deepEqual([decimalHours({ time: '7:45' }).values.decimal, decimalHours({ time: '7h45' }).values.decimal], [7.75, 7.75]);
  const d = decimalHours({ time: '8.4' }).values;
  assert.deepEqual([d.hours, d.minutes, d.totalMinutes], [8, 24, 504]);
  assert.equal(decimalHours({ time: '7,75' }).values.industrial, 75);
  assert.equal(decimalHours({ time: '0.9999' }).values.industrial, 0, 'never 100');
  assert.equal(decimalHours({ time: '1:30' }).values.minutesTotal, 90);
  assert.equal(decimalHours({ time: '45 min' }).values.decimal, 0.75);
  assert.throws(() => decimalHours({ time: '7:75' }), /invalid_format/);
  assert.throws(() => decimalHours({ time: 'abc' }), /invalid_format/);
});

test('part time salary: pro rata by hours', () => {
  const v = partTimeSalary({ salary: 30000, period: 'year', fullHours: 37.5, partHours: 22.5 }).values;
  assert.deepEqual([v.year, v.month, v.hour, v.ftePct], [18000, 1500, 15.38, 60]);
  assert.equal(partTimeSalary({ salary: 3500, period: 'month', fullHours: 40, partHours: 20 }).values.month, 1750);
  assert.throws(() => partTimeSalary({ salary: 30000, fullHours: 37.5, partHours: 40 }), /above_max/);
});

test('golden hour: London midsummer, equator shorter, 7 day table', () => {
  const v = goldenHour({ place: LONDON, date: '2027-06-21' }).values;
  assert.deepEqual([v.eveningStart.time, v.eveningEnd.time], ['20:27', '21:49']);
  assert.equal(v.rows.length, 7);
  const q = goldenHour({ place: { lat: 0.3, lon: 32.6, tz: 'Africa/Kampala' }, date: '2027-03-20' }).values;
  assert.ok(q.eveningMinutes < 50 && q.eveningMinutes > 30);
});

test('steps to miles, glove size, credit card interest', () => {
  const s = stepsToMiles({ steps: 10000, height: 170, unit: 'cm', sex: 'female' }).values;
  assert.deepEqual([s.miles, s.km, s.stepsPerMile, s.stepsPerKm], [4.36, 7.02, 2292, 1424]);
  assert.equal(stepsToMiles({ steps: 1000, unit: 'cm', stride: 80 }).values.km, 0.8);
  assert.equal(gloveSize({ unit: 'cm', hand: 21 }).values.size, 8.5);
  assert.equal(gloveSize({ unit: 'in', hand: 9 }).values.letter, 'L');
  const c = creditCardInterest({ balance: 5000, apr: 22, payment: 200 }).values;
  assert.deepEqual([c.months, c.totalInterest, c.firstInterest], [34, 1773.28, 92.48]);
  assert.equal(creditCardInterest({ balance: 5000, apr: 22, payment: 300 }).values.months, 21);
  assert.equal(creditCardInterest({ balance: 1200, apr: 0, payment: 100 }).values.totalInterest, 0);
  assert.throws(() => creditCardInterest({ balance: 5000, apr: 22, payment: 90 }), /payment_too_low/);
});

test('batch 13 tools: defaults and every example run, and every output formats', () => {
  const tools = ENGINE_TOOLS.filter((t) => t.batch === 13);
  assert.equal(tools.length, 8);
  for (const t of tools) {
    const raw = resolveDefaults(t, { today: '2026-12-18', localZone: 'UTC' });
    const r = runTool(t, raw, { places });
    assert.ok(r.ok, `${t.slug} defaults: ${r.errorCode}`);
    const o = t.output;
    const outs = [o.headline, ...(o.stats || [])].filter(Boolean);
    for (const s of outs) formatValue(s.format, pick(r.values, s.path), { currency: 'EUR' });
    if (o.table) for (const row of pick(r.values, o.table.path) || []) for (const c of o.table.columns) if (c.format) formatValue(c.format, row[c.path], { currency: 'EUR' });
    for (const ex of exampleResults(t, places)) assert.ok(ex.ok, `${t.slug}/${ex.id}: ${ex.errorCode}`);
  }
});
