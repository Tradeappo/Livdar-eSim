// Family travel_time: tool definitions (owned by its builder).
// Travel time and body clock tools (ids TT001 onwards). UTC offsets come from
// the IANA Time Zone Database in the browser; nothing here is medical advice.
// HOLD until the owner approves publication.

import { schemaField as f } from '../../core.js';

const IANA = { name: 'IANA Time Zone Database', url: 'https://www.iana.org/time-zones' };
const COMMON = {
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_F_MEASURED', riskClass: 'low',
  batch: 17, engineId: 'EVERYDAY', sourceIds: ['iana-tz'], sources: [IANA],
};

export function TOOLS() {
  return [
    {
      ...COMMON, id: 'TT001', category: 'travel', family: 'time', slug: 'jet-lag-calculator', fn: 'ttJetLag',
      name: 'Jet Lag Calculator', line: 'Hours to shift, a rough recovery time and a bedtime plan',
      title: 'Jet Lag Calculator: Time Shift, Recovery and Sleep Plan | LIVDAR',
      description: 'Find how many hours your body clock must shift between two time zones on your travel date, a rough recovery time and a bedtime plan for the days before you fly.',
      h1: 'Jet lag calculator',
      intro: 'Pick the time zone you leave from, the one you fly to and the travel date, then your usual bedtime and wake up time. The result uses the clocks of that date, daylight saving time included.',
      terms: {
        east: 'Eastward: advance your body clock (earlier nights); usually the slower way to adapt',
        west: 'Westward: delay your body clock (later nights); usually the easier way to adapt',
        none: 'No shift: the clocks show the same time',
        wraps: 'More than 12 hours apart: planned the shorter way round the 24 hour clock',
        wholeDay: 'A whole day apart: the same clock time on another date, so no shift',
      },
      inputs: [
        f('from', 'zone', { label: 'Departure time zone', default: '@local' }),
        f('to', 'zone', { label: 'Destination time zone', default: 'Asia/Tokyo' }),
        f('date', 'date', { label: 'Travel date', default: '@today+7' }),
        f('bedtime', 'time', { label: 'Usual bedtime', default: '23:00' }),
        f('wake', 'time', { label: 'Usual wake up time', default: '07:00' }),
      ],
      output: {
        headline: { path: 'clockDiff', format: 'offsetDiff', label: 'Destination clocks compared with home' },
        stats: [
          { path: 'direction', format: 'term', label: 'Direction for your body clock' },
          { path: 'shiftHours', format: 'num2', label: 'Hours to shift your body clock' },
          { path: 'wraps', format: 'term', label: 'Note' },
          { path: 'adaptDays', format: 'days', label: 'Rough time to adapt (about one day per hour)' },
          { path: 'preShift', format: 'offsetDiff', label: 'Bedtime moved by the plan' },
          { path: 'remainingDays', format: 'days', label: 'Rough time to adapt after the plan' },
          { path: 'fromOffset', format: 'text', label: 'UTC offset at home' }, { path: 'toOffset', format: 'text', label: 'UTC offset at the destination' },
        ],
        table: { path: 'plan', columns: [{ path: 'date', label: 'Day', format: 'isoDate' }, { path: 'daysBefore', label: 'Days before departure', format: 'int' }, { path: 'move', label: 'Bedtime moved', format: 'offsetDiff' }, { path: 'bedtime', label: 'Go to bed', format: 'text' }, { path: 'wake', label: 'Wake up', format: 'text' }] },
      },
      answer: 'New York to Paris in June is a 6 hour shift east (UTC-04:00 to UTC+02:00). The commonly cited rule of thumb of about one day per time zone suggests up to 6 days to adapt, and eastward trips are usually the slower way. Going to bed 1 hour earlier on each of the 3 days before you fly (22:00, 21:00, then 20:00 for a usual 23:00 bedtime) takes 3 hours off, leaving about 3 days.',
      method: [
        'Time difference = UTC offset of the destination - UTC offset of the departure zone, both at noon on the travel date, read from the IANA Time Zone Database in your browser, so daylight saving time is included.',
        'Destination ahead: eastward, you go to bed earlier; behind: westward, later. A difference above 12 hours is planned the shorter way round the 24 hour clock, 24 hours minus it in the other direction: New York to Tokyo, 13 or 14 hours ahead, is planned as 11 or 10 hours later. Zones a whole day apart (Honolulu and Kiritimati) show the same clock time, so there is no shift.',
        'Rough time to adapt = about one day per hour of shift, rounded up, a commonly cited rule of thumb. The plan moves bedtime and wake up time by 1 hour a day, one day per hour of shift and at most 3 days before departure, the last day taking any part hour; the time left to adapt is worked out on what remains.',
      ],
      limits: [
        'Rules of thumb, not medical advice: how fast people adapt varies a lot with age, sleep, the flight times and daylight at the destination, and many people adapt faster flying west than east.',
        'No medication or supplement advice is given. If you have a health condition, take medicine on a fixed schedule or are worried about your sleep, ask a doctor before you travel.',
        'Moving bedtime before a trip does not suit every schedule: shift as much as fits your days. Time zones follow the clocks in your browser\'s database; governments sometimes change them at short notice.',
      ],
      examples: [
        { id: 'ny-paris', title: 'New York to Paris in June', input: { from: 'America/New_York', to: 'Europe/Paris', date: '2027-06-15', bedtime: '23:00', wake: '07:00' } },
        { id: 'london-la', title: 'London to Los Angeles in January', input: { from: 'Europe/London', to: 'America/Los_Angeles', date: '2027-01-20', bedtime: '22:30', wake: '06:30' } },
        { id: 'ny-tokyo', title: 'New York to Tokyo, 14 hours ahead', input: { from: 'America/New_York', to: 'Asia/Tokyo', date: '2027-03-01', bedtime: '23:00', wake: '07:00' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['time-zone-converter', 'flight-arrival-time-calculator', 'sleep-cycle-calculator', 'total-travel-time-calculator'],
    },
  ];
}

export const ART = {
  'jet-lag-calculator': ['shifting your body clock across time zones', 'an alarm clock, a small airplane over a globe, a crescent moon and a sun on either side, and a soft pillow'],
};
