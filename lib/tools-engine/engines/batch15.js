// Batch 15 engines: daylight saving time dates (below) and square footage and floor area from the dimensions of one
// or more areas (rectangles, triangles, circles, and rectangles to subtract).
// Pure function; inputs are validated here. Conversions are exact by
// definition (1 ft = 0.3048 m, 1 in = 2.54 cm, 1 yd = 0.9144 m).

import { EngineInputError, round } from '../core.js';
import { offsetMinutes, formatOffset, isTimeZone } from '../../toolkit/calc/time-zones.js';
import { MONEY_MAX } from '../families/money-max.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};

// Metres per unit of length.
export const AREA_UNITS = { ft: 0.3048, m: 1, in: 0.0254, yd: 0.9144, cm: 0.01 };
const SYM = { ft: 'ft²', m: 'm²', in: 'in²', yd: 'yd²', cm: 'cm²' };
export const AREA_SHAPES = ['rect', 'tri', 'circle', 'cut'];
export const AREA_ROWS = 10;
const FT2 = 0.09290304; // m² in one square foot
const YD2 = 0.83612736; // m² in one square yard

export function floorArea({ unit = 'ft', areas, wastePct = 0, price = 0, priceBasis = 'sqft' }) {
  if (!AREA_UNITS[unit]) throw new EngineInputError('invalid_option', 'unit');
  if (!['sqft', 'sqm'].includes(priceBasis)) throw new EngineInputError('invalid_option', 'priceBasis');
  if (!Array.isArray(areas) || areas.length === 0) throw new EngineInputError('too_few_items', 'areas');
  if (areas.length > AREA_ROWS) throw new EngineInputError('too_many_items', 'areas');
  need(wastePct, 'wastePct', { max: 50 });
  need(price, 'price', { max: MONEY_MAX });
  const k = AREA_UNITS[unit] ** 2; // m² per square unit
  let total = 0;
  const rows = areas.map((r, i) => {
    const shape = r.shape || 'rect';
    if (!AREA_SHAPES.includes(shape)) throw new EngineInputError('invalid_option', `areas.${i}.shape`);
    const a = need(r.a, `areas.${i}.a`, { exclusiveMin: true, max: 1e7 });
    const b = shape === 'circle' ? 0 : need(r.b, `areas.${i}.b`, { exclusiveMin: true, max: 1e7 });
    const size = shape === 'circle' ? (Math.PI * a * a) / 4 : shape === 'tri' ? (a * b) / 2 : a * b;
    const signed = shape === 'cut' ? -size : size;
    total += signed;
    return { label: r.label || `r${i + 1}`, shape, area: { n: round(signed, 2), u: SYM[unit] }, m2: round(signed * k, 2), ft2: round((signed * k) / FT2, 2) };
  });
  if (total <= 0) throw new EngineInputError('below_min', 'areas');
  const m2 = total * k;
  const extra = 1 + wastePct / 100;
  const cost = price > 0 ? round(price * (priceBasis === 'sqm' ? m2 : m2 / FT2) * extra, 2) : null;
  const assumptions = ['Floor (plan) area: walls, ceilings, sloped roofs and stairs are not measured. Exact conversions: 1 ft = 0.3048 m, 1 in = 2.54 cm, 1 yd = 0.9144 m.'];
  if (areas.some((r) => r.shape === 'cut')) assumptions.push('Areas marked as cut outs are subtracted from the total.');
  return {
    values: {
      total: { n: round(total, 2), u: SYM[unit] },
      m2: round(m2, 2), ft2: round(m2 / FT2, 2), yd2: round(m2 / YD2, 2),
      withWaste: wastePct > 0 ? { n: round(total * extra, 2), u: SYM[unit] } : null,
      cost, rows,
    },
    assumptions,
  };
}

// ---- Daylight saving time dates ------------------------------------------------

// Clock changes of one time zone, found in the IANA Time Zone Database that
// ships with the browser and Node (Intl): the UTC offset is sampled once a day
// and every change is narrowed to the minute by bisection.

const MINUTE = 60000;
const DAY_MS = 86400000;
const DST_YEARS = 5;
const pad2 = (n) => String(n).padStart(2, '0');
// Local date and clock time of instant `ms` at offset `off` (minutes).
const wallAt = (ms, off) => {
  const d = new Date(ms + off * MINUTE);
  return { date: `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`, time: `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}` };
};

export function clockChanges(zone, fromYear, years = DST_YEARS) {
  const out = [];
  let t = Date.UTC(fromYear, 0, 1) - DAY_MS;
  const end = Date.UTC(fromYear + years, 0, 1) + DAY_MS;
  let o = offsetMinutes(zone, t);
  for (; t < end; t += DAY_MS) {
    const o1 = offsetMinutes(zone, t + DAY_MS);
    if (o1 === o) continue;
    let lo = t, hi = t + DAY_MS;
    while (hi - lo > MINUTE) {
      const mid = lo + Math.floor((hi - lo) / 2 / MINUTE) * MINUTE;
      if (offsetMinutes(zone, mid) === o) lo = mid; else hi = mid;
    }
    const before = wallAt(hi, o);
    const year = Number(before.date.slice(0, 4));
    if (year >= fromYear && year < fromYear + years) {
      out.push({ date: before.date, direction: o1 > o ? 'forward' : 'back', at: { time: before.time }, to: { time: wallAt(hi, o1).time }, shift: o1 - o, offset: formatOffset(o1) });
    }
    o = o1;
  }
  return out;
}

export function dstChanges({ zone, from }) {
  if (!isTimeZone(zone)) throw new EngineInputError('invalid_zone', 'zone');
  if (typeof from !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(from)) throw new EngineInputError('invalid_date', 'from');
  const year = Number(from.slice(0, 4));
  if (year < 1970 || year > 2100) throw new EngineInputError(year < 1970 ? 'below_min' : 'above_max', 'from');
  // Five years from the date entered, so the list starts with the changes
  // still ahead of it (from 26 December 2026: March 2027 first, not the
  // changes of March and October 2026 already past).
  const until = `${year + DST_YEARS}${from.slice(4)}`;
  const changes = clockChanges(zone, year, DST_YEARS + 1).filter((c) => c.date >= from && c.date < until);
  const next = changes[0] || null;
  const fromMs = Date.parse(from + 'T12:00:00Z');
  const offsetNow = formatOffset(offsetMinutes(zone, fromMs));
  const assumptions = ['Rules from the IANA Time Zone Database in your browser; governments can change them at short notice.'];
  if (!changes.length) assumptions.push('This time zone keeps the same UTC offset all year in the years shown: its clocks do not change.');
  return {
    values: {
      // false (not null) so the headline says there is no change instead of staying empty
      nextDate: next ? next.date : false,
      direction: next ? next.direction : null,
      at: next ? next.at : null,
      to: next ? next.to : null,
      shift: next ? next.shift : null,
      daysUntil: next ? Math.round((Date.parse(next.date + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / DAY_MS) : null,
      offsetNow,
      offsetAfter: next ? next.offset : null,
      changes,
    },
    assumptions,
  };
}
