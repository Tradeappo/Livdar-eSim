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
