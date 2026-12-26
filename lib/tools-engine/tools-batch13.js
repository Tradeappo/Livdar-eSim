// Batch 13 of the Universal Tools Engine registry: tools from discovery
// round D (2026-12-18), measured in several markets, with competitor gaps and
// keyword difficulty, and chosen by LIVDAR relevance (Travel, Work abroad,
// Relocation, Personal Finance, International sizing). Ids continue the K
// prefix.
//
// The measured evidence and the 8 criteria review are in the private
// seo-data repository; no figure is repeated here (this repository is
// public). Every entry is HOLD until the owner approves it.

import { schemaField as f } from './core.js';
import { MONEY_MAX } from './families/money-max.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_18_D_MEASURED', riskClass: 'low', batch: 13,
  engineId: 'EVERYDAY', sourceIds: [], sources: [],
  ...o,
});
const LONDON = { kind: 'city', id: 2643743, name: 'London', country: 'GB', lat: 51.509, lon: -0.126, tz: 'Europe/London' };
const NOAA = { name: 'NOAA Global Monitoring Laboratory: solar calculation details', url: 'https://gml.noaa.gov/grad/solcalc/calcdetails.html' };
const GEONAMES = { name: 'GeoNames geographical database (CC BY 4.0)', url: 'https://www.geonames.org/' };
const IANA = { name: 'IANA Time Zone Database', url: 'https://www.iana.org/time-zones' };
const KEMENAG = { name: 'Kementerian Agama RI, Bimas Islam: jadwal sholat (criteria)', url: 'https://bimasislam.kemenag.go.id/jadwalshalat' };
const HOLIDAY_SOURCES = [
  { name: 'GOV.UK: Holiday entitlement', url: 'https://www.gov.uk/holiday-entitlement-rights' },
  { name: 'Bundesurlaubsgesetz (BUrlG)', url: 'https://www.gesetze-im-internet.de/burlg/' },
  { name: 'Code du travail, congés payés (Légifrance)', url: 'https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072050/LEGISCTA000033020517/' },
  { name: 'Estatuto de los Trabajadores, article 38 (BOE)', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430' },
  { name: 'Kodeks pracy, articles 153 to 155 (ISAP)', url: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19740240141' },
];
const TIME_COLS = [{ path: 'imsak', label: 'Imsak' }, { path: 'fajr', label: 'Fajr' }, { path: 'sunrise', label: 'Sunrise' }, { path: 'dhuhr', label: 'Dhuhr' }, { path: 'asr', label: 'Asr' }, { path: 'maghrib', label: 'Maghrib' }, { path: 'isha', label: 'Isha' }];

export function batch13Tools(currency) {
  return [
    base({
      id: 'K0013', category: 'travel', family: 'outdoors', slug: 'prayer-times-calculator', engineId: 'GEO', fn: 'prayerTimes', needsPlaces: true,
      name: 'Prayer Times', line: 'Fajr to Isha and the Ramadan timetable for any city',
      title: 'Prayer Times and Ramadan Timetable for Any City | LIVDAR',
      description: 'Fajr, sunrise, Dhuhr, Asr, Maghrib and Isha for any city and date, with Imsak and a Ramadan timetable, by the MWL, ISNA, Umm al-Qura, Egyptian or Kemenag method.',
      h1: 'Prayer times and Ramadan timetable',
      intro: 'Pick a city and a date, then the calculation method your community follows. The table shows the next days or the whole month of Ramadan.',
      inputs: [
        f('place', 'place', { label: 'City', placeholder: 'City or airport code', default: LONDON }),
        f('date', 'date', { label: 'Date', default: '@today' }),
        f('method', 'select', { label: 'Calculation method', default: 'mwl', options: opts([['mwl', 'Muslim World League (Fajr 18, Isha 17)'], ['isna', 'ISNA, North America (15, 15)'], ['egypt', 'Egyptian General Authority (19.5, 17.5)'], ['makkah', 'Umm al-Qura, Makkah (18.5, Isha 90 min)'], ['karachi', 'University of Islamic Sciences, Karachi (18, 18)'], ['kemenag', 'Kemenag, Indonesia (20, 18, ihtiyat 2 min)']]) }),
        f('asr', 'select', { label: 'Asr', default: 'standard', options: opts([['standard', 'Standard (Shafi\'i, Maliki, Hanbali)'], ['hanafi', 'Hanafi']]) }),
        f('table', 'select', { label: 'Table', default: 'week', options: opts([['week', 'Next 7 days'], ['month', 'Next 30 days'], ['ramadan', 'Ramadan timetable (Imsakiyah)']]) }),
      ],
      output: {
        headline: { path: 'maghrib', format: 'clock', label: 'Maghrib (iftar)' },
        stats: [{ path: 'imsak', format: 'clock', label: 'Imsak' }, { path: 'fajr', format: 'clock', label: 'Fajr' }, { path: 'sunrise', format: 'clock', label: 'Sunrise' }, { path: 'dhuhr', format: 'clock', label: 'Dhuhr' }, { path: 'asr', format: 'clock', label: 'Asr' }, { path: 'isha', format: 'clock', label: 'Isha' }, { path: 'ramadanStarts', format: 'isoDate', label: 'Ramadan starts (Umm al-Qura)' }, { path: 'eid', format: 'isoDate', label: 'Eid al-Fitr' }],
        table: { path: 'rows', columns: [{ path: 'date', label: 'Date', format: 'isoDate' }, ...TIME_COLS] },
      },
      answer: 'Prayer times follow the sun: Fajr when the sky starts to lighten before sunrise, Dhuhr just after the sun passes its highest point, Asr in the afternoon when shadows lengthen, Maghrib at sunset and Isha when twilight has gone. Methods differ in the angle of the sun below the horizon for Fajr and Isha (15 to 20 degrees), so a city\'s Fajr can differ by up to half an hour between them. In Jakarta on 18 December 2026 the Kemenag method gives Subuh at 04:12 and Maghrib at 18:06; Ramadan 1448 begins on 8 February 2027 in the Umm al-Qura calendar.',
      method: ['The sun\'s declination and the time of solar noon follow the NOAA solar equations, for the city\'s coordinates and its IANA time zone.', 'Fajr and Isha are the times the sun is the chosen angle below the horizon (Umm al-Qura: Isha 90 minutes after Maghrib). Sunrise and Maghrib use 0.833 degrees below the horizon. Asr is when a shadow equals the object\'s length (Hanafi: twice) plus its shadow at noon. Imsak is 10 minutes before Fajr.', 'Kemenag adds a 2 minute precaution (ihtiyat) and rounds up. Where the sun never gets low enough (high latitudes in summer), Fajr and Isha use one seventh of the night, and the tool says so.'],
      limits: ['Times can differ by a minute or two from a mosque or ministry timetable that uses other coordinates, a different precaution or a local convention. Follow your local timetable where they differ.', 'The Ramadan dates follow the Umm al-Qura calendar; countries that start the month on a local Moon sighting can begin or end it a day later.'],
      sourceIds: ['noaaSolar', 'kemenagHisab', 'geonames', 'iana-tz'], sources: [NOAA, KEMENAG, GEONAMES, IANA],
      examples: [{ id: 'jakarta-kemenag', title: 'Jakarta, Kemenag method', input: { place: 'Jakarta', date: '2026-12-18', method: 'kemenag' } }, { id: 'london-ramadan', title: 'Ramadan timetable for London', input: { place: 'London', date: '2027-02-08', method: 'mwl', table: 'ramadan' } }, { id: 'istanbul-hanafi', title: 'Istanbul, Hanafi Asr', input: { place: 'Istanbul', date: '2027-03-01', method: 'mwl', asr: 'hanafi' } }],
      cta: 'stay', cta2: 'pulse', related: ['hijri-date-converter', 'sunrise-sunset-calculator', 'time-zone-converter'],
    }),
    base({
      id: 'K0014', category: 'work', family: 'pay', slug: 'holiday-entitlement-calculator', fn: 'holidayEntitlement', riskClass: 'regulated', technicalReview: 'docs/seo-microtools/HOLIDAY_ENTITLEMENT_REVIEW.md',
      name: 'Holiday Entitlement Calculator', line: 'Statutory paid leave in the UK, Germany, France, Spain and Poland',
      title: 'Holiday Entitlement Calculator for the UK and Europe | LIVDAR',
      description: 'Work out your statutory paid holiday for a full or part year: UK 5.6 weeks, Germany BUrlG, France 2.5 days a month, Spain 30 days, Poland 20 or 26 days.',
      h1: 'Holiday entitlement calculator',
      intro: 'Choose the country of your job, the days you work a week and the months you work in the leave year. Contract days count when they are more than the legal minimum.',
      inputs: [
        f('country', 'select', { label: 'Country of the job', default: 'uk', options: opts([['uk', 'United Kingdom'], ['de', 'Germany'], ['fr', 'France'], ['es', 'Spain'], ['pl', 'Poland']]) }),
        f('daysPerWeek', 'number', { label: 'Days worked a week', default: 5, min: 0.5, max: 7, step: 0.5 }),
        f('months', 'integer', { label: 'Months worked in the leave year', default: 12, min: 1, max: 12 }),
        f('fullTimePct', 'number', { label: 'Share of full time (Poland, etat)', suffix: '%', default: 100, min: 1, max: 100 }),
        f('plYears', 'integer', { label: 'Years of service including school (Poland)', default: 10, min: 0, max: 60 }),
        f('contractDays', 'number', { label: 'Days in your contract a year (0 = legal minimum)', default: 0, min: 0, max: 60, advanced: true }),
      ],
      output: {
        headline: { path: 'days', format: 'num1', label: 'Paid holiday (days)' },
        stats: [{ path: 'basis', format: 'term', label: 'Rule applied' }, { path: 'fullYear', format: 'num1', label: 'Days for a full year' }, { path: 'perMonth', format: 'num2', label: 'Days earned a month' }, { path: 'weeks', format: 'num1', label: 'In weeks of your work pattern' }, { path: 'ouvres', format: 'int', label: 'France: in jours ouvres (Monday to Friday)' }, { path: 'workingDays', format: 'num1', label: 'Spain: about this many working days' }],
      },
      terms: { uk: 'UK: 5.6 weeks, at most 28 days (bank holidays may be included)', de: 'Germany: 24 working days on a 6 day week (BUrlG)', fr: 'France: 2.5 jours ouvrables a month, 30 a year', es: 'Spain: 30 calendar days a year', pl20: 'Poland: 20 days (under 10 years of service)', pl26: 'Poland: 26 days (10 years or more)' },
      answer: 'In the UK full time workers get at least 5.6 weeks of paid holiday, 28 days on a five day week, which can include bank holidays; three days a week gives 16.8 days. German law guarantees 20 days on a five day week, France 2.5 working days for each month worked (30 a year, or 25 counted Monday to Friday), Spain 30 calendar days and Poland 20 days, or 26 after 10 years of service including school years. A part year is pro rata; in Germany only with 6 months or fewer in the year.',
      method: ['UK: 5.6 x days a week, capped at 28; for part of a year 1/12 a month, rounded up to the nearest half day.', 'Germany: 24 x days a week / 6; with 6 months or fewer in the year 1/12 a full month, half a day or more rounding up; 7 months or more after the waiting period give the full leave. France: 2.5 days a month worked, rounded up, at most 30. Spain: 30 calendar days x months / 12.', 'Poland: 20 or 26 days by years of service (a degree counts 8 years, a secondary school 4 or 5), times the share of full time and the months / 12, rounded up to a whole day.'],
      limits: ['The legal minimum only: contracts, collective agreements and public holidays often give more, and special rules apply to irregular hours (UK), young or disabled workers (Germany, Poland) and the leave year start.', 'Not legal advice; check your contract and the official guidance for your case.', 'Not calculated: in France sick leave for a non work illness also earns 2 days a month (24 a year), and in Poland a first job earns 1/12 of 20 days after each month in the first year.'],
      sourceIds: ['govUkHoliday', 'burlg', 'codeTravailConges', 'estatutoArt38', 'kodeksPracyUrlop'], sources: HOLIDAY_SOURCES,
      examples: [{ id: 'uk-3days', title: 'UK, three days a week', input: { country: 'uk', daysPerWeek: 3 } }, { id: 'de-september', title: 'Germany, started in September (4 months)', input: { country: 'de', months: 4 } }, { id: 'pl-half', title: 'Poland, half time, 4 years of service', input: { country: 'pl', fullTimePct: 50, plYears: 4 } }],
      cta: 'work', cta2: 'stay', related: ['leave-accrual-calculator', 'business-days-calculator', 'part-time-salary-calculator'],
    }),
    base({
      id: 'K0015', category: 'work', family: 'pay', slug: 'decimal-hours-converter', fn: 'decimalHours',
      name: 'Decimal Hours Converter', line: 'Hours and minutes to decimal hours and back',
      title: 'Decimal Hours Converter: Minutes to Decimal for Timesheets | LIVDAR',
      description: 'Convert hours and minutes to decimal hours for timesheets and payroll, and decimal hours back to hours and minutes, with industrial minutes and a minutes table.',
      h1: 'Decimal hours converter',
      intro: 'Type a time as 7:45 or 7h45 to get decimal hours, or as 7.75 to get hours and minutes.',
      inputs: [f('time', 'text', { label: 'Time (7:45, 7h45 or 7.75)', default: '7:45', maxLength: 12 })],
      output: {
        headline: { path: 'decimal', format: 'decimalHours', label: 'Decimal hours' },
        stats: [{ path: 'totalMinutes', format: 'minutesHM', label: 'Hours and minutes' }, { path: 'minutesTotal', format: 'int', label: 'Total minutes' }, { path: 'industrial', format: 'int', label: 'Industrial minutes (1/100 hour)' }],
        table: { path: 'table', columns: [{ path: 'minutes', label: 'Minutes', format: 'int' }, { path: 'decimal', label: 'Decimal hours', format: 'num3' }, { path: 'industrial', label: 'Industrial minutes', format: 'int' }] },
      },
      answer: 'To turn minutes into decimal hours, divide them by 60: 15 minutes is 0.25 h, 30 minutes 0.5 h and 45 minutes 0.75 h, so 7 hours 45 minutes is 7.75 hours. To go back, multiply the decimal part by 60: 8.4 hours is 8 hours 24 minutes. Industrial minutes (Industrieminuten) split an hour into 100, so 45 minutes is 75 of them.',
      method: ['Decimal hours = hours + minutes / 60.', 'Minutes = decimal part x 60, rounded to the nearest minute.', 'Industrial minutes = decimal part x 100.'],
      limits: ['Payroll systems may round to the nearest quarter or tenth of an hour; check your employer\'s rule.', 'Up to 9,999 hours.'],
      examples: [{ id: 'hm', title: '7 hours 45 minutes', input: { time: '7:45' } }, { id: 'dec', title: '8.4 hours', input: { time: '8.4' } }, { id: 'min', title: '1 hour 20 minutes', input: { time: '1h20' } }],
      cta: 'work', cta2: 'pulse', related: ['work-hours-calculator', 'time-calculator', 'overtime-calculator'],
    }),
    base({
      id: 'K0016', category: 'work', family: 'pay', slug: 'part-time-salary-calculator', fn: 'partTimeSalary',
      name: 'Part Time Salary Calculator', line: 'Pro rata pay from full time salary and hours',
      title: 'Part Time Salary Calculator: Pro Rata Pay from Hours | LIVDAR',
      description: 'Work out a pro rata part time salary from the full time salary and the weekly hours, per year, month, week and hour, with the full time equivalent percentage.',
      h1: 'Part time salary calculator',
      intro: 'Enter the full time salary as advertised, the full time hours a week and the hours you will work.',
      inputs: [
        f('salary', 'number', { label: 'Full time salary', default: 30000, exclusiveMin: 0, max: MONEY_MAX }),
        f('period', 'select', { label: 'The salary is per', default: 'year', options: opts([['year', 'Year'], ['month', 'Month'], ['week', 'Week'], ['hour', 'Hour']]) }),
        f('fullHours', 'number', { label: 'Full time hours a week', default: 37.5, min: 1, max: 80 }),
        f('partHours', 'number', { label: 'Your hours a week', default: 22.5, exclusiveMin: 0, max: 80 }),
        currency(),
      ],
      output: {
        headline: { path: 'year', format: 'money', label: 'Part time salary a year' },
        stats: [{ path: 'month', format: 'money', label: 'A month' }, { path: 'week', format: 'money', label: 'A week' }, { path: 'hour', format: 'money', label: 'Hourly rate' }, { path: 'ftePct', format: 'pct', label: 'Full time equivalent' }, { path: 'fullYear', format: 'money', label: 'Full time salary a year' }],
      },
      answer: 'A part time salary is the full time salary times your hours divided by the full time hours. A 30,000 a year job of 37.5 hours a week worked for 22.5 hours (three days) pays 18,000 a year, 1,500 a month, at the same hourly rate of 15.38. That share, 60%, is the full time equivalent.',
      method: ['Full time equivalent = your hours / full time hours.', 'Part time salary = full time annual salary x FTE; a month is a twelfth, a week a fifty second.', 'Hourly rate = full time annual salary / (full time hours x 52).'],
      limits: ['Gross pay before tax and social security: lower pay can fall into a lower tax band, so take home pay is often more than the FTE share.', 'Holiday, pension and benefits are usually pro rata too; overtime and allowances are not included.'],
      examples: [{ id: 'uk-3days', title: '30,000 at 22.5 of 37.5 hours', input: { salary: 30000, period: 'year', fullHours: 37.5, partHours: 22.5 } }, { id: 'de-20h', title: '3,500 a month at 20 of 40 hours', input: { salary: 3500, period: 'month', fullHours: 40, partHours: 20 } }],
      cta: 'work', cta2: 'move', related: ['salary-converter', 'holiday-entitlement-calculator', 'pay-raise-calculator'],
    }),
    base({
      id: 'K0017', category: 'travel', family: 'outdoors', slug: 'golden-hour-calculator', engineId: 'GEO', fn: 'goldenHour', needsPlaces: true,
      name: 'Golden Hour Calculator', line: 'Golden and blue hour for any city and date',
      title: 'Golden Hour Calculator: Golden and Blue Hour Today | LIVDAR',
      description: 'Find the morning and evening golden hour and blue hour for any city and date, in local time, with a 7 day table for planning a photo walk or a sunset.',
      h1: 'Golden hour and blue hour calculator',
      intro: 'Pick a city and a date to see when the light is warm and soft.',
      inputs: [
        f('place', 'place', { label: 'City', placeholder: 'City or airport code', default: LONDON }),
        f('date', 'date', { label: 'Date', default: '@today' }),
      ],
      output: {
        headline: { path: 'eveningStart', format: 'clock', label: 'Evening golden hour starts' },
        stats: [{ path: 'eveningEnd', format: 'clock', label: 'Evening golden hour ends (blue hour starts)' }, { path: 'eveningBlueEnd', format: 'clock', label: 'Blue hour ends' }, { path: 'eveningMinutes', format: 'minutesHM', label: 'Evening golden hour lasts' }, { path: 'morningBlueStart', format: 'clock', label: 'Morning blue hour starts' }, { path: 'morningStart', format: 'clock', label: 'Morning golden hour starts' }, { path: 'morningEnd', format: 'clock', label: 'Morning golden hour ends' }],
        table: { path: 'rows', columns: [{ path: 'date', label: 'Date', format: 'isoDate' }, { path: 'morningStart', label: 'Morning from' }, { path: 'morningEnd', label: 'Morning to' }, { path: 'eveningStart', label: 'Evening from' }, { path: 'eveningEnd', label: 'Evening to' }] },
      },
      answer: 'The golden hour is the time just after sunrise and before sunset when the sun is low, between about 6 degrees above and 4 degrees below the horizon, and the light is warm and soft. The blue hour follows in the evening and comes before it in the morning, while the sun is 4 to 6 degrees below the horizon. In London on 21 June the evening golden hour runs from about 20:27 to 21:49; near the equator it lasts only about 45 minutes.',
      method: ['The sun\'s position follows the NOAA solar equations for the city\'s coordinates and date, in its IANA time zone.', 'Golden hour: from 6 degrees above to 4 degrees below the horizon; blue hour: from 4 to 6 degrees below.'],
      limits: ['Computed for a flat, clear horizon: mountains, buildings and clouds change the light you see.', 'At high latitudes in summer the sun may stay low all evening, and the tool shows no end time.'],
      sourceIds: ['noaaSolar', 'geonames', 'iana-tz'], sources: [NOAA, GEONAMES, IANA],
      examples: [{ id: 'london-june', title: 'London on 21 June', input: { place: 'London', date: '2027-06-21' } }, { id: 'paris-oct', title: 'Paris on 1 October', input: { place: 'Paris', date: '2027-10-01' } }],
      cta: 'walkingTour', cta2: 'pulse', related: ['sunrise-sunset-calculator', 'moon-phase', 'walking-time-calculator'],
    }),
    base({
      id: 'K0018', category: 'travel', family: 'outdoors', slug: 'steps-to-miles-converter', fn: 'stepsToMiles',
      name: 'Steps to Miles Converter', line: 'Steps to miles and km from your height',
      title: 'Steps to Miles Converter: How Many Steps in a Mile? | LIVDAR',
      description: 'Convert steps to miles and kilometres from your height or measured stride, see how many steps make a mile and a kilometre, and how long the walk takes.',
      h1: 'Steps to miles converter',
      intro: 'Enter your steps and your height, or your stride length if you have measured it.',
      inputs: [
        f('steps', 'integer', { label: 'Steps', default: 10000, min: 1, max: 1000000 }),
        f('unit', 'select', { label: 'Height measured in', default: 'cm', options: opts([['cm', 'centimetres'], ['in', 'inches']]) }),
        f('height', 'number', { label: 'Height', default: 170, min: 40, max: 230 }),
        f('sex', 'select', { label: 'Stride estimate for', default: 'female', options: opts([['female', 'Women'], ['male', 'Men']]) }),
        f('stride', 'number', { label: 'Measured stride (0 = estimate from height)', default: 0, min: 0, max: 150, advanced: true }),
      ],
      output: {
        headline: { path: 'miles', format: 'num2', label: 'Miles' },
        stats: [{ path: 'km', format: 'num2', label: 'Kilometres' }, { path: 'stepsPerMile', format: 'int', label: 'Steps in a mile' }, { path: 'stepsPerKm', format: 'int', label: 'Steps in a kilometre' }, { path: 'strideCm', format: 'num1', label: 'Stride (cm)' }, { path: 'minutes', format: 'minutesHM', label: 'Walking time at a moderate pace' }],
      },
      answer: 'A mile is about 2,000 to 2,500 steps, depending on your stride. Stride length is roughly 41% of your height, so a 170 cm (5 ft 7 in) walker takes about 2,290 steps a mile and 1,420 a kilometre, and 10,000 steps is about 4.4 miles or 7 km, around 100 minutes of walking.',
      method: ['Stride = height x 0.413 (women) or 0.415 (men), unless you enter a measured stride.', 'Distance = steps x stride; miles = km / 1.609344.', 'Walking time at about 100 steps a minute.'],
      limits: ['Height based strides are averages; running, hills and stairs change the stride a lot. Walk 10 steps, measure the distance and divide by 10 for your own figure.', 'Phone and watch step counts can be 5 to 10% off.'],
      examples: [{ id: 'ten-k', title: '10,000 steps at 170 cm', input: { steps: 10000, unit: 'cm', height: 170, sex: 'female' } }, { id: 'tall', title: '8,000 steps at 6 ft (72 in)', input: { steps: 8000, unit: 'in', height: 72, sex: 'male' } }],
      cta: 'walkingTour', cta2: 'pulse', related: ['walking-time-calculator', 'pace-calculator', 'km-to-miles'],
    }),
    base({
      id: 'K0019', category: 'everyday', family: 'shopping', slug: 'glove-size-chart', fn: 'gloveSize',
      name: 'Glove Size Chart', line: 'Glove size from your hand in cm or inches',
      title: 'Glove Size Chart and Calculator: Find Your Size | LIVDAR',
      description: 'Find your glove size from your hand circumference in cm or inches: the number size used in Europe and the UK, and the letter size from XS to 3XL, with a full chart.',
      h1: 'Glove size chart and calculator',
      intro: 'Measure around your hand at the knuckles, without the thumb, and enter it.',
      inputs: [
        f('unit', 'select', { label: 'Measured in', default: 'cm', options: opts([['cm', 'centimetres'], ['in', 'inches']]) }),
        f('hand', 'number', { label: 'Hand circumference', default: 21, min: 5, max: 35 }),
      ],
      output: {
        headline: { path: 'size', format: 'num1', label: 'Glove size' },
        stats: [{ path: 'letter', format: 'text', label: 'Letter size' }, { path: 'cm', format: 'num1', label: 'Hand (cm)' }, { path: 'inches', format: 'num2', label: 'Hand (inches)' }],
        table: { path: 'table', columns: [{ path: 'size', label: 'Size', format: 'num1' }, { path: 'letter', label: 'Letter' }, { path: 'cm', label: 'Hand (cm)', format: 'num1' }] },
      },
      answer: 'Glove sizes are the circumference of your hand in inches, measured around the knuckles without the thumb. A 21 cm hand is 8.3 inches, so size 8.5, a medium (M). Size 7 is about 18 cm (S), 9 about 23 cm (L) and 10 about 25 cm (XL). Between two sizes, take the larger one.',
      method: ['Size number = hand circumference in inches, rounded up to the next half size (the numbering of EN 420 and ISO 21420).', 'Letters: up to 6.5 XS, 7 to 7.5 S, 8 to 8.5 M, 9 to 9.5 L, 10 to 10.5 XL, 11 to 11.5 XXL.'],
      limits: ['Letter sizes vary by brand and between men\'s and women\'s ranges; check the brand\'s chart.', 'Long fingers may need a size up, especially for work and ski gloves.'],
      examples: [{ id: 'cm21', title: '21 cm hand', input: { unit: 'cm', hand: 21 } }, { id: 'in9', title: '9 inch hand', input: { unit: 'in', hand: 9 } }],
      cta: 'pulse', cta2: 'areas', related: ['ring-size-converter', 'hat-size-calculator', 'shoe-size-converter'],
    }),
    base({
      id: 'K0020', category: 'finance', family: 'money', slug: 'credit-card-interest-calculator', fn: 'creditCardInterest', simulation: true,
      name: 'Credit Card Interest Calculator', line: 'Interest, payoff time and total cost of a card balance',
      title: 'Credit Card Interest Calculator: Payoff Time and Cost | LIVDAR',
      description: 'See how much interest a credit card balance costs at your APR, how many months a fixed monthly payment takes to clear it, and the interest charged each year.',
      h1: 'Credit card interest calculator',
      intro: 'Enter the balance, the card\'s APR and what you can pay each month.',
      inputs: [
        f('balance', 'number', { label: 'Balance', default: 5000, exclusiveMin: 0, max: MONEY_MAX }),
        f('apr', 'number', { label: 'APR', suffix: '%', default: 22, min: 0, max: 100 }),
        f('payment', 'number', { label: 'Monthly payment', default: 200, exclusiveMin: 0, max: MONEY_MAX }),
        currency(),
      ],
      output: {
        headline: { path: 'totalInterest', format: 'money', label: 'Total interest' },
        stats: [{ path: 'months', format: 'int', label: 'Months to pay off' }, { path: 'totalPaid', format: 'money', label: 'Total paid' }, { path: 'firstInterest', format: 'money', label: 'Interest in the first month' }, { path: 'monthlyRatePct', format: 'num3', label: 'Monthly rate (%)' }],
        chart: { label: 'Balance and interest over time', path: 'drawdown', kind: 'line', x: { path: 'year', label: 'Year', format: 'num1' }, series: [{ path: 'balance', label: 'Balance left', format: 'money' }, { path: 'interestPaid', label: 'Interest paid so far', format: 'money' }] },
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'interest', label: 'Interest', format: 'money' }, { path: 'paid', label: 'Paid', format: 'money' }, { path: 'balance', label: 'Balance left', format: 'money' }] },
      },
      answer: 'Card interest accrues daily at the APR divided by 365 and is charged monthly. A 5,000 balance at 22% APR costs about 92 in interest in the first month; paying 200 a month clears it in 34 months with about 1,773 of interest. Paying 300 a month instead clears it in 21 months, and a payment below the monthly interest never clears it.',
      method: ['Monthly rate = (1 + APR / 365) ^ (365 / 12) - 1: daily interest, charged monthly.', 'Each month: balance + interest - payment, until the balance is cleared; the last payment is smaller.', 'The chart shows the balance left and the interest paid so far at the end of each year and at the last payment.'],
      limits: ['A simulation, not your card\'s statement: new purchases, fees, promotional rates and the average daily balance method change the figures.', 'Minimum payments set by the issuer are often much lower and take far longer.'],
      examples: [{ id: 'base', title: '5,000 at 22%, 200 a month', input: { balance: 5000, apr: 22, payment: 200 } }, { id: 'faster', title: 'The same at 300 a month', input: { balance: 5000, apr: 22, payment: 300 } }],
      cta: 'move', cta2: 'work', related: ['debt-payoff-calculator', 'apr-apy-calculator', 'net-worth-calculator'],
    }),
  ];
}
