// Family l1work: engine functions (owned by its builder).
//
// Work, money and freight tools that answer a need no other tool covers: the
// national currencies the euro replaced, the value of an early payment
// discount, the density based US freight class, the time until or since a
// moment, and a weekly time card. Pure functions; every input is checked here.
// Constants are the irrevocable euro rates (Regulation (EC) No 2866/98 as
// amended) and the 13 step freight density scale in force since 19 July 2025.

import { EngineInputError } from '../../core.js';
import { instantsForWallTime, resolveWall } from '../../engines/time.js';
import { offsetMinutes, isTimeZone, formatHm } from '../../../toolkit/calc/time-zones.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const oneOf = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const list = (v, field, max) => {
  if (!Array.isArray(v) || v.length < 1) throw err('too_few_items', field);
  if (v.length > max) throw err('too_many_items', field);
  return v;
};
const qty = (n, u) => ({ n, u });
// Half a cent goes up even when the float sits just below it (18,394.565).
const cents = (x) => {
  const c = x * 100;
  return Math.round(Math.abs(c) < 1e14 ? Number(c.toPrecision(15)) : c) / 100;
};
const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
const grouped = (x, digits) => new Intl.NumberFormat('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(x);

// ---- 1. Currencies the euro replaced --------------------------------------------------------

// Units of the old currency for one euro, and the year the country adopted it.
export const EURO_RATES = [
  ['DEM', 1.95583, 1999], ['FRF', 6.55957, 1999], ['ITL', 1936.27, 1999], ['ESP', 166.386, 1999],
  ['ATS', 13.7603, 1999], ['BEF', 40.3399, 1999], ['NLG', 2.20371, 1999], ['PTE', 200.482, 1999],
  ['IEP', 0.787564, 1999], ['FIM', 5.94573, 1999], ['LUF', 40.3399, 1999], ['GRD', 340.75, 2001],
  ['SIT', 239.64, 2007], ['CYP', 0.585274, 2008], ['MTL', 0.4293, 2008], ['SKK', 30.126, 2009],
  ['EEK', 15.6466, 2011], ['LVL', 0.702804, 2014], ['LTL', 3.4528, 2015], ['HRK', 7.5345, 2023],
  ['BGN', 1.95583, 2026],
];
// The franc in use before 1960: 100 old francs became one new franc.
const OLD_FRANC = 'FRF1959';
export const OLD_CURRENCIES = ['DEM', 'FRF', OLD_FRANC, ...EURO_RATES.slice(2).map((r) => r[0])];

const euroRate = (code) => {
  if (code === OLD_FRANC) return { rate: 655.957, year: 1999 };
  const row = EURO_RATES.find((r) => r[0] === code);
  return { rate: row[1], year: row[2] };
};
const symbol = (code) => (code === OLD_FRANC ? 'FRF (1959)' : code);

export function l1OldCurrency({ amount, oldCurrency, direction }) {
  need(amount, 'amount', { min: 0, max: 1e12 });
  oneOf(oldCurrency, OLD_CURRENCIES, 'oldCurrency');
  oneOf(direction, ['toEuro', 'fromEuro'], 'direction');
  const { rate, year } = euroRate(oldCurrency);
  // The table starts from the exact euro value; only what is shown is rounded.
  const exact = direction === 'toEuro' ? amount / rate : amount;
  const euro = direction === 'toEuro' ? cents(exact) : amount;
  const old = direction === 'toEuro' ? amount : cents(amount * rate);
  return {
    values: {
      headline: direction === 'toEuro' ? `${grouped(euro, 2)} EUR` : `${grouped(old, 2)} ${symbol(oldCurrency)}`,
      euro: `${grouped(euro, 2)} EUR`,
      old: `${grouped(old, 2)} ${symbol(oldCurrency)}`,
      rate: `1 EUR = ${rate} ${symbol(oldCurrency)}`,
      year: String(year),
      rows: OLD_CURRENCIES.map((code) => {
        const r = euroRate(code);
        return { currency: code, rate: String(r.rate), amount: code === oldCurrency ? old : cents(exact * r.rate), year: String(r.year) };
      }),
    },
  };
}

// ---- 2. Early payment discount (2/10 net 30, Skonto) ----------------------------------------

export function l1EarlyPayment({ invoice, discount, discountDays, netDays, basis, loanRate }) {
  need(invoice, 'invoice', { exclusiveMin: 0, max: 1e12 });
  need(discount, 'discount', { exclusiveMin: 0, max: 50 });
  need(discountDays, 'discountDays', { min: 0, max: 365, int: true });
  need(netDays, 'netDays', { min: 1, max: 730, int: true });
  if (netDays <= discountDays) throw err('below_min', 'netDays');
  oneOf(basis, ['365', '360'], 'basis');
  need(loanRate, 'loanRate', { min: 0, max: 100 });
  const year = Number(basis);
  const days = netDays - discountDays;
  const saved = cents((invoice * discount) / 100);
  const pay = cents(invoice - saved);
  // The return on paying early, for one period of `days`.
  const period = discount / (100 - discount);
  const loanCost = cents((pay * (loanRate / 100) * days) / year);
  return {
    values: {
      pay, saved, days,
      simple: period * (year / days) * 100,
      effective: ((1 + period) ** (year / days) - 1) * 100,
      loanCost,
      net: cents(saved - loanCost),
      rows: [1, 2, 3, 4, 5].map((d) => ({
        discount: d,
        pay: cents(invoice - cents((invoice * d) / 100)),
        saved: cents((invoice * d) / 100),
        simple: (d / (100 - d)) * (year / days) * 100,
      })),
    },
  };
}

// ---- 3. US freight class by density ---------------------------------------------------------

// [minimum density in lb/ft³, class], from the lightest band to the densest.
export const FREIGHT_SCALE = [
  [0, '400'], [1, '300'], [2, '250'], [4, '175'], [6, '125'], [8, '100'], [10, '92.5'],
  [12, '85'], [15, '70'], [22.5, '65'], [30, '60'], [35, '55'], [50, '50'],
];
const IN_CM = 2.54;
const LB_KG = 0.45359237;
const FT3_IN3 = 1728;
const LBFT3_KGM3 = 16.018463373960138;
const FT3_M3 = 0.028316846592;

// Two decimals, but never rounded up into the next class (7.996 reads 7.99).
const shownDensity = (density, at) => {
  const next = FREIGHT_SCALE[at + 1]?.[0];
  return next && Math.round(density * 100) / 100 >= next ? Math.floor(density * 100) / 100 : density;
};

export function l1FreightClass({ unit, pieces }) {
  oneOf(unit, ['us', 'metric'], 'unit');
  list(pieces, 'pieces', 20);
  const k = unit === 'us' ? 1 : 1 / IN_CM;
  let lb = 0;
  let ft3 = 0;
  let count = 0;
  pieces.forEach((p, i) => {
    const at = (name) => `pieces.${i}.${name}`;
    need(p.count, at('count'), { min: 1, max: 1000, int: true });
    for (const side of ['length', 'width', 'height']) need(p[side], at(side), { exclusiveMin: 0, max: 5000 });
    need(p.weight, at('weight'), { exclusiveMin: 0, max: 100000 });
    count += p.count;
    lb += p.count * (unit === 'us' ? p.weight : p.weight / LB_KG);
    ft3 += (p.count * (p.length * k) * (p.width * k) * (p.height * k)) / FT3_IN3;
  });
  const density = lb / ft3;
  // Ignore floating point noise just under a limit (exactly 8 lb/ft³ is class 100).
  const at = FREIGHT_SCALE.reduce((best, [min], i) => (density >= min * (1 - 1e-12) ? i : best), 0);
  const next = FREIGHT_SCALE[at + 1];
  const weight = unit === 'us' ? qty(lb, 'lb') : qty(lb * LB_KG, 'kg');
  const volume = (v) => (unit === 'us' ? qty(v, 'ft³') : qty(v * FT3_M3, 'm³'));
  return {
    values: {
      class: `Class ${FREIGHT_SCALE[at][1]}`,
      density: qty(shownDensity(density, at), 'lb/ft³'),
      densityMetric: qty(density * LBFT3_KGM3, 'kg/m³'),
      weight, volume: volume(ft3), count,
      nextClass: next ? `Class ${next[1]}, from ${next[0]} lb/ft³` : null,
      nextVolume: next ? volume(lb / next[0]) : null,
      rows: FREIGHT_SCALE.map(([min, cls], i) => {
        const max = FREIGHT_SCALE[i + 1]?.[0];
        return {
          range: i === 0 ? `Under ${max}` : max ? `${min} to under ${max}` : `${min} or more`,
          class: cls,
          here: i === at ? 'Your shipment' : '',
        };
      }),
    },
  };
}

// ---- 4. Time until or since a moment --------------------------------------------------------

const MIN = 60000;
const DAY = 86400000;
const utcDay = (iso) => Date.parse(`${iso}T00:00:00Z`);
const isoOf = (ms) => new Date(ms).toISOString().slice(0, 10);
const minutesOf = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const addMonths = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return isoOf(Date.UTC(y, m - 1 + n, Math.min(d, last)));
};

export function l1TimeUntil({ target, from, zone }) {
  if (!isTimeZone(zone)) throw err('invalid_zone', 'zone');
  const instant = (value, field) => {
    const [date, time] = String(value).split('T');
    const year = Number(date.slice(0, 4));
    if (year < 1900 || year > 2200) throw err('invalid_datetime', field);
    // A skipped time is refused; of a repeated one the first is used, and said.
    const { t: ms, ambiguous } = resolveWall(`${date}T${time}`, zone, 'earlier', field);
    return { date, time, ms, ambiguous };
  };
  const t = instant(target, 'target');
  const f = instant(from, 'from');
  const [a, b] = t.ms >= f.ms ? [f, t] : [t, f];
  const elapsed = Math.round((b.ms - a.ms) / MIN);
  // Whole calendar days first, then the real hours and minutes that remain, so
  // a day on which the clocks change still counts as one day.
  // A whole day that lands on a skipped time counts from the end of the gap.
  const after = (iso) => {
    const [first] = instantsForWallTime(`${iso}T${a.time}`, zone);
    if (first !== undefined) return first;
    const wall = Date.parse(`${iso}T${a.time}:00Z`);
    return wall - offsetMinutes(zone, wall - DAY) * MIN;
  };
  let days = Math.max(0, Math.round((utcDay(b.date) - utcDay(a.date)) / DAY));
  while (days > 0 && after(isoOf(utcDay(a.date) + days * DAY)) > b.ms) days -= 1;
  const rest = days === 0 ? elapsed : Math.round((b.ms - after(isoOf(utcDay(a.date) + days * DAY))) / MIN);
  const [ya, ma] = a.date.split('-').map(Number);
  const [yb, mb] = b.date.split('-').map(Number);
  let months = (yb - ya) * 12 + (mb - ma);
  while (months > 0 && after(addMonths(a.date, months)) > b.ms) months -= 1;
  const lastMonth = addMonths(a.date, months);
  let monthDays = Math.max(0, Math.round((utcDay(b.date) - utcDay(lastMonth)) / DAY));
  while (monthDays > 0 && after(isoOf(utcDay(lastMonth) + monthDays * DAY)) > b.ms) monthDays -= 1;
  const h = Math.floor(rest / 60);
  const m = rest % 60;
  const parts = [days && plural(days, 'day'), h && plural(h, 'hour'), m && plural(m, 'minute')].filter(Boolean);
  const shift = offsetMinutes(zone, b.ms) - offsetMinutes(zone, a.ms);
  return {
    values: {
      span: parts.length ? parts.join(', ') : '0 minutes',
      kind: elapsed === 0 ? 'now' : t.ms > f.ms ? 'until' : 'since',
      ymd: [Math.floor(months / 12), months % 12, monthDays],
      weeks: [Math.floor(days / 7), days % 7],
      hours: elapsed / 60,
      minutes: elapsed,
      seconds: elapsed * 60,
      date: t.date,
    },
    assumptions: shift ? [`The clocks change between the two moments (${shift > 0 ? '+' : '-'}${Math.abs(shift)} minutes); the hours, minutes and seconds count the time that really passes.`] : [],
    warnings: a.ambiguous || b.ambiguous ? ['ambiguous_local_time'] : [],
  };
}

// ---- 5. Weekly time card --------------------------------------------------------------------

export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function l1TimeCard({ shifts, rounding, rate, overtimeAfter, multiplier }) {
  list(shifts, 'shifts', 21);
  oneOf(rounding, ['0', '5', '6', '15'], 'rounding');
  need(rate, 'rate', { min: 0, max: 1e7 });
  need(overtimeAfter, 'overtimeAfter', { min: 0, max: 168 });
  need(multiplier, 'multiplier', { min: 1, max: 5 });
  const step = Number(rounding);
  const near = (min) => (step ? Math.round(min / step) * step : min);
  let total = 0;
  let breaks = 0;
  let emptied = false;
  const rows = shifts.map((s, i) => {
    oneOf(s.day, WEEKDAYS, `shifts.${i}.day`);
    need(s.breakMinutes, `shifts.${i}.breakMinutes`, { min: 0, max: 720, int: true });
    const start = near(minutesOf(s.start));
    let end = near(minutesOf(s.end));
    // An end at or before the start is on the next day; equal raw times are an
    // empty line, not 24 hours.
    if (s.start === s.end) throw err('end_before_start', `shifts.${i}.end`);
    if (minutesOf(s.end) < minutesOf(s.start)) end += 1440;
    const raw = ((minutesOf(s.end) - minutesOf(s.start) + 1440) % 1440) - s.breakMinutes;
    if (raw < 0) throw err('break_longer_than_shift', `shifts.${i}.breakMinutes`);
    const worked = Math.max(0, end - start - s.breakMinutes);
    if (worked === 0 && raw > 0) emptied = true;
    total += worked;
    breaks += s.breakMinutes;
    return { day: s.day, start: formatHm(start), end: formatHm(end), breakMinutes: s.breakMinutes, worked, decimal: worked / 60 };
  });
  const limit = overtimeAfter * 60;
  const overtime = Math.max(0, total - limit);
  const regular = total - overtime;
  const regularPay = cents((regular / 60) * rate);
  const overtimePay = cents((overtime / 60) * rate * multiplier);
  return {
    values: {
      total, decimal: total / 60, regular, overtime, breaks,
      regularPay, overtimePay, pay: cents(regularPay + overtimePay),
      shifts: rows.length, average: total / rows.length, rows,
    },
    assumptions: emptied ? ['Rounding the clock times leaves no paid time in at least one shift. Choose no rounding to count it.'] : [],
  };
}

export const ENGINES = {
  EVERYDAY: { l1OldCurrency, l1EarlyPayment, l1FreightClass, l1TimeUntil, l1TimeCard },
};
