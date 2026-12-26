// Regressions for the East Asian lunisolar calendar found by the compliance
// audit (December 2026): the ICU calendar data of the browser starts a few
// months a day off when the New Moon falls within minutes of midnight, and puts
// the leap month a month late in three years (lib/tools-engine/engines/lunisolar.js).
// The expected dates come from an independent recomputation (New Moons from
// Meeus, Astronomical Algorithms, chapter 49, checked against chapter 47 and
// VSOP87; principal solar terms from VSOP87), not from the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { lunarParts } from '../lib/tools-engine/engines/lunisolar.js';
import { exCalendars } from '../lib/tools-engine/families/extras/engines.js';

const attempt = (slug, input = {}) => {
  const t = engineToolBySlug(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-26', localZone: 'Europe/Bucharest' }), ...input });
};
const run = (slug, input) => {
  const r = attempt(slug, input);
  assert.ok(r.ok, `${slug} ${JSON.stringify(input)}: ${r.errorCode}`);
  return r.values;
};
const DAY = 86400000;
const day = (iso) => Date.parse(`${iso}T00:00:00Z`);
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const label = (p) => `${p.year}-${p.leap ? 'L' : ''}${p.month}/${p.day}`;
const pad = (n) => String(n).padStart(2, '0');
const icuLabel = (cal, t) => {
  const o = {};
  for (const x of new Intl.DateTimeFormat(`en-u-ca-${cal}`, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }).formatToParts(new Date(t))) o[x.type] = x.value;
  return `${o.relatedYear}-${/bis$/.test(o.month) ? 'L' : ''}${parseInt(o.month, 10)}/${Number(o.day)}`;
};

// Every month start the engine corrects: calendar, first day, lunar month,
// length of the month, last day of the month before. Local time of the New Moon
// (UTC+8 for China, UTC+9 for Korea) in the comment.
const STARTS = [
  ['chinese', '1954-02-03', '1954-1', 30, '1953-12/29'], // 23:55
  ['chinese', '1955-02-22', '1955-2', 30, '1955-1/29'], // 23:54
  ['chinese', '1999-01-17', '1998-12', 30, '1998-11/29'], // 23:46
  ['chinese', '2012-08-17', '2012-7', 30, '2012-6/29'], // 23:54
  ['chinese', '2018-11-08', '2018-10', 29, '2018-9/30'], // 00:02
  ['chinese', '2027-02-06', '2027-1', 30, '2026-12/29'], // 23:56
  ['chinese', '2030-02-03', '2030-1', 29, '2029-12/30'], // 00:07
  ['chinese', '2070-03-12', '2070-2', 30, '2070-1/29'], // 23:52
  ['dangi', '2017-02-26', '2017-2', 30, '2017-1/29'], // 23:58
  ['dangi', '2051-08-07', '2051-7', 29, '2051-6/30'], // 00:05
  ['dangi', '2051-11-03', '2051-10', 30, '2051-9/29'], // 23:59
];
// Chinese leap months that ICU puts one month late: year, leap month, its first
// day, first day of the month after it (a principal solar term 10 to 20 minutes
// after midnight on that day).
const LEAPS = [[1917, 2, '1917-03-23', '1917-04-21'], [1922, 5, '1922-06-25', '1922-07-24'], [1987, 6, '1987-07-26', '1987-08-24']];

test('Lunar New Year 2027: 6 February on the Chinese calendar (New Moon at 23:56 in Beijing), 7 February on the Korean one', () => {
  assert.equal(run('lunar-calendar-converter').newYear, '2027-02-06'); // default case, Chinese calendar
  assert.equal(run('lunar-calendar-converter', { calendar: 'korean' }).newYear, '2027-02-07');
  assert.equal(run('lunar-calendar-converter', { mode: 'toSolar', lYear: 2027, lMonth: '1', lDay: 1, leap: 'no', calendar: 'chinese' }).solar, '2027-02-06');
  assert.equal(run('lunar-calendar-converter', { mode: 'toSolar', lYear: 2027, lMonth: '1', lDay: 1, leap: 'no', calendar: 'korean' }).solar, '2027-02-07');
  const cn = run('lunar-calendar-converter', { mode: 'toLunar', date: '2027-02-06', calendar: 'chinese' });
  assert.deepEqual([cn.lunar, cn.animal, cn.newYear], ['2027-01-01', 'goat', '2027-02-06']);
  const ko = run('lunar-calendar-converter', { mode: 'toLunar', date: '2027-02-06', calendar: 'korean' });
  assert.deepEqual([ko.lunar, ko.animal], ['2026-12-30', 'horse']);
  // Mid-Autumn (Chuseok) 2027 is unchanged: 15 September on both calendars.
  assert.equal(run('lunar-calendar-converter', { mode: 'toSolar', lYear: 2027, lMonth: '8', lDay: 15, leap: 'no', calendar: 'chinese' }).solar, '2027-09-15');
  assert.equal(run('lunar-calendar-converter', { mode: 'toSolar', lYear: 2027, lMonth: '8', lDay: 15, leap: 'no', calendar: 'korean' }).solar, '2027-09-15');
});

test('Lunar New Year 1954 is 3 February: a birth that day is a Horse, the day before a Snake', () => {
  const z = run('chinese-zodiac-calculator', { birth: '1954-02-03' });
  assert.deepEqual([z.animal, z.element, z.zodiacYear, z.newYear, z.beforeNewYear], ['horse', 'wood', 1954, '1954-02-03', 'no']);
  const s = run('chinese-zodiac-calculator', { birth: '1954-02-02' });
  assert.deepEqual([s.animal, s.zodiacYear, s.beforeNewYear], ['snake', 1953, 'yes']);
  // The default case lists the Horse years with their New Year.
  assert.equal(run('chinese-zodiac-calculator').years.find((y) => y.year === 1954).newYear, '1954-02-03');
  // The other corrected New Years: 6 February 2027 and 3 February 2030.
  assert.deepEqual([run('chinese-zodiac-calculator', { birth: '2027-02-06' }).animal, run('chinese-zodiac-calculator', { birth: '2027-02-05' }).animal], ['goat', 'horse']);
  assert.deepEqual([run('chinese-zodiac-calculator', { birth: '2030-02-03' }).animal, run('chinese-zodiac-calculator', { birth: '2030-02-02' }).animal], ['dog', 'rooster']);
});

test('every corrected month start: day 1 on the astronomical date, in both directions and with the right lengths', () => {
  for (const [cal, first, month, len, before] of STARTS) {
    const where = `${cal} ${first}`;
    const t = day(first);
    assert.equal(label(lunarParts(cal, t)), `${month}/1`, where);
    assert.equal(label(lunarParts(cal, t - DAY)), before, `${where} day before`);
    assert.equal(label(lunarParts(cal, t + (len - 1) * DAY)), `${month}/${len}`, `${where} last day`);
    assert.equal(lunarParts(cal, t + len * DAY).day, 1, `${where} next month`);
    const [y, m] = month.split('-').map(Number);
    const calendar = cal === 'dangi' ? 'korean' : 'chinese';
    assert.equal(run('lunar-calendar-converter', { mode: 'toSolar', lYear: y, lMonth: String(m), lDay: 1, leap: 'no', calendar }).solar, first, where);
    assert.equal(run('lunar-calendar-converter', { mode: 'toLunar', date: first, calendar }).lunar, `${y}-${pad(m)}-01`, where);
    assert.equal(run('lunar-calendar-converter', { mode: 'toLunar', date: iso(t - DAY), calendar }).lunar.slice(-2), before.split('/')[1], `${where} day before`);
  }
});

test('leap months of 1917, 1922 and 1987 on the Chinese calendar follow the principal solar terms', () => {
  for (const [y, m, first, next] of LEAPS) {
    const v = run('lunar-calendar-converter', { mode: 'toSolar', lYear: y, lMonth: String(m), lDay: 1, leap: 'yes', calendar: 'chinese' });
    assert.deepEqual([v.solar, v.isLeapMonth, v.leapMonth], [first, 'yes', m], `${y}`);
    assert.equal(run('lunar-calendar-converter', { mode: 'toSolar', lYear: y, lMonth: String(m + 1), lDay: 1, leap: 'no', calendar: 'chinese' }).solar, next, `${y}`);
    const back = run('lunar-calendar-converter', { mode: 'toLunar', date: first, calendar: 'chinese' });
    assert.deepEqual([back.lunar, back.isLeapMonth, back.leapMonth], [`${y}-${pad(m)}-01`, 'yes', m], `${y}`);
    const r = attempt('lunar-calendar-converter', { mode: 'toSolar', lYear: y, lMonth: String(m + 1), lDay: 1, leap: 'yes', calendar: 'chinese' });
    assert.deepEqual([r.ok, r.errorCode, r.field], [false, 'invalid_option', 'leap'], `${y}: no leap month ${m + 1}`);
    // The Korean calendar already had these leap months right.
    assert.equal(run('lunar-calendar-converter', { mode: 'toLunar', date: first, calendar: 'korean' }).leapMonth, m, `${y} korean`);
  }
});

test('the corrections are exactly the listed months, and the calendars stay well formed from 1901 to 2100', () => {
  const expectedStarts = new Set(STARTS.map(([cal, first]) => `${cal} ${first}`));
  const expectedLabels = new Set(LEAPS.flatMap(([, , first, next]) => [`chinese ${first}`, `chinese ${next}`]));
  for (const cal of ['chinese', 'dangi']) {
    const years = new Map();
    let t = day('1901-02-19');
    while (t < day('2100-12-01')) {
      const p = lunarParts(cal, t);
      const where = `${cal} ${iso(t)}`;
      assert.equal(p.day, 1, where);
      const len = lunarParts(cal, t + 29 * DAY).day === 1 ? 29 : 30;
      assert.equal(lunarParts(cal, t + (len - 1) * DAY).day, len, where);
      assert.equal(lunarParts(cal, t + len * DAY).day, 1, where);
      // Where the engine differs from ICU, the month is one of the listed corrections.
      const icu = icuLabel(cal, t);
      if (icu.endsWith('/1')) {
        if (icu !== label(p)) assert.ok(expectedLabels.has(where), `${where}: ${icu} relabelled ${label(p)}`);
      } else assert.ok(expectedStarts.has(where), `${where}: ICU ${icu}, engine ${label(p)}`);
      if (p.month === 1 && !p.leap) assert.ok(iso(t).slice(5) >= '01-21' && iso(t).slice(5) <= '02-20', `${where} New Year`);
      if (!years.has(p.year)) years.set(p.year, []);
      years.get(p.year).push(p);
      t += len * DAY;
    }
    for (const [y, months] of years) {
      if (y < 1902 || y > 2099) continue;
      const leaps = months.filter((m) => m.leap);
      assert.ok(months.length === 12 + leaps.length && leaps.length <= 1, `${cal} ${y}: ${months.length} months`);
      assert.deepEqual(months.filter((m) => !m.leap).map((m) => m.month), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], `${cal} ${y}`);
      if (leaps.length) assert.equal(months[months.indexOf(leaps[0]) - 1].month, leaps[0].month, `${cal} ${y} leap`);
    }
  }
  for (const [cal, first] of STARTS) assert.notEqual(icuLabel(cal, day(first)).split('/')[1], '1', `${cal} ${first}: ICU fixed, the correction can go`);
});

test('kept as ICU gives them: months whose date depends on the time standard of the 1910s', () => {
  // The almanacs before 1929 used Beijing local time (UTC+7:45:40): Lunar New
  // Year 1916 was 3 February, which ICU gives, although UTC+8 would give the 4th.
  assert.equal(run('chinese-zodiac-calculator', { birth: '1916-02-03' }).newYear, '1916-02-03');
  assert.equal(run('lunar-calendar-converter', { mode: 'toLunar', date: '1914-11-17', calendar: 'chinese' }).lunar, '1914-10-01');
});

test("today's date shows the corrected Chinese date and cyclic year", () => {
  const chinese = (d) => exCalendars(d).find((r) => r.calendar === 'chinese').date;
  assert.equal(chinese('2027-02-05'), 'Day 29 of month 12, bing-wu year, year of the Horse');
  assert.equal(chinese('2027-02-06'), 'Day 1 of month 1, ding-wei year, year of the Goat');
  assert.equal(chinese('1954-02-03'), 'Day 1 of month 1, jia-wu year, year of the Horse');
  assert.equal(chinese('1987-07-26'), 'Day 1 of leap month 6, ding-mao year, year of the Rabbit');
  assert.equal(chinese('2018-11-07'), 'Day 30 of month 9, wu-xu year, year of the Dog');
});
