// Family l1work: values checked by hand against the cited sources (Regulation
// 2866/98 rates, the OpenStax trade credit example, the 13 step density scale,
// 29 CFR 785.48 rounding) and against clock changes in the time zone database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, EURO_RATES, FREIGHT_SCALE } from '../lib/tools-engine/families/l1work/engines.js';
import { TOOLS, ART } from '../lib/tools-engine/families/l1work/tools.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const RAW = ENGINES.EVERYDAY;
const v = (fn, input) => RAW[fn](input).values;
const code = (fn, input) => {
  try { RAW[fn](input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test('l1work: five HOLD tools, art for each, gate passes', () => {
  const tools = TOOLS(() => ({ name: 'currency', type: 'select', default: 'EUR', options: [] }));
  assert.deepEqual(tools.map((t) => t.id), ['LA001', 'LA002', 'LA003', 'LA004', 'LA005']);
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.ok(RAW[t.fn] && ART[t.slug], t.slug);
    assert.deepEqual(checkTool(engineToolBySlug(t.slug)).failed, [], t.slug);
  }
});

test('old currency: every rate as published, six significant figures', () => {
  const published = { ATS: 13.7603, BEF: 40.3399, FIM: 5.94573, FRF: 6.55957, DEM: 1.95583, IEP: 0.787564, ITL: 1936.27, LUF: 40.3399, NLG: 2.20371, PTE: 200.482, ESP: 166.386, GRD: 340.750, SIT: 239.640, CYP: 0.585274, MTL: 0.429300, SKK: 30.1260, EEK: 15.6466, LVL: 0.702804, LTL: 3.45280, HRK: 7.53450, BGN: 1.95583 };
  assert.equal(EURO_RATES.length, 21);
  for (const [c, r] of EURO_RATES) assert.equal(r, published[c], c);
});

test('old currency: both directions and old francs', () => {
  const x = (amount, oldCurrency, direction = 'toEuro') => v('l1OldCurrency', { amount, oldCurrency, direction });
  assert.equal(x(100, 'DEM').headline, '51.13 EUR');
  assert.equal(x(100, 'FRF').headline, '15.24 EUR');
  assert.equal(x(10000, 'ITL').headline, '5.16 EUR');
  assert.equal(x(1000, 'ESP').headline, '6.01 EUR');
  assert.equal(x(10000, 'FRF1959').headline, '15.24 EUR');
  assert.equal(x(50, 'DEM', 'fromEuro').headline, '97.79 DEM');
  assert.equal(x(1, 'ITL', 'fromEuro').headline, '1,936.27 ITL');
  assert.equal(x(0, 'DEM').headline, '0.00 EUR');
  assert.deepEqual(code('l1OldCurrency', { amount: 1, oldCurrency: 'GBP', direction: 'toEuro' }), ['invalid_option', 'oldCurrency']);
});

test('early payment: 2/10 net 30 is 37.24% on 365 days and 36.73% on 360 (OpenStax)', () => {
  const base = { invoice: 1000, discount: 2, discountDays: 10, netDays: 30, basis: '365', loanRate: 10 };
  const a = v('l1EarlyPayment', base);
  assert.equal(a.pay, 980); assert.equal(a.saved, 20); assert.equal(a.days, 20);
  near(a.simple, 37.2449, 1e-4); near(a.effective, 44.5853, 1e-3);
  assert.equal(a.loanCost, 5.37); assert.equal(a.net, 14.63);
  near(v('l1EarlyPayment', { ...base, basis: '360' }).simple, 36.7347, 1e-4);
  assert.deepEqual(code('l1EarlyPayment', { ...base, netDays: 10 }), ['below_min', 'netDays']);
  assert.ok(v('l1EarlyPayment', { ...base, loanRate: 50 }).net < 0);
});

test('freight class: the scale has 13 steps and each step includes its lower limit', () => {
  assert.deepEqual(FREIGHT_SCALE.map((s) => s[1]), ['400', '300', '250', '175', '125', '100', '92.5', '85', '70', '65', '60', '55', '50']);
  // A 12 x 12 x 12 in box is 1 ft³, so the weight in lb is the density.
  const cls = (weight) => v('l1FreightClass', { unit: 'us', pieces: [{ count: 1, length: 12, width: 12, height: 12, weight }] }).class;
  for (const [w, c] of [[0.99, '400'], [1, '300'], [1.99, '300'], [2, '250'], [4, '175'], [6, '125'], [7.99, '125'], [8, '100'], [10, '92.5'], [12, '85'], [15, '70'], [22.4, '70'], [22.5, '65'], [30, '60'], [35, '55'], [49.9, '55'], [50, '50'], [500, '50']]) assert.equal(cls(w), `Class ${c}`, `${w} lb/ft³`);
});

test('freight class: pallet, several pieces and metric units', () => {
  const a = v('l1FreightClass', { unit: 'us', pieces: [{ count: 1, length: 48, width: 40, height: 48, weight: 500 }] });
  near(a.volume.n, 53.3333, 1e-3); near(a.density.n, 9.375); assert.equal(a.class, 'Class 100');
  near(a.nextVolume.n, 50); assert.equal(a.nextClass, 'Class 92.5, from 10 lb/ft³');
  const two = v('l1FreightClass', { unit: 'us', pieces: [{ count: 2, length: 12, width: 12, height: 12, weight: 10 }, { count: 1, length: 12, width: 12, height: 24, weight: 4 }] });
  near(two.density.n, 6); assert.equal(two.class, 'Class 125');
  const m = v('l1FreightClass', { unit: 'metric', pieces: [{ count: 1, length: 121.92, width: 101.6, height: 121.92, weight: 226.796185 }] });
  near(m.density.n, 9.375, 1e-9); near(m.densityMetric.n, 150.1731, 1e-3); assert.equal(m.class, 'Class 100');
  const dense = v('l1FreightClass', { unit: 'us', pieces: [{ count: 1, length: 12, width: 12, height: 12, weight: 60 }] });
  assert.equal(dense.nextClass, null); assert.equal(dense.nextVolume, null);
});

test('time until: same day, days, past and the same moment', () => {
  const x = (target, from, zone = 'Europe/London') => v('l1TimeUntil', { target, from, zone });
  assert.equal(x('2027-03-01T15:00', '2027-03-01T10:15').span, '4 hours, 45 minutes');
  const a = x('2027-03-04T15:30', '2027-03-01T09:00');
  assert.equal(a.span, '3 days, 6 hours, 30 minutes'); assert.equal(a.hours, 78.5); assert.equal(a.kind, 'until');
  const b = x('2000-01-01T00:00', '2027-01-01T12:00');
  assert.equal(b.kind, 'since'); assert.deepEqual(b.ymd, [27, 0, 0]); assert.equal(b.span, '9862 days, 12 hours');
  assert.equal(x('2027-03-01T09:00', '2027-03-01T09:00').span, '0 minutes');
  assert.equal(x('2027-03-02T08:59', '2027-03-01T09:00').span, '23 hours, 59 minutes');
  assert.deepEqual(x('2027-03-31T00:00', '2027-02-28T00:00').ymd, [0, 1, 3]);
  assert.deepEqual(x('2027-02-28T00:00', '2027-01-31T00:00').ymd, [0, 1, 0]);
  assert.deepEqual(code('l1TimeUntil', { target: '1850-01-01T00:00', from: '2027-01-01T00:00', zone: 'UTC' }), ['invalid_datetime', 'target']);
});

test('time until: clock changes count the real time', () => {
  const x = (target, from) => RAW.l1TimeUntil({ target, from, zone: 'Europe/London' });
  // 28 March 2027, 01:00: forward one hour. 31 October 2027, 02:00: back one hour.
  const spring = x('2027-03-29T08:00', '2027-03-27T18:00');
  assert.equal(spring.values.span, '1 day, 14 hours'); assert.equal(spring.values.hours, 37); assert.equal(spring.assumptions.length, 1);
  const night = x('2027-03-28T06:00', '2027-03-28T00:00');
  assert.equal(night.values.span, '5 hours');
  assert.equal(x('2027-10-31T06:00', '2027-10-31T00:00').values.span, '7 hours');
  assert.equal(x('2027-06-02T00:00', '2027-06-01T00:00').assumptions.length, 0);
});

test('time card: a normal week, overtime, nights and split shifts', () => {
  const day = (d, start = '09:00', end = '17:30', breakMinutes = 30) => ({ day: d, start, end, breakMinutes });
  const base = { rounding: '0', rate: 20, overtimeAfter: 40, multiplier: 1.5 };
  const week = ['mon', 'tue', 'wed', 'thu', 'fri'].map((d) => day(d));
  const a = v('l1TimeCard', { ...base, shifts: week });
  assert.equal(a.total, 2400); assert.equal(a.pay, 800); assert.equal(a.overtime, 0); assert.equal(a.breaks, 150);
  const b = v('l1TimeCard', { ...base, shifts: [...week, day('sat', '08:00', '12:00', 0)] });
  assert.equal(b.overtime, 240); assert.equal(b.overtimePay, 120); assert.equal(b.pay, 920);
  const n = v('l1TimeCard', { ...base, shifts: [day('mon', '22:00', '06:00', 45)] });
  assert.equal(n.total, 435); assert.equal(n.decimal, 7.25); assert.equal(n.pay, 145);
  assert.equal(v('l1TimeCard', { ...base, shifts: [day('mon', '17:00', '00:00', 0)] }).total, 420);
  assert.equal(v('l1TimeCard', { ...base, shifts: [day('mon', '08:00', '12:00', 0), day('mon', '13:00', '17:00', 0)] }).total, 480);
});

test('time card: rounding of clock times and refused lines', () => {
  const base = { rate: 20, overtimeAfter: 40, multiplier: 1.5 };
  const one = (start, end, rounding, breakMinutes = 0) => ({ ...base, rounding, shifts: [{ day: 'mon', start, end, breakMinutes }] });
  // 8:07 rounds to 8:00 and 8:08 to 8:15 on a quarter hour.
  assert.equal(v('l1TimeCard', one('08:07', '16:00', '15')).total, 480);
  assert.equal(v('l1TimeCard', one('08:08', '16:00', '15')).total, 465);
  assert.equal(v('l1TimeCard', one('08:02', '16:04', '6')).total, 486);
  assert.equal(v('l1TimeCard', one('22:00', '23:55', '15')).rows[0].end, '00:00');
  assert.deepEqual(code('l1TimeCard', one('09:00', '09:00', '0')), ['end_before_start', 'shifts.0.end']);
  assert.deepEqual(code('l1TimeCard', one('09:00', '09:20', '0', 30)), ['break_longer_than_shift', 'shifts.0.breakMinutes']);
});

test('old currency: the table starts from the exact euro value, half cents go up', () => {
  const row = (x, c) => x.rows.find((r) => r.currency === c).amount;
  const a = v('l1OldCurrency', { amount: 10000, oldCurrency: 'ITL', direction: 'toEuro' });
  assert.equal(row(a, 'ITL'), 10000);
  assert.equal(row(a, 'DEM'), 10.1); // 10,000 / 1,936.27 x 1.95583 = 10.1010
  assert.equal(v('l1OldCurrency', { amount: 9.5, oldCurrency: 'ITL', direction: 'fromEuro' }).old, '18,394.57 ITL');
  assert.equal(v('l1EarlyPayment', { invoice: 55749.2, discount: 3.75, discountDays: 10, netDays: 30, basis: '365', loanRate: 10 }).saved, 2090.6);
  assert.equal(v('l1OldCurrency', { amount: 1e12, oldCurrency: 'ITL', direction: 'fromEuro' }).old, '1,936,270,000,000,000.00 ITL');
});

test('freight class: the density shown never contradicts the class', () => {
  const one = (weight) => v('l1FreightClass', { unit: 'us', pieces: [{ count: 1, length: 12, width: 12, height: 12, weight }] });
  assert.equal(one(7.996).density.n, 7.99); assert.equal(one(7.996).class, 'Class 125');
  assert.equal(one(8).density.n, 8);
});

test('time until: repeated and skipped times', () => {
  const x = (target, from, zone) => RAW.l1TimeUntil({ target, from, zone });
  for (const [zone, day] of [['Europe/London', '2027-10-31'], ['America/New_York', '2027-11-07']]) {
    const r = x(`${day}T01:30`, `${day}T00:00`, zone);
    assert.equal(r.values.span, '1 hour, 30 minutes', zone);
    assert.deepEqual(r.warnings, ['ambiguous_local_time']);
  }
  assert.deepEqual(code('l1TimeUntil', { target: '2027-03-28T02:30', from: '2027-03-28T01:30', zone: 'Europe/London' }), ['nonexistent_local_time', 'from']);
  // 01:30 is skipped on 28 March: the first whole day ends when the gap does, at 02:30.
  assert.equal(x('2027-03-28T03:00', '2027-03-27T01:30', 'Europe/London').values.span, '1 day, 30 minutes');
});

test('time card: a shift emptied by rounding is said, a true break error is refused', () => {
  const c = (start, end, breakMinutes) => RAW.l1TimeCard({ rate: 61.5, overtimeAfter: 40, multiplier: 1.5, rounding: '15', shifts: [{ day: 'mon', start, end, breakMinutes }] });
  const a = c('08:08', '08:37', 25);
  assert.equal(a.values.total, 0); assert.equal(a.assumptions.length, 1);
  assert.throws(() => c('08:08', '08:37', 30), /break_longer_than_shift/);
  assert.equal(v('l1TimeCard', { rate: 61.5, overtimeAfter: 40, multiplier: 1.5, rounding: '0', shifts: [{ day: 'mon', start: '09:00', end: '10:19', breakMinutes: 0 }] }).pay, 80.98);
});
