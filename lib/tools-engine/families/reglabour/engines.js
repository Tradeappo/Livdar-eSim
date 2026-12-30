// Family reglabour: engine functions (owned by its builder).
//
// Regulated labour and benefit rules, each on the reader's own figures. Pure
// functions; every input is checked here as well as by the form schema. Only
// rule elements read on an official page on 2026-12-19 are fixed here; every
// other value is the reader's input (the dated defaults live in tools.js).
//
// 13th month pay (RL001). Brazil, Lei 4.090/1962 (planalto.gov.br, read on
// 2026-12-19): art. 1 § 1, 1/12 of the December remuneration per month of
// service in the year; § 2, a fraction of 15 days or more counts as a full
// month. Mexico, Ley Federal del Trabajo art. 87 (DOF 14-05-2026, read on
// 2026-12-19): at least 15 days of salary, proportional to the time worked
// for less than a year. The days of the year used for the proportion are an
// input (the method was not confirmed).
//
// INSS (RL002). gov.br/inss, Tabela de contribuição mensal (updated
// 13/01/2026, read on 2026-12-19): progressive employee table 2026, bands up
// to 1,621.00 at 7.5%, to 2,902.84 at 9%, to 4,354.27 at 12% and to 8,475.55
// at 14%, each band taxed at its own rate, nothing above the ceiling; several
// jobs summed up to the ceiling; individual and voluntary contributors at 5%
// (81.05), 11% (178.31) or 20% of a base from 1,621.00 to 8,475.55. The
// rounding rule was not confirmed: the result is rounded once, to the cent.
//
// Seguro-desemprego (RL003). MTE news of 12/01/2026 (updated 04/11/2026,
// read on 2026-12-19): average up to 2,222.17 x 0.8; from 2,222.18 to
// 3,703.99, the excess over 2,222.17 x 0.5 plus 1,777.74; above 3,703.99 a
// fixed 2,518.65; never below the minimum wage of 1,621.00. The number of
// instalments is an input (not verified).
//
// Vacation pay (RL004). Brazil, CLT arts. 130, 143 and 146 (read on
// 2026-12-19): 30, 24, 18 or 12 days by unjustified absences (up to 5, 6 to
// 14, 15 to 23, 24 to 32; none above 32); one third of the days may be sold
// (abono pecuniário); proportional holiday 1/12 per month or fraction above
// 14 days. The bonus on top (one third, Constituição art. 7 XVII, not
// verified) is an input. UK, GOV.UK Holiday entitlement (read on 2026-12-19):
// 5.6 weeks, at most 28 days; 1/12 a month in the first year; irregular hours
// 12.07% of hours worked, rounded to the hour (0.5 or more up); holiday pay
// is a week's pay; untaken leave is paid on leaving.
//
// Severance (RL005). France, service-public.gouv.fr F987 (vérifié le
// 20 novembre 2026, read on 2026-12-19): at least 8 months of service; 1/4 of
// a month of salary per year up to 10 years, 1/3 beyond; incomplete years by
// complete months; reference salary the more favourable of the 12 and 3 month
// averages. Spain, Estatuto de los Trabajadores (BOE, read on 2026-12-19):
// art. 53.1.b 20 days per year, at most 12 monthly payments; art. 56.1 33
// days per year, at most 24; art. 49.1.c 12 days per year; periods under a
// year by months. The days of the year behind the daily salary are an input.
//
// DSR (RL006). Lei 605/1949 (planalto.gov.br, read on 2026-12-19): art. 7 a)
// the weekly rest is paid as one day of service counting the overtime
// habitually worked; art. 9 work on a rest day or holiday without another day
// off is paid double. The overtime premium is an input (CF art. 7 XVI not
// verified); the day counts are the reader's.
//
// Poland pension indexation (RL007). ZUS, Od marca emerytury i renty w górę
// (read on 2026-12-19): index 105.3% from 1 March 2026 for benefits granted
// until the end of February 2026; minimum pension 1,978.49 PLN gross. The 2027
// index is not published.
//
// PPK (RL008). No figure could be read on an official page on 2026-12-19:
// every rate and amount is the reader's input.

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
const isoDate = (v, field) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(`${v}T00:00:00Z`))) throw new EngineInputError('invalid_date', field);
  return v;
};
// Cents, half up, after clearing binary noise (121.575 stays 121.575).
export const cents = (x) => round(round(x, 8), 2);

export const RL_MONEY_MAX = 1e9;
export const RL_RETURN_MAX = 20;
export const RL_YEARS_MAX = 60;

// ---- RL001 13th month pay (Brazil and Mexico) -------------------------------------------

export const BR13_MIN_DAYS = 15;
export const MX_AGUINALDO_MIN_DAYS = 15;

const DAY = 86400000;
const utc = (iso) => Date.parse(`${iso}T00:00:00Z`);
const daysInMonth = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

// Calendar months of the year counted for the 13th: a month counts when the
// days of work in it are 15 or more (Lei 4.090/1962, art. 1 § 2).
export function br13Months(start, end) {
  const s = new Date(utc(start));
  const e = new Date(utc(end));
  const y = s.getUTCFullYear();
  const rows = [];
  for (let m = 0; m < 12; m += 1) {
    const first = Date.UTC(y, m, 1);
    const last = Date.UTC(y, m, daysInMonth(y, m));
    const from = Math.max(first, s.getTime());
    const to = Math.min(last, e.getTime());
    const days = to >= from ? Math.round((to - from) / DAY) + 1 : 0;
    rows.push({ month: m + 1, days, counted: days >= BR13_MIN_DAYS });
  }
  return rows;
}

// Brazil, the two instalments (read on 27 December 2026). Decreto 10.854/2021,
// arts. 76 and 78: the 13th is paid by 20 December; between February and
// November the employer advances half of the salary of the month before, or,
// for an employee hired or absent during the year, half of 1/12 of the
// remuneration per month of service or fraction above 15 days; the advance is
// deducted from the 13th. MTE (2 December 2026): the second instalment carries
// the INSS and income tax deductions. INSS: the 2026 table on the 13th apart
// from the month's pay (INSS table, note 3). IRRF: exclusive taxation of the
// 13th with the 2026 monthly table, no withholding on the advance, deductions
// of the INSS on the 13th and 189.59 per dependant or, when larger, the
// simplified discount of 607.20 (Receita Federal: MAFON, Gratificação de Natal;
// Tributação de 2026), then the monthly reduction of Lei 15.270/2025 (art. 3-A
// of Lei 9.250/1995, also on the 13th, § 3), worked out on the gross 13th.
export const IRRF_2026 = [[2428.80, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]];
export const IRRF_DEPENDANT_2026 = 189.59;
export const IRRF_SIMPLIFIED_2026 = 607.20;
export const IRRF_REDUCTION_2026 = { full: 5000, fullMax: 312.89, upTo: 7350, a: 978.62, b: 0.133145 };
const BR13_ADVANCE_MIN_DAYS = 15; // a fraction above 15 days counts for the advance (art. 78 § 4)

export const irrfByTable = (base) => {
  const [, rate, deduction] = IRRF_2026.find((r) => base <= r[0]);
  return Math.max(0, cents(base * rate - deduction));
};
export function irrfReduction2026(income, tax) {
  const R = IRRF_REDUCTION_2026;
  const max = income <= R.full ? R.fullMax : income <= R.upTo ? cents(R.a - R.b * income) : 0;
  return Math.max(0, Math.min(tax, max));
}
export function br13Deductions(amount, dependants) {
  const inss = cents(inssBands(Math.min(amount, INSS_CEILING_2026)).reduce((sum, b) => sum + b.contribution, 0));
  const legal = cents(inss + dependants * IRRF_DEPENDANT_2026);
  const deduction = legal >= IRRF_SIMPLIFIED_2026 ? 'legal' : 'simplified';
  const base = Math.max(0, cents(amount - Math.max(legal, IRRF_SIMPLIFIED_2026)));
  const before = irrfByTable(base);
  const reduction = irrfReduction2026(amount, before);
  return { inss, deduction, base, before, reduction, irrf: cents(before - reduction) };
}

export function rl13thMonth({ country = 'br', salary = 0, start = '2026-01-01', end = '2026-12-31', monthsLost = 0, dailySalary = 0, aguinaldoDays = 15, daysWorked = 365, yearDays = 365, view = 'gross', firstInstalment = 'rule', firstAmount = 0, dependants = 0 }) {
  oneOf(country, ['br', 'mx'], 'country');
  need(salary, 'salary', { max: RL_MONEY_MAX });
  isoDate(start, 'start');
  isoDate(end, 'end');
  need(monthsLost, 'monthsLost', { max: 12, integer: true });
  need(dailySalary, 'dailySalary', { max: 1e7 });
  need(aguinaldoDays, 'aguinaldoDays', { min: MX_AGUINALDO_MIN_DAYS, max: 365 });
  need(daysWorked, 'daysWorked', { max: 366, integer: true });
  need(yearDays, 'yearDays', { min: 365, max: 366, integer: true });

  if (country === 'br') {
    if (utc(end) < utc(start)) throw new EngineInputError('end_before_start', 'end');
    // Only the calendar year of the end date counts: an earlier start is 1 January.
    const yearStart = `${end.slice(0, 4)}-01-01`;
    const from = utc(start) < utc(yearStart) ? yearStart : start;
    const rows = br13Months(from, end);
    const countedByDates = rows.filter((r) => r.counted).length;
    const months = Math.max(0, countedByDates - monthsLost);
    const amount = cents(salary * months / 12);
    const net = { first: null, second: null, inss: null, irrf: null, irrfBase: null, irrfBefore: null, irrfReduction: null, net: null, deduction: null, payment: null, advanceMonths: null };
    const extra = [];
    if (oneOf(view, ['gross', 'net'], 'view') === 'net') {
      oneOf(firstInstalment, ['rule', 'amount'], 'firstInstalment');
      need(firstAmount, 'firstAmount', { max: RL_MONEY_MAX });
      need(dependants, 'dependants', { max: 20, integer: true });
      const year = end.slice(0, 4);
      const advanceBy = `${year}-11-30`;
      const onExit = utc(end) < utc(advanceBy);
      let first;
      if (firstInstalment === 'amount') first = cents(firstAmount);
      else if (onExit) first = 0;
      else if (from === yearStart && monthsLost === 0) first = cents(salary / 2);
      else {
        net.advanceMonths = Math.max(0, br13Months(from, advanceBy).filter((r) => r.days > BR13_ADVANCE_MIN_DAYS).length - monthsLost);
        first = cents(salary / 12 * net.advanceMonths / 2);
      }
      const d = br13Deductions(amount, dependants);
      Object.assign(net, {
        first, inss: d.inss, irrf: d.irrf, irrfBase: d.base, irrfBefore: d.before, irrfReduction: d.reduction,
        second: cents(amount - first - d.inss - d.irrf), net: cents(amount - d.inss - d.irrf), deduction: d.deduction,
        payment: onExit ? 'onExit' : 'twoInstalments',
      });
      extra.push(firstInstalment === 'rule' && !onExit && net.advanceMonths != null
        ? 'First instalment taken as paid in November: half of 1/12 of the salary for each month of service from the start to 30 November with more than 15 days.'
        : 'First instalment: half of the salary entered, the amount entered, or none when the contract ended before 30 November.');
    }
    return {
      values: {
        amount,
        months,
        countedByDates,
        perMonth: cents(salary / 12),
        full: cents(salary),
        basis: months === 12 ? 'brFull' : 'brProportional',
        year: Number(end.slice(0, 4)),
        dailySalary: null,
        days: null,
        ...net,
        table: rows.map((r) => ({ month: r.month, days: r.days, counted: r.counted ? 'yes' : 'no' })),
      },
      assumptions: [
        'Calendar months of the year are counted; a month with 15 or more days of work counts in full.',
        'The remuneration entered is the one due in December, with the average of habitual variable pay.',
        ...extra,
      ],
    };
  }
  const share = Math.min(1, daysWorked / yearDays);
  const full = cents(dailySalary * aguinaldoDays);
  const amount = cents(dailySalary * aguinaldoDays * share);
  return {
    values: {
      amount,
      months: null,
      countedByDates: null,
      perMonth: null,
      full,
      basis: share >= 1 ? 'mxFull' : 'mxProportional',
      year: null,
      dailySalary: cents(dailySalary),
      days: round(aguinaldoDays * share, 4),
      // The Brazilian instalments and their deductions have no value for an aguinaldo.
      first: null, second: null, inss: null, irrf: null, net: null, deduction: null, payment: null,
      table: [],
    },
    assumptions: [
      'Less than a year: the aguinaldo of a full year x days worked / days of the year entered.',
    ],
  };
}

// ---- RL002 INSS (Brazil) ----------------------------------------------------------------

// Employee bands 2026: [upper bound, rate].
export const INSS_2026 = [[1621.00, 0.075], [2902.84, 0.09], [4354.27, 0.12], [8475.55, 0.14]];
export const INSS_CEILING_2026 = 8475.55;
export const INSS_MIN_WAGE_2026 = 1621.00;
// Individual and voluntary contributors (fixed amounts on the minimum wage).
export const INSS_FIXED_2026 = { plan5: 81.05, plan11: 178.31 };
export const INSS_PLAN20 = 0.20;

// Progressive employee contribution, unrounded, with the amount of each band.
export function inssBands(pay) {
  let lower = 0;
  const bands = [];
  for (const [upper, rate] of INSS_2026) {
    const base = Math.max(0, Math.min(pay, upper) - lower);
    bands.push({ from: lower, to: upper, ratePct: round(rate * 100, 2), base: cents(base), contribution: round(base * rate, 6) });
    lower = upper;
  }
  return bands;
}

export function rlInss({ mode = 'employee', salary = 0, otherJobs = 0, base20 = INSS_MIN_WAGE_2026 }) {
  oneOf(mode, ['employee', 'plan5', 'plan11', 'plan20'], 'mode');
  need(salary, 'salary', { max: RL_MONEY_MAX });
  need(otherJobs, 'otherJobs', { max: RL_MONEY_MAX });
  need(base20, 'base20', { max: RL_MONEY_MAX });

  if (mode === 'employee') {
    const total = salary + otherJobs;
    const counted = Math.min(total, INSS_CEILING_2026);
    const bands = inssBands(counted);
    const exact = bands.reduce((s, b) => s + b.contribution, 0);
    const contribution = cents(exact);
    const top = [...bands].reverse().find((b) => b.base > 0);
    return {
      values: {
        contribution,
        exact: round(exact, 4),
        payCounted: cents(counted),
        aboveCeiling: cents(Math.max(0, total - INSS_CEILING_2026)),
        effectivePct: total > 0 ? round(contribution / total * 100, 2) : 0,
        topRatePct: top ? top.ratePct : 0,
        afterInss: cents(total - contribution),
        table: bands.map((b) => ({ from: b.from, to: b.to, ratePct: b.ratePct, base: b.base, contribution: cents(b.contribution) })),
      },
      assumptions: ['Each band is taxed at its own rate; the sum is rounded once, to the cent.'],
    };
  }
  let contribution;
  let base;
  if (mode === 'plan20') {
    base = Math.min(Math.max(base20, INSS_MIN_WAGE_2026), INSS_CEILING_2026);
    contribution = cents(base * INSS_PLAN20);
  } else {
    base = INSS_MIN_WAGE_2026;
    contribution = INSS_FIXED_2026[mode];
  }
  return {
    values: {
      contribution,
      exact: contribution,
      payCounted: cents(base),
      aboveCeiling: 0,
      effectivePct: round(contribution / base * 100, 2),
      topRatePct: mode === 'plan5' ? 5 : mode === 'plan11' ? 11 : 20,
      afterInss: null,
      table: [],
    },
    assumptions: mode === 'plan20' ? ['The 20% base is kept between the minimum wage and the ceiling.'] : [],
  };
}

// ---- RL003 Seguro-desemprego (Brazil) ---------------------------------------------------------

export const SD_2026 = { band1: 2222.17, band2: 3703.99, rate1: 0.8, rate2: 0.5, base2: 1777.74, fixed: 2518.65, floor: 1621.00 };

export function seguroInstalment(avg) {
  const T = SD_2026;
  let formula;
  let band;
  if (avg <= T.band1) { formula = avg * T.rate1; band = 'sdBand1'; }
  else if (avg <= T.band2) { formula = (avg - T.band1) * T.rate2 + T.base2; band = 'sdBand2'; }
  else { formula = T.fixed; band = 'sdBand3'; }
  const floored = formula < T.floor;
  return { exact: floored ? T.floor : formula, formula, band: floored ? 'sdFloor' : band };
}

// Lei 7.998/1990, art. 4 § 2 (Lei 13.134/2015), read on 27 December 2026: the
// number of instalments by the claim and the months of employment in the 36
// months before the dismissal, months used for an earlier claim not counted
// again; § 3: a fraction of 15 days or more counts as a month. [months, count].
export const SD_INSTALMENT_TABLE = { first: [[12, 4], [24, 5]], second: [[9, 3], [12, 4], [24, 5]], third: [[6, 3], [12, 4], [24, 5]] };
export const seguroInstalmentCount = (claim, months) => SD_INSTALMENT_TABLE[claim].reduce((n, [min, count]) => (months >= min ? count : n), 0);

export function rlSeguro({ salary1, salary2, salary3, instalments = 3, count = 'manual', claim = 'first', monthsWorked = 12 }) {
  need(salary1, 'salary1', { max: RL_MONEY_MAX });
  need(salary2, 'salary2', { max: RL_MONEY_MAX });
  need(salary3, 'salary3', { max: RL_MONEY_MAX });
  oneOf(count, ['manual', 'byLaw'], 'count');
  let n;
  let rule = null;
  if (count === 'byLaw') {
    oneOf(claim, ['first', 'second', 'third'], 'claim');
    need(monthsWorked, 'monthsWorked', { max: 36, integer: true });
    n = seguroInstalmentCount(claim, monthsWorked);
    rule = `${claim}${n || 'None'}`;
  } else {
    n = need(instalments, 'instalments', { min: 1, max: 5, integer: true });
  }
  const average = (salary1 + salary2 + salary3) / 3;
  const s = seguroInstalment(average);
  const instalment = cents(s.exact);
  return {
    values: {
      instalment: n === 0 ? null : instalment,
      exact: round(s.exact, 4),
      average: cents(average),
      formula: cents(s.formula),
      band: s.band,
      instalments: n,
      total: cents(instalment * n),
      rule,
    },
    assumptions: [
      'The average of the three salaries entered; the instalment is rounded once, to the cent.',
      ...(count === 'byLaw' ? ['Months of employment in the 36 months before the dismissal, a fraction of 15 days or more as a month, without months used for an earlier claim (Lei 7.998/1990, art. 4).'] : []),
    ],
  };
}

// ---- RL004 Vacation pay (UK and Brazil) -----------------------------------------------------------

// CLT art. 130: [most absences, days of holiday].
export const CLT130 = [[5, 30], [14, 24], [23, 18], [32, 12]];
export const UK_WEEKS = 5.6;
export const UK_CAP_DAYS = 28;
export const UK_IRREGULAR = 0.1207;

export function cltDays(absences) {
  for (const [most, days] of CLT130) if (absences <= most) return days;
  return 0;
}
// Proportional twelfths: whole months plus a fraction above 14 days (art. 146).
export const cltTwelfths = (months, extraDays) => Math.min(12, months + (extraDays > 14 ? 1 : 0));
// Hours rounded to the nearest hour, 0.5 or more rounding up (GOV.UK).
export const ukIrregularHours = (hours) => Math.floor(round(hours * UK_IRREGULAR, 8) + 0.5);

export function rlVacationPay({ module = 'ukYear', weekPay = 0, daysPerWeek = 5, monthsWorked = 12, daysTaken = 0, hoursWorked = 0, hourlyPay = 0, salary = 0, absences = 0, months = 12, extraDays = 0, abono = false, bonus = 'third', bonusPct = 0, bonusOnAbono = true }) {
  oneOf(module, ['ukYear', 'ukLeaving', 'ukIrregular', 'brFull', 'brProp'], 'module');
  need(weekPay, 'weekPay', { max: 1e7 });
  need(daysPerWeek, 'daysPerWeek', { min: 0.5, max: 7 });
  need(monthsWorked, 'monthsWorked', { max: 12 });
  need(daysTaken, 'daysTaken', { max: 366 });
  need(hoursWorked, 'hoursWorked', { max: 10000 });
  need(hourlyPay, 'hourlyPay', { max: 1e6 });
  need(salary, 'salary', { max: RL_MONEY_MAX });
  need(absences, 'absences', { max: 366, integer: true });
  need(months, 'months', { max: 12, integer: true });
  need(extraDays, 'extraDays', { max: 30, integer: true });
  oneOf(bonus, ['third', 'none', 'custom'], 'bonus');
  need(bonusPct, 'bonusPct', { max: 100 });

  const empty = { pay: null, days: null, dayPay: null, entitlement: null, accrued: null, untaken: null, hours: null, exactHours: null, holidayPay: null, bonusAmount: null, abonoDays: null, abonoPay: null, twelfths: null, fullDays: null, basis: null };
  if (module.startsWith('uk')) {
    const entitlement = Math.min(UK_CAP_DAYS, round(UK_WEEKS * daysPerWeek, 6));
    const dayPay = weekPay / daysPerWeek;
    if (module === 'ukIrregular') {
      const exactHours = round(hoursWorked * UK_IRREGULAR, 4);
      const hours = ukIrregularHours(hoursWorked);
      return {
        values: { ...empty, pay: cents(hours * hourlyPay), hours, exactHours, basis: 'ukIrregular' },
        assumptions: ['12.07% of the hours worked in the pay period, rounded to the nearest hour (0.5 or more up), valued at the average hourly pay entered.'],
      };
    }
    if (module === 'ukLeaving') {
      const accrued = round(entitlement * monthsWorked / 12, 4);
      const untaken = round(Math.max(0, accrued - daysTaken), 4);
      return {
        values: { ...empty, pay: cents(untaken * dayPay), entitlement: round(entitlement, 2), accrued, untaken, days: untaken, dayPay: cents(dayPay), basis: daysTaken > accrued ? 'ukOvertaken' : 'ukLeaving' },
        assumptions: ['Leave builds up at 1/12 of the yearly entitlement a month; part days are not rounded.', 'A day\'s pay = a week\'s pay / days worked a week.'],
      };
    }
    return {
      values: { ...empty, pay: cents(entitlement * dayPay), entitlement: round(entitlement, 2), days: round(entitlement, 2), dayPay: cents(dayPay), basis: entitlement >= UK_CAP_DAYS ? 'ukCapped' : 'ukYear' },
      assumptions: ['A day\'s pay = a week\'s pay / days worked a week.'],
    };
  }

  const fullDays = cltDays(absences);
  const twelfths = module === 'brProp' ? cltTwelfths(months, extraDays) : 12;
  const days = round(fullDays * twelfths / 12, 4);
  const dayPay = salary / 30;
  const sellDays = module === 'brFull' && abono ? round(fullDays / 3, 4) : 0;
  const takenDays = round(days - sellDays, 4);
  const holidayPay = cents(takenDays * dayPay);
  const abonoPay = cents(sellDays * dayPay);
  const rate = bonus === 'third' ? 1 / 3 : bonus === 'none' ? 0 : bonusPct / 100;
  const bonusBase = takenDays + (bonusOnAbono ? sellDays : 0);
  const bonusAmount = cents(bonusBase * dayPay * rate);
  let basis = module === 'brProp' ? 'brProp' : 'brFull';
  if (fullDays === 0) basis = 'brNone';
  return {
    values: {
      ...empty,
      pay: cents(holidayPay + abonoPay + bonusAmount),
      days,
      dayPay: cents(dayPay),
      holidayPay,
      bonusAmount,
      abonoDays: module === 'brFull' ? sellDays : null,
      abonoPay: module === 'brFull' ? abonoPay : null,
      twelfths: module === 'brProp' ? twelfths : null,
      fullDays,
      basis,
    },
    assumptions: ['A day\'s pay = monthly salary / 30.', 'The bonus rate is the one chosen in the form.'],
  };
}

// ---- RL005 Severance pay (France and Spain) ---------------------------------------------------

export const FR_MIN_MONTHS = 8;
export const FR_FIRST_YEARS = 10;
export const ES_RULES = {
  esObjective: { days: 20, capMonths: 12 },
  esUnfair: { days: 33, capMonths: 24 },
  esFixedTerm: { days: 12, capMonths: null },
};

export function frSeverance(ref, serviceYears) {
  const first = Math.min(serviceYears, FR_FIRST_YEARS);
  const beyond = Math.max(0, serviceYears - FR_FIRST_YEARS);
  return ref / 4 * first + ref / 3 * beyond;
}

export function rlSeverance({ module = 'fr', years = 0, months = 0, avg12 = 0, avg3 = 0, misconduct = false, annualSalary = 0, yearDays = 365 }) {
  oneOf(module, ['fr', 'esObjective', 'esUnfair', 'esFixedTerm'], 'module');
  need(years, 'years', { max: 60, integer: true });
  need(months, 'months', { max: 11, integer: true });
  need(avg12, 'avg12', { max: 1e7 });
  need(avg3, 'avg3', { max: 1e7 });
  need(annualSalary, 'annualSalary', { max: 1e8 });
  need(yearDays, 'yearDays', { min: 360, max: 366, integer: true });
  const serviceYears = years + months / 12;
  const totalMonths = years * 12 + months;
  const none = { daily: null, perYearDays: null, uncapped: null, cap: null, capped: null, reference: null, perYear: null };

  if (module === 'fr') {
    const reference = Math.max(avg12, avg3);
    let basis = 'frDismissal';
    let amount = 0;
    if (misconduct) basis = 'frMisconduct';
    else if (totalMonths < FR_MIN_MONTHS) basis = 'frTooShort';
    else amount = cents(frSeverance(reference, serviceYears));
    return {
      values: { ...none, amount, basis, serviceYears: round(serviceYears, 4), reference: cents(reference), perYear: cents(reference / 4), perYearBeyond: cents(reference / 3), referenceFrom: avg12 >= avg3 ? 'ref12' : 'ref3' },
      assumptions: ['Incomplete years count by complete months.', 'Reference salary: the higher of the two monthly averages entered.'],
    };
  }
  const R = ES_RULES[module];
  const daily = annualSalary / yearDays;
  const uncapped = daily * R.days * serviceYears;
  const cap = R.capMonths === null ? null : annualSalary / 12 * R.capMonths;
  const capped = cap !== null && uncapped > cap;
  return {
    values: {
      ...none,
      amount: cents(capped ? cap : uncapped),
      basis: module,
      serviceYears: round(serviceYears, 4),
      daily: cents(daily),
      perYearDays: R.days,
      uncapped: cents(uncapped),
      cap: cap === null ? null : cents(cap),
      capped: capped ? 'capYes' : 'capNo',
      perYearBeyond: null,
      referenceFrom: null,
    },
    assumptions: ['Daily salary = yearly salary / days of the year entered; a monthly payment = yearly salary / 12.', 'Periods under a year count by months.'],
  };
}

// ---- RL006 DSR on overtime (Brazil) -------------------------------------------------------------

export const DSR_DOUBLE = 1.0; // Lei 605/1949, art. 9: paid double.

export function rlDsr({ salary, divisor = 220, hours50 = 0, premiumPct = 50, hours100 = 0, workingDays, restDays, habitual = true }) {
  need(salary, 'salary', { max: RL_MONEY_MAX });
  need(divisor, 'divisor', { min: 1, max: 400 });
  need(hours50, 'hours50', { max: 744 });
  need(premiumPct, 'premiumPct', { max: 300 });
  need(hours100, 'hours100', { max: 744 });
  need(workingDays, 'workingDays', { min: 1, max: 31, integer: true });
  need(restDays, 'restDays', { max: 31, integer: true });
  const hourly = salary / divisor;
  const overtime50 = hours50 * hourly * (1 + premiumPct / 100);
  const overtime100 = hours100 * hourly * (1 + DSR_DOUBLE);
  const overtime = overtime50 + overtime100;
  const dsr = habitual ? overtime / workingDays * restDays : 0;
  return {
    values: {
      total: cents(overtime + dsr),
      hourly: cents(hourly),
      overtime50: cents(overtime50),
      overtime100: cents(overtime100),
      overtime: cents(overtime),
      dsr: cents(dsr),
      dsrStatus: habitual ? 'dsrYes' : 'dsrNo',
      withSalary: cents(salary + overtime + dsr),
    },
    assumptions: ['DSR on overtime = overtime pay of the month / working days x Sundays and holidays, with the counts entered.'],
  };
}

// ---- RL007 Poland pension indexation ---------------------------------------------------------------

export const PL_INDEX_2026 = 1.053;
export const PL_MIN_PENSION_2026 = 1978.49;

export function rlPlPension({ gross, granted = 'byFeb', guarantee = false }) {
  need(gross, 'gross', { max: 1e6 });
  oneOf(granted, ['byFeb', 'fromMarch'], 'granted');
  const indexed = granted === 'byFeb';
  const afterIndex = indexed ? cents(gross * PL_INDEX_2026) : cents(gross);
  const raised = guarantee && afterIndex < PL_MIN_PENSION_2026;
  const pension = raised ? PL_MIN_PENSION_2026 : afterIndex;
  return {
    values: {
      pension,
      afterIndex,
      increase: cents(pension - gross),
      indexPct: indexed ? 105.3 : 100,
      status: !indexed ? 'notIndexed' : raised ? 'raisedToMinimum' : 'indexed',
      minimum: PL_MIN_PENSION_2026,
    },
    assumptions: ['Percentage indexation of the gross pension from 1 March 2026.'],
  };
}

// ---- RL008 PPK (Poland) -------------------------------------------------------------------------

export function rlPpk({ salary, employeePct, employeeExtraPct = 0, employerPct, employerExtraPct = 0, pitPct = 0, welcome = 0, annual = 0, annualEligible = false, returnPct = 0, years = 0 }) {
  need(salary, 'salary', { max: 1e7 });
  need(employeePct, 'employeePct', { max: 10 });
  need(employeeExtraPct, 'employeeExtraPct', { max: 10 });
  need(employerPct, 'employerPct', { max: 10 });
  need(employerExtraPct, 'employerExtraPct', { max: 10 });
  need(pitPct, 'pitPct', { max: 100 });
  need(welcome, 'welcome', { max: 1e5 });
  need(annual, 'annual', { max: 1e5 });
  need(returnPct, 'returnPct', { max: RL_RETURN_MAX });
  need(years, 'years', { min: 1, max: RL_YEARS_MAX, integer: true });
  const employee = cents(salary * (employeePct + employeeExtraPct) / 100);
  const employer = cents(salary * (employerPct + employerExtraPct) / 100);
  const monthly = cents(employee + employer);
  const pit = cents(employer * pitPct / 100);
  const state = annualEligible ? annual : 0;
  const r = returnPct / 100;
  const g = (1 + r) ** (1 / 12);
  let b = 0;
  const table = [];
  for (let y = 1; y <= years; y += 1) {
    for (let m = 1; m <= 12; m += 1) b = b * g + monthly;
    if (y === 1) b += welcome;
    b += state;
    // fromYou, for the chart: your own contributions within what was paid in so far.
    table.push({ year: y, paidIn: cents(monthly * 12 * y + welcome + state * y), balance: cents(b), fromYou: cents(employee * 12 * y) });
  }
  return {
    values: {
      monthly,
      employee,
      employer,
      pit,
      employeeCost: cents(employee + pit),
      yearly: cents(monthly * 12),
      firstYearState: cents(welcome + state),
      projected: cents(b),
      paidIn: cents(monthly * 12 * years + welcome + state * years),
      first: { year: 0, paidIn: 0, balance: 0, fromYou: 0 },
      table,
    },
    assumptions: ['Every rate and amount is the one entered; contributions at each month end, the welcome payment once in the first year, the annual payment at each year end; the return is an assumption.'],
  };
}

export const ENGINES = {
  EVERYDAY: { rl13thMonth, rlInss, rlSeguro, rlVacationPay, rlSeverance, rlDsr, rlPlPension, rlPpk },
};
