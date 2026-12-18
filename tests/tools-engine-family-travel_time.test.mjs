// Family travel_time: exact values of every engine, checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ttJetLag } from '../lib/tools-engine/families/travel_time/engines.js';

const code = (fn, c, field) => assert.throws(fn, (e) => e.code === c && (field === undefined || e.field === field));

test('jet lag: eastward shift, adaptation and the 3 day plan', () => {
  // New York (UTC-4 in June) to Paris (UTC+2): 6 hours east.
  const v = ttJetLag({ from: 'America/New_York', to: 'Europe/Paris', date: '2027-06-15', bedtime: '23:00', wake: '07:00' }).values;
  assert.deepEqual([v.clockDiff, v.direction, v.shiftHours, v.wraps, v.adaptDays, v.preShift, v.remainingDays, v.fromOffset, v.toOffset], [360, 'east', 6, null, 6, -180, 3, 'UTC-04:00', 'UTC+02:00']);
  assert.deepEqual(v.plan.map((r) => [r.date, r.daysBefore, r.move, r.bedtime, r.wake]), [
    ['2027-06-12', 3, -60, '22:00', '06:00'], ['2027-06-13', 2, -120, '21:00', '05:00'], ['2027-06-14', 1, -180, '20:00', '04:00'],
  ]);
  // In March, before the US change (14 March) the gap is 6 h; between 14 and 28 March it is 5 h.
  assert.equal(ttJetLag({ from: 'America/New_York', to: 'Europe/Paris', date: '2027-03-01' }).values.clockDiff, 360);
  assert.equal(ttJetLag({ from: 'America/New_York', to: 'Europe/Paris', date: '2027-03-20' }).values.clockDiff, 300);
});

test('jet lag: westward, half hour zones, small shifts and no shift', () => {
  // London (UTC+0 in January) to Los Angeles (UTC-8): 8 hours west, bedtime later, past midnight.
  const w = ttJetLag({ from: 'Europe/London', to: 'America/Los_Angeles', date: '2027-01-20', bedtime: '22:30', wake: '06:30' }).values;
  assert.deepEqual([w.clockDiff, w.direction, w.shiftHours, w.adaptDays, w.preShift, w.remainingDays], [-480, 'west', 8, 8, 180, 5]);
  assert.deepEqual(w.plan.map((r) => [r.date, r.bedtime, r.wake]), [['2027-01-17', '23:30', '07:30'], ['2027-01-18', '00:30', '08:30'], ['2027-01-19', '01:30', '09:30']]);
  // London to Kolkata (UTC+5:30): 5.5 hours, about 6 days; 3 days remain after the plan.
  const k = ttJetLag({ from: 'Europe/London', to: 'Asia/Kolkata', date: '2027-03-01' }).values;
  assert.deepEqual([k.clockDiff, k.shiftHours, k.adaptDays, k.remainingDays, k.toOffset], [330, 5.5, 6, 3, 'UTC+05:30']);
  // 2 hours east: one plan day per hour of shift.
  const s = ttJetLag({ from: 'Europe/London', to: 'Europe/Helsinki', date: '2027-03-01' }).values;
  assert.deepEqual([s.clockDiff, s.adaptDays, s.preShift, s.remainingDays], [120, 2, -120, 0]);
  assert.deepEqual(s.plan.map((r) => [r.date, r.daysBefore, r.move]), [['2027-02-27', 2, -60], ['2027-02-28', 1, -120]]);
  // 2.5 hours: the last day takes the half hour.
  assert.deepEqual(ttJetLag({ from: 'Asia/Kolkata', to: 'Asia/Hong_Kong', date: '2027-03-01' }).values.plan.map((r) => r.move), [-60, -120, -150]);
  // Kolkata (UTC+5:30) to Kathmandu (UTC+5:45): 15 minutes, a single plan day.
  const q = ttJetLag({ from: 'Asia/Kolkata', to: 'Asia/Kathmandu', date: '2027-03-01' }).values;
  assert.deepEqual([q.clockDiff, q.shiftHours, q.adaptDays, q.preShift, q.remainingDays], [15, 0.25, 1, -15, 0]);
  assert.deepEqual(q.plan.map((r) => [r.daysBefore, r.move, r.bedtime]), [[1, -15, '22:45']]);
  // Same clock time: nothing to plan.
  const n = ttJetLag({ from: 'Europe/Berlin', to: 'Europe/Paris', date: '2027-03-01' }).values;
  assert.deepEqual([n.clockDiff, n.direction, n.shiftHours, n.adaptDays, n.preShift, n.remainingDays, n.plan], [0, 'none', 0, 0, null, null, []]);
});

test('jet lag: more than 12 hours is planned the shorter way round', () => {
  // New York (UTC-5 on 1 March) to Tokyo (UTC+9): 14 hours ahead = 10 hours later for the body clock.
  const r = ttJetLag({ from: 'America/New_York', to: 'Asia/Tokyo', date: '2027-03-01' });
  const v = r.values;
  assert.deepEqual([v.clockDiff, v.direction, v.shiftHours, v.wraps, v.adaptDays, v.preShift, v.remainingDays], [840, 'west', 10, 'wraps', 10, 180, 7]);
  assert.equal(r.assumptions.length, 2);
  // Tokyo back to New York: 14 hours behind = 10 hours earlier, eastward.
  const b = ttJetLag({ from: 'Asia/Tokyo', to: 'America/New_York', date: '2027-03-01' }).values;
  assert.deepEqual([b.clockDiff, b.direction, b.shiftHours, b.wraps], [-840, 'east', 10, 'wraps']);
  // Exactly 12 hours stays the way the clocks read.
  const t = ttJetLag({ from: 'Europe/London', to: 'Pacific/Auckland', date: '2027-06-15' }).values;
  assert.deepEqual([t.clockDiff, t.direction, t.wraps], [660, 'east', null]);
  // Zones a whole day apart: same clock time, no shift, no plan.
  for (const [from, to, diff] of [['Pacific/Pago_Pago', 'Pacific/Apia', 1440], ['Pacific/Honolulu', 'Pacific/Kiritimati', 1440]]) {
    const r2 = ttJetLag({ from, to, date: '2027-03-01' });
    const x = r2.values;
    assert.deepEqual([x.clockDiff, x.direction, x.shiftHours, x.wraps, x.adaptDays, x.preShift, x.remainingDays, x.plan], [diff, 'none', 0, 'wholeDay', 0, null, null, []], `${from} to ${to}`);
    assert.equal(r2.assumptions.length, 2);
  }
  // Pago Pago (UTC-11) to Kiritimati (UTC+14): 25 hours ahead = 1 hour east.
  const p = ttJetLag({ from: 'Pacific/Pago_Pago', to: 'Pacific/Kiritimati', date: '2027-03-01' }).values;
  assert.deepEqual([p.clockDiff, p.direction, p.shiftHours, p.wraps, p.adaptDays, p.preShift, p.remainingDays], [1500, 'east', 1, 'wraps', 1, -60, 0]);
  assert.deepEqual(p.plan.map((r) => [r.daysBefore, r.move, r.bedtime]), [[1, -60, '22:00']]);
  // The reverse: 25 hours behind = 1 hour west.
  const pr = ttJetLag({ from: 'Pacific/Kiritimati', to: 'Pacific/Pago_Pago', date: '2027-03-01' }).values;
  assert.deepEqual([pr.clockDiff, pr.direction, pr.shiftHours, pr.adaptDays], [-1500, 'west', 1, 1]);
  const twelve = ttJetLag({ from: 'UTC', to: 'Etc/GMT-12', date: '2027-06-15' }).values;
  assert.deepEqual([twelve.clockDiff, twelve.direction, twelve.shiftHours, twelve.wraps], [720, 'east', 12, null]);
});

test('jet lag: bad input codes', () => {
  code(() => ttJetLag({ from: 'Mars/Base', to: 'Europe/Paris', date: '2027-03-01' }), 'invalid_zone', 'from');
  code(() => ttJetLag({ from: 'Europe/Paris', to: '', date: '2027-03-01' }), 'invalid_zone', 'to');
  code(() => ttJetLag({ from: 'Europe/Paris', to: 'Asia/Tokyo', date: '2027-02-30' }), 'invalid_date', 'date');
  code(() => ttJetLag({ from: 'Europe/Paris', to: 'Asia/Tokyo', date: '2027-03-01', bedtime: '24:00' }), 'invalid_time', 'bedtime');
  code(() => ttJetLag({ from: 'Europe/Paris', to: 'Asia/Tokyo', date: '2027-03-01', wake: '7am' }), 'invalid_time', 'wake');
});

// ---- TT002 World clock -------------------------------------------------------------
import { ttWorldClock } from '../lib/tools-engine/families/travel_time/engines.js';

// `at` is read in atZone (home unless given); home is the reference for the differences.
const clock = (at, home, places, atZone = home) => ttWorldClock({ at, atZone, home, ...Object.fromEntries(places.map((z, i) => [`place${i + 1}`, z])) }).values;
const cells = (v) => v.rows.map((r) => [r.place, r.date, r.time, r.offset, r.diff, r.dst]);

test('world clock: exact offsets at 12:00 UTC in January and July', () => {
  const zones = ['America/New_York', 'Europe/London', 'Asia/Kolkata', 'Australia/Sydney'];
  const j = clock('2027-01-15T12:00', 'UTC', zones);
  assert.deepEqual(cells(j), [
    ['UTC (you)', '2027-01-15', '12:00', 'UTC+00:00', 0, 'noDst'],
    ['New York', '2027-01-15', '07:00', 'UTC-05:00', -300, 'dstOff'],
    ['London', '2027-01-15', '12:00', 'UTC+00:00', 0, 'dstOff'],
    ['Kolkata', '2027-01-15', '17:30', 'UTC+05:30', 330, 'noDst'],
    ['Sydney', '2027-01-15', '23:00', 'UTC+11:00', 660, 'dstOn'],
  ]);
  assert.deepEqual(j.rows.map((r) => r.zone), ['UTC', ...zones]);
  assert.deepEqual([j.first, j.firstPlace, j.firstDiff, j.firstDay, j.shown, j.spread], [{ date: '2027-01-15', time: '07:00', weekday: 5, offset: 'UTC-05:00' }, 'New York', -300, 0, 5, 960]);
  assert.deepEqual([j.homeTime.time, j.utc], ['12:00', { date: '2027-01-15', time: '12:00', weekday: 5, offset: 'UTC+00:00' }]);
  // Friday: UTC and London at 12:00 are in working hours; New York at 07:00 and Kolkata at 17:30 are daytime; Sydney at 23:00 is night.
  assert.deepEqual([j.rows.map((r) => r.period), j.working], [['work', 'day', 'work', 'day', 'night'], 2]);
  const u = clock('2027-07-15T12:00', 'UTC', zones);
  assert.deepEqual(cells(u), [
    ['UTC (you)', '2027-07-15', '12:00', 'UTC+00:00', 0, 'noDst'],
    ['New York', '2027-07-15', '08:00', 'UTC-04:00', -240, 'dstOn'],
    ['London', '2027-07-15', '13:00', 'UTC+01:00', 60, 'dstOn'],
    ['Kolkata', '2027-07-15', '17:30', 'UTC+05:30', 330, 'noDst'],
    ['Sydney', '2027-07-15', '22:00', 'UTC+10:00', 600, 'dstOff'],
  ]);
  assert.equal(u.spread, 840);
});

test('world clock: the time is read in its own zone, home only sets the reference', () => {
  // 14:05 in Paris on 15 January 2027 = 13:05 UTC, whatever home is.
  const paris = clock('2027-01-15T14:05', 'Europe/Paris', ['America/New_York', 'Asia/Tokyo']);
  const ny = clock('2027-01-15T14:05', 'America/New_York', ['America/New_York', 'Asia/Tokyo'], 'Europe/Paris');
  assert.deepEqual([paris.utc.time, ny.utc.time], ['13:05', '13:05']);
  assert.deepEqual(paris.rows.slice(1).map((r) => r.time), ['08:05', '22:05']);
  assert.deepEqual(ny.rows.map((r) => [r.place, r.time, r.diff]), [['New York (you)', '08:05', 0], ['New York', '08:05', 0], ['Tokyo', '22:05', 840]]);
  assert.deepEqual([paris.homeTime.time, ny.homeTime.time], ['14:05', '08:05']);
});

test('world clock: 45 minute zones, half hour daylight saving time and the date line', () => {
  const v = clock('2027-01-15T12:00', 'UTC', ['Asia/Kathmandu', 'Pacific/Kiritimati', 'Australia/Lord_Howe', 'Pacific/Chatham']);
  assert.deepEqual(cells(v).slice(1), [
    ['Kathmandu', '2027-01-15', '17:45', 'UTC+05:45', 345, 'noDst'],
    ['Kiritimati', '2027-01-16', '02:00', 'UTC+14:00', 840, 'noDst'],
    ['Lord Howe', '2027-01-15', '23:00', 'UTC+11:00', 660, 'dstOn'],
    ['Chatham', '2027-01-16', '01:45', 'UTC+13:45', 825, 'dstOn'],
  ]);
  // Lord Howe moves by 30 minutes only; Chatham by an hour.
  const w = clock('2027-07-15T12:00', 'UTC', ['Asia/Kathmandu', 'Pacific/Kiritimati', 'Australia/Lord_Howe', 'Pacific/Chatham']);
  assert.deepEqual(cells(w).slice(3), [
    ['Lord Howe', '2027-07-15', '22:30', 'UTC+10:30', 630, 'dstOff'],
    ['Chatham', '2027-07-16', '00:45', 'UTC+12:45', 765, 'dstOff'],
  ]);
  // Honolulu (UTC-10) and Kiritimati (UTC+14): the same clock time, a day apart.
  const d = clock('2027-03-01T18:00', 'Pacific/Honolulu', ['Pacific/Kiritimati', 'America/Los_Angeles']);
  assert.deepEqual(cells(d), [
    ['Honolulu (you)', '2027-03-01', '18:00', 'UTC-10:00', 0, 'noDst'],
    ['Kiritimati', '2027-03-02', '18:00', 'UTC+14:00', 1440, 'noDst'],
    ['Los Angeles', '2027-03-01', '20:00', 'UTC-08:00', 120, 'dstOff'],
  ]);
  assert.deepEqual([d.firstDiff, d.firstDay, d.utc.date, d.utc.time, d.spread], [1440, 1, '2027-03-02', '04:00', 1440]);
  // Home ahead of a place across the date line: the place is on the previous day.
  const b = clock('2027-03-01T08:00', 'Pacific/Kiritimati', ['Pacific/Honolulu']);
  assert.deepEqual([b.first.date, b.first.time, b.firstDiff, b.firstDay], ['2027-02-28', '08:00', -1440, -1]);
});

test('world clock: daylight saving time around a permanent change of offset', () => {
  // Vancouver, Edmonton and Winnipeg keep their summer offset after November 2026 in this
  // time zone data: offsets differ between the year before and the year after, not classified.
  const c = clock('2026-12-18T12:00', 'UTC', ['America/Vancouver', 'America/Edmonton', 'America/Winnipeg', 'America/New_York']);
  assert.deepEqual(c.rows.slice(1).map((r) => [r.place, r.offset, r.dst]), [
    ['Vancouver', 'UTC-07:00', 'changed'], ['Edmonton', 'UTC-06:00', 'changed'], ['Winnipeg', 'UTC-05:00', 'changed'], ['New York', 'UTC-05:00', 'dstOff'],
  ]);
  // A year on, one offset all round: no daylight saving time.
  assert.equal(clock('2027-12-18T12:00', 'UTC', ['America/Vancouver']).rows[1].dst, 'noDst');
  // Almaty moved from UTC+06:00 to UTC+05:00 on 1 March 2024, with no daylight saving time.
  assert.deepEqual(['2024-01-15T12:00', '2024-06-15T12:00', '2022-06-15T12:00'].map((at) => clock(at, 'UTC', ['Asia/Almaty']).rows[1]).map((r) => [r.offset, r.dst]),
    [['UTC+06:00', 'changed'], ['UTC+05:00', 'changed'], ['UTC+06:00', 'noDst']]);
  // A seasonal zone just after its spring change is still on daylight saving time.
  assert.deepEqual(['2027-04-01T12:00', '2027-11-15T12:00'].map((at) => clock(at, 'UTC', ['America/New_York']).rows[1].dst), ['dstOn', 'dstOff']);
});

test('world clock: headline place, time of day, optional places and clock changes', () => {
  // The first place whose clock differs from home: London shows the same time as Lisbon, so Tokyo.
  const h = clock('2027-01-15T09:00', 'Europe/Lisbon', ['Europe/London', 'Asia/Tokyo']);
  assert.deepEqual([h.firstPlace, h.first.time, h.firstDiff, h.shown], ['Tokyo', '18:00', 540, 3]);
  // Every place on home's clock: the first in another zone, then the first place.
  const zoneOnly = clock('2027-01-15T09:00', 'Europe/Lisbon', ['Europe/Lisbon', 'Europe/London']);
  assert.deepEqual([zoneOnly.firstPlace, zoneOnly.firstDiff], ['London', 0]);
  const same = clock('2027-01-15T09:00', 'Europe/Berlin', ['Europe/Berlin']);
  assert.deepEqual([same.firstPlace, same.firstDiff, same.spread], ['Berlin', 0, 0]);
  // Boundaries: 09:00 work, 17:00 day, 22:00 night, 07:00 day; Saturday 10:00 is not working hours.
  const at = (t) => clock(t, 'UTC', ['UTC']).rows[0].period;
  assert.deepEqual(['2027-01-15T09:00', '2027-01-15T16:59', '2027-01-15T17:00', '2027-01-15T21:59', '2027-01-15T22:00', '2027-01-15T06:59', '2027-01-15T07:00', '2027-01-16T10:00'].map(at),
    ['work', 'work', 'day', 'day', 'night', 'night', 'day', 'day']);
  // Optional places left empty are skipped.
  const o = ttWorldClock({ at: '2027-01-15T12:00', atZone: 'UTC', home: 'UTC', place1: 'Asia/Tokyo', place2: '', place3: undefined });
  assert.deepEqual([o.values.shown, o.values.rows.map((r) => r.place)], [2, ['UTC (you)', 'Tokyo']]);
  // 02:30 on 31 October 2027 happens twice in Berlin: the first one (UTC+02:00, 00:30 UTC).
  const amb = ttWorldClock({ at: '2027-10-31T02:30', atZone: 'Europe/Berlin', home: 'Europe/Berlin', place1: 'UTC' });
  assert.deepEqual([amb.values.homeTime.offset, amb.values.first.time, amb.values.rows[0].dst, amb.assumptions.length], ['UTC+02:00', '00:30', 'dstOn', 2]);
  // On 14 March 2027 New York has changed its clocks, London has not: 4 hours apart, not 5.
  assert.equal(clock('2027-03-20T12:00', 'Europe/London', ['America/New_York']).firstDiff, -240);
});

test('world clock: bad input codes', () => {
  const ok = { at: '2027-01-15T12:00', atZone: 'UTC', home: 'UTC', place1: 'UTC' };
  code(() => ttWorldClock({ ...ok, at: '2027-03-28T02:30', atZone: 'Europe/Berlin' }), 'nonexistent_local_time', 'at');
  code(() => ttWorldClock({ ...ok, at: '2027-01-15 12:00' }), 'invalid_datetime', 'at');
  code(() => ttWorldClock({ ...ok, at: '2027-02-30T12:00' }), 'invalid_datetime', 'at');
  code(() => ttWorldClock({ ...ok, at: '2027-01-15T24:00' }), 'invalid_datetime', 'at');
  code(() => ttWorldClock({ ...ok, home: 'Mars/Base' }), 'invalid_zone', 'home');
  code(() => ttWorldClock({ ...ok, atZone: '' }), 'invalid_zone', 'atZone');
  code(() => ttWorldClock({ ...ok, place3: 'Moon/Crater' }), 'invalid_zone', 'place3');
  code(() => ttWorldClock({ ...ok, place1: undefined }), 'required', 'place1');
});
