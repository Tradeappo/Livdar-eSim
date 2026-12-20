// Family extras: engine values checked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  exMoneyCount, exAttendance, exTestGrade, exWeton, exSelamatan, exT9, exZodiac, exTodaysDate, exPlywood, exBoardBatten,
  exWetonOf, exPasaranIndex, exLetter, exCalendars, EX_CASH,
} from '../lib/tools-engine/families/extras/engines.js';
import { TOOLS } from '../lib/tools-engine/families/extras/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const cur = (o = {}) => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', picker: 'currency', options: ['USD', 'EUR', 'JPY', 'THB'].map((v) => ({ value: v, label: v })), ...o });
const tool = (slug) => TOOLS(cur).find((t) => t.slug === slug);
const runEx = (slug, id, extra = {}) => {
  const t = tool(slug);
  const d = resolveDefaults(t, { today: '2027-01-15', localZone: 'Europe/Berlin' });
  const ex = id ? t.examples.find((e) => e.id === id).input : {};
  return runTool(t, { ...d, ...ex, ...extra });
};
const day = (s) => Date.UTC(...s.split('-').map((x, i) => Number(x) - (i === 1 ? 1 : 0))) / 86400000;
const row = (n, v, k = 'auto') => ({ value: v, count: n, kind: k });

// ---- 1. money counter -------------------------------------------------------------

test('money: US till 1x100 + 2x50 + 3x20 + 4x10 + 2x5 + 5x1 + 8 quarters + 6 dimes = 317.60', () => {
  const v = runEx('money-counter', 'us-till').values;
  assert.equal(v.total, 317.6);
  assert.equal(v.notesTotal, 315);
  assert.equal(v.coinsTotal, 2.6); // 8 x 0.25 + 6 x 0.10
  assert.equal(v.noteCount, 17);
  assert.equal(v.coinCount, 14);
  assert.equal(v.pieces, 31);
  assert.equal(v.otherTotal, null);
  // every USD denomination is listed, a $1 note and a $1 coin apart
  assert.equal(v.rows.length, 13);
  assert.deepEqual(v.rows.filter((r) => r.value === 1).map((r) => [r.kind, r.count]), [['note', 5], ['coin', 0]]);
});

test('money: coin jar 37 quarters, 52 dimes, 41 nickels, 188 pennies, 3 dollar coins = 21.38', () => {
  // 9.25 + 5.20 + 2.05 + 1.88 + 3 = 21.38
  const v = runEx('money-counter', 'coin-jar').values;
  assert.equal(v.total, 21.38);
  assert.equal(v.coinCount, 321);
  assert.equal(v.noteCount, 0);
});

test('money: exact decimals, merged rows, rows not on the list, unknown currency', () => {
  assert.equal(exMoneyCount({ currency: 'EUR', items: [row(3, 0.1), row(3, 0.2)] }).values.total, 0.9);
  const m = exMoneyCount({ currency: 'EUR', items: [row(2, 20), row(3, 20)] }).values;
  assert.equal(m.rows.find((r) => r.value === 20).count, 5);
  assert.equal(m.rows.length, 15); // 7 notes + 8 coins of the euro
  const odd = exMoneyCount({ currency: 'GBP', items: [row(2, 100), row(1, 20)] }).values; // no £100 note
  assert.equal(odd.otherTotal, 200);
  assert.equal(odd.otherCount, 2);
  assert.equal(odd.notesTotal, 20);
  assert.equal(odd.rows.find((r) => r.value === 100).status, 'notListed');
  const thb = exMoneyCount({ currency: 'THB', items: [row(3, 1000), row(4, 10)] }).values;
  assert.equal(thb.total, 3040);
  assert.equal(thb.denominations, null);
  assert.equal(thb.rows[0].status, 'noList');
  const jpy = exMoneyCount({ currency: 'JPY', items: [row(2, 10000), row(3, 500), row(7, 1)] }).values;
  assert.deepEqual([jpy.total, jpy.notesTotal, jpy.coinsTotal, jpy.noteCount, jpy.coinCount], [21507, 20000, 1507, 2, 10]);
  const inr = exMoneyCount({ currency: 'INR', items: [row(2, 20), row(3, 20, 'coin')] }).values;
  assert.deepEqual([inr.noteCount, inr.coinCount, inr.total], [2, 3, 100]);
  assert.equal(EX_CASH.IDR.notes.includes(75000), true);
  assert.equal(Object.keys(EX_CASH).length, 12);
});

test('money: bad input codes', () => {
  assert.deepEqual(code(exMoneyCount, { currency: 'EUR', items: [] }), ['invalid_list', 'items']);
  assert.deepEqual(code(exMoneyCount, { currency: 'EUR', items: [row(1, 0)] }), ['below_min', 'items.0.value']);
  assert.deepEqual(code(exMoneyCount, { currency: 'EUR', items: [row(1.5, 5)] }), ['not_an_integer', 'items.0.count']);
  assert.deepEqual(code(exMoneyCount, { currency: 'EUR', items: [row(1, 5, 'bill')] }), ['invalid_option', 'items.0.kind']);
  assert.deepEqual(code(exMoneyCount, { currency: 'eur', items: [row(1, 5)] }), ['invalid_option', 'currency']);
});

// ---- 2. attendance ------------------------------------------------------------------

test('attendance: 34 of 42 is 80.95%, can miss 3 and stay at 75%', () => {
  const v = exAttendance({ attended: 34, total: 42, target: 75 }).values;
  assert.equal(v.percent, 80.95);
  assert.equal(v.status, 'meets');
  assert.equal(v.canMiss, 3); // 34/45 = 75.56%, 34/46 = 73.91%
  assert.equal(v.needInARow, 0);
  assert.equal(v.missed, 8);
  assert.equal(v.mustAttend, null);
  const r75 = v.rows.find((r) => r.target === 75);
  assert.deepEqual([r75.status, r75.miss], ['meets', 3]);
  const r85 = v.rows.find((r) => r.target === 85);
  assert.deepEqual([r85.status, r85.need], ['below', 12]); // (0.85 x 42 - 34) / 0.15 = 1.7 / 0.15 = 11.3 -> 12; 46/54 = 85.19%
});

test('attendance: 18 of 30 needs 18 in a row for 75%; exact boundary and 100% target', () => {
  const v = exAttendance({ attended: 18, total: 30, target: 75 }).values;
  assert.equal(v.percent, 60);
  assert.equal(v.needInARow, 18); // 36/48 = 75% exactly
  assert.equal(v.canMiss, 0);
  assert.equal(exAttendance({ attended: 3, total: 4, target: 75 }).values.canMiss, 0); // 3/5 = 60%
  const full = exAttendance({ attended: 9, total: 10, target: 100 }).values;
  assert.deepEqual([full.status, full.needInARow], ['never', null]);
  assert.equal(exAttendance({ attended: 10, total: 10, target: 100 }).values.canMiss, 0);
  // a decimal target: 2/3 needs 66.67%
  assert.equal(exAttendance({ attended: 2, total: 3, target: 66.67 }).values.status, 'below');
  assert.equal(exAttendance({ attended: 2, total: 3, target: 66.66 }).values.status, 'meets');
});

test('attendance: sessions left in the term', () => {
  const v = exAttendance({ attended: 50, total: 70, target: 80, remaining: 30 }).values;
  assert.deepEqual([v.mustAttend, v.canSkip, v.finalIfAll, v.planStatus], [30, 0, 80, 'reachable']); // 80/100
  const w = exAttendance({ attended: 30, total: 40, target: 75, remaining: 20 }).values;
  assert.deepEqual([w.mustAttend, w.canSkip, w.finalIfAll], [15, 5, 83.33]); // 45/60 = 75%
  const x = exAttendance({ attended: 10, total: 40, target: 75, remaining: 10 }).values;
  assert.deepEqual([x.planStatus, x.mustAttend, x.finalIfAll], ['outOfReach', null, 40]);
});

test('attendance: bad input codes', () => {
  assert.deepEqual(code(exAttendance, { attended: 43, total: 42, target: 75 }), ['above_max', 'attended']);
  assert.deepEqual(code(exAttendance, { attended: 1, total: 0, target: 75 }), ['below_min', 'total']);
  assert.deepEqual(code(exAttendance, { attended: 1, total: 2, target: 101 }), ['above_max', 'target']);
  assert.deepEqual(code(exAttendance, { attended: 1, total: 2, target: 75, remaining: -1 }), ['below_min', 'remaining']);
});

// ---- 3. test grade ---------------------------------------------------------------------

test('test grade: 3 wrong of 25 is 88%, a B; one more right is an A', () => {
  const v = exTestGrade({ mode: 'wrong', total: 25, wrong: 3, scale: 'ten' }).values;
  assert.deepEqual([v.percent, v.letter, v.correct, v.lost, v.perItem, v.nextLetter, v.toNext], [88, 'B', 22, 3, 4, 'A', 1]);
  assert.equal(v.rows.length, 26);
  assert.deepEqual(v.rows[2], { lost: 2, score: 23, pct: 92, letter: 'A' });
  assert.deepEqual(v.rows[25], { lost: 25, score: 0, pct: 0, letter: 'F' });
});

test('test grade: points, scales and cutoffs', () => {
  const p = exTestGrade({ mode: 'points', total: 40, earned: 33, scale: 'plusminus' }).values;
  assert.deepEqual([p.percent, p.letter, p.nextLetter, p.toNext], [82.5, 'B-', 'B', 0.2]); // 83% of 40 = 33.2
  assert.equal(exTestGrade({ mode: 'points', total: 40, earned: 33, scale: 'ten' }).values.letter, 'B');
  const s = exTestGrade({ mode: 'wrong', total: 50, wrong: 7, scale: 'seven' }).values;
  assert.deepEqual([s.percent, s.letter, s.toNext], [86, 'B', 4]); // 93% of 50 = 46.5 -> 47 right
  assert.equal(exLetter(89.99, 'ten'), 'B');
  assert.equal(exLetter(90, 'ten'), 'A');
  assert.equal(exLetter(97, 'plusminus'), 'A+');
  assert.equal(exLetter(59.9, 'plusminus'), 'F');
  assert.equal(exLetter((27 * 100) / 30, 'ten'), 'A'); // 90% exactly
  const top = exTestGrade({ mode: 'wrong', total: 10, wrong: 0, scale: 'plusminus' }).values;
  assert.deepEqual([top.letter, top.nextLetter, top.toNext], ['A+', null, null]);
  assert.equal(exTestGrade({ mode: 'wrong', total: 120, wrong: 6 }).values.rows, null);
  assert.equal(exTestGrade({ mode: 'points', total: 12.5, earned: 10 }).values.percent, 80);
});

test('test grade: bad input codes', () => {
  assert.deepEqual(code(exTestGrade, { mode: 'wrong', total: 25, wrong: 26 }), ['above_max', 'wrong']);
  assert.deepEqual(code(exTestGrade, { mode: 'wrong', total: 25.5, wrong: 2 }), ['not_an_integer', 'total']);
  assert.deepEqual(code(exTestGrade, { mode: 'points', total: 40, earned: 41 }), ['above_max', 'earned']);
  assert.deepEqual(code(exTestGrade, { mode: 'wrong', total: 0, wrong: 0 }), ['below_min', 'total']);
  assert.deepEqual(code(exTestGrade, { mode: 'wrong', total: 10, wrong: 1, scale: 'eu' }), ['invalid_option', 'scale']);
});

// ---- 4. weton -----------------------------------------------------------------------------

test('weton: anchor checked on documented dates', () => {
  // 17 Aug 1945 Proclamation: Jumat Legi. 8 Jul 1633, epoch of the Javanese calendar: Jumat Legi.
  assert.equal(exWetonOf(day('1945-08-17')).name, 'Jumat Legi');
  assert.equal(exWetonOf(day('1633-07-08')).name, 'Jumat Legi');
  assert.equal((day('1945-08-17') - day('1633-07-08')) % 35, 0);
  // Sukarno born 6 Jun 1901 (Kamis Pon); Soeharto born 8 Jun 1921 (Rabu Kliwon).
  assert.equal(exWetonOf(day('1901-06-06')).name, 'Kamis Pon');
  assert.equal(exWetonOf(day('1921-06-08')).name, 'Rabu Kliwon');
  assert.equal(exPasaranIndex(0), 3); // 1 Jan 1970: Wage
  assert.equal(exPasaranIndex(-1), 2); // the day before: Pon
});

test('weton: neptu and repeats every 35 days', () => {
  const v = exWeton({ date: '1945-08-17' }).values;
  assert.deepEqual([v.weton, v.javanese, v.weekday, v.dayNeptu, v.pasaran, v.pasaranNeptu, v.neptu], ['Jumat Legi', 'Jemuwah Legi', 'fri', 6, 'Legi', 5, 11]);
  assert.equal(v.next, '1945-09-21');
  assert.equal(v.previous, '1945-07-13');
  assert.equal(v.rows.length, 10);
  assert.equal(v.rows[9].date, '1946-08-02'); // + 350 days
  const y = exWeton({ date: '2000-01-01' }).values;
  assert.deepEqual([y.weton, y.neptu], ['Sabtu Legi', 14]); // 9 + 5
  const k = exWeton({ date: '2027-01-15' }).values;
  assert.deepEqual([k.weton, k.neptu], ['Jumat Pahing', 15]); // 6 + 9
  assert.deepEqual([exWeton({ date: '2024-08-03' }).values.weton, exWeton({ date: '2024-08-03' }).values.neptu], ['Sabtu Pahing', 18]); // 9 + 9, the highest
  assert.deepEqual([exWeton({ date: '2024-07-16' }).values.weton, exWeton({ date: '2024-07-16' }).values.neptu], ['Selasa Wage', 7]); // 3 + 4, the lowest
});

test('weton: bad input codes', () => {
  assert.deepEqual(code(exWeton, { date: '1945-02-30' }), ['invalid_date', 'date']);
  assert.deepEqual(code(exWeton, { date: '1500-01-01' }), ['below_min', 'date']);
});

// ---- 5. selamatan --------------------------------------------------------------------------

test('selamatan: traditional count from 4 October 2026', () => {
  const v = exSelamatan({ death: '2026-10-04', convention: 'traditional', mendak: 'javanese', from: '2026-12-16' }).values;
  assert.deepEqual(v.rows.map((r) => r.date), ['2026-10-06', '2026-10-10', '2026-11-12', '2027-01-11', '2027-09-22', '2028-09-10', '2029-06-29']);
  assert.deepEqual(v.rows.map((r) => r.after), [2, 6, 39, 99, 353, 707, 999]);
  assert.equal(v.deathWeton, 'Minggu Wage');
  assert.deepEqual([v.nextEvent, v.nextDate, v.daysUntil], ['nyatus', '2027-01-11', 26]);
  // the rules of thumb: lusarlu = 3rd weekday and 3rd pasaran counted from the day of passing
  assert.equal(v.rows[0].weton, 'Selasa Legi'); // Minggu, Senin, Selasa; Wage, Kliwon, Legi
  assert.equal(v.rows[1].weton, 'Sabtu Kliwon'); // tusaro: 7th day, 2nd pasaran
  assert.equal(v.rows[6].weton, 'Jumat Pon'); // nemsarma: 6th day, 5th pasaran
  assert.equal(v.rows[4].rule, 'patsarpat');
});

test('selamatan: elapsed count, Gregorian mendak, all passed, today', () => {
  const e = exSelamatan({ death: '2026-10-04', convention: 'elapsed', mendak: 'javanese', from: '2026-10-11' }).values;
  assert.deepEqual(e.rows.map((r) => r.date), ['2026-10-07', '2026-10-11', '2026-11-13', '2027-01-12', '2027-09-23', '2028-09-11', '2029-06-30']);
  assert.deepEqual([e.nextEvent, e.daysUntil, e.rows[1].status, e.rows[1].rule], ['mitung', 0, 'today', null]);
  const g = exSelamatan({ death: '2024-02-29', convention: 'traditional', mendak: 'gregorian', from: '2024-03-01' }).values;
  assert.equal(g.rows[4].date, '2025-02-28');
  assert.equal(g.rows[5].date, '2026-02-28');
  assert.equal(g.rows[4].rule, null);
  const old = exSelamatan({ death: '2015-01-01', convention: 'traditional', mendak: 'javanese', from: '2027-01-15' }).values;
  assert.deepEqual([old.nextEvent, old.nextDate, old.daysUntil], ['allPassed', '2017-09-26', null]);
});

test('selamatan: bad input codes', () => {
  assert.deepEqual(code(exSelamatan, { death: 'x', from: '2027-01-01' }), ['invalid_date', 'death']);
  assert.deepEqual(code(exSelamatan, { death: '2026-10-04', convention: 'other', from: '2027-01-01' }), ['invalid_option', 'convention']);
});

// ---- 6. T9 ----------------------------------------------------------------------------------

test('t9: hello world', () => {
  const v = exT9({ mode: 'encode', text: 'Hello world' }).values;
  assert.equal(v.result, '43556096753');
  assert.equal(v.words, '43556 96753');
  assert.equal(v.multitap, '44 33 555 555 666 0 9 666 777 555 3');
  assert.equal(v.presses, 25); // 2+2+3+3+3 +1 + 1+3+3+3+1
  assert.equal(v.keys, 11);
  const x = exT9({ mode: 'encode', text: 'Café 2go! ✓' }).values;
  assert.equal(x.result, '223302461'); // c a f e, space, 2 g o !
  assert.equal(x.multitap, '222 2 333 33 0 2222 4 666 1111');
  assert.equal(x.skipped, '✓');
});

test('t9: digits back to text', () => {
  const m = exT9({ mode: 'decode', digits: '7777 33 33 0 999 666 88' }).values;
  assert.equal(m.result, 'SEE YOU');
  const h = exT9({ mode: 'decode', digits: '4433555 555666' }).values;
  assert.equal(h.result, 'HELLO');
  const t = exT9({ mode: 'decode', digits: '4663', keypad: 't9' }).values;
  assert.equal(t.result, '[ghi][mno][mno][def]');
  assert.equal(t.combinations, '81');
  assert.equal(t.reading, 'GND');
  assert.equal(exT9({ mode: 'decode', digits: '79', keypad: 't9' }).values.combinations, '16');
  assert.equal(exT9({ mode: 'decode', digits: '22222' }).values.result, 'A'); // a, b, c, 2, then a again
});

test('t9: bad input codes', () => {
  assert.deepEqual(code(exT9, { mode: 'encode', text: '  ' }), ['required', 'text']);
  assert.deepEqual(code(exT9, { mode: 'encode', text: '✓✓' }), ['invalid_text', 'text']);
  assert.deepEqual(code(exT9, { mode: 'decode', digits: '12a' }), ['invalid_text', 'digits']);
  assert.deepEqual(code(exT9, { mode: 'x' }), ['invalid_option', 'mode']);
});

// ---- 7. zodiac -------------------------------------------------------------------------------

test('zodiac: signs, cusps and the year boundary', () => {
  const v = exZodiac({ birth: '1995-08-10' }).values;
  assert.deepEqual([v.sign, v.element, v.modality, v.range, v.opposite, v.cusp], ['leo', 'fire', 'fixed', '23 Jul to 22 Aug', 'aquarius', null]);
  assert.deepEqual([exZodiac({ birth: '2001-03-21' }).values.sign, exZodiac({ birth: '2001-03-21' }).values.cusp], ['aries', 'pisces']);
  assert.deepEqual([exZodiac({ birth: '2001-03-20' }).values.sign, exZodiac({ birth: '2001-03-20' }).values.cusp], ['pisces', 'aries']);
  assert.equal(exZodiac({ birth: '1988-01-05' }).values.sign, 'capricorn');
  assert.equal(exZodiac({ birth: '1990-12-31' }).values.sign, 'capricorn');
  assert.deepEqual([exZodiac({ birth: '1990-12-22' }).values.sign, exZodiac({ birth: '1990-12-22' }).values.cusp], ['capricorn', 'sagittarius']);
  assert.equal(exZodiac({ birth: '1990-01-20' }).values.sign, 'aquarius');
  assert.equal(exZodiac({ birth: '2000-02-29' }).values.sign, 'pisces');
  assert.equal(exZodiac({ birth: '1990-11-21' }).values.sign, 'scorpio');
  assert.equal(v.rows.length, 12);
  assert.equal(v.rows[0].sign, 'aries');
  assert.equal(v.rows.find((r) => r.yours).sign, 'leo');
  assert.deepEqual(code(exZodiac, { birth: '1995-13-01' }), ['invalid_date', 'birth']);
});

// ---- 8. today's date --------------------------------------------------------------------------

test('today: 15 January 2027 in numbers and other calendars', () => {
  const v = exTodaysDate({ date: '2027-01-15' }).values;
  assert.deepEqual([v.weekday, v.dayOfYear, v.daysLeft, v.isoWeek, v.quarter, v.daysInYear, v.unixDay], ['fri', 15, 350, '2027-W02', 'Q1 2027', 365, 20833]);
  const cal = Object.fromEntries(v.rows.map((r) => [r.calendar, r.date]));
  assert.equal(cal.islamicCivil, '6 Shaban 1448 AH');
  assert.equal(cal.hebrew, '7 Shevat 5787 AM');
  assert.equal(cal.persian, '25 Dey 1405 AP');
  assert.equal(cal.japanese, 'Reiwa 9, 15 January');
  assert.equal(cal.buddhist, '15 January 2570 BE');
  assert.equal(cal.roc, 'Minguo 116, 15 January');
  assert.equal(cal.weton, 'Jumat Pahing');
  assert.match(cal.chinese, /^Day 8 of month 12, bing-wu year, year of the Horse$/);
});

test('today: leap day, year end, known calendar dates', () => {
  const l = exTodaysDate({ date: '2028-02-29' }).values;
  assert.deepEqual([l.dayOfYear, l.daysLeft, l.daysInYear, l.isoWeek], [60, 306, 366, '2028-W09']);
  const e = exTodaysDate({ date: '2026-12-31' }).values;
  assert.deepEqual([e.dayOfYear, e.daysLeft, e.isoWeek, e.quarter], [365, 0, '2026-W53', 'Q4 2026']);
  // Nowruz: 1 Farvardin 1403 was 20 March 2024; Lunar New Year 2024 was 10 February.
  const nowruz = Object.fromEntries(exCalendars('2024-03-20').map((r) => [r.calendar, r.date]));
  assert.equal(nowruz.persian, '1 Farvardin 1403 AP');
  assert.match(Object.fromEntries(exCalendars('2024-02-10').map((r) => [r.calendar, r.date])).chinese, /^Day 1 of month 1, jia-chen year, year of the Dragon$/);
  assert.equal(Object.fromEntries(exCalendars('2019-05-01').map((r) => [r.calendar, r.date])).japanese, 'Reiwa 1, 1 May');
  assert.deepEqual(code(exTodaysDate, { date: '1899-12-31' }), ['below_min', 'date']);
  assert.deepEqual(code(exTodaysDate, { date: '2101-01-01' }), ['above_max', 'date']);
});

// ---- 9. plywood --------------------------------------------------------------------------------

test('plywood: 16 x 12 ft floor in 4 x 8 sheets: 6, or 7 with 10% extra', () => {
  const v = exPlywood({ unit: 'us', surface: 'floor', length: 16, width: 12, openings: 0, sheet: '4x8', wastePct: 10, price: 32.5 }).values;
  assert.deepEqual([v.sheets, v.noWaste, v.extra, v.grid], [7, 6, 1, 6]); // 211.2 / 32 = 6.6
  assert.deepEqual(v.net, { n: 192, u: 'ft²' });
  assert.deepEqual(v.netAlt, { n: 17.84, u: 'm²' });
  assert.deepEqual(v.sheetArea, { n: 32, u: 'ft²' });
  assert.equal(v.cost, 227.5);
  assert.equal(exPlywood({ unit: 'us', length: 16, width: 12, wastePct: 10 }).values.cost, null);
});

test('plywood: metric wall with a window, roof on plan, sheet sizes', () => {
  const w = exPlywood({ unit: 'metric', surface: 'wall', length: 5, width: 2.5, openings: 1.5, sheet: '1250x2500', wastePct: 10 }).values;
  assert.deepEqual([w.sheets, w.noWaste], [4, 4]); // 11 x 1.1 = 12.1 / 3.125 = 3.87
  assert.deepEqual(w.net, { n: 11, u: 'm²' });
  const m = exPlywood({ unit: 'metric', length: 5, width: 3.6, sheet: '1220x2440', wastePct: 10 }).values;
  assert.equal(m.sheets, 7); // 19.8 / 2.9768 = 6.65
  const s = exPlywood({ unit: 'metric', length: 5, width: 3.6, sheet: '600x2400', wastePct: 0 }).values;
  assert.equal(s.sheets, 13); // 18 / 1.44 = 12.5
  const r = exPlywood({ unit: 'us', surface: 'roof', length: 30, width: 14, slope: 26.57, sheet: '4x8', wastePct: 10 }).values;
  assert.deepEqual(r.gross, { n: 469.59, u: 'ft²' }); // 420 / cos 26.57°
  assert.deepEqual([r.noWaste, r.sheets], [15, 17]);
  // slope only counts on a roof
  assert.equal(exPlywood({ unit: 'us', surface: 'floor', length: 30, width: 14, slope: 26.57 }).values.gross.n, 420);
});

test('plywood: bad input codes', () => {
  assert.deepEqual(code(exPlywood, { unit: 'us', length: 10, width: 10, openings: 100 }), ['above_max', 'openings']);
  assert.deepEqual(code(exPlywood, { unit: 'us', length: 0, width: 10 }), ['below_min', 'length']);
  assert.deepEqual(code(exPlywood, { unit: 'us', length: 10, width: 10, sheet: '5x10' }), ['invalid_option', 'sheet']);
  assert.deepEqual(code(exPlywood, { unit: 'us', length: 10, width: 10, wastePct: 60 }), ['above_max', 'wastePct']);
});

// ---- 10. board and batten ----------------------------------------------------------------------

const BB = { unit: 'us', mode: 'accent', wallWidth: 12, wallHeight: 8, batten: 2.5, gap: 16, board: 7.25, boardGap: 0.5, ends: true, rails: 0, stock: 8 };

test('board and batten: 12 ft wall, 2.5 in battens, 16 in target gives 9 battens 15.19 in apart', () => {
  const v = exBoardBatten(BB).values;
  assert.equal(v.count, 9); // (144 - 22.5) / 8 = 15.1875; 8 battens would give 17.71
  assert.deepEqual(v.gap, { n: 15.19, u: 'in' });
  assert.deepEqual(v.gapAlt, { n: 38.6, u: 'cm' });
  assert.deepEqual(v.spacing, { n: 17.69, u: 'in' });
  assert.deepEqual(v.battenLength, { n: 72, u: 'ft' });
  assert.equal(v.pieces, 9);
  assert.equal(v.rows[0].left, '0 in');
  assert.equal(v.rows[8].left, '141.5 in'); // the last batten ends at 144 in
});

test('board and batten: no end battens, rails, metric, siding', () => {
  const n = exBoardBatten({ ...BB, ends: false }).values;
  assert.equal(n.count, 7); // 8 gaps: (144 - 17.5) / 8 = 15.81; 6 battens would give 18.43
  assert.deepEqual(n.gap, { n: 15.81, u: 'in' });
  assert.equal(n.rows[0].left, '15.81 in');
  const m = exBoardBatten({ unit: 'metric', mode: 'accent', wallWidth: 3.6, wallHeight: 2.4, batten: 63, gap: 400, board: 184, boardGap: 12, ends: true, rails: 1, stock: 2.4 }).values;
  assert.equal(m.count, 9); // (3600 - 567) / 8 = 379.1 mm
  assert.deepEqual(m.gap, { n: 379.1, u: 'mm' });
  assert.deepEqual(m.battenLength, { n: 25.2, u: 'm' }); // 9 x 2.4 + 3.6
  assert.equal(m.pieces, 11); // 9 verticals + 3.6 / 2.4 -> 2
  const s = exBoardBatten({ ...BB, mode: 'siding', wallWidth: 20, wallHeight: 9, stock: 10 }).values;
  assert.deepEqual([s.boards, s.count], [31, 30]); // 240 / 7.75 = 30.97 -> 31 boards, 30 joints
  assert.deepEqual(s.lastBoard, { n: 7.25, u: 'in' });
  assert.deepEqual(s.spacing, { n: 7.75, u: 'in' });
  assert.equal(s.rows[0].center, '7.5 in'); // first joint: 7.25 + 0.25
  assert.deepEqual(s.battenLength, { n: 270, u: 'ft' });
  assert.deepEqual(s.boardLength, { n: 279, u: 'ft' });
  const cut = exBoardBatten({ ...BB, mode: 'siding', wallWidth: 10, board: 7.25, boardGap: 0.5 }).values;
  assert.deepEqual([cut.boards, cut.lastBoard], [16, { n: 3.75, u: 'in' }]); // 120 - 15 x 7.75
  assert.equal(exBoardBatten({ ...BB, wallHeight: 10, stock: 8 }).values.pieces, 18); // each 10 ft batten from two 8 ft pieces
});

test('board and batten: bad input codes', () => {
  assert.deepEqual(code(exBoardBatten, { ...BB, wallWidth: 1, batten: 7 }), ['above_max', 'batten']);
  assert.deepEqual(code(exBoardBatten, { ...BB, mode: 'siding', wallWidth: 1, board: 13 }), ['above_max', 'board']);
  assert.deepEqual(code(exBoardBatten, { ...BB, rails: 1.5 }), ['not_an_integer', 'rails']);
  assert.deepEqual(code(exBoardBatten, { ...BB, unit: 'yd' }), ['invalid_option', 'unit']);
});

// ---- every tool: defaults and examples run, answers match the engine ----------------------------

test('extras: defaults and examples run; answers quote the engine', () => {
  for (const t of TOOLS(cur)) {
    assert.equal(runEx(t.slug).ok, true, `${t.slug} defaults`);
    for (const e of t.examples) assert.equal(runEx(t.slug, e.id).ok, true, `${t.slug} ${e.id}`);
  }
  assert.equal(runEx('test-grade-calculator', 'points-40').values.letter, 'B-');
  assert.equal(runEx('selamatan-calculator', 'traditional', { from: '2026-12-16' }).values.nextDate, '2027-01-11');
  assert.equal(runEx('weton-calculator', 'proclamation').values.next, '1945-09-21');
  assert.equal(runEx('t9-text-converter', 't9-options').values.result, '[ghi][mno][mno][def]');
  assert.equal(runEx('plywood-calculator', 'roof').values.sheets, 17);
});
