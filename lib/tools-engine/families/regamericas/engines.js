// Family regamericas: engine functions (owned by its builder).
//
// Regulated retirement and pay rules of four countries, each on the reader's
// own figures: the US 401(k) and IRA contribution limits, the Brazilian FGTS
// deposit and termination fine, the Mexican PTU profit share and the Polish
// IKE and IKZE contribution limits. Pure functions; every input is checked
// here as well as by the form schema. Only rule elements read on an official
// page on 2026-12-19 are fixed here; every other value is the reader's input
// (the dated defaults live in tools.js).
//
// 401(k) (IRS, Retirement topics: 401(k) and profit sharing plan contribution
// limits, and IRS news release IR-2026-136 of 12 November 2026, both read on
// 2026-12-19): elective deferrals 24,500 (2026) and 25,500 (2027); catch-up
// at age 50 or more 8,000 (2026) and 8,500 (2027); at ages 60 to 63 11,250
// (2026) and 11,750 (2027); annual additions in 2026 at most the lesser of
// 100% of compensation or 72,000 (catch-ups not counted). The 2027 overall
// limit was not verified, so it is not applied.
//
// IRA (IRS, Retirement topics: IRA contribution limits, and IR-2026-136, read
// on 2026-12-19): 7,500 in 2026 and 2027, plus 1,100 at age 50 or more, or the
// taxable compensation if less; the phase-out ranges of the Roth IRA and of
// the deduction of a traditional IRA for 2026 and 2027 are in IRA_RANGES. The
// reduction inside a range is pro rata; the IRS rounding of the reduced amount
// (Publication 590-A) was not verified and is not applied.
//
// FGTS (Lei 8.036/1990, consolidated text on planalto.gov.br, read on
// 2026-12-19): the employer deposits 8% of the remuneration each month
// (art. 15); balances earn monetary correction plus 3% a year (art. 13); the
// fine is 40% on dismissal without just cause and 20% for mutual fault or
// force majeure (art. 18); withdrawal on those grounds (art. 20 I). TR is the
// reader's input.
//
// PTU (Ley Federal del Trabajo, last reform DOF 14-05-2026, read on
// 2026-12-19): profit = renta gravable (art. 120); two equal halves, by days
// worked and by salaries (art. 123); payment within 60 days after the date the
// annual tax is due (art. 122); exempt companies (art. 126); who takes part,
// the trust employee salary cap and the cap of art. 127 VIII (three months of
// salary or the average of the last three years, whichever favours the
// worker). The percentage and the days counted as three months are inputs.
//
// IKZE (MRPiPS, Roczny limit wpłat na IKZE, read on 2026-12-19): the yearly
// limit is 1.2 times the forecast average monthly wage of the budget law, 1.8
// times for persons running non agricultural business, and never lower than
// the previous year's limit. The wage, the IKE limit and the tax rate are the
// reader's inputs.

import { EngineInputError, round } from '../../core.js';

const need = (v, field, { min = 0, max = Infinity, integer = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (integer && !Number.isInteger(v)) throw new EngineInputError('not_an_integer', field);
  if (v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};
const optional = (v, field, o) => (v === undefined || v === null || v === '' ? null : need(v, field, o));

export const RA_MONEY_MAX = 1e10;
export const RA_RETURN_MAX = 20;
export const RA_YEARS_MAX = 60;

// Future value of a starting balance plus equal payments at the end of each
// period, at a rate r per period, for n periods.
export function raFutureValue(start, payment, r, n) {
  const g = (1 + r) ** n;
  return start * g + (r === 0 ? payment * n : payment * ((g - 1) / r));
}

// Yearly projection table: one row a year, contributions at the year end.
function yearlyTable(start, payment, r, n) {
  const rows = [];
  for (let y = 1; y <= n; y += 1) {
    rows.push({ year: y, contributed: round(payment * y), balance: round(raFutureValue(start, payment, r, y)) });
  }
  return rows;
}

// ---- RA001 401(k) ---------------------------------------------------------------

export const K401_LIMITS = {
  2026: { deferral: 24500, catchUp: 8000, catchUp6063: 11250, overall: 72000 },
  2027: { deferral: 25500, catchUp: 8500, catchUp6063: 11750, overall: null },
};

// Catch-up by age at the end of the calendar year: 60 to 63 use the higher
// SECURE 2.0 amount, 50 to 59 and 64 or more the normal one.
export function k401CatchUp(year, age) {
  const L = K401_LIMITS[year];
  if (age >= 60 && age <= 63) return L.catchUp6063;
  if (age >= 50) return L.catchUp;
  return 0;
}

export function ra401k({ year = '2026', age, salary, deferralMode = 'pct', deferralPct = 0, deferralAmount = 0, matchPct = 0, matchCapPct = 0, startBalance = 0, returnPct = 0, years = 0 }) {
  oneOf(year, Object.keys(K401_LIMITS), 'year');
  need(age, 'age', { min: 18, max: 100, integer: true });
  need(salary, 'salary', { max: RA_MONEY_MAX });
  oneOf(deferralMode, ['pct', 'amount'], 'deferralMode');
  need(deferralPct, 'deferralPct', { max: 100 });
  need(deferralAmount, 'deferralAmount', { max: RA_MONEY_MAX });
  need(matchPct, 'matchPct', { max: 200 });
  need(matchCapPct, 'matchCapPct', { max: 100 });
  need(startBalance, 'startBalance', { max: RA_MONEY_MAX });
  need(returnPct, 'returnPct', { max: RA_RETURN_MAX });
  need(years, 'years', { max: RA_YEARS_MAX, integer: true });

  const L = K401_LIMITS[year];
  const catchUp = k401CatchUp(year, age);
  const limit = L.deferral + catchUp;
  const requested = round(deferralMode === 'pct' ? salary * deferralPct / 100 : deferralAmount);
  const allowed = round(Math.min(requested, limit, salary));
  const regular = Math.min(allowed, L.deferral);
  const catchUpUsed = round(allowed - regular);
  const employer = round(matchPct / 100 * Math.min(allowed, matchCapPct / 100 * salary));
  const additions = round(regular + employer);
  let overallStatus = 'overallUnchecked';
  let overallRoom = null;
  if (L.overall !== null) {
    const cap = Math.min(salary, L.overall);
    overallRoom = round(cap - additions);
    overallStatus = additions > cap ? 'overallOver' : 'overallOk';
  }
  const yearly = round(allowed + employer);
  const r = returnPct / 100;
  const projected = round(raFutureValue(startBalance, yearly, r, years));
  const contributed = round(yearly * years);
  return {
    values: {
      allowed,
      limit,
      catchUp,
      catchUpUsed,
      requested,
      notAllowed: round(requested - allowed),
      employer,
      yearly,
      additions,
      overallStatus,
      overallRoom,
      projected,
      contributed,
      growth: round(projected - startBalance - contributed),
      // For the chart: year 0, and your own deferrals within what was paid in so far.
      first: { year: 0, contributed: 0, balance: round(startBalance), deferred: 0 },
      table: yearlyTable(startBalance, yearly, r, years).map((row) => ({ ...row, deferred: round(allowed * row.year) })),
    },
    assumptions: [
      'The catch-up follows the age at the end of the calendar year: ages 60 to 63 use the higher amount.',
      'The same employee and employer contributions every year, paid at the year end, growing at the return entered.',
    ],
  };
}

// ---- RA002 IRA ------------------------------------------------------------------

export const IRA_LIMIT = { 2026: { base: 7500, catchUp: 1100 }, 2027: { base: 7500, catchUp: 1100 } };

// Phase-out ranges of modified AGI [from, to] (IR-2026-136).
export const IRA_RANGES = {
  roth: {
    2026: { single: [153000, 168000], mfj: [242000, 252000], mfs: [0, 10000] },
    2027: { single: [158000, 173000], mfj: [250000, 260000], mfs: [0, 10000] },
  },
  traditional: {
    2026: { singleSelf: [81000, 91000], mfjSelf: [129000, 149000], mfjSpouse: [242000, 252000], mfs: [0, 10000] },
    2027: { singleSelf: [83000, 93000], mfjSelf: [133000, 153000], mfjSpouse: [250000, 260000], mfs: [0, 10000] },
  },
};

// The range that applies, or null when there is no income limit.
export function iraRange(account, year, filing, coverage) {
  if (account === 'roth') return IRA_RANGES.roth[year][filing];
  const T = IRA_RANGES.traditional[year];
  if (filing === 'mfs') return coverage === 'none' ? null : T.mfs;
  if (filing === 'mfj') return coverage === 'self' ? T.mfjSelf : coverage === 'spouse' ? T.mfjSpouse : null;
  return coverage === 'self' ? T.singleSelf : null; // a single filer has no spouse on the return
}

// Pro rata reduction inside the range, before any IRS rounding.
export function iraReduced(limit, magi, range) {
  if (!range || magi <= range[0]) return limit;
  if (magi >= range[1]) return 0;
  return round(limit * (range[1] - magi) / (range[1] - range[0]));
}

export function raIra({ year = '2026', account = 'roth', age, filing = 'single', coverage = 'none', magi, compensation, contribution, startBalance = 0, returnPct = 0, years = 0 }) {
  oneOf(year, Object.keys(IRA_LIMIT), 'year');
  oneOf(account, ['roth', 'traditional'], 'account');
  need(age, 'age', { min: 18, max: 100, integer: true });
  oneOf(filing, ['single', 'mfj', 'mfs'], 'filing');
  oneOf(coverage, ['self', 'spouse', 'none'], 'coverage');
  need(magi, 'magi', { max: RA_MONEY_MAX });
  need(compensation, 'compensation', { max: RA_MONEY_MAX });
  need(contribution, 'contribution', { max: RA_MONEY_MAX });
  need(startBalance, 'startBalance', { max: RA_MONEY_MAX });
  need(returnPct, 'returnPct', { max: RA_RETURN_MAX });
  need(years, 'years', { max: RA_YEARS_MAX, integer: true });

  const L = IRA_LIMIT[year];
  const limit = L.base + (age >= 50 ? L.catchUp : 0);
  const maxContribution = Math.min(limit, compensation);
  const range = iraRange(account, year, filing, coverage);
  const reduced = iraReduced(limit, magi, range);
  let allowed; let deductible = null; let phase;
  if (account === 'roth') {
    allowed = round(Math.min(reduced, compensation));
  } else {
    allowed = round(maxContribution);
  }
  const contributed = round(Math.min(contribution, allowed));
  if (account === 'traditional') deductible = round(Math.min(contributed, reduced));
  if (!range) phase = 'noRange';
  else if (magi <= range[0]) phase = 'below';
  else if (magi >= range[1]) phase = 'above';
  else phase = 'inside';
  const r = returnPct / 100;
  const projected = round(raFutureValue(startBalance, contributed, r, years));
  return {
    values: {
      allowed,
      limit,
      contributed,
      excess: round(Math.max(0, contribution - allowed)),
      deductible,
      nondeductible: deductible === null ? null : round(contributed - deductible),
      rangeFrom: range ? range[0] : null,
      rangeTo: range ? range[1] : null,
      phase,
      reducedLimit: reduced,
      projected,
      paidIn: round(contributed * years),
      first: { year: 0, contributed: 0, balance: round(startBalance) },
      table: yearlyTable(startBalance, contributed, r, years),
    },
    assumptions: [
      'Inside a phase-out range the limit is reduced pro rata, before the rounding of IRS Publication 590-A.',
      'The same contribution every year, paid at the year end, growing at the return entered.',
    ],
  };
}

// ---- RA003 FGTS -----------------------------------------------------------------

export const FGTS_RATE = 0.08;
export const FGTS_INTEREST_YEAR = 0.03;
// Fine (art. 18) and withdrawal on that ground (art. 20 I).
export const FGTS_EXITS = {
  semJustaCausa: { finePct: 40, withdrawal: 'yes' },
  culpaReciproca: { finePct: 20, withdrawal: 'yes' },
  forcaMaior: { finePct: 20, withdrawal: 'yes' },
  pedido: { finePct: 0, withdrawal: 'no' },
  justaCausa: { finePct: 0, withdrawal: 'no' },
  employed: { finePct: 0, withdrawal: 'notYet' },
};

export function raFgts({ salary, months, startBalance = 0, trPct = 0, exit = 'semJustaCausa' }) {
  need(salary, 'salary', { max: RA_MONEY_MAX });
  need(months, 'months', { min: 1, max: 600, integer: true });
  need(startBalance, 'startBalance', { max: RA_MONEY_MAX });
  need(trPct, 'trPct', { max: 5 });
  oneOf(exit, Object.keys(FGTS_EXITS), 'exit');
  const deposit = round(salary * FGTS_RATE);
  // 3% a year as its monthly equivalent, combined with the monthly TR.
  const g = (1 + trPct / 100) * (1 + FGTS_INTEREST_YEAR) ** (1 / 12);
  let b = startBalance;
  const table = [];
  for (let m = 1; m <= months; m += 1) {
    b = b * g + deposit;
    if (m % 12 === 0 || m === months) table.push({ month: m, deposited: round(deposit * m), balance: round(b) });
  }
  const balance = round(b);
  const deposited = round(deposit * months);
  const E = FGTS_EXITS[exit];
  const fine = round(balance * E.finePct / 100);
  return {
    values: {
      balance,
      deposit,
      deposited,
      growth: round(balance - startBalance - deposited),
      finePct: E.finePct,
      fine,
      withdrawal: E.withdrawal,
      available: E.withdrawal === 'yes' ? round(balance + fine) : 0,
      monthlyRatePct: round((g - 1) * 100, 4),
      table,
    },
    assumptions: [
      'Deposits at the end of each month; 3% a year credited as its monthly equivalent, with the TR entered.',
      'The fine is worked out on the projected balance; the real base is on the Caixa statement.',
    ],
  };
}

// ---- RA004 PTU (Mexico) ---------------------------------------------------------------

export const PTU_EVENTUAL_DAYS = 60;
export const PTU_PLATFORM_HOURS = 288;
export const PTU_DEADLINE_DAYS = 60;
export const PTU_TRUST_FACTOR = 1.2;

const DAY = 86400000;
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

export function raPtu({ source = 'renta', rentaGravable = 0, ptuPct = 10, pool = 0, totalDays, employeeDays, totalSalaries, employeeSalary, worker = 'regular', highestUnionSalary = 0, platformHours = 0, exempt = false, dailyQuota = 0, capDays = 90, avgPtu = 0, taxDueDate }) {
  oneOf(source, ['renta', 'pool'], 'source');
  need(rentaGravable, 'rentaGravable', { max: 1e13 });
  need(ptuPct, 'ptuPct', { max: 100 });
  need(pool, 'pool', { max: 1e13 });
  need(totalDays, 'totalDays', { min: 1, max: 1e9 });
  need(employeeDays, 'employeeDays', { max: 366 });
  if (employeeDays > totalDays) throw new EngineInputError('above_max', 'employeeDays');
  need(totalSalaries, 'totalSalaries', { min: 0.01, max: 1e13 });
  need(employeeSalary, 'employeeSalary', { max: 1e11 });
  oneOf(worker, ['regular', 'trust', 'eventual', 'platform', 'director', 'domestic'], 'worker');
  need(highestUnionSalary, 'highestUnionSalary', { max: 1e11 });
  need(platformHours, 'platformHours', { max: 8784 });
  need(dailyQuota, 'dailyQuota', { max: 1e8 });
  need(capDays, 'capDays', { max: 366 });
  need(avgPtu, 'avgPtu', { max: 1e11 });
  if (typeof taxDueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(taxDueDate) || Number.isNaN(Date.parse(`${taxDueDate}T00:00:00Z`))) throw new EngineInputError('invalid_date', 'taxDueDate');

  const distributable = round(source === 'renta' ? rentaGravable * ptuPct / 100 : pool);
  const half = round(distributable / 2);
  let status = 'eligible';
  if (exempt) status = 'exempt';
  else if (worker === 'director') status = 'director';
  else if (worker === 'domestic') status = 'domestic';
  else if (worker === 'eventual' && employeeDays < PTU_EVENTUAL_DAYS) status = 'eventualShort';
  else if (worker === 'platform' && platformHours < PTU_PLATFORM_HOURS) status = 'platformShort';
  else if (worker === 'trust') status = 'trust';
  const takesPart = status === 'eligible' || status === 'trust';
  const salaryCounted = worker === 'trust' && highestUnionSalary > 0 ? Math.min(employeeSalary, highestUnionSalary * PTU_TRUST_FACTOR) : employeeSalary;
  if (salaryCounted > totalSalaries) throw new EngineInputError('above_max', 'employeeSalary');
  const dayPart = takesPart ? round(distributable / 2 * employeeDays / totalDays) : 0;
  const salaryPart = takesPart ? round(distributable / 2 * salaryCounted / totalSalaries) : 0;
  const beforeCap = round(dayPart + salaryPart);
  const threeMonths = round(dailyQuota * capDays);
  const cap = round(Math.max(threeMonths, avgPtu));
  const share = round(Math.min(beforeCap, cap));
  return {
    values: {
      share,
      status,
      distributable,
      half,
      dayPart,
      salaryPart,
      salaryCounted: round(salaryCounted),
      beforeCap,
      threeMonths,
      cap,
      cut: round(beforeCap - share),
      deadline: status === 'exempt' ? null : addDays(taxDueDate, PTU_DEADLINE_DAYS),
    },
    assumptions: [
      'Half of the amount is shared by days worked and half by salaries earned in the year.',
      'The share is capped at three months of salary or the average PTU of the last three years, whichever is higher.',
    ],
  };
}

// ---- RA005 IKE and IKZE (Poland) ---------------------------------------------------------

export const IKZE_FACTOR = 1.2;
export const IKZE_FACTOR_BUSINESS = 1.8;

export function ikzeLimit(forecastWage, business, previous = null) {
  const own = round(forecastWage * (business ? IKZE_FACTOR_BUSINESS : IKZE_FACTOR));
  return previous !== null && previous > own ? previous : own;
}

export function raIkeIkze({ account = 'ikze', forecastWage, selfEmployed = false, prevLimit, ikeLimit, contribution, taxRatePct = 0, returnPct = 0, years = 0 }) {
  oneOf(account, ['ikze', 'ike'], 'account');
  need(forecastWage, 'forecastWage', { max: 1e7 });
  const previous = optional(prevLimit, 'prevLimit', { max: 1e8 });
  need(ikeLimit, 'ikeLimit', { max: 1e8 });
  need(contribution, 'contribution', { max: 1e9 });
  need(taxRatePct, 'taxRatePct', { max: 100 });
  need(returnPct, 'returnPct', { max: RA_RETURN_MAX });
  need(years, 'years', { max: RA_YEARS_MAX, integer: true });

  const ikze = account === 'ikze';
  const fromWage = round(forecastWage * (selfEmployed ? IKZE_FACTOR_BUSINESS : IKZE_FACTOR));
  const limit = ikze ? ikzeLimit(forecastWage, selfEmployed, previous) : round(ikeLimit);
  const allowed = round(Math.min(contribution, limit));
  const relief = ikze ? round(allowed * taxRatePct / 100) : 0;
  const r = returnPct / 100;
  const projected = round(raFutureValue(0, allowed, r, years));
  let limitBasis = 'ikeEntered';
  if (ikze) limitBasis = limit > fromWage ? 'previousYear' : selfEmployed ? 'wageBusiness' : 'wageEmployee';
  return {
    values: {
      allowed,
      limit,
      limitBasis,
      excess: round(contribution - allowed),
      relief,
      netCost: round(allowed - relief),
      projected,
      paidIn: round(allowed * years),
      growth: round(projected - allowed * years),
      first: { year: 0, contributed: 0, balance: 0 },
      table: yearlyTable(0, allowed, r, years),
    },
    assumptions: [
      'The same contribution every year, paid at the year end, growing at the return entered.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: { ra401k, raIra, raFgts, raPtu, raIkeIkze },
};
