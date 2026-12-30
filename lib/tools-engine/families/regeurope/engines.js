// Family regeurope: engine functions (owned by its builder).
//
// Regulated rules of Germany, the EU, France, Spain and the UK, each read on
// an official page on 19 December 2026 (sources in tools.js): the German
// commuting allowance, company car benefit, parental benefit, statutory and
// survivor pensions and trade tax, EU rail delay compensation, rental deposit
// deadlines, the GOV.UK international driving permit table and the GOV.UK
// rules for bringing a pet into Great Britain. A value the official page did
// not confirm on that date is the reader's input, never a constant here. Pure
// functions; every input is checked here.

import { EngineInputError, round } from '../../core.js';
import { IDP_ROWS, IDP_UNCERTAIN } from './idp-data.js';
import { lohnsteuer2026 } from './lohnsteuer2026.js';
import { retirementAge } from '../../engines/batch12.js';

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

export const RE_MONEY_MAX = 1e9;

// ---- Dates (UTC day numbers) ----------------------------------------------------------

const DAY = 86400000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isoDate = (v, field) => {
  if (typeof v !== 'string' || !DATE_RE.test(v) || Number.isNaN(Date.parse(`${v}T00:00:00Z`))) throw err('invalid_date', field);
  return v;
};
const dayOf = (iso) => Date.parse(`${iso}T00:00:00Z`) / DAY;
const isoOf = (d) => new Date(d * DAY).toISOString().slice(0, 10);
export const reAddDays = (iso, n) => isoOf(dayOf(iso) + n);
// Calendar months, day for day; a day the target month lacks becomes its last day
// (31 January + 1 month = 28 or 29 February).
export function reAddMonths(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = (m - 1) + n;
  const ty = y + Math.floor(t / 12);
  const tm = ((t % 12) + 12) % 12;
  const last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
  return new Date(Date.UTC(ty, tm, Math.min(d, last))).toISOString().slice(0, 10);
}
const minutesOf = (dt, field) => {
  if (typeof dt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(dt)) throw err('invalid_datetime', field);
  const t = Date.parse(`${dt}:00Z`);
  if (Number.isNaN(t)) throw err('invalid_datetime', field);
  return t / 60000;
};
const dtText = (min) => {
  const s = new Date(min * 60000).toISOString();
  return `${s.slice(0, 10)} ${s.slice(11, 16)}`;
};

// ---- 1. Germany: Entfernungspauschale (§ 9 (1) Satz 3 Nr. 4 EStG) ---------------------------

export const DE_KM_RATE = 0.38; // EUR per full km of distance and working day (current text, read 2026-12-19)
export const DE_COMMUTE_CAP = 4500; // EUR a calendar year, not for an own or provided car

export function reCommuterAllowance(input) {
  const km = need(input.distanceKm, 'distanceKm', { min: 0, max: 1000 });
  const days = need(input.days, 'days', { min: 0, max: 366, int: true });
  const mode = pick(input.mode, ['car', 'other', 'flight', 'shuttle'], 'mode');
  const lumpSum = need(input.lumpSum, 'lumpSum', { min: 0, max: 100000 });
  const otherCosts = need(input.otherCosts ?? 0, 'otherCosts', { min: 0, max: RE_MONEY_MAX });
  const fullKm = Math.floor(km);
  const uncapped = m2(fullKm * days * DE_KM_RATE);
  let allowance = uncapped;
  let rule = 'car';
  if (mode === 'flight') { allowance = 0; rule = 'flight'; }
  else if (mode === 'shuttle') { allowance = 0; rule = 'shuttle'; }
  else if (mode === 'other') { allowance = Math.min(uncapped, DE_COMMUTE_CAP); rule = uncapped > DE_COMMUTE_CAP ? 'capped' : 'belowCap'; }
  const expenses = m2(allowance + otherCosts);
  return {
    values: {
      allowance: m2(allowance), fullKm, days, rate: DE_KM_RATE, uncapped: mode === 'flight' || mode === 'shuttle' ? 0 : uncapped,
      rule, expenses, aboveLumpSum: m2(Math.max(0, expenses - lumpSum)), lumpSum,
      perDay: m2(fullKm * DE_KM_RATE * (mode === 'flight' || mode === 'shuttle' ? 0 : 1)),
    },
  };
}

// ---- 2. Germany: company car, 1% rule (§ 6 (1) Nr. 4 Satz 2 EStG) ---------------------------------

export const DE_EV_QUARTER_MAX_PRICE = 100000;

// Share of the list price the 1% rule uses, by the date the car was acquired or
// first provided (§ 6 (1) Nr. 4 Satz 2 Nr. 1 to 5, read 2026-12-19).
export function reCarShare({ drive, provided, listPrice, co2, rangeKm, emog }) {
  const y = Number(provided.slice(0, 4));
  if (drive === 'combustion') return { share: 1, rule: 'full' };
  if (provided < '2019-01-01') return { share: 1, rule: 'nr1' };
  if (provided > '2030-12-31') return { share: 1, rule: 'after2030' };
  if (drive === 'ev' && listPrice <= DE_EV_QUARTER_MAX_PRICE) return { share: 0.25, rule: 'nr3' };
  // An electric car above the price limit, or a hybrid: the half rules.
  if (y <= 2021) return drive === 'ev' || emog ? { share: 0.5, rule: 'nr2' } : { share: 1, rule: 'nr2No' };
  const minRange = y <= 2024 ? 60 : 80;
  const half = drive === 'ev' || co2 <= 50 || rangeKm >= minRange;
  if (y <= 2024) return half ? { share: 0.5, rule: 'nr4' } : { share: 1, rule: 'nr4No' };
  return half ? { share: 0.5, rule: 'nr5' } : { share: 1, rule: 'nr5No' };
}

export function reCompanyCar(input) {
  const listPrice = need(input.listPrice, 'listPrice', { min: 1000, max: 10000000 });
  const drive = pick(input.drive, ['combustion', 'ev', 'phev'], 'drive');
  const provided = isoDate(input.provided, 'provided');
  const co2 = need(input.co2 ?? 0, 'co2', { min: 0, max: 500 });
  const rangeKm = need(input.rangeKm ?? 0, 'rangeKm', { min: 0, max: 2000 });
  const commuteKm = need(input.commuteKm ?? 0, 'commuteKm', { min: 0, max: 1000, int: true });
  const commuteRatePct = need(input.commuteRatePct ?? 0, 'commuteRatePct', { min: 0, max: 1 });
  const { share, rule } = reCarShare({ drive, provided, listPrice, co2, rangeKm, emog: !!input.emog });
  const basePrice = listPrice * share;
  const base = m2(basePrice * 0.01);
  const commute = m2(basePrice * commuteRatePct / 100 * commuteKm);
  const monthly = m2(base + commute);
  return {
    values: {
      monthly, base, commute, yearly: m2(monthly * 12), sharePct: share * 100, basePrice: m2(basePrice), rule,
      fullRule: m2(listPrice * 0.01), saving: m2(listPrice * 0.01 - base),
    },
  };
}

// ---- 3. Germany: Basiselterngeld (§ 2 BEEG) ----------------------------------------------------------

export const EG_MAX = 1800;
export const EG_MIN = 300;

// Replacement rate in percent: 67%, plus 0.1 point for each 2 EUR below 1,000
// (up to 100%), minus 0.1 point for each 2 EUR above 1,200 (down to 65%).
// steps: 'full' counts full 2 EUR steps, 'started' counts a started step too.
export function reElterngeldPct(netto, steps = 'full') {
  const count = (gap) => (steps === 'started' ? Math.ceil(gap / 2) : Math.floor(gap / 2));
  let tenths = 670;
  if (netto < 1000) tenths = Math.min(1000, 670 + count(1000 - netto));
  else if (netto > 1200) tenths = Math.max(650, 670 - count(netto - 1200));
  return tenths / 10;
}

// Elterngeld net income from gross pay (§§ 2c, 2e and 2f BEEG, read on 27
// December 2026), for births in 2027: the average monthly gross pay of the 12
// months before the birth, minus a twelfth of the employee lump sum (1,230
// EUR a year, the 2026 amount of § 9a sentence 1 no. 1 a EStG), minus the
// wage tax, solidarity surcharge and 8% church tax of the 2026 wage tax plan
// (with the Vorsorgepauschale parts a to c and e only, and no care surcharge
// for the childless, no child reductions and no Saxony rate), minus 9% for
// health and care, 10% for pension and 2% for unemployment insurance of the
// gross pay, each only when compulsorily insured. Amounts in cents.
export const EG_LUMP_YEAR = 1230;
// Up to 2,000 EUR a month: minijobs (§§ 8, 8a SGB IV) and the transition range
// (§ 20 (2) SGB IV, 603.01 to 2,000 EUR in 2026) have another base for the
// social deductions (§ 2f (2) BEEG), not modelled, so the gross mode starts above.
export const EG_GROSS_FROM = 2000;
export const EG_FLAT_PCT = { health: 9, pension: 10, work: 2 };
export const EG_CHURCH_PCT = 8;
export const EG_TAX_CLASSES = ['I', 'II', 'III', 'IV', 'V'];
export function reElterngeldNetto(input) {
  const gross = need(input.gross, 'gross', { min: 0, max: 1000000 });
  if (gross <= EG_GROSS_FROM) throw err('below_min', 'gross');
  const taxClass = pick(input.taxClass, EG_TAX_CLASSES, 'taxClass');
  const church = pick(input.church, ['no', 'yes'], 'church');
  const health = pick(input.health, ['compulsory', 'voluntary', 'private'], 'health');
  const pension = pick(input.pension, ['yes', 'no'], 'pension');
  const work = pick(input.work, ['yes', 'no'], 'work');
  const stkl = EG_TAX_CLASSES.indexOf(taxClass) + 1;
  const factor = stkl === 4 ? need(input.factor ?? 1, 'factor', { min: 0.001, max: 1 }) : 1;
  const kids = stkl <= 4 ? need(input.kids ?? 0, 'kids', { min: 0, max: 20 }) : 0;
  if (Math.round(kids * 2) !== kids * 2) throw err('invalid_option', 'kids');
  const kvz = health === 'private' ? 0 : need(input.kvz ?? 0, 'kvz', { min: 0, max: 10 });
  const cents = Math.round(gross * 100);
  const tax = lohnsteuer2026({
    LZZ: 2, RE4: cents, STKL: stkl, ZKF: kids, af: factor < 1 ? 1 : 0, f: factor, R: church === 'yes' ? 1 : 0,
    KRV: pension === 'yes' ? 0 : 1, ALV: work === 'yes' ? 0 : 1, PKV: health === 'private' ? 1 : 0, PKPV: 0, PKPVAGZ: 0,
    KVZ: kvz, PVS: 0, PVZ: 0, PVA: 0,
  });
  const churchCents = church === 'yes' ? Math.floor(tax.BK * EG_CHURCH_PCT / 100) : 0;
  const flatPct = (health === 'compulsory' ? EG_FLAT_PCT.health : 0) + (pension === 'yes' ? EG_FLAT_PCT.pension : 0) + (work === 'yes' ? EG_FLAT_PCT.work : 0);
  const socialCents = Math.round(cents * flatPct / 100);
  const lumpCents = Math.min(cents, EG_LUMP_YEAR * 100 / 12);
  const nettoCents = Math.max(0, cents - lumpCents - tax.LSTLZZ - tax.SOLZLZZ - churchCents - socialCents);
  return {
    netto: nettoCents / 100, lump: lumpCents / 100, incomeTax: tax.LSTLZZ / 100, soli: tax.SOLZLZZ / 100,
    churchTax: churchCents / 100, social: socialCents / 100, flatPct,
  };
}

// ElterngeldPlus (§ 4a (2) BEEG): at most half the Basiselterngeld without
// income after the birth, with the 300 EUR minimum halved: 150 to 900 EUR.
// The month plan (§§ 4, 4b and 4c BEEG): together 12 months of Basiselterngeld
// plus 2 partner months, one Basiselterngeld month = two ElterngeldPlus
// months, at most 12 Basiselterngeld months for one parent (14 for a single
// parent), at least 2 months for each parent who claims, and 2 to 4
// partnership bonus months of ElterngeldPlus each, outside these counts.
export function reElterngeldPlan({ single, basisMonths, plusMonths, otherBasis, otherPlus, bonus }) {
  const alone = single === 'single';
  const own = basisMonths + plusMonths / 2;
  const other = alone ? 0 : otherBasis + otherPlus / 2;
  const months = basisMonths + plusMonths + bonus;
  const otherMonths = alone ? 0 : otherBasis + otherPlus + bonus;
  let plan = 'ok';
  if (months < 2 || (otherMonths > 0 && otherMonths < 2)) plan = 'tooFew';
  else if (own > (alone ? 14 : 12) || other > 12) plan = 'ownCap';
  else if (own + other > 14) plan = 'jointCap';
  return { plan, months, used: own + other };
}

export function reParentalBenefit(input) {
  const mode = pick(input.mode || 'netto', ['netto', 'gross'], 'mode');
  const steps = pick(input.steps || 'full', ['full', 'started'], 'steps');
  let netto;
  let fromGross = null;
  if (mode === 'gross') {
    fromGross = reElterngeldNetto(input);
    netto = fromGross.netto;
  } else netto = need(input.netto, 'netto', { min: 0, max: 100000 });
  const pct = reElterngeldPct(netto, steps);
  const raw = m2(netto * pct / 100);
  let monthly = raw;
  let limit = 'none';
  if (raw > EG_MAX) { monthly = EG_MAX; limit = 'max'; } else if (raw < EG_MIN) { monthly = EG_MIN; limit = 'min'; }
  const plus = m2(monthly / 2);
  const single = pick(input.single || 'couple', ['couple', 'single'], 'single');
  const month = (v, field, max) => need(v ?? 0, field, { min: 0, max, int: true });
  const basisMonths = month(input.basisMonths ?? 12, 'basisMonths', 14);
  const plusMonths = month(input.plusMonths, 'plusMonths', 28);
  const otherBasis = single === 'single' ? 0 : month(input.otherBasis ?? 2, 'otherBasis', 12);
  const otherPlus = single === 'single' ? 0 : month(input.otherPlus, 'otherPlus', 24);
  const bonus = Number(pick(String(input.bonus ?? '0'), ['0', '2', '3', '4'], 'bonus'));
  const p = reElterngeldPlan({ single, basisMonths, plusMonths, otherBasis, otherPlus, bonus });
  const neg = (x) => (x ? -x : 0);
  const breakdown = fromGross ? [
    { item: 'gross', amount: m2(input.gross) },
    { item: 'lump', amount: neg(fromGross.lump) },
    { item: 'incomeTax', amount: neg(fromGross.incomeTax) },
    { item: 'soli', amount: neg(fromGross.soli) },
    ...(input.church === 'yes' ? [{ item: 'churchTax', amount: neg(fromGross.churchTax) }] : []),
    { item: 'social', amount: neg(fromGross.social) },
    { item: 'netto', amount: fromGross.netto },
  ] : [];
  return {
    values: {
      monthly, pct, raw, limit, gap: m2(Math.max(0, netto - monthly)), twelve: m2(monthly * 12),
      derivedNetto: fromGross ? netto : null, plus, planMonths: p.months,
      planTotal: p.plan === 'ok' ? m2(basisMonths * monthly + plusMonths * plus) : null, plan: p.plan, breakdown,
    },
  };
}

// ---- 4. Germany: statutory old age pension (DRV) ---------------------------------------------------------

export const DE_RENTENWERT = { from2026: 42.52, to2026: 40.79 }; // EUR, DRV FAQ Rentenanpassung 2026

// § 77 SGB VI as the Federal Ministry of Labour and Social Affairs states it
// (Informationen zur Rentenberechnung, read on 27 December 2026): 0.3% less
// for each month an old age pension starts before the regular age, 0.5% more
// for each month after it. Used when the start comes from a date of birth.
export const DE_EARLY_PCT = 0.3;
export const DE_LATE_PCT = 0.5;
// The earliest old age pension of the long-term insured (35 years), from 63
// with the reduction (BMAS table of the retirement ages by year of birth).
export const DE_EARLIEST_AGE = 63;
// Contributions of a compulsorily insured pensioner (KVdR) in 2026: half the
// general health rate of 14.6% and half the insurer's additional contribution
// (Federal Ministry of Health, Beiträge), care insurance of 3.6%, plus 0.6
// points if childless (from 23, born from 1940), minus 0.25 points for each
// child under 25 from the second to the fifth, which pensioners pay alone
// (BMG Finanzierung der Pflegeversicherung, BMAS Rentenlexikon), each on the
// pension up to the 2026 ceiling of 5,812.50 EUR a month (SVBezGrV 2026).
export const DE_KV_GENERAL = 14.6;
export const DE_PV_RATE = 3.6;
export const DE_PV_CHILDLESS = 0.6;
export const DE_PV_CHILD_STEP = 0.25;
export const DE_KV_CEILING = 5812.5;

const firstOfMonth = (iso) => `${iso.slice(0, 7)}-01`;
const monthIndex = (iso) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1;
// The first day of the month after an age is completed: an age is completed at
// the end of the day before the birthday (§§ 187 and 188 BGB), so someone born
// on the 1st reaches it in the month before.
const pensionMonthAt = (birth, years) => {
  const [y, m, d] = birth.split('-').map(Number);
  const before = new Date(Date.UTC(y + years, m - 1, d) - DAY);
  return isoOf(Date.UTC(before.getUTCFullYear(), before.getUTCMonth() + 1, 1) / DAY);
};

export function reStatutoryPension(input) {
  const points = need(input.points, 'points', { min: 0, max: 200 });
  const period = pick(input.period, ['from2026', 'to2026'], 'period');
  const ageFrom = pick(input.ageFrom || 'manual', ['manual', 'birth'], 'ageFrom');
  let timing;
  let months;
  let earlyPct;
  let latePct;
  let born = null;
  if (ageFrom === 'birth') {
    const birth = isoDate(input.birth, 'birth');
    const start = firstOfMonth(isoDate(input.start, 'start'));
    const age = retirementAge({ country: 'de', birth }).values;
    const diff = monthIndex(start) - monthIndex(age.pensionFrom);
    timing = diff < 0 ? 'early' : diff > 0 ? 'late' : 'regular';
    months = Math.abs(diff);
    if (months > 120) throw err(diff < 0 ? 'below_min' : 'above_max', 'start');
    earlyPct = DE_EARLY_PCT;
    latePct = DE_LATE_PCT;
    const earliest = pensionMonthAt(birth, DE_EARLIEST_AGE);
    born = {
      regularFrom: age.pensionFrom, regularAge: [age.ageYears, age.ageMonths, 0], startFrom: start, startTiming: timing, startMonths: months,
      earliestFrom: earliest, startCheck: start < earliest ? 'beforeEarliest' : timing === 'early' ? 'earlyOk' : 'regularOrLate',
    };
  } else {
    timing = pick(input.timing, ['regular', 'early', 'late'], 'timing');
    months = need(input.months ?? 0, 'months', { min: 0, max: 120, int: true });
    earlyPct = need(input.earlyPct ?? 0, 'earlyPct', { min: 0, max: 2 });
    latePct = need(input.latePct ?? 0, 'latePct', { min: 0, max: 2 });
  }
  const value = DE_RENTENWERT[period];
  const factor = round(timing === 'early' ? 1 - months * earlyPct / 100 : timing === 'late' ? 1 + months * latePct / 100 : 1, 6);
  if (factor < 0) throw err('above_max', 'months');
  const personal = round(points * factor, 4);
  const monthly = m2(personal * value);
  // Net of health and care insurance for a compulsorily insured pensioner.
  const health = pick(input.health || 'kvdr', ['kvdr', 'other'], 'health');
  let net = { kvShare: null, healthContrib: null, careRate: null, careContrib: null, net: null };
  if (health === 'kvdr') {
    const kvz = need(input.kvz ?? 0, 'kvz', { min: 0, max: 10 });
    const care = pick(input.care || 'parent', ['parent', 'childless'], 'care');
    const under25 = care === 'parent' ? need(input.under25 ?? 0, 'under25', { min: 0, max: 4, int: true }) : 0;
    const base = Math.min(monthly, DE_KV_CEILING);
    const kvShare = round((DE_KV_GENERAL + kvz) / 2, 4);
    const careRate = round(DE_PV_RATE + (care === 'childless' ? DE_PV_CHILDLESS : -DE_PV_CHILD_STEP * under25), 4);
    const healthContrib = m2(base * kvShare / 100);
    const careContrib = m2(base * careRate / 100);
    net = { kvShare, healthContrib, careRate, careContrib, net: m2(monthly - healthContrib - careContrib) };
  }
  return {
    values: {
      monthly, yearly: m2(monthly * 12), value, factor, personal,
      atRegular: m2(points * value), change: m2(monthly - points * value),
      raisePct: round((DE_RENTENWERT.from2026 / DE_RENTENWERT.to2026 - 1) * 100, 2),
      regularFrom: null, regularAge: null, startFrom: null, startTiming: null, startMonths: null, earliestFrom: null, startCheck: null,
      ...born, ...net,
    },
  };
}

// ---- 5. Germany: survivor pension with the income offset (DRV, 1 July 2026 to 30 June 2027) ----------

export const DE_SURVIVOR_ALLOWANCE = 1122.53; // EUR a month
export const DE_SURVIVOR_CHILD = 238.11; // EUR a month per child entitled to an orphan's pension
export const DE_SURVIVOR_OFFSET = 0.4;

// The flat deductions that turn gross income into the counted income
// (§ 18b (5) sentence 1 SGB IV, read on 27 December 2026): 40% of the pay of
// an employee, 27.5% of the pay of a civil servant (and comparable pay),
// 39.8% of the profit of the self-employed.
export const DE_18B_PCT = { wages: 40, civil: 27.5, self: 39.8 };

export function reSurvivorPension(input) {
  const basis = pick(input.basis, ['points', 'pension'], 'basis');
  const points = need(input.points ?? 0, 'points', { min: 0, max: 200 });
  const pension = need(input.pension ?? 0, 'pension', { min: 0, max: 100000 });
  const sharePct = need(input.sharePct, 'sharePct', { min: 0, max: 100 });
  const incomeType = pick(input.incomeType || 'net', ['net', 'wages', 'civil', 'self'], 'incomeType');
  let income;
  let counted = null;
  let deductionPct = null;
  if (incomeType === 'net') income = need(input.income, 'income', { min: 0, max: RE_MONEY_MAX });
  else {
    const grossIncome = need(input.grossIncome, 'grossIncome', { min: 0, max: RE_MONEY_MAX });
    deductionPct = DE_18B_PCT[incomeType];
    income = m2(grossIncome * (100 - deductionPct) / 100);
    counted = income;
  }
  const children = need(input.children ?? 0, 'children', { min: 0, max: 20, int: true });
  const deceased = basis === 'points' ? m2(points * DE_RENTENWERT.from2026) : m2(pension);
  const gross = m2(deceased * sharePct / 100);
  const allowance = m2(DE_SURVIVOR_ALLOWANCE + DE_SURVIVOR_CHILD * children);
  const above = m2(Math.max(0, income - allowance));
  const offset = m2(above * DE_SURVIVOR_OFFSET);
  const paid = m2(Math.max(0, gross - offset));
  return { values: { paid, gross, deceased, allowance, above, offset, offsetUsed: m2(Math.min(offset, gross)), state: offset === 0 ? 'noOffset' : paid === 0 ? 'zero' : 'reduced', counted, deductionPct } };
}

// ---- 6. Germany: Gewerbesteuer (§ 11 GewStG, § 35 EStG) ------------------------------------------

export const GEWST_ALLOWANCE = { natural: 24500, entity: 5000, corp: 0 };
export const GEWST_MESSZAHL = 0.035;

export function reTradeTax(input) {
  const profit = need(input.profit, 'profit', { min: 0, max: RE_MONEY_MAX });
  const form = pick(input.form, ['natural', 'entity', 'corp'], 'form');
  const hebesatz = need(input.hebesatz, 'hebesatz', { min: 1, max: 2000 });
  const rounded = Math.floor(profit / 100) * 100;
  const allowance = Math.min(rounded, GEWST_ALLOWANCE[form]);
  const taxable = rounded - allowance;
  const mess = m2(taxable * GEWST_MESSZAHL);
  const tax = m2(mess * hebesatz / 100);
  const credit = form === 'natural' ? m2(Math.min(4 * mess, tax)) : 0;
  return {
    values: {
      tax, mess, rounded, allowance, taxable, credit, net: m2(tax - credit),
      effectivePct: profit > 0 ? round(tax / profit * 100, 2) : 0,
      creditState: form !== 'natural' ? 'noCredit' : tax > 4 * mess ? 'partial' : 'full',
    },
  };
}

// ---- 7. EU rail: compensation for delay (Your Europe, Regulation (EU) 2021/782) ------------------------

export function reTrainDelay(input) {
  const price = need(input.price, 'price', { min: 0, max: 1000000 });
  const delay = need(input.delay, 'delay', { min: 0, max: 10080, int: true });
  const cause = pick(input.cause, ['operator', 'strike', 'extraordinary'], 'cause');
  let pct = delay >= 120 ? 50 : delay >= 60 ? 25 : 0;
  let reason = pct === 50 ? 'over2h' : pct === 25 ? 'over1h' : 'under1h';
  if (pct > 0) {
    if (input.refund) { pct = 0; reason = 'refund'; }
    else if (input.informed) { pct = 0; reason = 'informed'; }
    else if (cause === 'extraordinary') { pct = 0; reason = 'extraordinary'; }
    else if (cause === 'strike') reason = pct === 50 ? 'strike50' : 'strike25';
  }
  return {
    values: {
      amount: m2(price * pct / 100), pct, reason,
      refundRight: delay >= 60 ? 'refundYes' : 'refundNo',
      half: m2(price * 0.5), quarter: m2(price * 0.25),
    },
  };
}

// ---- 8. Rental deposit: France, Spain, England and Wales -------------------------------------------------

// Started months of delay after a deadline: one day late is one started month.
export function reStartedMonths(deadline, paid) {
  if (paid <= deadline) return 0;
  let m = 1;
  while (reAddMonths(deadline, m) < paid) m += 1;
  return m;
}

export function reDepositReturn(input) {
  const country = pick(input.country, ['fr', 'es', 'ew'], 'country');
  const rent = need(input.rent ?? 0, 'rent', { min: 0, max: RE_MONEY_MAX });
  const due = need(input.due ?? 0, 'due', { min: 0, max: RE_MONEY_MAX });
  const v = { deadline: null, cap: null, months: 0, penalty: 0, total: 0, extraCap: null, basis: country };
  if (country === 'fr') {
    const keys = isoDate(input.keys, 'keys');
    const furnished = pick(input.furnished, ['empty', 'furnished'], 'furnished');
    v.deadline = reAddMonths(keys, input.match ? 1 : 2);
    v.basis = input.match ? 'frMatch' : 'frDiffer';
    v.cap = m2(rent * (furnished === 'furnished' ? 2 : 1));
    if (input.paid) {
      const paid = isoDate(input.paid, 'paid');
      if (paid < keys) throw err('end_before_start', 'paid');
      v.months = reStartedMonths(v.deadline, paid);
      v.penalty = input.address ? m2(v.months * rent * 0.1) : 0;
      if (v.months > 0 && !input.address) v.basis = 'frNoAddress';
    }
    v.total = m2(due + v.penalty);
  } else if (country === 'es') {
    const keys = isoDate(input.keys, 'keys');
    v.deadline = reAddMonths(keys, 1);
    v.basis = 'esInterest';
    v.cap = m2(rent);
    v.extraCap = m2(rent * 2);
    v.total = m2(due);
  } else {
    const agreed = isoDate(input.agreed, 'agreed');
    v.deadline = reAddDays(agreed, 10);
    v.basis = 'ew10';
    v.total = m2(due);
  }
  return { values: v };
}

// ---- 9. International driving permit (GOV.UK table, UK licence holders) ------------------------------------

export const IDP_CODES = IDP_ROWS.map((r) => r[0]);
// The shortest run of 6 calendar months has 181 days (for example 1 February to 31 July).
export const SIX_MONTHS_DAYS = 181;

export function reIdp(input) {
  const country = pick(input.country, [...IDP_CODES, 'other'], 'country');
  const licence = pick(input.licence, ['gbni', 'paper', 'iom', 'crown'], 'licence');
  const stay = need(input.stay, 'stay', { min: 1, max: 3650, int: true });
  const hire = !!input.hire;
  if (country === 'other') return { values: { verdict: 'notListed', type: 'none', validity: 'none', note: 'Not in the GOV.UK table.', hire: hire ? 'hireCheck' : 'hireNo', limitDays: 0, sources: null, confirm: null } };
  const [, , type, rule, flags, note] = IDP_ROWS.find((r) => r[0] === country);
  const [kind, arg] = rule.split(':');
  const limitDays = arg === '6m' ? SIX_MONTHS_DAYS : Number(arg || 0);
  // A Gibraltar, Guernsey, Jersey or Isle of Man licence follows the rule where the
  // country note names it with the UK photocard licence (crownOk, iomOk).
  const followsNote = licence === 'gbni' || flags.split(' ').includes(licence === 'iom' ? 'iomOk' : 'crownOk');
  // `sources` and `confirm` stay null (not shown) unless the sources differ.
  const uncertain = kind === 'uncertain' ? IDP_UNCERTAIN[country] : null;
  // Official UK sources differ (IDP_UNCERTAIN): no verdict for a UK licence,
  // photocard or paper; both sources are quoted and the authority is named.
  // Gibraltar, Guernsey, Jersey and Isle of Man licences keep "check with the embassy".
  if (uncertain && (licence === 'gbni' || licence === 'paper')) {
    return {
      values: {
        verdict: 'uncertain', type: `t${type}`, validity: type === '1968' ? 'v3y' : 'v12m', note: note || 'No note for this country in the GOV.UK table.',
        hire: hire ? 'hireCheck' : 'hireNo', limitDays: 0,
        sources: uncertain.sources.map((x, i) => `${i + 1}. ${x.name}, read on ${uncertain.read}: ${x.says} (implies the ${x.convention} convention).`).join(' '),
        confirm: uncertain.confirm,
      },
      assumptions: [],
    };
  }
  let verdict;
  if (licence === 'paper') verdict = 'paper';
  else if (licence === 'iom' && flags.includes('iomNeeded')) verdict = 'needed';
  else if (!followsNote) verdict = 'crown';
  else if (kind === 'none') verdict = 'notNeeded';
  else if (kind === 'upTo') verdict = stay <= limitDays ? 'notNeeded' : 'needed';
  else if (kind === 'over') verdict = stay > limitDays ? 'needed' : 'notNeeded';
  else if (kind === 'hire') verdict = hire ? 'needed' : 'notNeeded';
  else if (kind === 'hireOver') verdict = hire || stay > limitDays ? 'needed' : 'notNeeded';
  else verdict = kind; // needed, check, visitor, neededPlus
  return {
    values: {
      verdict, type: `t${type}`, validity: type === '1968' ? 'v3y' : 'v12m', note: note || 'No note for this country in the GOV.UK table.',
      hire: hire ? 'hireCheck' : 'hireNo', limitDays, sources: null, confirm: null,
    },
    assumptions: licence !== 'gbni' && licence !== 'paper' && followsNote && verdict !== 'needed'
      ? ['The country note covers a photocard licence: with a paper licence from Gibraltar, Guernsey, Jersey or the Isle of Man, check with the embassy.']
      : [],
  };
}

// ---- 10. Bringing a pet dog, cat or ferret into Great Britain (GOV.UK) -----------------------------------------

export const PET_WAIT_DAYS = 21; // full days after the rabies vaccination; day 1 is the day after it
export const PET_BLOOD_AFTER_DAYS = 30;
export const PET_BLOOD_WAIT_MONTHS = 3;
export const TAPE_MIN_H = 24;
export const TAPE_MAX_H = 120;
const TAPE_FREE = ['euFim', 'norway', 'ni'];

export function rePetTravel(input) {
  const species = pick(input.species, ['dog', 'cat', 'ferret'], 'species');
  const from = pick(input.from, ['eu', 'euFim', 'norway', 'listed', 'unlisted', 'ni', 'ciom'], 'from');
  const pets = need(input.pets, 'pets', { min: 1, max: 50, int: true });
  // The treatment hours and window stay empty (not shown) unless a dog needs
  // the tapeworm treatment, and the hours until its time is entered.
  const v = { earliest: null, status: 'ok', document: `doc_${from}`, chip: 'chipOk', blood: 'bloodNo', tape: 'tapeNo', hours: null, window: null, pets: pets > 5 && !input.show ? 'balai' : 'petsOk' };
  if (from === 'ni' || from === 'ciom') {
    v.status = 'noDocs';
    v.chip = 'chipCheck';
    if (species === 'dog' && from === 'ciom') v.tape = 'tapeCheck';
    return { values: v };
  }
  const chip = isoDate(input.chip, 'chip');
  const vacc = isoDate(input.vacc, 'vacc');
  const arrival = isoDate(input.arrival, 'arrival');
  if (chip > vacc) { v.chip = 'chipAfter'; v.status = 'revaccinate'; }
  // GOV.UK: the wait depends on the vaccine type, at least 21 full days (some vaccines take 30).
  const waitDays = input.vaccineDays === undefined || input.vaccineDays === '' ? PET_WAIT_DAYS : need(input.vaccineDays, 'vaccineDays', { min: PET_WAIT_DAYS, max: 90, int: true });
  v.waitDays = waitDays;
  let earliest = reAddDays(vacc, waitDays + 1);
  if (from === 'unlisted') {
    const blood = isoDate(input.blood, 'blood');
    const firstSample = reAddDays(vacc, PET_BLOOD_AFTER_DAYS);
    if (blood < firstSample) { v.blood = 'bloodEarly'; v.status = 'bloodRetake'; }
    else v.blood = 'bloodOk';
    const afterBlood = reAddMonths(blood, PET_BLOOD_WAIT_MONTHS);
    if (afterBlood > earliest) earliest = afterBlood;
  }
  v.earliest = v.status === 'ok' ? earliest : null;
  if (v.status === 'ok' && arrival < earliest) v.status = 'tooEarly';
  if (species === 'dog' && !TAPE_FREE.includes(from)) {
    const arr = minutesOf(`${arrival}T${input.arrivalTime || '12:00'}`, 'arrivalTime');
    const from0 = arr - TAPE_MAX_H * 60;
    const to0 = arr - TAPE_MIN_H * 60;
    v.window = `${dtText(from0)} to ${dtText(to0)}`;
    if (input.tapeworm) {
      const given = minutesOf(input.tapeworm, 'tapeworm');
      v.hours = round((arr - given) / 60, 2);
      v.tape = v.hours >= TAPE_MIN_H && v.hours <= TAPE_MAX_H ? 'tapeOk' : v.hours < TAPE_MIN_H ? 'tapeLate' : 'tapeEarly';
    } else v.tape = 'tapeNeeded';
  }
  return { values: v };
}

export const ENGINES = {
  EVERYDAY: {
    reCommuterAllowance, reCompanyCar, reParentalBenefit, reStatutoryPension, reSurvivorPension, reTradeTax,
    reTrainDelay, reDepositReturn, reIdp, rePetTravel,
  },
};
