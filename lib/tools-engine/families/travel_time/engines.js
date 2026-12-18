// Family travel_time: engine functions (owned by its builder).
// Travel time and body clock tools. Pure functions; every input is checked
// here as well as by the form schema. UTC offsets come from the IANA Time Zone
// Database that ships with the browser and Node (Intl), for the date entered.

import { EngineInputError, round, isIsoDate } from '../../core.js';
import { isTimeZone, offsetMinutes, zonedToUtc, formatOffset, formatHm } from '../../../toolkit/calc/time-zones.js';

const DAY_MS = 86400000;
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
const hm = (v, field) => {
  if (typeof v !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) throw new EngineInputError('invalid_time', field);
  const [h, m] = v.split(':').map(Number);
  return h * 60 + m;
};

// ---- TT001 Jet lag -----------------------------------------------------------------

export const TT_PLAN_DAYS = 3;
export const TT_STEP_MIN = 60;

export function ttJetLag({ from, to, date, bedtime = '23:00', wake = '07:00' }) {
  if (!isTimeZone(from)) throw new EngineInputError('invalid_zone', 'from');
  if (!isTimeZone(to)) throw new EngineInputError('invalid_zone', 'to');
  if (!isIsoDate(date)) throw new EngineInputError('invalid_date', 'date');
  const bed = hm(bedtime, 'bedtime');
  const up = hm(wake, 'wake');
  // Offsets at noon on the travel date, departure clock.
  const at = zonedToUtc(date, 12 * 60, from);
  const offFrom = offsetMinutes(from, at);
  const offTo = offsetMinutes(to, at);
  const diff = offTo - offFrom; // minutes; positive = destination clocks ahead (east)
  // The body clock runs on a 24 hour cycle: the difference is taken round the
  // clock to between -12 and +12 hours, so the shorter way is planned. Zones
  // can differ by up to 26 hours, and a whole day apart is no shift at all.
  let d = ((diff % 1440) + 1440) % 1440;
  if (d > 720) d -= 1440;
  const shift = Math.abs(d);
  const sign = Math.sign(d); // 1 east (advance), -1 west (delay), 0 none
  const wraps = Math.abs(diff) > 720;
  const direction = sign > 0 ? 'east' : sign < 0 ? 'west' : 'none';
  const hours = shift / 60;
  // One plan day per hour of shift, at most 3; the last day takes the remainder.
  const planDays = Math.min(TT_PLAN_DAYS, Math.ceil(shift / TT_STEP_MIN));
  const plan = [];
  for (let k = planDays; k >= 1; k -= 1) {
    const moved = Math.min((planDays - k + 1) * TT_STEP_MIN, shift) * (sign > 0 ? -1 : 1);
    plan.push({ date: addDays(date, -k), daysBefore: k, move: moved, bedtime: formatHm(bed + moved), wake: formatHm(up + moved) });
  }
  const preShift = Math.min(planDays * TT_STEP_MIN, shift);
  const assumptions = ['Rules of thumb for planning, not medical advice: people adapt at very different speeds.'];
  if (wraps && sign !== 0) assumptions.push('The clocks differ by more than 12 hours, so the plan shifts your body clock the shorter way round.');
  if (wraps && sign === 0) assumptions.push('The clocks differ by a whole day: the same clock time on another date, so the body clock does not shift.');
  return {
    values: {
      clockDiff: diff,
      direction,
      shiftHours: round(hours, 2),
      wraps: wraps ? (sign === 0 ? 'wholeDay' : 'wraps') : null,
      adaptDays: sign !== 0 ? Math.ceil(hours - 1e-9) : 0,
      remainingDays: sign !== 0 ? Math.max(0, Math.ceil((shift - preShift) / 60 - 1e-9)) : null,
      preShift: sign !== 0 ? preShift * (sign > 0 ? -1 : 1) : null,
      fromOffset: formatOffset(offFrom),
      toOffset: formatOffset(offTo),
      plan,
    },
    assumptions,
  };
}

export const ENGINES = { EVERYDAY: { ttJetLag } };
