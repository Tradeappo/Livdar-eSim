// Batch 17 engines: milligrams to micrograms (SI prefixes), a foreign grade
// to the German 1.0 to 4.0 scale (modified Bavarian formula, KMK), the school
// year of a child by birth date (Japan and England), a Tesouro Direto
// simulation and a poupanca (Brazilian savings account) simulation.
//
// Pure functions: the same input always gives the same output. Each returns
// { values, assumptions } and throws EngineInputError(code, field) on input
// the formula cannot take. The reader enters every rate; no rate here is
// presented as current.

import { EngineInputError, round } from '../core.js';
import { nearbyValues } from './units.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const sig = (x, s = 12) => (x === 0 ? 0 : Number(x.toPrecision(s)));

// ---- Milligrams to micrograms ----------------------------------------------------

// SI prefixes milli (10^-3) and micro (10^-6), BIPM SI Brochure (9th edition,
// Table 7; https://www.bipm.org/en/measurement-units/si-prefixes, checked
// 2026-12-19). Factors to the gram as powers of ten, applied by
// multiplying or dividing by a power of ten so that 1 mg is exactly 1000 µg.
// These units are kept here, apart from UNIT_TABLES.mass: the universal
// converter lists that table (mg was added there in batch 27 as a pair-only
// unit, which the universal converter skips).
export const MICRO_UNITS = { mg: ['Milligrams', 'mg', -3], mcg: ['Micrograms', 'µg', -6], g: ['Grams', 'g', 0], kg: ['Kilograms', 'kg', 3] };
const shift = (v, fromExp, toExp) => {
  const d = fromExp - toExp;
  return d >= 0 ? v * 10 ** d : v / 10 ** -d;
};

export function mgMcg({ value, from = 'mg' }) {
  if (!MICRO_UNITS[from]) throw new EngineInputError('unknown_unit', 'from');
  if (!(typeof value === 'number' && value >= 0)) throw new EngineInputError('negative_value', 'value');
  const to = from === 'mcg' ? 'mg' : 'mcg';
  const exp = MICRO_UNITS[from][2];
  const values = {};
  for (const [code, [, sym, e]] of Object.entries(MICRO_UNITS)) values[code] = { n: sig(shift(value, exp, e)), u: sym };
  values.headline = values[to];
  const step = { mg: 1, mcg: 100, g: 0.1, kg: 0.001 }[from];
  values.nearby = nearbyValues(value, step, (v) => shift(v, exp, MICRO_UNITS[to][2])).map((v) => ({
    from: { n: v, u: MICRO_UNITS[from][1] }, to: { n: sig(shift(v, exp, MICRO_UNITS[to][2])), u: MICRO_UNITS[to][1] },
  }));
  return { values, assumptions: [] };
}

// ---- Foreign grade to the German scale (modified Bavarian formula) ---------------

// KMK, Vereinbarung über die Festsetzung der Gesamtnote bei ausländischen
// Hochschulzugangszeugnissen (resolution of 15 March 1991 as amended on
// 12 September 2013), section 3 (1) and Anlage: X = 1 + 3 x (Nmax - Nd) /
// (Nmax - Nmin); "auf eine Stelle nach dem Komma bestimmt; es wird nicht
// gerundet" (one decimal, not rounded: the second decimal is cut off).
// Read 2026-12-19 from the PDF linked on kmk.org (ZAB, Hochschulzugang).
export const bavarian = (best, pass, grade) => 1 + (3 * (best - grade)) / (best - pass);
export const truncate1 = (x) => Math.floor(x * 10 + 1e-9) / 10;

export function internationalGrade({ best, pass, grade }) {
  for (const [v, k] of [[best, 'best'], [pass, 'pass'], [grade, 'grade']]) need(v, k, { max: 1000 });
  if (best === pass) throw new EngineInputError('division_by_zero', 'pass');
  const hi = Math.max(best, pass); const lo = Math.min(best, pass);
  if (grade > hi) throw new EngineInputError('above_max', 'grade');
  if (grade < lo) throw new EngineInputError('below_min', 'grade');
  const exact = bavarian(best, pass, grade);
  const german = truncate1(exact);
  const table = [1, 1.5, 2, 2.5, 3, 3.5, 4].map((x) => ({ german: x, foreign: round(best - ((x - 1) * (best - pass)) / 3, 2) }));
  return {
    values: {
      german, exact: round(exact, 3),
      direction: best > pass ? 'higherBetter' : 'lowerBetter', table,
    },
    assumptions: ['One decimal, cut off without rounding, as the KMK agreement on foreign grades sets out.'],
  };
}

// ---- School year by birth date ---------------------------------------------------

// Japan: School Education Act (学校教育法) art. 17: compulsory schooling starts
// at the beginning of the first school year after the day following the day
// the child reaches 6, and runs to the end of the school year in which the
// child reaches 15. Enforcement Regulations (学校教育法施行規則) art. 59: the
// school year runs from 1 April to 31 March. Act on Age Calculation (年齢計算
// ニ関スル法律) with Civil Code art. 143: age counts from the day of birth and
// a year ends on the day before the birthday, so a child born on 1 April
// reaches 6 on 31 March and starts on 1 April. Children born 2 April to
// 1 April of the next year share a school year. Texts read 2026-12-19 from
// e-Gov (laws.e-gov.go.jp).
//
// England: GOV.UK, "Summer born children starting school: advice for
// parents" (updated 27 April 2023): children born from 1 September to
// 31 August are normally educated together in one year group; GOV.UK,
// "School starting age": most children start reception in the September
// after their fourth birthday; GOV.UK, "The national curriculum": reception,
// then years 1 to 11 (key stages 1 to 4). Read 2026-12-19.
const parts = (iso) => iso.split('-').map(Number);
const iso = (y, m, d) => `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const JP_STAGES = ['es1', 'es2', 'es3', 'es4', 'es5', 'es6', 'jh1', 'jh2', 'jh3', 'hs1', 'hs2', 'hs3'];
const EN_STAGES = ['enR', 'en1', 'en2', 'en3', 'en4', 'en5', 'en6', 'en7', 'en8', 'en9', 'en10', 'en11'];

function ageOn(birth, at) {
  const [by, bm, bd] = parts(birth); const [ay, am, ad] = parts(at);
  return ay - by - (am < bm || (am === bm && ad < bd) ? 1 : 0);
}

export function schoolYear({ country = 'jp', birth, at }) {
  if (!['jp', 'en'].includes(country)) throw new EngineInputError('invalid_option', 'country');
  if (at < birth) throw new EngineInputError('end_before_start', 'at');
  const [by, bm, bd] = parts(birth); const [ay, am] = parts(at);
  const age = ageOn(birth, at);
  if (country === 'jp') {
    // Born 2 April to 31 December: starts in the April after the 6th birthday
    // year; born 1 January to 1 April: in April of the year of the 6th birthday.
    const early = bm < 4 || (bm === 4 && bd === 1);
    const entry = by + (early ? 6 : 7);
    const schoolYearOf = am >= 4 ? ay : ay - 1;
    const idx = schoolYearOf - entry;
    const stage = idx < 0 ? 'notYet' : idx < JP_STAGES.length ? JP_STAGES[idx] : 'after';
    const table = JP_STAGES.map((s, i) => ({ stage: s, from: iso(entry + i, 4, 1), to: iso(entry + i + 1, 3, 31) }));
    return {
      values: {
        stage, age, startYear: entry, startDate: iso(entry, 4, 1), juniorHigh: iso(entry + 6, 4, 1), highSchool: iso(entry + 9, 4, 1),
        compulsoryEnd: iso(entry + 9, 3, 31), schoolYearFrom: iso(schoolYearOf, 4, 1), schoolYearTo: iso(schoolYearOf + 1, 3, 31), table,
      },
      assumptions: ['The usual path: no year repeated or skipped. High school is not compulsory; its years are shown for a child who goes on to it.'],
    };
  }
  const entry = by + (bm >= 9 ? 5 : 4);
  const schoolYearOf = am >= 9 ? ay : ay - 1;
  const idx = schoolYearOf - entry;
  const stage = idx < 0 ? 'enPre' : idx < EN_STAGES.length ? EN_STAGES[idx] : 'enAfter';
  const table = EN_STAGES.map((s, i) => ({ stage: s, from: iso(entry + i, 9, 1), to: iso(entry + i + 1, 8, 31) }));
  return {
    values: {
      stage, age, startYear: entry, startDate: iso(entry, 9, 1), juniorHigh: iso(entry + 7, 9, 1), highSchool: null,
      compulsoryEnd: null, schoolYearFrom: iso(schoolYearOf, 9, 1), schoolYearTo: iso(schoolYearOf + 1, 8, 31), table,
    },
    assumptions: ['The usual year group for the birth date. Summer born children (born 1 April to 31 August) may start later by agreement; a child who starts in year 1 or out of the normal age group follows other dates. Term dates are set by each school: the school year is shown here as 1 September to 31 August.'],
  };
}

// ---- Tesouro Direto ----------------------------------------------------------------

// Income tax withheld on fixed income yield, Lei 11.033/2004 art. 1:
// 22.5% up to 180 days, 20% from 181 to 360, 17.5% from 361 to 720, 15%
// above 720. IOF: Decreto 6.306/2007 art. 32 and Anexo, 96% of the yield on
// day 1 falling to 0% on day 30: terms under 30 days are not simulated.
// B3 custody fee: 0.20% a year on the value of the titles, accrued daily and
// pro rata; no fee on Tesouro Selic up to R$ 10,000 per CPF (B3, Tarifas de
// Tesouro Direto, read 2026-12-19). The reader can change the fee.
export const IR_BRACKETS = [[180, 22.5], [360, 20], [720, 17.5], [Infinity, 15]];
export const irRate = (days) => IR_BRACKETS.find(([d]) => days <= d)[1];
export const SELIC_CUSTODY_EXEMPT = 10000;
export const TD_MIN_DAYS = 30;

export function tesouroDireto({ amount, title = 'prefixado', ratePct, ipcaPct = 0, days, custodyPct = 0.2 }) {
  if (!['prefixado', 'selic', 'ipca'].includes(title)) throw new EngineInputError('invalid_option', 'title');
  need(amount, 'amount', { exclusiveMin: true, max: 1e10 });
  need(ratePct, 'ratePct', { max: 100 });
  need(ipcaPct, 'ipcaPct', { min: -10, max: 100 });
  need(days, 'days', { min: TD_MIN_DAYS, max: 18250 });
  need(custodyPct, 'custodyPct', { max: 5 });
  const r = ratePct / 100;
  const annual = title === 'ipca' ? (1 + r) * (1 + ipcaPct / 100) - 1 : r;
  if (annual <= -1) throw new EngineInputError('below_min', 'ipcaPct');
  const valueAt = (t) => amount * (1 + annual) ** (t / 365);
  const exempt = title === 'selic' ? SELIC_CUSTODY_EXEMPT : 0;
  const daily = custodyPct / 100 / 365;
  let custody = 0;
  for (let t = 1; t <= days; t += 1) custody += Math.max(0, valueAt(t) - exempt) * daily;
  const gross = valueAt(days);
  const gain = gross - amount;
  const rate = irRate(days);
  const ir = Math.max(0, gain) * (rate / 100);
  const net = gross - custody - ir;
  const netGain = net - amount;
  const netAnnual = (net / amount) ** (365 / days) - 1;
  return {
    values: {
      net: round(net), gross: round(gross), gain: round(gain), custody: round(custody), irRate: rate, ir: round(ir), netGain: round(netGain),
      grossAnnualPct: round(annual * 100, 2), netAnnualPct: round(netAnnual * 100, 2), netGainPct: round((netGain / amount) * 100, 2), years: round(days / 365, 2),
      table: IR_BRACKETS.map(([d, p], i) => ({ bracket: ['ir180', 'ir360', 'ir720', 'irOver'][i], rate: p, applies: rate === p ? 'yes' : 'no' })),
    },
    assumptions: [
      'The rate entered is earned for the whole term, as when a title is held to maturity; a sale before maturity is made at the market price of the day.',
      title === 'selic' ? 'Tesouro Selic: no custody fee on the first R$ 10,000 per CPF, counting this title only.' : 'Custody fee on the whole value of the title.',
    ],
  };
}

// ---- Poupanca --------------------------------------------------------------------

// Lei 8.177/1991 art. 12 (inciso II as amended by Lei 12.703/2012): each
// period of yield pays the TR plus interest of 0.5% a month while the Selic
// target is above 8.5% a year, otherwise 70% of the Selic target a year,
// "mensalizada". For individuals the period is the calendar month from the
// anniversary date, credited on that date. Exempt from income tax for
// individuals: Lei 8.981/1995 art. 68 III. Read 2026-12-19 on planalto.gov.br.
export const POUPANCA_THRESHOLD = 8.5;

export function poupanca({ amount, monthly = 0, months, selicPct, trPct = 0 }) {
  need(amount, 'amount', { max: 1e10 });
  need(monthly, 'monthly', { max: 1e9 });
  need(months, 'months', { min: 1, max: 600 });
  need(selicPct, 'selicPct', { max: 100 });
  need(trPct, 'trPct', { min: -5, max: 5 });
  if (!Number.isInteger(months)) throw new EngineInputError('not_an_integer', 'months');
  const fixed = selicPct > POUPANCA_THRESHOLD;
  const interest = fixed ? 0.005 : (1 + (0.7 * selicPct) / 100) ** (1 / 12) - 1;
  const factor = (1 + trPct / 100) * (1 + interest);
  let balance = amount; let deposited = amount;
  const table = [];
  for (let m = 1; m <= months; m += 1) {
    balance = balance * factor + monthly;
    deposited += monthly;
    if (m % 12 === 0 || m === months) table.push({ month: m, deposited: round(deposited), yield: round(balance - deposited), balance: round(balance) });
  }
  return {
    values: {
      balance: round(balance), yield: round(balance - deposited), deposited: round(deposited),
      rule: fixed ? 'fixed' : 'selic70', interestPct: round(interest * 100, 4), monthlyPct: round((factor - 1) * 100, 4),
      annualPct: round((factor ** 12 - 1) * 100, 2), table,
    },
    assumptions: ['The Selic and TR entered stay the same for the whole period. Each monthly deposit is made on the anniversary date, when the yield is credited, and earns from the next month.'],
  };
}
