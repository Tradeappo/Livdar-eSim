// Working-hours overlap across time zones.
//
// Every conversion goes through the IANA time zone database that ships with
// the browser (Intl.DateTimeFormat), so daylight saving time is applied for the
// exact date chosen: London and New York are five hours apart for most of the
// year and four for the weeks when only one of them has changed its clocks, and
// the tool uses whichever applies to that date.

const MIN = 60000;

const fmtCache = new Map();
function partsFormatter(tz) {
  if (!fmtCache.has(tz)) {
    fmtCache.set(tz, new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }));
  }
  return fmtCache.get(tz);
}

export function isTimeZone(tz) {
  if (typeof tz !== 'string' || !tz) return false;
  try {
    partsFormatter(tz).format(0);
    return true;
  } catch {
    return false;
  }
}

// Offset of `tz` from UTC at instant `ms`, in minutes (east positive).
export function offsetMinutes(tz, ms) {
  const p = {};
  for (const { type, value } of partsFormatter(tz).formatToParts(new Date(ms))) p[type] = value;
  const asUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour) % 24, Number(p.minute), Number(p.second));
  return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / MIN);
}

// The UTC instant of a local wall-clock time in `tz`. Times that do not exist
// (inside a spring-forward gap) resolve to the instant after the gap; times
// that exist twice (fall-back) resolve to the first occurrence.
export function zonedToUtc(dateIso, minutesOfDay, tz) {
  const [y, m, d] = dateIso.split('-').map(Number);
  const naive = Date.UTC(y, m - 1, d) + minutesOfDay * MIN;
  let guess = naive - offsetMinutes(tz, naive) * MIN;
  const second = naive - offsetMinutes(tz, guess) * MIN;
  if (second !== guess) {
    // Near a transition: prefer the earlier valid instant.
    const a = Math.min(guess, second);
    const b = Math.max(guess, second);
    guess = localMinutes(tz, a) === minutesOfDay ? a : b;
  }
  return guess;
}

function localMinutes(tz, ms) {
  const p = {};
  for (const { type, value } of partsFormatter(tz).formatToParts(new Date(ms))) p[type] = value;
  return (Number(p.hour) % 24) * 60 + Number(p.minute);
}

export function localParts(tz, ms) {
  const p = {};
  for (const { type, value } of partsFormatter(tz).formatToParts(new Date(ms))) p[type] = value;
  const date = `${p.year}-${p.month}-${p.day}`;
  return { date, minutes: (Number(p.hour) % 24) * 60 + Number(p.minute), weekday: new Date(date + 'T00:00:00Z').getUTCDay() };
}

export function parseHm(text) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(text || '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 24 || mi > 59 || (h === 24 && mi !== 0)) return null;
  return h * 60 + mi;
}

function addDaysIso(iso, n) {
  const t = new Date(iso + 'T00:00:00Z');
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

// A person's working intervals as UTC ranges for their local dates
// date-1, date and date+1 (so that a team spanning the date line still finds
// the overlap between one person's Monday and another's Tuesday).
function workIntervals(person, dateIso) {
  const out = [];
  for (const k of [-1, 0, 1]) {
    const day = addDaysIso(dateIso, k);
    const s = zonedToUtc(day, person.start, person.tz);
    let e;
    if (person.end > person.start) e = zonedToUtc(day, person.end, person.tz);
    else e = zonedToUtc(addDaysIso(day, 1), person.end, person.tz); // night shift
    out.push([s, e]);
  }
  return out;
}

function intersect(a, b) {
  const out = [];
  for (const [s1, e1] of a) for (const [s2, e2] of b) {
    const s = Math.max(s1, s2);
    const e = Math.min(e1, e2);
    if (e > s) out.push([s, e]);
  }
  return out.sort((x, y) => x[0] - y[0]);
}

// people: [{ label, tz, start: minutes, end: minutes }]
// dateIso: the first person's local date to plan for.
export function overlap(people, dateIso) {
  if (!Array.isArray(people) || people.length < 2) return { ok: false, error: 'Add at least two people or places.' };
  for (const p of people) {
    if (!isTimeZone(p.tz)) return { ok: false, error: 'Unknown time zone: ' + p.tz };
    if (!Number.isInteger(p.start) || !Number.isInteger(p.end) || p.start === p.end) return { ok: false, error: 'Each working day needs a start and an end time that differ.' };
  }
  const anchor = people[0];
  // The anchor's own local day bounds the answer.
  const dayStart = zonedToUtc(dateIso, 0, anchor.tz);
  const dayEnd = zonedToUtc(addDaysIso(dateIso, 1), 0, anchor.tz);
  const anchorWork = workIntervals(anchor, dateIso).filter(([s, e]) => e > dayStart && s < dayEnd);

  let common = anchorWork;
  for (const p of people.slice(1)) common = intersect(common, workIntervals(p, dateIso));
  // Merge touching ranges.
  const merged = [];
  for (const r of common) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  const minutes = merged.reduce((n, [s, e]) => n + (e - s) / MIN, 0);

  const slots = merged.map(([s, e]) => ({
    startUtc: new Date(s).toISOString(),
    endUtc: new Date(e).toISOString(),
    minutes: (e - s) / MIN,
    local: people.map((p) => ({ label: p.label, tz: p.tz, start: localParts(p.tz, s), end: localParts(p.tz, e), offset: offsetMinutes(p.tz, s) })),
  }));

  // Weekend warning: an overlap that falls on someone's Saturday or Sunday.
  const weekendFor = [];
  for (const slot of slots) for (const l of slot.local) if ((l.start.weekday === 0 || l.start.weekday === 6) && !weekendFor.includes(l.label)) weekendFor.push(l.label);

  return { ok: true, minutes, slots, weekendFor, offsets: people.map((p) => ({ label: p.label, tz: p.tz, offset: offsetMinutes(p.tz, dayStart + 12 * 60 * MIN) })) };
}

// The next clock change in `tz` within `days` days after `fromMs`, if any.
export function nextTransition(tz, fromMs, days = 60) {
  let prev = offsetMinutes(tz, fromMs);
  for (let i = 1; i <= days; i += 1) {
    const t = fromMs + i * 86400000;
    const o = offsetMinutes(tz, t);
    if (o !== prev) {
      // Narrow to the hour.
      let lo = t - 86400000;
      let hi = t;
      while (hi - lo > 3600000) {
        const mid = Math.floor((lo + hi) / 2);
        if (offsetMinutes(tz, mid) === prev) lo = mid; else hi = mid;
      }
      return { atUtc: new Date(hi).toISOString(), date: localParts(tz, hi).date, from: prev, to: o };
    }
    prev = o;
  }
  return null;
}

export function formatOffset(min) {
  const sign = min < 0 ? '-' : '+';
  const a = Math.abs(min);
  return `UTC${sign}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
}

export function formatHm(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
