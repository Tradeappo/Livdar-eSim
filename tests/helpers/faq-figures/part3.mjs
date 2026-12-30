// Figure checks for part 3: every computed figure quoted in an answer is
// derived here from the engine, never copied as a literal.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeIndex, searchPlaces } from '../../../lib/tools-engine/places.js';

const places = placeIndex(JSON.parse(readFileSync(new URL('../../../public/toolkit/data/places.json', import.meta.url), 'utf8')));
const city = (q) => {
  const p = searchPlaces(places, q, { limit: 1, kinds: ['city'] })[0];
  assert.equal(p?.name, q, `place ${q}`);
  return p;
};
const ctx = { places, today: '2026-12-19' };
// 2027-05-02 -> "2 May 2027"; with weekday -> "Sunday 2 May 2027"
const d = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const dm = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const wd = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
const hm = (min) => `${Math.floor(min / 60)} h ${min % 60} min`;

export default function checks({ run, has, n, engineToolBySlug }) {
  const term = (slug, k) => engineToolBySlug(slug).terms[k];

  // age-calculator
  let v = run('age-calculator', { birth: '1990-06-15', at: '2026-12-17' });
  has('age-calculator', 0, `${v.years} years, ${v.months} months and ${v.days} days`);
  has('age-calculator', 1, `${n(v.totalDays)} days`, `${n(v.totalWeeks)} whole weeks`, `${n(v.totalMonths)} whole months`);
  v = run('age-calculator', { birth: '2000-02-29', at: '2027-02-28' });
  assert.deepEqual(v.ymd, [27, 0, 0]);
  assert.equal(run('age-calculator', { birth: '2000-02-29', at: '2027-02-27' }).years, 26);
  has('age-calculator', 2, `turns ${v.years} on 28 February 2027`, `birthday is in ${v.nextBirthday.slice(0, 4)}`);
  assert.equal(v.nextBirthday.slice(5), '02-29');

  // chinese-zodiac-calculator
  const zc = 'chinese-zodiac-calculator';
  v = run(zc, { birth: '1990-01-20' });
  const mid = run(zc, { birth: '1990-06-15' });
  assert.equal(v.beforeNewYear, 'yes');
  has(zc, 0, `Lunar New Year of ${d(mid.newYear)}`, `a ${term(zc, v.animal)} of the ${v.zodiacYear} lunar year, ${term(zc, v.element)} element, not a ${term(zc, mid.animal)}`);
  v = run(zc, { birth: '2026-03-01' });
  const early = run(zc, { birth: '2026-02-10' });
  has(zc, 1, `the ${term(zc, v.element)} ${term(zc, v.animal)}`, `on ${d(v.newYear)}`, `the ${term(zc, early.element)} ${term(zc, early.animal)} of ${early.zodiacYear}`);
  v = run(zc, { birth: '2000-03-01' });
  has(zc, 2, `a ${term(zc, v.element)} ${term(zc, v.animal)}, ${v.yinYang}`);

  // date-calculator
  v = run('date-calculator', { start: '2027-02-01', direction: 'add', amount: 90, unit: 'days' });
  has('date-calculator', 0, `${wd(v.date)} ${d(v.date)}`);
  v = run('date-calculator', { start: '2027-01-31', direction: 'add', amount: 1, unit: 'months' });
  has('date-calculator', 1, `is ${d(v.date)}`);
  v = run('date-calculator', { start: '2027-01-29', direction: 'add', amount: 10, unit: 'business' });
  has('date-calculator', 2, `${wd('2027-01-29')} 29 January 2027`, `is ${wd(v.date)} ${d(v.date)}`);

  // daylight-saving-time-dates
  const dst = 'daylight-saving-time-dates';
  v = run(dst, { zone: 'America/New_York', from: '2027-01-01' });
  let [a, b] = v.changes;
  has(dst, 0, `forward one hour on ${d(a.date)}, from ${a.at.time} to ${a.to.time}`, `back on ${d(b.date)}, from ${b.at.time} to ${b.to.time}`);
  v = run(dst, { zone: 'Europe/London', from: '2027-01-01' });
  [a, b] = v.changes;
  has(dst, 1, `forward on ${d(a.date)} at ${a.at.time}, to ${a.to.time}`, `back on ${d(b.date)} at ${b.at.time}, to ${b.to.time}`, `from ${v.offsetNow} to ${v.offsetAfter}`);
  v = run(dst, { zone: 'Asia/Tokyo', from: '2027-01-01' });
  assert.equal(v.changes.length, 0);
  has(dst, 2, v.offsetNow);

  // dew-point-calculator
  const dp = 'dew-point-calculator';
  v = run(dp, { mode: 'dew', unit: 'c', temperature: 25, humidity: 60 });
  has(dp, 0, `is ${v.dewPoint.n} °C`, `as ${term(dp, v.comfort).toLowerCase()}`);
  v = run(dp, { mode: 'dew', unit: 'c', temperature: 32, humidity: 75 });
  has(dp, 1, `is ${v.dewPoint.n} °C`, `as ${term(dp, v.comfort).toLowerCase()}`);
  v = run(dp, { mode: 'rh', unit: 'f', temperature: 85, dew: 70 });
  has(dp, 2, `is ${v.humidity}%`);

  // dog-age-calculator
  const dog = 'dog-age-calculator';
  v = run(dog, { species: 'dog', years: 5, months: 0 });
  const ten = run(dog, { species: 'dog', years: 10, months: 0 });
  has(dog, 0, `about ${v.human} in human years`, `10 year old dog about ${ten.human}`);
  has(dog, 1, `dog ${v.times7}`, `rule of thumb ${v.human}`, `about ${v.epigenetic}`);
  const small9 = run(dog, { species: 'dog', years: 9, months: 0, size: 'small' });
  const large9 = run(dog, { species: 'dog', years: 9, months: 0, size: 'large' });
  has(dog, 2, `from ${small9.seniorFrom} years for a small breed`, `${v.seniorFrom} for a medium`, `${large9.seniorFrom} for a large one`);
  assert.ok(large9.stage === 'senior' && small9.stage !== 'senior', 'dog-age-calculator FAQ 3: a 9 year old large dog is a senior, a small one is not');
  const cat = run(dog, { species: 'cat', years: 3, months: 0 });
  const kitten = run(dog, { species: 'cat', years: 0, months: 6 });
  const cat1 = run(dog, { species: 'cat', years: 1, months: 0 });
  const cat2 = run(dog, { species: 'cat', years: 2, months: 0 });
  has(dog, 3, `${cat1.human} human years at one`, `${cat2.human} at two`, `${cat.human - cat2.human} more a year`, `cat is about ${cat.human}`, `kitten about ${kitten.human}`);

  // driving-time-calculator
  const dt = 'driving-time-calculator';
  v = run(dt, { distance: 500, unit: 'km', speed: 85, breakEveryHours: 2, breakMinutes: 15 });
  has(dt, 0, `${hm(v.driving.minutes)} of driving`, `${v.breaks} breaks`, `${hm(v.total.minutes)} in all`);
  v = run(dt, { distance: 150, unit: 'km', speed: 85 });
  assert.equal(v.breaks, 0);
  has(dt, 1, `take ${hm(v.driving.minutes)} with no break`);

  // ev-range-calculator
  const ev = 'ev-range-calculator';
  v = run(ev, { batteryKwh: 60, socPct: 80, kwhPer100km: 17, reservePct: 10 });
  has(ev, 0, `leaves ${v.usable} kWh`, `about ${v.km} km, or ${v.miles} miles`);
  has(ev, 1, `about ${run(ev, { socPct: 100, reservePct: 0 }).km} km`);
  const hot = run(ev, { kwhPer100km: 22 });
  has(ev, 2, `the ${hot.usable} kWh`, `about ${hot.km} km`);

  // german-grade-points-converter
  const gg = 'german-grade-points-converter';
  v = run(gg, { mode: 'points', points: 11 });
  has(gg, 0, `a grade ${v.grade}, or ${v.decimal.toFixed(1)} as a decimal`);
  v = run(gg, { mode: 'points', points: 4 });
  assert.equal(v.status, 'deficit');
  const five = run(gg, { mode: 'points', points: 5 });
  assert.equal(five.status, 'pass');
  has(gg, 1, `are a ${v.grade}, or ${v.decimal} as`, `a ${five.grade}, count as passed`);
  const abi = (p) => run(gg, { mode: 'abitur', points: p }).grade;
  has(gg, 2, `600 points give ${abi(600)}`, `822 points give ${abi(822)}`, `823 points or more give ${abi(823)}`);
  assert.equal(abi(900), abi(823));

  // hijri-date-converter
  const hj = 'hijri-date-converter';
  const hd = (x) => `${x.hDay} ${term(hj, x.hMonthName)} ${x.hYear}`;
  has(hj, 0, `it is ${hd(run(hj, { mode: 'toHijri', date: '2026-12-18' }))}`, `it is ${hd(run(hj, { mode: 'toHijri', date: '2026-12-18', calendar: 'civil' }))}`);
  v = run(hj, { mode: 'toGregorian', date: '2026-12-19', hYear: 1448, hMonth: '9', hDay: 1 });
  const ram = v.months.find((m) => m.month === 'ramadan');
  const shw = run(hj, { mode: 'toGregorian', date: '2026-12-19', hYear: 1448, hMonth: '10', hDay: 1 });
  has(hj, 1, `on ${term(hj, v.weekday)} ${d(v.gregorian)} and has ${ram.days} days`, `1 Shawwal 1448 is ${d(shw.gregorian)}`);

  // itinerary-overlap-checker
  const io = 'itinerary-overlap-checker';
  v = run(io, {});
  const ov = v.rows.find((r) => r.kind === 'Overlap');
  const gap = v.rows.find((r) => r.kind === 'Gap');
  has(io, 0, `overlap by ${ov.minutes} minutes`);
  has(io, 2, `a gap of ${gap.minutes / 60} hours (${gap.minutes} minutes)`);
  const touch = run(io, { bookings: [{ label: 'Booking A', start: '2027-05-10T14:00', end: '2027-05-13T11:00' }, { label: 'Booking B', start: '2027-05-13T11:00', end: '2027-05-13T13:00' }] });
  assert.equal(touch.overlaps, 0);
  assert.equal(touch.rows.length, 0);

  // military-time-converter
  const mt = 'military-time-converter';
  const clk = (time) => run(mt, { time });
  has(mt, 0, `17:30 is ${clk('17:30').h12}`);
  has(mt, 1, `is ${clk('00:00').h12} and noon`, `is ${clk('12:00').h12}`, `00:45 is ${clk('00:45').h12}`);
  has(mt, 2, `07:05 is ${clk('07:05').military}`, `17:30 is ${clk('17:30').military}`, `23:59 is ${clk('23:59').military}`);

  // pace-calculator
  const pc = 'pace-calculator';
  const per = (s) => s.replace(/ ?\/(km|mi)$/, '');
  v = run(pc, { distance: 10, unit: 'km', time: '50:00' });
  has(pc, 0, `${per(v.paceKm)} per kilometre`, `${per(v.paceMi)} per mile`, `${v.kmh} km/h`);
  const mara = v.races.find((r) => r.race === 'marathon');
  has(pc, 1, `about ${mara.riegel}`, `against ${mara.samePace}`);
  v = run(pc, { distance: 26.2188, unit: 'mi', time: '3:59:59' });
  has(pc, 2, `${per(v.paceKm)} per kilometre or ${per(v.paceMi)} per mile`);
  has(pc, 3, `${per(run(pc, { distance: 10, unit: 'km', time: '1:05:00' }).paceKm)} per kilometre`);

  // prayer-times-calculator
  const pt = 'prayer-times-calculator';
  const pray = (c, date, method, extra = {}) => run(pt, { place: city(c), date, method, ...extra }, ctx);
  has(pt, 0, `Fajr at ${pray('London', '2027-03-01', 'mwl').fajr.time}`, `at ${pray('London', '2027-03-01', 'isna').fajr.time} with ISNA`);
  v = pray('Jakarta', '2026-12-18', 'kemenag');
  has(pt, 1, `Subuh at ${v.fajr.time}`, `Maghrib at ${v.maghrib.time}`);
  v = pray('London', '2027-02-08', 'mwl', { table: 'ramadan' });
  const [ih, im] = v.rows[0].imsak.split(':').map(Number);
  const [fh, fm] = v.rows[0].fajr.split(':').map(Number);
  assert.equal(fh * 60 + fm - (ih * 60 + im), 10);
  has(pt, 2, `begins on ${d(v.ramadanStarts)} and has ${v.ramadanDays} days`);
  has(pt, 3, `Asr at ${pray('Istanbul', '2027-03-01', 'mwl').asr.time} as standard`, `${pray('Istanbul', '2027-03-01', 'mwl', { asr: 'hanafi' }).asr.time} as Hanafi`);

  // road-trip-planner
  const rt = 'road-trip-planner';
  v = run(rt, { legs: [{ label: 'Stop A', km: 420 }, { label: 'Stop B', km: 310 }, { label: 'Stop C', km: 560 }], unit: 'km', speed: 80, maxHours: 6 });
  has(rt, 0, `about ${v.rows[0].km} km`, `${n(v.totalKm)} km in all`, `take ${v.days} driving days`, `about ${v.hours} hours`);
  v = run(rt, { legs: [{ label: 'Stop A', km: 900 }] });
  has(rt, 1, `takes ${v.days} days: ${v.rows[0].km} km on the first and ${v.rows[1].km} km`);

  // sleep-cycle-calculator
  const sc = 'sleep-cycle-calculator';
  const at = (rows, c) => rows.find((r) => r.cycles === c).time;
  v = run(sc, { mode: 'wakeAt', time: '06:30' });
  has(sc, 0, `(${v.bestHours} hours)`, `bedtime of ${v.best}`, `six cycles mean ${at(v.rows, 6)}`, `four cycles ${at(v.rows, 4)}`);
  v = run(sc, { mode: 'sleepAt', time: '23:00' });
  has(sc, 1, `${at(v.rows, 5)} after five`, `${at(v.rows, 4)} after four`, `${at(v.rows, 6)} after six`);
  has(sc, 2, `bedtime of ${run(sc, { mode: 'wakeAt', time: '06:30', cycleMin: 100 }).best}`);

  // speed-distance-time-calculator
  const sd = 'speed-distance-time-calculator';
  v = run(sd, { mode: 'time', unit: 'km', distance: 450, speed: 90 });
  const tb = (s) => v.table.find((r) => r.speed === s).minutes;
  has(sd, 0, `= ${v.minutes / 60} hours`, `take ${hm(tb(120))} at 120`, `and ${tb(5) / 60} hours at a walking`);
  v = run(sd, { mode: 'speed', unit: 'mi', distance: 300, hours: 4, minutes: 30 });
  has(sd, 1, `average of ${v.mph} mph`, `about ${v.kmh} km/h`, `${n(v.speed.n, 1)} mph`);
  v = run(sd, { mode: 'distance', unit: 'km', speed: 120, hours: 2, minutes: 15 });
  has(sd, 2, `= ${v.km} km`, `about ${v.mi} miles`);

  // sunrise-sunset-calculator
  const ss = 'sunrise-sunset-calculator';
  v = run(ss, { place: city('London'), date: '2027-06-21' }, ctx);
  has(ss, 0, `at ${v.sunrise.time} and sunset at ${v.sunset.time}`, `(${v.sunrise.offset})`, `${hm(v.daylightMinutes)} of daylight`);
  v = run(ss, { place: city('London'), date: '2026-12-21' }, ctx);
  has(ss, 1, `first light is at ${v.civilDawn.time}`, `sunrise at ${v.sunrise.time}`, `sunset at ${v.sunset.time}`, `last light at ${v.civilDusk.time}`);
  v = run(ss, { place: city('Lisbon'), date: '2026-12-21' }, ctx);
  has(ss, 2, `ends at ${v.goldenMorningEnd.time}`, `starts at ${v.goldenEveningStart.time}`, `sunset at ${v.sunset.time}`);

  // time-calculator
  const tc = 'time-calculator';
  v = run(tc, { a: '2:45:30', op: 'add', b: '1:20' });
  has(tc, 0, `is ${v.result}, or ${n(v.hours)} decimal`);
  v = run(tc, { a: '2:45', op: 'add', b: '7:50' });
  has(tc, 1, `is ${v.result}, or ${v.minutes} minutes`);
  v = run(tc, { a: '8', op: 'subtract', b: '1h 15m' });
  has(tc, 2, `is ${v.result}, or ${v.hours} decimal`, `${n(v.seconds / v.hours)}`);
  assert.equal(run(tc, { a: '1.5', op: 'add', b: '0' }).minutes, 90);
  v = run(tc, { a: '1:30', op: 'subtract', b: '2:00' });
  has(tc, 3, `minus ${-v.minutes} minutes`);

  // week-number
  const wk = 'week-number';
  v = run(wk, { date: '2026-12-19' });
  has(wk, 0, `ISO week ${v.week} of ${v.isoYear}`, v.label, `${wd(v.weekStart)} ${dm(v.weekStart)} to ${wd(v.weekEnd)} ${d(v.weekEnd)}`, `week ${v.usWeek} too`);
  v = run(wk, { date: '2027-01-01' });
  const w1 = run(wk, { date: '2027-01-04' });
  assert.equal(w1.week, 1);
  assert.equal(v.usWeek, 1);
  has(wk, 1, `week of ${d(v.weekStart)} to ${d(v.weekEnd)}, which is week ${v.week} of ${v.isoYear}`, `2027 starts on ${d(w1.weekStart)}`);
  has(wk, 2, `2026 has ${run(wk, { date: '2026-06-01' }).weeksInYear} ISO weeks and 2027 has ${w1.weeksInYear}`);
  has(wk, 3, `in ISO week ${w1.week} but in US week ${w1.usWeek}`);
}
