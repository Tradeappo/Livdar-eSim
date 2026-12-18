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
    {
      ...COMMON, batch: 18, researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES',
      id: 'TT002', category: 'travel', family: 'time', slug: 'world-clock', fn: 'ttWorldClock',
      name: 'World Clock', line: 'The local time in several places at once, now or at any moment',
      title: 'World Clock: Local Time in Several Cities at Once | LIVDAR',
      description: 'See the local time in up to five places at once, now or at a moment you pick: UTC offset, hours ahead or behind you, daylight saving time and working hours.',
      h1: 'World clock',
      intro: 'Pick your own time zone and up to four places. The clock starts at the current time in your time zone: change the date and time to see any other moment. They are read in this device\'s time zone unless you pick another under More options. To convert one time between two zones, the time zone converter does just that.',
      terms: {
        dstOn: 'Daylight saving time',
        dstOff: 'Standard time (daylight saving time in another season)',
        noDst: 'No daylight saving time',
        changed: 'Offset rules change within a year of this date, so not classified',
        work: 'Working hours',
        day: 'Daytime, outside working hours',
        night: 'Night',
      },
      inputs: [
        f('at', 'datetime-local', { label: 'Date and time', default: '@nowExact' }),
        f('home', 'zone', { label: 'Your time zone', default: '@local' }),
        f('place1', 'zone', { label: 'Place 1', default: 'America/New_York' }),
        f('place2', 'zone', { label: 'Place 2', default: 'Europe/London', required: false }),
        f('place3', 'zone', { label: 'Place 3', default: 'Asia/Tokyo', required: false }),
        f('place4', 'zone', { label: 'Place 4', default: 'Australia/Sydney', required: false }),
        f('atZone', 'zone', { label: 'Time zone of the date and time above', default: '@local', advanced: true, hint: 'Only used to read the date and time; differences are measured from your time zone' }),
      ],
      output: {
        headline: { path: 'first', format: 'wall', label: 'Local time in the first place whose clock differs from yours' },
        stats: [
          { path: 'firstPlace', format: 'text', label: 'That place' },
          { path: 'firstDiff', format: 'offsetDiff', label: 'Its clocks compared with yours' },
          { path: 'firstDay', format: 'dayShift', label: 'Its date compared with yours' },
          { path: 'homeTime', format: 'wall', label: 'Your time' },
          { path: 'utc', format: 'wall', label: 'Coordinated Universal Time (UTC)' },
          { path: 'shown', format: 'int', label: 'Places shown, yours included' },
          { path: 'working', format: 'int', label: 'Places in working hours (09:00 to 17:00, Monday to Friday)' },
          { path: 'spread', format: 'minutesHM', label: 'Gap between the earliest and the latest clock' },
        ],
        table: { path: 'rows', columns: [{ path: 'place', label: 'Place', format: 'text' }, { path: 'zone', label: 'Time zone', format: 'text' }, { path: 'date', label: 'Local date', format: 'isoDate' }, { path: 'time', label: 'Local time', format: 'text' }, { path: 'offset', label: 'UTC offset', format: 'text' }, { path: 'diff', label: 'Compared with you', format: 'offsetDiff' }, { path: 'dst', label: 'Daylight saving time', format: 'term' }, { path: 'period', label: 'Time of day', format: 'term' }] },
      },
      answer: 'At 12:00 UTC on 15 January 2027 it is 07:00 in New York (UTC-05:00), 17:30 in Kolkata (UTC+05:30) and 17:45 in Kathmandu (UTC+05:45), while on Kiritimati (UTC+14:00) it is already 02:00 on 16 January. At 12:00 UTC on 15 July, New York is on daylight saving time (UTC-04:00) and shows 08:00; the other three keep the same offset all year. To see this, enter 12:00 and set the time zone of the date and time to UTC under More options; your own time zone only sets what the differences are measured from.',
      method: [
        'The date and time you enter is read in the time zone under More options (this device\'s zone unless you change it) and turned into one instant in UTC. If the clocks go back and that time happens twice, the first one is used; a time skipped when the clocks go forward asks for another. Your time zone sets only the reference the other clocks are compared with.',
        'Each place shows that instant in its own zone, with its UTC offset on that date from the IANA Time Zone Database in your browser. Compared with you = its offset - your offset, in hours and minutes, so half hour and 45 minute zones show exactly.',
        'Daylight saving time: the zone\'s offsets are read once a week over the year before and the year after the date. When it switches between the same two offsets on both sides, the higher one is daylight saving time; one offset on both sides means no daylight saving time. Any other pattern means the zone\'s rules change within that time (a zone that keeps its summer offset for good, for example), so it is not classified.',
        'Time of day, a stated convention: working hours are 09:00 to 17:00 local time, Monday to Friday; night is 22:00 to 07:00; anything else is daytime outside working hours.',
      ],
      limits: [
        'Working hours, night and the working week are conventions: in some countries the working week runs Sunday to Thursday, and office hours, shifts and public holidays differ. Check before you call or book a meeting.',
        'Time zone rules follow the database in your browser; governments sometimes change them at short notice. A zone can stand for a whole region: pick the one that matches the city you mean. The time shown is the moment the page opened; it does not tick, so change it or reload to update.',
      ],
      examples: [
        { id: 'jan', title: 'Four places at 12:00 UTC on 15 January 2027', input: { at: '2027-01-15T12:00', atZone: 'UTC', home: 'UTC', place1: 'America/New_York', place2: 'Asia/Kolkata', place3: 'Asia/Kathmandu', place4: 'Pacific/Kiritimati' } },
        { id: 'jul', title: 'The same places on 15 July 2027', input: { at: '2027-07-15T12:00', atZone: 'UTC', home: 'UTC', place1: 'America/New_York', place2: 'Asia/Kolkata', place3: 'Asia/Kathmandu', place4: 'Pacific/Kiritimati' } },
        { id: 'dateline', title: 'Honolulu and Kiritimati: same clock, a day apart', input: { at: '2027-03-01T18:00', atZone: 'Pacific/Honolulu', home: 'Pacific/Honolulu', place1: 'Pacific/Kiritimati', place2: 'Pacific/Auckland', place3: 'Asia/Tokyo', place4: 'America/Los_Angeles' } },
      ],
      cta: 'pulse', cta2: 'stay', related: ['time-zone-converter', 'jet-lag-calculator', 'flight-arrival-time-calculator', 'daylight-saving-time-dates'],
    },
  ];
}

export const ART = {
  'world-clock': ['the local time in several cities at once', 'a row of round wall clocks showing different times above a small globe, a sun and a crescent moon'],
  'jet-lag-calculator': ['shifting your body clock across time zones', 'an alarm clock, a small airplane over a globe, a crescent moon and a sun on either side, and a soft pillow'],
};
