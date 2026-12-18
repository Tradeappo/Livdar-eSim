// Family money_borrow: exact values of every engine, checked by hand
// (standard annuity formula, bisection for the rates, month by month runs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, mbPayment, mbSolveRate, mbAmortize } from '../lib/tools-engine/families/money_borrow/engines.js';
import { TOOLS } from '../lib/tools-engine/families/money_borrow/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const { mbAutoLoan, mbLoanApr, mbInterestRate, mbRefinance, mbConsolidation, mbCarLease } = ENGINES.EVERYDAY;
const code = (fn, input) => {
  try { fn(input); } catch (e) { return [e.code, e.field]; }
  return null;
};
const tools = TOOLS((o = {}) => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }], ...o }));
const tool = (slug) => tools.find((t) => t.slug === slug);
const run = (slug, input) => { const t = tool(slug); return runTool(t, { ...resolveDefaults(t, { today: '2027-01-15' }), ...input }); };

test('helpers: payment, rate solver and amortization', () => {
  assert.equal(Math.round(mbPayment(25000, 0.07 / 12, 60) * 100) / 100, 495.03);
  assert.equal(mbPayment(1200, 0, 12), 100);
  assert.ok(Math.abs(mbSolveRate(mbPayment(25000, 0.07 / 12, 60), 60, 25000) * 1200 - 7) < 1e-9);
  assert.equal(mbSolveRate(100, 12, 1200), 0);
  assert.equal(mbSolveRate(99, 12, 1200), null, 'payments below the amount: rate below zero');
  assert.equal(mbAmortize(1000, 0.02, 20), null, 'payment equal to the interest never clears it');
  assert.deepEqual(mbAmortize(1200, 0, 100), { months: 12, interest: 0 });
  assert.equal(mbAmortize(100000, 0.03 / 12, 260), null, 'covers the interest but needs about 1,305 months: over the 1,200 month cap');
});

test('auto loan: trade-in, tax on the net price, fees rolled in, term table', () => {
  const v = mbAutoLoan({ price: 35000, tradeIn: 5000, down: 3000, taxPct: 7, taxBase: 'net', fees: 800, rollIn: true, aprPct: 6.5, months: 60 }).values;
  assert.equal(v.salesTax, 2100, '7% of 30,000');
  assert.equal(v.financed, 29900, '35,000 minus 5,000 minus 3,000 + 2,100 + 800');
  assert.equal(v.payment, 585.03);
  assert.equal(v.totalInterest, 5201.67);
  assert.equal(v.upfront, 3000);
  assert.equal(v.totalPaid, 38101.67);
  assert.equal(v.totalCost, 43101.67, 'price + tax + fees + interest');
  assert.deepEqual(v.terms.map((r) => r.months), [24, 36, 48, 60, 72, 84]);
  assert.deepEqual(v.terms[4], { months: 72, payment: 502.62, interest: 6288.42, paid: 36188.42 });
  assert.equal(v.terms[3].payment, v.payment);
});

test('auto loan: tax on the full price, cash fees, negative equity, string term', () => {
  const full = mbAutoLoan({ price: 28000, tradeIn: 0, down: 2000, taxPct: 6, taxBase: 'price', fees: 500, aprPct: 7.5, months: '72' }).values;
  assert.equal(full.salesTax, 1680);
  assert.equal(full.financed, 28180);
  assert.equal(full.payment, 487.24);
  const cash = mbAutoLoan({ price: 35000, tradeIn: 5000, down: 3000, taxPct: 7, taxBase: 'net', fees: 800, rollIn: false, aprPct: 6.5, months: 48 }).values;
  assert.equal(cash.financed, 27000);
  assert.equal(cash.upfront, 5900, 'down payment + tax + fees');
  assert.equal(cash.payment, 640.3);
  const taxedOnPrice = mbAutoLoan({ price: 35000, tradeIn: 5000, down: 3000, taxPct: 7, taxBase: 'price', fees: 800, aprPct: 6.5, months: 60 }).values;
  assert.equal(taxedOnPrice.salesTax, 2450);
  const owed = mbAutoLoan({ price: 20000, tradeIn: 4000, owed: 6000, down: 0, taxPct: 0, fees: 0, aprPct: 0, months: 24 }).values;
  assert.equal(owed.financed, 22000, 'the 2,000 of negative equity is financed');
  assert.equal(owed.payment, 916.67);
  assert.equal(owed.totalInterest, 0);
  assert.equal(owed.totalPaid, 22000);
  assert.equal(owed.totalCost, 26000, 'price + the 6,000 still owed: total paid + trade-in value');
  const withOwed = mbAutoLoan({ price: 35000, tradeIn: 5000, owed: 2000, down: 3000, taxPct: 7, taxBase: 'net', fees: 800, aprPct: 6.5, months: 60 }).values;
  assert.equal(withOwed.financed, 31900);
  assert.equal(withOwed.payment, 624.16);
  assert.equal(withOwed.totalCost, Math.round((withOwed.totalPaid + 5000) * 100) / 100, 'total cost = total paid + trade-in value');
});

test('auto loan: bad input codes', () => {
  const base = { price: 35000, tradeIn: 5000, down: 3000, taxPct: 7, taxBase: 'net', fees: 800, aprPct: 6.5, months: 60 };
  assert.deepEqual(code(mbAutoLoan, { ...base, months: 30 }), ['invalid_option', 'months']);
  assert.deepEqual(code(mbAutoLoan, { ...base, taxBase: 'x' }), ['invalid_option', 'taxBase']);
  assert.deepEqual(code(mbAutoLoan, { ...base, tradeIn: 40000 }), ['above_max', 'tradeIn']);
  assert.deepEqual(code(mbAutoLoan, { ...base, down: 40000 }), ['above_max', 'down']);
  assert.deepEqual(code(mbAutoLoan, { ...base, price: 0 }), ['below_min', 'price']);
  assert.deepEqual(code(mbAutoLoan, { ...base, aprPct: -1 }), ['below_min', 'aprPct']);
});

test('loan APR: fees upfront and financed, APRC, table by term', () => {
  const up = mbLoanApr({ amount: 10000, ratePct: 8, term: 3, termUnit: 'years', fees: 300, feeMode: 'upfront' }).values;
  assert.equal(up.payment, 313.36);
  assert.equal(up.received, 9700);
  assert.equal(up.apr, 10.082);
  assert.equal(up.aprc, 10.561);
  assert.equal(up.gap, 2.082);
  assert.equal(up.financeCharge, 1581.09);
  assert.equal(up.totalPaid, 11281.09);
  assert.equal(up.byTerm.find((r) => r.months === 12).apr, 13.77);
  assert.equal(up.byTerm.find((r) => r.months === 36).apr, up.apr);
  const fin = mbLoanApr({ amount: 10000, ratePct: 8, term: 36, termUnit: 'months', fees: 300, feeMode: 'financed' }).values;
  assert.equal(fin.payment, 322.76);
  assert.equal(fin.received, 10000);
  assert.equal(fin.apr, 10.02);
  assert.equal(fin.financeCharge, 1619.52);
  const noFee = mbLoanApr({ amount: 10000, ratePct: 8, term: 3, fees: 0 }).values;
  assert.equal(noFee.apr, 8, 'without fees the APR is the nominal rate');
  assert.equal(noFee.gap, 0);
  const zero = mbLoanApr({ amount: 1200, ratePct: 0, term: 12, termUnit: 'months', fees: 0 }).values;
  assert.equal(zero.apr, 0);
  assert.equal(zero.payment, 100);
});

test('loan APR: bad input codes', () => {
  assert.deepEqual(code(mbLoanApr, { amount: 1000, ratePct: 5, term: 1, fees: 1000 }), ['above_max', 'fees']);
  assert.deepEqual(code(mbLoanApr, { amount: 1000, ratePct: 5, term: 0, fees: 0 }), ['below_min', 'term']);
  assert.deepEqual(code(mbLoanApr, { amount: 1000, ratePct: 5, term: 41, termUnit: 'years', fees: 0 }), ['above_max', 'term']);
  assert.deepEqual(code(mbLoanApr, { amount: 1000, ratePct: 5, term: 1, termUnit: 'weeks', fees: 0 }), ['invalid_option', 'termUnit']);
  assert.deepEqual(code(mbLoanApr, { amount: 1000, ratePct: 5, term: 1, fees: 0, feeMode: 'x' }), ['invalid_option', 'feeMode']);
});

test('interest rate from the payment: bisection, zero rate, schedule', () => {
  const v = mbInterestRate({ amount: 20000, payment: 400, term: 5, termUnit: 'years' }).values;
  assert.equal(v.ratePct, 7.42);
  assert.equal(v.monthlyPct, 0.6183);
  assert.equal(v.effectivePct, 7.678);
  assert.equal(v.totalInterest, 4000);
  assert.equal(v.totalPaid, 24000);
  assert.equal(v.months, 60);
  assert.equal(v.yearly.length, 5);
  assert.equal(v.yearly[4].balance, 0);
  assert.equal(v.yearly.reduce((s, y) => s + y.interest, 0).toFixed(0), '4000');
  assert.equal(mbInterestRate({ amount: 25000, payment: 520, term: 60, termUnit: 'months' }).values.ratePct, 9.086);
  const zero = mbInterestRate({ amount: 12000, payment: 500, term: 24, termUnit: 'months' }).values;
  assert.equal(zero.ratePct, 0);
  assert.equal(zero.totalInterest, 0);
});

test('interest rate: bad input codes', () => {
  assert.deepEqual(code(mbInterestRate, { amount: 12000, payment: 499, term: 24, termUnit: 'months' }), ['below_min', 'payment']);
  assert.deepEqual(code(mbInterestRate, { amount: 1000, payment: 5000, term: 12, termUnit: 'months' }), ['above_max', 'payment']);
  assert.deepEqual(code(mbInterestRate, { amount: 0, payment: 10, term: 1 }), ['below_min', 'amount']);
});

test('refinance: payments, break-even, lifetime interest, net saving', () => {
  const v = mbRefinance({ balance: 250000, ratePct: 7, remaining: 324, newRatePct: 5.75, newMonths: 300, costs: 5000 }).values;
  assert.equal(v.currentPayment, 1719.54);
  assert.equal(v.newPayment, 1572.77);
  assert.equal(v.saving, 146.77);
  assert.equal(v.breakEven, 35, '5,000 / 146.77 = 34.07, rounded up');
  assert.equal(v.oldInterest, 307130.09);
  assert.equal(v.newInterest, 221829.8);
  assert.equal(v.netSaving, 80300.29);
  assert.deepEqual(v.compare.map((r) => r.loan), ['current', 'new']);
  assert.equal(v.compare[1].total, 476829.8, 'new payments + closing costs');
  const reset = mbRefinance({ balance: 250000, ratePct: 7, remaining: 324, newRatePct: 5.75, newMonths: 360, costs: 5000 });
  assert.equal(reset.values.newPayment, 1458.93);
  assert.equal(reset.values.breakEven, 20);
  assert.equal(reset.values.netSaving, 26914.52);
  assert.equal(reset.assumptions.length, 2, 'the longer term is flagged');
});

test('refinance: no saving gives no break-even; bad input codes', () => {
  const worse = mbRefinance({ balance: 10000, ratePct: 5, remaining: 36, newRatePct: 6, newMonths: 36, costs: 100 }).values;
  assert.ok(worse.saving < 0);
  assert.equal(worse.breakEven, null);
  assert.ok(worse.netSaving < 0);
  assert.equal(mbRefinance({ balance: 10000, ratePct: 6, remaining: 36, newRatePct: 5, newMonths: 36, costs: 0 }).values.breakEven, 0);
  assert.deepEqual(code(mbRefinance, { balance: 10000, ratePct: 5, remaining: 0, newRatePct: 4, newMonths: 36, costs: 0 }), ['below_min', 'remaining']);
  assert.deepEqual(code(mbRefinance, { balance: 10000, ratePct: 5, remaining: 36, newRatePct: 4, newMonths: 36.5, costs: 0 }), ['not_an_integer', 'newMonths']);
  assert.deepEqual(code(mbRefinance, { balance: 10000, ratePct: 5, remaining: 36, newRatePct: 61, newMonths: 36, costs: 0 }), ['above_max', 'newRatePct']);
});

const DEBTS = [{ kind: 'card', balance: 6000, apr: 24, payment: 200 }, { kind: 'store', balance: 3500, apr: 19, payment: 120 }, { kind: 'personal', balance: 8000, apr: 12, payment: 250 }];

test('debt consolidation: current path per debt, new loan with fee, difference', () => {
  const v = mbConsolidation({ debts: DEBTS, loanApr: 11, loanMonths: 48, feePct: 3 }).values;
  assert.deepEqual(v.rows.map((r) => [r.months, r.interest]), [[47, 3254.63], [40, 1232.73], [39, 1689.92]]);
  assert.equal(v.currentMonthly, 570);
  assert.equal(v.currentInterest, 6177.28);
  assert.equal(v.currentMonths, 47);
  assert.equal(v.total, 17500);
  assert.equal(v.fee, 525);
  assert.equal(v.newPayment, 465.87, 'on 18,025 at 11% over 48 months');
  assert.equal(v.newInterest, 4336.55);
  assert.equal(v.newCost, 4861.55);
  assert.equal(v.difference, 1315.73);
  assert.equal(v.monthlyLower, 104.13);
  assert.equal(v.monthlyHigher, null);
  const noFee = mbConsolidation({ debts: [{ kind: 'card', balance: 4000, apr: 27, payment: 150 }, { kind: 'card', balance: 2500, apr: 22, payment: 100 }], loanApr: 9, loanMonths: 36, feePct: 0 }).values;
  assert.equal(noFee.fee, null, 'no fee: the stat is hidden');
  assert.equal(noFee.newPayment, 206.7);
  assert.equal(noFee.difference, 2111.12);
  assert.equal(noFee.monthlyLower, 43.3);
  const longer = mbConsolidation({ debts: [{ kind: 'card', balance: 5000, apr: 20, payment: 100 }], loanApr: 10, loanMonths: 36, feePct: 0 }).values;
  assert.equal(longer.newPayment, 161.34, 'a faster payoff raises the payment');
  assert.equal(longer.monthlyLower, null);
  assert.equal(longer.monthlyHigher, 61.34);
});

test('debt consolidation: a payment below the interest is flagged on its row', () => {
  const bad = [DEBTS[0], { kind: 'card', balance: 5000, apr: 24, payment: 100 }];
  assert.deepEqual(code(mbConsolidation, { debts: bad, loanApr: 10, loanMonths: 36, feePct: 0 }), ['below_min', 'debts.1.payment']);
  const r = run('debt-consolidation-calculator', { debts: bad });
  assert.equal(r.ok, false);
  assert.deepEqual([r.errorCode, r.field], ['below_min', 'debts.1.payment']);
  assert.deepEqual(code(mbConsolidation, { debts: [DEBTS[0], { kind: 'student', balance: 100000, apr: 3, payment: 260 }], loanApr: 5, loanMonths: 120 }), ['below_min', 'debts.1.payment'], 'not cleared within 1,200 months');
  assert.deepEqual(code(mbConsolidation, { debts: [], loanApr: 10, loanMonths: 36 }), ['too_few_items', 'debts']);
  assert.deepEqual(code(mbConsolidation, { debts: Array(9).fill(DEBTS[0]), loanApr: 10, loanMonths: 36 }), ['too_many_items', 'debts']);
  assert.deepEqual(code(mbConsolidation, { debts: [{ ...DEBTS[0], kind: 'x' }], loanApr: 10, loanMonths: 36 }), ['invalid_option', 'debts.0.kind']);
  assert.deepEqual(code(mbConsolidation, { debts: DEBTS, loanApr: 10, loanMonths: 36, feePct: 21 }), ['above_max', 'feePct']);
});

test('car lease: depreciation and finance fee, tax, APR or money factor', () => {
  const v = mbCarLease({ msrp: 40000, price: 38000, down: 2000, residualPct: 58, rateMode: 'apr', rate: 6, months: 36, taxPct: 7, fees: 995, feesMode: 'cap' }).values;
  assert.equal(v.capCost, 36995);
  assert.equal(v.residual, 23200);
  assert.deepEqual(v.mf, { n: 0.0025, u: '' });
  assert.equal(v.depreciation, 383.19, '(36,995 minus 23,200) / 36');
  assert.equal(v.financeFee, 150.49, '(36,995 + 23,200) x 0.0025');
  assert.equal(v.base, 533.68);
  assert.equal(v.tax, 37.36);
  assert.equal(v.monthly, 571.04);
  assert.equal(v.upfront, 2000);
  assert.equal(v.totalCost, 22557.43);
  const mf = mbCarLease({ msrp: 40000, price: 38000, down: 2000, residualPct: 58, rateMode: 'mf', rate: 0.0025, months: 36, taxPct: 7, fees: 995, feesMode: 'cap' }).values;
  assert.equal(mf.monthly, v.monthly, 'MF 0.0025 is 6% APR');
  assert.equal(mf.aprEq, 6);
  const up = mbCarLease({ msrp: 32000, price: 30500, down: 0, residualPct: 65, rateMode: 'mf', rate: 0.00125, months: 24, taxPct: 6, fees: 650, feesMode: 'upfront' }).values;
  assert.equal(up.capCost, 30500);
  assert.equal(up.residual, 20800);
  assert.equal(up.depreciation, 404.17);
  assert.equal(up.financeFee, 64.13);
  assert.equal(up.monthly, 496.39);
  assert.equal(up.upfront, 650);
  assert.equal(up.totalCost, 12563.34);
});

test('car lease: bad input codes', () => {
  const base = { msrp: 40000, price: 38000, down: 2000, residualPct: 58, rateMode: 'apr', rate: 6, months: 36, taxPct: 7, fees: 995, feesMode: 'cap' };
  assert.deepEqual(code(mbCarLease, { ...base, rateMode: 'mf', rate: 6 }), ['above_max', 'rate']);
  assert.deepEqual(code(mbCarLease, { ...base, down: 20000 }), ['above_max', 'down']);
  assert.deepEqual(code(mbCarLease, { ...base, down: 0, residualPct: 100 }), ['above_max', 'residualPct']);
  assert.deepEqual(code(mbCarLease, { ...base, rateMode: 'x' }), ['invalid_option', 'rateMode']);
  assert.deepEqual(code(mbCarLease, { ...base, feesMode: 'x' }), ['invalid_option', 'feesMode']);
  assert.deepEqual(code(mbCarLease, { ...base, months: 0 }), ['below_min', 'months']);
});

test('every tool: the answer quotes figures the defaults reproduce', () => {
  assert.equal(run('auto-loan-calculator', {}).values.payment, 585.03);
  assert.equal(run('loan-apr-calculator', {}).values.apr, 10.082);
  assert.equal(run('interest-rate-calculator', {}).values.ratePct, 7.42);
  assert.equal(run('refinance-calculator', {}).values.saving, 146.77);
  assert.equal(run('debt-consolidation-calculator', {}).values.difference, 1315.73);
  assert.equal(run('car-lease-calculator', {}).values.monthly, 571.04);
  for (const t of tools) {
    assert.equal(t.simulation, true);
    assert.equal(t.category, 'finance');
    assert.equal(t.inputs[t.inputs.length - 1].name, 'currency', `${t.slug}: currency last`);
  }
});

test('lease vs buy: lease from the car lease formula, loan, cash, resale and opportunity cost', () => {
  const { mbLeaseVsBuy } = ENGINES.EVERYDAY;
  const L = { msrp: 40000, price: 38000, months: 36, taxPct: 7, down: 2000, residualPct: 58, rate: 6, fees: 995, endFees: 395, buyMode: 'loan', buyDown: 4000, loanApr: 6.5, loanMonths: 60, buyFees: 500, resalePct: 58, investPct: 0 };
  // Lease: the car lease calculator gives 571.04 a month and a total of 22,557.43; plus 395 at the end = 22,952.43.
  // Buy: 34,000 at 6.5% over 60 months = 665.25 a month; after 36 payments 14,933.89 is owed; car worth 58% x 40,000 = 23,200.
  // Buy cost = 4,000 + 2,660 tax + 500 fees + 36 x 665.25 (23,948.97 unrounded) minus (23,200 minus 14,933.89) = 22,842.86.
  const v = mbLeaseVsBuy(L).values;
  assert.equal(mbCarLease({ msrp: 40000, price: 38000, down: 2000, residualPct: 58, rateMode: 'apr', rate: 6, months: 36, taxPct: 7, fees: 995, feesMode: 'cap' }).values.totalCost + 395, v.leaseCost);
  assert.deepEqual([v.leaseMonthly, v.leaseUpfront, v.leaseCost], [571.04, 2000, 22952.43]);
  assert.deepEqual([v.loanPayment, v.buyUpfront, v.resaleValue, v.loanBalance, v.equity, v.buyCost], [665.25, 7160, 23200, 14933.89, 8266.11, 22842.86]);
  assert.deepEqual([v.cheaper, v.difference, v.leaseOpportunity, v.buyOpportunity], ['buy', 109.57, null, null]);
  assert.deepEqual(v.rows[1], { option: 'buyOption', upfront: 7160, payments: 23948.97, atEnd: -8266.11, opportunity: 0, total: 22842.86 });
  // 4% opportunity cost: cash paid out early weighs more, and leasing comes out cheaper.
  const o = mbLeaseVsBuy({ ...L, investPct: 4 }).values;
  assert.deepEqual([o.cheaper, o.difference, o.leaseOpportunity, o.buyOpportunity, o.leaseCost, o.buyCost], ['lease', 752.68, 1500.3, 2362.55, 24452.73, 25205.41]);
  // Cash: 38,000 + 2,660 + 500 = 41,160 at the start; 41,160 x (1.0033333^36 minus 1) = 5,238.51 of lost return.
  const c = mbLeaseVsBuy({ ...L, buyMode: 'cash', investPct: 4 }).values;
  assert.deepEqual([c.buyUpfront, c.loanPayment, c.loanBalance, c.equity, c.buyOpportunity, c.buyCost, c.cheaper], [41160, null, null, 23200, 5238.51, 23198.51, 'buy']);
  // 0% loan: 34,000 / 60 = 566.67; after 36 months 34,000 minus 20,400 = 13,600 owed.
  const z = mbLeaseVsBuy({ ...L, loanApr: 0 }).values;
  assert.deepEqual([z.loanPayment, z.loanBalance, z.buyCost], [566.67, 13600, 17960]);
  // Loan shorter than the period: paid off, the car is owned outright.
  const s = mbLeaseVsBuy({ ...L, loanMonths: 24 });
  assert.deepEqual([s.values.loanBalance, s.values.equity, s.values.buyCost], [0, 23200, 20309.74]);
  assert.match(s.assumptions.join(' '), /repaid before the end/);
  // Car worth nothing and still owing on the loan: negative equity is a cost at the end.
  const n = mbLeaseVsBuy({ ...L, months: 84, loanMonths: 96, resalePct: 0 }).values;
  assert.deepEqual([n.equity, n.rows[1].atEnd, n.cheaper], [-5274.05, 5274.05, 'lease']);
  // Bad input: the lease checks come from mbCarLease and keep the same fields.
  assert.deepEqual(code(mbLeaseVsBuy, { ...L, buyDown: 38000 }), ['above_max', 'buyDown']);
  assert.deepEqual(code(mbLeaseVsBuy, { ...L, buyMode: 'lease' }), ['invalid_option', 'buyMode']);
  assert.deepEqual(code(mbLeaseVsBuy, { ...L, down: 20000 }), ['above_max', 'down']);
  assert.deepEqual(code(mbLeaseVsBuy, { ...L, resalePct: 101 }), ['above_max', 'resalePct']);
  assert.deepEqual(code(mbLeaseVsBuy, { ...L, investPct: 21 }), ['above_max', 'investPct']);
  assert.deepEqual(code(mbLeaseVsBuy, { ...L, loanMonths: 12.5 }), ['not_an_integer', 'loanMonths']);
  assert.deepEqual(code(mbLeaseVsBuy, { ...L, loanMonths: 121 }), ['above_max', 'loanMonths']);
  assert.deepEqual(code(mbLeaseVsBuy, { ...L, price: 0 }), ['below_min', 'price']);
  assert.deepEqual(code(mbLeaseVsBuy, { ...L, endFees: -1 }), ['below_min', 'endFees']);
  assert.equal(code(mbLeaseVsBuy, { ...L, buyMode: 'cash', buyDown: 99999 }), null, 'the down payment is ignored for cash');
});
