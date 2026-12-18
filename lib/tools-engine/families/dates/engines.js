// Family dates: engine functions (owned by its builder).
// Day of the year: the day number of a date, or the date of a day number, with
// the days left, the share of the year gone, the ISO week and the leap year
// rule of the Gregorian calendar. Pure function; inputs are validated here.

import { EngineInputError, isIsoDate, round } from '../../core.js';
import { isoWeek } from '../../engines/everyday.js';

const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
export const dtIsLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysIn = (y) => (dtIsLeap(y) ? 366 : 365);
const MIN_YEAR = 1583; // first full year of the Gregorian calendar
const MAX_YEAR = 9999;

const checkYear = (y, field) => {
  if (y < MIN_YEAR) throw new EngineInputError('below_min', field);
  if (y > MAX_YEAR) throw new EngineInputError('above_max', field);
};

export function dtDayOfYear({ mode = 'fromDate', date, year, dayNumber }) {
  if (!['fromDate', 'fromNumber'].includes(mode)) throw new EngineInputError('invalid_option', 'mode');
  let y, doy;
  if (mode === 'fromDate') {
    if (!isIsoDate(date)) throw new EngineInputError('invalid_date', 'date');
    y = Number(date.slice(0, 4));
    checkYear(y, 'date');
    const [, m, d] = date.split('-').map(Number);
    doy = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / DAY) + 1;
  } else {
    if (!Number.isInteger(year)) throw new EngineInputError('required', 'year');
    checkYear(year, 'year');
    y = year;
    if (!Number.isInteger(dayNumber)) throw new EngineInputError('required', 'dayNumber');
    if (dayNumber < 1) throw new EngineInputError('below_min', 'dayNumber');
    if (dayNumber > daysIn(y)) throw new EngineInputError('above_max', 'dayNumber');
    doy = dayNumber;
  }
  const t = Date.UTC(y, 0, 1) + (doy - 1) * DAY;
  const days = daysIn(y);
  const [wy, w] = isoWeek(t);
  const months = Array.from({ length: 12 }, (_, i) => {
    const first = Date.UTC(y, i, 1);
    const next = Date.UTC(y, i + 1, 1);
    const firstDay = Math.round((first - Date.UTC(y, 0, 1)) / DAY) + 1;
    const length = Math.round((next - first) / DAY);
    return { month: iso(first), firstDay, lastDay: firstDay + length - 1, days: length };
  });
  return {
    values: {
      date: iso(t),
      dayOfYear: doy,
      daysLeft: days - doy,
      pctElapsed: round((doy / days) * 100, 2),
      isoWeek: `${wy}-W${String(w).padStart(2, '0')}`,
      leap: dtIsLeap(y) ? 'leap' : 'common',
      daysInYear: days,
      months,
    },
    assumptions: [
      'Gregorian calendar: a leap year is divisible by 4, except century years not divisible by 400.',
      'The share of the year counts the day itself as complete.',
    ],
  };
}

export const ENGINES = { EVERYDAY: { dtDayOfYear } };
