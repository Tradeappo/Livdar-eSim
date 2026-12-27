// Batch 13 engines: prayer times and the Ramadan timetable, statutory holiday
// entitlement (UK, Germany, France, Spain, Poland), decimal hours, part time
// salary, golden and blue hour, steps to miles, glove size and credit card
// interest. Pure functions: { values, assumptions } or EngineInputError.

import { EngineInputError, round } from '../core.js';
import { wallParts, formatOffset } from './time.js';
import { solarDayAt, julianToMs, hourAngle, zoneFor } from './sun.js';
import { checkCoord } from './geo.js';
import { hijriDate } from './batch12.js';
import { MONEY_MAX } from '../families/money-max.js';

const DAY = 86400000;
const MIN = 60000;
const RAD = Math.PI / 180;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const parseDate = (s, field) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) throw new EngineInputError('invalid_date', field);
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (iso(t) !== s) throw new EngineInputError('invalid_date', field);
  return t;
};
const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const clockAt = (t, zone) => {
  const p = wallParts(t, zone);
  return { ...p, zone, offset: formatOffset(p.offsetMinutes) };
};
// Round an instant to the minute: nearest, or up (ceil) as Indonesian and
// Malaysian tables do after the safety margin.
const toMinute = (t, up = false) => (up ? Math.ceil(t / MIN) : Math.round(t / MIN)) * MIN;

// ---- Prayer times -----------------------------------------------------------

// Fajr and Isha angles below the horizon; ishaMinutes: Isha a fixed time after
// Maghrib. ihtiyat: safety minutes added to each time (subtracted from sunrise),
// with times rounded up, as in the tables of the Indonesian Ministry of
// Religious Affairs.
export const PRAYER_METHODS = {
  mwl: { fajr: 18, isha: 17 },
  isna: { fajr: 15, isha: 15 },
  egypt: { fajr: 19.5, isha: 17.5 },
  makkah: { fajr: 18.5, ishaMinutes: 90 },
  karachi: { fajr: 18, isha: 18 },
  kemenag: { fajr: 20, isha: 18, ihtiyat: 2 },
};

function prayerDay(lat, lon, date, zone, m, asrFactor) {
  const { transit, decl } = solarDayAt(lon, date, zone);
  const at = (alt, sign) => {
    const w = hourAngle(lat, decl, alt);
    return typeof w === 'number' ? julianToMs(transit + (sign * w) / 360) : null;
  };
  const sunrise = at(-0.833, -1);
  const sunset = at(-0.833, 1);
  if (sunrise == null || sunset == null) return null; // polar day or night
  const night = DAY - (sunset - sunrise);
  let highLat = false;
  let fajr = at(-m.fajr, -1);
  if (fajr == null) { fajr = sunrise - night / 7; highLat = true; }
  let isha = m.ishaMinutes ? sunset + m.ishaMinutes * MIN : at(-m.isha, 1);
  if (isha == null) { isha = sunset + night / 7; highLat = true; }
  // Asr: the shadow of an object equals asrFactor times its length plus its
  // shadow at noon.
  const asrAlt = Math.atan(1 / (asrFactor + Math.tan(Math.abs(lat - decl) * RAD))) / RAD;
  const asr = at(asrAlt, 1);
  const dhuhr = julianToMs(transit);
  const ih = (m.ihtiyat || 0) * MIN;
  const up = ih > 0;
  const t = {
    fajr: toMinute(fajr + ih, up), sunrise: toMinute(sunrise - ih), dhuhr: toMinute(dhuhr + ih, up),
    asr: asr == null ? null : toMinute(asr + ih, up), maghrib: toMinute(sunset + ih, up), isha: toMinute(isha + ih, up),
  };
  t.imsak = t.fajr - 10 * MIN;
  return { t, highLat };
}

export function prayerTimes({ place, date, method = 'mwl', asr = 'standard', table = 'week' }, ctx) {
  if (!place || typeof place.lat !== 'number') throw new EngineInputError('required', 'place');
  checkCoord(place.lat, place.lon, 'place');
  const t0 = parseDate(date, 'date');
  const m = PRAYER_METHODS[method];
  if (!m) throw new EngineInputError('invalid_option', 'method');
  const factor = { standard: 1, hanafi: 2 }[asr];
  if (!factor) throw new EngineInputError('invalid_option', 'asr');
  if (!['week', 'month', 'ramadan'].includes(table)) throw new EngineInputError('invalid_option', 'table');
  if (Math.abs(place.lat) > 65) throw new EngineInputError('above_max', 'place');
  const zone = zoneFor(place, ctx);
  const day = prayerDay(place.lat, place.lon, date, zone, m, factor);
  if (!day) throw new EngineInputError('above_max', 'place');

  // Table: the 7 or 30 days from the date, or the month of Ramadan (Umm
  // al-Qura) that contains the date or comes next.
  let start = t0;
  let count = table === 'week' ? 7 : 30;
  let ramadan = null;
  if (table === 'ramadan') {
    const h = hijriDate({ mode: 'toHijri', date });
    let r = h.values.months[8];
    let next = h.values.months[9];
    if (h.values.hMonthName !== 'ramadan' && h.values.ramadanStarts && parseDate(h.values.ramadanStarts, 'date') < t0) {
      const n = hijriDate({ mode: 'toGregorian', hYear: h.values.hYear + 1, hMonth: '9', hDay: 1 });
      r = n.values.months[8]; next = n.values.months[9];
    }
    start = parseDate(r.starts, 'date');
    count = r.days || Math.round((parseDate(next.starts, 'date') - start) / DAY);
    ramadan = { starts: r.starts, days: count, eid: iso(start + count * DAY) };
  }
  const hm = (v) => (v == null ? null : wallParts(v, zone).time);
  const rows = [];
  let highLat = day.highLat;
  for (let i = 0; i < count; i += 1) {
    const d = iso(start + i * DAY);
    const x = prayerDay(place.lat, place.lon, d, zone, m, factor);
    if (!x) continue;
    highLat ||= x.highLat;
    rows.push({ n: i + 1, date: d, imsak: hm(x.t.imsak), fajr: hm(x.t.fajr), sunrise: hm(x.t.sunrise), dhuhr: hm(x.t.dhuhr), asr: hm(x.t.asr), maghrib: hm(x.t.maghrib), isha: hm(x.t.isha) });
  }
  const c = (k) => (day.t[k] == null ? null : clockAt(day.t[k], zone));
  const assumptions = [
    `Times in ${zone}, computed from the sun's position: Fajr at ${m.fajr} degrees below the horizon, ${m.ishaMinutes ? `Isha ${m.ishaMinutes} minutes after Maghrib` : `Isha at ${m.isha} degrees`}, Asr when a shadow is ${factor === 1 ? 'once' : 'twice'} the object's length plus its noon shadow; Imsak is 10 minutes before Fajr.`,
    'Your mosque or national authority may add a few minutes of precaution or use another convention; follow its timetable where they differ.',
  ];
  if (m.ihtiyat) assumptions.push(`A ${m.ihtiyat} minute precaution (ihtiyat) is added and times are rounded up, as in the timetables of the Indonesian Ministry of Religious Affairs.`);
  if (highLat) assumptions.push('At this latitude the sky does not get dark enough on some dates: Fajr and Isha then use one seventh of the night.');
  if (table === 'ramadan') assumptions.push('Ramadan dates follow the Umm al-Qura calendar; where the month starts on a local Moon sighting it can begin a day later.');
  return {
    values: {
      imsak: c('imsak'), fajr: c('fajr'), sunrise: c('sunrise'), dhuhr: c('dhuhr'), asr: c('asr'), maghrib: c('maghrib'), isha: c('isha'),
      zone, ramadanStarts: ramadan ? ramadan.starts : null, ramadanDays: ramadan ? ramadan.days : null, eid: ramadan ? ramadan.eid : null,
      rows,
    },
    assumptions,
  };
}

// ---- Statutory holiday entitlement -----------------------------------------

export function holidayEntitlement({ country, daysPerWeek = 5, months = 12, fullTimePct = 100, plYears = 10, contractDays = 0 }) {
  if (!['uk', 'de', 'fr', 'es', 'pl'].includes(country)) throw new EngineInputError('invalid_option', 'country');
  need(daysPerWeek, 'daysPerWeek', { min: 0.5, max: 7 });
  need(months, 'months', { min: 1, max: 12 });
  need(fullTimePct, 'fullTimePct', { min: 1, max: 100 });
  need(plYears, 'plYears', { min: 0, max: 60 });
  need(contractDays, 'contractDays', { min: 0, max: 60 });
  const share = months / 12;
  let full; let days; let basis; let ouvres = null; let workingDays = null;
  const assumptions = [];
  if (country === 'uk') {
    full = Math.min(5.6 * daysPerWeek, 28);
    basis = 'uk';
    full = Math.max(full, contractDays);
    // gov.uk (starting part way through a leave year): 1/12 of the year a
    // month, rounded up to the nearest half day (28 / 12 = 2.33 gives 2.5).
    days = months < 12 ? Math.ceil(full * share * 2 - 1e-9) / 2 : round(full, 1);
    assumptions.push('UK statutory minimum: 5.6 weeks a year, at most 28 days; bank holidays can be included. For part of a year it is 1/12 of the year for each month, rounded up to the nearest half day. Workers with irregular hours accrue 12.07% of the hours they work instead.');
  } else if (country === 'de') {
    full = (24 * Math.min(daysPerWeek, 6)) / 6;
    basis = 'de';
    full = Math.max(full, contractDays);
    // § 5 BUrlG: partial leave only with 6 months or fewer in the year; from
    // 7 months the 6 month waiting period ends within the year (§ 4).
    const raw = full * share;
    days = months <= 6 ? (raw % 1 >= 0.5 ? Math.ceil(raw) : round(raw, 1)) : round(full, 1);
    assumptions.push('Bundesurlaubsgesetz: at least 24 working days on a 6 day week (20 on a 5 day week). The full leave applies once the 6 month waiting period ends within the year and you do not leave in the first half of it; with 6 months or fewer in the year it is 1/12 for each full month, and a half day or more rounds up. Many contracts and collective agreements give more.');
  } else if (country === 'fr') {
    full = Math.max(30, contractDays);
    basis = 'fr';
    days = Math.min(Math.ceil(2.5 * months), 30);
    if (contractDays > 30) days = Math.ceil(contractDays * share);
    ouvres = Math.ceil((days * 5) / 6);
    assumptions.push('Code du travail: 2.5 working days (jours ouvrables, Monday to Saturday) for each month worked, 30 days a year, rounded up to a whole day. On the jours ouvres basis (Monday to Friday) that is 25 days.');
  } else if (country === 'es') {
    full = Math.max(30, contractDays);
    basis = 'es';
    days = round(full * share, 1);
    workingDays = round((days * Math.min(daysPerWeek, 7)) / 7, 1);
    assumptions.push('Estatuto de los Trabajadores, article 38: at least 30 calendar days a year, about 21 working days on a five day week; for part of a year the share is pro rata. Collective agreements often set the rounding and more days.');
  } else {
    full = plYears >= 10 ? 26 : 20;
    basis = plYears >= 10 ? 'pl26' : 'pl20';
    full = Math.max(Math.ceil(full * (fullTimePct / 100)), contractDays);
    days = Math.ceil(full * share);
    assumptions.push('Kodeks pracy, article 154: 20 days with under 10 years of service, 26 days with 10 years or more (school years count: up to 8 for a degree). A part time job gets the share of full time and a part of a year 1/12 per month, rounded up to a whole day.');
  }
  return {
    values: {
      days, fullYear: round(full, 1), perMonth: round((country === 'fr' ? 2.5 : full / 12), 2),
      weeks: country === 'fr' || country === 'es' ? null : round(days / Math.min(daysPerWeek, country === 'de' ? 6 : 7), 1),
      ouvres, workingDays, basis,
    },
    assumptions,
  };
}

// ---- Decimal hours -----------------------------------------------------------

// Accepts 7.75, 7,75 (decimal hours), 7:45, 7h45, 7 h 45 min (hours and
// minutes) and 45m (minutes).
export function decimalHours({ time }) {
  const s = String(time ?? '').trim().toLowerCase();
  let minutes;
  let m;
  if ((m = /^(\d{1,4})\s*(?::|h)\s*(\d{1,2})?\s*(?:m|min)?$/.exec(s))) {
    const mm = m[2] ? Number(m[2]) : 0;
    if (mm > 59) throw new EngineInputError('invalid_format', 'time');
    minutes = Number(m[1]) * 60 + mm;
  } else if ((m = /^(\d{1,5})\s*(?:m|min)$/.exec(s))) {
    minutes = Number(m[1]);
  } else if ((m = /^(\d{1,4})(?:[.,](\d{1,4}))?$/.exec(s))) {
    minutes = Number(`${m[1]}.${m[2] || 0}`) * 60;
  } else throw new EngineInputError('invalid_format', 'time');
  if (minutes > 9999 * 60) throw new EngineInputError('above_max', 'time');
  const whole = Math.round(minutes);
  const decimal = minutes / 60;
  const table = [];
  for (let mm = 5; mm <= 60; mm += 5) table.push({ minutes: mm, decimal: round(mm / 60, 3), industrial: Math.round((mm / 60) * 100) });
  return {
    values: {
      totalMinutes: whole, minutesTotal: whole, decimal: round(decimal, 4), hours: Math.floor(whole / 60), minutes: whole % 60,
      industrial: Math.round(decimal * 100) % 100, table,
    },
    assumptions: ['Decimal hours = hours + minutes / 60, so 45 minutes is 0.75 h. Industrial minutes (Industrieminuten) divide an hour into 100: 45 minutes is 75 industrial minutes.'],
  };
}

// ---- Part time salary --------------------------------------------------------

export function partTimeSalary({ salary, period = 'year', fullHours = 37.5, partHours, currency }) {
  need(salary, 'salary', { min: 0, exclusiveMin: true, max: MONEY_MAX });
  need(fullHours, 'fullHours', { min: 1, max: 80 });
  need(partHours, 'partHours', { min: 0, exclusiveMin: true, max: 80 });
  if (partHours > fullHours) throw new EngineInputError('above_max', 'partHours');
  const WEEKS = 52;
  const fullYear = { year: salary, month: salary * 12, week: salary * WEEKS, hour: salary * fullHours * WEEKS }[period];
  if (fullYear == null) throw new EngineInputError('invalid_option', 'period');
  const fte = partHours / fullHours;
  const year = fullYear * fte;
  return {
    values: {
      year: round(year, 2), month: round(year / 12, 2), week: round(year / WEEKS, 2), hour: round(fullYear / (fullHours * WEEKS), 2),
      ftePct: round(fte * 100, 1), fullYear: round(fullYear, 2), currency,
    },
    assumptions: ['Pro rata: the part time salary is the full time salary times your hours divided by the full time hours, with the same hourly rate. 52 weeks a year; gross pay before tax and contributions.'],
  };
}

// ---- Golden hour and blue hour ---------------------------------------------

export function goldenHour({ place, date }, ctx) {
  if (!place || typeof place.lat !== 'number') throw new EngineInputError('required', 'place');
  checkCoord(place.lat, place.lon, 'place');
  const t0 = parseDate(date, 'date');
  const zone = zoneFor(place, ctx);
  const dayOf = (d) => {
    const { transit, decl } = solarDayAt(place.lon, d, zone);
    const at = (alt, sign) => {
      const w = hourAngle(place.lat, decl, alt);
      return typeof w === 'number' ? julianToMs(transit + (sign * w) / 360) : null;
    };
    return { blueStart: at(-6, -1), goldStart: at(-4, -1), goldEnd: at(6, -1), eveGoldStart: at(6, 1), eveGoldEnd: at(-4, 1), blueEnd: at(-6, 1) };
  };
  const d = dayOf(date);
  const c = (t) => (t == null ? null : clockAt(t, zone));
  const mins = (a, b) => (a == null || b == null ? null : Math.round((b - a) / MIN));
  const hm = (t) => (t == null ? null : wallParts(t, zone).time);
  const rows = [];
  for (let i = 0; i < 7; i += 1) {
    const day = iso(t0 + i * DAY);
    const x = dayOf(day);
    rows.push({ date: day, morningStart: hm(x.goldStart), morningEnd: hm(x.goldEnd), eveningStart: hm(x.eveGoldStart), eveningEnd: hm(x.eveGoldEnd) });
  }
  return {
    values: {
      eveningStart: c(d.eveGoldStart), eveningEnd: c(d.eveGoldEnd), eveningBlueEnd: c(d.blueEnd),
      morningBlueStart: c(d.blueStart), morningStart: c(d.goldStart), morningEnd: c(d.goldEnd),
      eveningMinutes: mins(d.eveGoldStart, d.eveGoldEnd), morningMinutes: mins(d.goldStart, d.goldEnd), zone, rows,
    },
    assumptions: [`Times in ${zone}. Golden hour: the sun between 6 degrees above and 4 degrees below the horizon; blue hour: between 4 and 6 degrees below. Computed for a flat, clear horizon.`],
  };
}

// ---- Steps to miles ----------------------------------------------------------

export function stepsToMiles({ steps, height, unit = 'cm', sex = 'female', stride = 0 }) {
  need(steps, 'steps', { min: 1, max: 1e6 });
  if (!['cm', 'in'].includes(unit)) throw new EngineInputError('invalid_option', 'unit');
  if (!['female', 'male'].includes(sex)) throw new EngineInputError('invalid_option', 'sex');
  need(stride, 'stride', { min: 0, max: unit === 'cm' ? 150 : 60 });
  let strideCm;
  if (stride > 0) {
    strideCm = unit === 'cm' ? stride : stride * 2.54;
    if (strideCm < 30) throw new EngineInputError('below_min', 'stride');
  } else {
    need(height, 'height', { min: unit === 'cm' ? 100 : 40, max: unit === 'cm' ? 230 : 90 });
    const hCm = unit === 'cm' ? height : height * 2.54;
    strideCm = hCm * (sex === 'male' ? 0.415 : 0.413);
  }
  const km = (steps * strideCm) / 100000;
  return {
    values: {
      miles: round(km / 1.609344, 2), km: round(km, 2), strideCm: round(strideCm, 1), strideIn: round(strideCm / 2.54, 1),
      stepsPerMile: Math.round(160934.4 / strideCm), stepsPerKm: Math.round(100000 / strideCm), minutes: Math.round(steps / 100),
    },
    assumptions: [stride > 0 ? 'Distance = steps times the stride length you entered.' : `Stride estimated from height (${sex === 'male' ? '0.415' : '0.413'} times height), a common pedometer rule; measure 10 steps for a better figure.`, 'Walking time at about 100 steps a minute, a moderate pace.'],
  };
}

// ---- Glove size --------------------------------------------------------------

const GLOVE_LETTERS = [[6.5, 'XS'], [7.5, 'S'], [8.5, 'M'], [9.5, 'L'], [10.5, 'XL'], [11.5, 'XXL'], [Infinity, '3XL']];
const letterFor = (n) => GLOVE_LETTERS.find(([max]) => n <= max)[1];
export function gloveSize({ unit = 'cm', hand }) {
  if (!['cm', 'in'].includes(unit)) throw new EngineInputError('invalid_option', 'unit');
  need(hand, 'hand', { min: unit === 'cm' ? 12 : 5, max: unit === 'cm' ? 35 : 14 });
  const inches = unit === 'cm' ? hand / 2.54 : hand;
  const size = Math.min(Math.max(Math.ceil(inches * 2 - 1e-9) / 2, 5.5), 13);
  const table = [];
  for (let n = 6; n <= 12; n += 0.5) table.push({ size: n, letter: letterFor(n), cm: round(n * 2.54, 1), inches: n });
  return {
    values: { size, letter: letterFor(size), cm: round(inches * 2.54, 1), inches: round(inches, 2), table },
    assumptions: ['Glove size = hand circumference in inches around the knuckles, thumb excluded, rounded up to the next half size (EN 420 / ISO 21420 numbering). Letter sizes vary by brand; between two sizes take the larger one.'],
  };
}

// ---- Credit card interest ----------------------------------------------------

export function creditCardInterest({ balance, apr, payment, currency }) {
  need(balance, 'balance', { min: 0, exclusiveMin: true, max: MONEY_MAX });
  need(apr, 'apr', { min: 0, max: 100 });
  need(payment, 'payment', { min: 0, exclusiveMin: true, max: MONEY_MAX });
  // Card interest accrues daily on the balance (APR / 365) and is charged
  // monthly: a monthly rate of (1 + APR / 365) ^ (365 / 12) - 1.
  const r = (1 + apr / 100 / 365) ** (365 / 12) - 1;
  const firstInterest = balance * r;
  if (payment <= firstInterest) throw new EngineInputError('payment_too_low', 'payment');
  let b = balance; let months = 0; let interest = 0; let yInt = 0; let yPaid = 0;
  const rows = [];
  // For the chart: the balance and the interest paid so far at the start, at
  // the end of each year and at the last payment (in years, to the month).
  const drawdown = [{ year: 0, balance: round(balance, 2), interestPaid: 0 }];
  while (b > 0.005 && months < 1200) {
    const i = b * r; b += i; interest += i; yInt += i;
    const pay = Math.min(payment, b); b -= pay; yPaid += pay; months += 1;
    if (months % 12 === 0 || b <= 0.005) {
      rows.push({ year: Math.ceil(months / 12), interest: round(yInt, 2), paid: round(yPaid, 2), balance: round(Math.max(b, 0), 2) }); yInt = 0; yPaid = 0;
      drawdown.push({ year: round(months / 12, 2), balance: round(Math.max(b, 0), 2), interestPaid: round(interest, 2) });
    }
  }
  return {
    values: {
      months, years: round(months / 12, 1), totalInterest: round(interest, 2), totalPaid: round(balance + interest, 2),
      firstInterest: round(firstInterest, 2), monthlyRatePct: round(r * 100, 3), dailyRatePct: round(apr / 365, 4), rows, currency,
      drawdown,
    },
    assumptions: ['Interest accrues daily at APR / 365 and is added monthly; the same payment every month, no new purchases or fees. Your statement may use the average daily balance and a different cycle length.'],
  };
}
