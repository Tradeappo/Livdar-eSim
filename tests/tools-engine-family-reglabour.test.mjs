// Family reglabour: engine values checked by hand. Every worked case of the
// domain review packs of 19 December 2026 (13th month pay, INSS,
// seguro-desemprego, vacation pay, severance pay, DSR, Poland pension
// indexation, PPK) and each page's own worked example is reproduced here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  rl13thMonth, rlInss, rlSeguro, rlVacationPay, rlSeverance, rlDsr, rlPlPension, rlPpk,
  br13Months, inssBands, seguroInstalment, cltDays, cltTwelfths, ukIrregularHours, frSeverance, cents,
} from '../lib/tools-engine/families/reglabour/engines.js';
import { TOOLS } from '../lib/tools-engine/families/reglabour/tools.js';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { applyPresets } from '../lib/tools-engine/presets.js';

const code = (fn, c, field) => assert.throws(fn, (e) => e.code === c && e.field === field);
const pick = (v, keys) => keys.map((k) => v[k]);
const tool = (slug) => TOOLS(() => ({ name: 'currency', type: 'select', options: [] })).find((t) => t.slug === slug);
const live = (slug) => ENGINE_TOOLS.find((t) => t.slug === slug);
const runExample = (slug, id) => {
  const t = live(slug);
  const e = t.examples.find((x) => x.id === id);
  const r = runTool(t, { ...resolveDefaults(t, { today: '2026-12-19' }), ...e.input });
  assert.equal(r.ok, true, `${slug} ${id}: ${r.errorCode} ${r.field}`);
  return r.values;
};

// ---- Family shape ----

test('reglabour: eight tools, RL ids, batch 28, HOLD, regulated, simulations with dated sources', () => {
  const all = TOOLS(() => ({ name: 'currency', type: 'select', options: [] }));
  assert.deepEqual(all.map((t) => t.id), ['RL001', 'RL002', 'RL003', 'RL004', 'RL005', 'RL006', 'RL007', 'RL008']);
  for (const t of all) {
    assert.equal(t.status, 'HOLD', t.slug);
    assert.equal(t.riskClass, 'regulated', t.slug);
    assert.equal(t.batch, 28, t.slug);
    assert.equal(t.simulation, true, t.slug);
    assert.ok(t.sources.length >= 1, t.slug);
    for (const s of t.sources) assert.match(s.url, /^https:\/\//, t.slug);
    assert.ok(t.sources.some((s) => /19 December 2026/.test(s.name)), `${t.slug}: a source with its access date`);
    assert.ok(t.title.endsWith(' | LIVDAR') && t.title.length <= 70, t.slug);
    assert.ok(t.description.length >= 70 && t.description.length <= 170, t.slug);
    assert.ok(t.method.length >= 2 && t.method.length <= 4, t.slug);
    assert.ok(t.limits.length >= 1 && t.limits.length <= 3, t.slug);
    for (const s of [t.output.headline, ...t.output.stats]) assert.notEqual(s.format, 'text', `${t.slug} ${s.path}`);
  }
  const products = Object.fromEntries(all.filter((t) => t.productCurrency).map((t) => [t.slug, t.productCurrency]));
  assert.deepEqual(products, {
    'social-security-contributions-calculator': 'BRL', 'unemployment-benefit-calculator': 'BRL', 'severance-pay-calculator': 'EUR',
    'dsr-calculator': 'BRL', 'poland-pension-calculator': 'PLN', 'ppk-calculator': 'PLN',
  });
});

test('reglabour: the two tools with two currencies switch the currency with their country select', () => {
  const t13 = live('13th-month-pay-calculator');
  assert.equal(t13.productCurrency, undefined);
  const s0 = { country: 'br', currency: 'BRL' };
  assert.equal(applyPresets(t13, s0, 'country', 'mx').currency, 'MXN');
  assert.equal(applyPresets(t13, { country: 'mx', currency: 'MXN' }, 'country', 'br').currency, 'BRL');
  const vac = live('vacation-pay-calculator');
  assert.equal(applyPresets(vac, { module: 'ukYear', currency: 'GBP' }, 'module', 'brFull').currency, 'BRL');
  assert.equal(applyPresets(vac, { module: 'brProp', currency: 'BRL' }, 'module', 'ukLeaving').currency, 'GBP');
  // A currency the reader picked stays.
  assert.equal(applyPresets(vac, { module: 'ukYear', currency: 'EUR' }, 'module', 'brFull').currency, 'EUR');
});

// ---- RL001 13th month pay ----

const T = { country: 'br', salary: 3000, start: '2026-01-01', end: '2026-12-31', monthsLost: 0, dailySalary: 400, aguinaldoDays: 15, daysWorked: 365, yearDays: 365 };

test('13th month pack cases 1 to 4 (Brazil): months of 15 days or more', () => {
  // 1: full year, 3,000.
  assert.deepEqual(pick(rl13thMonth({ ...T }).values, ['amount', 'months', 'basis']), [3000, 12, 'brFull']);
  // 2: hired 10 March 2026, March has 22 days: 10/12 x 3,000 = 2,500.
  assert.deepEqual(pick(rl13thMonth({ ...T, start: '2026-03-10' }).values, ['amount', 'months']), [2500, 10]);
  // 3: hired 20 March 2026, March has 12 days: 9/12 x 3,000 = 2,250.
  assert.deepEqual(pick(rl13thMonth({ ...T, start: '2026-03-20' }).values, ['amount', 'months']), [2250, 9]);
  // 4: 4,800, dismissed without cause 14 July 2026: July has 14 days, 6/12 = 2,400.
  assert.deepEqual(pick(rl13thMonth({ ...T, salary: 4800, end: '2026-07-14' }).values, ['amount', 'months', 'basis']), [2400, 6, 'brProportional']);
  const rows = br13Months('2026-03-20', '2026-12-31');
  assert.deepEqual(pick(rows[2], ['days', 'counted']), [12, false]);
  assert.deepEqual(pick(br13Months('2026-01-01', '2026-07-15')[6], ['days', 'counted']), [15, true]);
});

test('13th month (Brazil): an earlier hire counts from 1 January, absences remove months, bad dates', () => {
  assert.equal(rl13thMonth({ ...T, start: '2019-05-02', end: '2026-12-31' }).values.amount, 3000);
  assert.equal(rl13thMonth({ ...T, monthsLost: 2 }).values.amount, 2500);
  assert.equal(rl13thMonth({ ...T, monthsLost: 12 }).values.amount, 0);
  code(() => rl13thMonth({ ...T, start: '2026-08-01', end: '2026-07-31' }), 'end_before_start', 'end');
  code(() => rl13thMonth({ ...T, end: '2026-13-01' }), 'invalid_date', 'end');
});

test('13th month pack cases 5 and 6 (Mexico): 15 days, proportional by days worked', () => {
  // 5: 15 x 400 = 6,000 MXN.
  assert.deepEqual(pick(rl13thMonth({ ...T, country: 'mx' }).values, ['amount', 'basis', 'days']), [6000, 'mxFull', 15]);
  // 6: 6,000 x 182 / 365 = 2,991.78 MXN.
  assert.deepEqual(pick(rl13thMonth({ ...T, country: 'mx', daysWorked: 182 }).values, ['amount', 'basis', 'full']), [2991.78, 'mxProportional', 6000]);
  assert.equal(rl13thMonth({ ...T, country: 'mx', aguinaldoDays: 30 }).values.amount, 12000);
  assert.equal(rl13thMonth({ ...T, country: 'mx', daysWorked: 366 }).values.amount, 6000);
  code(() => rl13thMonth({ ...T, country: 'mx', aguinaldoDays: 14 }), 'below_min', 'aguinaldoDays');
});

test('13th month page example and examples', () => {
  const a = tool('13th-month-pay-calculator').answer;
  for (const s of ['3,000', '2,500', '2,250', '6,000 MXN', '2,991.78']) assert.ok(a.includes(s), s);
  assert.equal(runExample('13th-month-pay-calculator', 'hired10').amount, 2500);
  assert.equal(runExample('13th-month-pay-calculator', 'left14').amount, 2400);
  assert.equal(runExample('13th-month-pay-calculator', 'mx182').amount, 2991.78);
});

// ---- RL002 INSS ----

test('INSS pack cases 1 to 7: the 2026 progressive table, the ceiling and the plans', () => {
  const e = (salary) => rlInss({ mode: 'employee', salary }).values;
  // 1: 1,621.00 gives 121.575, rounded 121.58.
  assert.deepEqual(pick(e(1621), ['contribution', 'exact']), [121.58, 121.575]);
  // 2: 2,500.00 gives 121.575 + 79.11 = 200.685, rounded 200.69.
  assert.deepEqual(pick(e(2500), ['contribution', 'exact']), [200.69, 200.685]);
  // 3 to 6.
  assert.equal(e(3500).contribution, 308.60);
  assert.equal(e(5000).contribution, 501.51);
  assert.equal(e(8475.55).contribution, 988.09);
  assert.deepEqual(pick(e(12000), ['contribution', 'payCounted', 'aboveCeiling']), [988.09, 8475.55, 3524.45]);
  // 7: voluntary contributor, simplified plan.
  assert.equal(rlInss({ mode: 'plan11' }).values.contribution, 178.31);
  assert.equal(rlInss({ mode: 'plan5' }).values.contribution, 81.05);
  assert.equal(rlInss({ mode: 'plan20', base20: 1621 }).values.contribution, 324.20);
  assert.equal(rlInss({ mode: 'plan20', base20: 8475.55 }).values.contribution, 1695.11);
  assert.equal(rlInss({ mode: 'plan20', base20: 20000 }).values.contribution, 1695.11);
});

test('INSS: bands, several jobs up to the ceiling, effective rate', () => {
  const b = inssBands(3500);
  assert.deepEqual(b.map((x) => x.base), [1621, 1281.84, 597.16, 0]);
  assert.deepEqual(b.map((x) => x.ratePct), [7.5, 9, 12, 14]);
  const two = rlInss({ mode: 'employee', salary: 5000, otherJobs: 5000 }).values;
  assert.deepEqual(pick(two, ['contribution', 'payCounted', 'aboveCeiling']), [988.09, 8475.55, 1524.45]);
  assert.deepEqual(pick(rlInss({ mode: 'employee', salary: 3500 }).values, ['effectivePct', 'topRatePct', 'afterInss']), [8.82, 12, 3191.4]);
  assert.equal(rlInss({ mode: 'employee', salary: 0 }).values.contribution, 0);
  code(() => rlInss({ mode: 'other', salary: 1 }), 'invalid_option', 'mode');
});

test('INSS page example', () => {
  const a = tool('social-security-contributions-calculator').answer;
  for (const s of ['308.60', '988.09', '81.05', '178.31']) assert.ok(a.includes(s), s);
  assert.equal(runExample('social-security-contributions-calculator', 'base').contribution, 308.60);
  assert.equal(runExample('social-security-contributions-calculator', 'ceiling').contribution, 988.09);
});

// ---- RL003 Seguro-desemprego ----

const sd = (avg, n = 3) => rlSeguro({ salary1: avg, salary2: avg, salary3: avg, instalments: n }).values;

test('Seguro-desemprego pack cases 1 to 4: the 2026 table and the minimum wage floor', () => {
  // 1: 0.8 x 1,800 = 1,440, raised to 1,621.00.
  assert.deepEqual(pick(sd(1800), ['instalment', 'formula', 'band']), [1621, 1440, 'sdFloor']);
  // 2: 0.8 x 2,222.17 = 1,777.736, 1,777.74.
  assert.deepEqual(pick(sd(2222.17), ['instalment', 'exact', 'band']), [1777.74, 1777.736, 'sdBand1']);
  // 3: (3,000 - 2,222.17) x 0.5 + 1,777.74 = 2,166.655, 2,166.66.
  assert.deepEqual(pick(sd(3000), ['instalment', 'exact', 'band']), [2166.66, 2166.655, 'sdBand2']);
  // 4: above 3,703.99: 2,518.65.
  assert.deepEqual(pick(sd(5000), ['instalment', 'band']), [2518.65, 'sdBand3']);
  assert.equal(seguroInstalment(3703.99).exact.toFixed(2), '2518.65');
});

test('Seguro-desemprego: average of three salaries, total for the instalments, bounds', () => {
  const v = rlSeguro({ salary1: 2000, salary2: 3000, salary3: 4000, instalments: 5 }).values;
  assert.deepEqual(pick(v, ['average', 'instalment', 'total']), [3000, 2166.66, 10833.3]);
  code(() => sd(3000, 6), 'above_max', 'instalments');
  code(() => sd(3000, 2.5), 'not_an_integer', 'instalments');
});

test('Seguro-desemprego page example', () => {
  const a = tool('unemployment-benefit-calculator').answer;
  for (const s of ['2,166.66', '1,440', '1,621.00', '2,518.65']) assert.ok(a.includes(s), s);
  assert.equal(runExample('unemployment-benefit-calculator', 'floor').instalment, 1621);
  assert.equal(runExample('unemployment-benefit-calculator', 'top').total, 12593.25);
});

// ---- RL004 Vacation pay ----

const V = { module: 'ukYear', weekPay: 600, daysPerWeek: 5, monthsWorked: 3, daysTaken: 2, hoursWorked: 30, hourlyPay: 12, salary: 3000, absences: 0, months: 7, extraDays: 0, abono: false, bonus: 'third', bonusPct: 33.33, bonusOnAbono: true };
const vac = (o) => rlVacationPay({ ...V, ...o }).values;

test('Vacation pay pack cases 1 to 4 (Brazil): days by absences, one third, proportional', () => {
  // 1: 30 days, 3,000 + 1,000 = 4,000.
  assert.deepEqual(pick(vac({ module: 'brFull' }), ['pay', 'days', 'holidayPay', 'bonusAmount']), [4000, 30, 3000, 1000]);
  // 2: 10 absences, 24 days: 2,400 + 800 = 3,200.
  assert.deepEqual(pick(vac({ module: 'brFull', absences: 10 }), ['pay', 'days', 'fullDays']), [3200, 24, 24]);
  // 3: proportional, 7 months: 1,750 + 583.33 = 2,333.33.
  assert.deepEqual(pick(vac({ module: 'brProp' }), ['pay', 'holidayPay', 'bonusAmount', 'twelfths']), [2333.33, 1750, 583.33, 7]);
  // 4: 6 months and 16 days count as 7 twelfths.
  assert.equal(cltTwelfths(6, 16), 7);
  assert.equal(cltTwelfths(6, 14), 6);
  assert.equal(vac({ module: 'brProp', months: 6, extraDays: 16 }).pay, 2333.33);
  assert.deepEqual([0, 5, 6, 14, 15, 23, 24, 32, 33].map(cltDays), [30, 30, 24, 24, 18, 18, 12, 12, 0]);
  assert.deepEqual(pick(vac({ module: 'brFull', absences: 33 }), ['pay', 'basis']), [0, 'brNone']);
});

test('Vacation pay (Brazil): abono, the bonus choice', () => {
  // Sell 10 of 30 days: 2,000 for 20 days, 1,000 of abono, bonus on 30 days 1,000.
  assert.deepEqual(pick(vac({ module: 'brFull', abono: true }), ['pay', 'holidayPay', 'abonoDays', 'abonoPay', 'bonusAmount']), [4000, 2000, 10, 1000, 1000]);
  assert.deepEqual(pick(vac({ module: 'brFull', abono: true, bonusOnAbono: false }), ['pay', 'bonusAmount']), [3666.67, 666.67]);
  assert.equal(vac({ module: 'brFull', bonus: 'none' }).pay, 3000);
  assert.equal(vac({ module: 'brFull', bonus: 'custom', bonusPct: 50 }).pay, 4500);
});

test('Vacation pay pack cases 5 to 8 (UK): entitlement, cap, irregular hours, leaving', () => {
  // 5: 3 days a week, 16.8 days.
  assert.equal(vac({ daysPerWeek: 3 }).entitlement, 16.8);
  // 6: 6 days a week, capped at 28.
  assert.deepEqual(pick(vac({ daysPerWeek: 6 }), ['entitlement', 'basis']), [28, 'ukCapped']);
  // 7: 30 hours x 12.07% = 3.621, rounded to 4 hours.
  assert.deepEqual(pick(vac({ module: 'ukIrregular' }), ['hours', 'exactHours', 'pay']), [4, 3.621, 48]);
  assert.deepEqual([4, 30, 41, 42].map(ukIrregularHours), [0, 4, 5, 5]);
  // 8: 5 day week, leaves after 3 months, took 2 days: 7 accrued, 5 paid.
  assert.deepEqual(pick(vac({ module: 'ukLeaving', weekPay: 500 }), ['accrued', 'untaken', 'pay', 'dayPay']), [7, 5, 500, 100]);
  assert.deepEqual(pick(vac({ module: 'ukLeaving', daysTaken: 9 }), ['untaken', 'pay', 'basis']), [0, 0, 'ukOvertaken']);
  // A full year on 5 days a week: 28 days x 120 = 3,360 (5.6 weeks of 600).
  assert.deepEqual(pick(vac({}), ['pay', 'days', 'dayPay']), [3360, 28, 120]);
});

test('Vacation pay page example and examples', () => {
  const a = tool('vacation-pay-calculator').answer;
  for (const s of ['28 days', '16.8', '7 days', '500', '3.621', '4,000', '2,333.33']) assert.ok(a.includes(s), s);
  assert.equal(runExample('vacation-pay-calculator', 'leaving').pay, 500);
  assert.equal(runExample('vacation-pay-calculator', 'br10').pay, 3200);
  assert.equal(runExample('vacation-pay-calculator', 'brProp').pay, 2333.33);
  assert.equal(runExample('vacation-pay-calculator', 'irregular').hours, 4);
});

// ---- RL005 Severance pay ----

const S = { module: 'fr', years: 8, months: 0, avg12: 3000, avg3: 3000, misconduct: false, annualSalary: 36500, yearDays: 365 };
const sev = (o) => rlSeverance({ ...S, ...o }).values;

test('Severance pack cases 1 to 4 (France)', () => {
  // 1: 3,000 x 1/4 x 8 = 6,000.
  assert.equal(sev({}).amount, 6000);
  // 2: 12 years 6 months: 10 x 750 + 2.5 x 1,000 = 10,000.
  assert.equal(sev({ years: 12, months: 6 }).amount, 10000);
  // 3: 2,400, 5 years 3 months: 600 x 5.25 = 3,150.
  assert.equal(sev({ avg12: 2400, avg3: 2400, years: 5, months: 3 }).amount, 3150);
  // 4: 7 months of service: nothing.
  assert.deepEqual(pick(sev({ years: 0, months: 7 }), ['amount', 'basis']), [0, 'frTooShort']);
  assert.deepEqual(pick(sev({ years: 0, months: 8 }), ['amount', 'basis']), [500, 'frDismissal']);
  assert.equal(frSeverance(3000, 12.5), 10000);
});

test('Severance (France): reference salary, misconduct', () => {
  assert.deepEqual(pick(sev({ avg12: 2800, avg3: 3200 }), ['amount', 'reference', 'referenceFrom']), [6400, 3200, 'ref3']);
  assert.deepEqual(pick(sev({ misconduct: true }), ['amount', 'basis']), [0, 'frMisconduct']);
});

test('Severance pack cases 5 to 8 (Spain): days per year, months, caps', () => {
  // 5: unfair, daily 100, 4 years 3 months: 33 x 4.25 x 100 = 14,025.
  assert.equal(sev({ module: 'esUnfair', years: 4, months: 3 }).amount, 14025);
  // 6: objective, daily 100, 4 years: 20 x 4 x 100 = 8,000.
  assert.equal(sev({ module: 'esObjective', years: 4 }).amount, 8000);
  // 7: objective, 36,500 a year, 20 years: 40,000 capped at 12 months, 36,500.
  assert.deepEqual(pick(sev({ module: 'esObjective', years: 20 }), ['amount', 'uncapped', 'cap', 'capped', 'daily']), [36500, 40000, 36500, 'capYes', 100]);
  // 8: fixed term end, daily 80, 18 months: 12 x 1.5 x 80 = 1,440.
  assert.deepEqual(pick(sev({ module: 'esFixedTerm', annualSalary: 29200, years: 1, months: 6 }), ['amount', 'cap', 'daily']), [1440, null, 80]);
  // Unfair dismissal cap: 24 monthly payments.
  assert.deepEqual(pick(sev({ module: 'esUnfair', years: 30 }), ['amount', 'capped']), [73000, 'capYes']);
  code(() => sev({ months: 12 }), 'above_max', 'months');
});

test('Severance page example', () => {
  const a = tool('severance-pay-calculator').answer;
  for (const s of ['6,000 EUR', '7,500 + 2,500 = 10,000', '14,025']) assert.ok(a.includes(s), s);
  assert.equal(runExample('severance-pay-calculator', 'esUnfair').amount, 14025);
  assert.equal(runExample('severance-pay-calculator', 'esCap').amount, 36500);
});

// ---- RL006 DSR ----

const D = { salary: 2200, divisor: 220, hours50: 10, premiumPct: 50, hours100: 0, workingDays: 25, restDays: 5, habitual: true };
const dsr = (o) => rlDsr({ ...D, ...o }).values;

test('DSR pack cases 1 to 6', () => {
  // 1: hourly 10.00. 2: 10 hours at 50% = 150.00. 3: DSR 150 / 25 x 5 = 30.00, total 180.00.
  assert.deepEqual(pick(dsr({}), ['hourly', 'overtime50', 'dsr', 'total']), [10, 150, 30, 180]);
  // 4: 26 working days and 4 Sundays: 150 / 26 x 4 = 23.08.
  assert.equal(dsr({ workingDays: 26, restDays: 4 }).dsr, 23.08);
  // 5: 4 hours at 100% (holiday), hourly 10: 80.00.
  assert.equal(dsr({ hours50: 0, hours100: 4, habitual: false }).overtime100, 80);
  // 6: occasional overtime: no reflection.
  assert.deepEqual(pick(dsr({ habitual: false }), ['dsr', 'dsrStatus', 'total']), [0, 'dsrNo', 150]);
  assert.equal(dsr({}).withSalary, 2380);
  code(() => dsr({ workingDays: 0 }), 'below_min', 'workingDays');
});

test('DSR page example', () => {
  const a = tool('dsr-calculator').answer;
  for (const s of ['10.00', '150.00', '150 / 25 x 5 = 30.00', '180.00', '80.00']) assert.ok(a.includes(s), s);
  assert.equal(runExample('dsr-calculator', 'holiday').total, 96);
  assert.equal(runExample('dsr-calculator', 'days26').dsr, 23.08);
});

// ---- RL007 Poland pension indexation ----

test('Poland pension pack cases 1 to 4: the 2026 index of 105.3%', () => {
  // 1: 3,000 becomes 3,159.00. 2: 1,878.91 becomes 1,978.49. 3: 5,000 becomes 5,265.00.
  assert.deepEqual(pick(rlPlPension({ gross: 3000 }).values, ['pension', 'increase', 'indexPct', 'status']), [3159, 159, 105.3, 'indexed']);
  assert.equal(rlPlPension({ gross: 1878.91 }).values.pension, 1978.49);
  assert.equal(rlPlPension({ gross: 5000 }).values.pension, 5265);
  // 4: granted in April 2026: not indexed in 2026.
  assert.deepEqual(pick(rlPlPension({ gross: 3000, granted: 'fromMarch' }).values, ['pension', 'status']), [3000, 'notIndexed']);
  // Cases 5 and 6 (13th and 14th pensions) are not verified and not built.
  assert.equal(rlPlPension({ gross: 3000 }).values.thirteenth, undefined);
});

test('Poland pension: the minimum pension guarantee is the reader\'s choice', () => {
  assert.deepEqual(pick(rlPlPension({ gross: 1500, guarantee: true }).values, ['pension', 'afterIndex', 'status']), [1978.49, 1579.5, 'raisedToMinimum']);
  assert.equal(rlPlPension({ gross: 1500 }).values.pension, 1579.5);
  const a = tool('poland-pension-calculator').answer;
  for (const s of ['105.3%', '3,159.00', '5,265.00', '1,978.49']) assert.ok(a.includes(s), s);
});

// ---- RL008 PPK ----

const P = { salary: 8000, employeePct: 2, employeeExtraPct: 0, employerPct: 1.5, employerExtraPct: 0, pitPct: 12, welcome: 250, annual: 240, annualEligible: false, returnPct: 5, years: 10 };

test('PPK pack cases 1 to 5 on the default inputs (rule as stated, not verified)', () => {
  // 1: employee 160, employer 120, 280 a month.
  assert.deepEqual(pick(rlPpk({ ...P }).values, ['employee', 'employer', 'monthly']), [160, 120, 280]);
  // 2: 12% PIT on the employer part: 14.40 a month.
  assert.deepEqual(pick(rlPpk({ ...P }).values, ['pit', 'employeeCost']), [14.4, 174.4]);
  // 3: employee extra 2%: 320.
  assert.equal(rlPpk({ ...P, employeeExtraPct: 2 }).values.employee, 320);
  // 4 and 5: 12 months, 3,360 of contributions, plus 250 welcome and 240 annual.
  const y1 = rlPpk({ ...P, annualEligible: true, years: 1, returnPct: 0 }).values;
  assert.deepEqual(pick(y1, ['yearly', 'firstYearState', 'paidIn', 'projected']), [3360, 490, 3850, 3850]);
  // Every value is an input: other rates are taken as entered.
  assert.equal(rlPpk({ ...P, employeePct: 0.5, employerPct: 4 }).values.monthly, 360);
  const a = tool('ppk-calculator').answer;
  for (const s of ['160', '120', '280', '3,360', '14.40', '174.40']) assert.ok(a.includes(s), s);
});

test('PPK: projection at a return, inputs visible with their defaults', () => {
  const v = rlPpk({ ...P }).values;
  assert.equal(v.table.length, 10);
  assert.ok(v.projected > v.paidIn);
  const t = tool('ppk-calculator');
  for (const name of ['employeePct', 'employerPct', 'pitPct', 'welcome', 'annual']) {
    const fld = t.inputs.find((x) => x.name === name);
    assert.ok(fld && fld.default !== undefined && !fld.hidden, name);
  }
  code(() => rlPpk({ ...P, years: 0 }), 'below_min', 'years');
});

test('cents rounds half up after clearing binary noise', () => {
  assert.deepEqual([121.575, 200.685, 2166.655, 1777.736].map(cents), [121.58, 200.69, 2166.66, 1777.74]);
});
