// Result formatting for engine tools. Pure, so the server, the browser and the
// tests format a value the same way. en-GB conventions; the currency is the
// one the reader chose. A localized page passes its locale and is formatted by
// i18n/format.js; English output does not depend on that module.

import { formatLocalized, currencySymbolLocalized } from './i18n/format.js';
import { unsignedZero, signOf, compactText } from './zero.js';

const nf = (d, min = 0) => {
  const f = new Intl.NumberFormat('en-GB', { minimumFractionDigits: min, maximumFractionDigits: d });
  return { format: (x) => unsignedZero(f, x) };
};
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const plural = (n, one, many) => `${nf(0).format(n)} ${n === 1 ? one : many}`;

// Minor units of a currency (2 for EUR, 0 for JPY or KRW, 3 for KWD), from Intl.
// A value of the qty shape { n } is shown as its number (engines that reuse q() for a plain number).
const num = (v) => (v !== null && typeof v === 'object' && 'n' in v ? v.n : v);
export function currencyDigits(currency) {
  try { return new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits; } catch { return 2; }
}

// Rupees are grouped in lakh and crore (₹10,00,000), as Indian readers write them.
const moneyFormat = (currency, digits) => new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-GB', { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits });
export function money(v, currency = 'EUR', digits = currencyDigits(currency)) {
  try {
    return unsignedZero(moneyFormat(currency, digits), v);
  } catch {
    return `${nf(digits, digits).format(v)} ${currency}`;
  }
}

// The symbol of a currency as money() writes it in the page's language, from
// the same formatter: US$ and JP¥ in English, ￥ in Japanese, Rp in Indonesian,
// zł in Polish. A code Intl does not know is written as the code, as money()
// writes it. Field units use it ("￥/kWh", lib/tools-engine/mode-labels.js).
export function currencySymbol(currency, locale) {
  if (!currency) return '';
  if (locale && locale !== 'en') return currencySymbolLocalized(currency, locale);
  try {
    return moneyFormat(currency, currencyDigits(currency)).formatToParts(0).find((p) => p.type === 'currency')?.value || currency;
  } catch { return currency; }
}

// Unit conversions: enough decimals to be useful, none that are noise.
// Below 0.01, fixed decimals would cut a value to one or two significant digits
// (2.5 mg = 0.0000025 kg, not 0.000003; 6.875 uF = 0.000006875 F), so such a
// value keeps four significant digits.
const TINY = new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 4, maximumFractionDigits: 20 });
export function sig(n) {
  const a = Math.abs(n);
  if (a > 0 && a < 0.01) return TINY.format(n);
  const d = a === 0 ? 0 : a >= 1000 ? 1 : a >= 1 ? 2 : a >= 0.01 ? 4 : 6;
  return nf(d).format(n);
}

// Up to 12 significant digits, for a tool whose limits promise them (a sum of
// 1.998046875 is not shown as 2); "x 10^k" from 10^15 up and below 10^-6.
const SIG12 = new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 12 });
function sig12(n) {
  const r = Number.isFinite(n) ? Number(n.toPrecision(12)) : n;
  const a = Math.abs(r);
  if (Number.isFinite(r) && (a >= 1e15 || (a > 0 && a < 1e-6))) {
    const [m, e] = r.toExponential(11).split('e');
    return `${SIG12.format(Number(m))} x 10^${Number(e)}`;
  }
  return unsignedZero(SIG12, r);
}

const hm = (totalMinutes) => {
  const t = Math.round(Math.abs(totalMinutes));
  const h = Math.floor(t / 60), m = t % 60;
  return (totalMinutes < 0 && t > 0 ? '-' : '') + (h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`);
};

// A unit written as a word in the plural takes the singular after a number
// shown as 1: "1 cord", "1 day", not "1 cords" (but "1.5 days", "1 million
// light-years"). Symbols (ms, kbps) are not words and never change.
const ONE = {
  days: 'day', weeks: 'week', months: 'month', years: 'year', hours: 'hour', minutes: 'minute', seconds: 'second',
  'light-years': 'light-year', 'solar masses': 'solar mass', 'Earth masses': 'Earth mass', knots: 'knot', 'US tons': 'US ton',
  cords: 'cord', 'face cords': 'face cord', stères: 'stère', bags: 'bag', blocks: 'block', boards: 'board', rows: 'row',
  squares: 'square', steps: 'step', stops: 'stop', links: 'link', pitches: 'pitch', spaces: 'space', cups: 'cup', bytes: 'byte', cents: 'cent',
};
const HIJRI_MONTHS = ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Thaniyah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah'];
const unitAfter = (shown, u) => (shown === '1' || shown === '-1' ? ONE[u] || u : u);

export function formatValue(format, v, { currency = 'EUR', locale } = {}) {
  if ((v === null || v === undefined) && format !== 'isoDateOrNone') return '';
  if (locale && locale !== 'en') return formatLocalized(format, v, { currency, locale });
  const sign = (n) => (n > 0 ? '+' : n < 0 ? '-' : '');
  switch (format) {
    // 'qtyNamed' reads as 'qty' in English; a localized page names its unit in words (i18n/format.js).
    case 'qty':
    case 'qtyNamed': { const t = sig(v.n); return v.u ? `${t} ${unitAfter(t, v.u)}` : t; }
    case 'qty12': { const t = sig12(v.n); return v.u ? `${t} ${unitAfter(t, v.u)}` : t; }
    case 'tempFeel': return { freezing: 'Below freezing', cold: 'Cold', cool: 'Cool', mild: 'Mild', warm: 'Warm', hot: 'Hot' }[v] || String(v);
    case 'money': return money(v, currency);
    case 'money4': return money(v, currency, currencyDigits(currency) === 0 ? 2 : 4);
    case 'moneySigned': { const body = money(Math.abs(v), currency); return signOf(v, body) + body; }
    // Axis ticks of a chart (chart.js): short, exact to six significant digits.
    case 'moneyCompact': try { return compactText('en-GB', num(v), { style: 'currency', currency }); } catch { return money(num(v), currency); }
    case 'numCompact': return compactText('en-GB', num(v));
    case 'cents': { const t = nf(2).format(v); return `${t} ${unitAfter(t, 'cents')}`; }
    case 'pctSigned': { const body = nf(1, 1).format(Math.abs(v)); return `${signOf(v, body)}${body}%`; }
    case 'km': return `${nf(0).format(v)} km`;
    case 'km1': return `${nf(1, 1).format(v)} km`;
    case 'km2': return `${nf(2).format(v)} km`;
    case 'mi': return `${nf(0).format(v)} mi`;
    case 'nmi': return `${nf(0).format(v)} nmi`;
    case 'deg': return `${nf(0).format(v)}°`;
    case 'kwh': return `${nf(1).format(v)} kWh`;
    case 'litres': return `${nf(1).format(v)} L`;
    case 'l100': return `${nf(2).format(v)} L/100 km`;
    case 'num1': return nf(1).format(num(v));
    case 'num1f': return nf(1, 1).format(num(v));
    case 'num2': return nf(2).format(num(v));
    case 'num2f': return nf(2, 2).format(num(v));
    case 'num3': return nf(3, 2).format(num(v));
    case 'days': return plural(v, 'day', 'days');
    case 'decimalHours': return `${nf(2).format(v)} h`;
    // "5 ft 8.9 in", "3 st 8.7 lb": two units, written as given; a whole
    // number of four digits or more is grouped like the other values (1,000 ft 0 in).
    case 'unitPair': return String(v).replace(/(^|[^\d.])(\d{4,})/g, (m, before, d) => before + nf(0).format(Number(d)));
    case 'minutesHM': return hm(v);
    case 'duration': return hm(v.minutes ?? v.h * 60 + v.m);
    case 'offsetDiff': { if (v === 0) return 'Same time'; const body = hm(Math.abs(v)).replace(' 00 min', ''); return `${signOf(v, body)}${body}`; }
    case 'dayShift': return v === 0 ? 'Same day' : v === 1 ? 'Next day' : v === -1 ? 'Previous day' : `${sign(v)}${Math.abs(v)} days`;
    case 'weeksDays': return `${plural(v[0], 'week', 'weeks')}, ${plural(v[1], 'day', 'days')}`;
    case 'monthsDays': return `${plural(v[0], 'month', 'months')}, ${plural(v[1], 'day', 'days')}`;
    // [years, months, days]; zero parts are left out, all zero reads 0 days.
    // An age: the same words in English ("35 years"); Japanese and Korean use 歳 and 세.
    // A Japanese era label, "平成2年 (Heisei 2)": in English it reads as the engine writes it.
    case 'era': return String(v);
    case 'ymdAge':
    case 'ymd': { const p = [[v[0], 'year', 'years'], [v[1], 'month', 'months'], [v[2], 'day', 'days']].filter((x) => x[0]); return p.length ? p.map((x) => plural(...x)).join(', ') : plural(0, 'day', 'days'); }
    // A key the tool names in its own terms; the result view resolves it first.
    case 'term': return String(v);
    case 'text': return String(v);
    case 'numText': return String(v);
    // A Hijri date as it is written (7 Rajab 1448 AH), from the engine's year-month-day.
    case 'hijriYmd': { const [y, m, d] = String(v).split('-').map(Number); return HIJRI_MONTHS[m - 1] ? `${d} ${HIJRI_MONTHS[m - 1]} ${y} AH` : String(v); }
    case 'localDT': {
      const [dt, t] = v.split('T');
      const [y, mo, d] = dt.split('-').map(Number);
      return `${t} ${WEEKDAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()]} ${d} ${MONTHS[mo - 1]}`;
    }
    case 'm3': return `${nf(2).format(v)} m³`;
    case 'ft3': return `${nf(0).format(v)} ft³`;
    case 'pctInt': return `${nf(0).format(v)}%`;
    // A calendar year is written without a thousands separator (2027, not 2,027).
    case 'year': return String(Math.trunc(v));
    case 'rentBuy': return { buy: 'Buying', rent: 'Renting', equal: 'The same' }[v] || String(v);
    case 'kwhInt': return `${nf(0).format(v)} kWh`;
    case 'kgCo2': return `${nf(0).format(v)} kg CO2e`;
    case 'kg': return `${nf(2).format(v)} kg`;
    case 'lb': return `${nf(1).format(v)} lb`;
    case 'gb': return `${nf(1).format(v)} GB`;
    case 'mElev': return `${nf(0).format(v)} m`;
    case 'ftInt': return `${nf(0).format(v)} ft`;
    case 'mInt': return `${nf(0).format(v)} m`;
    case 'monthsDec': { const t = nf(1).format(v); return `${t} ${unitAfter(t, 'months')}`; }
    case 'passFail': return v ? 'Valid for these dates' : 'Not valid for these dates';
    case 'issuedOk': return v === null ? 'Not required' : v ? 'Yes' : 'No';
    case 'withinOver': return v ? 'Within the allowances' : 'Over an allowance';
    case 'declare': return v ? 'You must declare it' : 'No declaration needed';
    case 'isoDateOrNone': return v ? formatValue('isoDate', v) : 'Not applicable';
    case 'pct': return `${nf(2).format(v)}%`;
    // A percentage that keeps its significant digits when small (a rare probability).
    case 'pctSig': return `${sig(num(v))}%`;
    case 'int': return nf(0).format(num(v));
    case 'wh': return `${nf(1).format(v)} Wh`;
    case 'yesNo': return v ? 'Fits' : 'Too big';
    case 'whBand': return { up_to_100: 'Up to 100 Wh', '100_to_160': '100 to 160 Wh', over_160: 'Over 160 Wh' }[v] || String(v);
    case 'passVerdict': return { pass: 'The pass is cheaper', single: 'Paying per use is cheaper', equal: 'Same cost' }[v] || String(v);
    case 'clock': return v ? v.time : 'None';
    case 'isoDate': {
      const [y, mo, d] = v.split('-').map(Number);
      return `${WEEKDAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()]} ${d} ${MONTHS[mo - 1]} ${y}`;
    }
    case 'years1': { const t = nf(1).format(v); return `${t} ${unitAfter(t, 'years')}`; }
    case 'yearsInt': return plural(v, 'year', 'years');
    case 'months': return plural(v, 'month', 'months');
    case 'wall': {
      const [y, mo, d] = v.date.split('-').map(Number);
      return `${v.time} ${WEEKDAYS[v.weekday]} ${d} ${MONTHS[mo - 1]} ${y} (${v.offset})`;
    }
    default: return typeof v === 'number' ? nf(2).format(v) : String(v);
  }
}

// A headline the engine leaves empty reads as not meaningful (a P/E on a loss),
// or, when the tool names the reason in a term (`ifNull`: the path of that term),
// as that reason: savings that never run out, a bike that never pays for itself.
export function nullHeadline(h, values, fv, notMeaningful) {
  const why = h.ifNull ? pick(values, h.ifNull) : null;
  return why != null ? fv('term', why) : notMeaningful;
}

// Reads a path ('a.b' or ['a', 'b'] for a pair) from result values.
export function pick(values, path) {
  if (Array.isArray(path)) return path.map((p) => pick(values, p));
  return String(path).split('.').reduce((o, k) => (o == null ? o : o[k]), values);
}

// Plain-language messages for the engine's error and warning codes.
export const MESSAGES = {
  required: 'Fill this in.',
  not_a_number: 'Enter a number.',
  not_an_integer: 'Enter a whole number.',
  whole_coupon_periods: 'The years must cover a whole number of coupon periods, such as whole years with annual coupons or half years with semiannual ones.',
  below_min: 'This is too small.',
  above_max: 'This is too large.',
  invalid_date: 'Enter a valid date.',
  division_by_zero: 'That would divide by zero. Change one of the numbers.',
  invalid_roman: 'Enter a standard Roman numeral from I to MMMCMXCIX.',
  invalid_fraction: 'Enter a fraction like 3/4, a mixed number like 1 1/2 or a decimal.',
  invalid_number_base: 'That number has a digit the chosen base does not use.',
  after_era_end: 'That era had already ended by then. Pick the era in use that year.',
  before_meiji: 'Japanese era years are converted from Meiji 1 (1868) onwards.',
  index_year_before_start: 'The chosen index starts later than this year. Pick a later year or another index; How it works lists the first year of each.',
  index_year_not_published: 'The chosen index has no yearly average for this year yet: an office publishes it once the year is over.',
  invalid_datetime: 'Enter a valid date and time.',
  invalid_time: 'Enter a valid time.',
  invalid_zone: 'Pick a time zone from the list.',
  invalid_option: 'Pick an option from the list.',
  invalid_place: 'Pick a city or airport from the suggestions.',
  invalid_airport: 'Enter a three-letter airport code.',
  invalid_coordinate: 'That location is not valid.',
  invalid_list: 'Add at least one row.',
  too_few_items: 'Add another row.',
  too_many_items: 'Remove a row.',
  too_many_stems: 'This leaf unit gives too many stem lines (more than 100). Pick a larger leaf unit or Automatic.',
  invalid_k: 'Enter how many to show.',
  data_unavailable: 'The airport list did not load. Check your connection and try again.',
  engine_unavailable: 'The calculator did not load. Check your connection and reload the page.',
  end_before_start: 'The end is before the start.',
  nonexistent_local_time: 'This time does not exist on that date: clocks go forward then. Pick a time an hour later.',
  break_longer_than_shift: 'The break is longer than the shift.',
  reserve_above_fuel: 'The reserve is larger than the tank.',
  same_place: 'Both places are the same, or less than 1 km apart.',
  ambiguous_local_time: 'Clocks go back on this date, so this time happens twice. The first one is used; change it under More options.',
  over_budget_pace: 'At this pace you will go over budget.',
  connection_too_short: 'The layover is shorter than the minimum connection time.',
  long_layover: 'A long layover: check whether you can leave the airport and need a transit visa.',
  overnight_connection: 'The connection runs overnight; check whether the airline provides a hotel.',
  past_midnight: 'The plan runs past midnight.',
  threshold_exceeded: 'Above the limit you entered in at least one window.',
  invalid_text: 'Enter text.',
  invalid_format: 'That format is not recognised. Check how the value is written.',
  too_long: 'This is too long.',
  over_policy: 'Some categories are above your policy limits.',
  bookings_overlap: 'At least two bookings overlap.',
  extraordinary_circumstances: 'No compensation is due if the airline proves extraordinary circumstances, such as weather or air traffic control.',
  passport_not_valid_enough: 'The passport does not meet this validity rule for these dates.',
  trench_narrower_than_block: 'The base trench is narrower than the blocks are deep, so they would not sit fully on the gravel. Make the trench at least as wide as the block depth.',
  eu261_amended_2027: 'For flights from 23 October 2027, Regulation (EU) 2026/2202 applies: the tool uses its delay threshold (more than 3 hours) and its 50% reduction (only over 3,500 km and not within the EU, for a later reroute or a delay, arriving no more than 4 hours late). For a reroute leaving earlier than planned the tool shows the full amount: the reductions of 50% or 25% for one leaving more than 1 hour early, if you took it, are not modelled, and one leaving up to 1 hour early is read as falling under neither rule.',
  delay_exact_boundary_uk_3h: 'Exactly 3 hours late: the UK text (Article 6(3), in force from 14 December 2023) gives compensation for a delay of three hours or more, so it is due. The CAA\'s guidance speaks of more than three hours; delays are counted to the minute, until passengers may leave the aircraft.',
  delay_exact_boundary_eu_4h: 'Exactly 4 hours late on a flight over 3,500 km: case law (Sturgeon, paragraph 63) halves the amount only for a delay of less than four hours, so the full amount is shown. Some airlines cite the wording of Article 7(2)(c), "does not exceed four hours", written for a reroute, and may offer half. Delays are counted to the minute, until a door opens at arrival.',
  delay_exact_boundary_uk_4h: 'Exactly 4 hours late on a flight over 3,500 km: case law kept in UK law (Sturgeon, paragraph 63) halves the amount only for a delay of less than four hours, so the full amount is shown. The CAA\'s bands (three to four hours, more than four hours) are unclear at exactly four hours, and airlines may offer half. Delays are counted to the minute, until passengers may leave the aircraft.',
  compensation_halved: 'This is half the full amount: the arrival (yours, or that of the other flight offered) is within the time limit for this distance, so the airline may reduce the compensation by 50% (Article 7(2)). Arriving later gives the full amount.',
  cancellation_notice_over14: 'No compensation: you were told of the cancellation at least 2 weeks before departure (Article 5(1)(c)(i)). The airline must prove when it told you, and you can still choose a refund or another flight.',
  cancellation_notice_amended: 'No compensation: you were told of the cancellation at least 14 calendar days before the departure date on your ticket, which rules it out for EU flights from 23 October 2027 (Article 5(5), Regulation (EU) 2026/2202). The airline must prove when it told you, and you can still choose a refund or another flight.',
  cancellation_reroute_days7to14: 'No compensation: you were told at least 7 days but less than 2 weeks before departure and offered another flight leaving no more than 2 hours early and arriving less than 4 hours late (Article 5(1)(c)(ii)). The airline must prove when it told you.',
  cancellation_reroute_under7: 'No compensation: you were told less than 7 days before departure and offered another flight leaving no more than 1 hour early and arriving less than 2 hours late (Article 5(1)(c)(iii)). The airline must prove when it told you.',
  cancellation_reroute_amended: 'No compensation: you were told less than 14 days before departure and offered another flight leaving no more than 1 hour early and arriving less than 2 hours late, which rules it out for EU flights from 23 October 2027 (Article 5(5), Regulation (EU) 2026/2202). The airline must prove when it told you.',
  country_data_review: 'The plug or voltage data for this country is being checked against the national standard.',
  payment_too_low: 'The payment does not cover the interest, so the balance would never be paid off. Enter a larger payment.',
  country_no_data: 'There is no plug data for this country yet. Check the device label and the accommodation.',
  voltage_differs: 'The mains voltage differs. Most phone and laptop chargers accept 100 to 240 V; check the label before plugging in anything else.',
  over_allowance: 'You bring more than an allowance: declare the goods and expect duty.',
  polar_night: 'The sun does not rise at this place on this date.',
  midnight_sun: 'The sun does not set at this place on this date.',
  no_place_found: 'No place found. Check the spelling, or try a larger town nearby or an airport code.',
  reserve_above_tank: 'There is less fuel than the reserve set under More options, so this range uses all of it.',
  charging_taper: 'Above 80% most cars charge more slowly, so the real time is longer.',
  negative_value: 'Enter zero or more.',
  below_absolute_zero: 'That is below absolute zero (-273.15 °C), which is not possible.',
  unknown_unit: 'Pick a unit from the list.',
  unknown_element: 'That symbol is not an element. Symbols are case sensitive: Co is cobalt, CO is carbon and oxygen.',
  invalid_formula: 'Write the formula with element symbols, counts and brackets, for example Ca(OH)2 or CuSO4*5H2O.',
  invalid_color: 'Enter a colour as a hex code (#1a73e8) or as rgb(), hsl(), hsb() or cmyk().',
  invalid_ip_address: 'Enter an IPv4 address such as 192.168.1.10, optionally with /24 or a netmask.',
  invalid_ratio: 'Enter a ratio such as 16:9 or 4x3.',
  invalid_equation: 'Write the line as y = 2x + 1, 3x - 2y = 4, x = 5 or two points such as (1, 2) (3, 5).',
  invalid_expression: 'Check the expression: every bracket needs a partner and every operator two numbers, for example 2 x (3 + 4)^2.',
  matrix_shape: 'Every row needs the same number of entries, and the sizes must suit the operation (A x B needs as many columns in A as rows in B).',
  fees_above_cash_price: 'The fees are higher than the cash price, so paying with points costs you more.',
  price_not_above_variable_cost: 'The price must be higher than the variable cost per unit: at this price every sale makes nothing or loses money, so there is no break even point.',
  zip_format: 'Enter a five digit US ZIP code, such as 10024.',
  zip_unknown: 'This ZIP code is not in the Census Bureau list of ZIP code areas. Check the five digits, or try the ZIP code of a street address: PO box and single address ZIP codes have no area.',
  zip_far: 'No NOAA station with complete freeze data lies within 100 km (62 miles) of this ZIP code. Hawaii, Puerto Rico and the island areas have none.',
  station_far: 'The nearest station is more than 50 km (31 miles) away: frost dates can differ over that distance, most of all at another elevation or near the coast.',
  vignette_first_day_too_early: 'The prices here apply from 1 January 2027: pick a first day on or after that date.',
  vignette_period_dec_jan: 'An annual vignette is valid from 1 December of the year before its year to 31 January of the year after. If the trip starts on 30 November, one vignette covers only 63 days, so a trip of 64 days or more may need two. Enter the first day under More options to count with the real dates.',
  vignette_period_jan_jan: 'An annual vignette is valid from 1 January of its year, or from the day you buy it, to 31 January of the next year. If the trip starts on 31 December, one vignette covers only 32 days, so a trip of 33 days or more may need two. Enter the first day under More options to count with the real dates.',
};
