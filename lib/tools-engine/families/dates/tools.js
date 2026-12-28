// Family dates: tool definitions (owned by its builder).
// Day of the year: the day number of any date (or the date of a day number),
// the days left, the share of the year gone, the ISO week and whether the year
// is a leap year. HOLD until the owner approves it.

import { schemaField as f } from '../../core.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));

export function TOOLS() {
  return [
    {
      id: 'DT001', category: 'everyday', family: 'time', slug: 'day-of-the-year-calculator', fn: 'dtDayOfYear',
      engineId: 'EVERYDAY', status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 16,
      sourceIds: [], sources: [],
      name: 'Day of the Year Calculator', line: 'Day number of any date, days left and leap years',
      title: 'What Day of the Year Is It? Day Number Calculator | LIVDAR',
      description: 'The day number of today or any date (1 to 366), the days left in the year, the share of the year gone, the ISO week and whether it is a leap year.',
      h1: 'What day of the year is it?',
      intro: 'Today is filled in. Pick another date, or switch to a year and a day number to find its date.',
      terms: { leap: 'Leap year (366 days)', common: 'Common year (365 days)' },
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'fromDate', options: opts([['fromDate', 'The day number of a date'], ['fromNumber', 'The date of a day number']]) }),
        f('date', 'date', { label: 'Date', default: '@today' }),
        f('year', 'integer', { label: 'Year (for a day number)', default: 2027, min: 1583, max: 9999 }),
        f('dayNumber', 'integer', { label: 'Day number', default: 100, min: 1, max: 366, crossCheck: true }),
      ],
      output: {
        headline: { path: 'dayOfYear', format: 'int', label: 'Day of the year' },
        headlineBy: { field: 'mode', stats: { fromNumber: 'date' } },
        stats: [
          { path: 'date', format: 'isoDate', label: 'Date' },
          { path: 'daysLeft', format: 'days', label: 'Days left in the year' },
          { path: 'pctElapsed', format: 'pct', label: 'Share of the year gone' },
          { path: 'isoWeek', format: 'text', label: 'ISO week' },
          { path: 'leap', format: 'term', label: 'Type of year' },
          { path: 'daysInYear', format: 'int', label: 'Days in the year' },
        ],
        table: { path: 'months', columns: [
          { path: 'month', label: 'First day of the month', format: 'isoDate' }, { path: 'firstDay', label: 'Day number of the 1st', format: 'int' },
          { path: 'lastDay', label: 'Day number of the last day', format: 'int' }, { path: 'days', label: 'Days in the month', format: 'int' },
        ] },
      },
      answer: 'The day of the year counts 1 January as day 1. 18 December 2026 is day 352 of 365, with 13 days left and 96.44% of the year gone. In a leap year every date from 1 March on is one day later: 31 December is day 366. A year is a leap year when it is divisible by 4, except century years, which must be divisible by 400: 2028 and 2000 are leap years, 2100 is not.',
      method: [
        'Day number = the days since 1 January of the same year + 1; days left = days in the year - day number. The reverse adds the day number - 1 to 1 January.',
        'Gregorian leap year rule: divisible by 4, except years divisible by 100 that are not divisible by 400. A leap year has 366 days, with 29 February as day 60.',
        'Share of the year gone = day number / days in the year x 100, counting the day itself as complete. ISO week: weeks run Monday to Sunday and week 1 holds the first Thursday of the year.',
      ],
      limits: [
        'A calendar day, the same in every time zone: around midnight today can already be a different day elsewhere.',
        'Gregorian calendar from 1583 on. Some countries adopted it much later, and the Julian, Hebrew, Islamic and other calendars count days differently. Some fields (Julian Day in astronomy, ordinal dates such as 2026-352) use day numbers in other ways.',
      ],
      examples: [
        { id: 'dec-18', title: '18 December 2026', input: { mode: 'fromDate', date: '2026-12-18' } },
        { id: 'day-256', title: 'Day 256 of 2027', input: { mode: 'fromNumber', year: 2027, dayNumber: 256 } },
        { id: 'leap', title: '31 December 2028, a leap year', input: { mode: 'fromDate', date: '2028-12-31' } },
      ],
      cta: 'pulse', cta2: 'work', related: ['week-number', 'weeks-in-a-year', 'days-between-dates-calculator', 'date-calculator'],
    },
  ];
}

export const ART = {
  'day-of-the-year-calculator': ['counting the days of the year on a calendar', 'a tear off desk calendar with blank pages, a ring of small round day markers, a sun and a snowflake on either side and a pencil'],
};
