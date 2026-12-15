// Calendar dates for LIVDAR Tools.
//
// A date in these tools is a calendar day, never an instant: "I entered France
// on 3 March" has no time and no time zone. Every function here works on
// 'YYYY-MM-DD' strings and UTC midnights, so the answer cannot move by a day
// when the reader's device is in a different zone from the server's, and no
// daylight saving change can make a day 23 or 25 hours long.

const RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY = 86400000;

export function isIsoDate(value) {
  if (typeof value !== 'string') return false;
  const m = RE.exec(value);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (y < 1900 || y > 2199 || mo < 1 || mo > 12 || d < 1) return false;
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d;
}

// Day number: whole days since 1970-01-01.
export function toDay(iso) {
  if (!isIsoDate(iso)) throw new RangeError('not a calendar date: ' + iso);
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY);
}

export function fromDay(n) {
  return new Date(n * DAY).toISOString().slice(0, 10);
}

export function addDays(iso, n) {
  return fromDay(toDay(iso) + n);
}

export function diffDays(a, b) {
  return toDay(b) - toDay(a);
}

// 0 Sunday ... 6 Saturday, like Date.getUTCDay.
export function weekday(iso) {
  return new Date(toDay(iso) * DAY).getUTCDay();
}

export function todayIso(now = new Date()) {
  // The reader's own calendar day, which is what "today" means to them.
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const LONG = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const SHORT = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

export function formatDate(iso, { withYear = true } = {}) {
  if (!isIsoDate(iso)) return '';
  return (withYear ? LONG : SHORT).format(new Date(toDay(iso) * DAY));
}
