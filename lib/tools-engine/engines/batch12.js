// Batch 12 engines: international sizes (rings, hats), kitchen measures,
// the Hijri and East Asian lunar calendars, the Chinese zodiac, home
// decorating, net worth, US required minimum distributions, statutory
// retirement ages and pet ages. They compute in the page with no data source;
// the calendars use the Intl calendars built into every modern browser (the
// East Asian lunisolar one with the corrections of ./lunisolar.js).
//
// Pure functions: the same input always gives the same output. Each returns
// { values, assumptions } and throws EngineInputError(code, field) on input
// the formula cannot take.

import { EngineInputError } from '../core.js';
import { catHumanYears, catStage } from '../families/life/engines.js';
import { lunarParts } from './lunisolar.js';

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const parseDate = (s, field) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) throw new EngineInputError('invalid_date', field);
  return Date.UTC(+m[1], +m[2] - 1, +m[3]);
};

// ---- Ring sizes ----------------------------------------------------------------

// Every system is a function of the inner circumference in mm:
// ISO 8653 (EU, France, Germany) = circumference; diameter = circumference / pi;
// US and Canada: diameter = 0.458 in + 0.0325 in per size (11.633 mm + 0.8255 mm);
// UK, Ireland and Australia (BS 6820): A = 37.8 mm, 1.25 mm a letter;
// Italy, Spain and Switzerland = circumference - 40;
// Japan (JIS): diameter = 13 mm + 1/3 mm per size from size 1.
const UK_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const RING = {
  us: { to: (c) => (c / Math.PI - 11.6332) / 0.8255, from: (v) => Math.PI * (11.6332 + 0.8255 * v) },
  uk: { to: (c) => (c - 37.8) / 1.25, from: (v) => 37.8 + 1.25 * v },
  eu: { to: (c) => c, from: (v) => v },
  it: { to: (c) => c - 40, from: (v) => v + 40 },
  jp: { to: (c) => (c / Math.PI - 13) * 3 + 1, from: (v) => Math.PI * (13 + (v - 1) / 3) },
  diameter: { to: (c) => c / Math.PI, from: (v) => v * Math.PI },
};
const ukText = (idx) => {
  const h = Math.round(idx * 2) / 2;
  const whole = Math.floor(h); const halfStep = h - whole ? '\u00bd' : '';
  if (whole < 0) return '';
  return whole < 26 ? `${UK_LETTERS[whole]}${halfStep}` : `Z+${whole - 25}${halfStep}`;
};
function parseUk(text) {
  const t = String(text || '').trim().toUpperCase().replace(/\s+/g, '');
  const m = /^([A-Z])(?:\+(\d+))?(\u00bd|1\/2|\.5|,5)?$/.exec(t);
  if (!m) return null;
  return UK_LETTERS.indexOf(m[1]) + (m[2] ? Number(m[2]) : 0) + (m[3] ? 0.5 : 0);
}
const quarter = (n) => Math.round(n * 4) / 4;
const ringRow = (c) => ({
  circumference: round(c, 1), diameter: round(c / Math.PI, 1), us: quarter(RING.us.to(c)), uk: ukText(RING.uk.to(c)),
  eu: Math.round(c), it: Math.round(RING.it.to(c)), jp: Math.round(RING.jp.to(c)),
});
export function ringSize({ system, size }) {
  if (!RING[system]) throw new EngineInputError('invalid_option', 'system');
  let v;
  if (system === 'uk') {
    v = parseUk(size);
    if (v == null) throw new EngineInputError('invalid_format', 'size');
  } else {
    v = Number(String(size ?? '').trim().replace(',', '.'));
    if (!Number.isFinite(v) || String(size ?? '').trim() === '') throw new EngineInputError('invalid_format', 'size');
  }
  const c = RING[system].from(v);
  if (!(c >= 38)) throw new EngineInputError('below_min', 'size');
  if (!(c <= 76)) throw new EngineInputError('above_max', 'size');
  const row = ringRow(c);
  const usNow = RING.us.to(c);
  const table = [-1, -0.5, 0, 0.5, 1].map((d) => ringRow(RING.us.from(quarter(usNow) + d)));
  return {
    values: { ...row, table },
    assumptions: ['Sizes from the inner circumference: ISO 8653 for EU sizes, the US and UK standards for their scales, JIS for Japan. Wide bands fit tighter: many jewellers suggest a quarter to a half size up for bands over 6 mm.'],
  };
}

// ---- Kitchen measures ----------------------------------------------------------

// Grams per US cup (236.588 ml) for common ingredients, the values most
// recipe publishers and the USDA FoodData Central list. Flour and sugar vary
// with how the cup is filled; weighing is the reliable way.
const G_PER_CUP = {
  water: 236.6, milk: 244, flour: 125, breadFlour: 130, sugar: 200, brownSugar: 220, powderedSugar: 120,
  butter: 227, oil: 218, honey: 340, rice: 185, oats: 90, cocoa: 86, salt: 292, almondFlour: 96,
};
// US customary: 1 cup = 16 tablespoons = 48 teaspoons = 8 fluid ounces.
const ML = { usCup: 236.5882365, metricCup: 250, ukCup: 284.130625, tbsp: 236.5882365 / 16, tsp: 236.5882365 / 48, ml: 1, flOz: 29.5735295625 };
// Float noise off before rounding, so an exact half rounds up like any other
// (2 tablespoons are 0.125 US cup, computed as 0.12499999999999999: 0.13, not 0.12).
const roundClean = (x, places) => round(Number(x.toPrecision(12)), places);
export function cookingConvert({ ingredient, amount, unit }) {
  const gpc = G_PER_CUP[ingredient];
  if (!gpc) throw new EngineInputError('invalid_option', 'ingredient');
  if (!(amount > 0)) throw new EngineInputError('below_min', 'amount');
  const gPerMl = gpc / ML.usCup;
  let grams;
  if (unit === 'g') grams = amount;
  else if (unit === 'oz') grams = amount * 28.349523125;
  else if (unit === 'kg') grams = amount * 1000;
  else if (unit === 'lb') grams = amount * 453.59237;
  else if (ML[unit]) grams = amount * ML[unit] * gPerMl;
  else throw new EngineInputError('invalid_option', 'unit');
  if (grams > 1e7) throw new EngineInputError('above_max', 'amount');
  const ml = grams / gPerMl;
  const table = Object.keys(G_PER_CUP).map((k) => ({ ingredient: k, gramsPerCup: G_PER_CUP[k], gramsPerTbsp: round(G_PER_CUP[k] / 16, 1) }));
  return {
    values: {
      grams: roundClean(grams, 1), ounces: roundClean(grams / 28.349523125, 2), usCups: roundClean(ml / ML.usCup, 2), metricCups: roundClean(ml / ML.metricCup, 2),
      tbsp: roundClean(ml / ML.tbsp, 1), tsp: roundClean(ml / ML.tsp, 1), ml: roundClean(ml, 0), table,
    },
    assumptions: ['Typical weights per US cup (236.6 ml); a metric cup is 250 ml. Spooned and levelled flour; a scooped cup can weigh 20% more.'],
  };
}

// ---- Calendars through Intl ----------------------------------------------------

const fmtCache = new Map();
const parts = (cal, t) => {
  let f = fmtCache.get(cal);
  if (!f) { f = new Intl.DateTimeFormat(`en-u-ca-${cal}`, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }); fmtCache.set(cal, f); }
  const o = {};
  for (const p of f.formatToParts(new Date(t))) o[p.type] = p.value;
  const leap = /bis$/.test(o.month || '');
  return { year: Number(o.relatedYear || o.year), month: parseInt(o.month, 10), leap, day: Number(o.day) };
};
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const HIJRI_MONTHS = ['muharram', 'safar', 'rabiAwwal', 'rabiThani', 'jumadaUla', 'jumadaThani', 'rajab', 'shaban', 'ramadan', 'shawwal', 'dhuQadah', 'dhuHijjah'];
const HIJRI_CAL = { umalqura: 'islamic-umalqura', civil: 'islamic-civil' };

// Gregorian date of a Hijri date: start from the arithmetic estimate (the
// Hijri year is about 354.367 days, epoch 16 July 622 Julian, 19 July
// proleptic Gregorian) and search the days
// around it for the same year, month and day in the chosen calendar.
function hijriToTime(cal, y, m, d) {
  const guess = Date.UTC(622, 6, 19) + Math.round((y - 1) * 354.36707 + (m - 1) * 29.530589 + (d - 1)) * DAY;
  for (let k = 0; k <= 20; k += 1) {
    for (const s of k ? [k, -k] : [0]) {
      const t = guess + s * DAY; const p = parts(cal, t);
      if (p.year === y && p.month === m && p.day === d) return t;
    }
  }
  return null;
}
const hijriMonthStart = (cal, y, m) => hijriToTime(cal, y, m, 1);
export function hijriDate({ mode, date, hYear, hMonth: hm, hDay, calendar = 'umalqura' }) {
  const hMonth = Number(hm);
  const cal = HIJRI_CAL[calendar];
  if (!cal) throw new EngineInputError('invalid_option', 'calendar');
  let t;
  if (mode === 'toHijri') {
    t = parseDate(date, 'date');
    if (t < Date.UTC(1900, 0, 1)) throw new EngineInputError('below_min', 'date');
    // Up to the last day of 1500 AH, the end of the range the reverse direction accepts.
    if (t > Date.UTC(2077, 11, 31) || parts(cal, t).year > 1500) throw new EngineInputError('above_max', 'date');
  } else if (mode === 'toGregorian') {
    if (!(hYear >= 1318)) throw new EngineInputError('below_min', 'hYear');
    if (!(hYear <= 1500)) throw new EngineInputError('above_max', 'hYear');
    if (!(hMonth >= 1 && hMonth <= 12)) throw new EngineInputError('invalid_option', 'hMonth');
    if (!(hDay >= 1)) throw new EngineInputError('below_min', 'hDay');
    if (!(hDay <= 30)) throw new EngineInputError('above_max', 'hDay');
    t = hijriToTime(cal, hYear, hMonth, hDay);
    if (t == null) throw new EngineInputError('above_max', 'hDay'); // day 30 of a 29 day month
  } else throw new EngineInputError('invalid_option', 'mode');
  const p = parts(cal, t);
  const months = [];
  for (let m = 1; m <= 12; m += 1) {
    const s = hijriMonthStart(cal, p.year, m);
    const e = m < 12 ? hijriMonthStart(cal, p.year, m + 1) : hijriMonthStart(cal, p.year + 1, 1);
    months.push({ month: HIJRI_MONTHS[m - 1], starts: s == null ? null : iso(s), days: s == null || e == null ? null : Math.round((e - s) / DAY) });
  }
  const ram = hijriMonthStart(cal, p.year, 9);
  return {
    values: {
      gregorian: iso(t), weekday: WEEKDAYS[new Date(t).getUTCDay()], hijri: `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`,
      hDay: p.day, hMonthName: HIJRI_MONTHS[p.month - 1], hYear: p.year, ramadanStarts: ram == null ? null : iso(ram), months,
    },
    assumptions: ['Umm al-Qura is the official calendar of Saudi Arabia; the tabular (civil) calendar is a fixed arithmetic rule. Many countries start a month on a local Moon sighting, which can be a day later.'],
  };
}

// East Asian lunisolar calendar (Chinese, or the Korean dangi calendar): a
// year of 12 or 13 months, a leap month repeating the month before it. Dates
// come from lunarParts (ICU, corrected where its astronomy puts a New Moon or a
// solar term on the wrong day: see ./lunisolar.js).
const LUNAR_CAL = { chinese: 'chinese', korean: 'dangi' };
const ANIMALS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'];
const ELEMENTS = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
const animalOf = (y) => ANIMALS[(((y - 4) % 12) + 12) % 12];
const elementOf = (y) => ELEMENTS[(((y - 4) % 10) + 10) % 10];
function lunarNewYear(cal, y) {
  for (let t = Date.UTC(y, 0, 15); t <= Date.UTC(y, 1, 25); t += DAY) {
    const p = lunarParts(cal, t);
    if (p.year === y && p.month === 1 && !p.leap && p.day === 1) return t;
  }
  return null;
}
export function lunarCalendar({ mode, date, lYear, lMonth: lm, lDay, leap = 'no', calendar = 'chinese' }) {
  const lMonth = Number(lm);
  const cal = LUNAR_CAL[calendar];
  if (!cal) throw new EngineInputError('invalid_option', 'calendar');
  let t;
  if (mode === 'toLunar') {
    t = parseDate(date, 'date');
    if (t < Date.UTC(1901, 1, 19)) throw new EngineInputError('below_min', 'date');
    if (t > Date.UTC(2099, 11, 31)) throw new EngineInputError('above_max', 'date');
  } else if (mode === 'toSolar') {
    if (!(lYear >= 1901)) throw new EngineInputError('below_min', 'lYear');
    if (!(lYear <= 2099)) throw new EngineInputError('above_max', 'lYear');
    if (!(lMonth >= 1 && lMonth <= 12)) throw new EngineInputError('invalid_option', 'lMonth');
    if (!(lDay >= 1)) throw new EngineInputError('below_min', 'lDay');
    if (!(lDay <= 30)) throw new EngineInputError('above_max', 'lDay');
    const wantLeap = leap === 'yes';
    const start = lunarNewYear(cal, lYear);
    t = null;
    for (let x = start + (lMonth - 1) * 29 * DAY; x <= start + 400 * DAY; x += DAY) {
      const p = lunarParts(cal, x);
      if (p.year !== lYear) break;
      if (p.month === lMonth && p.leap === wantLeap && p.day === lDay) { t = x; break; }
    }
    if (t == null) throw new EngineInputError(wantLeap ? 'invalid_option' : 'above_max', wantLeap ? 'leap' : 'lDay');
  } else throw new EngineInputError('invalid_option', 'mode');
  const p = lunarParts(cal, t);
  const ny = lunarNewYear(cal, p.year);
  const nextNy = lunarNewYear(cal, p.year + 1);
  let leapMonth = null;
  for (let x = ny; x < nextNy; x += 27 * DAY) { const q = lunarParts(cal, x); if (q.leap) { leapMonth = q.month; break; } }
  return {
    values: {
      solar: iso(t), weekday: WEEKDAYS[new Date(t).getUTCDay()], lunar: `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`,
      lYear: p.year, lMonth: p.month, lDay: p.day, isLeapMonth: p.leap ? 'yes' : 'no', animal: animalOf(p.year), element: elementOf(p.year),
      newYear: iso(ny), nextNewYear: iso(nextNy), leapMonth: leapMonth == null ? null : leapMonth,
    },
    assumptions: ['The Chinese calendar is computed for UTC+8, China Standard Time on the meridian of 120 degrees east, and the Korean calendar for UTC+9, Korea Standard Time on the meridian of 135 degrees east (UTC+8 before 1912), so in a few years a month starts a day apart.'],
  };
}

// The Chinese zodiac animal and element of a birth date. The zodiac year
// starts on the Lunar New Year (between 21 January and 20 February), not on
// 1 January.
export function chineseZodiac({ birth }) {
  const t = parseDate(birth, 'birth');
  if (t < Date.UTC(1901, 1, 19)) throw new EngineInputError('below_min', 'birth');
  if (t > Date.UTC(2099, 11, 31)) throw new EngineInputError('above_max', 'birth');
  const y = lunarParts('chinese', t).year;
  const ny = lunarNewYear('chinese', y);
  const gy = new Date(t).getUTCFullYear();
  const years = [];
  for (let k = -3; k <= 3; k += 1) { const yy = y + 12 * k; if (yy >= 1901 && yy <= 2098) years.push({ year: yy, newYear: iso(lunarNewYear('chinese', yy)), element: elementOf(yy) }); }
  return {
    values: {
      animal: animalOf(y), element: elementOf(y), yinYang: (y - 4) % 2 === 0 ? 'yang' : 'yin', zodiacYear: y, newYear: iso(ny),
      beforeNewYear: y < gy ? 'yes' : 'no', years,
    },
    assumptions: ['Animal = (lunar year - 4) mod 12 from the Rat; element from the heavenly stem, (lunar year - 4) mod 10, two years each from Wood. Dates from the Chinese calendar computed for Beijing.'],
  };
}

// ---- Home decorating -----------------------------------------------------------

const FT = 0.3048;
// Paint for the walls (and optionally the ceiling) of a room, after taking off
// doors (about 1.9 m2 or 20 sq ft each) and windows (about 1.5 m2 or 15 sq ft).
export function paintNeeded({ unit = 'm', length, width, height, doors = 0, windows = 0, coats = 2, coverage, ceiling = 'no' }) {
  const k = { m: 1, ft: FT }[unit];
  if (!k) throw new EngineInputError('invalid_option', 'unit');
  for (const [v, n] of [[length, 'length'], [width, 'width'], [height, 'height']]) if (!(v > 0)) throw new EngineInputError('below_min', n);
  if (!(coats >= 1)) throw new EngineInputError('below_min', 'coats');
  const L = length * k; const W = width * k; const H = height * k;
  const gross = 2 * (L + W) * H;
  // Metric rooms take off 1.9 m2 a door and 1.5 m2 a window; rooms in feet take
  // off the 20 and 15 sq ft the method states.
  const openings = unit === 'm' ? doors * 1.9 + windows * 1.5 : (doors * 20 + windows * 15) * FT * FT;
  const walls = gross - openings;
  if (!(walls > 0)) throw new EngineInputError('above_max', 'windows');
  const ceil = ceiling === 'yes' ? L * W : 0;
  const area = walls + ceil;
  const cov = coverage > 0 ? coverage : (unit === 'm' ? 10 : 350);
  const covM2PerL = unit === 'm' ? cov : (cov * FT * FT) / 3.785411784; // sq ft per US gallon to m2 per litre
  const litres = (area * coats) / covM2PerL;
  const gallons = litres / 3.785411784;
  return {
    values: {
      litres: round(litres, 1), gallons: round(gallons, 2), areaM2: round(area, 1), areaFt2: round(area / (FT * FT), 0), wallsM2: round(walls, 1),
      cans25: Math.ceil(litres / 2.5), cans5: Math.ceil(litres / 5), gallonCans: Math.ceil(gallons), quarts: Math.ceil(gallons * 4),
    },
    assumptions: [`Coverage ${cov} ${unit === 'm' ? 'm2 per litre' : 'sq ft per US gallon'} a coat, the figure most wall paint tins print. Rough, porous or dark walls take more.`],
  };
}

// Rolls of wallpaper: strips of the wall height plus the pattern repeat and
// 10 cm to trim, cut from each roll; strips to go round the room, less the
// width of doors and windows.
const ROLLS = { eu: [0.53, 10.05], us: [0.52, 10.06], wide: [0.7, 10.05] };
export function wallpaperRolls({ unit = 'm', length, width, height, doors = 0, windows = 0, roll = 'eu', rollWidthCm, rollLengthM, repeatCm = 0 }) {
  const k = { m: 1, ft: FT }[unit];
  if (!k) throw new EngineInputError('invalid_option', 'unit');
  for (const [v, n] of [[length, 'length'], [width, 'width'], [height, 'height']]) if (!(v > 0)) throw new EngineInputError('below_min', n);
  const [rw, rl] = roll === 'custom' ? [rollWidthCm / 100, rollLengthM] : ROLLS[roll] || [];
  if (!rw) throw new EngineInputError(roll === 'custom' ? 'below_min' : 'invalid_option', roll === 'custom' ? 'rollWidthCm' : 'roll');
  if (!(rl > 0)) throw new EngineInputError('below_min', 'rollLengthM');
  if (repeatCm < 0) throw new EngineInputError('below_min', 'repeatCm');
  const H = height * k;
  const perimeter = 2 * (length + width) * k - doors * 0.9 - windows * 1.2;
  if (!(perimeter > 0)) throw new EngineInputError('above_max', 'windows');
  const strip = H + repeatCm / 100 + 0.1;
  const stripsPerRoll = Math.floor(rl / strip);
  if (stripsPerRoll < 1) throw new EngineInputError('above_max', 'height');
  const strips = Math.ceil(perimeter / rw);
  const rolls = Math.ceil(strips / stripsPerRoll);
  return {
    values: {
      rolls, rollsSpare: Math.ceil(rolls * 1.1), strips, stripsPerRoll, stripLengthM: round(strip, 2),
      wallAreaM2: round(perimeter * H, 1), rollAreaM2: round(rw * rl, 2),
    },
    assumptions: ['Doors count as 0.9 m and windows as 1.2 m of wall width; the paper above and below them is not counted, which is part of the spare roll most decorators buy. Buy every roll from the same batch.'],
  };
}

// ---- Hat sizes -----------------------------------------------------------------

// Hat sizes from the head circumference: metric (EU) = circumference in cm;
// US fitted = circumference in inches / pi, to the nearest 1/8; UK = US - 1/8;
// letter sizes as most makers group them, 2 cm a size from S = 55 to 56 cm.
const EIGHTHS = ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'];
const eighthText = (v) => { const e = Math.round(v * 8); const w = Math.floor(e / 8); const r = e % 8; return r ? `${w} ${EIGHTHS[r]}` : String(w); };
const LETTERS = [[53, 'XXS'], [54, 'XS'], [56, 'S'], [58, 'M'], [60, 'L'], [62, 'XL'], [64, 'XXL'], [66, '3XL']];
const letterOf = (cm) => { const r = Math.round(cm); for (const [up, l] of LETTERS) if (r <= up) return l; return '4XL'; };
const hatRow = (cm) => { const inch = cm / 2.54; const us = inch / Math.PI; return { cm: Math.round(cm), inches: round(inch, 2), us: eighthText(us), uk: eighthText(us - 0.125), letter: letterOf(cm) }; };
export function hatSize({ unit = 'cm', head }) {
  const k = { cm: 1, in: 2.54 }[unit];
  if (!k) throw new EngineInputError('invalid_option', 'unit');
  const cm = head * k;
  if (!(cm >= 40)) throw new EngineInputError('below_min', 'head');
  if (!(cm <= 70)) throw new EngineInputError('above_max', 'head');
  const table = [-2, -1, 0, 1, 2].map((d) => hatRow(Math.round(cm) + d));
  return { values: { ...hatRow(cm), table }, assumptions: ['Measure around the head about 1 cm above the eyebrows and ears. Between two sizes, take the larger: a hat can be made smaller with sizing tape.'] };
}

// ---- Net worth -----------------------------------------------------------------

export function netWorth(input) {
  const A = ['cash', 'investments', 'retirement', 'property', 'vehicles', 'otherAssets'];
  const D = ['mortgage', 'loans', 'cards', 'otherDebts'];
  for (const k of [...A, ...D]) if ((input[k] ?? 0) < 0) throw new EngineInputError('below_min', k);
  const assets = A.reduce((s, k) => s + (input[k] || 0), 0);
  const debts = D.reduce((s, k) => s + (input[k] || 0), 0);
  const liquid = (input.cash || 0) + (input.investments || 0);
  return {
    values: {
      netWorth: round(assets - debts), assets: round(assets), debts: round(debts), liquid: round(liquid),
      debtRatioPct: assets > 0 ? round((debts / assets) * 100, 1) : null,
      items: [...A, ...D].filter((k) => (input[k] || 0) > 0).map((k) => ({ item: k, value: D.includes(k) ? -round(input[k]) : round(input[k]), sharePct: assets > 0 ? round(((input[k] || 0) / assets) * 100, 1) : null })),
    },
  };
}

// ---- Required minimum distributions (US) -----------------------------------------

// IRS Uniform Lifetime Table (Treas. Reg. 1.401(a)(9)-9, in force since 2022),
// distribution period by age at the end of the year.
const ULT = {
  72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8,
  85: 16.0, 86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3,
  99: 6.8, 100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2, 104: 4.9, 105: 4.6, 106: 4.3, 107: 4.1, 108: 3.9, 109: 3.7, 110: 3.5, 111: 3.4,
  112: 3.3, 113: 3.1, 114: 3.0, 115: 2.9, 116: 2.8, 117: 2.7, 118: 2.5, 119: 2.3,
};
const period = (age) => (age >= 120 ? 2.0 : ULT[age]);
// SECURE 2.0 Act: RMDs start at 73 for people born 1951 to 1959 and at 75 for
// people born in 1960 or later; earlier birth years started at 72 or 70 1/2.
const startAge = (by) => (by >= 1960 ? 75 : by >= 1951 ? 73 : 72);
export function rmd({ birthYear, balance, year, growthPct = 5 }) {
  if (!(birthYear >= 1920)) throw new EngineInputError('below_min', 'birthYear');
  if (!(birthYear <= 2010)) throw new EngineInputError('above_max', 'birthYear');
  if (!(balance >= 0)) throw new EngineInputError('below_min', 'balance');
  if (!(year >= 2023 && year <= 2100)) throw new EngineInputError(year < 2023 ? 'below_min' : 'above_max', 'year');
  if (growthPct < -50 || growthPct > 30) throw new EngineInputError(growthPct < -50 ? 'below_min' : 'above_max', 'growthPct');
  const first = birthYear + startAge(birthYear);
  const age = year - birthYear;
  const due = age >= startAge(birthYear);
  const g = 1 + growthPct / 100;
  // The balance entered is the one on 31 December before the year chosen;
  // before the first RMD year it grows untouched.
  let bal = due ? balance : balance * g ** (first - year);
  const rows = [];
  for (let y = due ? year : first, k = 0; k < 15; y += 1, k += 1) {
    const a = y - birthYear; const p = period(a); const r = bal / p;
    rows.push({ year: y, age: a, period: p, balance: round(bal), rmd: round(r) });
    bal = (bal - r) * g;
  }
  const now = due ? rows[0] : null;
  return {
    values: {
      rmd: now ? now.rmd : 0, period: now ? now.period : null, ageAtYearEnd: age, startAge: startAge(birthYear), firstYear: first,
      firstDeadline: `${first + 1}-04-01`, ratePct: now ? round(100 / now.period, 2) : null, rows,
      bars: rows.map((r) => ({ label: String(r.year), value: r.rmd })),
    },
    assumptions: [`RMD = the balance on 31 December of the year before / the Uniform Lifetime Table period for your age at the end of the year. Later years assume ${growthPct}% growth a year after each withdrawal.`],
  };
}

// ---- Statutory retirement age ----------------------------------------------------

// US Social Security full retirement age by birth year (Social Security Amendments
// of 1983); Germany Regelaltersgrenze (SGB VI section 235); Poland powszechny
// wiek emerytalny since 1 October 2017 (60 for women, 65 for men).
function retireAgeMonths(country, by, sex) {
  if (country === 'us') {
    if (by <= 1937) return 65 * 12;
    if (by <= 1942) return 65 * 12 + 2 * (by - 1937);
    if (by <= 1954) return 66 * 12;
    if (by <= 1959) return 66 * 12 + 2 * (by - 1954);
    return 67 * 12;
  }
  if (country === 'de') {
    if (by <= 1946) return 65 * 12;
    if (by <= 1958) return 65 * 12 + (by - 1946);
    if (by <= 1963) return 66 * 12 + 2 * (by - 1958);
    return 67 * 12;
  }
  if (country === 'pl') return (sex === 'female' ? 60 : 65) * 12;
  return null;
}
// The same day so many months later, or the last day of the month when that
// month is shorter (31 August + 6 months = 28 or 29 February, not 2 March).
const addMonths = (t, months) => {
  const d = new Date(t);
  const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d.getUTCDate(), last));
};
export function retirementAge({ country, birth, sex = 'female', at }) {
  const b = parseDate(birth, 'birth');
  const by = new Date(b).getUTCFullYear();
  if (by < 1930) throw new EngineInputError('below_min', 'birth');
  if (by > 2010) throw new EngineInputError('above_max', 'birth');
  if (country === 'pl' && sex !== 'female' && sex !== 'male') throw new EngineInputError('invalid_option', 'sex');
  // Social Security counts an age as reached the day before the birthday, so
  // people born on 1 January use the table of the year before, and German law
  // (BGB sections 187 and 188) completes an age at the end of the day before
  // the birthday. Either way someone born on the 1st of a month reaches the
  // age in the month before: the date shown is then that day before.
  const legal = country === 'us' || country === 'de';
  const cohort = country === 'us' ? new Date(b - DAY).getUTCFullYear() : by;
  const months = retireAgeMonths(country, cohort, sex);
  if (months == null) throw new EngineInputError('invalid_option', 'country');
  const anniversary = addMonths(b, months);
  const reach = legal && new Date(b).getUTCDate() === 1 ? anniversary - DAY : anniversary;
  const d = new Date(legal ? anniversary - DAY : reach);
  // Germany pays from the first day of the month after the age is completed;
  // the US pays for the month in which full retirement age is reached;
  // Poland from the day.
  const starts = country === 'de' ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) : country === 'us' ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) : reach;
  const now = at ? parseDate(at, 'at') : null;
  const left = now == null ? null : Math.max(0, Math.round((reach - now) / DAY));
  const early = country === 'us' ? iso(addMonths(b, 62 * 12)) : country === 'de' ? iso(addMonths(b, 63 * 12)) : null;
  const table = (country === 'pl' ? [cohort] : [cohort - 2, cohort - 1, cohort, cohort + 1, cohort + 2]).map((y) => { const m = retireAgeMonths(country, y, sex); return { birthYear: y, years: Math.floor(m / 12), months: m % 12 }; });
  return {
    values: {
      reachDate: iso(reach), pensionFrom: iso(starts), ageYears: Math.floor(months / 12), ageMonths: months % 12, ageText: [Math.floor(months / 12), months % 12, 0],
      daysLeft: left, yearsLeft: left == null ? null : round(left / 365.2425, 1), earliest: early, table,
    },
    assumptions: ['Ages as set in law at the end of 2026. Early pensions (US from 62, Germany from 63 after 35 insured years) are reduced or need conditions; check your own record with the pension office.'],
  };
}

// ---- Pet ages --------------------------------------------------------------------

// Dogs: the AVMA rule of thumb (15 human years for the first year, 9 for the
// second, about 5 a year after that for a medium dog) and the 2020 UC San
// Diego epigenetic clock, 16 x ln(dog age) + 31. Cats: the International
// Cat Care month table, shared with the cat age calculator.
// Dog life stages (AAHA 2019 Canine Life Stage Guidelines, Table 1): puppy
// until rapid growth stops (about 6 to 9 months: the 9 months end is used),
// young adult until physical and social maturity (by 3 to 4 years: 4 is used),
// mature adult until the last 25% of the estimated lifespan, senior after.
// The estimated lifespan is the median lifespan of UK purebreds of the size
// (McMillan et al., Scientific Reports 14, 531, 2024: small 12.7, medium
// 12.5, large 11.9 years; sizes from the Kennel Club and FCI breed lists).
export const DOG_MEDIAN_LIFESPAN = { small: 12.7, medium: 12.5, large: 11.9 };
const dogStage = (a, lifespan) => (a < 0.75 ? 'young' : a < 4 ? 'adult' : a < 0.75 * lifespan ? 'mature' : 'senior');

export function petAge({ species = 'dog', years, months = 0, size = 'medium' }) {
  if (species !== 'dog' && species !== 'cat') throw new EngineInputError('invalid_option', 'species');
  if (species === 'dog' && !Object.hasOwn(DOG_MEDIAN_LIFESPAN, size)) throw new EngineInputError('invalid_option', 'size');
  if (!(years >= 0)) throw new EngineInputError('below_min', 'years');
  if (!(months >= 0 && months < 12)) throw new EngineInputError(months < 0 ? 'below_min' : 'above_max', 'months');
  const a = years + months / 12;
  if (!(a > 0)) throw new EngineInputError('below_min', 'years');
  if (a > 30) throw new EngineInputError('above_max', 'years');
  // Cats share the cat age calculator's rule (International Cat Care month table).
  const human = (x) => (species === 'cat' ? catHumanYears(x) : x <= 1 ? 15 * x : x <= 2 ? 15 + 9 * (x - 1) : 24 + 5 * (x - 2));
  const CAT_STAGE = { kitten: 'young', youngAdult: 'adult', matureAdult: 'mature', senior: 'senior' };
  const epigenetic = species === 'dog' && a >= 1 ? round(16 * Math.log(a) + 31, 0) : null;
  const table = [1, 2, 3, 5, 7, 10, 12, 15].map((x) => ({ age: x, human: Math.round(human(x)), epigenetic: species === 'dog' ? Math.round(16 * Math.log(x) + 31) : null, times7: 7 * x }));
  return {
    values: {
      human: round(human(a), 0), epigenetic, times7: round(7 * a, 0),
      stage: species === 'cat' ? CAT_STAGE[catStage(a)] : dogStage(a, DOG_MEDIAN_LIFESPAN[size]),
      lifespan: species === 'dog' ? DOG_MEDIAN_LIFESPAN[size] : null,
      seniorFrom: species === 'dog' ? round(0.75 * DOG_MEDIAN_LIFESPAN[size], 1) : null,
      table,
    },
    assumptions: [species === 'dog' ? 'Human years: the AVMA rule for a medium dog, whatever the size, as no veterinary body publishes a conversion by size; the size sets the life stage. The epigenetic clock was measured on Labrador retrievers.' : 'Cats: the International Cat Care convention.'],
  };
}
