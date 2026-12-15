// Schengen short-stay calculator: 90 days in any 180-day period.
//
// The rule, as the European Commission states it on its short-stay calculator
// page: "you are usually allowed to stay for a maximum of 90 days within any
// 180-day period", and "you must count back 180 days from each day of your
// stay and ensure the total number does not exceed 90".
//
// Counting, as the Council of the EU stated it when Regulation (EU) No 610/2013
// introduced the rule (press release 11300/13): "the date of entry shall be
// considered as the first day of stay on the territory of the member states and
// the date of exit shall be considered as the last day of stay". Both days
// count, so a trip from 1 March to 1 March is one day.
//
// The 180-day period for a given day D is D and the 179 days before it.
//
// Not covered, and the page says so: stays under a residence permit or a
// long-stay (D) visa, bilateral visa waiver agreements some countries keep,
// visas whose sticker authorises fewer than 90 days, and time in Cyprus or
// Ireland, which are not in the Schengen area.

import { isIsoDate, toDay, fromDay } from '../dates.js';

export const LIMIT = 90;
export const WINDOW = 180;
export const MAX_TRIPS = 60;

// Validate and normalise a list of { entry, exit } stays into a sorted set of
// day numbers. Overlapping or touching stays are merged: a day spent in the
// area is one day however many entries record it.
export function readStays(trips) {
  const errors = [];
  const days = new Set();
  const list = Array.isArray(trips) ? trips.slice(0, MAX_TRIPS) : [];
  list.forEach((t, i) => {
    const n = i + 1;
    if (!t || (!t.entry && !t.exit)) return;
    if (!isIsoDate(t.entry)) { errors.push({ index: i, field: 'entry', message: `Stay ${n}: enter a valid entry date.` }); return; }
    if (!isIsoDate(t.exit)) { errors.push({ index: i, field: 'exit', message: `Stay ${n}: enter a valid exit date.` }); return; }
    const a = toDay(t.entry);
    const b = toDay(t.exit);
    if (b < a) { errors.push({ index: i, field: 'exit', message: `Stay ${n}: the exit date is before the entry date.` }); return; }
    if (b - a > 3650) { errors.push({ index: i, field: 'exit', message: `Stay ${n}: a stay longer than ten years is not a short stay.` }); return; }
    for (let d = a; d <= b; d += 1) days.add(d);
  });
  return { days: [...days].sort((x, y) => x - y), errors };
}

// Days spent in the 180-day period ending on `day` (inclusive).
export function usedOn(daySet, day) {
  let n = 0;
  for (let d = day - (WINDOW - 1); d <= day; d += 1) if (daySet.has(d)) n += 1;
  return n;
}

// Full assessment for a reference date (today, or a planned entry date).
//
// Returns:
//   overstays   every day of a recorded stay on which the count exceeded 90
//   usedOnRef   days counted in the period ending on the reference date
//   window      the 180-day period ending on the reference date
//   maxStayFromRef  if the traveller enters on the reference date (and is not
//               already counted on it), the longest stay that keeps every day
//               at or under 90, and the last permitted day
//   nextFullReset   the first day on which the count drops to zero
export function assess(trips, referenceDate) {
  const { days, errors } = readStays(trips);
  if (!isIsoDate(referenceDate)) errors.push({ index: -1, field: 'reference', message: 'Enter a valid date to check.' });
  if (errors.length) return { ok: false, errors };

  const set = new Set(days);
  const ref = toDay(referenceDate);

  const overstays = [];
  for (const d of days) {
    const c = usedOn(set, d);
    if (c > LIMIT) overstays.push({ date: fromDay(d), count: c });
  }

  const usedOnRef = usedOn(set, ref);
  const inAreaOnRef = set.has(ref);

  // Longest stay starting on ref: add days one by one while the count on each
  // new day stays within the limit. Days already recorded after ref are kept,
  // so a planned stay that runs into a recorded later trip is checked against it.
  let maxStay = 0;
  if (!inAreaOnRef) {
    const trial = new Set(set);
    for (let k = 0; k < LIMIT + 1; k += 1) {
      const d = ref + k;
      if (set.has(d)) break; // runs into a recorded stay
      trial.add(d);
      let fine = true;
      // Adding day d can only change counts on days d .. d+179. A recorded
      // later day that was already over the limit without this stay is an
      // existing overstay (reported separately), not one this stay causes.
      for (let x = d; x < d + WINDOW; x += 1) {
        if (trial.has(x) && usedOn(trial, x) > LIMIT && (x === d || !set.has(x) || usedOn(set, x) <= LIMIT)) { fine = false; break; }
      }
      if (!fine) { trial.delete(d); break; }
      maxStay += 1;
    }
  }

  // The first day from ref on which no recorded day falls in the period.
  const last = days.length ? days[days.length - 1] : null;
  const nextFullReset = last === null ? referenceDate : fromDay(Math.max(ref, last + WINDOW));

  // When will the next day become available, if none is available on ref.
  let nextEntryDay = null;
  if (!inAreaOnRef && maxStay === 0) {
    for (let d = ref + 1; d <= ref + WINDOW; d += 1) {
      if (set.has(d)) continue;
      if (usedOn(set, d) + 1 <= LIMIT) { nextEntryDay = fromDay(d); break; }
    }
  }

  return {
    ok: true,
    errors: [],
    totalDays: days.length,
    overstays,
    firstOverstay: overstays.length ? overstays[0].date : null,
    usedOnRef,
    remainingOnRef: Math.max(0, LIMIT - usedOnRef),
    inAreaOnRef,
    window: { from: fromDay(ref - (WINDOW - 1)), to: referenceDate },
    maxStayFromRef: maxStay,
    lastPermittedDay: maxStay > 0 ? fromDay(ref + maxStay - 1) : null,
    nextEntryDay,
    nextFullReset,
  };
}

// Days counted per stay inside the window ending on ref, for the result table.
export function staysInWindow(trips, referenceDate) {
  const ref = toDay(referenceDate);
  const from = ref - (WINDOW - 1);
  return (Array.isArray(trips) ? trips : [])
    .filter((t) => t && isIsoDate(t.entry) && isIsoDate(t.exit) && toDay(t.exit) >= toDay(t.entry))
    .map((t) => {
      const a = Math.max(toDay(t.entry), from);
      const b = Math.min(toDay(t.exit), ref);
      return { entry: t.entry, exit: t.exit, length: toDay(t.exit) - toDay(t.entry) + 1, counted: b >= a ? b - a + 1 : 0 };
    });
}
