// Batch 16 engines: language learning hours (FSI class hour estimates), the
// cost of a recurring meeting, the yearly time and money of a commute, the
// charging cost of an electric car trip, and US gallons to pounds for liquids
// of a cited density.
//
// Pure functions: the same input always gives the same output. Each returns
// { values, assumptions } and throws EngineInputError(code, field) on input
// the formula cannot take. The reader enters every price, pay and tariff.

import { EngineInputError, round } from '../core.js';
import { MONEY_MAX } from '../families/money-max.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};

const WEEKS_PER_MONTH = 52 / 12;

// ---- Language learning hours ---------------------------------------------------

// US Foreign Service Institute (FSI), "FSI's Experience with Language
// Learning", https://www.state.gov/foreign-language-training/ (page modified
// 2020-12-01; read 2026-12-19 from the archived copy of 2021-01-05, the live
// page refuses automated requests). Weeks of full time class for a native
// English speaker to reach Professional Working Proficiency (ILR S-3/R-3).
// The page gives 24 weeks = 600 class hours, 30 weeks = 750, 36 = 900,
// 44 = 1100 and 88 = 2200: 25 class hours a week throughout.
export const FSI_HOURS_PER_WEEK = 25;
export const FSI_CATEGORIES = { c1: 24, c2: 36, c3: 44, c4: 88 };
const L = (name, cat, weeks = FSI_CATEGORIES[cat]) => ({ name, cat, weeks });
export const FSI_LANGUAGES = {
  danish: L('Danish', 'c1'), dutch: L('Dutch', 'c1'), french: L('French', 'c1', 30), italian: L('Italian', 'c1'),
  norwegian: L('Norwegian', 'c1'), portuguese: L('Portuguese', 'c1'), romanian: L('Romanian', 'c1'), spanish: L('Spanish', 'c1'), swedish: L('Swedish', 'c1'),
  german: L('German', 'c2'), haitianCreole: L('Haitian Creole', 'c2'), indonesian: L('Indonesian', 'c2'), malay: L('Malay', 'c2'), swahili: L('Swahili', 'c2'),
  albanian: L('Albanian', 'c3'), amharic: L('Amharic', 'c3'), armenian: L('Armenian', 'c3'), azerbaijani: L('Azerbaijani', 'c3'), bengali: L('Bengali', 'c3'),
  bulgarian: L('Bulgarian', 'c3'), burmese: L('Burmese', 'c3'), czech: L('Czech', 'c3'), dari: L('Dari', 'c3'), estonian: L('Estonian', 'c3'),
  farsi: L('Farsi', 'c3'), finnish: L('Finnish', 'c3'), georgian: L('Georgian', 'c3'), greek: L('Greek', 'c3'), hebrew: L('Hebrew', 'c3'),
  hindi: L('Hindi', 'c3'), hungarian: L('Hungarian', 'c3'), icelandic: L('Icelandic', 'c3'), kazakh: L('Kazakh', 'c3'), khmer: L('Khmer', 'c3'),
  kurdish: L('Kurdish', 'c3'), kyrgyz: L('Kyrgyz', 'c3'), lao: L('Lao', 'c3'), latvian: L('Latvian', 'c3'), lithuanian: L('Lithuanian', 'c3'),
  macedonian: L('Macedonian', 'c3'), mongolian: L('Mongolian', 'c3'), nepali: L('Nepali', 'c3'), polish: L('Polish', 'c3'), russian: L('Russian', 'c3'),
  serboCroatian: L('Serbo-Croatian', 'c3'), sinhala: L('Sinhala', 'c3'), slovak: L('Slovak', 'c3'), slovenian: L('Slovenian', 'c3'), somali: L('Somali', 'c3'),
  tagalog: L('Tagalog', 'c3'), tajiki: L('Tajiki', 'c3'), tamil: L('Tamil', 'c3'), telugu: L('Telugu', 'c3'), thai: L('Thai', 'c3'),
  tibetan: L('Tibetan', 'c3'), turkish: L('Turkish', 'c3'), turkmen: L('Turkmen', 'c3'), ukrainian: L('Ukrainian', 'c3'), urdu: L('Urdu', 'c3'),
  uzbek: L('Uzbek', 'c3'), vietnamese: L('Vietnamese', 'c3'),
  arabic: L('Arabic', 'c4'), cantonese: L('Chinese (Cantonese)', 'c4'), mandarin: L('Chinese (Mandarin)', 'c4'), japanese: L('Japanese', 'c4'), korean: L('Korean', 'c4'),
};

export function languageHours({ language, hoursPerWeek }) {
  const lang = FSI_LANGUAGES[language];
  if (!lang) throw new EngineInputError('invalid_option', 'language');
  need(hoursPerWeek, 'hoursPerWeek', { exclusiveMin: true, max: 168 });
  const hours = lang.weeks * FSI_HOURS_PER_WEEK;
  const weeks = hours / hoursPerWeek;
  const table = Object.entries(FSI_CATEGORIES).map(([category, w]) => {
    const h = w * FSI_HOURS_PER_WEEK;
    return { category, hours: h, weeks: round(h / hoursPerWeek, 1), months: round(h / hoursPerWeek / WEEKS_PER_MONTH, 1) };
  });
  return {
    values: {
      hours, category: lang.cat, fsiWeeks: lang.weeks,
      weeks: round(weeks, 1), months: round(weeks / WEEKS_PER_MONTH, 1), years: round(weeks / 52, 1),
      table,
    },
    assumptions: ['FSI class hours for native English speakers in full time classes (25 hours a week) to reach professional working proficiency; your own pace replaces the 25 hours a week.'],
  };
}

// ---- Meeting cost ----------------------------------------------------------------

export function meetingCost({ attendees, pay, payPer = 'hour', hoursPerYear = 2080, overheadPct = 0, minutes, perWeek = 1, weeksPerYear = 46 }) {
  if (!['hour', 'year'].includes(payPer)) throw new EngineInputError('invalid_option', 'payPer');
  need(attendees, 'attendees', { min: 1, max: 100000 });
  need(pay, 'pay', { max: MONEY_MAX });
  need(hoursPerYear, 'hoursPerYear', { exclusiveMin: true, max: 8784 });
  need(overheadPct, 'overheadPct', { max: 500 });
  need(minutes, 'minutes', { exclusiveMin: true, max: 1440 });
  need(perWeek, 'perWeek', { max: 100 });
  need(weeksPerYear, 'weeksPerYear', { max: 53 });
  const hourly = payPer === 'hour' ? pay : pay / hoursPerYear;
  const loaded = hourly * (1 + overheadPct / 100);
  const perMeeting = attendees * loaded * (minutes / 60);
  const week = perMeeting * perWeek;
  const personHours = (attendees * minutes) / 60;
  const assumptions = [];
  if (payPer === 'year') assumptions.push(`Annual pay is turned into an hourly cost over ${hoursPerYear} paid hours a year.`);
  if (overheadPct > 0) assumptions.push(`Employer costs of ${overheadPct}% are added on top of pay.`);
  return {
    values: {
      perMeeting: round(perMeeting), perWeek: round(week), perYear: round(week * weeksPerYear),
      perMinute: round(perMeeting / minutes), hourlyPerPerson: round(loaded),
      personHours: round(personHours, 2), personHoursYear: round(personHours * perWeek * weeksPerYear, 1),
      meetingsYear: round(perWeek * weeksPerYear, 1),
    },
    assumptions,
  };
}

// ---- Commute time value --------------------------------------------------------

export function commuteTimeValue({ minutesOneWay, daysPerWeek, weeksPerYear, valuePerHour, costPerDay = 0 }) {
  need(minutesOneWay, 'minutesOneWay', { max: 600 });
  need(daysPerWeek, 'daysPerWeek', { max: 7 });
  need(weeksPerYear, 'weeksPerYear', { max: 53 });
  need(valuePerHour, 'valuePerHour', { max: MONEY_MAX });
  need(costPerDay, 'costPerDay', { max: MONEY_MAX });
  const days = daysPerWeek * weeksPerYear;
  const hours = (minutesOneWay * 2 * days) / 60;
  const timeValue = hours * valuePerHour;
  const direct = costPerDay * days;
  return {
    values: {
      hoursYear: round(hours, 1), workdays: round(hours / 8, 1), daysYear: round(days, 1),
      minutesDay: round(minutesOneWay * 2, 1), timeValue: round(timeValue), directYear: round(direct),
      totalYear: round(timeValue + direct), perDay: days > 0 ? round((timeValue + direct) / days) : 0,
    },
    assumptions: ['Both ways every commuting day; a working day counted as 8 hours.'],
  };
}

// ---- EV trip charging cost -----------------------------------------------------

export const KM_PER_MILE = 1.609344;

export function evTripCost({ distance, unit = 'km', kwhPer100km, homePrice, fastPrice, fastSharePct, lossPct = 10 }) {
  if (!['km', 'mi'].includes(unit)) throw new EngineInputError('invalid_option', 'unit');
  need(distance, 'distance', { exclusiveMin: true, max: 100000 });
  need(kwhPer100km, 'kwhPer100km', { exclusiveMin: true, max: 100 });
  need(homePrice, 'homePrice', { max: MONEY_MAX });
  need(fastPrice, 'fastPrice', { max: MONEY_MAX });
  need(fastSharePct, 'fastSharePct', { max: 100 });
  need(lossPct, 'lossPct', { max: 50 });
  const km = unit === 'mi' ? distance * KM_PER_MILE : distance;
  const used = (km * kwhPer100km) / 100;
  const drawn = used / (1 - lossPct / 100);
  const fastKwh = (drawn * fastSharePct) / 100;
  const homeKwh = drawn - fastKwh;
  const homeCost = homeKwh * homePrice;
  const fastCost = fastKwh * fastPrice;
  const total = homeCost + fastCost;
  const per100km = (total / km) * 100;
  return {
    values: {
      total: round(total), used: round(used, 1), drawn: round(drawn, 1),
      homeKwh: round(homeKwh, 1), fastKwh: round(fastKwh, 1), homeCost: round(homeCost), fastCost: round(fastCost),
      per100km: round(per100km), per100mi: round(per100km * KM_PER_MILE),
      km: round(km, 1), miles: round(km / KM_PER_MILE, 1),
    },
    assumptions: [`Charging losses of ${lossPct}% assumed: the charger supplies more energy than the battery receives. All the energy the trip uses is charged at the prices you entered.`],
  };
}

// ---- US gallons to pounds --------------------------------------------------------

export const US_GALLON_L = 3.785411784; // exact, NIST SP 811 Appendix B
export const POUND_KG = 0.45359237; // exact, NIST SP 811 Appendix B
// Density in kg per litre. Water: USGS Water Science School, water density
// table (1.00000 g/cm³ at 4.0 °C, 0.99802 g/cm³ at 21 °C / 70 °F). Fuels:
// Argonne National Laboratory GREET model 1.8d.1 fuel specifications, grams
// per US gallon (conventional gasoline 2,819; low sulfur diesel 3,206;
// ethanol 2,988; biodiesel 3,361), as tabulated in "Lower and Higher Heating
// Values of Gas, Liquid and Solid Fuels" (US DOE Hydrogen Analysis Resource
// Center).
const gPerGal = (g) => g / 1000 / US_GALLON_L;
export const LIQUIDS = {
  water4: 1.0,
  water21: 0.99802,
  gasoline: gPerGal(2819),
  diesel: gPerGal(3206),
  ethanol: gPerGal(2988),
  biodiesel: gPerGal(3361),
};
const SYM = { gal: 'US gal', lb: 'lb', l: 'L', kg: 'kg' };
const sig6 = (n) => round(n, 6);

export function gallonsPounds({ value, from = 'gal', liquid = 'water4' }) {
  const kgPerL = LIQUIDS[liquid];
  if (!kgPerL) throw new EngineInputError('invalid_option', 'liquid');
  if (!SYM[from]) throw new EngineInputError('invalid_option', 'from');
  need(value, 'value', { max: 1e12 });
  const litres = from === 'gal' ? value * US_GALLON_L : from === 'l' ? value : from === 'lb' ? (value * POUND_KG) / kgPerL : value / kgPerL;
  const kg = litres * kgPerL;
  const lb = kg / POUND_KG;
  const gal = litres / US_GALLON_L;
  const out = { gal, lb, l: litres, kg };
  const to = from === 'gal' || from === 'l' ? 'lb' : 'gal';
  const lbPerGal = (kgPerL * US_GALLON_L) / POUND_KG;
  return {
    values: {
      headline: { n: sig6(out[to]), u: SYM[to] },
      gal: { n: sig6(gal), u: SYM.gal }, lb: { n: sig6(lb), u: SYM.lb }, l: { n: sig6(litres), u: SYM.l }, kg: { n: sig6(kg), u: SYM.kg },
      lbPerGal: round(lbPerGal, 3), kgPerL: round(kgPerL, 4),
      liquids: Object.entries(LIQUIDS).map(([id, d]) => ({ liquid: id, lbPerGal: round((d * US_GALLON_L) / POUND_KG, 3), kgPerL: round(d, 4), weight: { n: sig6((gal * d * US_GALLON_L) / POUND_KG), u: SYM.lb } })),
    },
    assumptions: ['Density at a fixed reference: real weight changes with temperature and, for fuels, with the blend and grade.'],
  };
}
