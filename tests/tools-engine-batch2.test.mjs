// Batch 2 engine functions: hand-checked values and edge cases.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sunTimes, hikingTime } from '../lib/tools-engine/engines/sun.js';
import * as m from '../lib/tools-engine/engines/money2.js';
import { dateAdd } from '../lib/tools-engine/engines/time.js';
import { PAGE_TOOLS, ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runGate, checkRegistry } from '../lib/tools-engine/quality-gate.js';
import { placeIndex } from '../lib/tools-engine/places.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { routedEngineTools } from '../lib/tools-engine/routing.js';
import { EngineInputError } from '../lib/tools-engine/core.js';
import { heldOrRecorded, isRecordedApproval, APPROVED_TOOL_COUNT } from './helpers/approval-state.mjs';

const places = placeIndex(JSON.parse(fs.readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url))));
const BATCH2 = PAGE_TOOLS.filter((t) => t.batch === 2);
const code = (fn) => { try { fn(); } catch (e) { if (e instanceof EngineInputError) return e.code; throw e; } return null; };

test('sun: London solstices match published times within 2 minutes', () => {
  const london = { lat: 51.509, lon: -0.126, tz: 'Europe/London' };
  const june = sunTimes({ place: london, date: '2027-06-21' }).values;
  assert.equal(june.sunrise.date, '2027-06-21');
  assert.ok(['04:42', '04:43', '04:44'].includes(june.sunrise.time), june.sunrise.time);
  assert.ok(Math.abs(june.daylightMinutes - 998) <= 2);
  const dec = sunTimes({ place: london, date: '2026-12-21' }).values;
  assert.ok(['15:52', '15:53', '15:54'].includes(dec.sunset.time), dec.sunset.time);
});

test('sun: the local calendar date is kept far from the zone meridian (UTC+14)', () => {
  const v = sunTimes({ place: { lat: 1.87, lon: -157.4, tz: 'Pacific/Kiritimati' }, date: '2026-12-21' }).values;
  assert.equal(v.sunrise.date, '2026-12-21');
  assert.equal(v.noon.date, '2026-12-21');
});

test('sun: polar night and midnight sun are reported, not guessed', () => {
  const tromso = { lat: 69.65, lon: 18.96, tz: 'Europe/Oslo' };
  const w = sunTimes({ place: tromso, date: '2026-12-21' });
  assert.deepEqual(w.warnings, ['polar_night']);
  assert.equal(w.values.daylightMinutes, 0);
  assert.equal(w.values.sunrise, null);
  const s = sunTimes({ place: tromso, date: '2027-06-21' });
  assert.deepEqual(s.warnings, ['midnight_sun']);
  assert.equal(s.values.daylightMinutes, 1440);
});

test('sun: an airport takes the zone of the nearest city', () => {
  const lhr = places.get('LHR');
  const v = sunTimes({ place: lhr, date: '2026-12-21' }, { places }).values;
  assert.equal(v.zone, 'Europe/London');
});

test('hiking: Naismith 12 km and 600 m is 3 h 24 min moving', () => {
  const v = hikingTime({ distance: 12, unit: 'km', ascent: 600, descent: 0, pace: 5, breakPct: 0 }).values;
  assert.equal(v.moving.minutes, 204);
  assert.equal(v.total.minutes, 204);
});

test('driving: breaks are one fewer than the blocks', () => {
  assert.equal(m.drivingTime({ distance: 100, unit: 'km', speed: 100, breakEveryHours: 2, breakMinutes: 15 }).values.breaks, 0);
  const v = m.drivingTime({ distance: 500, unit: 'km', speed: 85, breakEveryHours: 2, breakMinutes: 15 }).values;
  assert.equal(v.breaks, 2);
  assert.equal(v.total.minutes, 383);
});

test('driving: time from the distance and speed entered, and every text says so, none implies routing', () => {
  const t = ENGINE_TOOLS.find((x) => x.slug === 'driving-time-calculator');
  // Only numbers in: no place, address or coordinate input that a route could come from.
  assert.deepEqual(t.inputs.map((f) => f.name), ['distance', 'unit', 'speed', 'breakEveryHours', 'breakMinutes']);
  assert.ok(!t.needsPlaces);
  assert.match(t.intro, /Enter the road distance/);
  assert.match(t.method[0], /distance is the one you enter: the tool looks up no route/);
  assert.match(t.limits[0], /this tool does not know the route/);
  const all = [t.title, t.description, t.h1, t.line, t.intro, t.answer, ...t.method, ...t.limits].join(' ');
  assert.doesNotMatch(all, /\b(from|between) (your )?(address|start|postcode|city)|route lookup|routing|turn by turn/i);
  // 300 miles at 60 mph: 5 h exactly, by hand.
  assert.equal(m.drivingTime({ distance: 300, unit: 'mi', speed: 60, breakEveryHours: 2, breakMinutes: 15 }).values.driving.minutes, 300);
});

test('car cost, rental, parking, taxi, hotel: hand-checked totals', () => {
  assert.equal(m.carCostPerKm({ kmPerYear: 12000, l100km: 6.5, fuelPrice: 1.75, maintenanceYear: 500, insuranceYear: 700, taxYear: 150, depreciationYear: 1500, parkingYear: 0 }).values.totalYear, 4215);
  assert.equal(m.carRental({ days: 7, dailyRate: 35, coverPerDay: 15, extrasPerDay: 0, oneOffFees: 40, fuel: 60, deposit: 300 }).values.cashNeeded, 750);
  assert.equal(m.parkingCost({ start: '2027-01-10T08:00', end: '2027-01-13T10:00', hourlyRate: 3, dailyCap: 20, rounding: 'started' }).values.cost, 66);
  assert.equal(m.parkingCost({ start: '2027-01-10T08:00', end: '2027-01-10T09:20', hourlyRate: 3, dailyCap: 0, rounding: 'exact' }).values.cost, 4);
  assert.equal(code(() => m.parkingCost({ start: '2027-01-10T08:00', end: '2027-01-10T08:00', hourlyRate: 3, dailyCap: 0, rounding: 'exact' })), 'end_before_start');
  assert.equal(m.taxiFare({ base: 3.5, perKm: 1.8, perMinute: 0.3, km: 12, minutes: 25, surchargePct: 0, minimumFare: 0, tipPct: 0 }).values.total, 32.6);
  assert.equal(m.taxiFare({ base: 1, perKm: 1, perMinute: 0, km: 1, minutes: 0, surchargePct: 0, minimumFare: 10, tipPct: 10 }).values.total, 11);
  assert.equal(m.hotelCost({ nights: 4, rate: 120, taxPct: 10, perNightFee: 3, oneOffFees: 0, rooms: 1, guests: 2 }).values.total, 540);
});

test('EV charging and range', () => {
  const c = m.evCharging({ batteryKwh: 60, fromPct: 20, toPct: 80, chargerKw: 11, lossPct: 10, tariff: 0.3 }).values;
  assert.equal(c.drawn, 40);
  assert.equal(c.cost, 12);
  assert.deepEqual(m.evCharging({ batteryKwh: 60, fromPct: 20, toPct: 100, chargerKw: 50, lossPct: 0, tariff: 0 }).warnings, ['charging_taper']);
  assert.equal(code(() => m.evCharging({ batteryKwh: 60, fromPct: 80, toPct: 20, chargerKw: 11, lossPct: 0, tariff: 0 })), 'end_before_start');
  assert.equal(m.evRange({ batteryKwh: 60, socPct: 80, kwhPer100km: 17, reservePct: 10 }).values.km, 247);
  assert.equal(code(() => m.evRange({ batteryKwh: 60, socPct: 10, kwhPer100km: 17, reservePct: 10 })), 'reserve_above_fuel');
});

test('pass break-even, FX markup and transfers', () => {
  const p = m.passBreakEven({ passPrice: 30, singlePrice: 4.5, uses: 8 }).values;
  assert.equal(p.breakEvenUses, 7);
  assert.equal(p.better, 'pass');
  assert.equal(m.passBreakEven({ passPrice: 9, singlePrice: 3, uses: 3 }).values.better, 'equal');
  assert.equal(m.passBreakEven({ passPrice: 9, singlePrice: 3, uses: 3 }).values.breakEvenUses, 3);
  const fx = m.fxMarkup({ amount: 1000, midRate: 1.08, offeredRate: 1.02, fee: 0 }).values;
  assert.equal(fx.totalCostPct, 5.56);
  assert.equal(m.fxMarkup({ amount: 1000, midRate: 1.08, offeredRate: 1.08, fee: 0 }).values.cost, 0);
  const t = m.transferCompare({ amount: 1000, offers: [{ label: 'A', fee: 5, rate: 1.07 }, { label: 'B', fee: 0, rate: 1.05 }] }).values;
  assert.equal(t.best, 'A');
  assert.equal(t.rows[1].belowBest, 14.65);
});

test('mortgage: the yearly table adds up, in both payment plans', () => {
  const run = (schedule, ratePct = 4) => m.mortgage({ price: 300000, downPayment: 60000, ratePct, years: 25, schedule }).values;
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.2, `${a} vs ${b}`);
  const sum = (v, key) => v.yearly.reduce((t, y) => t + y[key], 0);
  for (const v of [run('annuity'), run('decreasing'), run('annuity', 0)]) {
    assert.equal(v.yearly.length, 25);
    assert.equal(v.yearly.at(-1).balance, 0);
    near(sum(v, 'principal'), 240000);
    near(sum(v, 'interest'), v.totalInterest);
    assert.deepEqual(v.balanceBars.map((b) => b.value), v.yearly.map((y) => y.balance));
  }
  // Very large loans end at zero too, with no float remainder.
  const big = m.mortgage({ price: 1e14, downPayment: 0, ratePct: 30, years: 30 }).values.yearly.at(-1);
  assert.equal(big.balance, 0);
  // Closed form after 12 payments: L (1 + r)^12 - P ((1 + r)^12 - 1) / r.
  const r = 0.04 / 12, g = (1 + r) ** 12, pay = (240000 * r) / (1 - (1 + r) ** -300);
  near(run('annuity').yearly[0].balance, 240000 * g - (pay * (g - 1)) / r);
  // Equal capital: 9,600 a year; first year interest = 800 x r x (300 + ... + 289).
  assert.equal(run('decreasing').yearly[0].principal, 9600);
  near(run('decreasing').yearly[0].interest, 800 * r * ((300 + 289) * 6));
});

test('mortgage annuity, 0% and rental yield', () => {
  assert.equal(m.mortgage({ price: 300000, downPayment: 60000, ratePct: 4, years: 25 }).values.monthly, 1266.81);
  assert.equal(m.mortgage({ price: 120000, downPayment: 0, ratePct: 0, years: 10 }).values.monthly, 1000);
  assert.equal(code(() => m.mortgage({ price: 100, downPayment: 100, ratePct: 4, years: 25 })), 'above_max');
  assert.equal(m.rentalYield({ price: 250000, monthlyRent: 1200, annualCosts: 2500, vacancyPct: 5 }).values.netPct, 4.47);
});

test('pay: freelance, vesting cliff, bonus proration, leave', () => {
  assert.equal(m.freelanceRate({ targetIncome: 60000, annualCosts: 8000, billableDays: 200, hoursPerDay: 8 }).values.hourlyRate, 42.5);
  assert.equal(m.vesting({ shares: 4800, years: 4, cliffMonths: 12, monthsElapsed: 11 }).values.vested, 0);
  assert.equal(m.vesting({ shares: 4800, years: 4, cliffMonths: 12, monthsElapsed: 12 }).values.vested, 1200);
  assert.equal(m.vesting({ shares: 4800, years: 4, cliffMonths: 12, monthsElapsed: 99 }).values.vested, 4800);
  assert.equal(m.bonusProration({ bonus: 10000, periodStart: '2026-01-01', periodEnd: '2026-12-31', start: '2026-04-01', end: '2026-12-31' }).values.worked, 275);
  assert.equal(m.bonusProration({ bonus: 10000, periodStart: '2026-01-01', periodEnd: '2026-12-31', start: '2027-02-01', end: '2027-12-31' }).values.prorated, 0);
  assert.equal(m.leaveAccrual({ daysPerYear: 25, monthsWorked: 6, taken: 5, carried: 2 }).values.balance, 9.5);
});

test('retirement runway and FIRE', () => {
  assert.equal(m.retirementRunway({ savings: 120000, monthlySpend: 1000, monthlyIncome: 0, realReturnPct: 0 }).values.months, 120);
  assert.equal(m.retirementRunway({ savings: 1000000, monthlySpend: 2000, monthlyIncome: 0, realReturnPct: 5 }).values.lasts, 'indefinitely');
  assert.equal(m.retirementRunway({ savings: 1, monthlySpend: 1000, monthlyIncome: 1500, realReturnPct: 0 }).values.lasts, 'indefinitely');
  assert.equal(m.retirementRunway({ savings: 300000, monthlySpend: 2500, monthlyIncome: 800, realReturnPct: 2 }).values.years, 17.4);
  const f = m.fireTarget({ annualSpend: 40000, withdrawalPct: 4, savings: 1000000, annualContribution: 0, realReturnPct: 0 }).values;
  assert.equal(f.target, 1000000);
  assert.equal(f.years, 0);
  assert.equal(m.fireTarget({ annualSpend: 40000, withdrawalPct: 4, savings: 0, annualContribution: 0, realReturnPct: 0 }).values.years, null);
});

test('date add: end of month, leap year, business days, subtract', () => {
  assert.equal(dateAdd({ start: '2027-01-31', amount: 1, unit: 'months', direction: 'add' }).values.date, '2027-02-28');
  assert.equal(dateAdd({ start: '2028-01-31', amount: 1, unit: 'months', direction: 'add' }).values.date, '2028-02-29');
  assert.equal(dateAdd({ start: '2028-02-29', amount: 1, unit: 'years', direction: 'add' }).values.date, '2029-02-28');
  assert.equal(dateAdd({ start: '2026-12-18', amount: 3, unit: 'business', direction: 'add' }).values.date, '2026-12-23');
  assert.equal(dateAdd({ start: '2026-12-21', amount: 1, unit: 'business', direction: 'subtract' }).values.date, '2026-12-18');
  assert.equal(dateAdd({ start: '2027-03-01', amount: 2, unit: 'weeks', direction: 'subtract' }).values.date, '2027-02-15');
});

test('power bank bands and bag size', () => {
  assert.equal(m.powerBank({ mah: 27000, volts: 3.7 }).values.band, 'up_to_100');
  assert.equal(m.powerBank({ mah: 27100, volts: 3.7 }).values.band, '100_to_160');
  assert.equal(m.powerBank({ mah: 50000, volts: 3.7 }).values.band, 'over_160');
  const b = m.bagSize({ length: 20, width: 55, height: 40, unit: 'cm', linearLimit: 115, maxLength: 55, maxWidth: 40, maxHeight: 23 }).values;
  assert.equal(b.linear, 115);
  assert.equal(b.linearOk, true);
  assert.equal(b.boxOk, true);
  assert.equal(m.bagSize({ length: 56, width: 40, height: 20, unit: 'cm', linearLimit: 0, maxLength: 55, maxWidth: 40, maxHeight: 23 }).values.boxOk, false);
});

test('batch 2: 25 pages on HOLD, every one passes the gate and its examples run', () => {
  assert.equal(BATCH2.length, 25);
  assert.ok(BATCH2.every(heldOrRecorded));
  assert.deepEqual(checkRegistry(), []);
  const gate = runGate({ places }).filter((r) => BATCH2.some((t) => t.id === r.id));
  for (const r of gate) assert.equal(r.passed, true, `${r.slug}: ${r.failed}`);
  assert.ok(gate.every((r) => r.indexable === false || isRecordedApproval(BATCH2.find((t) => t.id === r.id))));
  for (const t of BATCH2) for (const e of exampleResults(t, places)) assert.equal(e.ok, true, `${t.slug} ${e.id} ${e.errorCode}`);
});

test('batch 2: not routed in production, ids unique, modes point at batch 2 pages', () => {
  const prev = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = 'production';
  try {
    const prod = routedEngineTools().map((t) => t.slug);
    for (const t of BATCH2) assert.ok(!prod.includes(t.slug) || isRecordedApproval(t), t.slug);
  } finally {
    if (prev === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = prev;
  }
  const ids = ENGINE_TOOLS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
});
