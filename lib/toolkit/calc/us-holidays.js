// United States federal holidays, from the rules in 5 U.S.C. 6103(a).
//
// The observed date follows 5 U.S.C. 6103(b) and Executive Order 11582: a
// holiday on a Saturday is observed on the Friday before, one on a Sunday on
// the Monday after. New Year's Day of the following year can therefore be
// observed on 31 December, and it is listed in the year it is observed in,
// which is how OPM publishes it.

const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

function nthWeekday(year, month, weekday, n) {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const day = 1 + ((weekday - first + 7) % 7) + (n - 1) * 7;
  return iso(year, month, day);
}

function lastWeekday(year, month, weekday) {
  const last = new Date(Date.UTC(year, month, 0));
  const diff = (last.getUTCDay() - weekday + 7) % 7;
  return iso(year, month, last.getUTCDate() - diff);
}

export function observedDate(date) {
  const d = new Date(date + 'T00:00:00Z');
  const dow = d.getUTCDay();
  if (dow === 6) d.setUTCDate(d.getUTCDate() - 1);
  else if (dow === 0) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function rules(year) {
  return [
    { name: "New Year's Day", date: iso(year, 1, 1) },
    { name: 'Birthday of Martin Luther King, Jr.', date: nthWeekday(year, 1, 1, 3) },
    { name: "Washington's Birthday", date: nthWeekday(year, 2, 1, 3) },
    { name: 'Memorial Day', date: lastWeekday(year, 5, 1) },
    { name: 'Juneteenth National Independence Day', date: iso(year, 6, 19) },
    { name: 'Independence Day', date: iso(year, 7, 4) },
    { name: 'Labor Day', date: nthWeekday(year, 9, 1, 1) },
    { name: 'Columbus Day', date: nthWeekday(year, 10, 1, 2) },
    { name: 'Veterans Day', date: iso(year, 11, 11) },
    { name: 'Thanksgiving Day', date: nthWeekday(year, 11, 4, 4) },
    { name: 'Christmas Day', date: iso(year, 12, 25) },
  ];
}

// Every federal holiday observed in `year`, sorted by observed date.
export function usFederalHolidays(year) {
  if (!Number.isInteger(year) || year < 1971 || year > 2199) throw new RangeError('year out of range');
  const all = [...rules(year), ...rules(year + 1).slice(0, 1), ...rules(year - 1).slice(-1)];
  return all
    .map((h) => ({ ...h, observed: observedDate(h.date) }))
    .filter((h) => h.observed.startsWith(String(year)))
    .sort((a, b) => a.observed.localeCompare(b.observed));
}
