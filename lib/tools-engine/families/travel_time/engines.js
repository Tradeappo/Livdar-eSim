// Family travel_time: engine functions (owned by its builder).
// Travel time and body clock tools. Pure functions; every input is checked
// here as well as by the form schema. UTC offsets come from the IANA Time Zone
// Database that ships with the browser and Node (Intl), for the date entered.

import { EngineInputError, round, isIsoDate } from '../../core.js';
import { isTimeZone, offsetMinutes, zonedToUtc, formatOffset, formatHm, localParts } from '../../../toolkit/calc/time-zones.js';
import { resolveWall } from '../../engines/time.js';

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

// ---- TT002 World clock ---------------------------------------------------------------

export const TT_PLACES = ['place1', 'place2', 'place3', 'place4'];
// Stated conventions: working hours 09:00 to 17:00, Monday to Friday; night 22:00 to 07:00.
export const TT_WORK = [9 * 60, 17 * 60];
export const TT_NIGHT = [22 * 60, 7 * 60];

// Daylight saving time at `ms`, from the offsets the zone uses in the year
// before and the year after (one sample a week). A zone that switches between
// the same two offsets on both sides is on daylight saving time when it shows
// the higher one; one offset on both sides means no daylight saving time; any
// other pattern means the zone's rules change within a year of the date (as
// when a zone stays on its summer offset for good), so it is not classified.
export const TT_DST_WEEKS = 53;
function dstState(zone, ms) {
  const cur = offsetMinutes(zone, ms);
  const before = new Set();
  const after = new Set();
  for (let k = 1; k <= TT_DST_WEEKS; k += 1) {
    before.add(offsetMinutes(zone, ms - k * 7 * DAY_MS));
    after.add(offsetMinutes(zone, ms + k * 7 * DAY_MS));
  }
  const same = before.size === after.size && [...before].every((o) => after.has(o)) && after.has(cur);
  if (!same) return 'changed';
  if (after.size === 1) return 'noDst';
  return cur > Math.min(...after) ? 'dstOn' : 'dstOff';
}

function period(minutes, weekday) {
  if (weekday >= 1 && weekday <= 5 && minutes >= TT_WORK[0] && minutes < TT_WORK[1]) return 'work';
  if (minutes >= TT_NIGHT[0] || minutes < TT_NIGHT[1]) return 'night';
  return 'day';
}

// A city label from the zone id: its last part, underscores as spaces.
export const ttCityLabel = (zone) => zone.split('/').pop().replace(/_/g, ' ');

// `at` is a wall time ('YYYY-MM-DDTHH:MM') read in `atZone`; the page fills
// both with the reader's clock and zone, so the engine stays pure. `home` is
// only the reference for the differences.
export function ttWorldClock(input) {
  const { at, atZone, home } = input;
  if (!isTimeZone(home)) throw new EngineInputError('invalid_zone', 'home');
  if (!isTimeZone(atZone)) throw new EngineInputError('invalid_zone', 'atZone');
  if (typeof at !== 'string' || !/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(at) || !isIsoDate(at.slice(0, 10))) throw new EngineInputError('invalid_datetime', 'at');
  const places = [];
  for (const name of TT_PLACES) {
    const z = input[name];
    if (z === undefined || z === null || z === '') continue; // optional places left empty
    if (!isTimeZone(z)) throw new EngineInputError('invalid_zone', name);
    places.push(z);
  }
  if (!places.length) throw new EngineInputError('required', 'place1');
  const { t, ambiguous } = resolveWall(at, atZone, 'earlier', 'at');
  const homeOff = offsetMinutes(home, t);
  const homeDate = localParts(home, t).date;
  const row = (zone, isHome) => {
    const off = offsetMinutes(zone, t);
    const p = localParts(zone, t);
    return {
      place: isHome ? `${ttCityLabel(zone)} (you)` : ttCityLabel(zone),
      zone,
      date: p.date,
      time: formatHm(p.minutes),
      offset: formatOffset(off),
      diff: off - homeOff,
      dayShift: Math.round((Date.parse(p.date) - Date.parse(homeDate)) / DAY_MS),
      dst: dstState(zone, t),
      period: period(p.minutes, p.weekday),
      wall: { date: p.date, time: formatHm(p.minutes), weekday: p.weekday, offset: formatOffset(off) },
    };
  };
  const rows = [row(home, true), ...places.map((z) => row(z, false))];
  // The first place whose clock differs from home; else the first in another
  // zone; else the first place.
  const others = rows.slice(1);
  const first = others.find((r) => r.diff !== 0) || others.find((r) => r.zone !== home) || others[0];
  const offs = rows.map((r) => r.diff);
  const assumptions = ['Clock times come from the IANA Time Zone Database in your browser, daylight saving time included.'];
  if (ambiguous) assumptions.push('This time happens twice in the zone it was entered in, because the clocks go back: the first one is shown.');
  return {
    values: {
      first: first.wall,
      firstPlace: ttCityLabel(first.zone),
      firstDiff: first.diff,
      firstDay: first.dayShift,
      homeTime: rows[0].wall,
      utc: { date: new Date(t).toISOString().slice(0, 10), time: new Date(t).toISOString().slice(11, 16), weekday: new Date(t).getUTCDay(), offset: formatOffset(0) },
      shown: rows.length,
      working: rows.filter((r) => r.period === 'work').length,
      spread: Math.max(...offs) - Math.min(...offs),
      rows: rows.map(({ wall, dayShift, ...r }) => r),
    },
    assumptions,
  };
}

export const ENGINES = { EVERYDAY: { ttJetLag, ttWorldClock } };
