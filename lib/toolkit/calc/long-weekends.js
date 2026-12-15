// Long weekend and bridge day planner.
//
// A day is "off" when it is a weekend day or a public holiday kept throughout
// the chosen country. A break is a run of consecutive off days. Taking leave
// on the working days between a holiday and a weekend joins them into a longer
// break; those working days are the bridge days.
//
// For a year and a country the planner lists every break that contains at
// least one public holiday falling on a working day, can be reached with at
// most `maxLeavePerBreak` leave days, is at least three days long, and cannot
// be made longer without taking more leave (it starts the day after a working
// day and ends the day before one). Each option is scored by days off per day
// of leave. The plan then chooses non-overlapping options, best ratio first,
// until the reader's leave budget is spent.
//
// `holidays` may include the neighbouring years, so that a break running over
// New Year is seen whole; leave is only ever planned inside `year`.
//
// What this does not know: the reader's employer may close on extra days,
// shift work does not follow a weekend, and regional holidays (a German state,
// a Spanish region, a US state) are excluded because the reader has not said
// which region they live in.

import { isIsoDate, toDay, fromDay, weekday } from '../dates.js';

export const DEFAULT_WEEKEND = [6, 0]; // Saturday, Sunday

export function planYear({ holidays, year, weekend = DEFAULT_WEEKEND, leaveBudget = 10, maxLeavePerBreak = 5, from = null }) {
  if (!Number.isInteger(year)) throw new RangeError('year must be an integer');
  const budget = Math.max(0, Math.min(60, Math.floor(Number(leaveBudget) || 0)));
  const perBreak = Math.max(0, Math.min(10, Math.floor(Number(maxLeavePerBreak) || 0)));
  const weekendSet = new Set(weekend);
  const start = toDay(`${year}-01-01`);
  const end = toDay(`${year}-12-31`);
  const fromDayNum = from && isIsoDate(from) ? Math.max(start, toDay(from)) : start;

  const holidayMap = new Map();
  for (const [date, name] of holidays || []) {
    if (isIsoDate(date)) holidayMap.set(toDay(date), name);
  }
  const isWeekend = (d) => weekendSet.has(weekday(fromDay(d)));
  const isOff = (d) => isWeekend(d) || holidayMap.has(d);

  // Holidays that fall on a working day: the only ones that create a break.
  const workdayHolidays = [...holidayMap.keys()].filter((d) => d >= start && d <= end && !isWeekend(d)).sort((a, b) => a - b);

  const options = [];
  const seen = new Set();
  // Look up to 14 days either side of each holiday for maximal windows.
  for (const h of workdayHolidays) {
    for (let s = h - 14; s <= h; s += 1) {
      if (isOff(s - 1)) continue; // must start right after a working day
      for (let e = h; e <= h + 14; e += 1) {
        if (isOff(e + 1)) continue; // must end right before a working day
        let leave = 0;
        for (let d = s; d <= e; d += 1) if (!isOff(d)) leave += 1;
        if (leave > perBreak) continue;
        const length = e - s + 1;
        if (length < 3) continue;
        // The first and last day must be off days: leave taken at the edge of a
        // break lengthens it by exactly the leave taken, which is no bridge.
        if (!isOff(s) || !isOff(e)) continue;
        const key = s + ':' + e;
        if (seen.has(key)) continue;
        seen.add(key);
        if (e < fromDayNum) continue;
        const leaveDays = [];
        const holidaysIn = [];
        let outside = false;
        for (let d = s; d <= e; d += 1) {
          if (!isOff(d)) {
            leaveDays.push(fromDay(d));
            // Leave belongs to the year it is taken in: a break that needs leave
            // in another year is that year's to plan.
            if (d < start || d > end) outside = true;
          }
          if (holidayMap.has(d)) holidaysIn.push({ date: fromDay(d), name: holidayMap.get(d) });
        }
        if (outside) continue;
        options.push({
          start: fromDay(s),
          end: fromDay(e),
          length,
          leave,
          leaveDays,
          holidays: holidaysIn,
          ratio: leave === 0 ? Infinity : length / leave,
        });
      }
    }
  }
  options.sort((a, b) => a.start.localeCompare(b.start) || a.length - b.length);

  // Breaks that need no leave at all.
  const free = options.filter((o) => o.leave === 0);

  // Bridge options: for each start date keep only options that are not
  // dominated (same or less leave for the same or a longer break).
  const bridges = options.filter((o) => o.leave > 0).filter((o, _, all) => !all.some((p) => p !== o && p.leave <= o.leave && p.length > o.length && p.start <= o.start && p.end >= o.end));

  // Greedy plan within the budget: best ratio first, then longest, then earliest.
  const ranked = bridges.slice().sort((a, b) => b.ratio - a.ratio || b.length - a.length || a.start.localeCompare(b.start));
  const chosen = [];
  let spent = 0;
  const overlaps = (a, b) => !(a.end < b.start || b.end < a.start);
  for (const o of ranked) {
    if (spent + o.leave > budget) continue;
    if (chosen.some((c) => overlaps(c, o))) continue;
    chosen.push(o);
    spent += o.leave;
  }
  chosen.sort((a, b) => a.start.localeCompare(b.start));
  const daysOffFromPlan = chosen.reduce((n, o) => n + o.length, 0);

  return {
    year,
    holidayCount: [...holidayMap.keys()].filter((d) => d >= start && d <= end).length,
    workdayHolidayCount: workdayHolidays.length,
    free,
    bridges,
    plan: { breaks: chosen, leaveUsed: spent, leaveBudget: budget, daysOff: daysOffFromPlan },
  };
}
