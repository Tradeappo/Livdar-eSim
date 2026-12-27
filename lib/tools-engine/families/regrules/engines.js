// Family regrules: engine functions (owned by its builder).
//
// Regulated rules of the UK, Germany and Spain, each read on an official page
// on 19 December 2026 (sources in tools.js): UK Capital Gains Tax, UK Vehicle
// Excise Duty, UK maternity leave dates and Statutory Maternity Pay, the UK
// statutory minimum notice (Employment Rights Act 1996 s.86), UK Statutory Sick
// Pay, the UK Electronic Travel Authorisation, German statutory shares of a
// surviving spouse (BGB §§ 1931, 1371), the German company bicycle and the
// Spanish plusvalía municipal (TRLRHL arts. 107 and 108). A value the official
// page did not confirm on that date is the reader's input, never a constant
// here. The bicycle's 0.25% base and the 2027 contribution rates and ceilings
// of its net effect were read on 27 December 2026. Pure functions; every input
// is checked here.

import { EngineInputError, round } from '../../core.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pick = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const m2 = (x) => round(x, 2);

export const RU_MONEY_MAX = 1e9;

// ---- Dates (UTC day numbers) ----------------------------------------------------------

const DAY = 86400000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isoDate = (v, field) => {
  if (typeof v !== 'string' || !DATE_RE.test(v) || Number.isNaN(Date.parse(`${v}T00:00:00Z`))) throw err('invalid_date', field);
  return v;
};
const dayOf = (iso) => Date.parse(`${iso}T00:00:00Z`) / DAY;
const isoOf = (d) => new Date(d * DAY).toISOString().slice(0, 10);
export const ruAddDays = (iso, n) => isoOf(dayOf(iso) + n);
// Calendar months, day for day; a day the target month lacks becomes its last day.
export function ruAddMonths(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = (m - 1) + n;
  const ty = y + Math.floor(t / 12);
  const tm = ((t % 12) + 12) % 12;
  const last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
  return new Date(Date.UTC(ty, tm, Math.min(d, last))).toISOString().slice(0, 10);
}
// Complete calendar months from a to b (b on or after a).
export function ruFullMonths(a, b) {
  let lo = 0, hi = 12 * 300;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ruAddMonths(a, mid) <= b) lo = mid; else hi = mid - 1;
  }
  return lo;
}
// Years, months and days from a to b.
export function ruYmd(a, b) {
  const months = ruFullMonths(a, b);
  const days = dayOf(b) - dayOf(ruAddMonths(a, months));
  return [Math.floor(months / 12), months % 12, days];
}
// Continuous employment (ERA 1996 s.211(1)): the period "begins with the day on which the employee
// starts work" and ends with the day it is measured on, so both days count; a month of it is a
// calendar month and a year twelve calendar months (s.210(2)). A month of a period that
// begins with a day ends the day before the same date in the following month, or on the last day of
// that month when it has no such date: beginning with 11 January, one month ends on 10 February;
// beginning with 31 January, on 28 or 29 February (the corresponding date rule, Dodds v Walker [1981]
// and Pruden v Cunard Ellerman [1993]).
function ruServiceMonthEnd(start, n) {
  const t = ruAddMonths(start, n);
  return t.slice(8) === start.slice(8) ? ruAddDays(t, -1) : t;
}
// Complete months of continuous employment from start to through, both days included.
export function ruServiceMonths(start, through) {
  let lo = 0, hi = 12 * 300;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ruServiceMonthEnd(start, mid) <= through) lo = mid; else hi = mid - 1;
  }
  return lo;
}
// The same period in years, months and days (the days after the last complete month).
export function ruServiceYmd(start, through) {
  const months = ruServiceMonths(start, through);
  const last = months ? ruServiceMonthEnd(start, months) : ruAddDays(start, -1);
  return [Math.floor(months / 12), months % 12, dayOf(through) - dayOf(last)];
}

// ---- 1. UK Capital Gains Tax, 2026/27 (GOV.UK, read 2026-12-19) ------------------------

export const CGT_ALLOWANCE = 3000; // annual exempt amount, 2026/27
export const CGT_BASIC_BAND = 37700; // basic rate band, 2026/27
export const CGT_LOWER = 0.18; // within the unused basic rate band; also Business Asset Disposal Relief from 6 April 2026
export const CGT_HIGHER = 0.24;

export function ruCapitalGains(input) {
  const income = need(input.taxableIncome, 'taxableIncome', { min: 0, max: RU_MONEY_MAX });
  const gains = need(input.gains, 'gains', { min: 0, max: RU_MONEY_MAX });
  const lossesYear = need(input.lossesYear ?? 0, 'lossesYear', { min: 0, max: RU_MONEY_MAX });
  const lossesBf = need(input.lossesBf ?? 0, 'lossesBf', { min: 0, max: RU_MONEY_MAX });
  const kind = pick(input.kind, ['standard', 'property', 'badr'], 'kind');
  // Losses of the same year first; losses brought forward only down to the allowance.
  const net = Math.max(0, gains - lossesYear);
  const bfUsed = Math.min(lossesBf, Math.max(0, net - CGT_ALLOWANCE));
  const allowanceUsed = Math.min(CGT_ALLOWANCE, net - bfUsed);
  const taxable = Math.max(0, net - bfUsed - CGT_ALLOWANCE);
  const bandLeft = Math.max(0, CGT_BASIC_BAND - income);
  let atLower, atHigher;
  if (kind === 'badr') { atLower = taxable; atHigher = 0; }
  else { atLower = Math.min(taxable, bandLeft); atHigher = taxable - atLower; }
  const tax = m2(atLower * CGT_LOWER + atHigher * CGT_HIGHER);
  return {
    values: {
      tax, taxable: m2(taxable), atLower: m2(atLower), atHigher: m2(atHigher),
      taxLower: m2(atLower * CGT_LOWER), taxHigher: m2(atHigher * CGT_HIGHER),
      bandLeft: m2(bandLeft), allowanceUsed: m2(allowanceUsed), lossesYearUsed: m2(Math.min(lossesYear, gains)),
      bfUsed: m2(bfUsed), bfLeft: m2(lossesBf - bfUsed),
      effectivePct: gains > 0 ? round((tax / gains) * 100, 2) : 0,
      kind, year: 'y2627',
    },
  };
}

// ---- 2. UK Vehicle Excise Duty, cars first registered from 1 April 2017 ----------------

// First year rates by CO2 band [upper g/km, lower column, higher column]. Lower
// column: petrol, RDE2 diesel, alternative fuel and zero emission; higher
// column: every other diesel. Rates from 1 April 2026: GOV.UK rate tables and
// the V149 leaflet, read on 19 and 27 December 2026.
export const VED_FIRST_YEAR = [
  [0, 10, 10], [50, 115, 135], [75, 135, 280], [90, 280, 365], [100, 365, 405], [110, 405, 455],
  [130, 455, 560], [150, 560, 1410], [170, 1410, 2270], [190, 2270, 3420], [225, 3420, 4850],
  [255, 4850, 5690], [Infinity, 5690, 5690],
];
export const VED_STANDARD = { year12: 200, dd12: 210, six: 110, dd6: 105 };
export const VED_SUPPLEMENT = 440; // extra a year, 12 months: 640 in all
// Totals with the supplement by way of paying, from 1 April 2026 (V149 and the GOV.UK rate tables).
export const VED_WITH_SUPPLEMENT = { year12: 640, dd12: 672, six: 352, dd6: 336 };
export const VED_SUPP_ICE = 40000; // list price above which petrol, diesel and alternative fuel cars pay it (V149)
export const VED_SUPP_EV = 50000; // list price above which electric cars pay it
export const VED_SCOPE_FROM = '2017-04-01';
export const VED_EV_SUPP_FROM = '2025-04-01'; // zero emission cars registered earlier are exempt

// Rates announced for 1 April 2027 (Budget 2026, overview of tax legislation and
// rates, Annex A, read on 27 December 2026; to be legislated in Finance Bill
// 2026-27). Annex A lists the first year rates of the lower column, the 12 month
// standard rate and the supplement; the higher diesel column follows the rule it
// restates (a diesel car that does not meet RDE2 moves up one band), the rule
// that also gives the 2026 to 2027 diesel column above.
export const VED_2728_FROM = '2027-04-01';
export const VED_NOT_ANNOUNCED_FROM = '2028-04-01';
const VED_LOWER_2728 = [10, 120, 140, 295, 380, 425, 475, 585, 1475, 2375, 3575, 5070, 5950];
export const vedDieselOneBandUp = (lower) => lower.map((rate, i) => (i === 0 ? rate : lower[Math.min(i + 1, lower.length - 1)]));
const DIESEL_2728 = vedDieselOneBandUp(VED_LOWER_2728);
export const VED_FIRST_YEAR_2728 = VED_FIRST_YEAR.map((r, i) => [r[0], VED_LOWER_2728[i], DIESEL_2728[i]]);
export const VED_STANDARD_2728 = 210; // 12 months; no other way of paying was announced
export const VED_SUPPLEMENT_2728 = 460;

export function ruVedFirstYear(co2, diesel, table = VED_FIRST_YEAR) {
  const row = table.find((r) => co2 <= r[0]);
  return { rate: diesel ? row[2] : row[1], band: row[0] === Infinity ? 'over255' : `upTo${row[0]}` };
}

export function ruCarTax(input) {
  const fuel = pick(input.fuel, ['petrol', 'rde2', 'alternative', 'electric', 'diesel'], 'fuel');
  const payment = pick(input.payment, ['first', 'supplement', 'later'], 'payment');
  const method = pick(input.method ?? 'year12', ['year12', 'dd12', 'six', 'dd6'], 'method');
  const rateYear = pick(input.rateYear ?? 'y2627', ['y2627', 'y2728'], 'rateYear');
  const co2 = fuel === 'electric' ? 0 : need(input.co2, 'co2', { min: 0, max: 1000, int: true });
  const listPrice = need(input.listPrice, 'listPrice', { min: 0, max: 10000000 });
  const altThreshold = need(input.altThreshold ?? VED_SUPP_ICE, 'altThreshold', { min: 0, max: 10000000 });
  const registered = isoDate(input.registered, 'registered');
  const v = { amount: null, firstYear: null, standard: null, supplement: null, threshold: null, status: 'ok', band: 'none', rule: 'none', rates: 'none' };
  if (registered < VED_SCOPE_FROM) { v.status = 'before2017'; return { values: v }; }
  // The first payment is made when the car is registered: its date picks the rates.
  if (payment === 'first' && registered >= VED_NOT_ANNOUNCED_FROM) { v.status = 'notAnnounced'; return { values: v }; }
  const year = payment === 'first' ? (registered >= VED_2728_FROM ? 'y2728' : 'y2627') : rateYear;
  v.rates = year;
  const first = ruVedFirstYear(co2, fuel === 'diesel', year === 'y2728' ? VED_FIRST_YEAR_2728 : VED_FIRST_YEAR);
  v.firstYear = first.rate;
  v.band = fuel === 'electric' ? 'zero' : first.band;
  if (payment === 'first') {
    v.amount = first.rate;
    v.rule = fuel === 'diesel' ? 'firstDiesel' : 'firstLower';
    return { values: v };
  }
  const threshold = fuel === 'electric' ? VED_SUPP_EV : fuel === 'alternative' ? altThreshold : VED_SUPP_ICE;
  let supp = payment === 'supplement' && listPrice > threshold;
  if (supp && fuel === 'electric' && registered < VED_EV_SUPP_FROM) { supp = false; v.rule = 'evExempt'; }
  else v.rule = payment === 'later' ? 'afterWindow' : supp ? 'supplement' : 'belowThreshold';
  v.threshold = threshold;
  if (year === 'y2728') {
    v.supplement = supp ? VED_SUPPLEMENT_2728 : 0;
    if (method !== 'year12') { v.status = 'yearOnly2728'; return { values: v }; }
    v.standard = VED_STANDARD_2728;
    v.amount = VED_STANDARD_2728 + v.supplement;
    return { values: v };
  }
  v.standard = VED_STANDARD[method];
  if (!supp) { v.supplement = 0; v.amount = v.standard; return { values: v }; }
  v.supplement = VED_SUPPLEMENT;
  v.amount = VED_WITH_SUPPLEMENT[method];
  return { values: v };
}

// ---- 3. UK maternity leave and Statutory Maternity Pay ---------------------------------

export const MAT_EARLIEST_WEEKS = 11; // leave usually starts at the earliest 11 weeks before the EWC
export const MAT_QW_WEEKS = 15; // the qualifying week is the 15th week before the EWC
export const MAT_AUTO_WEEKS = 4; // pregnancy related absence in the 4 weeks before the EWC starts leave
export const MAT_LEAVE_WEEKS = 52;
export const MAT_ORDINARY_WEEKS = 26;
export const SMP_HIGH_WEEKS = 6; // 90% of average weekly earnings, no cap
export const SMP_LOW_WEEKS = 33; // the standard rate or 90%, whichever is lower

// The expected week of childbirth starts on the Sunday on or before the due date.
export const ruEwcStart = (due) => ruAddDays(due, -new Date(`${due}T00:00:00Z`).getUTCDay());

export function ruMaternity(input) {
  const due = isoDate(input.due, 'due');
  const start = isoDate(input.start, 'start');
  const awe = need(input.awe, 'awe', { min: 0, max: 1000000 });
  const rate = need(input.smpRate, 'smpRate', { min: 0, max: 10000 });
  const lel = need(input.lel, 'lel', { min: 0, max: 10000 });
  const ewc = ruEwcStart(due);
  const earliest = ruAddDays(ewc, -7 * MAT_EARLIEST_WEEKS);
  const v = {
    ewc, earliest, qualifying: ruAddDays(ewc, -7 * MAT_QW_WEEKS), auto: ruAddDays(ewc, -7 * MAT_AUTO_WEEKS),
    ordinaryEnd: ruAddDays(start, 7 * MAT_ORDINARY_WEEKS - 1), leaveEnd: ruAddDays(start, 7 * MAT_LEAVE_WEEKS - 1),
    start: start < earliest ? 'tooEarly' : 'startOk',
    smp: 0, high: 0, low: 0, eligible: 'eligible',
  };
  if (!input.service) v.eligible = 'service';
  else if (awe < lel) v.eligible = 'earnings';
  if (v.eligible === 'eligible') {
    v.high = m2(awe * 0.9);
    v.low = m2(Math.min(rate, awe * 0.9));
    v.smp = m2(SMP_HIGH_WEEKS * v.high + SMP_LOW_WEEKS * v.low);
  }
  v.timeline = ruMaternityTimeline(v, start);
  return { values: v };
}

// The dates above in order, the first day of leave followed by the two SMP
// rates (their weeks, not dates: the date SMP stops is not worked out).
function ruMaternityTimeline(v, start) {
  const dated = [['tlQualifying', v.qualifying], ['tlEarliest', v.earliest], ['tlAuto', v.auto], ['tlEwc', v.ewc], ['tlStart', start], ['tlOrdinaryEnd', v.ordinaryEnd], ['tlLeaveEnd', v.leaveEnd]]
    .map(([what, date], i) => ({ i, what, date }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.i - b.i));
  const smp = v.eligible === 'eligible' ? [{ what: 'tlSmpHigh', date: null, perWeek: v.high }, { what: 'tlSmpLow', date: null, perWeek: v.low }] : [];
  return dated.flatMap(({ what, date }) => [{ what, date, perWeek: null }, ...(what === 'tlStart' ? smp : [])]);
}

// ---- 4. UK statutory minimum notice (ERA 1996 s.86) ------------------------------------

export function ruNoticeWeeks(months, by) {
  if (months < 1) return { weeks: 0, rule: 'underMonth' };
  if (by === 'employee') return { weeks: 1, rule: 'employee' };
  const years = Math.floor(months / 12);
  if (years < 2) return { weeks: 1, rule: 'underTwo' };
  if (years < 12) return { weeks: years, rule: 'perYear' };
  return { weeks: 12, rule: 'twelve' };
}

// GOV.UK (read 2026-12-27): the notice period usually runs from the start of the day after the
// notice is given, and the employment ends when it expires: 1 week given on 21 September 2026 ends
// on 28 September 2026. So the last day is the day notice is given plus 7 days per week of notice.
export const ruNoticeEnd = (given, weeks) => (weeks > 0 ? ruAddDays(given, weeks * 7) : null);

export function ruNotice(input) {
  const start = isoDate(input.start, 'start');
  const given = isoDate(input.given, 'given');
  const by = pick(input.by, ['employer', 'employee'], 'by');
  if (given < start) throw err('end_before_start', 'given');
  const months = ruServiceMonths(start, given);
  const { weeks, rule } = ruNoticeWeeks(months, by);
  return { values: { weeks, days: weeks * 7, years: Math.floor(months / 12), service: ruServiceYmd(start, given), rule, end: ruNoticeEnd(given, weeks) } };
}

// ---- 5. UK Statutory Sick Pay ---------------------------------------------------------

export const SSP_WEEKLY = 123.25; // shown on GOV.UK on 19 December 2026
export const SSP_PCT = 0.8; // or 80% of average weekly earnings, whichever is lower
export const SSP_MAX_WEEKS = 28;
export const SSP_LINK_DAYS = 56; // periods 8 weeks or less apart are linked

// Days strictly between the end of an earlier period and the start of a new one.
export const ruSspGap = (earlierEnd, start) => dayOf(start) - dayOf(earlierEnd) - 1;

export function ruSickPay(input) {
  const awe = need(input.awe, 'awe', { min: 0, max: 1000000 });
  const qd = need(input.qd, 'qd', { min: 1, max: 7, int: true });
  const daysOff = need(input.daysOff, 'daysOff', { min: 0, max: 1000, int: true });
  const paidWeeks = need(input.paidWeeks ?? 0, 'paidWeeks', { min: 0, max: SSP_MAX_WEEKS });
  const part = pick(input.part ?? 'prorata', ['prorata', 'weeks'], 'part');
  const weekly = m2(Math.min(SSP_WEEKLY, awe * SSP_PCT));
  const daily = m2(weekly / qd);
  const leftDays = Math.max(0, Math.floor((SSP_MAX_WEEKS - paidWeeks) * qd + 1e-9));
  const payable = Math.min(daysOff, leftDays);
  const fullWeeks = Math.floor(payable / qd);
  const extraDays = payable - fullWeeks * qd;
  const total = m2(fullWeeks * weekly + (part === 'prorata' ? extraDays * daily : 0));
  let linked = 'noEarlier';
  let gap = null;
  if (input.earlierEnd) {
    const start = isoDate(input.start, 'start');
    const earlierEnd = isoDate(input.earlierEnd, 'earlierEnd');
    if (earlierEnd >= start) throw err('end_before_start', 'earlierEnd');
    gap = ruSspGap(earlierEnd, start);
    linked = gap <= SSP_LINK_DAYS ? 'linked' : 'notLinked';
  }
  return {
    values: {
      total, weekly, daily: part === 'prorata' ? daily : null, basis: awe * SSP_PCT < SSP_WEEKLY ? 'pct80' : 'flat',
      payable, fullWeeks, extraDays, unpaid: daysOff - payable, weeksLeft: round(Math.max(0, SSP_MAX_WEEKS - paidWeeks - payable / qd), 2),
      linked, gap, part,
    },
  };
}

// ---- 6. UK Electronic Travel Authorisation -----------------------------------------------

export const ETA_FEE = 20; // GBP per traveller, no refund
export const ETA_MAX_MONTHS = 6;
export const ETA_CREATIVE_MONTHS = 3;
export const ETA_VALID_YEARS = 2;

export function ruEta(input) {
  const passport = pick(input.passport, ['britishIrish', 'dual', 'botc', 'other'], 'passport');
  const nationality = pick(input.nationality, ['usa', 'canada', 'australia', 'europe', 'visa', 'unsure'], 'nationality');
  const purpose = pick(input.purpose, ['visit', 'creative', 'ppe', 'other'], 'purpose');
  const route = pick(input.route, ['stay', 'airside', 'landside'], 'route');
  const months = need(input.months, 'months', { min: 0, max: 120 });
  const travellers = need(input.travellers, 'travellers', { min: 1, max: 50, int: true });
  const apply = isoDate(input.apply, 'apply');
  const expiry = isoDate(input.expiry, 'expiry');
  // Fee, validity and decision time are shown only when an ETA is needed; every other verdict leaves them empty.
  const v = { verdict: 'eta', cost: null, validUntil: null, validRule: null, decision: null };
  const set = (verdict) => { v.verdict = verdict; return { values: v }; };
  if (passport === 'britishIrish') return set('britishIrish');
  if (passport === 'dual') return set('dual');
  if (passport === 'botc') return set('botc');
  if (input.permission) return set('permission');
  // Airside transit needs no ETA (GOV.UK ETA page), but depending on the nationality a Direct Airside Transit visa
  // may be needed (GOV.UK transit visa page): a visa national, or someone unsure of their group, is told to check.
  if (route === 'airside') return set(nationality === 'visa' || nationality === 'unsure' ? 'airsideCheck' : 'airside');
  if (nationality === 'visa') return set('visa');
  if (purpose === 'other') return set('otherPurpose');
  if (months > ETA_MAX_MONTHS) return set('tooLong');
  if (purpose === 'creative' && months > ETA_CREATIVE_MONTHS) return set('creativeTooLong');
  if (expiry <= apply) return set('passportExpired');
  // A resident of Ireland may not need one (entering from Ireland, Guernsey, Jersey or the Isle of Man): the verdict says so
  // and gives the fee and validity in words for the other route, without showing them as if they applied.
  if (input.irish) return set('irishCheck');
  if (nationality === 'unsure') v.verdict = 'confirm';
  else v.verdict = route === 'landside' ? 'etaTransit' : 'eta';
  const twoYears = ruAddMonths(apply, 12 * ETA_VALID_YEARS);
  v.validUntil = expiry < twoYears ? expiry : twoYears;
  v.validRule = expiry < twoYears ? 'passport' : 'twoYears';
  v.cost = m2(ETA_FEE * travellers);
  v.decision = 'decision';
  return { values: v };
}

// ---- 7. Germany: statutory shares of a surviving spouse and the relatives (BGB §§ 1924, 1925, 1931, 1371)

// §§ 1924 and 1925 BGB (read 2026-12-27): the relatives' part is shared per person. Children in equal
// parts, the descendants of a child who died taking that child's part (§ 1924 (3) and (4)); both parents
// in equal parts (§ 1925 (2)); the part of a parent who died goes to that parent's descendants, or, if
// there are none, to the surviving parent alone (§ 1925 (3)). With neither parent alive it is not split.
export const INH_PARENTS = ['both', 'one', 'oneDesc', 'none'];

export function ruInheritance(input) {
  const law = pick(input.law, ['de', 'other', 'unsure'], 'law');
  const regime = pick(input.regime, ['zugewinn', 'trennung', 'gemeinschaft', 'none'], 'regime');
  const relatives = pick(input.relatives, ['children', 'parents', 'none'], 'relatives');
  const children = need(input.children ?? 1, 'children', { min: 1, max: 30, int: true });
  const parents = pick(input.parentsAlive ?? 'both', INH_PARENTS, 'parentsAlive');
  const v = {
    spousePct: null, basePct: null, zugewinnPct: null, groupPct: null, childPct: null, eachChildPct: null, parentPct: null, parentDescPct: null,
    spouse: 'none', group: 'none', rule: 'none', split: null, verdict: 'ok',
  };
  const stop = (verdict) => { v.verdict = verdict; return { values: v }; };
  const pct = (x) => round(x * 100, 4);
  // The relatives' part (the whole estate without a spouse), per person.
  const share = (rest) => {
    if (relatives === 'children') {
      v.split = 'c1924';
      // In the § 1931 (4) case childPct already gives each child's part.
      if (v.childPct === null) v.eachChildPct = pct(rest / children);
    } else if (parents === 'none') v.split = 'notSplit';
    else if (parents === 'one') { v.split = 'p1925_3alone'; v.parentPct = pct(rest); }
    else {
      v.split = parents === 'both' ? 'p1925_2' : 'p1925_3desc';
      v.parentPct = pct(rest / 2);
      if (parents === 'oneDesc') v.parentDescPct = pct(rest / 2);
    }
    return { values: v };
  };
  if (law !== 'de') return stop(law === 'other' ? 'otherLaw' : 'unsureLaw');
  if (input.will) return stop('will');
  if (regime === 'gemeinschaft') return stop('gemeinschaft');
  if (regime === 'none') {
    if (relatives === 'none') return stop('noRelatives');
    v.verdict = 'noSpouse';
    return share(1);
  }
  if (relatives === 'none') {
    // § 1931 (2) (read 2026-12-27): no relatives of the first or second order and no grandparents: the
    // whole estate. The Zugewinn quarter of § 1371 (1) has nothing left to add.
    v.basePct = 100; v.zugewinnPct = 0; v.spousePct = 100; v.groupPct = 0;
    v.spouse = 'whole'; v.rule = 'whole1931_2';
    return { values: v };
  }
  // § 1931 (1): one quarter next to descendants, one half next to the second order or grandparents.
  let base = relatives === 'children' ? 1 / 4 : 1 / 2;
  let zug = 0;
  let child = null;
  v.rule = relatives === 'children' ? 'q1931Children' : 'h1931Parents';
  if (regime === 'zugewinn') { zug = 1 / 4; v.rule += 'Zugewinn'; }
  else if (relatives === 'children' && children <= 2) {
    // § 1931 (4): Gütertrennung with one or two children: spouse and each child in equal shares.
    base = 1 / (children + 1);
    child = 1 / (children + 1);
    v.rule = 'equal1931_4';
  }
  const spouse = base + zug;
  v.basePct = pct(base); v.zugewinnPct = pct(zug); v.spousePct = pct(spouse); v.groupPct = pct(1 - spouse);
  v.childPct = child === null ? null : pct(child);
  v.spouse = fractionKey(spouse); v.group = fractionKey(1 - spouse);
  return share(1 - spouse);
}

const FRACTIONS = [[1 / 4, 'f1_4'], [1 / 3, 'f1_3'], [1 / 2, 'f1_2'], [2 / 3, 'f2_3'], [3 / 4, 'f3_4'], [1, 'whole']];
const fractionKey = (x) => (FRACTIONS.find(([f]) => Math.abs(f - x) < 1e-9) || [0, 'other'])[1];

// ---- 8. Germany: company bicycle under salary conversion --------------------------------

// The net effect of a salary conversion on the employee's pay, with the values
// in force from 1 January 2027 as read on 27 December 2026: employee shares of
// the pension insurance (half of 18.6%, BGBl. 2026 I Nr. 375), the
// unemployment insurance (half of 2.6%, Federal Employment Agency) and the
// health insurance (half of 14.6%, plus half of the insurer's additional
// contribution, BMG), up to the ceilings of 8,850 and 6,375 EUR a month
// (BGBl. 2026 I Nr. 387; the care insurance has the health ceiling, BMG).
// The care share is the reader's input. Pay of 2,000 EUR or less falls in the
// transition range (§ 20 (2) SGB IV, BMAS), which is not modelled.
export const BIKE_SV_2027 = { pension: 9.3, work: 1.3, health: 7.3, ceilingPension: 8850, ceilingHealth: 6375, transitionTo: 2000 };

// Social contributions the employee saves when the contributory pay falls
// from `before` to `after` (both in EUR a month).
export function ruBikeSocialSaved(before, after, { insured = 'statutory', kvz = 2.9, careShare = 1.8 } = {}) {
  if (insured === 'none') return 0;
  const S = BIKE_SV_2027;
  const capP = (x) => Math.min(Math.max(x, 0), S.ceilingPension);
  const capH = (x) => Math.min(Math.max(x, 0), S.ceilingHealth);
  const pensionWork = (capP(before) - capP(after)) * (S.pension + S.work);
  const healthCare = insured === 'statutory' ? (capH(before) - capH(after)) * (S.health + kvz / 2 + careShare) : 0;
  return m2((pensionWork + healthCare) / 100);
}

export function ruBikeLeasing(input) {
  const listPrice = need(input.listPrice, 'listPrice', { min: 0, max: 100000 });
  const rate = need(input.rate, 'rate', { min: 0, max: 10000 });
  const insurance = need(input.insurance ?? 0, 'insurance', { min: 0, max: 10000 });
  const subsidy = need(input.subsidy ?? 0, 'subsidy', { min: 0, max: 10000 });
  const months = need(input.months, 'months', { min: 1, max: 120, int: true });
  const benefitPct = need(input.benefitPct, 'benefitPct', { min: 0, max: 10 });
  const buyout = need(input.buyout ?? 0, 'buyout', { min: 0, max: 100000 });
  const setup = pick(input.setup, ['conversion', 'additional', 'selfEmployed', 'spedelec'], 'setup');
  const conversion = m2(Math.max(0, rate + insurance - subsidy));
  let benefit = null;
  let rule = setup;
  // 1% of a quarter of the list price rounded down to full 100 EUR (decrees of
  // the Länder of 9 January 2020, Rdnr. 2): the list price x 0.25% rounded
  // down to whole euros; 0.5% and 1% (Rdnr. 1) round the same way.
  if (setup === 'conversion') benefit = Math.floor(listPrice * benefitPct / 100 + 1e-9);
  else if (setup === 'selfEmployed') benefit = 0;
  const leaseTotal = m2((rate + insurance) * months);
  const employeeTotal = m2(conversion * months);
  const withBuyout = m2(employeeTotal + buyout);
  const net = { svPay: null, taxSaved: null, socialSaved: null, netCost: null, netTotal: null, netWithBuyout: null, buySaving: null, netState: null };
  if (setup === 'conversion' && input.grossPay !== undefined && input.taxRate !== undefined) {
    const grossPay = need(input.grossPay, 'grossPay', { min: 0, max: RU_MONEY_MAX });
    const taxRate = need(input.taxRate, 'taxRate', { min: 0, max: 60 });
    const insured = pick(input.insured || 'statutory', ['statutory', 'private', 'none'], 'insured');
    const kvz = need(input.kvz ?? 2.9, 'kvz', { min: 0, max: 10 });
    const careShare = need(input.careShare ?? 1.8, 'careShare', { min: 0, max: 5 });
    // Taxable and contributory pay: the pay given up comes off, the benefit is
    // added (it counts for social insurance at the tax value, § 3 (1) SvEV).
    net.svPay = m2(grossPay - conversion + benefit);
    net.taxSaved = m2((conversion - benefit) * taxRate / 100);
    if (insured !== 'none' && Math.min(grossPay, net.svPay) <= BIKE_SV_2027.transitionTo) net.netState = 'transition';
    else if (net.svPay < 0) net.netState = 'payTooLow';
    else {
      net.socialSaved = ruBikeSocialSaved(grossPay, net.svPay, { insured, kvz, careShare });
      net.netCost = m2(conversion - net.taxSaved - net.socialSaved);
      net.netTotal = m2(net.netCost * months);
      net.netWithBuyout = m2(net.netTotal + buyout);
      net.buySaving = m2(listPrice - net.netWithBuyout);
    }
  }
  return {
    values: {
      benefit, yearly: benefit === null ? null : m2(benefit * 12), termBenefit: benefit === null ? null : m2(benefit * months),
      conversion, leaseTotal, employeeTotal, withBuyout, employerTotal: m2(Math.min(subsidy, rate + insurance) * months),
      rule, ...net,
    },
  };
}

// ---- 9. Spain: plusvalía municipal (IIVTNU, TRLRHL arts. 107 and 108) ---------------------

// Maximum coefficients by full years held (art. 107.4), as displayed in BOE on
// 19 December 2026 for transfers from 1 December 2026 (status to confirm).
// Index 0 is "less than one year"; index 20 is "20 years or more".
export const PLUSVALIA_MAX_COEF = [0.17, 0.16, 0.16, 0.17, 0.17, 0.19, 0.21, 0.23, 0.24, 0.25, 0.22, 0.18, 0.14, 0.12, 0.11, 0.11, 0.11, 0.11, 0.13, 0.20, 0.30];
export const PLUSVALIA_TABLE_FROM = '2026-12-01';
export const PLUSVALIA_MAX_RATE = 30; // %, art. 108
export const PLUSVALIA_MAX_REDUCTION = 15; // %, art. 107.2
export const PLUSVALIA_MAX_BONUS = 95; // %, art. 108.4

export function ruPlusvaliaCoef(years, months) {
  if (years >= 1) return PLUSVALIA_MAX_COEF[Math.min(years, 20)];
  return round(PLUSVALIA_MAX_COEF[0] * months / 12, 6);
}

export function ruPlusvalia(input) {
  const acquired = isoDate(input.acquired, 'acquired');
  const transfer = isoDate(input.transfer, 'transfer');
  if (transfer < acquired) throw err('end_before_start', 'transfer');
  const land = need(input.land, 'land', { min: 0, max: RU_MONEY_MAX });
  const reduction = need(input.reduction ?? 0, 'reduction', { min: 0, max: PLUSVALIA_MAX_REDUCTION });
  const source = pick(input.coefSource, ['max', 'own'], 'coefSource');
  const own = need(input.coefficient ?? 0, 'coefficient', { min: 0, max: 1 });
  const rate = need(input.rate, 'rate', { min: 0, max: PLUSVALIA_MAX_RATE });
  const bonus = need(input.bonus ?? 0, 'bonus', { min: 0, max: PLUSVALIA_MAX_BONUS });
  const months = ruFullMonths(acquired, transfer);
  const years = Math.floor(months / 12);
  const v = {
    tax: null, years, months: months % 12, coefficient: null, objective: null, real: null, base: null, gross: null, bonusAmount: null,
    method: 'objective', status: 'ok', source,
  };
  if (source === 'max' && transfer < PLUSVALIA_TABLE_FROM) { v.status = 'beforeTable'; return { values: v }; }
  const coef = source === 'max' ? ruPlusvaliaCoef(years, months) : own;
  const landBase = land * (1 - reduction / 100);
  v.coefficient = coef;
  v.objective = m2(landBase * coef);
  let base = v.objective;
  if (input.useReal) {
    const buy = need(input.purchase, 'purchase', { min: 0, max: RU_MONEY_MAX });
    const sell = need(input.sale, 'sale', { min: 0, max: RU_MONEY_MAX });
    const share = need(input.landShare, 'landShare', { min: 0, max: 100 });
    v.real = m2((sell - buy) * share / 100);
    if (v.real < base) { base = Math.max(0, v.real); v.method = v.real <= 0 ? 'noGain' : 'real'; }
  }
  v.base = m2(base);
  v.gross = m2(base * rate / 100);
  v.bonusAmount = m2(v.gross * bonus / 100);
  v.tax = m2(v.gross - v.bonusAmount);
  return { values: v };
}

export const ENGINES = {
  EVERYDAY: {
    ruCapitalGains, ruCarTax, ruMaternity, ruNotice, ruSickPay, ruEta, ruInheritance, ruBikeLeasing, ruPlusvalia,
  },
};
