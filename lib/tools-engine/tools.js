// Tool registry for the Universal Tools Engine.
//
// One declarative entry per tool. The entry is the whole tool: its inputs (which
// drive the validator and the form), the engine function it runs, how its
// result is shown, its method, limits and sources, where it leads in LIVDAR,
// and its publication state. The page, the quality gate, the URL manifest, the
// sitemap filter and the tests all read this list.
//
// The ids (T0017 ...) are the candidate ids of the research inventory, so a
// tool can be traced back to the evidence that put it here.
//
// Publication state
//   HOLD      built and testable in preview; not routed in production, not in
//             the sitemap, noindex. The default for every new tool.
//   APPROVED  the owner approved publication (approvedOn); routed in
//             production, indexable and in the sitemap while the quality gate
//             passes (the tests fail otherwise).
//   BLOCKED   cannot be published until the blocker in `blocked` is resolved.
//   MODE      a mode of another tool, never a URL of its own (`parent`).
//
// No tool here supplies a price, a tax rate, a legal entitlement or a medical
// fact. Everything it multiplies is something the reader enters, or a public
// dataset named in `sourceIds`.

import { APPROVALS } from './approvals.js';
import { DOMAIN_REVIEWS } from './domain-reviews.js';
import { ISO_4217, bindProductCurrency } from './currencies.js';
import { schemaField as f } from './core.js';
import { batch2Tools, BATCH2_MODES } from './tools-batch2.js';
import { batch3Tools, BATCH3_MODES, BATCH3_PAGE_MODES } from './tools-batch3.js';
import { batch4Tools, BATCH4_MODES, HEALTH_MODES } from './tools-batch4.js';
import { batch5Tools } from './tools-batch5.js';
import { batch7Tools } from './tools-batch7.js';
import { batch6Tools } from './tools-batch6.js';
import { batch8Tools } from './tools-batch8.js';
import { batch9Tools } from './tools-batch9.js';
import { batch10Tools } from './tools-batch10.js';
import { batch11Tools } from './tools-batch11.js';
import { batch12Tools } from './tools-batch12.js';
import { batch13Tools } from './tools-batch13.js';
import { batch14Tools } from './tools-batch14.js';
import { batch15Tools } from './tools-batch15.js';
import { batch16Tools } from './tools-batch16.js';
import { batch17Tools } from './tools-batch17.js';
import { batch18Tools } from './tools-batch18.js';
import { convertTools } from './families/convert.js';
import { CONVERT_SPECS } from './families/convert-specs/index.js';
import { familyTools } from './families/index.js';
import { FIELD_VISIBILITY, visibilityConditions } from './field-visibility.js';

export const ENGINE_TOOLKIT_REVIEWED = '2026-12-16';

// Every active ISO 4217 currency (lib/tools-engine/currencies.js). The page
// shows them in a searchable picker; the reader's own currency is chosen in
// the browser (remembered choice, else the region of the browser language).
export const CURRENCIES = ISO_4217;
const currency = () => f('currency', 'select', { label: 'Currency', default: 'EUR', picker: 'currency', options: CURRENCIES.map((c) => ({ value: c, label: c })), advanced: true, display: true });

const S = {
  ourairports: { name: 'OurAirports, open data (public domain)', url: 'https://ourairports.com/data/' },
  geonames: { name: 'GeoNames geographical database (CC BY 4.0)', url: 'https://www.geonames.org/' },
  iana: { name: 'IANA Time Zone Database', url: 'https://www.iana.org/time-zones' },
  nistUnits: { name: 'NIST Guide to the SI, Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' },
  naturalEarth: { name: 'Natural Earth: 1:110m physical vectors, land, version 5.1.2 (public domain), the land on the map', url: 'https://www.naturalearthdata.com/downloads/110m-physical-vectors/' },
};

const NO_DATA = 'This tool uses no outside data: it is arithmetic on the values you enter.';

// Categories match the approved Toolkit hub groups; families are the research
// families the tool belongs to.
export const ENGINE_TOOLS = [
  // ---- Flights, airports and geography --------------------------------------
  {
    id: 'T0017', slug: 'flight-distance-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'travel', family: 'flights', engineId: 'GEO', fn: 'ksRouteMap', needsPlaces: true, riskClass: 'low',
    name: 'Flight Distance', line: 'Between airports or cities',
    title: 'Flight Distance Calculator: Airports and Cities | LIVDAR',
    description: 'Free flight distance calculator. Pick two airports or cities and get the great-circle distance in km, miles and nautical miles, with an illustrative air time.',
    h1: 'Flight distance calculator',
    intro: 'Pick two airports or cities to see the straight-line distance over the Earth.',
    inputs: [
      f('origin', 'place', { label: 'From', placeholder: 'City or airport code', default: { kind: 'airport', iata: 'JFK', name: 'John F. Kennedy International Airport', country: 'US', lat: 40.63945, lon: -73.77932 } }),
      f('destination', 'place', { label: 'To', placeholder: 'City or airport code', default: { kind: 'airport', iata: 'LHR', name: 'London Heathrow Airport', country: 'GB', lat: 51.47075, lon: -0.45991 } }),
      f('speed', 'number', { label: 'Average speed', suffix: 'km/h', default: 800, min: 100, max: 1200, advanced: true }),
      f('buffer', 'number', { label: 'Taxi, climb and approach', suffix: 'min', default: 30, min: 0, max: 180, advanced: true }),
    ],
    output: {
      headline: { path: 'km', format: 'km', label: 'Great-circle distance' }, stats: [{ path: 'miles', format: 'mi', label: 'Miles' }, { path: 'nauticalMiles', format: 'nmi', label: 'Nautical miles' }, { path: 'duration', format: 'duration', label: 'Illustrative air time' }, { path: 'bearing', format: 'deg', label: 'Initial heading' }],
      // The route on a world map, drawn by ksRouteMap (families/k2sci/engines.js).
      figure: { label: 'The great circle route on a world map', ratio: [2, 1], words: { from: 'From', to: 'To', distance: 'Great-circle distance', curved: 'The shortest route over the globe looks curved on a flat map' } },
    },
    answer: 'The flight distance between two places is usually quoted as the great-circle distance: the shortest path over the surface of the Earth. Real routes are longer because of airways, weather and airspace, and the time in the air depends on the aircraft and the winds.',
    method: ['The distance is the great-circle (Haversine) distance on a sphere with the mean Earth radius of 6371.0088 km, between the coordinates of the two airports or city centres.', 'Miles are statute miles of 1.609344 km and nautical miles are 1.852 km.', 'The air time divides the distance by the average speed you set (800 km/h by default) and adds a fixed allowance for taxi, climb and approach (30 minutes by default). Both are adjustable under More options.', 'Airport coordinates come from OurAirports; city coordinates are GeoNames city centres.', 'The map marks the route every degree of arc along the great circle, at P(t) = (sin((1 - t)d) A + sin(td) B) / sin d between the unit vectors A and B of the two places (d is the angle between them), and draws longitude across and latitude up at the same scale; a route that crosses the 180th meridian goes on from the other edge. The land is Natural Earth 1:110m (public domain), simplified to about 0.2°.'],
    limits: ['This is not the distance a flight actually flies and not a schedule: real routes follow airways and avoid restricted airspace.', 'The air time ignores winds, stops and the aircraft type. Use the airline’s schedule for real times.', 'The list covers airports with scheduled service and an IATA code (large and medium) and cities with at least 150,000 people.'],
    sourceIds: ['ourairports', 'geonames', 'naturalEarthLand'], sources: [S.ourairports, S.geonames, S.naturalEarth],
    examples: [{ id: 'jfk-lhr', title: 'New York JFK to London Heathrow', input: { origin: 'JFK', destination: 'LHR' } }, { id: 'lax-syd', title: 'Los Angeles to Sydney', input: { origin: 'LAX', destination: 'SYD' } }],
    cta: 'move', related: ['nearest-airport-finder', 'time-zone-converter', 'flight-arrival-time-calculator'], modes: ['T0018'],
  },
  {
    id: 'T0018', slug: null, status: 'MODE', parent: 'T0017', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE', category: 'travel', family: 'flights', engineId: 'DURATION', fn: null,
    name: 'Flight duration estimate', note: 'Shown as the illustrative air time of the flight distance calculator: the research found the duration intent served by the same result, so it has no URL of its own.',
  },
  {
    id: 'T0002', slug: 'nearest-airport-finder', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'travel', family: 'flights', engineId: 'GEO', fn: 'nearestAirports', needsPlaces: true, riskClass: 'low',
    // Pages in these languages show the airport names Wikidata gives in that
    // language (public/toolkit/data/airport-names-es.json, scripts/tools-engine/airport-names.mjs).
    placeNames: ['es'],
    name: 'Nearest Airport', line: 'Closest airports to a place',
    title: 'Nearest Airport Finder: Closest Airports to Any City | LIVDAR',
    description: 'Find the nearest airports to any city or to where you are now, with the straight-line distance to each. Covers 3,244 airports with scheduled service.',
    h1: 'Nearest airport finder',
    intro: 'Type a city, or use your location, to list the closest airports.',
    inputs: [
      f('place', 'place', { label: 'Near', placeholder: 'City, airport or your location', geolocate: true, default: { kind: 'city', name: 'Barcelona', country: 'ES', lat: 41.389, lon: 2.159 } }),
      f('k', 'integer', { label: 'How many airports', default: 5, min: 1, max: 15, advanced: true }),
    ],
    output: {
      table: { path: 'airports', columns: [{ path: 'iata', label: 'Code' }, { path: 'name', label: 'Airport' }, { path: 'country', label: 'Country' }, { path: 'km', label: 'Distance', format: 'km1' }] },
      // The airports around the place (GEO.nearestAirports, airportsAround): rings at round distances, north up.
      figure: { label: 'The airports by distance and direction from the place', ratio: [4, 3], words: { north: 'N', centre: 'Centre', exact: 'Distance and direction from the centre are exact; distances between airports are not to scale' } },
    },
    answer: 'The nearest airport to a place is the one with the shortest straight-line distance. It is not always the best airport to fly from: road and rail links, the routes on offer and the price matter as much as the distance.',
    method: ['Every airport in the list is checked, not only the ones in the same country, so the result is right near borders.', 'Distances are great-circle distances from the place you choose to each airport’s coordinates, on a sphere of radius 6371.0088 km.', 'The list is the OurAirports dataset filtered to airports with scheduled service, an IATA code and a large or medium size: 3,244 airports.', 'The drawing is an azimuthal equidistant projection centred on the place, north up: an airport at distance d and initial bearing θ (clockwise from north, on the same sphere) is drawn at x = d sin θ, y = d cos θ, so its distance and direction from the centre are exact, and the rings mark round distances. Where the drawing is crowded, some airport codes are left out; the table lists every airport.'],
    limits: ['Straight-line distance, not road distance or travel time.', 'An airport with scheduled service may still have no flight to where you want to go; check the airline.', 'Small airfields, heliports and military bases are not in the list.', 'Your location, if you share it, is used in this browser only and is not sent anywhere.'],
    sourceIds: ['ourairports', 'geonames'], sources: [S.ourairports, S.geonames],
    examples: [{ id: 'barcelona', title: 'Nearest airports to Barcelona', input: { place: 'Barcelona' } }],
    cta: 'move', related: ['flight-distance-calculator', 'time-zone-converter'],
  },
  {
    id: 'T0075', slug: 'walking-time-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'travel', family: 'mobility', engineId: 'DURATION', fn: 'walkingDuration', riskClass: 'low',
    name: 'Walking Time', line: 'Distance to minutes on foot',
    title: 'Walking Time Calculator: How Long to Walk a Distance | LIVDAR',
    description: 'Free walking time calculator. Enter a distance in km or miles and your pace to see how long the walk takes.',
    h1: 'Walking time calculator',
    intro: 'Enter a distance and a pace to see how long the walk takes.',
    inputs: [
      f('distance', 'number', { label: 'Distance', default: 3, min: 0, max: 1000 }),
      f('unit', 'select', { label: 'Unit', default: 'km', options: [{ value: 'km', label: 'km' }, { value: 'mi', label: 'miles' }] }),
      f('speed', 'number', { label: 'Walking pace', suffix: 'km/h', default: 5, exclusiveMin: 0, max: 12, advanced: true }),
    ],
    output: { headline: { path: 'duration', format: 'duration', label: 'Walking time' }, stats: [{ path: 'km', format: 'km2', label: 'Distance' }] },
    answer: 'Walking time is the distance divided by your pace. At 5 km/h, a common steady pace for adults on flat ground, one kilometre takes 12 minutes and a mile about 19 minutes. So 3 km takes 36 minutes and a 2 mile walk about 39 minutes; hills, crossings and stops add time.',
    method: ['Time equals distance divided by pace. Miles are converted at 1.609344 km.', 'The pace is yours: 5 km/h is the default and you can change it under More options.'],
    limits: ['No allowance for hills, crossings, stops or crowds.', 'For a route between two addresses, use a map for the distance along streets.'],
    sourceIds: [], sources: [],
    examples: [{ id: '5km', title: '5 km at 5 km/h', input: { distance: 5, unit: 'km', speed: 5 } }],
    cta: 'walkingTour', related: ['flight-distance-calculator'],
  },
  // ---- Time ------------------------------------------------------------------
  {
    id: 'T0300', slug: 'time-zone-converter', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'work', family: 'time', engineId: 'TIME', fn: 'convertTime', riskClass: 'low',
    name: 'Time Zone Converter', line: 'Convert a time between zones',
    title: 'Time Zone Converter: Convert Any Time, DST Included | LIVDAR',
    description: 'Free time zone converter. Convert a date and time from one time zone to another, with daylight saving time applied for that exact date.',
    h1: 'Time zone converter',
    intro: 'Pick a date and time and two time zones.',
    inputs: [
      f('datetime', 'datetime-local', { label: 'Date and time', default: '@now' }),
      f('from', 'zone', { label: 'From time zone', default: '@local' }),
      f('to', 'zone', { label: 'To time zone', default: 'Asia/Tokyo' }),
      f('fold', 'select', { label: 'If the time happens twice', default: 'earlier', options: [{ value: 'earlier', label: 'First time' }, { value: 'later', label: 'Second time' }], advanced: true }),
    ],
    output: { headline: { path: 'to', format: 'wall', label: 'Converted time' }, stats: [{ path: 'from', format: 'wall', label: 'Original time' }, { path: 'differenceMinutes', format: 'offsetDiff', label: 'Difference' }, { path: 'dayShift', format: 'dayShift', label: 'Day' }] },
    answer: 'To convert a time between zones, take the UTC offset of each zone on that date, including daylight saving time, and shift the clock by the difference. The same two cities can be 5 hours apart in one month and 4 in another.',
    method: ['Offsets come from the IANA Time Zone Database built into your browser, for the exact date you enter, so daylight saving time is applied when it is in force.', 'When clocks go back, one hour happens twice; you choose which one under More options. When clocks go forward, one hour does not exist, and the tool says so instead of guessing.'],
    limits: ['Time zone rules change by law; the result follows the database version in your browser.', 'Dates before 1970 may use historical offsets that differ from today.'],
    sourceIds: ['iana-tz'], sources: [S.iana],
    examples: [{ id: 'ny-tokyo', title: 'New York 9:00 in Tokyo', input: { datetime: '2027-03-15T09:00', from: 'America/New_York', to: 'Asia/Tokyo' } }],
    cta: 'work', related: ['time-zone-overlap-calculator', 'flight-arrival-time-calculator', 'work-hours-calculator'],
  },
  {
    id: 'T0019', slug: 'flight-arrival-time-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'travel', family: 'flights', engineId: 'TIME', fn: 'arrivalTime', riskClass: 'low',
    name: 'Arrival Time', line: 'Local time when you land',
    title: 'Flight Arrival Time Calculator: Local Time on Landing | LIVDAR',
    description: 'Work out the local time you land: enter the departure time and zone, the flight duration and the arrival zone. Daylight saving time included.',
    h1: 'Flight arrival time calculator',
    intro: 'Enter when you leave, how long the flight is, and where you land.',
    inputs: [
      f('departure', 'datetime-local', { label: 'Departure (local time)', default: '@now' }),
      f('from', 'zone', { label: 'Departure time zone', default: '@local' }),
      f('to', 'zone', { label: 'Arrival time zone', default: 'America/New_York' }),
      f('hours', 'integer', { label: 'Flight hours', default: 8, min: 0, max: 30 }),
      f('minutes', 'integer', { label: 'Flight minutes', default: 0, min: 0, max: 59 }),
      f('fold', 'select', { label: 'If the departure time happens twice', default: 'earlier', options: [{ value: 'earlier', label: 'First time' }, { value: 'later', label: 'Second time' }], advanced: true }),
    ],
    output: { headline: { path: 'arrival', format: 'wall', label: 'Local arrival time' }, stats: [{ path: 'departure', format: 'wall', label: 'Departure' }, { path: 'dayShift', format: 'dayShift', label: 'Day' }] },
    answer: 'Local arrival time is the departure time converted to UTC, plus the flight duration, converted to the arrival zone. Flying east you can land the next day after a short flight; flying west you can land before you left by the clock.',
    method: ['The departure time is read in the departure zone and converted to UTC using the IANA database for that date.', 'The flight duration is added as elapsed time, and the result is shown in the arrival zone with its offset on that date.'],
    limits: ['The duration is what you enter; it is not looked up for a flight number.', 'A departure time that does not exist because clocks went forward is rejected rather than guessed.'],
    sourceIds: ['iana-tz'], sources: [S.iana],
    examples: [{ id: 'lhr-jfk', title: 'London 10:00, 8 h to New York', input: { departure: '2027-06-01T10:00', from: 'Europe/London', to: 'America/New_York', hours: 8, minutes: 0 } }],
    cta: 'move', related: ['time-zone-converter', 'flight-distance-calculator'],
  },
  {
    id: 'T0301', slug: 'days-between-dates-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'travel', family: 'time', engineId: 'CALENDAR', fn: 'dateDifference', riskClass: 'low',
    name: 'Days Between Dates', line: 'Count days, weeks, months',
    title: 'Days Between Dates Calculator: Count Days and Weeks | LIVDAR',
    description: 'Count the days between two dates, with or without the end date, and see the same span in weeks and in months and days.',
    h1: 'Days between dates calculator',
    intro: 'Pick two dates to count the days between them.',
    inputs: [
      f('start', 'date', { label: 'Start date', default: '@today' }),
      f('end', 'date', { label: 'End date', default: '@today+30' }),
      f('inclusive', 'boolean', { label: 'Count the end date too', default: false }),
    ],
    output: { headline: { path: 'days', format: 'days', label: 'Days' }, stats: [{ path: ['weeks', 'weekRemainder'], format: 'weeksDays', label: 'Weeks and days' }, { path: ['months', 'monthRemainderDays'], format: 'monthsDays', label: 'Months and days' }] },
    answer: 'The number of days between two dates is the end date minus the start date. Counting both the first and the last day, as for a trip or a stay, adds one. From 1 March to 31 March is 30 days, or 31 counting both days. Weekends and holidays are included; for working days use the business days calculator.',
    method: ['Dates are counted on the calendar, so daylight saving time and time zones do not change the result.', 'Months are counted forward from the start date; a start on the 31st steps to the last day of shorter months.'],
    limits: ['The Gregorian calendar is used for all dates.'],
    sourceIds: [], sources: [],
    examples: [{ id: 'year', title: '1 January to 31 December 2027, both included', input: { start: '2027-01-01', end: '2027-12-31', inclusive: true } }],
    cta: 'pulse', related: ['business-days-calculator', 'schengen-calculator', 'long-weekend-planner'],
  },
  {
    id: 'T0178', slug: 'business-days-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'work', family: 'time', engineId: 'CALENDAR', fn: 'businessDays', riskClass: 'low', transform: 'businessDays',
    name: 'Business Days', line: 'Working days between dates',
    title: 'Business Days Calculator: Working Days Between Dates | LIVDAR',
    description: 'Count the working days between two dates. Choose which days are the weekend and add your own holidays.',
    h1: 'Business days calculator',
    intro: 'Pick two dates; weekends are left out.',
    inputs: [
      f('start', 'date', { label: 'From', default: '@today' }),
      f('end', 'date', { label: 'To', default: '@today+30' }),
      f('weekend', 'select', { label: 'Weekend', default: 'sat-sun', options: [{ value: 'sat-sun', label: 'Saturday and Sunday' }, { value: 'fri-sat', label: 'Friday and Saturday' }, { value: 'sun', label: 'Sunday only' }, { value: 'fri', label: 'Friday only' }], advanced: true }),
      f('holidays', 'list', { label: 'Holidays', required: false, default: [], maxItems: 40, item: [f('date', 'date', { label: 'Holiday' })], advanced: true }),
    ],
    output: { headline: { path: 'business', format: 'days', label: 'Business days' }, stats: [{ path: 'weekendDays', format: 'days', label: 'Weekend days' }, { path: 'holidayDays', format: 'days', label: 'Holidays on workdays' }, { path: 'total', format: 'days', label: 'Calendar days' }] },
    answer: 'Business days are the calendar days in a period minus the weekend days and the public holidays that fall on a workday. January 2027 has 21 weekdays; where 1 January is a public holiday, 20 business days remain.',
    method: ['Both the start and the end date are included.', 'You choose the weekend: most countries rest on Saturday and Sunday; several in the Middle East on Friday and Saturday.', 'Holidays are the dates you add. A holiday on a weekend day is counted once, as a weekend day.'],
    limits: ['Public holidays are not filled in automatically: they differ by country and region. The long weekend planner has verified holiday lists for some countries.'],
    sourceIds: [], sources: [],
    examples: [{ id: 'jan', title: 'January 2027, Saturday and Sunday off', input: { start: '2027-01-01', end: '2027-01-31' } }],
    cta: 'work', related: ['days-between-dates-calculator', 'long-weekend-planner'],
  },
  {
    id: 'T0177', slug: 'work-hours-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'work', family: 'time', engineId: 'TIME', fn: 'workHours', riskClass: 'low',
    name: 'Work Hours', line: 'Shift length after breaks',
    title: 'Work Hours Calculator: Shift Time After Breaks | LIVDAR',
    description: 'Free work hours calculator. Enter start and end times and your unpaid break to get hours worked per shift and per week, including night shifts.',
    h1: 'Work hours calculator',
    intro: 'Enter when you start, when you finish and your break.',
    inputs: [
      f('start', 'time', { label: 'Start', default: '09:00' }),
      f('end', 'time', { label: 'End', default: '17:30' }),
      f('breakMinutes', 'integer', { label: 'Unpaid break', suffix: 'min', default: 30, min: 0, max: 600 }),
      f('days', 'integer', { label: 'Shifts per week', default: 5, min: 1, max: 7, advanced: true }),
    ],
    output: { headline: { path: 'minutes', format: 'minutesHM', label: 'Worked per shift' }, stats: [{ path: 'weeklyMinutes', format: 'minutesHM', label: 'Per week' }, { path: 'hours', format: 'decimalHours', label: 'Decimal hours' }] },
    answer: 'Hours worked are the time from start to finish minus unpaid breaks. A shift that ends after midnight runs into the next day. From 9:00 to 17:30 with a 30 minute unpaid break is 8 hours, and a night shift from 22:00 to 06:00 is 8 hours before breaks.',
    method: ['If the end time is earlier than the start time, the shift is taken to end the next day.', 'Decimal hours are minutes divided by 60, the form most timesheets use.'],
    limits: ['A shift across a daylight saving change is one hour longer or shorter than shown.', 'Which breaks are paid is set by your contract or local law.'],
    sourceIds: [], sources: [],
    examples: [{ id: 'nine-five', title: '9:00 to 17:30 with 30 minutes off', input: { start: '09:00', end: '17:30', breakMinutes: 30 } }],
    cta: 'work', related: ['overtime-calculator', 'salary-converter', 'time-zone-overlap-calculator'],
  },
  // ---- Pay -------------------------------------------------------------------
  {
    id: 'T0166', slug: 'salary-converter', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'work', family: 'pay', engineId: 'COMPENSATION', fn: 'payConversion', riskClass: 'low', modes: ['T0165'],
    name: 'Salary Converter', line: 'Hourly, monthly, yearly pay',
    title: 'Salary Converter: Hourly to Annual and Back | LIVDAR',
    description: 'Convert gross pay between hourly, daily, weekly, monthly and annual, using your own hours and paid weeks.',
    h1: 'Salary converter: hourly, monthly and annual pay',
    intro: 'Enter an amount and what it is per; get the rest.',
    inputs: [
      f('amount', 'number', { label: 'Gross pay', default: 25, min: 0 }),
      f('period', 'select', { label: 'Per', default: 'hour', options: [{ value: 'hour', label: 'Hour' }, { value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }] }),
      f('hoursPerWeek', 'number', { label: 'Hours per week', default: 40, exclusiveMin: 0, max: 168 }),
      f('paidWeeks', 'number', { label: 'Paid weeks per year', default: 52, exclusiveMin: 0, max: 53, advanced: true }),
      f('daysPerWeek', 'number', { label: 'Working days per week', default: 5, exclusiveMin: 0, max: 7, advanced: true }),
      currency(),
    ],
    output: { headline: { path: 'annual', format: 'money', label: 'Per year' }, stats: [{ path: 'monthly', format: 'money', label: 'Per month' }, { path: 'weekly', format: 'money', label: 'Per week' }, { path: 'daily', format: 'money', label: 'Per day' }, { path: 'hourly', format: 'money', label: 'Per hour' }] },
    answer: 'Annual gross pay is the hourly rate times the hours per week times the paid weeks per year. With 40 hours and 52 paid weeks that is 2,080 hours, so 25 per hour is 52,000 a year.',
    method: ['Every period is converted through the annual amount: hours per week times paid weeks gives hours per year.', 'A month is a twelfth of the year, so months of different length all get the same pay.', 'Paid holidays count as paid weeks: if your holidays are paid, keep 52.'],
    limits: ['Gross pay only. Tax and social contributions are not deducted; they depend on the country and on you.', 'Overtime, bonuses and allowances are not included.'],
    sourceIds: [], sources: [],
    examples: [{ id: '25h', title: '25 per hour, 40 hours, 52 weeks', input: { amount: 25, period: 'hour', hoursPerWeek: 40, paidWeeks: 52, daysPerWeek: 5 } }],
    cta: 'work', related: ['contractor-vs-employee-calculator', 'job-offer-comparison', 'pay-raise-calculator', 'overtime-calculator', 'work-hours-calculator'],
  },
  { id: 'T0165', slug: null, status: 'MODE', parent: 'T0166', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE', category: 'work', family: 'pay', engineId: 'COMPENSATION', name: 'Annual income conversion', note: 'Same conversion read the other way (hourly to annual); one page serves both, as the research recommends when the result overlaps.' },
  {
    id: 'T0170', slug: 'pay-raise-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'work', family: 'pay', engineId: 'COMPENSATION', fn: 'payRaise', riskClass: 'low',
    name: 'Pay Raise', line: 'New pay and the difference',
    title: 'Pay Raise Calculator: New Salary After a Raise | LIVDAR',
    description: 'Work out your new pay after a raise in percent, or the percentage behind a new salary offer.',
    h1: 'Pay raise calculator',
    intro: 'Enter your pay and the raise as a percentage or as the new amount.',
    inputs: [
      f('current', 'number', { label: 'Current pay', default: 45000, min: 0 }),
      // Each way of giving the raise has its own field, labelled with what it
      // holds; switching carries the figure over (switchConverts, presets.js).
      f('mode', 'select', { label: 'Raise given as', default: 'percent', options: [{ value: 'percent', label: 'Percentage' }, { value: 'amount', label: 'New amount' }], switchConverts: { kind: 'percentOrNew', base: 'current', percent: 'change', amount: 'newPay' } }),
      f('change', 'number', { label: 'Raise (%)', default: 5, showWhen: { field: 'mode', in: ['percent'] } }),
      f('newPay', 'number', { label: 'New pay', default: 47250, min: 0, showWhen: { field: 'mode', in: ['amount'] } }),
      currency(),
    ],
    output: { headline: { path: 'next', format: 'money', label: 'New pay' }, stats: [{ path: 'difference', format: 'moneySigned', label: 'Difference' }, { path: 'percent', format: 'pctSigned', label: 'Change' }] },
    answer: 'A raise of p percent multiplies pay by 1 + p/100: 5% on 45,000 is 47,250. To find the percentage of a new offer, divide the difference by the current pay. An offer of 49,500 against 45,000 is a 10% raise.',
    method: ['New pay = current pay x (1 + raise / 100).', 'Percentage of an offer = (new - current) / current x 100.'],
    limits: ['Gross amounts; the change in take-home pay depends on tax.'],
    sourceIds: [], sources: [],
    examples: [{ id: '5pc', title: '5% on 45,000', input: { current: 45000, mode: 'percent', change: 5 } }],
    cta: 'work', related: ['salary-converter', 'overtime-calculator'],
  },
  {
    id: 'T0169', slug: 'overtime-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'work', family: 'pay', engineId: 'COMPENSATION', fn: 'overtimePay', riskClass: 'low',
    name: 'Overtime Pay', line: 'Extra hours at your rate',
    title: 'Overtime Calculator: Pay for Extra Hours | LIVDAR',
    description: 'Calculate overtime pay from your hourly rate, the extra hours and the multiplier in your contract.',
    h1: 'Overtime pay calculator',
    intro: 'Enter your hourly rate, your hours and the overtime multiplier.',
    inputs: [
      f('rate', 'number', { label: 'Hourly rate', default: 20, min: 0 }),
      f('regularHours', 'number', { label: 'Regular hours', default: 40, min: 0, max: 168 }),
      f('overtimeHours', 'number', { label: 'Overtime hours', default: 5, min: 0, max: 168 }),
      f('multiplier', 'number', { label: 'Overtime multiplier', default: 1.5, min: 1, max: 5 }),
      currency(),
    ],
    output: { headline: { path: 'total', format: 'money', label: 'Total gross pay' }, stats: [{ path: 'overtime', format: 'money', label: 'Overtime pay' }, { path: 'regular', format: 'money', label: 'Regular pay' }, { path: 'overtimeRate', format: 'money', label: 'Overtime rate per hour' }] },
    answer: 'Overtime pay is the hourly rate times the overtime hours times the overtime multiplier. At 20 per hour and time and a half, 5 extra hours pay 150. The multiplier and the hours from which overtime counts are set by your contract and local law.',
    method: ['Regular pay = rate x regular hours.', 'Overtime pay = rate x overtime hours x multiplier.'],
    limits: ['The multiplier and when overtime starts are set by your contract or local law; 1.5 is only a common example.', 'Gross pay before tax.'],
    sourceIds: [], sources: [],
    examples: [{ id: '5h', title: '5 hours at 1.5 times 20', input: { rate: 20, regularHours: 40, overtimeHours: 5, multiplier: 1.5 } }],
    cta: 'work', related: ['work-hours-calculator', 'salary-converter'],
  },
  // ---- Housing ---------------------------------------------------------------
  {
    id: 'T0154', slug: 'rent-increase-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'relocation', family: 'housing', engineId: 'HOUSING', fn: 'rentIncrease', riskClass: 'low',
    name: 'Rent Increase', line: 'New rent, monthly and yearly',
    title: 'Rent Increase Calculator: New Rent and Yearly Cost | LIVDAR',
    description: 'See your new rent after an increase in percent or a new amount, and what it costs per month and per year.',
    h1: 'Rent increase calculator',
    intro: 'Enter your rent and the increase as a percentage or the new rent.',
    inputs: [
      f('rent', 'number', { label: 'Current monthly rent', default: 1200, min: 0 }),
      // As in the pay raise calculator: one field per way of giving the
      // increase, and the figure carried over on a switch (presets.js).
      f('mode', 'select', { label: 'Increase given as', default: 'percent', options: [{ value: 'percent', label: 'Percentage' }, { value: 'amount', label: 'New rent' }], switchConverts: { kind: 'percentOrNew', base: 'rent', percent: 'change', amount: 'newRent' } }),
      f('change', 'number', { label: 'Increase (%)', default: 4, showWhen: { field: 'mode', in: ['percent'] } }),
      f('newRent', 'number', { label: 'New monthly rent', default: 1248, min: 0, showWhen: { field: 'mode', in: ['amount'] } }),
      currency(),
    ],
    output: { headline: { path: 'next', format: 'money', label: 'New monthly rent' }, stats: [{ path: 'monthlyDifference', format: 'moneySigned', label: 'Per month' }, { path: 'yearlyDifference', format: 'moneySigned', label: 'Per year' }, { path: 'percent', format: 'pctSigned', label: 'Change' }] },
    answer: 'A rent increase of p percent multiplies the rent by 1 + p/100. A 4% increase on 1,200 a month is 48 more a month, 576 more a year. Going the other way, a new rent of 1,260 on 1,200 is a 5% increase.',
    method: ['New rent = current rent x (1 + increase / 100), or the new rent you enter.', 'The yearly difference is twelve times the monthly difference.'],
    limits: ['Whether an increase is allowed, and by how much, depends on your lease and local rent law; this tool does not check that.'],
    sourceIds: [], sources: [],
    examples: [{ id: '4pc', title: '4% on 1,200', input: { rent: 1200, mode: 'percent', change: 4 } }],
    cta: 'stay', related: ['rent-split-calculator', 'move-in-cost-calculator'],
  },
  {
    id: 'T0128', slug: 'move-in-cost-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'relocation', family: 'housing', engineId: 'HOUSING', fn: 'moveInCash', riskClass: 'low',
    name: 'Move-In Cost', line: 'Deposit, advance rent, fees',
    title: 'Move-In Cost Calculator: Deposit and Upfront Rent | LIVDAR',
    description: 'Add up the cash you need to move into a rental: deposit, rent in advance and fees, with the refundable deposit shown apart.',
    h1: 'Move-in cost calculator',
    intro: 'Enter the rent and what the landlord asks for up front.',
    inputs: [
      f('rent', 'number', { label: 'Monthly rent', default: 1200, min: 0 }),
      f('depositMonths', 'number', { label: 'Deposit (months of rent)', default: 2, min: 0, max: 12 }),
      f('advanceMonths', 'number', { label: 'Rent paid in advance (months)', default: 1, min: 0, max: 12 }),
      f('fees', 'number', { label: 'Agency and other fees', default: 0, min: 0 }),
      currency(),
    ],
    output: { headline: { path: 'total', format: 'money', label: 'Cash needed' }, stats: [{ path: 'deposit', format: 'money', label: 'Refundable deposit' }, { path: 'nonRefundable', format: 'money', label: 'Spent (rent and fees)' }] },
    answer: 'The cash to move in is the deposit plus any rent paid in advance plus fees. The deposit is normally returned at the end of the lease; the rest is spent. With a rent of 1,200, a two month deposit and one month in advance, that is 3,600 before fees.',
    method: ['Deposit = rent x months of deposit; advance = rent x months in advance.', 'The deposit is shown apart because it is refundable under the lease.'],
    limits: ['Legal caps on deposits and fees differ by country; enter what your landlord actually asks for.'],
    sourceIds: [], sources: [],
    examples: [{ id: '2m', title: '1,200 rent, 2 months deposit, 1 month advance', input: { rent: 1200, depositMonths: 2, advanceMonths: 1, fees: 0 } }],
    cta: 'stay', related: ['rent-increase-calculator', 'rent-split-calculator', 'bill-split-by-income-calculator', 'moving-checklist-generator'],
  },
  // ---- Mobility costs --------------------------------------------------------
  {
    id: 'T0060', slug: 'ev-vs-petrol-cost-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'transport', family: 'mobility', engineId: 'MOBILITY_COST', fn: 'evVsFuel', riskClass: 'low', modes: ['T0056'],
    name: 'EV vs Petrol', line: 'Trip cost, electric or fuel',
    title: 'EV vs Petrol Cost Calculator: Cost per Trip | LIVDAR',
    description: 'Compare the energy cost of a trip in an electric car and a petrol or diesel car, at your electricity tariff and fuel price.',
    h1: 'EV vs petrol cost calculator',
    intro: 'Enter the distance, both cars’ consumption and your prices.',
    inputs: [
      f('distanceKm', 'number', { label: 'Distance', suffix: 'km', default: 300, min: 0 }),
      f('kwhPer100km', 'number', { label: 'Electric car use', suffix: 'kWh/100 km', default: 17, exclusiveMin: 0, max: 60 }),
      f('tariff', 'number', { label: 'Electricity price per kWh', default: 0.3, min: 0 }),
      f('l100km', 'number', { label: 'Fuel car use', suffix: 'L/100 km', default: 6.5, exclusiveMin: 0, max: 40 }),
      f('fuelPrice', 'number', { label: 'Fuel price per litre', default: 1.75, min: 0 }),
      f('chargingLossPct', 'number', { label: 'Charging loss', suffix: '%', default: 10, min: 0, max: 50, advanced: true }),
      currency(),
    ],
    // The result leads with which car is cheaper and by how much, not a signed difference to decode.
    output: { headline: { path: 'cheaper', format: 'term', label: 'Verdict' }, stats: [{ path: 'saving', format: 'money', label: 'Cheaper by' }, { path: 'evCost', format: 'money', label: 'Electric' }, { path: 'fuelCost', format: 'money', label: 'Fuel' }, { path: 'kwh', format: 'kwh', label: 'Energy drawn' }, { path: 'litres', format: 'litres', label: 'Fuel used' }] },
    terms: { ev: 'Electric is cheaper', fuel: 'Fuel is cheaper', equal: 'Same cost' },
    answer: 'An electric trip costs the energy drawn from the grid times the tariff; a petrol trip costs the litres burnt times the pump price. Charging loses some energy, so the grid supplies a little more than the battery receives.',
    method: ['Energy drawn = distance x kWh/100 km / 100 / (1 - charging loss).', 'Fuel used = distance x L/100 km / 100.', 'Both prices are yours: home and public charging can differ several times over.'],
    limits: ['Energy and fuel only: purchase price, insurance, maintenance and tolls are not included.', 'Real consumption varies with speed, temperature and load.'],
    sourceIds: [], sources: [],
    examples: [{ id: '300km', title: '300 km, 17 kWh and 6.5 L per 100 km', input: { distanceKm: 300, kwhPer100km: 17, tariff: 0.3, l100km: 6.5, fuelPrice: 1.75, chargingLossPct: 10 } }],
    cta: 'move', related: ['road-trip-fuel-cost-calculator', 'fuel-range-calculator', 'commute-cost-calculator'],
  },
  { id: 'T0056', slug: null, status: 'MODE', parent: 'T0060', researchDecision: 'MODE_IN_PARENT_NO_SEPARATE_URL', category: 'transport', family: 'mobility', engineId: 'MOBILITY_COST', name: 'EV energy cost', note: 'The electric half of the EV vs petrol calculator.' },
  { id: 'T0037', slug: null, status: 'MODE', parent: 'T0038', researchDecision: 'MODE_IN_PARENT_NO_SEPARATE_URL', category: 'transport', family: 'mobility', engineId: 'MOBILITY_COST', name: 'Fuel economy conversion', note: 'L/100 km, km/L and US and UK mpg are accepted by the fuel range calculator (engine fuelEconomy); no URL of its own.' },
  {
    id: 'T0038', slug: 'fuel-range-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'transport', family: 'mobility', engineId: 'MOBILITY_COST', fn: 'fuelRange', riskClass: 'low', modes: ['T0037'],
    name: 'Fuel Range', line: 'How far the tank goes',
    title: 'Fuel Range Calculator: How Far Can I Drive? | LIVDAR',
    description: 'How far can you drive on the fuel in the tank? Enter the litres and the consumption in L/100 km, km/L or mpg, and keep a reserve.',
    h1: 'Fuel range calculator',
    intro: 'Enter the fuel you have and what your car uses.',
    inputs: [
      // The tank and the reserve are asked for in the measure of the
      // consumption: litres with L/100 km and km/L, the US gallon with US mpg,
      // the UK gallon with UK mpg (12 gallons at 30 mpg go about 330 miles).
      f('litres', 'number', { label: 'Fuel in the tank', suffix: 'L', default: 40, min: 0, max: 400, showWhen: { field: 'unit', in: ['l100km', 'kml'] } }),
      f('usGallons', 'number', { label: 'Fuel in the tank', suffix: 'US gal', default: 10, min: 0, max: 100, showWhen: { field: 'unit', in: ['mpg_us'] } }),
      f('ukGallons', 'number', { label: 'Fuel in the tank', suffix: 'UK gal', default: 9, min: 0, max: 90, showWhen: { field: 'unit', in: ['mpg_uk'] } }),
      f('economy', 'number', { label: 'Consumption', default: 6.5, exclusiveMin: 0 }),
      // A consumption still at the default of its unit follows the switch (6.5 L/100 km is 36.2 US mpg).
      f('unit', 'select', { label: 'Unit', default: 'l100km', options: [{ value: 'l100km', label: 'L/100 km' }, { value: 'kml', label: 'km/L' }, { value: 'mpg_us', label: 'mpg (US)' }, { value: 'mpg_uk', label: 'mpg (UK)' }], presets: { l100km: { economy: 6.5 }, kml: { economy: 15.4 }, mpg_us: { economy: 36.2 }, mpg_uk: { economy: 43.5 } } }),
      f('reserveLitres', 'number', { label: 'Keep in reserve', suffix: 'L', default: 5, min: 0, advanced: true, showWhen: { field: 'unit', in: ['l100km', 'kml'] } }),
      f('reserveUsGallons', 'number', { label: 'Keep in reserve', suffix: 'US gal', default: 1, min: 0, advanced: true, showWhen: { field: 'unit', in: ['mpg_us'] } }),
      f('reserveUkGallons', 'number', { label: 'Keep in reserve', suffix: 'UK gal', default: 1, min: 0, advanced: true, showWhen: { field: 'unit', in: ['mpg_uk'] } }),
    ],
    transform: 'economyToL100',
    output: { headline: { path: 'km', format: 'km', label: 'Range' }, stats: [{ path: 'miles', format: 'mi', label: 'Miles' }, { path: 'usableLitres', format: 'litres', label: 'Usable fuel' }, { path: 'usableGallons', format: 'qtyNamed', label: 'Usable fuel' }, { path: 'l100km', format: 'l100', label: 'Consumption' }] },
    answer: 'Range is the usable fuel divided by the consumption: 35 litres at 6.5 L/100 km is about 538 km. Keep a reserve, because consumption rises with speed, cold and load. In US terms, 10 gallons at 30 mpg go 300 miles.',
    method: ['Consumption in km/L or mpg is converted to L/100 km first: a US gallon is 3.785411784 L, a UK gallon 4.54609 L and a mile 1.609344 km.', 'Range = (fuel - reserve) x 100 / L per 100 km.'],
    limits: ['Real consumption varies with speed, temperature, terrain and load.'],
    sourceIds: [], sources: [S.nistUnits],
    examples: [{ id: '40l', title: '40 L at 6.5 L/100 km, 5 L reserve', input: { litres: 40, economy: 6.5, unit: 'l100km', reserveLitres: 5 } }],
    cta: 'move', related: ['road-trip-fuel-cost-calculator', 'ev-vs-petrol-cost-calculator'],
  },
  {
    id: 'T0045', slug: 'carpool-cost-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'transport', family: 'mobility', engineId: 'MOBILITY_COST', fn: 'carpool', riskClass: 'low',
    name: 'Carpool Cost', line: 'Share a ride, split the cost',
    title: 'Carpool Cost Calculator: Split Fuel, Tolls and Parking | LIVDAR',
    description: 'Split the cost of a shared car trip: fuel, tolls and parking per person, and how much each saves against driving alone.',
    h1: 'Carpool cost calculator',
    intro: 'Enter the trip, the car and how many share it.',
    inputs: [
      f('distanceKm', 'number', { label: 'Distance', suffix: 'km', default: 120, min: 0 }),
      f('l100km', 'number', { label: 'Fuel use', suffix: 'L/100 km', default: 6.5, exclusiveMin: 0, max: 40 }),
      f('fuelPrice', 'number', { label: 'Fuel price per litre', default: 1.75, min: 0 }),
      f('people', 'integer', { label: 'People sharing', default: 3, min: 1, max: 9 }),
      f('tolls', 'number', { label: 'Tolls', default: 0, min: 0, advanced: true }),
      f('parking', 'number', { label: 'Parking', default: 0, min: 0, advanced: true }),
      currency(),
    ],
    output: { headline: { path: 'perPerson', format: 'money', label: 'Each person pays' }, stats: [{ path: 'total', format: 'money', label: 'Trip total' }, { path: 'savingPerPerson', format: 'money', label: 'Each saves against driving alone' }] },
    answer: 'A shared car trip costs the fuel plus tolls and parking, split by the number of people. Three people sharing each pay a third of what one driver alone would. For 120 km at 6.5 L/100 km and 1.75 a litre, fuel is about 13.65, or 4.55 each for three people.',
    method: ['Fuel = distance x L/100 km / 100 x price.', 'The saving compares each person driving the same trip alone in a similar car.'],
    limits: ['Wear, insurance and depreciation are not included; some carpools add a per-km amount for them.'],
    sourceIds: [], sources: [],
    examples: [{ id: '3p', title: '120 km, 3 people', input: { distanceKm: 120, l100km: 6.5, fuelPrice: 1.75, people: 3, tolls: 0, parking: 0 } }],
    cta: 'move', related: ['bike-commute-savings-calculator', 'road-trip-fuel-cost-calculator', 'commute-cost-calculator', 'trip-expense-splitter'],
  },
  {
    id: 'T0062', slug: 'mileage-reimbursement-calculator', status: 'HOLD', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'work', family: 'mobility', engineId: 'MOBILITY_COST', fn: 'mileage', riskClass: 'regulated',
    name: 'Mileage Claim', line: 'Business miles at your rate',
    title: 'Mileage Reimbursement Calculator: Business Travel Claim | LIVDAR',
    description: 'Work out a mileage claim: the distance, the number of trips and the rate per km or mile your employer or tax authority sets.',
    h1: 'Mileage reimbursement calculator',
    intro: 'Enter the distance, the trips and your rate.',
    inputs: [
      f('distance', 'number', { label: 'Distance per trip (km or miles)', default: 40, min: 0 }),
      f('trips', 'integer', { label: 'Trips', default: 10, min: 1, max: 1000 }),
      f('rate', 'number', { label: 'Rate per km or mile', default: 0.3, min: 0 }),
      currency(),
    ],
    output: { headline: { path: 'total', format: 'money', label: 'Reimbursement' }, stats: [{ path: 'distance', format: 'num1', label: 'Total distance' }] },
    answer: 'A mileage claim is the business distance times the rate per km or mile. The rate is set by your employer or by the tax authority where you work, and it changes. At 0.30 per km, a 250 km trip is a claim of 75.',
    method: ['Reimbursement = distance per trip x trips x rate.'],
    limits: ['No official rate is filled in: rates differ by country, vehicle and year. Enter the rate that applies to you.', 'Whether the amount is tax free depends on the tax rules where you work. Not tax advice.'],
    blockedNote: 'Official rates (for example national tax authority mileage rates) are not ingested; the tool stays rate-agnostic. The sources show where the official rates are published.',
    sourceIds: [], sources: [
      { name: 'IRS: Standard mileage rates (US business, medical and charity rates by year), read on 20 December 2026', url: 'https://www.irs.gov/tax-professionals/standard-mileage-rates' },
      { name: 'GOV.UK (HMRC): Travel, mileage and fuel rates and allowances (approved mileage allowance payments), read on 20 December 2026', url: 'https://www.gov.uk/government/publications/rates-and-allowances-travel-mileage-and-fuel-allowances/travel-mileage-and-fuel-rates-and-allowances' },
    ],
    examples: [{ id: '10x40', title: '10 trips of 40 km at 0.30', input: { distance: 40, trips: 10, rate: 0.3 } }],
    cta: 'work', related: ['commute-cost-calculator', 'per-diem-calculator'],
  },
  {
    id: 'T0143', slug: 'electricity-cost-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'relocation', family: 'living', engineId: 'BUDGET', fn: 'electricityCost', riskClass: 'low',
    name: 'Electricity Cost', line: 'kWh at your tariff',
    title: 'Electricity Cost Calculator: Bill from kWh and Tariff | LIVDAR',
    description: 'Estimate an electricity bill from the kWh used, your price per kWh and the daily standing charge.',
    h1: 'Electricity cost calculator',
    intro: 'Enter the energy used and your tariff.',
    inputs: [
      // The kWh of one appliance from its power and how long it runs.
      f('mode', 'select', { label: 'Energy from', default: 'kwh', options: [{ value: 'kwh', label: 'The kWh used (meter or bill)' }, { value: 'appliance', label: 'An appliance: watts and hours a day' }] }),
      f('kwh', 'number', { label: 'Energy used', suffix: 'kWh', default: 250, min: 0, showWhen: { field: 'mode', in: ['kwh'] } }),
      f('watts', 'number', { label: 'Appliance power', suffix: 'W', default: 1000, min: 0, max: 1e6, showWhen: { field: 'mode', in: ['appliance'] } }),
      f('hoursPerDay', 'number', { label: 'Hours a day', suffix: 'h', default: 2, min: 0, max: 24, showWhen: { field: 'mode', in: ['appliance'] } }),
      // The unit names the currency chosen ("US$/kWh"), so 28 cents is not typed as 28 (mode-labels.js).
      f('tariff', 'number', { label: 'Price per kWh', suffix: '{currency}/kWh', default: 0.28, min: 0 }),
      f('days', 'integer', { label: 'Days in the period', hint: 'Multiplies the standing charge and an appliance\'s daily use', default: 30, min: 0, max: 400 }),
      f('fixedFee', 'number', { label: 'Standing charge per day', default: 0, min: 0, advanced: true }),
      currency(),
    ],
    output: { headline: { path: 'total', format: 'money', label: 'Bill' }, stats: [{ path: 'kwhUsed', format: 'kwh', label: 'Energy used' }, { path: 'energy', format: 'money', label: 'Energy' }, { path: 'fixed', format: 'money', label: 'Standing charge' }, { path: 'perKwh', format: 'money4', label: 'All-in per kWh' }] },
    answer: 'An electricity bill is the kWh used times the price per kWh, plus any daily standing charge times the days in the period. 250 kWh at 0.28 is 70.00; with a standing charge of 0.40 a day for 30 days the bill is 82.00.',
    method: ['Energy = kWh x price. Standing charge = daily charge x days.', 'For an appliance: kWh = watts x hours a day x days / 1,000, so 1,000 W for 2 hours a day over 30 days is 60 kWh.'],
    limits: ['Taxes and levies are included only if your tariff price includes them.'],
    sourceIds: [], sources: [],
    examples: [{ id: '250', title: '250 kWh at 0.28', input: { kwh: 250, tariff: 0.28, days: 30, fixedFee: 0 } }],
    cta: 'stay', related: ['bill-split-by-income-calculator', 'heating-cost-calculator', 'rent-increase-calculator', 'ev-vs-petrol-cost-calculator'],
  },
  // ---- Budgets ---------------------------------------------------------------
  {
    id: 'T0121', slug: 'tip-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'travel', family: 'budget', engineId: 'BUDGET', fn: 'tipSplit', riskClass: 'low',
    name: 'Tip and Split', line: 'Tip and split the bill',
    title: 'Tip Calculator: Tip and Split a Bill | LIVDAR',
    description: 'Work out the tip and split the bill between friends, with an option to round each share up.',
    h1: 'Tip calculator and bill splitter',
    intro: 'Enter the bill, the tip and how many are paying.',
    inputs: [
      f('bill', 'number', { label: 'Bill', default: 80, min: 0 }),
      f('tipPct', 'number', { label: 'Tip', suffix: '%', default: 10, min: 0, max: 100 }),
      f('people', 'integer', { label: 'People', default: 2, min: 1, max: 50 }),
      f('roundUp', 'boolean', { label: 'Round each share up', default: false, advanced: true }),
      currency(),
    ],
    output: { headline: { path: 'each', format: 'money', label: 'Each pays' }, stats: [{ path: 'tip', format: 'money', label: 'Tip' }, { path: 'total', format: 'money', label: 'Total' }, { path: 'collected', format: 'money', label: 'Collected' }] },
    answer: 'The tip is the bill times the tip percentage. Add it to the bill and divide by the number of people to get each share. A 15% tip on a bill of 80 is 12, so 92 in total, or 23 each for four people.',
    method: ['Tip = bill x tip / 100. Each share = (bill + tip) / people.', 'Rounding up gives whole units per person; the extra goes to the tip.'],
    limits: ['Tipping customs differ widely by country, and service may already be included in the bill.'],
    sourceIds: [], sources: [],
    examples: [{ id: '80', title: '80 with 10% for 2', input: { bill: 80, tipPct: 10, people: 2 } }],
    cta: 'pulse', related: ['trip-expense-splitter'],
  },
  {
    id: 'T0182', slug: 'per-diem-calculator', status: 'HOLD', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'work', family: 'budget', engineId: 'BUDGET', fn: 'perDiem', riskClass: 'regulated',
    name: 'Per Diem', line: 'Daily allowance for a trip',
    title: 'Per Diem Calculator: Business Trip Allowance | LIVDAR',
    description: 'Add up a business trip per diem from the daily rate your employer sets, with reduced travel days at the start and end.',
    h1: 'Per diem calculator',
    intro: 'Enter the trip days and the daily rate that applies to you.',
    inputs: [
      f('days', 'integer', { label: 'Trip days', default: 5, min: 1, max: 365 }),
      f('rate', 'number', { label: 'Daily rate', default: 60, min: 0 }),
      f('partialDays', 'integer', { label: 'Travel days at a reduced rate', default: 2, min: 0, max: 365, advanced: true }),
      f('partialFactor', 'number', { label: 'Reduced rate share', suffix: 'x', default: 0.75, min: 0, max: 1, advanced: true }),
      currency(),
    ],
    output: { headline: { path: 'total', format: 'money', label: 'Allowance' }, stats: [{ path: 'fullDays', format: 'days', label: 'Full days' }, { path: 'partialDays', format: 'days', label: 'Reduced days' }] },
    answer: 'A per diem is a daily allowance times the trip days. Many employers pay a reduced share on the first and last travel day. With 50 a day for a five day trip and 75% on the first and last day, that is 3 x 50 + 2 x 37.50 = 225.',
    method: ['Allowance = rate x full days + rate x reduced share x travel days.'],
    limits: ['No official per diem rate is filled in: they are set by employers and tax authorities by destination and year.', 'In US federal travel the reduced 75% share applies to meals and incidental expenses only (41 CFR 301-11.20), so enter the meal rate there, not lodging plus meals. Not tax advice.'],
    sourceIds: [], sources: [{ name: 'eCFR: 41 CFR 301-11.20, Federal Travel Regulation, M&IE on travel days (75% on the first and last day of travel), official text up to date as of 17 December 2026, read on 20 December 2026', url: 'https://www.ecfr.gov/current/title-41/subtitle-F/chapter-301/subchapter-B/part-301-11/subpart-B/section-301-11.20' }],
    examples: [{ id: '5d', title: '5 days at 60, 2 travel days at 75%', input: { days: 5, rate: 60, partialDays: 2, partialFactor: 0.75 } }],
    cta: 'stay', related: ['mileage-reimbursement-calculator', 'trip-expense-splitter'],
  },
  {
    id: 'T0264', slug: 'study-abroad-budget-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'relocation', family: 'education', engineId: 'BUDGET', fn: 'lineBudget', riskClass: 'low', preset: 'study',
    name: 'Study Abroad Budget', line: 'Tuition, rent and living',
    title: 'Study Abroad Budget Calculator: Total Cost | LIVDAR',
    description: 'Plan the cost of studying abroad: tuition, rent, living costs, travel and insurance over the months you will be there, with a reserve.',
    h1: 'Study abroad budget calculator',
    intro: 'Enter the costs you know; leave the rest at zero.',
    inputs: [
      f('months', 'integer', { label: 'Months abroad', default: 10, min: 1, max: 72 }),
      f('tuition', 'number', { label: 'Tuition, total', default: 0, min: 0 }),
      f('rent', 'number', { label: 'Rent per month', default: 600, min: 0 }),
      f('living', 'number', { label: 'Food and living per month', default: 400, min: 0 }),
      f('travel', 'number', { label: 'Flights and travel, total', default: 500, min: 0 }),
      f('insurance', 'number', { label: 'Insurance per month', default: 0, min: 0, advanced: true }),
      f('grants', 'number', { label: 'Grants and scholarships, total', default: 0, min: 0, advanced: true }),
      f('reservePct', 'number', { label: 'Reserve', suffix: '%', default: 10, min: 0, max: 100, advanced: true }),
      currency(),
    ],
    transform: 'studyLines',
    output: { headline: { path: 'total', format: 'money', label: 'Total budget' }, stats: [{ path: 'perMonth', format: 'money', label: 'Per month' }, { path: 'reserve', format: 'money', label: 'Reserve' }], lines: 'lines' },
    answer: 'A study abroad budget is the tuition plus monthly costs (rent, food, insurance) times the months, plus travel, minus grants, with a reserve for the unexpected. Tuition of 8,000 plus 1,100 a month for 10 months and 900 of travel is 19,900 before grants and the reserve.',
    method: ['Monthly items are multiplied by the months; totals are added once.', 'Grants reduce the total. The reserve is a percentage of the costs before grants.'],
    limits: ['Prices are yours: no tuition, rent or price level is filled in for a city or a university.', 'Visa fees and proof-of-funds rules are not modelled.'],
    sourceIds: [], sources: [],
    examples: [{ id: '10m', title: '10 months, 600 rent, 400 living', input: { months: 10, tuition: 0, rent: 600, living: 400, travel: 500 } }],
    cta: 'areas', related: ['gpa-calculator', 'moving-checklist-generator', 'rent-split-calculator'],
  },
  {
    id: 'T0231', slug: 'medical-travel-budget-planner', status: 'BLOCKED', researchDecision: 'FUNCTIONAL_SPEC_ONLY',
    category: 'travel', family: 'medical', engineId: 'BUDGET', fn: 'lineBudget', riskClass: 'health', preset: 'medical', modes: ['T0233'],
    blocked: 'Health-related: needs the independent domain review the research gate requires before publication. The tool itself only adds up quotes and trip costs the reader enters.',
    name: 'Medical Trip Budget', line: 'Your quote plus the trip',
    title: 'Medical Travel Budget Planner: Treatment Trip Costs | LIVDAR',
    description: 'Add up a medical or dental trip: the treatment quote you received, flights, accommodation, local transport, a companion and a reserve.',
    h1: 'Medical travel budget planner',
    intro: 'Enter the quote you received and the trip costs.',
    inputs: [
      f('quote', 'number', { label: 'Treatment quote you received', default: 0, min: 0 }),
      f('flights', 'number', { label: 'Flights, total', default: 0, min: 0 }),
      f('nights', 'integer', { label: 'Nights', default: 7, min: 0, max: 365 }),
      f('hotel', 'number', { label: 'Accommodation per night', default: 0, min: 0 }),
      f('localTransport', 'number', { label: 'Local transport, total', default: 0, min: 0 }),
      f('companion', 'number', { label: 'Companion costs, total', default: 0, min: 0, advanced: true }),
      f('reservePct', 'number', { label: 'Reserve', suffix: '%', default: 15, min: 0, max: 100, advanced: true }),
      currency(),
    ],
    transform: 'medicalLines',
    output: { headline: { path: 'total', format: 'money', label: 'Trip budget' }, stats: [{ path: 'reserve', format: 'money', label: 'Reserve' }], lines: 'lines' },
    answer: 'A medical trip budget is the treatment quote plus travel, accommodation and local costs, with a reserve for extra nights or follow-up.',
    method: ['Accommodation = nights x price per night. Everything else is the totals you enter.', 'The reserve is a percentage on top of all items.'],
    limits: ['No treatment price, clinic or outcome is suggested or assessed. Use the written quote you received.', 'Medical advice belongs to your doctor; this is a budget only.'],
    sourceIds: [], sources: [],
    examples: [],
    cta: 'stay', related: ['treatment-quote-comparison'],
  },
  { id: 'T0233', slug: null, status: 'MODE', parent: 'T0231', researchDecision: 'FUNCTIONAL_SPEC_ONLY', category: 'travel', family: 'medical', engineId: 'BUDGET', name: 'Hair restoration trip budget', note: 'A mode of the medical travel budget planner, not a landing page of its own (research decision).' },
  {
    id: 'T0253', slug: 'treatment-quote-comparison', status: 'BLOCKED', researchDecision: 'FUNCTIONAL_SPEC_ONLY',
    category: 'travel', family: 'medical', engineId: 'COMPARE', fn: 'compareQuotes', riskClass: 'health',
    blocked: 'Health-related: independent domain review required before publication. Compares only quotes the reader enters.',
    name: 'Quote Comparison', line: 'Compare your written quotes',
    title: 'Treatment Quote Comparison: Compare Clinic Quotes | LIVDAR',
    description: 'Compare up to five written treatment quotes on one total: the quote, travel and stay, converted at rates you enter.',
    h1: 'Treatment quote comparison',
    intro: 'Enter each written quote with its travel and stay costs.',
    inputs: [
      f('quotes', 'list', { label: 'Quotes', minItems: 2, maxItems: 5, default: [{ label: 'Quote A', price: 0, travel: 0, stay: 0, rate: 1 }, { label: 'Quote B', price: 0, travel: 0, stay: 0, rate: 1 }], item: [f('label', 'select', { label: 'Name', options: ['Quote A', 'Quote B', 'Quote C', 'Quote D', 'Quote E'].map((x) => ({ value: x, label: x })) }), f('price', 'number', { label: 'Quote', min: 0 }), f('travel', 'number', { label: 'Travel', min: 0, default: 0 }), f('stay', 'number', { label: 'Stay', min: 0, default: 0 }), f('rate', 'number', { label: 'Exchange rate to your currency', exclusiveMin: 0, default: 1 })] }),
      currency(),
    ],
    output: { table: { path: 'rows', columns: [{ path: 'label', label: 'Quote' }, { path: 'total', label: 'Total', format: 'money' }, { path: 'aboveLowest', label: 'Above lowest', format: 'money' }] } },
    answer: 'Comparing treatment quotes abroad means putting each one on the same total: the treatment, the travel and the stay, in one currency.',
    method: ['Total = (quote + travel + stay) x the exchange rate you enter for that quote.'],
    limits: ['Only the figures you enter are compared. Nothing about the clinic, the treatment or the outcome is assessed.'],
    sourceIds: [], sources: [],
    examples: [],
    cta: 'stay', related: ['medical-travel-budget-planner'],
  },
  // ---- Compare ---------------------------------------------------------------
  {
    id: 'T0022', slug: 'points-value-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'FUNCTIONAL_SPEC_ONLY',
    category: 'travel', family: 'flights', engineId: 'COMPARE', fn: 'pointsValue', riskClass: 'low',
    name: 'Points Value', line: 'What your miles are worth',
    title: 'Airline Miles Value Calculator: Cents per Point | LIVDAR',
    description: 'Work out what a points or miles redemption is worth: the cash price, the fees on the award and the points it costs.',
    h1: 'Points and miles value calculator',
    intro: 'Enter the cash price, the award fees and the points needed.',
    inputs: [
      f('cashPrice', 'number', { label: 'Cash price of the ticket', default: 450, min: 0 }),
      f('awardFees', 'number', { label: 'Taxes and fees on the award', default: 80, min: 0 }),
      f('points', 'number', { label: 'Points or miles needed', default: 30000, exclusiveMin: 0 }),
      currency(),
    ],
    output: { headline: { path: 'centsPerPoint', format: 'cents', label: 'Value per point' }, stats: [{ path: 'perThousand', format: 'money', label: 'Value per 1,000 points' }, { path: 'saved', format: 'money', label: 'Cash saved' }] },
    answer: 'A redemption’s value per point is the cash price minus the fees you still pay, divided by the points used. A flight of 450 in cash that needs 30,000 points and 80 in fees gives (450 - 80) / 30,000, about 1.23 per 100 points.',
    method: ['Value per point = (cash price - award fees) / points.', 'Value per 1,000 points = value per point x 1,000, the way many programmes and point buyers quote prices.'],
    limits: ['The cash price must be for the same flight and fare; no programme’s prices are looked up.'],
    sourceIds: [], sources: [],
    examples: [{ id: '30k', title: '450 ticket, 80 fees, 30,000 points', input: { cashPrice: 450, awardFees: 80, points: 30000 } }],
    cta: 'move', related: ['flight-distance-calculator'],
  },
  {
    id: 'T0337', slug: 'cruise-drink-package-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'FUNCTIONAL_SPEC_ONLY',
    category: 'travel', family: 'cruise', engineId: 'COMPARE', fn: 'breakEven', riskClass: 'low', modes: ['T0338'],
    name: 'Drink Package', line: 'Is the package worth it',
    title: 'Cruise Drink Package Calculator: Is It Worth It? | LIVDAR',
    description: 'Is a cruise drink package worth it? Compare the package price with paying per drink, and see how many drinks a day break even.',
    h1: 'Cruise drink package calculator',
    intro: 'Enter the package price, the drink price and how many you drink.',
    inputs: [
      f('packagePerDay', 'number', { label: 'Package price per day', default: 70, min: 0 }),
      f('days', 'integer', { label: 'Days', default: 7, min: 1, max: 120 }),
      f('unitPrice', 'number', { label: 'Average price per drink', default: 12, exclusiveMin: 0 }),
      f('unitsPerDay', 'number', { label: 'Drinks per day', default: 5, min: 0, max: 40 }),
      currency(),
    ],
    // The result leads with the cheaper way to pay and by how much, not a signed "saving" that can be negative.
    output: { headline: { path: 'better', format: 'term', label: 'Verdict' }, stats: [{ path: 'saving', format: 'money', label: 'Cheaper by' }, { path: 'breakEvenUnitsPerDay', format: 'num2', label: 'Drinks a day to break even' }, { path: 'packageTotal', format: 'money', label: 'Package' }, { path: 'payAsYouGo', format: 'money', label: 'Paying per drink' }] },
    terms: { package: 'The package is cheaper', 'pay-as-you-go': 'Paying per drink is cheaper', equal: 'Same cost' },
    answer: 'A drink package pays off when the drinks you would buy each day cost more than its daily price. Divide the daily price by the average drink price to get the break-even number. A package at 70 a day against drinks of 10 each breaks even at 7 drinks a day.',
    method: ['Break-even drinks per day = package price per day / price per drink.', 'Totals multiply by the days of the cruise.'],
    limits: ['Prices are what you enter: no cruise line’s prices, service charges or rules are filled in. Many lines require every adult in a cabin to buy the package.'],
    sourceIds: [], sources: [],
    examples: [{ id: '7d', title: '70 a day, 12 a drink, 5 a day for 7 days', input: { packagePerDay: 70, days: 7, unitPrice: 12, unitsPerDay: 5 } }],
    cta: 'stay', related: ['tip-calculator'],
  },
  { id: 'T0338', slug: null, status: 'MODE', parent: 'T0337', researchDecision: 'MODE_IN_PARENT_NO_SEPARATE_URL', category: 'travel', family: 'cruise', engineId: 'BUDGET', name: 'Cruise gratuity budget', note: 'Gratuities per person per day are a line of the cruise budget, not a URL of their own; not built until a cruise budget parent is approved.' },
  {
    id: 'T0270', slug: 'gpa-calculator', status: 'APPROVED', approvedOn: '2026-12-16', researchDecision: 'DEVELOPMENT_SPEC_CANDIDATE',
    category: 'relocation', family: 'education', engineId: 'COMPARE', fn: 'weightedAverage', riskClass: 'low',
    name: 'Weighted Grade', line: 'Credit-weighted average',
    title: 'Weighted GPA Calculator: Grade Average by Credits | LIVDAR',
    description: 'Calculate a credit-weighted grade average on your own grading scale, for applications and study abroad planning.',
    h1: 'Weighted GPA calculator',
    intro: 'Enter each course grade with its credits.',
    inputs: [
      // Letter grades count on the 4.0 scale of GPA_LETTER_POINTS (engines/money.js).
      f('scale', 'select', { label: 'Grades as', default: 'points', options: [{ value: 'points', label: 'Grade points (your own scale)' }, { value: 'letter', label: 'Letter grades (A to F, 4.0 scale)' }] }),
      f('items', 'list', { label: 'Courses', minItems: 1, maxItems: 30, default: [{ grade: 3.7, weight: 6 }, { grade: 3.3, weight: 4 }, { grade: 4, weight: 5 }], item: [f('grade', 'number', { label: 'Grade', min: 0, max: 1000 }), f('weight', 'number', { label: 'Credits', min: 0, max: 1000 })], showWhen: { field: 'scale', in: ['points'] } }),
      f('letterItems', 'list', { label: 'Courses', minItems: 1, maxItems: 30, default: [{ letter: 'A-', weight: 6 }, { letter: 'B+', weight: 4 }, { letter: 'A', weight: 5 }], item: [f('letter', 'select', { label: 'Grade', options: [{ value: 'A+', label: 'A+ (4.0)' }, { value: 'A', label: 'A (4.0)' }, { value: 'A-', label: 'A- (3.7)' }, { value: 'B+', label: 'B+ (3.3)' }, { value: 'B', label: 'B (3.0)' }, { value: 'B-', label: 'B- (2.7)' }, { value: 'C+', label: 'C+ (2.3)' }, { value: 'C', label: 'C (2.0)' }, { value: 'C-', label: 'C- (1.7)' }, { value: 'D+', label: 'D+ (1.3)' }, { value: 'D', label: 'D (1.0)' }, { value: 'D-', label: 'D- (0.7)' }, { value: 'F', label: 'F (0.0)' }] }), f('weight', 'number', { label: 'Credits', min: 0, max: 1000 })], showWhen: { field: 'scale', in: ['letter'] } }),
      f('prevGpa', 'number', { label: 'Previous GPA', default: 0, required: false, min: 0, max: 1000, advanced: true }),
      f('prevCredits', 'number', { label: 'Credits so far', default: 0, required: false, min: 0, max: 100000, advanced: true }),
    ],
    output: { headline: { path: 'average', format: 'num3', label: 'Weighted average' }, stats: [{ path: 'totalWeight', format: 'num1', label: 'Total credits' }, { path: 'cumulative', format: 'num3', label: 'Cumulative GPA' }] },
    answer: 'A weighted grade average multiplies each grade by its credits, adds them up and divides by the total credits. Grades 3.7, 3.3 and 4.0 with 6, 4 and 5 credits average (22.2 + 13.2 + 20) / 15 = 3.69.',
    method: [
      'Average = sum(grade x credits) / sum(credits).',
      'Letter grades use the 4.0 scale as Indiana University publishes it: A+ and A = 4.0, A- = 3.7, B+ = 3.3, B = 3.0, B- = 2.7, C+ = 2.3, C = 2.0, C- = 1.7, D+ = 1.3, D = 1.0, D- = 0.7, F = 0. Schools differ: some leave out pluses and minuses, use other cutoffs or give AP and honors courses more points, so check your own school\'s scale.',
      'Cumulative GPA = (previous GPA x credits so far + sum(grade x credits)) / (credits so far + credits): 3.5 over 30 credits and the example\'s 15 credits give (105 + 55.4) / 45 = 3.564.',
    ],
    limits: ['With grade points your own scale is used; letter grades follow the 4.0 scale in the method, which your school may set differently. No conversion between national grading systems is made, and none is official.'],
    sourceIds: ['gpaLetterScale'],
    sources: [
      { name: 'Indiana University Indianapolis: grading system, grade points from A+ to F', url: 'https://indianapolis.iu.edu/academics/records-grades/grades/grading-system.html' },
      { name: 'College Board BigFuture: how to calculate your GPA on a 4.0 scale', url: 'https://bigfuture.collegeboard.org/plan-for-college/college-basics/how-to-convert-gpa-4.0-scale' },
    ],
    examples: [{ id: '3c', title: 'Three courses', input: { items: [{ grade: 3.7, weight: 6 }, { grade: 3.3, weight: 4 }, { grade: 4, weight: 5 }] } }],
    cta: 'areas', related: ['study-abroad-budget-calculator'],
  },
  ...batch2Tools(currency),
  ...BATCH2_MODES,
  ...batch3Tools(currency),
  ...BATCH3_MODES,
  ...BATCH3_PAGE_MODES,
  ...batch4Tools(currency),
  ...BATCH4_MODES,
  ...HEALTH_MODES,
  ...batch5Tools(),
  ...batch7Tools(currency),
  ...batch6Tools(currency),
  ...batch8Tools(currency),
  ...batch9Tools(currency),
  ...batch10Tools(currency),
  ...batch11Tools(currency),
  ...batch12Tools(currency),
  ...batch13Tools(currency),
  ...batch14Tools(currency),
  ...batch15Tools(currency),
  ...batch16Tools(currency),
  ...batch17Tools(currency),
  ...batch18Tools(currency),
  ...convertTools(CONVERT_SPECS),
  ...familyTools(currency),
];
// National financial products keep their own currency (currencies.js).
ENGINE_TOOLS.forEach(bindProductCurrency);

// Owner approvals recorded in approvals.js (scripts/tools-engine/approve.mjs).
for (const t of ENGINE_TOOLS) {
  if (t.slug && APPROVALS[t.slug] && t.status === 'HOLD') Object.assign(t, { status: 'APPROVED', approvedOn: APPROVALS[t.slug] });
}

// Recorded domain reviews (domain-reviews.js): regulated tools only. The record
// lets the owner approve the tool; the status stays as it is.
for (const t of ENGINE_TOOLS) {
  const r = t.slug && DOMAIN_REVIEWS[t.slug];
  if (r && t.riskClass === 'regulated') Object.assign(t, { domainReview: true, domainReviewedOn: r.date });
}

// Research candidates that are served by something that already exists, or
// are held, with the reason. Part of the registry so the traceability is
// complete, and so a later session does not rebuild them.
export const REUSED_OR_HELD = [
  { id: 'T0134', name: 'Rent affordability', status: 'EXISTING', owner: '/en/tools/how-much-rent-can-i-afford/', note: 'Atlas tool lib/atlas/tools/rent-affordability.js.' },
  { id: 'T0036', name: 'Fuel cost', status: 'EXISTING', owner: '/en/toolkit/road-trip-fuel-cost-calculator/' },
  { id: 'T0150', name: 'Cost of living index comparison', status: 'EXISTING', owner: '/en/tools/cost-of-living-comparison/' },
  { id: 'T0327', name: 'Travel packing list', status: 'EXISTING', owner: '/en/toolkit/packing-list-generator/' },
  { id: 'T0201', name: 'Schengen rolling stay calculator', status: 'EXISTING', owner: '/en/toolkit/schengen-calculator/' },
  { id: 'T0135', name: 'Rent split by room size', status: 'EXISTING', owner: '/en/toolkit/rent-split-calculator/' },
  { id: 'T0074', name: 'Public transport commute cost', status: 'EXISTING', owner: '/en/toolkit/commute-cost-calculator/' },
  { id: 'T0090', name: 'Daily trip budget', status: 'EXISTING', owner: '/en/tools/travel-budget-calculator/' },
  { id: 'T0125', name: 'Moving cost estimator', status: 'EXISTING', owner: '/en/tools/moving-cost-calculator/' },
  { id: 'T0092', name: 'Group trip settlement', status: 'EXISTING', owner: '/en/toolkit/trip-expense-splitter/' },
  { id: 'T0156', name: 'Relocation checklist', status: 'EXISTING', owner: '/en/toolkit/moving-checklist-generator/' },
  { id: 'T0175', name: 'Remote work overlap', status: 'EXISTING', owner: '/en/toolkit/time-zone-overlap-calculator/' },
  { id: 'T0293', name: 'Warm destination finder', status: 'EXISTING', owner: '/en/toolkit/where-to-go-by-weather/' },
  { id: 'T0181', name: 'Annual leave optimizer', status: 'EXISTING', owner: '/en/toolkit/long-weekend-planner/', note: 'The long weekend planner optimises leave against verified holidays.' },
  { id: 'T0305', name: 'Holiday calendar', status: 'HOLD_ATLAS_COLLISION', owner: '/en/public-holidays/{country}/', note: 'The Atlas holiday pages (for example /en/public-holidays/germany/, 200 on 2026-12-16) own this intent; a Toolkit page would compete with them.' },
  { id: 'T0001', name: 'Airport code lookup', status: 'HOLD_ATLAS_COLLISION', owner: 'Atlas airport segment (lib/atlas/segments.js, not in a published cohort)', note: 'Airport identity belongs to the Atlas entity pages; the place search in the geographic tools resolves codes without a new URL.' },
];

// Inputs that matter only in some modes are shown only in those modes
// (field-visibility.js); a rule joins any `showWhen` the tool already sets.
for (const t of ENGINE_TOOLS) {
  const rules = t.slug ? FIELD_VISIBILITY[t.slug] : null;
  if (rules) t.inputs = t.inputs.map((f) => (rules[f.name] ? { ...f, showWhen: [].concat(f.showWhen || [], visibilityConditions(rules[f.name])) } : f));
}

// Indexed lookups: constant time however many tools the registry holds.
const BY_SLUG = new Map(ENGINE_TOOLS.filter((t) => t.slug).map((t) => [t.slug, t]));
const BY_ID = new Map(ENGINE_TOOLS.map((t) => [t.id, t]));
export const engineToolBySlug = (slug) => BY_SLUG.get(slug) || null;
export const engineToolById = (id) => BY_ID.get(id) || null;
export const PAGE_TOOLS = ENGINE_TOOLS.filter((t) => t.slug);
