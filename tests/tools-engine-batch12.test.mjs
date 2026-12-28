// Batch 12 engines: worked examples from each tool's answer text, reference
// values from the standards the tools cite, and the edges a reader can reach.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ringSize, cookingConvert, hijriDate, lunarCalendar, chineseZodiac, netWorth, paintNeeded, wallpaperRolls, hatSize, rmd, retirementAge, petAge } from '../lib/tools-engine/engines/batch12.js';

test('ring sizes: US 7 = UK N1/2 = EU 55 = IT 15 = JP 14, and back', () => {
  const r = ringSize({ system: 'us', size: '7' }).values;
  assert.deepEqual([r.uk, r.eu, r.it, r.jp, r.diameter], ['N\u00bd', 55, 15, 14, 17.4]);
  assert.equal(ringSize({ system: 'uk', size: 'N 1/2' }).values.us, 7);
  assert.equal(ringSize({ system: 'jp', size: '9' }).values.us, 5);
  assert.equal(ringSize({ system: 'diameter', size: '17,4' }).values.us, 7);
  assert.equal(ringSize({ system: 'eu', size: '62' }).values.uk, 'T\u00bd');
  assert.equal(ringSize({ system: 'us', size: '7' }).values.table.length, 5);
  assert.throws(() => ringSize({ system: 'uk', size: '7' }), /invalid_format/);
  assert.throws(() => ringSize({ system: 'us', size: '' }), /invalid_format/);
  assert.throws(() => ringSize({ system: 'us', size: '40' }), /above_max/);
});

test('grams to cups: flour, sugar, butter', () => {
  assert.equal(cookingConvert({ ingredient: 'flour', amount: 250, unit: 'g' }).values.usCups, 2);
  assert.equal(cookingConvert({ ingredient: 'sugar', amount: 1, unit: 'usCup' }).values.grams, 200);
  assert.equal(cookingConvert({ ingredient: 'sugar', amount: 100, unit: 'g' }).values.usCups, 0.5);
  assert.equal(cookingConvert({ ingredient: 'butter', amount: 2, unit: 'tbsp' }).values.grams, 28.4);
  assert.equal(cookingConvert({ ingredient: 'water', amount: 1, unit: 'metricCup' }).values.ml, 250);
  assert.throws(() => cookingConvert({ ingredient: 'gold', amount: 1, unit: 'g' }), /invalid_option/);
  assert.throws(() => cookingConvert({ ingredient: 'flour', amount: 0, unit: 'g' }), /below_min/);
});

test('Hijri: Umm al-Qura both ways, Ramadan 1448, and a 30th that does not exist', () => {
  const h = hijriDate({ mode: 'toHijri', date: '2026-12-18' }).values;
  assert.deepEqual([h.hijri, h.hMonthName, h.weekday], ['1448-07-09', 'rajab', 'friday']);
  assert.equal(h.months.length, 12);
  const g = hijriDate({ mode: 'toGregorian', hYear: 1448, hMonth: '9', hDay: 1 }).values;
  assert.equal(g.gregorian, '2027-02-08');
  assert.equal(g.ramadanStarts, '2027-02-08');
  for (const d of ['2000-01-01', '2024-03-11', '2050-06-30']) {
    const x = hijriDate({ mode: 'toHijri', date: d }).values;
    assert.equal(hijriDate({ mode: 'toGregorian', hYear: x.hYear, hMonth: String(x.hijri.slice(5, 7) * 1), hDay: x.hDay }).values.gregorian, d);
  }
  const short = hijriDate({ mode: 'toHijri', date: '2026-12-18' }).values.months.find((m) => m.days === 29);
  const idx = ['muharram', 'safar', 'rabiAwwal', 'rabiThani', 'jumadaUla', 'jumadaThani', 'rajab', 'shaban', 'ramadan', 'shawwal', 'dhuQadah', 'dhuHijjah'].indexOf(short.month) + 1;
  assert.throws(() => hijriDate({ mode: 'toGregorian', hYear: 1448, hMonth: String(idx), hDay: 30 }), /above_max/);
  assert.throws(() => hijriDate({ mode: 'toGregorian', hYear: 1600, hMonth: '1', hDay: 1 }), /above_max/);
});

test('lunar calendar: Chuseok, a leap month and the zodiac year', () => {
  assert.equal(lunarCalendar({ mode: 'toSolar', lYear: 1990, lMonth: '8', lDay: 15, calendar: 'korean' }).values.solar, '1990-10-03');
  assert.equal(lunarCalendar({ mode: 'toSolar', lYear: 2027, lMonth: '8', lDay: 15, calendar: 'chinese' }).values.solar, '2027-09-15');
  const leap = lunarCalendar({ mode: 'toLunar', date: '2023-03-25' }).values;
  assert.deepEqual([leap.lMonth, leap.isLeapMonth, leap.leapMonth, leap.animal], [2, 'yes', 2, 'rabbit']);
  assert.equal(lunarCalendar({ mode: 'toSolar', lYear: 2023, lMonth: '2', lDay: 4, leap: 'yes' }).values.solar, '2023-03-25');
  assert.throws(() => lunarCalendar({ mode: 'toSolar', lYear: 2024, lMonth: '2', lDay: 4, leap: 'yes' }), /invalid_option/);
  assert.equal(lunarCalendar({ mode: 'toLunar', date: '2026-02-17' }).values.lunar, '2026-01-01');
});

test('Chinese zodiac: the Lunar New Year decides January births', () => {
  const a = chineseZodiac({ birth: '1990-01-20' }).values;
  assert.deepEqual([a.animal, a.element, a.zodiacYear, a.beforeNewYear], ['snake', 'earth', 1989, 'yes']);
  const b = chineseZodiac({ birth: '2026-12-18' }).values;
  assert.deepEqual([b.animal, b.element, b.yinYang], ['horse', 'fire', 'yang']);
  assert.equal(chineseZodiac({ birth: '2000-03-01' }).values.animal, 'dragon');
});

test('net worth: the worked example', () => {
  const r = netWorth({ cash: 15000, investments: 40000, retirement: 60000, property: 350000, vehicles: 12000, otherAssets: 0, mortgage: 240000, loans: 15000, cards: 2000, otherDebts: 0 }).values;
  assert.deepEqual([r.netWorth, r.assets, r.debts, r.debtRatioPct], [220000, 477000, 257000, 53.9]);
  assert.equal(r.items.find((x) => x.item === 'mortgage').value, -240000);
  assert.equal(netWorth({ cash: 0, mortgage: 1000 }).values.debtRatioPct, null);
  assert.throws(() => netWorth({ cash: -1 }), /below_min/);
});

test('paint and wallpaper: the worked examples', () => {
  const p = paintNeeded({ unit: 'm', length: 4, width: 3.5, height: 2.5, doors: 1, windows: 1, coats: 2, coverage: 0 }).values;
  assert.deepEqual([p.areaM2, p.litres, p.cans25], [34.1, 6.8, 3]);
  assert.equal(paintNeeded({ unit: 'ft', length: 12, width: 12, height: 8, doors: 1, windows: 2, coats: 2, coverage: 0 }).values.gallonCans, 2);
  assert.equal(paintNeeded({ unit: 'm', length: 4, width: 3.5, height: 2.5, coats: 1, ceiling: 'yes', coverage: 10 }).values.areaM2, 51.5);
  assert.throws(() => paintNeeded({ unit: 'm', length: 1, width: 1, height: 1, doors: 5, coats: 2 }), /above_max/);
  const w = wallpaperRolls({ unit: 'm', length: 4, width: 3.5, height: 2.5, doors: 1, windows: 1, roll: 'eu', repeatCm: 0 }).values;
  assert.deepEqual([w.strips, w.stripsPerRoll, w.rolls, w.rollsSpare], [25, 3, 9, 10]);
  assert.equal(wallpaperRolls({ unit: 'm', length: 4, width: 3.5, height: 2.5, roll: 'custom', rollWidthCm: 100, rollLengthM: 10, repeatCm: 0 }).values.strips, 15);
  assert.throws(() => wallpaperRolls({ unit: 'm', length: 4, width: 4, height: 12, roll: 'eu' }), /above_max/);
});

test('hat sizes: 57 cm is US 7 1/8, UK 7, M', () => {
  const r = hatSize({ unit: 'cm', head: 57 }).values;
  assert.deepEqual([r.us, r.uk, r.letter, r.cm], ['7 1/8', '7', 'M', 57]);
  assert.equal(hatSize({ unit: 'cm', head: 60 }).values.us, '7 1/2');
  assert.throws(() => hatSize({ unit: 'cm', head: 30 }), /below_min/);
});

test('RMD: Uniform Lifetime Table, start ages 73 and 75', () => {
  const r = rmd({ birthYear: 1952, balance: 500000, year: 2027, growthPct: 5 }).values;
  assert.deepEqual([r.rmd, r.period, r.ageAtYearEnd, r.startAge, r.firstYear], [20325.2, 24.6, 75, 73, 2025]);
  assert.equal(r.rows.length, 15);
  assert.equal(r.rows[1].balance, round2((500000 - 20325.2) * 1.05));
  const later = rmd({ birthYear: 1962, balance: 400000, year: 2027, growthPct: 0 }).values;
  assert.deepEqual([later.rmd, later.startAge, later.firstYear, later.firstDeadline], [0, 75, 2037, '2038-04-01']);
  assert.equal(later.rows[0].rmd, round2(400000 / 24.6));
  assert.equal(rmd({ birthYear: 1920, balance: 100000, year: 2041, growthPct: 0 }).values.period, 2.0);
  assert.throws(() => rmd({ birthYear: 1952, balance: 1, year: 2020 }), /below_min/);
});
const round2 = (n) => Math.round(n * 100) / 100;

test('retirement ages: US, Germany and Poland', () => {
  const us = retirementAge({ country: 'us', birth: '1962-05-10', at: '2026-12-18' }).values;
  assert.deepEqual([us.reachDate, us.ageText, us.earliest], ['2029-05-10', [67, 0, 0], '2024-05-10']);
  assert.deepEqual(retirementAge({ country: 'us', birth: '1958-05-10' }).values.ageText, [66, 8, 0]);
  const de = retirementAge({ country: 'de', birth: '1962-05-10' }).values;
  assert.deepEqual([de.reachDate, de.pensionFrom, de.ageText], ['2029-01-10', '2029-02-01', [66, 8, 0]]);
  assert.deepEqual(retirementAge({ country: 'de', birth: '1950-01-15' }).values.ageText, [65, 4, 0]);
  assert.deepEqual(retirementAge({ country: 'de', birth: '1965-01-15' }).values.ageText, [67, 0, 0]);
  assert.equal(retirementAge({ country: 'pl', birth: '1970-09-01', sex: 'female' }).values.reachDate, '2030-09-01');
  assert.equal(retirementAge({ country: 'pl', birth: '1970-09-01', sex: 'male' }).values.reachDate, '2035-09-01');
  assert.equal(retirementAge({ country: 'us', birth: '1950-01-01', at: '2026-12-18' }).values.daysLeft, 0);
  assert.throws(() => retirementAge({ country: 'fr', birth: '1962-05-10' }), /invalid_option/);
});

test('pet ages: AVMA rule, epigenetic clock and cats', () => {
  const d = petAge({ species: 'dog', years: 5, months: 0 }).values;
  assert.deepEqual([d.human, d.epigenetic, d.times7], [39, 57, 35]);
  assert.equal(petAge({ species: 'dog', years: 0, months: 6 }).values.human, 8);
  assert.equal(petAge({ species: 'dog', years: 0, months: 6 }).values.epigenetic, null);
  assert.equal(petAge({ species: 'cat', years: 3, months: 0 }).values.human, 28);
  assert.throws(() => petAge({ species: 'dog', years: 0, months: 0 }), /below_min/);
});

test('pet ages: dog size sets the AAHA life stage from the McMillan 2024 median lifespans', async () => {
  const { DOG_MEDIAN_LIFESPAN } = await import('../lib/tools-engine/engines/batch12.js');
  // McMillan et al., Scientific Reports 2024: median survival of UK purebreds by size.
  assert.deepEqual(DOG_MEDIAN_LIFESPAN, { small: 12.7, medium: 12.5, large: 11.9 });
  const at = (years, months, size) => petAge({ species: 'dog', years, months, size }).values;
  // AAHA 2019: senior in the last 25% of the estimated lifespan: 9.525, 9.375 and 8.925 years.
  assert.deepEqual(['small', 'medium', 'large'].map((s) => at(5, 0, s).seniorFrom), [9.5, 9.4, 8.9]);
  assert.equal(at(9, 0, 'large').stage, 'senior');
  assert.equal(at(9, 0, 'medium').stage, 'mature');
  assert.equal(at(9, 4, 'medium').stage, 'mature');
  assert.equal(at(9, 5, 'medium').stage, 'senior');
  assert.equal(at(9, 6, 'small').stage, 'mature');
  assert.equal(at(9, 7, 'small').stage, 'senior');
  // Puppy until 9 months, young adult until 4 years (the ends of the AAHA ranges).
  assert.equal(at(0, 8, 'medium').stage, 'young');
  assert.equal(at(0, 9, 'medium').stage, 'adult');
  assert.equal(at(3, 11, 'medium').stage, 'adult');
  assert.equal(at(4, 0, 'medium').stage, 'mature');
  // The human years do not depend on the size: no veterinary conversion by size exists.
  assert.deepEqual(['small', 'medium', 'large'].map((s) => at(5, 0, s).human), [39, 39, 39]);
  assert.equal(petAge({ species: 'cat', years: 3 }).values.seniorFrom, null);
  assert.throws(() => petAge({ species: 'dog', years: 3, size: 'giant' }), /invalid_option/);
  const { PAGE_TOOLS } = await import('../lib/tools-engine/tools.js');
  const t = PAGE_TOOLS.find((x) => x.slug === 'dog-age-calculator');
  assert.deepEqual(t.inputs.find((f) => f.name === 'size').options.map((o) => o.value), ['small', 'medium', 'large']);
  assert.match(t.answer, /9\.5 years for a small breed, 9\.4 for a medium and 8\.9 for a large one/);
  assert.deepEqual(t.sources.map((s) => new URL(s.url).hostname), ['www.aaha.org', 'researchonline.ljmu.ac.uk']);
});

test('retirement age: Poland has no early pension date, and the page formats every value', async () => {
  const { formatValue } = await import('../lib/tools-engine/format.js');
  const v = retirementAge({ country: 'pl', birth: '1970-09-01', sex: 'female', at: '2026-12-18' }).values;
  assert.equal(v.earliest, null);
  assert.equal(v.reachDate, '2030-09-01');
  for (const k of ['reachDate', 'pensionFrom']) assert.match(formatValue('isoDate', v[k]), /2030/);
  assert.equal(formatValue('ymd', v.ageText), '60 years');
});

test('pet ages: the cat mode agrees with the cat age calculator', async () => {
  const { catHumanYears } = await import('../lib/tools-engine/families/life/engines.js');
  const kitten = petAge({ species: 'cat', years: 0, months: 6 }).values;
  assert.equal(kitten.human, 10);
  assert.equal(kitten.human, Math.round(catHumanYears(0.5)));
  assert.equal(petAge({ species: 'cat', years: 10, months: 6 }).values.stage, 'mature');
  assert.equal(petAge({ species: 'cat', years: 11, months: 0 }).values.stage, 'senior');
  assert.equal(petAge({ species: 'dog', years: 10, months: 6 }).values.stage, 'senior');
});

// Ages reached on the 1st of a month, on 1 January and at the end of a month
// (Social Security counts an age as reached the day before the birthday, German
// law completes it at the end of that day, and a shorter month ends early).
test('retirement age: births on the 1st, on 1 January and at the end of a month', async () => {
  const { retirementAge } = await import('../lib/tools-engine/engines/batch12.js');
  const v = (country, birth) => retirementAge({ country, birth, sex: 'female' }).values;
  assert.deepEqual([v('us', '1962-05-01').reachDate, v('us', '1962-05-01').pensionFrom], ['2029-04-30', '2029-04-01']);
  assert.deepEqual([v('us', '1962-05-10').reachDate, v('us', '1962-05-10').pensionFrom], ['2029-05-10', '2029-05-01']);
  const jan = v('us', '1960-01-01');
  assert.deepEqual([jan.ageYears, jan.ageMonths, jan.reachDate], [66, 10, '2026-10-31']);
  assert.equal(v('us', '1957-08-31').reachDate, '2024-02-29');
  assert.equal(v('us', '1958-08-31').reachDate, '2025-04-30');
  assert.deepEqual([v('de', '1958-03-01').reachDate, v('de', '1958-03-01').pensionFrom], ['2024-02-29', '2024-03-01']);
  assert.deepEqual([v('de', '1958-03-02').reachDate, v('de', '1958-03-02').pensionFrom], ['2024-03-02', '2024-04-01']);
  assert.deepEqual([v('de', '1962-05-10').reachDate, v('de', '1962-05-10').pensionFrom], ['2029-01-10', '2029-02-01']);
  assert.equal(v('pl', '1970-09-01').reachDate, '2030-09-01');
});
