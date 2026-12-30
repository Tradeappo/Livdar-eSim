// Batch 18 engines: statutory late payment interest (EU Directive 2011/7/EU,
// Germany § 288 BGB, UK Late Payment of Commercial Debts (Interest) Act
// 1998), Stamp Duty Land Tax on residential property in England and
// Northern Ireland, and take-home pay (UK module: England, Wales and
// Northern Ireland, tax year 2026 to 2027).
//
// Pure functions: the same input always gives the same output. Each returns
// { values, assumptions } and throws EngineInputError(code, field) on input
// the formula cannot take. No network call: every rate, band and threshold
// is a dated constant below, read on the official page named next to it.

import { EngineInputError, round } from '../core.js';
import { convert, FX } from '../currencies.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};

// ---- Statutory late payment interest ----------------------------------------------

// Reference rates for the first half of 2027, a dated snapshot read on 21
// December 2026 (switched from the second half 2026 values on 1 January 2027). The reader can
// enter another rate (a later half year, or the rate of an earlier one).
//
// EU: Directive 2011/7/EU art. 2 (6) and (7): simple interest at the
// reference rate plus at least 8 percentage points; for a euro Member State
// the reference rate is the rate the ECB applies to its most recent main
// refinancing operations, and art. 3 (2) / 4 (2): for the second half of a
// year the rate in force on 1 July, for the first half the rate in force on
// 1 January. ECB key interest rates page (read 21 December 2026): main
// refinancing operations 2.90% with effect from 23 December 2026, so 2.90% in
// force on 1 January 2027 (2.40% from 17 June 2026 applied to the second half
// of 2026).
// Compensation for recovery costs: at least EUR 40 (art. 6 (1)).
//
// Germany: § 288 BGB (1) five percentage points over the base rate, (2) nine
// points for payment claims where no consumer is party to the contract, (5)
// a lump sum of EUR 40 when the debtor is not a consumer. Base rate (§ 247
// BGB) published by the Deutsche Bundesbank: 1.52% from 1 July 2026. § 247 (1)
// BGB moves it on 1 January by the change of the reference rate (the ECB main
// refinancing rate of the most recent operation before that day) since the last
// change: 2.40% to 2.90%, plus 0.50 points, so 2.02% from 1 January 2027,
// as published by the Bundesbank on 22 December 2026.
//
// United Kingdom: Late Payment of Commercial Debts (Rate of Interest) (No. 3)
// Order 2002 art. 4: 8% a year over the official dealing rate (Bank Rate) in
// force on 30 June (interest that starts to run 1 July to 31 December) or
// 31 December (1 January to 30 June) immediately before. Bank of England
// Bank Rate history (read 21 December 2026): 3.75% from 18 December 2025,
// 4.00% from 5 November 2026, so 4.00% on 31 December 2026 for interest that
// starts to run from 1 January to 30 June 2027 (3.75% on 30 June 2026 applied
// to the second half of 2026). Fixed sums, s. 5A of the 1998 Act: 40 for a debt
// under 1,000, 70 from 1,000 to under 10,000, 100 from 10,000 (pounds). The
// bands are tested on the debt in pounds: a debt in another currency is
// converted at the dated ECB euro reference rates (data/fx-rates.js) for that
// test only, and a currency without an ECB reference rate is not converted.
// GOV.UK divides the yearly interest by 365 to get the interest per day.
export const LATE_REGIMES = {
  eu: { margin: 8, ref: 2.9, refTerm: 'refEu', lump: () => 'eu40' },
  deB2b: { margin: 9, ref: 2.02, refTerm: 'refDe', lump: () => 'de40' },
  deConsumer: { margin: 5, ref: 2.02, refTerm: 'refDe', lump: () => 'deConsumer' },
  uk: { margin: 8, ref: 4, refTerm: 'refUk', lump: (gbp) => (gbp < 1000 ? 'uk40' : gbp < 10000 ? 'uk70' : 'uk100') },
};
export const LATE_DAY_BASIS = 365;
// Reference rates the tool knows, by half year (sources and reading dates above).
// EU and Germany: each half year of the delay takes its own rate. UK: the rate of
// the half year in which the interest starts to run applies to the whole delay.
// A day outside these half years takes the nearest known rate and the result says so.
export const LATE_HALVES = [
  { from: '2026-07-01', to: '2026-12-31', eu: 2.4, de: 1.52, uk: 3.75 },
  { from: '2027-01-01', to: '2027-06-30', eu: 2.9, de: 2.02, uk: 4 },
];
const HALF_KEY = { eu: 'eu', deB2b: 'de', deConsumer: 'de', uk: 'uk' };
const dayNumber = (iso) => Date.parse(iso + 'T00:00:00Z') / 86400000;
const HALF_DAYS = LATE_HALVES.map((h) => ({ ...h, a: dayNumber(h.from), b: dayNumber(h.to) }));
// The known half year that holds day d, or the nearest one with outside = true.
function halfOf(d) {
  const h = HALF_DAYS.find((x) => d >= x.a && d <= x.b);
  if (h) return { h, outside: false };
  return { h: d < HALF_DAYS[0].a ? HALF_DAYS[0] : HALF_DAYS[HALF_DAYS.length - 1], outside: true };
}
// Interest for n days late from the first late day `start` (a day number).
function accrue(amount, regime, start, n, own) {
  const r = LATE_REGIMES[regime]; const key = HALF_KEY[regime];
  if (own !== null) return { interest: (amount * (own + r.margin) / 100 / LATE_DAY_BASIS) * n, halves: [], outside: false, lastRef: own };
  if (regime === 'uk') {
    const { h, outside } = halfOf(start);
    return { interest: (amount * (h[key] + r.margin) / 100 / LATE_DAY_BASIS) * n, halves: n > 0 ? [h.from] : [], outside, lastRef: h[key] };
  }
  let interest = 0; let outside = false; let lastRef = r.ref; const halves = [];
  for (let d = start; d < start + n;) {
    const { h, outside: o } = halfOf(d);
    // Run to the end of this half year, or to the next known half year when outside.
    const next = HALF_DAYS.find((x) => x.a > d);
    const end = o ? (next ? next.a : start + n) : h.b + 1;
    const stop = Math.min(start + n, end);
    interest += (amount * (h[key] + r.margin) / 100 / LATE_DAY_BASIS) * (stop - d);
    outside = outside || o; lastRef = h[key];
    if (!halves.includes(h.from)) halves.push(h.from);
    d = stop;
  }
  return { interest, halves, outside, lastRef };
}
const en = (n, o) => n.toLocaleString('en-GB', o);
const FX_DAY = new Date(FX.date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// The debt in pounds for the UK fixed sum: as entered in GBP, converted at the
// dated ECB reference rates otherwise, or null when the currency has no rate.
function debtInPounds(amount, currency) {
  if (currency === 'GBP') return { gbp: amount, note: null };
  const gbp = convert(amount, currency, 'GBP');
  if (gbp === null) return { gbp: null, note: null };
  const pence = round(gbp);
  const rate = en(convert(1, currency, 'GBP'), { maximumSignificantDigits: 5 });
  return { gbp: pence, note: `UK fixed sum: the debt of ${en(amount, { maximumFractionDigits: 2 })} ${currency} is ${en(pence, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} GBP at the ECB euro reference rates of ${FX_DAY} (1 ${currency} = ${rate} GBP); the band of section 5A is set by the debt in pounds.` };
}

// `currency` is the currency of the amount; a direct call without one is in pounds.
export function latePaymentInterest({ regime = 'uk', amount, dueDate, paidDate, refRatePct, currency = 'GBP' }) {
  const r = LATE_REGIMES[regime];
  if (!r) throw new EngineInputError('invalid_option', 'regime');
  need(amount, 'amount', { exclusiveMin: true, max: 1e10 });
  const own = typeof refRatePct === 'number';
  if (own) need(refRatePct, 'refRatePct', { min: -5, max: 25 });
  const days = dayNumber(paidDate) - dayNumber(dueDate);
  if (!(days > 0)) throw new EngineInputError('end_before_start', 'paidDate');
  const start = dayNumber(dueDate) + 1;
  const run = accrue(amount, regime, start, days, own ? refRatePct : null);
  // The rate in force on the day of payment (UK: the rate fixed when the interest started).
  const ref = run.lastRef;
  const ratePct = ref + r.margin;
  const daily = (amount * ratePct) / 100 / LATE_DAY_BASIS;
  const interest = Math.max(0, run.interest);
  const pounds = regime === 'uk' ? debtInPounds(amount, currency) : null;
  const H2 = LATE_HALVES[0].from;
  const refUsed = own ? 'refOwn'
    : run.outside ? r.refTerm + 'Outside'
      : run.halves.length > 1 ? r.refTerm + 'Split'
        : run.halves[0] === H2 ? r.refTerm + 'H2026' : r.refTerm;
  return {
    values: {
      interest: round(interest), total: round(amount + interest), daily: round(Math.max(0, daily), 4), days,
      ratePct: round(ratePct, 4), refRatePct: round(ref, 4), margin: r.margin,
      refUsed,
      // No ECB reference rate for the currency: no guessed rate, the band is given for a debt in pounds only.
      lump: pounds && pounds.gbp === null ? 'ukGbpOnly' : r.lump(pounds ? pounds.gbp : amount),
      amountGbp: pounds && pounds.note ? pounds.gbp : null,
      table: [30, 60, 90, 180, 365].map((d) => ({ days: d, interest: round(Math.max(0, accrue(amount, regime, start, d, own ? refRatePct : null).interest)) })),
    },
    assumptions: [
      'Simple interest counted per day on a 365 day year, from the day after the due date to the day of payment.',
      own ? 'Your reference rate is used for the whole delay.'
        : regime === 'uk' ? 'UK: the Bank Rate of the reference date before the interest starts to run (30 June or 31 December) applies for the whole delay.'
          : 'EU and Germany: each half year of the delay (from 1 January and from 1 July) takes the reference rate in force at its start; the rate and the interest per day shown are those on the day of payment.',
      ...(run.outside ? ['Part of the delay falls outside the half years the tool knows (1 July 2026 to 30 June 2027), so the nearest known rate was used there: enter the reference rate of that period yourself for an exact figure.'] : []),
      ...(pounds && pounds.note ? [pounds.note] : []),
    ],
  };
}

// ---- Stamp Duty Land Tax (England and Northern Ireland, residential) ---------------

// GOV.UK, "Stamp Duty Land Tax: residential property rates" (rates from
// 1 April 2025, read 19 December 2026): 0% up to 125,000; 2% to 250,000;
// 5% to 925,000; 10% to 1.5 million; 12% above. First-time buyers: 0% up to
// 300,000 and 5% from 300,001 to 500,000; no relief above 500,000. Higher
// rates for additional dwellings: 5% on top of every band (HMRC guidance,
// "the higher rates from 1 April 2025": 5, 7, 10, 15, 17%), for a purchase
// of 40,000 or more. Buyers not resident in the UK: a 2% surcharge on top
// of the rates that apply.
export const SDLT_STANDARD = [[125000, 0], [250000, 2], [925000, 5], [1500000, 10], [Infinity, 12]];
export const SDLT_FTB = [[300000, 0], [500000, 5]];
export const SDLT_FTB_MAX = 500000;
export const SDLT_HIGHER = 5;
export const SDLT_NON_RESIDENT = 2;
export const SDLT_MIN_PRICE = 40000;

function bandTax(price, bands, extra) {
  let lower = 0; let tax = 0;
  const rows = [];
  for (const [upper, pct] of bands) {
    const portion = Math.max(0, Math.min(price, upper) - lower);
    const rate = pct + extra;
    const t = (portion * rate) / 100;
    tax += t;
    rows.push({ from: lower, to: upper === Infinity ? null : upper, rate, portion, tax: round(t) });
    lower = upper;
    if (lower >= price) break;
  }
  return { tax, rows };
}

export function stampDuty({ price, buyer = 'home', nonResident = false }) {
  if (!['home', 'ftb', 'additional'].includes(buyer)) throw new EngineInputError('invalid_option', 'buyer');
  need(price, 'price', { min: SDLT_MIN_PRICE, max: 1e10 });
  const ftbApplies = buyer === 'ftb' && price <= SDLT_FTB_MAX;
  const bands = ftbApplies ? SDLT_FTB : SDLT_STANDARD;
  const surcharge = (buyer === 'additional' ? SDLT_HIGHER : 0) + (nonResident ? SDLT_NON_RESIDENT : 0);
  const { tax, rows } = bandTax(price, bands, surcharge);
  const standard = bandTax(price, SDLT_STANDARD, 0).tax;
  const base = bandTax(price, bands, 0).tax;
  return {
    values: {
      tax: round(tax), effectivePct: round((tax / price) * 100, 2), total: round(price + tax),
      standardTax: round(standard), surchargeTax: round(tax - base), reliefSaving: round(ftbApplies ? standard - base : 0),
      ratesUsed: buyer === 'ftb' ? (ftbApplies ? 'ftb' : 'ftbOver') : buyer === 'additional' ? 'higher' : 'standard',
      surchargePct: surcharge,
      table: rows.map((x) => ({ band: x.to === null ? `Above ${x.from.toLocaleString('en-GB')}` : `${(x.from === 0 ? 0 : x.from + 1).toLocaleString('en-GB')} to ${x.to.toLocaleString('en-GB')}`, rate: x.rate, portion: round(x.portion), tax: x.tax })),
    },
    assumptions: [
      'Residential property in England or Northern Ireland bought by an individual, rates from 1 April 2025. Each band rate applies only to the part of the price inside that band.',
    ],
  };
}

// ---- Take-home pay ------------------------------------------------------------------

// Country modules. Each module turns a gross yearly pay into income tax,
// employee social contributions and net pay; a new country is a new entry.
//
// UK, tax year 2026 to 2027 (6 April 2026 to 5 April 2027), England, Wales
// and Northern Ireland. GOV.UK "Rates and thresholds for employers 2026 to
// 2027" (last updated 1 December 2026, read 19 December 2026): personal
// allowance 12,570; tax above it 20% up to 37,700, 40% from 37,701 to
// 125,140, 45% above; Class 1 employee (category A) 8% from the primary
// threshold 12,570 to the upper earnings limit 50,270, 2% above. GOV.UK
// "Income Tax rates and Personal Allowances": the allowance goes down by 1
// for every 2 of adjusted net income above 100,000, zero from 125,140.
export const TAKE_HOME_MODULES = {
  uk: {
    year: '2026-27',
    personalAllowance: 12570, taperFrom: 100000,
    bands: [[37700, 20, 'basic'], [125140, 40, 'higher'], [Infinity, 45, 'additional']],
    ni: { primary: 12570, upper: 50270, main: 8, above: 2 },
    // gross: the pay taxed (after a net pay pension or a salary sacrifice);
    // niGross: the pay National Insurance is charged on (the full pay under a
    // net pay pension, the reduced pay under a salary sacrifice).
    compute(gross, niGross = gross) {
      const pa = Math.max(0, this.personalAllowance - Math.floor(Math.max(0, gross - this.taperFrom) / 2));
      const taxable = Math.max(0, gross - pa);
      let lower = 0; let tax = 0; let band = 'none';
      const parts = {};
      for (const [upper, pct, name] of this.bands) {
        const portion = Math.max(0, Math.min(taxable, upper) - lower);
        parts[name] = (portion * pct) / 100;
        tax += parts[name];
        if (portion > 0) band = name;
        lower = upper;
      }
      const { primary, upper, main, above } = this.ni;
      const ni = (Math.max(0, Math.min(niGross, upper) - primary) * main) / 100 + (Math.max(0, niGross - upper) * above) / 100;
      const marginal = (band === 'none' ? 0 : this.bands.find((b) => b[2] === band)[1])
        + (niGross > upper ? above : niGross > primary ? main : 0)
        + (gross > this.taperFrom && pa > 0 ? 20 : 0);
      return { pa, taxable, tax, ni, band, marginal, parts };
    },
  },
};
export const PAY_PERIODS = { year: 1, month: 12, week: 52 };

// Workplace pension and student loans, UK, 2026 to 2027, read on GOV.UK on
// 27 December 2026. Automatic enrolment contributions are usually worked out
// on qualifying earnings, the pay between 6,240 and 50,270 a year ("Workplace
// pensions: what you, your employer and the government pay"; DWP review of
// the earnings thresholds 2026/27). Net pay arrangement: deducted before
// income tax, not before National Insurance (HMRC CWG2 2026 to 2027). Relief
// at source: paid from net pay after a deduction equal to the basic rate of
// 20% on the contribution, which the scheme claims (HMRC PTM044220). Salary
// sacrifice: the cash pay is reduced ("Salary sacrifice and the effects on
// PAYE"). Student and Postgraduate Loans: 9% above 26,900 (Plan 1), 29,385
// (Plan 2), 33,795 (Plan 4) or 25,000 (Plan 5) and 6% above 21,000
// (Postgraduate Loan) of the pay subject to Class 1 National Insurance, per
// pay period: the yearly threshold divided by the periods in the year and
// rounded down to the penny, the deduction rounded down to the pound (HMRC
// payroll specification "Collection of student loans from 6 April 2026";
// "Rates and thresholds for employers 2026 to 2027").
export const UK_QUALIFYING_EARNINGS = { lower: 6240, upper: 50270 };
export const UK_RAS_RELIEF_PCT = 20;
export const UK_STUDENT_LOANS = {
  plan1: { threshold: 26900, pct: 9 }, plan2: { threshold: 29385, pct: 9 }, plan4: { threshold: 33795, pct: 9 },
  plan5: { threshold: 25000, pct: 9 }, postgrad: { threshold: 21000, pct: 6 },
};
const PENSION_METHODS = ['none', 'net', 'ras', 'sacrifice'];
const PENSION_BASES = ['qualifying', 'full'];
const LOAN_PLANS = ['none', 'plan1', 'plan2', 'plan4', 'plan5'];

// The threshold of one pay period in pence, rounded down to the penny.
export const ukLoanPeriodThreshold = (annual, periods) => Math.floor((annual * 100) / periods);
// The deduction of one pay period in whole pounds: (pay - threshold) x rate, rounded down.
export function ukLoanDeduction(periodPay, annualThreshold, pct, periods) {
  const pay = Math.round(periodPay * 100);
  const threshold = ukLoanPeriodThreshold(annualThreshold, periods);
  return pay > threshold ? Math.floor(((pay - threshold) * pct) / 10000) : 0;
}

export function takeHomePay({ country = 'uk', gross, period = 'year', pension = 'none', pensionPct = 5, employerPct = 3, pensionBasis = 'qualifying', studentPlan = 'none', postgrad = false }) {
  const mod = TAKE_HOME_MODULES[country];
  if (!mod) throw new EngineInputError('invalid_option', 'country');
  if (!PAY_PERIODS[period]) throw new EngineInputError('invalid_option', 'period');
  if (!PENSION_METHODS.includes(pension)) throw new EngineInputError('invalid_option', 'pension');
  if (!LOAN_PLANS.includes(studentPlan)) throw new EngineInputError('invalid_option', 'studentPlan');
  need(gross, 'gross', { max: 1e9 });
  const annual = gross * PAY_PERIODS[period];
  let contribution = 0;
  let employer = 0;
  if (pension !== 'none') {
    need(pensionPct, 'pensionPct', { max: 100 });
    need(employerPct, 'employerPct', { max: 100 });
    if (!PENSION_BASES.includes(pensionBasis)) throw new EngineInputError('invalid_option', 'pensionBasis');
    const { lower, upper } = UK_QUALIFYING_EARNINGS;
    const basis = pensionBasis === 'full' ? annual : Math.max(0, Math.min(annual, upper) - lower);
    contribution = (basis * pensionPct) / 100;
    employer = (basis * employerPct) / 100;
  }
  const taxedPay = pension === 'net' || pension === 'sacrifice' ? annual - contribution : annual;
  const niPay = pension === 'sacrifice' ? annual - contribution : annual;
  const r = mod.compute(taxedPay, niPay);
  // Paid out of pay: the whole contribution, or 80% of it under relief at source.
  const fromPay = pension === 'ras' ? (contribution * (100 - UK_RAS_RELIEF_PCT)) / 100 : contribution;
  // Student loans: monthly pay when the pay entered is a year or a month, weekly pay for a week.
  const periods = period === 'week' ? 52 : 12;
  const loan = (plan) => ukLoanDeduction(niPay / periods, UK_STUDENT_LOANS[plan].threshold, UK_STUDENT_LOANS[plan].pct, periods) * periods;
  const planLoan = studentPlan === 'none' ? 0 : loan(studentPlan);
  const pgLoan = postgrad ? loan('postgrad') : 0;
  const hasLoan = studentPlan !== 'none' || Boolean(postgrad);
  const net = annual - r.tax - r.ni - fromPay - planLoan - pgLoan;
  const per = (x, p) => round(x / PAY_PERIODS[p]);
  const row = (p) => ({
    period: p, gross: per(annual, p), tax: per(r.tax, p), ni: per(r.ni, p),
    pension: pension === 'none' ? null : per(fromPay, p), loans: hasLoan ? per(planLoan + pgLoan, p) : null, net: per(net, p),
  });
  return {
    values: {
      netYear: round(net), netMonth: round(net / 12), netWeek: round(net / 52),
      grossYear: round(annual), tax: round(r.tax), ni: round(r.ni), personalAllowance: r.pa, taxable: round(r.taxable),
      band: r.band, marginalPct: r.marginal, effectivePct: annual > 0 ? round(((r.tax + r.ni) / annual) * 100, 2) : 0,
      pensionFromPay: pension === 'none' ? null : round(fromPay),
      pensionTotal: pension === 'none' ? null : round(contribution + employer),
      studentLoan: studentPlan === 'none' ? null : planLoan,
      postgradLoan: postgrad ? pgLoan : null,
      taxYear: mod.year,
      table: ['year', 'month', 'week'].map(row),
    },
    assumptions: [
      'Employment income only, a standard tax code (1257L) and National Insurance category A, worked out on the yearly pay; monthly and weekly figures are the yearly figures divided by 12 and 52.',
      ...(pension === 'ras' ? ['Relief at source: the scheme adds 20% basic rate relief; higher or additional rate relief is claimed from HMRC and is not in the take-home pay.'] : []),
      ...(hasLoan ? [`Student loan repayments worked out on ${periods === 12 ? 'monthly' : 'weekly'} pay, as payroll does, then over the year.`] : []),
    ],
  };
}
