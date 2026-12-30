// East Asian lunisolar calendar: the Chinese calendar and the Korean dangi
// calendar, from the ICU calendar data built into the browser (Intl), with a
// small table of corrections.
//
// ICU computes these calendars with a simplified astronomy, so its New Moon and
// solar term times can be several minutes off. When a New Moon falls within
// minutes of midnight, ICU can start the month on the wrong civil day; when a
// principal solar term does, it can put the leap month one month late. The two
// tables below hold every such case from 1900 to 2100, found by recomputing
// each month:
// - New Moon instants from Meeus, Astronomical Algorithms (2nd ed., 1998),
//   chapter 49, with all periodic terms and the 14 planetary terms, checked
//   against the Moon of chapter 47 (ELP-2000/82) and the Sun of VSOP87: the two
//   agree within 10 seconds on every case below;
// - principal solar terms (zhongqi) from VSOP87 (Meeus, Appendix III), with the
//   modern rules: the winter solstice falls in month 11, and in a year of 13
//   months the first month without a principal term is the leap month;
// - Delta T from Espenak and Meeus (2006), and for the years after 2026 also
//   held at the observed 69 seconds;
// - in the zones ICU uses: UTC+8 for the Chinese calendar; for the Korean one
//   UTC+8 before 1912 and UTC+9 from 1912 (the official UTC+8:30 of 1954 to
//   1961 moves no month).
// A date is corrected only when the result does not depend on the Delta T
// forecast or, before 1929, on Beijing local time (UTC+7:45:40, used by the
// almanacs of that time). ICU is therefore kept for the Chinese months that
// start in April 1906, November 1914, February 1916 (Lunar New Year on
// 3 February, as published) and November 1920, where the two time standards
// disagree, and for the Chinese months of September 2057 and August 2097 and
// the Korean months of August 2074 and January 2097, where the New Moon falls
// within about two minutes of midnight and the day depends on Delta T.

const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);

// First day of each month where ICU is a day off, with the local time of the
// New Moon: 1 when ICU starts the month on the next day, -1 on the day before.
const MONTH_START_FIX = {
  chinese: {
    '1954-02-03': 1, // month 1 of 1954 (Lunar New Year), 23:55
    '1955-02-22': 1, // month 2 of 1955, 23:54
    '1999-01-17': 1, // month 12 of 1998, 23:46
    '2012-08-17': 1, // month 7 of 2012, 23:54
    '2018-11-08': -1, // month 10 of 2018, 00:02
    '2027-02-06': 1, // month 1 of 2027 (Lunar New Year), 23:56
    '2030-02-03': -1, // month 1 of 2030 (Lunar New Year), 00:07
    '2070-03-12': 1, // month 2 of 2070, 23:52
  },
  dangi: {
    '2017-02-26': 1, // month 2 of 2017, 23:58
    '2051-08-07': -1, // month 7 of 2051, 00:05
    '2051-11-03': 1, // month 10 of 2051, 23:59 (stays on the 3rd for any Delta T above 45 s)
  },
};

// Years where ICU puts the leap month one month late, because a principal
// solar term falls 10 to 20 minutes after midnight on the first day of a month:
// the true leap month (ICU's month n + 1 is the leap month n, and ICU's leap
// month n + 1 is month n + 1).
const LEAP_MONTH_FIX = {
  chinese: { 1917: 2, 1922: 5, 1987: 6 },
  dangi: {},
};

const fmtCache = new Map();
function icuParts(cal, t) {
  let f = fmtCache.get(cal);
  if (!f) { f = new Intl.DateTimeFormat(`en-u-ca-${cal}`, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }); fmtCache.set(cal, f); }
  const o = {};
  for (const p of f.formatToParts(new Date(t))) o[p.type] = p.value;
  return { year: Number(o.relatedYear || o.year), month: parseInt(o.month, 10), leap: /bis$/.test(o.month || ''), day: Number(o.day) };
}

// True first day of the month that ICU starts on day s.
function trueStart(fix, s) {
  if (fix[iso(s - DAY)] === 1) return s - DAY;
  if (fix[iso(s + DAY)] === -1) return s + DAY;
  return s;
}

// The lunisolar date of the day t (ms, any time of that UTC day) in the
// 'chinese' or 'dangi' calendar: { year, month, leap, day }, corrected as above.
export function lunarParts(cal, time) {
  const t = Math.floor(time / DAY) * DAY;
  const fix = MONTH_START_FIX[cal] || {};
  let p;
  let start;
  if (fix[iso(t)] === 1) {
    // ICU starts this month a day late: t is its first day.
    p = icuParts(cal, t + DAY);
    start = t;
  } else {
    p = icuParts(cal, t);
    start = trueStart(fix, t - (p.day - 1) * DAY);
    if (t < start) {
      // ICU starts this month a day early: t is still the last day of the month before.
      p = icuParts(cal, t - DAY);
      start = trueStart(fix, t - p.day * DAY);
    }
  }
  let { year, month, leap } = p;
  const leapMonth = LEAP_MONTH_FIX[cal]?.[year];
  if (leapMonth && month === leapMonth + 1) {
    month = leap ? leapMonth + 1 : leapMonth;
    leap = !leap;
  }
  return { year, month, leap, day: Math.round((t - start) / DAY) + 1 };
}
