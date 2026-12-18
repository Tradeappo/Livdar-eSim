// TIME and CALENDAR engines.
//
// Time zones come from the IANA database built into the browser and Node
// (Intl), never from a table of fixed offsets, so daylight saving time is
// applied for the actual date. A local wall time that does not exist (the hour
// skipped when clocks go forward) or exists twice (the hour repeated when they
// go back) is reported, not guessed: the reader chooses.

import { utcOffsetMinutes } from '../../atlas/geo.js';
import { EngineInputError } from '../core.js';

const MIN = 60000;
const DAY = 86400000;

const parseWall = (s) => {
  const [d, t] = s.split('T');
  const [y, mo, da] = d.split('-').map(Number);
  const [h, mi] = (t || '00:00').split(':').map(Number);
  return Date.UTC(y, mo - 1, da, h, mi);
};

// Every UTC instant whose local time in `zone` is the wall time `wall`
// ('YYYY-MM-DDTHH:MM'). 0 results: the time is skipped. 2: it is repeated.
export function instantsForWallTime(wall, zone) {
  const w = parseWall(wall);
  const offsets = new Set([utcOffsetMinutes(zone, new Date(w - DAY)), utcOffsetMinutes(zone, new Date(w)), utcOffsetMinutes(zone, new Date(w + DAY))]);
  const out = [];
  for (const off of offsets) {
    const t = w - off * MIN;
    if (utcOffsetMinutes(zone, new Date(t)) === off) out.push(t);
  }
  return [...new Set(out)].sort((a, b) => a - b);
}

// Local wall time of an instant in a zone, as parts.
export function wallParts(t, zone) {
  const off = utcOffsetMinutes(zone, new Date(t));
  const d = new Date(t + off * MIN);
  const pad = (n) => String(n).padStart(2, '0');
  return {
    date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
    weekday: d.getUTCDay(),
    offsetMinutes: off,
  };
}

export const formatOffset = (m) => {
  const sign = m < 0 ? '-' : '+';
  const a = Math.abs(m);
  return `UTC${sign}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
};

// Resolve a wall time to one instant, using `fold` for a repeated hour:
// 'earlier' (default) or 'later'. A skipped time throws, naming the field.
export function resolveWall(wall, zone, fold = 'earlier', field = 'datetime') {
  const ts = instantsForWallTime(wall, zone);
  if (ts.length === 0) throw new EngineInputError('nonexistent_local_time', field);
  return { t: fold === 'later' ? ts[ts.length - 1] : ts[0], ambiguous: ts.length > 1 };
}

// Engine: convert a local time in one zone to another zone.
export function convertTime({ datetime, from, to, fold }) {
  const { t, ambiguous } = resolveWall(datetime, from, fold);
  const src = wallParts(t, from);
  const dst = wallParts(t, to);
  const dayShift = Math.round((Date.parse(dst.date) - Date.parse(src.date)) / DAY);
  const warnings = ambiguous ? ['ambiguous_local_time'] : [];
  return {
    values: { from: { ...src, zone: from, offset: formatOffset(src.offsetMinutes) }, to: { ...dst, zone: to, offset: formatOffset(dst.offsetMinutes) }, differenceMinutes: dst.offsetMinutes - src.offsetMinutes, dayShift, utc: new Date(t).toISOString() },
    assumptions: ['Offsets come from the IANA time zone database for that exact date, including daylight saving time.'],
    warnings,
  };
}

// Engine: local arrival time from a departure time, a duration and two zones.
export function arrivalTime({ departure, from, to, hours, minutes, fold }) {
  const { t, ambiguous } = resolveWall(departure, from, fold, 'departure');
  const elapsed = (hours * 60 + minutes) * MIN;
  const arr = t + elapsed;
  const dep = wallParts(t, from);
  const a = wallParts(arr, to);
  return {
    values: { departure: { ...dep, zone: from, offset: formatOffset(dep.offsetMinutes) }, arrival: { ...a, zone: to, offset: formatOffset(a.offsetMinutes) }, dayShift: Math.round((Date.parse(a.date) - Date.parse(dep.date)) / DAY), elapsedMinutes: hours * 60 + minutes },
    assumptions: ['The duration is the elapsed time you enter, gate to gate as you define it.'],
    warnings: ambiguous ? ['ambiguous_local_time'] : [],
  };
}

const dayIndex = (iso) => Math.round(Date.parse(iso + 'T00:00:00Z') / DAY);
const isoOf = (idx) => new Date(idx * DAY).toISOString().slice(0, 10);

// Engine: days between two dates, with or without counting the end date, and
// the same span as weeks and days.
export function dateDifference({ start, end, inclusive }) {
  const a = dayIndex(start), b = dayIndex(end);
  if (b < a) throw new EngineInputError('end_before_start', 'end');
  const days = b - a + (inclusive ? 1 : 0);
  // Calendar months and days, counted from the start date forward.
  const s = new Date(start + 'T00:00:00Z');
  const e = new Date(isoOf(b + (inclusive ? 1 : 0)) + 'T00:00:00Z');
  let months = (e.getUTCFullYear() - s.getUTCFullYear()) * 12 + (e.getUTCMonth() - s.getUTCMonth());
  const step = (m) => { const x = new Date(s); const day = s.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(s.getUTCMonth() + m); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(day, last)); return x; };
  while (months > 0 && step(months) > e) months -= 1;
  const rest = Math.round((e - step(months)) / DAY);
  return { values: { days, weeks: Math.floor(days / 7), weekRemainder: days % 7, months, monthRemainderDays: rest }, assumptions: [inclusive ? 'Both the start and the end date are counted.' : 'The start date is counted, the end date is not (the usual "days until").'] };
}

// Engine: business days in an interval, both ends included, with a weekend
// mask (0 = Sunday ... 6 = Saturday) and an optional list of holiday dates.
export function businessDays({ start, end, weekend, holidays }) {
  const a = dayIndex(start), b = dayIndex(end);
  if (b < a) throw new EngineInputError('end_before_start', 'end');
  if (b - a > 366 * 20) throw new EngineInputError('above_max', 'end');
  const mask = new Set(weekend);
  const hol = new Set((holidays || []).map(dayIndex));
  let business = 0, weekendDays = 0, holidayDays = 0;
  for (let i = a; i <= b; i++) {
    const wd = new Date(i * DAY).getUTCDay();
    if (mask.has(wd)) weekendDays++;
    else if (hol.has(i)) holidayDays++;
    else business++;
  }
  return { values: { business, weekendDays, holidayDays, total: b - a + 1 }, assumptions: ['Both the start and the end date are included.', 'A holiday that falls on a weekend day is counted once, as a weekend day.'] };
}

// Engine: working time between two clock times with an unpaid break. An end
// earlier than the start means the shift runs past midnight.
export function workHours({ start, end, breakMinutes, days }) {
  const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  let span = toMin(end) - toMin(start);
  const overnight = span <= 0;
  if (overnight) span += 1440;
  const worked = span - breakMinutes;
  if (worked < 0) throw new EngineInputError('break_longer_than_shift', 'breakMinutes');
  const weekly = worked * days;
  return { values: { minutes: worked, hours: worked / 60, weeklyMinutes: weekly, weeklyHours: weekly / 60, overnight }, assumptions: ['Clock times on one ordinary day; a shift across a daylight saving change is one hour longer or shorter than shown.'] };
}

// Engine: add or subtract days, weeks, months or years (calendar or
// business days) to a date.
export function dateAdd({ start, amount, unit, direction, weekend }) {
  const sign = direction === 'subtract' ? -1 : 1;
  const [y, m, d] = start.split('-').map(Number);
  let t;
  if (unit === 'months' || unit === 'years') {
    const months = (unit === 'years' ? 12 : 1) * amount * sign;
    const target = new Date(Date.UTC(y, m - 1 + months, 1));
    const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    t = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), Math.min(d, last));
  } else if (unit === 'business') {
    const off = new Set(weekend || [0, 6]);
    t = Date.UTC(y, m - 1, d);
    let left = amount;
    while (left > 0) { t += sign * DAY; if (!off.has(new Date(t).getUTCDay())) left -= 1; }
  } else {
    t = Date.UTC(y, m - 1, d) + sign * amount * (unit === 'weeks' ? 7 : 1) * DAY;
  }
  const out = new Date(t);
  const iso = out.toISOString().slice(0, 10);
  return { values: { date: iso, weekday: out.getUTCDay(), days: Math.round((t - Date.UTC(y, m - 1, d)) / DAY) } };
}
