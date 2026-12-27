// Package P, December 2026: regulated tools kept on HOLD, brought up to the
// official values in force or announced for 2027, and three feature gaps built
// from official rules only, for a later domain review. Every expected value
// below is worked out by hand (or read from the official table or worked
// example named in the comment next to it), never read back from the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dfMinimumWage, DF_MIN_WAGE, DF_MIN_WAGE_NEXT, dfCityTax, dfHamburgBand, DF_HAMBURG_2027, DF_CITY_TAX_NEXT } from '../lib/tools-engine/families/datafacts/engines.js';
import { ruCarTax, ruVedFirstYear, vedDieselOneBandUp, VED_FIRST_YEAR, VED_FIRST_YEAR_2728, PLUSVALIA_MAX_COEF, PLUSVALIA_TABLE_FROM } from '../lib/tools-engine/families/regrules/engines.js';
import { takeHomePay, ukLoanPeriodThreshold, ukLoanDeduction } from '../lib/tools-engine/engines/batch18.js';
import { rl13thMonth, irrfByTable, irrfReduction2026, br13Deductions, rlSeguro, seguroInstalmentCount, PL_INDEX_2026, PL_MIN_PENSION_2026 } from '../lib/tools-engine/families/reglabour/engines.js';
import { ENGINE_SOURCES } from '../lib/tools-engine/sources.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';

const pick = (v, keys) => keys.map((k) => v[k]);
const run = (slug, over = {}) => {
  const tool = engineToolBySlug(slug);
  const r = runTool(tool, { ...resolveDefaults(tool, { today: '2026-12-27', localZone: 'UTC' }), ...over });
  assert.ok(r.ok, `${slug} ${JSON.stringify(over)}: ${r.errorCode} ${r.field}`);
  return r.values;
};
const example = (slug, id) => run(slug, engineToolBySlug(slug).examples.find((e) => e.id === id).input);
// Every tool of the package stays on HOLD: no status change, no domain review recorded.
const held = (slug) => {
  const t = engineToolBySlug(slug);
  assert.equal(t.status, 'HOLD', slug);
  assert.notEqual(t.domainReview, true, slug);
  assert.equal(t.riskClass, 'regulated', slug);
  assert.ok(checkTool(t, { today: '2026-12-27' }).checks.some((c) => c.id === 'risk.reviewed' && !c.pass), `${slug}: still needs its review`);
};

// ---- UK vehicle tax (VED) ----------------------------------------------------------------------------
test('car tax: rates from 1 April 2026 with the supplement for every way of paying (V149), defaults and examples unchanged', () => {
  held('car-tax-calculator');
  const base = { payment: 'first', fuel: 'petrol', co2: 120, listPrice: 30000, registered: '2026-06-01', method: 'year12', altThreshold: 40000 };
  const car = (o) => ruCarTax({ ...base, ...o }).values;
  // Defaults: 111 to 130 g/km, petrol, first payment: 455 (GOV.UK table).
  assert.deepEqual(pick(run('car-tax-calculator'), ['amount', 'firstYear', 'rates']), [455, 455, 'y2627']);
  assert.equal(example('car-tax-calculator', 'expensive').amount, 640);
  assert.equal(example('car-tax-calculator', 'ev').amount, 640);
  // V149, from 1 April 2026, totals including the 440 supplement: 640 single 12 months, 672 by 12 monthly
  // Direct Debits, 352 single 6 months, 336 for 6 months by Direct Debit.
  const supp = { payment: 'supplement', listPrice: 45000 };
  assert.deepEqual(['year12', 'dd12', 'six', 'dd6'].map((method) => car({ ...supp, method }).amount), [640, 672, 352, 336]);
  assert.deepEqual(['year12', 'dd12', 'six', 'dd6'].map((method) => car({ ...supp, method }).standard), [200, 210, 110, 105]);
  // Alternative fuel: 40,000 (V149: petrol, diesel and alternative fuel cars over 40,000). 40,000 itself is not above it.
  assert.equal(car({ ...supp, fuel: 'alternative', listPrice: 40000 }).amount, 200);
  assert.equal(car({ ...supp, fuel: 'alternative', listPrice: 40001 }).amount, 640);
  // Zero emission: over 50,000, only when registered from 1 April 2025.
  assert.equal(car({ ...supp, fuel: 'electric', listPrice: 50001, registered: '2025-04-01', method: 'dd6' }).amount, 336);
  assert.equal(car({ ...supp, fuel: 'electric', listPrice: 50001, registered: '2025-03-31', method: 'dd6' }).amount, 105);
});

test('car tax: rates announced for 1 April 2027 (Budget 2026, Annex A), only the 12 month rates', () => {
  // Annex A, first year rates 2027 to 2028: 0 -> 10, 1-50 -> 120, 51-75 -> 140, 76-90 -> 295, 91-100 -> 380,
  // 101-110 -> 425, 111-130 -> 475, 131-150 -> 585, 151-170 -> 1,475, 171-190 -> 2,375, 191-225 -> 3,575,
  // 226-255 -> 5,070, over 255 -> 5,950.
  assert.deepEqual(VED_FIRST_YEAR_2728.map((r) => r[1]), [10, 120, 140, 295, 380, 425, 475, 585, 1475, 2375, 3575, 5070, 5950]);
  // Other diesel: one band up (Annex A). The rule reproduces the published 2026 to 2027 diesel column exactly.
  assert.deepEqual(vedDieselOneBandUp(VED_FIRST_YEAR.map((r) => r[1])), VED_FIRST_YEAR.map((r) => r[2]));
  assert.deepEqual(VED_FIRST_YEAR_2728.map((r) => r[2]), [10, 140, 295, 380, 425, 475, 585, 1475, 2375, 3575, 5070, 5950, 5950]);
  assert.deepEqual([ruVedFirstYear(130, false, VED_FIRST_YEAR_2728).rate, ruVedFirstYear(131, false, VED_FIRST_YEAR_2728).rate, ruVedFirstYear(130, true, VED_FIRST_YEAR_2728).rate], [475, 585, 585]);
  const base = { payment: 'first', fuel: 'petrol', co2: 120, listPrice: 30000, registered: '2026-06-01', method: 'year12', altThreshold: 40000 };
  const car = (o) => ruCarTax({ ...base, ...o }).values;
  // The first payment takes the rates of the registration date: 31 March 2027 -> 455, 1 April 2027 -> 475.
  assert.deepEqual(pick(car({ registered: '2027-03-31' }), ['amount', 'rates']), [455, 'y2627']);
  assert.deepEqual(pick(car({ registered: '2027-04-01' }), ['amount', 'rates']), [475, 'y2728']);
  assert.equal(car({ registered: '2027-04-01', fuel: 'diesel' }).amount, 585);
  assert.deepEqual(pick(car({ registered: '2028-04-01' }), ['amount', 'status']), [null, 'notAnnounced']);
  // Later payments from 1 April 2027: 210, with the supplement 210 + 460 = 670.
  assert.deepEqual(pick(car({ payment: 'later', rateYear: 'y2728' }), ['amount', 'standard', 'supplement']), [210, 210, 0]);
  assert.deepEqual(pick(car({ payment: 'supplement', listPrice: 45000, rateYear: 'y2728' }), ['amount', 'standard', 'supplement']), [670, 210, 460]);
  // No Direct Debit or 6 month amount was announced for 2027 to 2028.
  assert.deepEqual(pick(car({ payment: 'supplement', listPrice: 45000, rateYear: 'y2728', method: 'dd12' }), ['amount', 'standard', 'status']), [null, null, 'yearOnly2728']);
  const t = engineToolBySlug('car-tax-calculator');
  assert.equal(t.inputs.find((i) => i.name === 'rateYear').advanced, true);
  assert.ok(t.sources.some((s) => /V149/.test(s.name)) && t.sources.some((s) => /Budget 2026/.test(s.name)));
  for (const k of ['yearOnly2728', 'notAnnounced', 'y2627', 'y2728']) assert.ok(t.terms[k], k);
});

// ---- UK take-home pay: workplace pension and student loans ---------------------------------------
test('take-home pay: the default result and every worked example are unchanged; the new fields are advanced and off', () => {
  held('take-home-pay-calculator');
  const t = engineToolBySlug('take-home-pay-calculator');
  // 35,000: tax (35,000 - 12,570) x 20% = 4,486; NI (35,000 - 12,570) x 8% = 1,794.40; net 28,719.60, 2,393.30 a month.
  const d = run('take-home-pay-calculator');
  assert.deepEqual(pick(d, ['netYear', 'netMonth', 'tax', 'ni', 'pensionFromPay', 'pensionTotal', 'studentLoan', 'postgradLoan']), [28719.6, 2393.3, 4486, 1794.4, null, null, null, null]);
  assert.deepEqual(d.table.map((r) => [r.pension, r.loans]), [[null, null], [null, null], [null, null]]);
  assert.equal(example('take-home-pay-calculator', 'higher').netYear, 45357.4);
  assert.equal(example('take-home-pay-calculator', 'taper').netYear, 72357.4);
  assert.equal(example('take-home-pay-calculator', 'month').netMonth, 2453.3);
  for (const name of ['pension', 'pensionPct', 'employerPct', 'pensionBasis', 'studentPlan', 'postgrad']) assert.equal(t.inputs.find((i) => i.name === name).advanced, true, name);
  assert.deepEqual(['pension', 'studentPlan', 'postgrad'].map((n) => t.inputs.find((i) => i.name === n).default), ['none', 'none', false]);
  for (const id of ['ukStudentLoans2627', 'ukWorkplacePension2627']) assert.ok(t.sourceIds.includes(id) && ENGINE_SOURCES[id].commercialReuse, id);
});

test('take-home pay: student and Postgraduate Loans per pay period (HMRC specification and the GOV.UK worked examples)', () => {
  // Period thresholds, rounded down to the penny, as Rates and thresholds for employers 2026 to 2027 lists them.
  const th = (annual, n) => ukLoanPeriodThreshold(annual, n) / 100;
  assert.deepEqual([26900, 29385, 33795, 25000, 21000].map((a) => th(a, 12)), [2241.66, 2448.75, 2816.25, 2083.33, 1750]);
  assert.deepEqual([26900, 29385, 33795, 25000, 21000].map((a) => th(a, 52)), [517.3, 565.09, 649.9, 480.76, 403.84]);
  // GOV.UK, Plan 1 on 33,000 a year: 2,750 a month, (2,750 - 2,241.66) x 9% = 45.75, so 45 a month.
  assert.equal(ukLoanDeduction(2750, 26900, 9, 12), 45);
  assert.equal(takeHomePay({ gross: 33000, studentPlan: 'plan1' }).values.studentLoan, 45 * 12);
  // GOV.UK, Plan 4 on 36,000 a year: (3,000 - 2,816.25) x 9% = 16.54, so 16 a month.
  assert.equal(takeHomePay({ gross: 36000, studentPlan: 'plan4' }).values.studentLoan, 16 * 12);
  // GOV.UK, Plan 1 and Plan 2 on 3,200 a month: the lowest threshold, Plan 1: (3,200 - 2,241.66) x 9% = 86.25, so 86.
  assert.equal(takeHomePay({ gross: 3200, period: 'month', studentPlan: 'plan1' }).values.studentLoan, 86 * 12);
  // GOV.UK, Plan 2 and a Postgraduate Loan on 2,500 a month: 6% of (2,500 - 1,750) = 45 and
  // 9% of (2,500 - 2,448.75) = 4.61, so 4: 49 a month in all.
  const both = takeHomePay({ gross: 2500, period: 'month', studentPlan: 'plan2', postgrad: true }).values;
  assert.deepEqual([both.studentLoan, both.postgradLoan], [4 * 12, 45 * 12]);
  // Weekly pay of 600, Plan 2: (600 - 565.09) x 9% = 3.14, so 3 a week, 156 a year.
  assert.equal(takeHomePay({ gross: 600, period: 'week', studentPlan: 'plan2' }).values.studentLoan, 156);
  // Below the threshold: nothing. Plan 5: 2,083.33 a month; 25,000 a year is 2,083.33 a month, not above it.
  assert.equal(takeHomePay({ gross: 25000, studentPlan: 'plan5' }).values.studentLoan, 0);
  // 35,000 with Plan 2 and a Postgraduate Loan: monthly 2,916.67; (2,916.67 - 2,448.75) x 9% = 42.11 -> 42;
  // (2,916.67 - 1,750) x 6% = 70.0002 -> 70. Net: 28,719.60 - 504 - 840 = 27,375.60.
  const v = takeHomePay({ gross: 35000, studentPlan: 'plan2', postgrad: true }).values;
  assert.deepEqual(pick(v, ['studentLoan', 'postgradLoan', 'netYear']), [504, 840, 27375.6]);
  assert.deepEqual(v.table.map((r) => r.loans), [1344, 112, 25.85]);
});

test('take-home pay: workplace pension by net pay arrangement, relief at source and salary sacrifice', () => {
  // GOV.UK example: on qualifying earnings of 1,000 a month you put in 40, the government adds 10 and your
  // employer 30: 80 in all. Pay of 18,240 a year = 6,240 + 12,000 of qualifying earnings.
  const ras = takeHomePay({ gross: 18240, pension: 'ras', pensionPct: 5, employerPct: 3 }).values;
  assert.deepEqual([ras.pensionFromPay / 12, ras.pensionTotal / 12], [40, 80]);
  // Relief at source: tax and NI on the full pay: (18,240 - 12,570) x 20% = 1,134 and x 8% = 453.60;
  // net 18,240 - 1,134 - 453.60 - 480 = 16,172.40.
  assert.deepEqual(pick(ras, ['tax', 'ni', 'netYear']), [1134, 453.6, 16172.4]);
  // Net pay arrangement: 600 before tax: tax (17,640 - 12,570) x 20% = 1,014, NI still on 18,240: 453.60;
  // net 18,240 - 1,014 - 453.60 - 600 = 16,172.40, the same as relief at source for a basic rate taxpayer.
  const net = takeHomePay({ gross: 18240, pension: 'net' }).values;
  assert.deepEqual(pick(net, ['tax', 'ni', 'pensionFromPay', 'netYear']), [1014, 453.6, 600, 16172.4]);
  // Salary sacrifice of 600: pay 17,640, tax 1,014, NI (17,640 - 12,570) x 8% = 405.60; net 16,220.40.
  const sac = takeHomePay({ gross: 18240, pension: 'sacrifice' }).values;
  assert.deepEqual(pick(sac, ['tax', 'ni', 'netYear', 'pensionTotal']), [1014, 405.6, 16220.4, 960]);
  // Qualifying earnings stop at 50,270: on 60,000, 5% of (50,270 - 6,240) = 2,201.50; nothing below 6,240.
  assert.equal(takeHomePay({ gross: 60000, pension: 'net' }).values.pensionFromPay, 2201.5);
  assert.equal(takeHomePay({ gross: 6000, pension: 'net' }).values.pensionFromPay, 0);
  // Higher rate, 5% of all pay on 60,000 (3,000). Net pay: tax on 57,000: 37,700 x 20% + 6,730 x 40% = 10,232,
  // NI 3,210.60, net 43,557.40. Relief at source: tax 11,432, 2,400 from pay, net 42,957.40; the other 600 of
  // higher rate relief is claimed from HMRC.
  const hn = takeHomePay({ gross: 60000, pension: 'net', pensionBasis: 'full' }).values;
  const hr = takeHomePay({ gross: 60000, pension: 'ras', pensionBasis: 'full' }).values;
  assert.deepEqual(pick(hn, ['tax', 'ni', 'netYear']), [10232, 3210.6, 43557.4]);
  assert.deepEqual(pick(hr, ['tax', 'pensionFromPay', 'netYear']), [11432, 2400, 42957.4]);
  // Net pay of 10% on 110,000 (11,000) brings the taxed pay to 99,000: the full allowance comes back.
  // Tax 37,700 x 20% + 48,730 x 40% = 27,032; NI 3,016 + 59,730 x 2% = 4,210.60; net 67,757.40.
  assert.deepEqual(pick(takeHomePay({ gross: 110000, pension: 'net', pensionPct: 10, pensionBasis: 'full' }).values, ['personalAllowance', 'tax', 'netYear']), [12570, 27032, 67757.4]);
  // Salary sacrifice also lowers the pay the student loan is worked out on: 35,000 - 1,438 = 33,562, monthly
  // 2,796.83; (2,796.83 - 2,448.75) x 9% = 31.33 -> 31. Tax 4,198.40, NI (33,562 - 12,570) x 8% = 1,679.36.
  const ss = takeHomePay({ gross: 35000, pension: 'sacrifice', studentPlan: 'plan2' }).values;
  assert.deepEqual(pick(ss, ['studentLoan', 'tax', 'ni', 'netYear']), [372, 4198.4, 1679.36, 27312.24]);
  assert.throws(() => takeHomePay({ gross: 30000, pension: 'other' }), (e) => e.code === 'invalid_option' && e.field === 'pension');
  assert.throws(() => takeHomePay({ gross: 30000, studentPlan: 'plan3' }), (e) => e.code === 'invalid_option' && e.field === 'studentPlan');
});

// ---- Brazil 13th month pay: two instalments, INSS and IRRF -------------------------------------------
test('13th month: the 2026 IRRF table and the Lei 15.270/2025 reduction match the Receita Federal worked examples', () => {
  // Receita Federal, Exemplos de aplicação da Lei 15.270/2025 (the INSS figures of those examples use the 2025
  // table, so only their IRRF steps are checked): base 2,428.00 -> 0; 3,392.80 x 15% - 394.16 = 114.76, all of it
  // reduced on 4,000; 4,392.80 x 22.5% - 675.49 = 312.89, all reduced on 5,000; 5,350.40 x 27.5% - 908.73 = 562.63,
  // reduction 978.62 - 0.133145 x 6,000 = 179.75 (382.88 left); 7,000 x 27.5% - 908.73 = 1,016.27, no reduction on 7,607.20.
  assert.deepEqual([2428, 3392.8, 4392.8, 5350.4, 7000].map(irrfByTable), [0, 114.76, 312.89, 562.63, 1016.27]);
  assert.deepEqual([[4000, 114.76], [5000, 312.89], [6000, 562.63], [7607.2, 1016.27]].map(([i, t]) => irrfReduction2026(i, t)), [114.76, 312.89, 179.75, 0]);
  // Band edges: 2,428.80 is exempt, 2,428.81 is in the 7.5% band (2,428.81 x 7.5% - 182.16 = 0.0008 -> 0.00).
  assert.deepEqual([irrfByTable(2428.8), irrfByTable(2826.65), irrfByTable(2826.66)], [0, 29.84, 29.84]);
  // Reduction at 7,350.00: 978.62 - 0.133145 x 7,350 = 978.62 - 978.61575 = 0.00425, 0.00 to the cent.
  assert.equal(irrfReduction2026(7350, 500), 0);
});

test('13th month: two instalments net of INSS and IRRF (Lei 4.749/1965, Decreto 10.854/2021, 2026 tables); gross view unchanged', () => {
  held('13th-month-pay-calculator');
  const T = { country: 'br', salary: 3000, start: '2026-01-01', end: '2026-12-31', monthsLost: 0, dailySalary: 400, aguinaldoDays: 15, daysWorked: 365, yearDays: 365 };
  const net = (o) => rl13thMonth({ ...T, view: 'net', ...o }).values;
  const K = ['amount', 'first', 'inss', 'irrf', 'second', 'net', 'deduction', 'payment'];
  // Defaults and examples: the gross 13th as before, no instalment figures.
  assert.deepEqual(pick(run('13th-month-pay-calculator'), ['amount', 'months', 'first', 'second', 'net']), [3000, 12, null, null, null]);
  assert.deepEqual(['hired10', 'left14', 'mx182'].map((id) => example('13th-month-pay-calculator', id).amount), [2500, 2400, 2991.78]);
  // 3,000, a full year: first = 3,000 / 2 = 1,500. INSS: 1,621 x 7.5% + 1,281.84 x 9% + 97.16 x 12% = 121.575 +
  // 115.3656 + 11.6592 = 248.60. IRRF: 607.20 > 248.60, base 2,392.80, exempt. Second 3,000 - 1,500 - 248.60 = 1,251.40.
  assert.deepEqual(pick(net({}), K), [3000, 1500, 248.6, 0, 1251.4, 2751.4, 'simplified', 'twoInstalments']);
  // 6,000: INSS 121.575 + 115.3656 + 1,451.43 x 12% (174.1716) + 1,645.73 x 14% (230.4022) = 641.51; base 6,000 -
  // 641.51 = 5,358.49; 5,358.49 x 27.5% - 908.73 = 564.85; reduction 978.62 - 798.87 = 179.75; IRRF 385.10.
  // Second 6,000 - 3,000 - 641.51 - 385.10 = 1,973.39.
  assert.deepEqual(pick(net({ salary: 6000 }), K), [6000, 3000, 641.51, 385.1, 1973.39, 4973.39, 'legal', 'twoInstalments']);
  // Two dependants: base 6,000 - 641.51 - 2 x 189.59 = 4,979.31; x 27.5% - 908.73 = 460.58; - 179.75 = 280.83.
  assert.equal(net({ salary: 6000, dependants: 2 }).irrf, 280.83);
  // 8,000, above 7,350: INSS 121.575 + 115.3656 + 174.1716 + 3,645.73 x 14% = 921.51; base 7,078.49;
  // 7,078.49 x 27.5% - 908.73 = 1,037.85, no reduction.
  assert.deepEqual(pick(net({ salary: 8000 }), ['inss', 'irrf']), [921.51, 1037.85]);
  // Above the ceiling of 8,475.55 the INSS stops: 121.575 + 115.3656 + 174.1716 + 4,121.28 x 14% = 988.09.
  assert.equal(br13Deductions(10000, 0).inss, 988.09);
  // Hired on 10 March: 13th = 10/12 of 3,000 = 2,500; advance = half of 1/12 per month of service above 15 days up
  // to 30 November (March 22 days, April to November: 9) = 3,000 / 12 x 9 / 2 = 1,125. INSS 121.575 + 879 x 9%
  // = 200.685 -> 200.69. Second 2,500 - 1,125 - 200.69 = 1,174.31.
  assert.deepEqual(pick(net({ start: '2026-03-10' }), ['amount', 'first', 'inss', 'second']), [2500, 1125, 200.69, 1174.31]);
  // Hired on 17 March: March has 15 days, a month for the 13th (15 or more) but not for the advance (above 15).
  assert.deepEqual(pick(net({ start: '2026-03-17' }), ['amount', 'first']), [2500, 1000]);
  // Contract ended on 14 July: no advance by the rule, the whole 13th at the end of the contract:
  // 2,400 - INSS (121.575 + 779 x 9% = 191.685 -> 191.69) = 2,208.31.
  assert.deepEqual(pick(net({ salary: 4800, end: '2026-07-14' }), K), [2400, 0, 191.69, 0, 2208.31, 2208.31, 'simplified', 'onExit']);
  // The amount received instead of the rule: 3,000 - 1,400 - 248.60 = 1,351.40.
  assert.equal(net({ firstInstalment: 'amount', firstAmount: 1400 }).second, 1351.4);
  // Mexico: the aguinaldo only, whatever the view.
  // No Brazilian instalments for an aguinaldo: null, as every engine with modes returns the results of another rule.
  assert.equal(rl13thMonth({ ...T, country: 'mx', view: 'net' }).values.first, null);
  const t = engineToolBySlug('13th-month-pay-calculator');
  for (const n of ['firstInstalment', 'firstAmount', 'dependants']) assert.equal(t.inputs.find((i) => i.name === n).advanced, true, n);
  assert.equal(t.inputs.find((i) => i.name === 'view').default, 'gross');
});

// ---- Brazil seguro-desemprego: the number of instalments -----------------------------------------------
test('seguro-desemprego: instalments by claim and months worked (Lei 7.998/1990, art. 4 § 2); the entered number stays the default', () => {
  held('unemployment-benefit-calculator');
  // Default: average 3,000, (3,000 - 2,222.17) x 0.5 + 1,777.74 = 2,166.655 -> 2,166.66, 3 instalments entered.
  assert.deepEqual(pick(run('unemployment-benefit-calculator'), ['instalment', 'instalments', 'total', 'rule']), [2166.66, 3, 6499.98, null]);
  assert.equal(example('unemployment-benefit-calculator', 'floor').instalment, 1621);
  assert.equal(example('unemployment-benefit-calculator', 'top').total, 12593.25);
  // Art. 4 § 2: first claim 4 (12 to 23 months), 5 (24 or more); second 3 (9 to 11), 4 (12 to 23), 5 (24 or more);
  // third or later 3 (6 to 11), 4 (12 to 23), 5 (24 or more); fewer months: none.
  const count = (claim, months) => seguroInstalmentCount(claim, months);
  assert.deepEqual([0, 11, 12, 23, 24, 36].map((m) => count('first', m)), [0, 0, 4, 4, 5, 5]);
  assert.deepEqual([8, 9, 11, 12, 23, 24].map((m) => count('second', m)), [0, 3, 3, 4, 4, 5]);
  assert.deepEqual([5, 6, 11, 12, 23, 24].map((m) => count('third', m)), [0, 3, 3, 4, 4, 5]);
  const sd = (o) => rlSeguro({ salary1: 3000, salary2: 3000, salary3: 3000, count: 'byLaw', ...o }).values;
  // First claim with 24 months: 5 x 2,166.66 = 10,833.30.
  assert.deepEqual(pick(sd({ claim: 'first', monthsWorked: 24 }), ['instalments', 'total', 'rule']), [5, 10833.3, 'first5']);
  assert.deepEqual(pick(sd({ claim: 'second', monthsWorked: 10 }), ['instalments', 'total', 'rule']), [3, 6499.98, 'second3']);
  // First claim with 11 months: no instalment; the headline gives the reason.
  assert.deepEqual(pick(sd({ claim: 'first', monthsWorked: 11 }), ['instalment', 'instalments', 'total', 'rule']), [null, 0, 0, 'firstNone']);
  const t = engineToolBySlug('unemployment-benefit-calculator');
  assert.equal(t.output.headline.ifNull, 'rule');
  for (const k of ['first4', 'first5', 'firstNone', 'second3', 'second4', 'second5', 'secondNone', 'third3', 'third4', 'third5', 'thirdNone']) assert.ok(t.terms[k], k);
  assert.equal(t.inputs.find((i) => i.name === 'count').default, 'manual');
});

// ---- Poland pension indexation -----------------------------------------------------------------------
test('Poland pension: the 2026 index stays (Monitor Polski 2026 poz. 202); the 2027 index is not published and the page says so', () => {
  held('poland-pension-calculator');
  // Komunikat of 11 February 2026: 105.3%. ZUS: minimum pension 1,978.49 from 1 March 2026.
  assert.deepEqual([PL_INDEX_2026, PL_MIN_PENSION_2026], [1.053, 1978.49]);
  // 3,000 x 1.053 = 3,159.00 (default, unchanged).
  assert.deepEqual(pick(run('poland-pension-calculator'), ['pension', 'increase']), [3159, 159]);
  const t = engineToolBySlug('poland-pension-calculator');
  assert.match(t.limits[0], /1 March 2027 was not published on 27 December 2026/);
  assert.match(t.limits[0], /Dz\.U\. 2026 poz\. 1018/);
  assert.ok(t.sources.some((s) => /Monitor Polski 2026 poz\. 202/.test(s.name)));
});

// ---- Spain plusvalía municipal --------------------------------------------------------------------------
test('plusvalía: the maximum coefficients of RDL 29/2026, art. 10, convalidated on 12 November 2026; no 2027 table published', () => {
  held('plusvalia-municipal-calculator');
  // RDL 29/2026, art. 10 (BOE-A-2026-20823), with effect from 1 December 2026, the same table as the consolidated
  // article 107.4: under 1 year 0.17; 1 to 20 years and more as listed.
  assert.deepEqual(PLUSVALIA_MAX_COEF, [0.17, 0.16, 0.16, 0.17, 0.17, 0.19, 0.21, 0.23, 0.24, 0.25, 0.22, 0.18, 0.14, 0.12, 0.11, 0.11, 0.11, 0.11, 0.13, 0.20, 0.30]);
  assert.equal(PLUSVALIA_TABLE_FROM, '2026-12-01');
  // Default: 50,000 x 0.22 (10 full years) = 11,000; x 30% = 3,300 (unchanged).
  assert.equal(run('plusvalia-municipal-calculator').tax, 3300);
  const t = engineToolBySlug('plusvalia-municipal-calculator');
  assert.match(t.limits[0], /convalidated on 12 November 2026/);
  assert.match(t.limits[0], /no table for 2027 had been published on 27 December 2026/);
  assert.ok(t.sources.some((s) => /BOE-A-2026-23755/.test(s.name)) && t.sources.some((s) => /BOE-A-2026-20823/.test(s.name)));
  assert.doesNotMatch(t.inputs.find((i) => i.name === 'coefSource').hint, /not confirmed/);
});

// ---- Minimum wage by country: the newest published rates --------------------------------------------
test('minimum wage: newest published rates with the date they apply from; current figures stay the default', () => {
  held('minimum-wage-by-country');
  // Default unchanged: Spain, Eurostat July 2026, 1,425 a month; 1,425 x 12 / 52 / 40 = 8.22 an hour.
  assert.deepEqual(pick(run('minimum-wage-by-country'), ['monthly', 'hourly', 'eur', 'from', 'nextStatus']), [1425, 8.22, 1425, null, null]);
  const mw = (country, hours = 40) => dfMinimumWage({ country, hours, rates: 'next' }).values;
  // Germany, § 1 MiLoV5: 14.60 x 40 x 52 / 12 = 2,530.67 a month, 30,368 a year, from 1 January 2027.
  assert.deepEqual(pick(mw('de'), ['official', 'monthly', 'yearly', 'from', 'nextStatus', 'eur']), [14.6, 2530.67, 30368, '2027-01-01', 'nextRead', null]);
  // France at 35 hours: 12.51 x 35 x 52 / 12 = 1,897.35, the monthly SMIC Service-Public gives; from 1 December 2026.
  assert.deepEqual(pick(mw('fr', 35), ['monthly', 'from']), [1897.35, '2026-12-01']);
  // Spain, Real Decreto 1013/2026: 18,004 / 12 = 1,500.33 a month (Eurostat spreads the 14 payments), 18,004 a year.
  assert.deepEqual(pick(mw('es'), ['monthly', 'yearly', 'hourly']), [1500.33, 18004, 8.66]);
  // Poland, Dz.U. 2026 poz. 1213: 4,950 PLN; 4,950 x 12 / 52 / 40 = 28.56 an hour.
  assert.deepEqual(pick(mw('pl'), ['monthly', 'hourly', 'cur']), [4950, 28.56, 'PLN']);
  for (const [k, amount] of [['nl', 15.29], ['ie', 14.94]]) assert.equal(mw(k).official, amount, k);
  for (const [k, amount] of [['cz', 24900], ['sk', 972], ['bg', 660], ['hr', 1130], ['lv', 820], ['ee', 997], ['tr', 42966]]) assert.equal(mw(k).monthly, amount, k);
  // A country without a newer official rate read keeps its current figure and says so.
  assert.deepEqual(pick(mw('uk', 37.5), ['official', 'from', 'nextStatus']), [12.71, null, 'nextNone']);
  assert.deepEqual(pick(mw('pt'), ['monthly', 'eur', 'nextStatus']), [1073, 1073, 'nextNone']);
  assert.equal(Object.keys(DF_MIN_WAGE_NEXT).length, 13);
  for (const [k, r] of Object.entries(DF_MIN_WAGE_NEXT)) {
    assert.ok(DF_MIN_WAGE[k], k);
    assert.match(r.from, /^2026-12-01$|^2027-01-01$/, k);
  }
  const rows = mw('de').all;
  assert.equal(rows.length, Object.keys(DF_MIN_WAGE).length);
  assert.deepEqual(pick(rows.find((r) => r.country === 'de'), ['perHour', 'perMonth', 'from']), [14.6, null, '2027-01-01']);
  assert.deepEqual(pick(rows.find((r) => r.country === 'us'), ['perHour', 'from']), [7.25, null]);
  const t = engineToolBySlug('minimum-wage-by-country');
  const rates = t.inputs.find((i) => i.name === 'rates');
  assert.deepEqual([rates.default, rates.advanced], ['current', true]);
  for (const k of ['milov5', 'smicDec2026', 'rijksoverheid', 'si533', 'duPl2027', 'rd1013', 'mpsvCz2027', 'skOzn2027', 'bgPms2027', 'hrNn2027', 'lvMk2027', 'eeGov2027', 'trCsgb2027', 'nextRead', 'nextNone']) assert.ok(t.terms[k], k);
});

// ---- City tourist tax: the newest published rates ---------------------------------------------------
test('city tourist tax: newest published rates with their start dates; current rates stay the default', () => {
  held('city-tourist-tax-calculator');
  // Default unchanged: Paris, 4 star, 8.45 x 2 adults x 3 nights = 50.70.
  assert.deepEqual(pick(run('city-tourist-tax-calculator'), ['total', 'from', 'nextStatus']), [50.7, null, null]);
  const ct = (o) => dfCityTax({ city: 'paris', stay: 'star4', nights: 3, guests: 2, exemptGuests: 0, price: 150, rates: 'next', ...o }).values;
  // Paris: the grid from 1 January 2027 is identical to 2026.
  assert.deepEqual(pick(ct({}), ['total', 'from', 'nextStatus']), [50.7, '2027-01-01', 'nextRead']);
  // Amsterdam from 1 January 2027: 16% x 140 = 22.40 a night, x 4 nights = 89.60.
  assert.deepEqual(pick(ct({ city: 'amsterdam', stay: 'star3', price: 140, nights: 4 }), ['perNight', 'total', 'ratePct', 'from']), [22.4, 89.6, 16, '2027-01-01']);
  // Vienna from 1 July 2027: 8% x 150 = 12.00 a night, x 3 = 36.00.
  assert.deepEqual(pick(ct({ city: 'vienna' }), ['perNight', 'total', 'from']), [12, 36, '2027-07-01']);
  // Barcelona from 1 April 2027: surcharge 6 instead of 5; holiday flat 4.50 + 6 = 10.50 x 2 adults x 7 nights (cap) = 147.
  assert.deepEqual(pick(ct({ city: 'barcelona', stay: 'rental', nights: 10, guests: 4, exemptGuests: 2, price: 180 }), ['perPerson', 'total', 'taxedNights', 'from']), [10.5, 147, 7, '2027-04-01']);
  assert.deepEqual([ct({ city: 'barcelona', stay: 'luxury' }).perPerson, ct({ city: 'barcelona', stay: 'star4' }).perPerson, ct({ city: 'barcelona', stay: 'hostel' }).perPerson], [13, 9.4, 7]);
  // Hamburg from 1 January 2027 (new § 3 HmbKTTG): 150 / 2 guests = 75 per guest, band up to 100 = 3; x 2 x 3 nights = 18.
  assert.deepEqual(pick(ct({ city: 'hamburg' }), ['perPerson', 'total', 'from']), [3, 18, '2027-01-01']);
  const band = (x) => dfHamburgBand(x, DF_HAMBURG_2027);
  assert.deepEqual([15, 15.01, 35, 35.01, 50, 100, 150, 200, 200.01, 250, 250.01].map(band), [0, 0.8, 0.8, 1.5, 1.5, 3, 4.5, 6, 7.5, 7.5, 9]);
  // The 2026 bands stay for the current rates.
  assert.deepEqual([dfHamburgBand(10), dfHamburgBand(10.01), dfHamburgBand(400), dfHamburgBand(401)], [0, 0.6, 9.6, 10.8]);
  // A city without a newer official rate keeps its current one: Berlin 7.5% x 150 x 3 = 33.75.
  assert.deepEqual(pick(ct({ city: 'berlin' }), ['total', 'from', 'nextStatus']), [33.75, null, 'nextNone']);
  const rows = ct({}).compare;
  // The same stay in Amsterdam from 1 January 2027: 16% x 150 x 3 nights = 72.
  assert.deepEqual(pick(rows.find((r) => r.city === 'amsterdam'), ['total', 'from']), [72, '2027-01-01']);
  assert.deepEqual(pick(rows.find((r) => r.city === 'berlin'), ['total', 'from']), [33.75, null]);
  assert.deepEqual(Object.keys(DF_CITY_TAX_NEXT).sort(), ['amsterdam', 'barcelona', 'hamburg', 'paris', 'vienna']);
  const t = engineToolBySlug('city-tourist-tax-calculator');
  const rates = t.inputs.find((i) => i.name === 'rates');
  assert.deepEqual([rates.default, rates.advanced], ['current', true]);
  assert.ok(t.terms.nextRead && t.terms.nextNone);
  for (const ex of t.examples) assert.equal(ex.input.rates, undefined, ex.id);
});
