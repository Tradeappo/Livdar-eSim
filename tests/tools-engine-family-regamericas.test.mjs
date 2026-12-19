// Family regamericas: engine values checked by hand. Every worked case of the
// domain review (401(k), IRA, FGTS, PTU, IKE and IKZE) and each page's own
// worked example is reproduced here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ra401k, raIra, raFgts, raPtu, raIkeIkze, raFutureValue, k401CatchUp, iraRange, iraReduced, ikzeLimit } from '../lib/tools-engine/families/regamericas/engines.js';
import { TOOLS } from '../lib/tools-engine/families/regamericas/tools.js';

const code = (fn, c, field) => assert.throws(fn, (e) => e.code === c && e.field === field);
const pick = (v, keys) => keys.map((k) => v[k]);
const tool = (slug) => TOOLS(() => ({ name: 'currency', type: 'select', options: [] })).find((t) => t.slug === slug);

const K = { year: '2026', age: 40, salary: 100000, deferralMode: 'pct', deferralPct: 10, deferralAmount: 10000, matchPct: 50, matchCapPct: 6, startBalance: 0, returnPct: 5, years: 25 };
const ask = (o) => ra401k({ ...K, deferralMode: 'amount', deferralAmount: 40000, ...o }).values;
const I = { year: '2026', account: 'roth', age: 35, filing: 'single', coverage: 'none', magi: 60000, compensation: 60000, contribution: 7500, startBalance: 0, returnPct: 5, years: 25 };
const F = { salary: 3000, months: 24, startBalance: 0, trPct: 0, exit: 'semJustaCausa' };
const P = { source: 'renta', rentaGravable: 10000000, ptuPct: 10, pool: 1000000, totalDays: 7300, employeeDays: 365, totalSalaries: 6000000, employeeSalary: 300000, worker: 'regular', highestUnionSalary: 0, platformHours: 0, exempt: false, dailyQuota: 822, capDays: 90, avgPtu: 30000, taxDueDate: '2027-03-31' };
const Z = { account: 'ikze', forecastWage: 10033, selfEmployed: false, ikeLimit: 30099, contribution: 15000, taxRatePct: 32, returnPct: 5, years: 20 };

// ---- RA001 401(k) ----

test('401(k) review cases 1 to 7: deferral limits and catch-ups', () => {
  // 1: 2026, age 40, 30% of 100,000 is capped at 24,500.
  assert.deepEqual(pick(ra401k({ ...K, deferralPct: 30 }).values, ['allowed', 'limit', 'notAllowed']), [24500, 24500, 5500]);
  // 2: 2026, age 55, 40,000 asked: 24,500 + 8,000 = 32,500.
  assert.deepEqual(pick(ask({ age: 55 }), ['allowed', 'catchUpUsed']), [32500, 8000]);
  // 3: 2026, age 61: 24,500 + 11,250 = 35,750.
  assert.equal(ask({ age: 61 }).allowed, 35750);
  // 4: 2027, age 45: 25,500.
  assert.equal(ask({ year: '2027', age: 45 }).allowed, 25500);
  // 5: 2027, age 50: 34,000, the total the IRS states.
  assert.equal(ask({ year: '2027', age: 50 }).allowed, 34000);
  // 6: 2027, age 62: 25,500 + 11,750 = 37,250.
  assert.equal(ask({ year: '2027', age: 62 }).allowed, 37250);
  // 7: 2026, age 64: back to the normal catch-up, 32,500.
  assert.equal(ask({ age: 64 }).allowed, 32500);
  assert.deepEqual([49, 50, 59, 60, 63, 64].map((a) => k401CatchUp('2026', a)), [0, 8000, 8000, 11250, 11250, 8000]);
});

test('401(k) review case 8: 10,000 a year at the year end, 5%, 10 years', () => {
  assert.equal(Math.round(raFutureValue(0, 10000, 0.05, 10) * 100) / 100, 125778.93);
  const v = ra401k({ ...K, deferralMode: 'amount', deferralAmount: 10000, matchPct: 0, years: 10 }).values;
  assert.deepEqual(pick(v, ['yearly', 'projected', 'contributed']), [10000, 125778.93, 100000]);
});

test('401(k) page example: 10% of 100,000 with a 50% match up to 6%, 25 years at 5%', () => {
  // Match 0.5 x min(10,000, 6,000) = 3,000; 13,000 x (1.05^25 - 1) / 0.05 = 620,452.28.
  const v = ra401k({ ...K }).values;
  assert.deepEqual(pick(v, ['allowed', 'employer', 'yearly', 'projected', 'overallStatus', 'overallRoom']), [10000, 3000, 13000, 620452.28, 'overallOk', 59000]);
  assert.equal(v.table.length, 25);
  assert.match(tool('401k-calculator').answer, /620,452\.28/);
});

test('401(k): the 2026 overall limit, catch-ups not counted; 2027 not checked; salary caps the deferral', () => {
  // Age 55, 32,500 deferred (8,000 of it catch-up) and a 100% match on all pay:
  // additions 24,500 + 32,500 = 57,000, within the lesser of 60,000 of pay or 72,000.
  const over = ask({ age: 55, salary: 60000, matchPct: 100, matchCapPct: 100 });
  assert.deepEqual(pick(over, ['additions', 'overallRoom', 'overallStatus']), [57000, 3000, 'overallOk']);
  const big = ask({ age: 55, salary: 40000, matchPct: 100, matchCapPct: 100 });
  // Deferral 32,500, match 32,500: additions 24,500 + 32,500 = 57,000 > 40,000 of pay.
  assert.deepEqual(pick(big, ['additions', 'overallStatus', 'overallRoom']), [57000, 'overallOver', -17000]);
  assert.deepEqual(pick(ask({ year: '2027' }), ['overallStatus', 'overallRoom']), ['overallUnchecked', null]);
  assert.equal(ask({ salary: 12000 }).allowed, 12000);
});

test('401(k): bad input codes', () => {
  code(() => ra401k({ ...K, year: '2025' }), 'invalid_option', 'year');
  code(() => ra401k({ ...K, age: 17 }), 'below_min', 'age');
  code(() => ra401k({ ...K, years: 2.5 }), 'not_an_integer', 'years');
  code(() => ra401k({ ...K, deferralPct: 101 }), 'above_max', 'deferralPct');
});

// ---- RA002 IRA ----

test('IRA review cases 1 to 3: the limit, age 50 and compensation', () => {
  assert.equal(raIra({ ...I }).values.allowed, 7500);
  assert.equal(raIra({ ...I, age: 52 }).values.allowed, 8600);
  assert.equal(raIra({ ...I, age: 30, compensation: 5000, magi: 5000 }).values.allowed, 5000);
  assert.equal(raIra({ ...I, year: '2027', age: 50 }).values.limit, 8600);
});

test('IRA review cases 4, 5 and 8: Roth phase-out, pro rata before the IRS rounding', () => {
  // 4: (168,000 - 160,500) / 15,000 x 7,500 = 3,750.
  assert.deepEqual(pick(raIra({ ...I, magi: 160500, compensation: 160500 }).values, ['allowed', 'phase', 'rangeFrom', 'rangeTo']), [3750, 'inside', 153000, 168000]);
  // 5: above the range.
  assert.deepEqual(pick(raIra({ ...I, magi: 170000, compensation: 170000 }).values, ['allowed', 'phase']), [0, 'above']);
  // 8: 2027, jointly, (260,000 - 255,000) / 10,000 x 7,500 = 3,750.
  assert.equal(raIra({ ...I, year: '2027', filing: 'mfj', magi: 255000, compensation: 255000 }).values.allowed, 3750);
});

test('IRA review cases 6 and 7: traditional deduction', () => {
  // 6: 2026, single covered, 86,000: (91,000 - 86,000) / 10,000 x 7,500 = 3,750 deductible.
  assert.deepEqual(pick(raIra({ ...I, account: 'traditional', coverage: 'self', magi: 86000, compensation: 86000 }).values, ['allowed', 'deductible', 'nondeductible']), [7500, 3750, 3750]);
  // 7: 2027, single covered, 80,000: below 83,000, fully deductible.
  assert.deepEqual(pick(raIra({ ...I, year: '2027', account: 'traditional', coverage: 'self', magi: 80000, compensation: 80000 }).values, ['deductible', 'phase']), [7500, 'below']);
});

test('IRA ranges: every 2026 and 2027 range of IR-2026-136', () => {
  assert.deepEqual(iraRange('roth', '2026', 'single'), [153000, 168000]);
  assert.deepEqual(iraRange('roth', '2027', 'single'), [158000, 173000]);
  assert.deepEqual(iraRange('roth', '2026', 'mfj'), [242000, 252000]);
  assert.deepEqual(iraRange('roth', '2027', 'mfj'), [250000, 260000]);
  assert.deepEqual(iraRange('roth', '2027', 'mfs'), [0, 10000]);
  assert.deepEqual(iraRange('traditional', '2026', 'single', 'self'), [81000, 91000]);
  assert.deepEqual(iraRange('traditional', '2027', 'single', 'self'), [83000, 93000]);
  assert.deepEqual(iraRange('traditional', '2026', 'mfj', 'self'), [129000, 149000]);
  assert.deepEqual(iraRange('traditional', '2027', 'mfj', 'self'), [133000, 153000]);
  assert.deepEqual(iraRange('traditional', '2026', 'mfj', 'spouse'), [242000, 252000]);
  assert.deepEqual(iraRange('traditional', '2027', 'mfj', 'spouse'), [250000, 260000]);
  assert.deepEqual(iraRange('traditional', '2026', 'mfs', 'spouse'), [0, 10000]);
  assert.equal(iraRange('traditional', '2026', 'mfj', 'none'), null);
  assert.equal(iraRange('traditional', '2026', 'single', 'spouse'), null);
  assert.equal(iraReduced(8600, 160500, [153000, 168000]), 4300);
});

test('IRA page example: Roth 7,500 a year for 25 years at 5%', () => {
  const v = raIra({ ...I }).values;
  // 7,500 x (1.05^25 - 1) / 0.05 = 357,953.24.
  assert.deepEqual(pick(v, ['allowed', 'contributed', 'excess', 'deductible', 'projected']), [7500, 7500, 0, null, 357953.24]);
  assert.match(tool('ira-calculator').answer, /3,750/);
  code(() => raIra({ ...I, filing: 'hoh' }), 'invalid_option', 'filing');
});

// ---- RA003 FGTS ----

test('FGTS review cases 1 to 3: the 8% deposit and the projection', () => {
  const v = raFgts({ ...F }).values;
  assert.equal(v.deposit, 240);
  assert.equal(raFgts({ ...F, months: 12 }).values.deposited, 2880);
  // 24 deposits of 240 at 3% a year compounded monthly (1.03^(1/12)), TR 0.
  assert.deepEqual(pick(v, ['deposited', 'balance', 'growth', 'monthlyRatePct']), [5760, 5926.36, 166.36, 0.2466]);
  assert.deepEqual(v.table.map((r) => r.month), [12, 24]);
});

test('FGTS review cases 4 to 6: the fine and the withdrawal', () => {
  const base = { salary: 0, months: 1, startBalance: 10000, trPct: 0 };
  // The fine is worked out on the balance: 10,000 with no interest in the month is checked through finePct.
  assert.equal(Math.round(10000 * raFgts({ ...base, exit: 'semJustaCausa' }).values.finePct) / 100, 4000);
  assert.equal(Math.round(10000 * raFgts({ ...base, exit: 'culpaReciproca' }).values.finePct) / 100, 2000);
  assert.equal(raFgts({ ...base, exit: 'forcaMaior' }).values.finePct, 20);
  const resign = raFgts({ ...F, exit: 'pedido' }).values;
  assert.deepEqual(pick(resign, ['fine', 'withdrawal', 'available']), [0, 'no', 0]);
  assert.deepEqual(pick(raFgts({ ...F, exit: 'justaCausa' }).values, ['fine', 'withdrawal']), [0, 'no']);
  // One month on 10,000: 10,000 x 1.03^(1/12) = 10,024.66, fine 20% = 2,004.93.
  assert.deepEqual(pick(raFgts({ ...base, exit: 'culpaReciproca' }).values, ['balance', 'fine', 'available']), [10024.66, 2004.93, 12029.59]);
});

test('FGTS page example: 24 months of 3,000, dismissal without just cause', () => {
  assert.deepEqual(pick(raFgts({ ...F }).values, ['fine', 'withdrawal', 'available']), [2370.54, 'yes', 8296.9]);
  assert.match(tool('fgts-calculator').answer, /2,370\.54/);
  // TR of 0.1% a month raises the monthly factor to 1.001 x 1.0024663.
  assert.equal(raFgts({ ...F, trPct: 0.1 }).values.monthlyRatePct, 0.3469);
  code(() => raFgts({ ...F, months: 0 }), 'below_min', 'months');
  code(() => raFgts({ ...F, exit: 'quit' }), 'invalid_option', 'exit');
});

// ---- RA004 PTU ----

test('PTU review cases 1 to 3: the amount, the two halves', () => {
  const v = raPtu({ ...P }).values;
  assert.deepEqual(pick(v, ['distributable', 'half', 'dayPart', 'salaryPart', 'beforeCap']), [1000000, 500000, 25000, 25000, 50000]);
  assert.equal(raPtu({ ...P, source: 'pool', pool: 1000000, rentaGravable: 0 }).values.share, 50000);
});

test('PTU review case 4: the cap of art. 127 VIII', () => {
  // As printed, 822 a day gives 3 months of 73,980 (90 days), above 50,000: no cut.
  assert.deepEqual(pick(raPtu({ ...P }).values, ['threeMonths', 'cap', 'share', 'cut']), [73980, 73980, 50000, 0]);
  // The case's figure of 24,660 for three months (274 a day x 90): cap = max(24,660, 30,000) = 30,000.
  assert.deepEqual(pick(raPtu({ ...P, dailyQuota: 274 }).values, ['threeMonths', 'cap', 'share', 'cut']), [24660, 30000, 30000, 20000]);
});

test('PTU review cases 5 to 8: who takes part and the deadline', () => {
  assert.deepEqual(pick(raPtu({ ...P, worker: 'director' }).values, ['share', 'status']), [0, 'director']);
  assert.deepEqual(pick(raPtu({ ...P, worker: 'eventual', employeeDays: 45 }).values, ['share', 'status']), [0, 'eventualShort']);
  assert.equal(raPtu({ ...P, worker: 'eventual', employeeDays: 60 }).values.status, 'eligible');
  assert.deepEqual(pick(raPtu({ ...P, exempt: true }).values, ['share', 'status', 'deadline']), [0, 'exempt', null]);
  assert.equal(raPtu({ ...P }).values.deadline, '2027-05-30');
  assert.equal(raPtu({ ...P, worker: 'domestic' }).values.share, 0);
  assert.equal(raPtu({ ...P, worker: 'platform', platformHours: 287 }).values.status, 'platformShort');
  assert.equal(raPtu({ ...P, worker: 'platform', platformHours: 288 }).values.share, 50000);
});

test('PTU: trust employee salary capped at the highest unionised salary plus 20%', () => {
  // 1.2 x 200,000 = 240,000 counted: 500,000 x 240,000 / 6,000,000 = 20,000.
  const v = raPtu({ ...P, worker: 'trust', highestUnionSalary: 200000 }).values;
  assert.deepEqual(pick(v, ['status', 'salaryCounted', 'salaryPart', 'share']), ['trust', 240000, 20000, 45000]);
  code(() => raPtu({ ...P, employeeDays: 400 }), 'above_max', 'employeeDays');
  code(() => raPtu({ ...P, totalDays: 300 }), 'above_max', 'employeeDays');
  code(() => raPtu({ ...P, employeeSalary: 7000000 }), 'above_max', 'employeeSalary');
  code(() => raPtu({ ...P, taxDueDate: '2027-02-30x' }), 'invalid_date', 'taxDueDate');
});

test('PTU page example', () => {
  assert.match(tool('ptu-calculator').answer, /25,000 \+ 25,000 = 50,000/);
  assert.match(tool('ptu-calculator').answer, /30 May 2027/);
});

// ---- RA005 IKE and IKZE ----

test('IKE and IKZE review case 1: limits from a forecast wage of 10,033', () => {
  assert.equal(ikzeLimit(10033, false), 12039.6);
  assert.equal(ikzeLimit(10033, true), 18059.4);
  // The IKE default the page shows is 3 x 10,033 (rule not verified, so it is an input).
  const ike = tool('ike-ikze-calculator').inputs.find((f) => f.name === 'ikeLimit').default;
  assert.equal(ike, 3 * 10033);
});

test('IKE and IKZE review cases 2 to 4 and 6', () => {
  const v = raIkeIkze({ ...Z }).values;
  // 2: 15,000 capped at 12,039.60. 3: 32% relief 3,852.67.
  assert.deepEqual(pick(v, ['allowed', 'excess', 'relief', 'netCost', 'limitBasis']), [12039.6, 2960.4, 3852.67, 8186.93, 'wageEmployee']);
  // 4: 12% relief 1,444.75.
  assert.equal(raIkeIkze({ ...Z, taxRatePct: 12 }).values.relief, 1444.75);
  // 6: a lower new limit gives way to the previous year's.
  assert.deepEqual(pick(raIkeIkze({ ...Z, forecastWage: 9000, prevLimit: 11304 }).values, ['limit', 'limitBasis']), [11304, 'previousYear']);
  assert.equal(raIkeIkze({ ...Z, prevLimit: 11304 }).values.limit, 12039.6);
});

test('IKE and IKZE page example and the IKE account', () => {
  // 12,039.60 x (1.05^20 - 1) / 0.05 = 398,100.86.
  assert.equal(raIkeIkze({ ...Z }).values.projected, 398100.86);
  assert.match(tool('ike-ikze-calculator').answer, /398,100\.86/);
  assert.deepEqual(pick(raIkeIkze({ ...Z, account: 'ike', contribution: 40000 }).values, ['limit', 'allowed', 'relief', 'limitBasis']), [30099, 30099, 0, 'ikeEntered']);
  assert.deepEqual(pick(raIkeIkze({ ...Z, selfEmployed: true, contribution: 20000 }).values, ['allowed', 'limitBasis']), [18059.4, 'wageBusiness']);
  code(() => raIkeIkze({ ...Z, account: 'ppk' }), 'invalid_option', 'account');
  code(() => raIkeIkze({ ...Z, prevLimit: -1 }), 'below_min', 'prevLimit');
});

test('regamericas: every tool is regulated, HOLD, batch 21, in its national currency', () => {
  const tools = TOOLS(() => ({ name: 'currency', type: 'select', options: [] }));
  assert.deepEqual(tools.map((t) => t.id), ['RA001', 'RA002', 'RA003', 'RA004', 'RA005']);
  assert.deepEqual(tools.map((t) => t.productCurrency), ['USD', 'USD', 'BRL', 'MXN', 'PLN']);
  for (const t of tools) {
    assert.equal(t.status, 'HOLD');
    assert.equal(t.riskClass, 'regulated');
    assert.equal(t.batch, 21);
    assert.equal(t.simulation, true);
    assert.ok(t.sources.length >= 1 && t.sources.every((s) => /read on 19 December 2026/.test(s.name)), `${t.slug}: dated sources`);
    assert.ok(t.inputs.find((f) => f.name === 'currency').default === t.productCurrency);
  }
});
