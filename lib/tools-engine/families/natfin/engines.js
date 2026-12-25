// Family natfin: engine functions (owned by its builder).
//
// National savings products and one national admission score, each on the
// reader's own figures: US savings bonds (Series I and EE), the Indian Public
// Provident Fund and the Polish secondary school admission points. Rates are
// always inputs; the dated defaults live in tools.js. Pure functions; every
// input is checked here as well as by the form schema.
//
// US savings bonds (TreasuryDirect, I bonds, I bond interest rates and EE
// bonds pages, read on 2026-12-19): interest is earned monthly and compounded
// semiannually. I bond composite rate = fixed + 2 x semiannual inflation +
// fixed x semiannual inflation, rounded to 4 decimals and never below zero.
// A bond can be cashed after 12 months; before 5 years the last 3 months of
// interest are lost. An EE bond bought now earns a fixed rate and is
// guaranteed to double in value at 20 years; both earn interest for 30 years.
//
// Public Provident Fund (Public Provident Fund Scheme, 2019, G.S.R. 915(E);
// Department of Posts S.B. Order 08/2020; India Post and SBI PPF pages, read
// on 2026-12-19): deposits of 500 to 1,50,000 a financial year; interest for
// each month on the lowest balance between the close of the 5th and the end
// of the month, credited at the end of the financial year (31 March); the
// account matures 15 years after the end of the year of opening and can be
// extended in blocks of 5 years, with or without deposits.
//
// Indian loan instalment (EMI): the reducing balance formula Indian lenders
// use. Indian fixed deposit (FD): interest compounded on completed quarters;
// a broken period earns simple interest on the accumulated amount; a monthly
// payout is the quarterly interest at its discounted value (Canara, TJSB),
// P x r / (12 + r) in the TJSB text. Bank pages (TJSB, AU, Canara) read on 2026-12-25.
//
// Polish secondary school admission points (Rozporządzenie Ministra Edukacji
// z dnia 3 kwietnia 2025 r., Dz.U. 2025 poz. 464, paragraphs 3 to 8, text read
// through the ISAP API, api.sejm.gov.pl, on 2026-12-19; the amendment Dz.U. 2026 poz. 1008
// does not change the points): exam percent x 0.35 for Polish and maths, x 0.3
// for the foreign language; grades 18, 17, 14, 8, 2; distinction 7 points;
// volunteering 3 points; contests up to 18 points.

import { EngineInputError, round } from '../../core.js';
import { MONEY_MAX } from '../money-max.js';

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

// ---- NF001 US savings bonds, Series I and EE --------------------------------

export const BOND_MIN_MONTHS = 12;
export const BOND_PENALTY_BEFORE = 60;
export const BOND_PENALTY_MONTHS = 3;
export const BOND_MAX_MONTHS = 360;
export const EE_DOUBLE_MONTHS = 240;

// I bond composite rate (decimal): fixed + 2 x inflation + fixed x inflation,
// rounded to 4 decimals (TreasuryDirect: 0.0550856 becomes 0.0551), floor 0.
export function iBondComposite(fixedPct, semiInflationPct) {
  const f = fixedPct / 100;
  const i = semiInflationPct / 100;
  return Math.max(0, round(f + 2 * i + f * i, 4));
}

// Value after m months at a yearly rate r compounded every 6 months, with the
// months inside a period growing at the same semiannual factor.
const grow = (p, r, m) => p * (1 + r / 2) ** (m / 6);

// Value of an EE bond after m months, with the doubling at 20 years.
function eeValue(p, r, m) {
  if (m < EE_DOUBLE_MONTHS) return grow(p, r, m);
  const at20 = Math.max(grow(p, r, EE_DOUBLE_MONTHS), 2 * p);
  return grow(at20, r, m - EE_DOUBLE_MONTHS);
}

export function nfSavingsBond({ series = 'I', amount, months, fixedPct = 0, inflationPct = 0, eeRatePct = 0 }) {
  oneOf(series, ['I', 'EE'], 'series');
  need(amount, 'amount', { min: 25, max: 1e7 });
  need(months, 'months', { min: BOND_MIN_MONTHS, max: BOND_MAX_MONTHS, integer: true });
  need(fixedPct, 'fixedPct', { max: 20 });
  need(inflationPct, 'inflationPct', { min: -20, max: 20 });
  need(eeRatePct, 'eeRatePct', { max: 20 });
  const isI = series === 'I';
  const rate = isI ? iBondComposite(fixedPct, inflationPct) : eeRatePct / 100;
  const valueAt = (m) => (isI ? grow(amount, rate, m) : eeValue(amount, rate, m));
  // Cashed before 5 years: paid the value of 3 months earlier.
  const paidAt = (m) => valueAt(m < BOND_PENALTY_BEFORE ? m - BOND_PENALTY_MONTHS : m);

  const full = round(valueAt(months));
  const value = round(paidAt(months));
  const penalty = months < BOND_PENALTY_BEFORE ? round(full - value) : null;
  const topUp = !isI && months >= EE_DOUBLE_MONTHS ? round(Math.max(0, 2 * amount - grow(amount, rate, EE_DOUBLE_MONTHS))) : null;

  const marks = [];
  for (let m = 12; m < months; m += 12) marks.push(m);
  marks.push(months);
  const table = marks.map((m) => {
    const v = round(valueAt(m));
    const paid = round(paidAt(m));
    return { months: m, value: v, penalty: round(v - paid), paid };
  });

  const assumptions = [
    'Interest is earned monthly and compounded every 6 months; the rate entered stays the same for the whole period.',
    'Cashed before 5 years, the last 3 months of interest are lost; a bond cannot be cashed in its first 12 months.',
  ];
  if (isI) assumptions.push('I bond composite rate = fixed rate + 2 x semiannual inflation rate + fixed rate x semiannual inflation rate, rounded to 4 decimals and never below zero.');
  else assumptions.push('An EE bond is worth at least twice its price at 20 years; after that the same rate is assumed.');
  return {
    values: {
      value,
      interest: round(value - amount),
      penalty,
      ratePct: round(rate * 100, 2),
      effectivePct: round(((1 + rate / 2) ** 2 - 1) * 100, 2),
      annualizedPct: round(((value / amount) ** (12 / months) - 1) * 100, 2),
      topUp: topUp && topUp > 0 ? topUp : null,
      table,
    },
    assumptions,
  };
}

// ---- NF002 Public Provident Fund (India) ------------------------------------

export const PPF_MIN = 500;
export const PPF_MAX = 150000;
export const PPF_TERM = 15;
export const PPF_BLOCK = 5;
export const PPF_MONTHS = ['apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec', 'jan', 'feb', 'mar'];

// Months of a financial year in which a deposit counts towards the lowest
// balance after the 5th: made by the 5th of month k (April = 1) it counts from
// month k, made later from month k + 1.
export const ppfMonthsCounted = (k, byFifth) => 12 - k + (byFifth ? 1 : 0);

export function nfPpf({ deposit, ratePct, pattern = 'lump', month = 'apr', day = 'by5', openingYear = false, extensions = 0, extDeposits = true }) {
  need(deposit, 'deposit', { min: PPF_MIN, max: PPF_MAX });
  need(ratePct, 'ratePct', { max: 30 });
  oneOf(pattern, ['lump', 'monthly'], 'pattern');
  oneOf(month, PPF_MONTHS, 'month');
  oneOf(day, ['by5', 'after5'], 'day');
  need(extensions, 'extensions', { max: 10, integer: true });
  const r = ratePct / 100;
  const byFifth = day === 'by5';
  // Deposit-months a year: what the deposits add to the sum of the monthly
  // lowest balances.
  const depositMonths = pattern === 'lump'
    ? deposit * ppfMonthsCounted(PPF_MONTHS.indexOf(month) + 1, byFifth)
    : (deposit / 12) * Array.from({ length: 12 }, (_, j) => ppfMonthsCounted(j + 1, byFifth)).reduce((a, b) => a + b, 0);

  const baseYears = PPF_TERM + (openingYear ? 1 : 0);
  const years = baseYears + PPF_BLOCK * extensions;
  let balance = 0;
  let deposited = 0;
  let interest = 0;
  let atMaturity = null;
  const table = [];
  for (let y = 1; y <= years; y++) {
    const paid = y <= baseYears || extDeposits ? deposit : 0;
    const counted = paid > 0 ? depositMonths : 0;
    // Interest of the year = rate / 12 x the sum of the 12 monthly lowest balances.
    const yearInterest = (r / 12) * (12 * balance + counted);
    balance += paid + yearInterest;
    deposited += paid;
    interest += yearInterest;
    table.push({ year: y, deposit: paid, interest: round(yearInterest), balance: round(balance) });
    if (y === baseYears) atMaturity = balance;
  }
  const assumptions = [
    'Interest for each month is earned on the lowest balance between the close of the 5th and the end of the month, and added on 31 March.',
    'The rate entered applies to every year; the government sets it each quarter.',
  ];
  if (pattern === 'monthly') assumptions.push('The yearly amount is paid in 12 equal instalments, one each month.');
  if (extensions > 0) assumptions.push(extDeposits ? 'Deposits continue during the 5 year extensions.' : 'No deposits during the 5 year extensions; the balance keeps earning interest.');
  return {
    values: {
      maturity: round(balance),
      deposited: round(deposited),
      interest: round(interest),
      interestPct: deposited > 0 ? round((interest / deposited) * 100, 2) : null,
      years,
      atMaturity: extensions > 0 ? round(atMaturity) : null,
      firstYearInterest: table[0].interest,
      table,
    },
    assumptions,
  };
}

// ---- NF003 Polish secondary school admission points --------------------------

export const E8_GRADE_POINTS = { 6: 18, 5: 17, 4: 14, 3: 8, 2: 2 };
export const E8_EXEMPT_CORE = { 6: 35, 5: 30, 4: 25, 3: 15, 2: 10 };
export const E8_EXEMPT_LANG = { 6: 30, 5: 25, 4: 20, 3: 10, 2: 5 };
export const E8_DISTINCTION = 7;
export const E8_VOLUNTEERING = 3;
export const E8_CONTEST_MAX = 18;
export const E8_MAX = 200;
const GRADES = ['6', '5', '4', '3', '2'];

export function nfE8Points({ examMode = 'results', polishPct = 0, mathsPct = 0, langPct = 0, gradePolish, gradeMaths, gradeSubject1, gradeSubject2, gradeLanguage = '5', distinction = false, volunteering = false, contestPoints = 0 }) {
  oneOf(examMode, ['results', 'exempt'], 'examMode');
  need(polishPct, 'polishPct', { max: 100 });
  need(mathsPct, 'mathsPct', { max: 100 });
  need(langPct, 'langPct', { max: 100 });
  for (const [k, v] of Object.entries({ gradePolish, gradeMaths, gradeSubject1, gradeSubject2, gradeLanguage })) oneOf(v, GRADES, k);
  need(contestPoints, 'contestPoints', { max: E8_CONTEST_MAX });

  const exempt = examMode === 'exempt';
  const exam = exempt
    ? [['polish', E8_EXEMPT_CORE[gradePolish]], ['maths', E8_EXEMPT_CORE[gradeMaths]], ['language', E8_EXEMPT_LANG[gradeLanguage]]]
    : [['polish', polishPct * 0.35], ['maths', mathsPct * 0.35], ['language', langPct * 0.3]];
  const grades = [['gPolish', gradePolish], ['gMaths', gradeMaths], ['gSubject1', gradeSubject1], ['gSubject2', gradeSubject2]].map(([k, g]) => [k, E8_GRADE_POINTS[g]]);
  const examPoints = round(exam.reduce((s, [, p]) => s + p, 0), 2);
  const gradePoints = grades.reduce((s, [, p]) => s + p, 0);
  const extra = (distinction ? E8_DISTINCTION : 0) + (volunteering ? E8_VOLUNTEERING : 0) + contestPoints;
  const total = round(examPoints + gradePoints + extra, 2);
  const table = [
    ...exam.map(([k, p]) => ({ part: k, points: round(p, 2) })),
    ...grades.map(([k, p]) => ({ part: k, points: p })),
    { part: 'distinction', points: distinction ? E8_DISTINCTION : 0 },
    { part: 'volunteering', points: volunteering ? E8_VOLUNTEERING : 0 },
    { part: 'contests', points: round(contestPoints, 2) },
  ];
  return {
    values: {
      total,
      examPoints,
      gradePoints,
      extraPoints: round(extra, 2),
      max: E8_MAX,
      sharePct: round((total / E8_MAX) * 100, 1),
      missing: round(E8_MAX - total, 2),
      table,
    },
    assumptions: [
      exempt
        ? 'Exempt from the exam: the certificate grades in Polish, maths and the foreign language are converted instead (35, 30, 25, 15, 10 and 30, 25, 20, 10, 5 points).'
        : 'Exam results in percent: Polish and maths x 0.35, the foreign language x 0.3.',
      'Certificate grades in Polish, maths and the two subjects the school counts: 18, 17, 14, 8 and 2 points for grades 6 to 2.',
      'Contest points are entered as a total, capped at 18 by the regulation.',
    ],
  };
}

// ---- NF004 EMI of a loan in India ---------------------------------------------

const LAKH = 100000;
export const EMI_MAX_MONTHS = 480;

const annuity = (p, r, n) => (r === 0 ? p / n : (p * r) / -Math.expm1(-n * Math.log1p(r)));

export function nfEmi({ amount, ratePct, years = 0, months = 0, feePct = 0 }) {
  need(amount, 'amount', { max: MONEY_MAX });
  if (amount <= 0) throw new EngineInputError('below_min', 'amount');
  need(ratePct, 'ratePct', { max: 60 });
  need(years, 'years', { max: 40, integer: true });
  need(months, 'months', { max: 11, integer: true });
  need(feePct, 'feePct', { max: 10 });
  const n = years * 12 + months;
  if (n < 1) throw new EngineInputError('below_min', 'months');
  if (n > EMI_MAX_MONTHS) throw new EngineInputError('above_max', 'months');
  const r = ratePct / 1200;
  const emi = annuity(amount, r, n);
  const interest = emi * n - amount;
  const yearly = [];
  let balance = amount;
  for (let done = 0; done < n;) {
    let principal = 0, paidInterest = 0;
    for (let k = 0; k < 12 && done < n; k += 1) {
      done += 1;
      const i = balance * r;
      const part = done === n ? balance : emi - i; // the last EMI clears the loan
      balance -= part; principal += part; paidInterest += i;
    }
    yearly.push({ year: yearly.length + 1, principal: round(principal), interest: round(paidInterest), balance: round(balance) });
  }
  const fee = (amount * feePct) / 100;
  return {
    values: {
      emi: round(emi), interest: round(interest), total: round(amount + interest),
      interestPct: round((interest / amount) * 100, 1), perLakh: round(annuity(LAKH, r, n)), instalments: n,
      fee: feePct > 0 ? round(fee) : null, totalWithFee: feePct > 0 ? round(amount + interest + fee) : null,
      yearly, balanceBars: yearly.map((y) => ({ label: String(y.year), value: y.balance })),
    },
    assumptions: ['The rate stays the same for the whole tenure and each EMI is paid at the end of the month.'],
  };
}

// ---- NF005 Fixed deposit (FD) in India ----------------------------------------

export const FD_MAX_YEARS = 10;

// Deposit plus interest after whole months and extra days. Cumulative: completed
// quarters compound, the rest is simple interest on the accumulated amount.
// Payouts: the deposit does not grow, the interest is paid out.
function fdInterest(p, r, payout, m, d) {
  if (payout === 'cumulative') {
    const quarters = Math.floor(m / 3);
    return p * (1 + r / 4) ** quarters * (1 + r * ((m % 3) / 12 + d / 365)) - p;
  }
  const days = p * r * (d / 365);
  if (payout === 'quarterly') return (p * r * m) / 12 + days;
  return ((p * r) / (12 + r)) * m + days;
}

export function nfFd({ deposit, ratePct, extraPct = 0, years = 0, months = 0, days = 0, payout = 'cumulative' }) {
  need(deposit, 'deposit', { max: MONEY_MAX });
  if (deposit <= 0) throw new EngineInputError('below_min', 'deposit');
  need(ratePct, 'ratePct', { max: 20 });
  need(extraPct, 'extraPct', { max: 2 });
  need(years, 'years', { max: FD_MAX_YEARS, integer: true });
  need(months, 'months', { max: 11, integer: true });
  need(days, 'days', { max: 30, integer: true });
  oneOf(payout, ['cumulative', 'quarterly', 'monthly'], 'payout');
  const m = years * 12 + months;
  if (m === 0 && days < 7) throw new EngineInputError('below_min', 'days');
  if (m > FD_MAX_YEARS * 12 || (m === FD_MAX_YEARS * 12 && days > 0)) throw new EngineInputError('above_max', 'years');
  const usedPct = ratePct + extraPct;
  const r = usedPct / 100;
  const interest = fdInterest(deposit, r, payout, m, days);
  const term = m / 12 + days / 365;
  const row = (after, i) => ({ after, interest: round(i), value: round(deposit + i) });
  const rows = [];
  for (let y = 1; y * 12 < m || (y * 12 === m && days > 0); y += 1) rows.push(row(`${y} ${y === 1 ? 'year' : 'years'}`, fdInterest(deposit, r, payout, y * 12, 0)));
  rows.push(row('Maturity', interest));
  const assumptions = [];
  if (payout === 'cumulative') assumptions.push('Interest is compounded on completed quarters; the months and days left over earn simple interest on the accumulated amount.');
  if (payout === 'quarterly') assumptions.push('Interest is paid out every quarter, so it does not compound.');
  if (payout === 'monthly') assumptions.push('Interest is paid out every month at its discounted value, slightly less than a third of the quarterly interest.');
  if (months % 3 || days) assumptions.push('A left over month counts as one twelfth of a year and a left over day as 1/365; a bank may count the actual days.');
  return {
    values: {
      total: round(deposit + interest), interest: round(interest),
      // Only when the tenure holds at least one full period.
      payoutEach: payout === 'quarterly' && m >= 3 ? round((deposit * r) / 4) : payout === 'monthly' && m >= 1 ? round((deposit * r) / (12 + r)) : null,
      usedPct: round(usedPct, 2),
      yieldPct: payout === 'cumulative' && m >= 12 ? round(((1 + interest / deposit) ** (1 / term) - 1) * 100, 2) : null,
      simplePct: round((interest / deposit / term) * 100, 2),
      rows,
    },
    assumptions,
  };
}

export const ENGINES = { EVERYDAY: { nfSavingsBond, nfPpf, nfE8Points, nfEmi, nfFd } };
