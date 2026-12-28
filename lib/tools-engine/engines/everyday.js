// Engine group EVERYDAY: the everyday calculations people search for most,
// computed in the page with no data source and no server: percentages, dates
// and calendars (ISO week, age, Japanese era), money over time (loans,
// compound interest, sales tax), the Moon's phase, plane and solid geometry,
// Roman numerals, fractions and number bases.
//
// Pure functions: the same input always gives the same output. Dates are ISO
// strings (YYYY-MM-DD) read as calendar days in UTC, so no time zone or
// daylight saving change can move a result by a day.

import { EngineInputError } from '../core.js';

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
const DAY = 86400000;
const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(); // m is 1..12

// ---- Percentages -----------------------------------------------------------

// Every common percentage question on the same two numbers, so a reader who
// picked the wrong mode still sees the answer they wanted.
export function percentage({ mode, a, b }) {
  const pctOf = (a * b) / 100;
  const isWhat = b === 0 ? null : (a / b) * 100;
  // Reverse percentage: the number of which A is B%.
  const whole = b === 0 ? null : (a * 100) / b;
  const change = a === 0 ? null : ((b - a) / Math.abs(a)) * 100;
  const plus = b * (1 + a / 100);
  const minus = b * (1 - a / 100);
  const pick = { of: { n: pctOf, u: '' }, whatPct: isWhat === null ? null : { n: isWhat, u: '%' }, whole: whole === null ? null : { n: whole, u: '' }, change: change === null ? null : { n: change, u: '%' }, add: { n: plus, u: '' }, subtract: { n: minus, u: '' } }[mode];
  if (pick === undefined) throw new EngineInputError('invalid_option', 'mode');
  if (pick === null) throw new EngineInputError('division_by_zero', mode === 'whatPct' || mode === 'whole' ? 'b' : 'a');
  // Question keys; the page names them in its language (tool.terms).
  const rows = [
    { q: 'of', answer: { n: round(pctOf, 6), u: '' } },
    isWhat === null ? null : { q: 'whatPct', answer: { n: round(isWhat, 4), u: '%' } },
    whole === null ? null : { q: 'whole', answer: { n: round(whole, 6), u: '' } },
    change === null ? null : { q: 'change', answer: { n: round(change, 4), u: '%' } },
    { q: 'add', answer: { n: round(plus, 6), u: '' } },
    { q: 'subtract', answer: { n: round(minus, 6), u: '' } },
  ].filter(Boolean);
  return { values: { headline: { n: round(pick.n, 6), u: pick.u }, pctOf: round(pctOf, 6), isWhat: isWhat === null ? null : round(isWhat, 4), whole: whole === null ? null : round(whole, 6), change: change === null ? null : round(change, 4), plus: round(plus, 6), minus: round(minus, 6), rows } };
}

// ---- Calendar --------------------------------------------------------------

// ISO 8601 week: weeks start on Monday and week 1 holds the year's first
// Thursday. Returns [isoYear, week].
export function isoWeek(t) {
  const d = new Date(t);
  const dow = d.getUTCDay() || 7;
  const thursday = t + (4 - dow) * DAY;
  const y = new Date(thursday).getUTCFullYear();
  const week = Math.floor((thursday - Date.UTC(y, 0, 1)) / DAY / 7) + 1;
  return [y, week];
}
const isoWeeksInYear = (y) => isoWeek(Date.UTC(y, 11, 28))[1];
const mondayOfIsoWeek = (y, w) => { const jan4 = Date.UTC(y, 0, 4); const dow = new Date(jan4).getUTCDay() || 7; return jan4 - (dow - 1) * DAY + (w - 1) * 7 * DAY; };

// US week (as on US calendars): weeks start on Sunday, week 1 holds 1 January.
function usWeek(t) {
  const y = new Date(t).getUTCFullYear();
  const jan1 = Date.UTC(y, 0, 1);
  const offset = new Date(jan1).getUTCDay();
  return Math.floor(((t - jan1) / DAY + offset) / 7) + 1;
}

export function weekNumber({ date }) {
  const t = parseDate(date);
  const [isoYear, week] = isoWeek(t);
  const y = new Date(t).getUTCFullYear();
  const dayOfYear = Math.round((t - Date.UTC(y, 0, 1)) / DAY) + 1;
  const daysInYear = isLeap(y) ? 366 : 365;
  const monday = mondayOfIsoWeek(isoYear, week);
  const weeks = [];
  for (let k = 0; k < 8; k++) {
    let w = week + k; let yy = isoYear;
    while (w > isoWeeksInYear(yy)) { w -= isoWeeksInYear(yy); yy += 1; }
    const start = mondayOfIsoWeek(yy, w);
    weeks.push({ week: `W${String(w).padStart(2, '0')} ${yy}`, start: iso(start), end: iso(start + 6 * DAY) });
  }
  return {
    values: {
      week, isoYear, label: `${isoYear}-W${String(week).padStart(2, '0')}`, usWeek: usWeek(t),
      weeksInYear: isoWeeksInYear(isoYear), weekStart: iso(monday), weekEnd: iso(monday + 6 * DAY),
      dayOfYear, daysLeft: daysInYear - dayOfYear, yearPct: round((dayOfYear / daysInYear) * 100, 1), weeks,
    },
    assumptions: ['ISO 8601 weeks (Monday start, week 1 holds the first Thursday), as used in Europe and most of Asia. The US week number counts from the week holding 1 January, starting on Sunday.'],
  };
}

// Japanese eras (gengo) since the Meiji calendar reform, with the first day of
// each era in the Gregorian calendar. Meiji is counted from the Gregorian
// adoption, 1 January 1873, for dates; for years, Meiji 1 is 1868.
export const ERAS = [
  { id: 'reiwa', ja: '令和', en: 'Reiwa', start: '2019-05-01', y1: 2019 },
  { id: 'heisei', ja: '平成', en: 'Heisei', start: '1989-01-08', y1: 1989 },
  { id: 'showa', ja: '昭和', en: 'Showa', start: '1926-12-25', y1: 1926 },
  { id: 'taisho', ja: '大正', en: 'Taisho', start: '1912-07-30', y1: 1912 },
  { id: 'meiji', ja: '明治', en: 'Meiji', start: '1868-10-23', y1: 1868 },
];
const ETO = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ANIMALS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'boar'];
const etoIdx = (y) => (((y - 4) % 12) + 12) % 12;
const eto = (y) => ETO[etoIdx(y)];
const eraLabel = (e, n) => `${e.ja}${n === 1 ? '元' : n}年 (${e.en} ${n})`;
// Every era a Gregorian year falls in (two in a year an era changed).
function erasOfYear(y) {
  return ERAS.filter((e, i) => e.y1 <= y && (i === 0 || ERAS[i - 1].y1 >= y)).reverse().map((e) => eraLabel(e, y - e.y1 + 1));
}

export function japaneseEra({ mode, year, era, eraYear, today }) {
  let western;
  if (mode === 'fromEra') {
    const e = ERAS.find((x) => x.id === era);
    if (!e) throw new EngineInputError('invalid_option', 'era');
    western = e.y1 + eraYear - 1;
    const idx = ERAS.indexOf(e);
    if (idx > 0 && western > ERAS[idx - 1].y1) throw new EngineInputError('after_era_end', 'eraYear');
  } else if (mode === 'fromYear') {
    western = year;
    if (western < 1868) throw new EngineInputError('before_meiji', 'year');
  } else throw new EngineInputError('invalid_option', 'mode');
  const nowYear = Number((today || '2026-12-17').slice(0, 4));
  const rows = [];
  for (let y = western - 3; y <= western + 3; y++) {
    if (y < 1868) continue;
    rows.push({ year: String(y), era: erasOfYear(y).join(' / '), age: y <= nowYear ? `${nowYear - y}` : '', eto: eto(y) });
  }
  return {
    values: { headline: erasOfYear(western).join(' / '), western, eto: eto(western), etoAnimal: ANIMALS[etoIdx(western)], ageThisYear: nowYear - western, rows },
    assumptions: ['Year conversion: a year in which the era changed belongs to both eras (1989 is Showa 64 and Heisei 1; 2019 is Heisei 31 and Reiwa 1). The age shown is the age reached on the birthday in the current year.'],
  };
}

// Exact age in years, months and days between two calendar dates.
export function age({ birth, at }) {
  const tb = parseDate(birth); const ta = parseDate(at);
  if (ta < tb) throw new EngineInputError('end_before_start', 'at');
  const [by, bm, bd] = birth.split('-').map(Number);
  const [ay, am, ad] = at.split('-').map(Number);
  // Whole months first (a day past the end of a short month counts as its last
  // day, so 31 January + 1 month is 28 or 29 February), then the days left.
  const addMonths = (k) => { const y = by + Math.floor((bm - 1 + k) / 12); const m = ((bm - 1 + k) % 12) + 1; return Date.UTC(y, m - 1, Math.min(bd, daysInMonth(y, m))); };
  let total = (ay - by) * 12 + (am - bm);
  if (addMonths(total) > ta) total -= 1;
  const years = Math.floor(total / 12); const months = total % 12;
  const days = Math.round((ta - addMonths(total)) / DAY);
  const totalDays = Math.round((ta - tb) / DAY);
  // Next birthday; a 29 February birthday falls on 28 February in common years.
  const bdayIn = (y) => Date.UTC(y, bm - 1, bm === 2 && bd === 29 && !isLeap(y) ? 28 : bd);
  let next = bdayIn(ay);
  if (next <= ta) next = bdayIn(ay + 1);
  const weekday = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][new Date(tb).getUTCDay()];
  const milestones = [1000, 5000, 10000, 15000, 20000, 25000, 30000].map((n) => ({ days: n, date: iso(tb + n * DAY) })).filter((m) => m.date > at).slice(0, 3);
  return {
    values: {
      years, months, days, ymd: [years, months, days],
      totalMonths: total, totalWeeks: Math.floor(totalDays / 7), totalDays, totalHours: totalDays * 24,
      nextBirthday: iso(next), daysToBirthday: Math.round((next - ta) / DAY), turning: new Date(next).getUTCFullYear() - by, weekday, milestones,
    },
  };
}

// ---- Money over time ---------------------------------------------------------

// Fixed-rate loan repaid monthly, with an optional extra payment each month.
export function loanSchedule({ amount, ratePct, years, extraMonthly = 0 }) {
  if (amount <= 0) throw new EngineInputError('below_min', 'amount');
  const n = Math.round(years * 12);
  const r = ratePct / 100 / 12;
  const payment = r === 0 ? amount / n : (amount * r) / (1 - (1 + r) ** -n);
  const run = (extra) => {
    let bal = amount; let month = 0; let interest = 0; const yearly = [];
    let yInt = 0; let yPrin = 0;
    while (bal > 0.005 && month < n) {
      const i = bal * r;
      let principal = Math.min(payment - i + extra, bal);
      if (principal < 0) principal = 0;
      bal -= principal; interest += i; yInt += i; yPrin += principal; month += 1;
      if (month % 12 === 0 || bal <= 0.005 || month === n) { yearly.push({ year: Math.ceil(month / 12), principal: round(yPrin), interest: round(yInt), balance: round(Math.max(bal, 0)) }); yInt = 0; yPrin = 0; }
    }
    return { months: month, interest, yearly };
  };
  const base = run(0);
  const withExtra = extraMonthly > 0 ? run(extraMonthly) : base;
  const totalInterest = withExtra.interest;
  return {
    values: {
      payment: round(payment), totalInterest: round(totalInterest), totalPaid: round(amount + totalInterest),
      months: withExtra.months, payoff: [Math.floor(withExtra.months / 12), withExtra.months % 12, 0],
      // The difference of the two cent-rounded totals, as each run shows its total.
      interestSaved: round(round(base.interest) - round(withExtra.interest)), monthsSaved: base.months - withExtra.months,
      yearly: withExtra.yearly, balanceBars: withExtra.yearly.map((y) => ({ label: String(y.year), value: y.balance })),
    },
    assumptions: ['A fixed rate for the whole term, interest charged monthly on the balance; fees and insurance are not included. Extra payments go to the principal.'],
  };
}

// Savings with compound interest and a monthly contribution.
export function compoundInterest({ principal, monthly, ratePct, years, compounding }) {
  const perYear = { yearly: 1, quarterly: 4, monthly: 12, daily: 365 }[compounding];
  if (!perYear) throw new EngineInputError('invalid_option', 'compounding');
  // Effective monthly rate equivalent to the chosen compounding, so monthly
  // contributions grow on the same footing whatever the period.
  const rm = (1 + ratePct / 100 / perYear) ** (perYear / 12) - 1;
  let bal = principal; let contributed = principal; const yearly = [];
  for (let m = 1; m <= Math.round(years * 12); m++) {
    bal = bal * (1 + rm) + monthly; contributed += monthly;
    if (m % 12 === 0) yearly.push({ year: m / 12, contributed: round(contributed), interest: round(bal - contributed), balance: round(bal) });
  }
  const apy = ((1 + ratePct / 100 / perYear) ** perYear - 1) * 100;
  return {
    values: {
      balance: round(bal), contributed: round(contributed), interest: round(bal - contributed), apy: round(apy, 3),
      doubling: ratePct > 0 ? round(Math.log(2) / Math.log(1 + apy / 100), 1) : null,
      yearly, balanceBars: yearly.map((y) => ({ label: String(y.year), value: y.balance })),
    },
    assumptions: ['A constant rate, contributions at the end of each month, no tax or fees. The annual percentage yield (APY) is the yearly growth the compounding gives.'],
  };
}

// Add or remove a sales tax or VAT at the rate entered.
export function salesTax({ mode, amount, ratePct }) {
  let net; let gross;
  if (mode === 'add') { net = amount; gross = amount * (1 + ratePct / 100); } else if (mode === 'remove') { gross = amount; net = amount / (1 + ratePct / 100); } else throw new EngineInputError('invalid_option', 'mode');
  return { values: { net: round(net), tax: round(gross - net), gross: round(gross), taxShareOfGross: round(((gross - net) / gross) * 100 || 0, 2) } };
}

// ---- Moon --------------------------------------------------------------------

// Principal Moon phases after Jean Meeus, Astronomical Algorithms (2nd ed.),
// chapter 49, with the main periodic terms (error within a few minutes).
const rad = (d) => (d * Math.PI) / 180;
function truePhase(k) {
  const T = k / 1236.85;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 0.00000015 * T ** 3 + 0.00000000073 * T ** 4;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T * T);
  const Mp = rad(201.5643 + 385.81693528 * k + 0.0107582 * T * T);
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T * T);
  const Om = rad(124.7746 - 1.56375588 * k + 0.0020672 * T * T);
  const frac = Math.round((k - Math.floor(k)) * 4) / 4;
  if (frac === 0 || frac === 0.5) {
    const full = frac === 0.5;
    jde += (full ? -0.40614 : -0.4072) * Math.sin(Mp) + (full ? 0.17302 : 0.17241) * E * Math.sin(M) + (full ? 0.01614 : 0.01608) * Math.sin(2 * Mp)
      + (full ? 0.01043 : 0.01039) * Math.sin(2 * F) + (full ? 0.00734 : 0.00739) * E * Math.sin(Mp - M) - (full ? 0.00515 : 0.00514) * E * Math.sin(Mp + M)
      + 0.00209 * E * E * Math.sin(2 * M) - 0.00111 * Math.sin(Mp - 2 * F) - 0.00057 * Math.sin(Mp + 2 * F) + 0.00056 * E * Math.sin(2 * Mp + M) - 0.00042 * Math.sin(3 * Mp)
      + 0.00042 * E * Math.sin(M + 2 * F) + 0.00038 * E * Math.sin(M - 2 * F) - 0.00024 * E * Math.sin(2 * Mp - M) - 0.00017 * Math.sin(Om);
  } else {
    jde += -0.62801 * Math.sin(Mp) + 0.17172 * E * Math.sin(M) - 0.01183 * E * Math.sin(Mp + M) + 0.00862 * Math.sin(2 * Mp) + 0.00804 * Math.sin(2 * F)
      + 0.00454 * E * Math.sin(Mp - M) + 0.00204 * E * E * Math.sin(2 * M) - 0.0018 * Math.sin(Mp - 2 * F) - 0.0007 * Math.sin(Mp + 2 * F) - 0.0004 * Math.sin(3 * Mp)
      - 0.00034 * E * Math.sin(2 * Mp - M) + 0.00032 * E * Math.sin(M + 2 * F) + 0.00032 * E * Math.sin(M - 2 * F) - 0.00028 * E * E * Math.sin(Mp + 2 * M);
    const W = 0.00306 - 0.00038 * E * Math.cos(M) + 0.00026 * Math.cos(Mp) - 0.00002 * Math.cos(Mp - M) + 0.00002 * Math.cos(Mp + M) + 0.00002 * Math.cos(2 * F);
    jde += frac === 0.25 ? W : -W;
  }
  return (jde - 2440587.5) * DAY; // TT, within about a minute of UTC
}
const PHASES = ['new', 'firstQuarter', 'full', 'lastQuarter'];
const SYNODIC = 29.530588861;

// Share of the Moon's disc lit at time t: k = (1 + cos i) / 2 (Meeus 48.1),
// with the phase angle i from the mean elongation D and the mean anomalies of
// the Sun M and the Moon M' (Meeus 48.4, arguments of chapter 47). Checked
// against the US Naval Observatory's tables of the fraction illuminated at
// 0h UT for 2024, 2026 and 2027: within 0.01 on every day.
export function moonIlluminated(t) {
  const T = (t / DAY + 2440587.5 - 2451545) / 36525;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T ** 3 / 545868 - T ** 4 / 113065000;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T ** 3 / 24490000;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T ** 3 / 69699 - T ** 4 / 14712000;
  const i = 180 - D - 6.289 * Math.sin(rad(Mp)) + 2.1 * Math.sin(rad(M)) - 1.274 * Math.sin(rad(2 * D - Mp))
    - 0.658 * Math.sin(rad(2 * D)) - 0.214 * Math.sin(rad(2 * Mp)) - 0.11 * Math.sin(rad(D));
  return (1 + Math.cos(rad(i))) / 2;
}

export function moonPhase({ date }) {
  const t = parseDate(date) + DAY / 2; // noon UTC of the day
  // Last new moon at or before t.
  let k = Math.floor((t / DAY + 2440587.5 - 2451550.09766) / SYNODIC);
  while (truePhase(k + 1) <= t) k += 1;
  while (truePhase(k) > t) k -= 1;
  const ageDays = (t - truePhase(k)) / DAY;
  const illum = moonIlluminated(t);
  // A principal phase names the whole day it happens on; between them, the
  // crescent or gibbous after the last principal phase (the age alone would
  // call a day near a quarter by the quarter's name, as the method does not).
  const dayStart = parseDate(date); const dayEnd = dayStart + DAY;
  let last = 0;
  for (let q = 1; q < 4; q++) if (truePhase(k + q / 4) <= t) last = q;
  let name = ['waxingCrescent', 'waxingGibbous', 'waningGibbous', 'waningCrescent'][last];
  const upcoming = [];
  for (let q = 0; q < 12 && upcoming.length < 8; q++) {
    const kk = k + q / 4; const tp = truePhase(kk);
    if (tp >= dayStart && tp < dayEnd) name = PHASES[q % 4];
    if (tp >= dayStart) upcoming.push({ phase: PHASES[q % 4], date: iso(tp), time: new Date(tp).toISOString().slice(11, 16) });
  }
  const nextFull = upcoming.find((p) => p.phase === 'full');
  const nextNew = upcoming.find((p) => p.phase === 'new');
  return {
    values: { phase: name, illumination: round(illum * 100, 0), ageDays: round(ageDays, 1), nextFull: nextFull?.date, nextNew: nextNew?.date, upcoming, waxing: ageDays < SYNODIC / 2 },
    assumptions: ['Phase times from the lunar theory in Meeus, Astronomical Algorithms, chapter 49, in UTC; the illuminated share is the lit fraction of the disc at 12:00 UTC (Meeus, chapter 48). The phase is the same everywhere on Earth; only the local date and time differ.'],
  };
}

// ---- Geometry ----------------------------------------------------------------

export function circle({ known, value }) {
  if (!(value > 0)) throw new EngineInputError('below_min', 'value');
  const r = { radius: value, diameter: value / 2, circumference: value / (2 * Math.PI), area: Math.sqrt(value / Math.PI) }[known];
  if (r === undefined) throw new EngineInputError('invalid_option', 'known');
  return { values: { radius: round(r, 6), diameter: round(2 * r, 6), circumference: round(2 * Math.PI * r, 6), area: round(Math.PI * r * r, 6) } };
}

const LITRES_PER_CUBIC = { mm: 1e-6, cm: 0.001, m: 1000, in: 0.016387064, ft: 28.316846592 };
export function cylinder({ radius, height, unit, by }) {
  const r = by === 'diameter' ? radius / 2 : radius;
  if (!(r > 0)) throw new EngineInputError('below_min', 'radius');
  if (!(height > 0)) throw new EngineInputError('below_min', 'height');
  const f = LITRES_PER_CUBIC[unit];
  if (!f) throw new EngineInputError('invalid_option', 'unit');
  const volume = Math.PI * r * r * height;
  const litres = volume * f;
  return {
    values: {
      volume: { n: round(volume, 6), u: `${unit}³` }, litres: { n: round(litres, 4), u: 'L' }, usGallons: { n: round(litres / 3.785411784, 4), u: 'US gal' },
      lateral: { n: round(2 * Math.PI * r * height, 6), u: `${unit}²` }, surface: { n: round(2 * Math.PI * r * (r + height), 6), u: `${unit}²` },
    },
  };
}

// ---- Numbers -----------------------------------------------------------------

const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export function toRoman(n) {
  let out = ''; let rest = n;
  for (const [v, s] of ROMAN) while (rest >= v) { out += s; rest -= v; }
  return out;
}
export function romanNumerals({ mode, number, roman }) {
  if (mode === 'toRoman') {
    if (!Number.isInteger(number) || number < 1 || number > 3999) throw new EngineInputError('above_max', 'number');
    const parts = ROMAN.filter(([v]) => v <= number).reduce((acc, [v, s]) => { let r = acc.rest; let str = ''; while (r >= v) { str += s; r -= v; } if (str) acc.rows.push({ value: String(v * (str.length / s.length)), roman: str }); acc.rest = r; return acc; }, { rest: number, rows: [] }).rows;
    return { values: { headline: toRoman(number), number, roman: toRoman(number), parts } };
  }
  if (mode === 'fromRoman') {
    const s = String(roman || '').toUpperCase().replace(/\s+/g, '');
    if (!/^[MDCLXVI]+$/.test(s)) throw new EngineInputError('invalid_roman', 'roman');
    let n = 0;
    for (let i = 0; i < s.length; i++) {
      const v = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 }[s[i]];
      const nx = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 }[s[i + 1]] || 0;
      n += v < nx ? -v : v;
    }
    // Only the standard (subtractive, canonical) form is accepted.
    if (n < 1 || n > 3999 || toRoman(n) !== s) throw new EngineInputError('invalid_roman', 'roman');
    return { values: { headline: String(n), number: n, roman: s, parts: [] } };
  }
  throw new EngineInputError('invalid_option', 'mode');
}

// Fractions: "3/4", "1 1/2", "-2", "0.75" (decimals are turned into fractions).
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function parseFraction(text, field) {
  const s = String(text).trim();
  let m;
  if ((m = s.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/))) { const den = Number(m[4]); if (!den) throw new EngineInputError('division_by_zero', field); const num = Number(m[2]) * den + Number(m[3]); return [m[1] ? -num : num, den]; }
  if ((m = s.match(/^(-?\d+)\s*\/\s*(-?\d+)$/))) { const den = Number(m[2]); if (!den) throw new EngineInputError('division_by_zero', field); return [Number(m[1]) * Math.sign(den), Math.abs(den)]; }
  if ((m = s.match(/^-?\d+(?:\.(\d{1,9}))?$/))) { const dec = m[1] ? m[1].length : 0; const den = 10 ** dec; return [Math.round(Number(s) * den), den]; }
  throw new EngineInputError('invalid_fraction', field);
}
const simplify = ([n, d]) => { const g = gcd(n, d); return [n / g, d / g]; };
const fracText = ([n, d]) => (d === 1 ? String(n) : `${n}/${d}`);
const mixedText = ([n, d]) => { if (d === 1 || Math.abs(n) < d) return fracText([n, d]); const w = Math.trunc(n / d); const r = Math.abs(n % d); return r ? `${w} ${r}/${d}` : String(w); };
export function fractions({ a, op, b }) {
  const x = parseFraction(a, 'a'); const y = parseFraction(b, 'b');
  let res;
  if (op === 'add') res = [x[0] * y[1] + y[0] * x[1], x[1] * y[1]];
  else if (op === 'subtract') res = [x[0] * y[1] - y[0] * x[1], x[1] * y[1]];
  else if (op === 'multiply') res = [x[0] * y[0], x[1] * y[1]];
  else if (op === 'divide') { if (y[0] === 0) throw new EngineInputError('division_by_zero', 'b'); res = [x[0] * y[1] * Math.sign(y[0]), x[1] * Math.abs(y[0])]; } else throw new EngineInputError('invalid_option', 'op');
  if (!Number.isSafeInteger(res[0]) || !Number.isSafeInteger(res[1])) throw new EngineInputError('above_max', 'a');
  const s = simplify(res);
  const sym = { add: '+', subtract: '-', multiply: 'x', divide: '÷' }[op];
  return { values: { headline: fracText(s), simplified: fracText(s), mixed: mixedText(s), decimal: round(s[0] / s[1], 10), percent: round((s[0] / s[1]) * 100, 6), unsimplified: fracText(res), expression: `${fracText(simplify(x))} ${sym} ${fracText(simplify(y))}` } };
}

// Number bases 2 to 36, exact for any length (BigInt).
const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';
function parseBase(text, base) {
  const s = String(text).trim().toLowerCase().replace(/^(-?)0[bxo]/, '$1').replace(/[\s_]/g, '');
  const neg = s.startsWith('-'); const body = neg ? s.slice(1) : s;
  if (!body || body.length > 200) throw new EngineInputError('invalid_number_base', 'value');
  let n = 0n; const B = BigInt(base);
  for (const ch of body) { const d = DIGITS.indexOf(ch); if (d < 0 || d >= base) throw new EngineInputError('invalid_number_base', 'value'); n = n * B + BigInt(d); }
  return neg ? -n : n;
}
const show = (n, base) => (n < 0n ? '-' : '') + (n < 0n ? -n : n).toString(base);
export function numberBase({ value, from, to }) {
  const n = parseBase(value, from);
  const group = (s, k) => s.replace(/^-/, '').replace(new RegExp(`(?=(?:.{${k}})+$)`, 'g'), ' ').trim();
  const bin = show(n, 2);
  return {
    values: {
      headline: to > 10 ? show(n, to).toUpperCase() : show(n, to), decimal: show(n, 10), binary: (n < 0n ? '-' : '') + group(bin, 4), octal: show(n, 8), hex: show(n, 16).toUpperCase(), base36: show(n, 36).toUpperCase(),
      bits: (n < 0n ? -n : n).toString(2).length,
    },
  };
}

// ---- Shopping and housing (batch 8) -------------------------------------------

// A price after one discount, or two applied one after the other ("an extra
// 20% off the sale price"), with the savings and the single discount that
// gives the same price. Two discounts never add up: 30% then 20% is 44% off.
// Backwards (mode): the original price from the sale price and the discounts
// (56 after 30% off was 80), or the discount from the two prices.
export function discount({ mode = 'final', price, pct, extraPct = 0, salePrice }) {
  if (!['final', 'original', 'pct'].includes(mode)) throw new EngineInputError('invalid_option', 'mode');
  if (mode !== 'original' && !(price >= 0)) throw new EngineInputError('below_min', 'price');
  if (mode !== 'final' && !(salePrice >= 0)) throw new EngineInputError('below_min', 'salePrice');
  if (mode !== 'pct') {
    if (pct < 0 || pct > 100) throw new EngineInputError('above_max', 'pct');
    if (extraPct < 0 || extraPct > 100) throw new EngineInputError('above_max', 'extraPct');
  }
  const table = (base) => [10, 15, 20, 25, 30, 40, 50, 60, 70].map((p) => ({ pct: p, price: round(base * (1 - p / 100)), saved: round((base * p) / 100) }));
  if (mode === 'pct') {
    if (!(price > 0)) throw new EngineInputError('division_by_zero', 'price');
    if (salePrice > price) throw new EngineInputError('above_max', 'salePrice');
    const saved = price - salePrice;
    return { values: { final: round(salePrice), original: null, saved: round(saved), effectivePct: round((saved / price) * 100, 2), afterFirst: null, table: table(price) } };
  }
  let original = price;
  if (mode === 'original') {
    const keep = (1 - pct / 100) * (1 - extraPct / 100);
    if (keep === 0) throw new EngineInputError('division_by_zero', pct === 100 ? 'pct' : 'extraPct');
    original = salePrice / keep;
  }
  const afterFirst = original * (1 - pct / 100);
  const final = mode === 'original' ? salePrice : afterFirst * (1 - extraPct / 100);
  const saved = original - final;
  const effective = original ? (saved / original) * 100 : 0;
  return { values: { final: round(final), original: mode === 'original' ? round(original) : null, saved: round(saved), effectivePct: round(effective, 2), afterFirst: round(afterFirst), table: table(original) } };
}

// Shoe sizes between systems, through the foot length. Conventions: the last
// is about 1.5 cm longer than the foot (2 barleycorns rounded to the metric
// allowance most charts use); EU (Paris point, 2/3 cm) = 1.5 x last length in
// cm; UK adult = 3 x last length in inches - 25; US men = UK + 1; US women =
// US men + 1.5; Japan and Mondopoint (ISO 9407) = foot length in cm.
const SHOE = {
  footCm: { to: (L) => L, from: (v) => v },
  jp: { to: (L) => L, from: (v) => v },
  eu: { to: (L) => 1.5 * (L + 1.5), from: (v) => v / 1.5 - 1.5 },
  uk: { to: (L) => (3 * (L + 1.5)) / 2.54 - 25, from: (v) => ((v + 25) * 2.54) / 3 - 1.5 },
  usM: { to: (L) => (3 * (L + 1.5)) / 2.54 - 24, from: (v) => ((v + 24) * 2.54) / 3 - 1.5 },
  usW: { to: (L) => (3 * (L + 1.5)) / 2.54 - 22.5, from: (v) => ((v + 22.5) * 2.54) / 3 - 1.5 },
};
const half = (n) => Math.round(n * 2) / 2;
const shoeRow = (L) => ({ footCm: round(L, 1), eu: half(SHOE.eu.to(L)), uk: half(SHOE.uk.to(L)), usM: half(SHOE.usM.to(L)), usW: half(SHOE.usW.to(L)), jp: half(L) });
export function shoeSize({ system, size }) {
  const s = SHOE[system];
  if (!s) throw new EngineInputError('invalid_option', 'system');
  const L = s.from(size);
  if (!(L >= 15)) throw new EngineInputError('below_min', 'size');
  if (!(L <= 35)) throw new EngineInputError('above_max', 'size');
  const row = shoeRow(L);
  const table = [-1, -0.5, 0, 0.5, 1].map((d) => shoeRow(L + d)).map((r) => ({ ...r, footCm: round(r.footCm, 1) }));
  return {
    values: { ...row, footIn: round(L / 2.54, 2), table },
    assumptions: ['Sizes from the foot length with the usual 1.5 cm allowance: EU = 1.5 x (foot + 1.5 cm); UK = 3 x (foot + 1.5 cm in inches) - 25; US men = UK + 1; US women = US men + 1.5; Japan = foot length in cm. Brands differ by up to a size.'],
  };
}

// Rent for part of a month, at move in or move out. Three common methods:
// the actual days of that month, a 30 day month (banker's month), or the
// yearly rent spread over 365 days. The lease says which one applies.
export function proratedRent({ rent, date, mode, method }) {
  if (!(rent > 0)) throw new EngineInputError('below_min', 'rent');
  const [y, m, d] = date.split('-').map(Number);
  const dim = daysInMonth(y, m);
  const days = mode === 'moveIn' ? dim - d + 1 : mode === 'moveOut' ? d : null;
  if (days === null) throw new EngineInputError('invalid_option', 'mode');
  const daily = method === 'actual' ? rent / dim : method === 'banker' ? rent / 30 : method === 'yearly' ? (rent * 12) / 365 : null;
  if (daily === null) throw new EngineInputError('invalid_option', 'method');
  const amount = Math.min(rent, daily * days);
  const compare = [['actual', rent / dim], ['banker', rent / 30], ['yearly', (rent * 12) / 365]].map(([k, r]) => ({ method: k, daily: round(r), amount: round(Math.min(rent, r * days)) }));
  return { values: { amount: round(amount), days, daysInMonth: dim, daily: round(daily), compare } };
}

// ---- Sleep cycles ------------------------------------------------------------

// Bedtimes for a wake up time, or wake up times for a bedtime, in whole sleep
// cycles of about 90 minutes plus the time it takes to fall asleep.
export function sleepCycles({ mode, time, fallAsleepMin = 15, cycleMin = 90 }) {
  const [h, m] = time.split(':').map(Number);
  const t0 = h * 60 + m;
  const hm = (t) => { const x = ((Math.round(t) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
  if (mode !== 'wakeAt' && mode !== 'sleepAt') throw new EngineInputError('invalid_option', 'mode');
  const rows = [6, 5, 4, 3].map((c) => {
    const sleep = c * cycleMin;
    const t = mode === 'wakeAt' ? t0 - sleep - fallAsleepMin : t0 + fallAsleepMin + sleep;
    return { cycles: c, hours: round(sleep / 60, 1), time: hm(t) };
  });
  return { values: { best: rows[1].time, bestHours: rows[1].hours, rows } };
}

// Bra sizes from two measurements, by EN 13402-3: the EU band is the
// underbust girth in cm rounded to the nearest 5, and the cup is the
// difference between bust and underbust girth, 2 cm a cup with A at 12 to
// 14 cm. Other systems follow the labels brands print next to the EU size:
// UK and US band = EU band x 0.4 + 4 (75 = 34), FR = EU + 15, IT 1 = EU 70,
// AU = UK - 22, with each system's own cup letters at the same step.
const CUPS = {
  eu: ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'],
  uk: ['AA', 'A', 'B', 'C', 'D', 'DD', 'E', 'F', 'FF', 'G', 'GG', 'H'],
  us: ['AA', 'A', 'B', 'C', 'D', 'DD (E)', 'DDD (F)', 'G', 'H', 'I', 'J', 'K'],
};
export function braSize({ unit = 'cm', underbust, bust }) {
  const k = { cm: 1, in: 2.54 }[unit];
  if (!k) throw new EngineInputError('invalid_option', 'unit');
  const ub = underbust * k; const b = bust * k;
  if (!(ub >= 55)) throw new EngineInputError('below_min', 'underbust');
  if (ub > 135) throw new EngineInputError('above_max', 'underbust');
  if (!(b > ub)) throw new EngineInputError('below_min', 'bust');
  const diff = b - ub;
  if (diff < 10) throw new EngineInputError('below_min', 'bust');
  const idx = Math.floor((diff - 10) / 2); // 0 = AA (10 to 12 cm), 1 = A (12 to 14 cm)
  if (idx >= CUPS.eu.length) throw new EngineInputError('above_max', 'bust');
  const eu = Math.round(ub / 5) * 5;
  const ukBand = Math.round(eu * 0.4 + 4);
  const it = (eu - 65) / 5; // Italian band 1 = EU 70
  const row = { eu: `${eu}${CUPS.eu[idx]}`, fr: `${eu + 15}${CUPS.eu[idx]}`, it: it >= 0 ? `${it}${CUPS.eu[idx]}` : '', uk: `${ukBand}${CUPS.uk[idx]}`, us: `${ukBand}${CUPS.us[idx]}`, au: `${ukBand - 22}${CUPS.uk[idx]}` };
  // Sister sizes: one band down and one cup up, or one band up and one cup down.
  const sisters = [-1, 1].filter((s) => CUPS.eu[idx - s] && eu + 5 * s >= 55).map((s) => ({ eu: `${eu + 5 * s}${CUPS.eu[idx - s]}`, uk: `${ukBand + 2 * s}${CUPS.uk[idx - s]}`, us: `${ukBand + 2 * s}${CUPS.us[idx - s]}` }));
  return { values: { ...row, diffCm: round(diff, 1), sisters } };
}

// Return on an investment: total gain, ROI and the annualized return (CAGR).
export function roi({ invested, returned, years = 0 }) {
  if (!(invested > 0)) throw new EngineInputError('below_min', 'invested');
  if (!(returned >= 0)) throw new EngineInputError('below_min', 'returned');
  if (years < 0) throw new EngineInputError('below_min', 'years');
  const gain = returned - invested;
  const roiPct = (gain / invested) * 100;
  const cagr = years > 0 ? ((returned / invested) ** (1 / years) - 1) * 100 : null;
  const yearly = years > 0 && years <= 50 && Number.isInteger(years)
    ? Array.from({ length: years }, (_, i) => ({ year: i + 1, value: round(invested * (returned / invested) ** ((i + 1) / years)) }))
    : [];
  return { values: { gain: round(gain), roiPct: round(roiPct, 2), cagrPct: cagr == null || !Number.isFinite(cagr) ? null : round(cagr, 2), multiple: round(returned / invested, 2), yearly, bars: yearly.map((y) => ({ label: String(y.year), value: y.value })) } };
}

// Several debts paid together: each month every open debt is charged its
// interest and paid its own monthly payment; whatever is left of the total
// goes to the debts in the plan's order (avalanche: highest rate first;
// snowball: smallest balance first, fixed at the start), so a debt that is
// paid off frees its payment for the next one.
function debtPlan(debts, total, order) {
  const list = debts.map((d) => ({ ...d, bal: d.balance, interest: 0, months: null }));
  const seq = [...list].sort(order === 'snowball' ? (a, b) => a.balance - b.balance || b.apr - a.apr : (a, b) => b.apr - a.apr || a.balance - b.balance);
  let month = 0; let interest = 0; const yearly = [];
  while (list.some((d) => d.bal > 0.005) && month < 1200) {
    month += 1;
    let avail = total;
    for (const d of list) if (d.bal > 0.005) { const i = d.bal * d.r; d.bal += i; d.interest += i; interest += i; }
    for (const d of list) if (d.bal > 0.005) { const p = Math.min(d.pay, d.bal, Math.max(avail, 0)); d.bal -= p; avail -= p; }
    for (const d of seq) { if (avail <= 0) break; if (d.bal > 0.005) { const p = Math.min(avail, d.bal); d.bal -= p; avail -= p; } }
    for (const d of list) if (d.months === null && d.bal <= 0.005) d.months = month;
    const left = list.reduce((a, d) => a + Math.max(d.bal, 0), 0);
    if (month % 12 === 0 || left <= 0.005 * list.length) yearly.push({ year: Math.ceil(month / 12), balance: round(Math.max(left, 0)) });
  }
  if (list.some((d) => d.bal > 0.005)) return null; // not paid off within 100 years
  return { months: month, interest, yearly, debts: list };
}
const DEBT_YMD = (m) => [Math.floor(m / 12), m % 12, 0];

// The monthly payment that clears one debt in n months (an annuity).
const annuity = (balance, r, n) => (r === 0 ? balance / n : (balance * r) / (1 - (1 + r) ** -n));

// Paying off a debt (a credit card, an overdraft) with a fixed monthly payment:
// months to pay it off and the interest paid, compared with a higher payment.
export function debtPayoff({ balance, aprPct, payment, extra = 0, others = [], strategy = 'avalanche', targetMonths = 0 }) {
  if (!(balance > 0)) throw new EngineInputError('below_min', 'balance');
  if (aprPct < 0) throw new EngineInputError('below_min', 'aprPct');
  if (others.length) return debtPayoffMany({ balance, aprPct, payment, extra, others, strategy, targetMonths });
  const r = aprPct / 100 / 12;
  const run = (pay) => {
    if (!(pay > balance * r + 0.005)) return null; // never paid off
    let bal = balance; let months = 0; let interest = 0; const yearly = [];
    while (bal > 0.005 && months < 1200) {
      const i = bal * r; interest += i; bal = bal + i - Math.min(pay, bal + i); months += 1;
      if (months % 12 === 0 || bal <= 0.005) yearly.push({ year: Math.ceil(months / 12), balance: round(Math.max(bal, 0)) });
    }
    return { months, interest, yearly };
  };
  const a = run(payment);
  if (!a) throw new EngineInputError('below_min', 'payment');
  const b = extra > 0 ? run(payment + extra) : null;
  return {
    values: {
      payoff: [Math.floor(a.months / 12), a.months % 12, 0], months: a.months, interest: round(a.interest), total: round(balance + a.interest),
      minPayment: round(balance * r, 2),
      extraPayoff: b ? [Math.floor(b.months / 12), b.months % 12, 0] : null, extraInterestSaved: b ? round(a.interest - b.interest) : null, extraInterest: b ? round(b.interest) : null,
      bars: a.yearly.map((y) => ({ label: String(y.year), value: y.balance })), yearly: a.yearly,
      payNeeded: targetMonths > 0 ? round(annuity(balance, r, targetMonths), 2) : null, otherOrderInterest: null, otherOrderExtraInterest: null, rows: [],
    },
    assumptions: ['The rate stays the same, interest is charged monthly on the balance and no new spending is added; fees and minimum payment rules of the card are not included.'],
  };
}

function debtPayoffMany({ balance, aprPct, payment, extra, others, strategy, targetMonths }) {
  const debts = [{ label: 'A', balance, apr: aprPct, pay: payment }, ...others.map((o) => ({ label: o.label, balance: o.balance, apr: o.aprPct, pay: o.payment }))]
    .map((d) => ({ ...d, r: d.apr / 100 / 12 }));
  const pays = debts.reduce((x, d) => x + d.pay, 0);
  const a = debtPlan(debts, pays, strategy);
  if (!a) throw new EngineInputError('below_min', 'payment');
  const b = extra > 0 ? debtPlan(debts, pays + extra, strategy) : null;
  // Like for like: the other order is run on the same payments as each figure
  // it sits beside (without the extra next to "Total interest", with it next to
  // "Total interest, with the extra"), and the table follows the headline.
  const otherStrategy = strategy === 'snowball' ? 'avalanche' : 'snowball';
  const other = debtPlan(debts, pays, otherStrategy);
  const otherExtra = b ? debtPlan(debts, pays + extra, otherStrategy) : null;
  // The smallest total, at least the payments entered, that clears every debt
  // within the target months under the same order (bisection to the cent).
  let payNeeded = null;
  if (targetMonths > 0) {
    const fits = (t) => { const p = debtPlan(debts, t, strategy); return p && p.months <= targetMonths; };
    if (fits(pays)) payNeeded = round(pays, 2);
    else {
      let lo = pays; let hi = Math.max(pays, debts.reduce((x, d) => x + d.balance, 0) * 2);
      while (!fits(hi)) hi *= 2;
      while (hi - lo > 0.005) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
      payNeeded = Math.ceil(hi * 100) / 100;
    }
  }
  const total = debts.reduce((x, d) => x + d.balance, 0);
  return {
    values: {
      payoff: DEBT_YMD(a.months), months: a.months, interest: round(a.interest), total: round(total + a.interest),
      minPayment: round(debts.reduce((x, d) => x + d.balance * d.r, 0), 2),
      extraPayoff: b ? DEBT_YMD(b.months) : null, extraInterestSaved: b ? round(a.interest - b.interest) : null, extraInterest: b ? round(b.interest) : null,
      bars: a.yearly.map((y) => ({ label: String(y.year), value: y.balance })), yearly: a.yearly,
      payNeeded, otherOrderInterest: other ? round(other.interest) : null, otherOrderExtraInterest: otherExtra ? round(otherExtra.interest) : null,
      rows: [...a.debts].sort((x, y) => x.months - y.months).map((d) => ({ debt: d.label, balance: round(d.balance), aprPct: d.apr, paidOff: DEBT_YMD(d.months), interest: round(d.interest) })),
    },
    assumptions: [
      'The rates stay the same, interest is charged monthly on each balance and no new spending is added; fees and minimum payment rules of the cards are not included.',
      strategy === 'snowball' ? 'Money left over after each debt\'s own payment goes to the smallest balance first (snowball); a debt paid off frees its payment for the next one.' : 'Money left over after each debt\'s own payment goes to the highest rate first (avalanche); a debt paid off frees its payment for the next one.',
    ],
  };
}

// Durations written as H:MM:SS, H:MM, a bare number of hours, or with units
// (1h 30m 15s). Two parts (a:b) are hours and minutes, or with
// twoPart 'ms' minutes and seconds (race times). Returns seconds, or throws
// invalid_time for the field.
export function parseDuration(text, field, twoPart = 'hm') {
  const s = String(text).trim().toLowerCase().replace(',', '.');
  let m = s.match(/^(\d+(?:\.\d+)?)$/);
  if (m) return Math.round(Number(m[1]) * 3600);
  m = s.match(/^(\d+):([0-5]?\d)(?::([0-5]?\d(?:\.\d+)?))?$/);
  if (m) return m[3] === undefined && twoPart === 'ms' ? Number(m[1]) * 60 + Number(m[2]) : Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3] || 0);
  m = s.match(/^(?:(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours?|std|stunden?|heures?|ore|horas?))?\s*(?:(\d+(?:\.\d+)?)\s*(?:m|min|mins|minutes?|minuten?|minuti|minutos?))?\s*(?:(\d+(?:\.\d+)?)\s*(?:s|sec|secs|seconds?|sek|sekunden?|secondes?|secondi|segundos?))?$/);
  if (m && (m[1] || m[2] || m[3])) return Math.round(Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0));
  throw new EngineInputError('invalid_time', field);
}
export const hms = (sec) => {
  const neg = sec < 0; let t = Math.round(Math.abs(sec));
  const h = Math.floor(t / 3600); t -= h * 3600; const mm = Math.floor(t / 60); const ss = t - mm * 60;
  return `${neg ? '-' : ''}${h}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

// Adding or subtracting durations (hours, minutes and seconds).
export function timeCalc({ a, op, b }) {
  if (op !== 'add' && op !== 'subtract') throw new EngineInputError('invalid_option', 'op');
  const x = parseDuration(a, 'a'); const y = parseDuration(b, 'b');
  const r = op === 'add' ? x + y : x - y;
  const abs = Math.abs(r);
  return { values: { result: hms(r), hours: round(r / 3600, 4), minutes: round(r / 60, 2), seconds: r, daysHours: [Math.floor(abs / 86400), Math.floor((abs % 86400) / 3600), Math.round((abs % 3600) / 60)] } };
}

// 24 hour clock (military time) and 12 hour clock.
export function clock24({ time }) {
  const [h, m] = time.split(':').map(Number);
  const h12 = h % 12 || 12; const ampm = h < 12 ? 'AM' : 'PM';
  const pad = (n) => String(n).padStart(2, '0');
  const table = Array.from({ length: 24 }, (_, i) => ({ h24: `${pad(i)}:00`, military: `${pad(i)}00`, h12: `${i % 12 || 12}:00 ${i < 12 ? 'AM' : 'PM'}` }));
  return { values: { h12: `${h12}:${pad(m)} ${ampm}`, h24: `${pad(h)}:${pad(m)}`, military: `${pad(h)}${pad(m)}`, table } };
}

// Running pace: pace and speed from a distance and a time, the same pace over
// the standard race distances, and a Riegel prediction (T2 = T1 x (D2/D1)^1.06).
const RACES = [['5k', 5], ['10k', 10], ['half', 21.0975], ['marathon', 42.195]];
export function runPace({ distance, unit, time }) {
  const k = { km: 1, mi: 1.609344 }[unit];
  if (!k) throw new EngineInputError('invalid_option', 'unit');
  if (!(distance > 0)) throw new EngineInputError('below_min', 'distance');
  const sec = parseDuration(time, 'time', 'ms');
  if (!(sec > 0)) throw new EngineInputError('below_min', 'time');
  const km = distance * k;
  const perKm = sec / km;
  const mmss = (s) => { const t = Math.round(s); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const races = RACES.map(([id, d]) => ({ race: id, samePace: hms(perKm * d), riegel: hms(sec * (d / km) ** 1.06) }));
  return { values: { paceKm: `${mmss(perKm)} /km`, paceMi: `${mmss(perKm * 1.609344)} /mi`, kmh: round(3600 / perKm, 2), mph: round(3600 / perKm / 1.609344, 2), races } };
}

// Home affordability by debt to income ratios: the housing payment (loan,
// property tax and insurance) is at most the front ratio of gross monthly
// income, and all debts together at most the back ratio.
export function homeAffordability({ income, debts = 0, down = 0, ratePct, years, taxInsPct = 1.5, frontPct = 28, backPct = 36 }) {
  if (!(income > 0)) throw new EngineInputError('below_min', 'income');
  const monthly = income / 12;
  const budget = Math.min((monthly * frontPct) / 100, (monthly * backPct) / 100 - debts);
  if (!(budget > 0)) throw new EngineInputError('below_min', 'income');
  const n = Math.round(years * 12); const r = ratePct / 100 / 12;
  const a = r === 0 ? 1 / n : r / (1 - (1 + r) ** -n);
  const t = taxInsPct / 100 / 12;
  // When the property tax and insurance on the down payment alone use up the
  // budget, no loan is needed and the price is the one whose tax and insurance
  // equal the budget, not the whole down payment.
  const priceFor = (l) => (l > 0 ? l + down : Math.min(down, budget / t));
  const loan = Math.max(0, (budget - down * t) / (a + t));
  const price = priceFor(loan);
  const atRate = (pct) => { const rr = pct / 100 / 12; const aa = rr === 0 ? 1 / n : rr / (1 - (1 + rr) ** -n); const l = Math.max(0, (budget - down * t) / (aa + t)); return round(priceFor(l)); };
  const table = [-1, -0.5, 0, 0.5, 1].map((d) => ratePct + d).filter((p) => p >= 0).map((p) => ({ ratePct: round(p, 2), price: atRate(p) }));
  return {
    values: { price: round(price), loan: round(loan), payment: round(budget), principalInterest: round(loan * a), taxIns: round(price * t), frontLimit: round((monthly * frontPct) / 100), backLimit: round((monthly * backPct) / 100 - debts), table },
    assumptions: ['Debt to income limits of 28% (housing) and 36% (all debts) of gross income, the usual US guideline; a fixed rate; property tax and insurance as a share of the price.'],
  };
}
