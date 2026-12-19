// Figure checks for part 1: every computed figure quoted in an answer is
// produced here by running the engine with the inputs the answer states.
import assert from 'node:assert/strict';

export default function checks({ run, has, n, runTool, engineToolBySlug }) {
  // Money with cents always shown (4,701.80), dates as 10 May 2029, and a
  // years and months duration as 4 years and 4 months.
  const m = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const day = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const ym = ([y, mo]) => `${y} years and ${mo} months`;
  const err = (slug, input) => {
    const t = engineToolBySlug(slug);
    return runTool(t, { ...Object.fromEntries(t.inputs.map((i) => [i.name, i.default])), ...input }).errorCode;
  };
  let v;

  // annuity-calculator
  v = run('annuity-calculator', { balance: 500000, ratePct: 5, years: 25, frequency: 'monthly', timing: 'end', increasePct: 0 });
  has('annuity-calculator', 0, m(v.payment), m(v.totalPaid), m(v.interest));
  has('annuity-calculator', 1, `${v.periodRatePct}% a month`);
  has('annuity-calculator', 1, `pays ${m(run('annuity-calculator', { timing: 'begin' }).payment)} a month`);
  v = run('annuity-calculator', { balance: 300000, ratePct: 4, years: 20, frequency: 'monthly', timing: 'begin', increasePct: 2 });
  has('annuity-calculator', 2, `starts at ${m(v.payment)}`, `reaches ${m(v.lastYearPayment)}`);

  // cd-calculator
  v = run('cd-calculator', { deposit: 10000, rateType: 'apy', ratePct: 4.5, months: 12 });
  has('cd-calculator', 0, `${n(v.maturity)} at maturity`, `${n(v.interest)} of interest`);
  has('cd-calculator', 1, `against ${n(v.maturity)}`);
  const apr = run('cd-calculator', { rateType: 'apr', ratePct: 4.5, compounding: 'daily' });
  has('cd-calculator', 1, `APY of about ${n(apr.apyPct, 1)}%`, `grows to ${m(apr.maturity)}`);
  v = run('cd-calculator', { earlyMonths: 6, penaltyMonths: 3 });
  has('cd-calculator', 2, `earned ${m(v.earlyInterest)}`, `penalty is ${m(v.penalty)}`, `get back ${m(v.earlyNet)}`);
  assert.equal(v.eats, 'safe');
  v = run('cd-calculator', { deposit: 25000, rateType: 'apr', ratePct: 4, compounding: 'monthly', months: 24, earlyMonths: 2, penaltyMonths: 6 });
  has('cd-calculator', 3, `earned ${m(v.earlyInterest)}`, `penalty of ${n(v.penalty)}`, `${m(v.principalLoss)} of the deposit`);
  assert.equal(v.eats, 'eats');

  // closing-cost-calculator
  v = run('closing-cost-calculator', {});
  has('closing-cost-calculator', 0, `${n(v.loan)} loan`, m(v.total), `${v.totalPct}%`, m(v.cashToClose));
  has('closing-cost-calculator', 1, m(v.rows.find((r) => r.item === 'prepaidInterest').amount), `${n(v.loan)} loan`);
  v = run('closing-cost-calculator', { price: 300000, downPct: 5, ratePct: 6.5, originationPct: 1, appraisal: 550, inspection: 400, titlePct: 0.6, otherFees: 1800, prepaidDays: 20, taxYear: 3600, insYear: 1500, taxMonths: 3, insMonths: 14, credits: 3000 });
  has('closing-cost-calculator', 2, `costs are ${m(v.total)}`, `close is ${m(v.cashToClose)}`, `${n(v.downPayment)} down payment`);
  assert.equal(v.credit, 3000);

  // compound-interest-calculator
  v = run('compound-interest-calculator', { principal: 10000, monthly: 200, ratePct: 5, years: 10, compounding: 'monthly' });
  has('compound-interest-calculator', 0, m(v.balance), `${n(v.contributed)} is money`, `${m(v.interest)} is interest`);
  has('compound-interest-calculator', 1, `APY is ${v.apy}%`, `about ${v.doubling} years`);
  const yearly = run('compound-interest-calculator', { compounding: 'yearly' });
  has('compound-interest-calculator', 1, `takes about ${yearly.doubling} years`);
  has('compound-interest-calculator', 2, `gives ${m(yearly.balance)}`, `monthly ${m(v.balance)}`, `daily ${m(run('compound-interest-calculator', { compounding: 'daily' }).balance)}`);

  // credit-card-interest-calculator
  v = run('credit-card-interest-calculator', { balance: 5000, apr: 22, payment: 200 });
  const cc300 = run('credit-card-interest-calculator', { payment: 300 });
  has('credit-card-interest-calculator', 0, `about ${v.firstInterest}`, `in ${v.months} months`, `${m(v.totalInterest)} of interest`, `${m(v.totalPaid)} paid`);
  has('credit-card-interest-calculator', 1, `in ${cc300.months} months instead of ${v.months}`, `${m(cc300.totalInterest)} of interest instead of ${m(v.totalInterest)}`);
  has('credit-card-interest-calculator', 2, `interest is ${v.firstInterest}`);
  assert.equal(err('credit-card-interest-calculator', { payment: 92 }), 'payment_too_low');
  has('credit-card-interest-calculator', 2, 'payment of 92 never');
  has('credit-card-interest-calculator', 3, `about ${v.monthlyRatePct}% a month`);

  // debt-payoff-calculator
  v = run('debt-payoff-calculator', { balance: 5000, aprPct: 22, payment: 150, extra: 50 });
  has('debt-payoff-calculator', 0, `about ${ym(v.payoff)}`, `${m(v.interest)} of interest`, `${m(v.total)} paid`);
  has('debt-payoff-calculator', 1, `to ${ym(v.extraPayoff)}`, `saves ${m(v.extraInterestSaved)}`);
  has('debt-payoff-calculator', 2, `interest is ${v.minPayment}`);
  assert.equal(err('debt-payoff-calculator', { payment: v.minPayment }), 'below_min');
  assert.ok(run('debt-payoff-calculator', { payment: v.minPayment + 0.01 }).months > 0);

  // home-affordability-calculator
  v = run('home-affordability-calculator', {});
  has('home-affordability-calculator', 0, `about ${n(v.price, 0)}`, `${n(v.loan, 0)} mortgage`, `${n(v.payment)} a month`);
  has('home-affordability-calculator', 1, `allows ${n(v.frontLimit)} a month`, `allows ${n(v.backLimit)} after`, `figure, ${n(v.payment)}, is`);
  const at = (r) => n(v.table.find((x) => x.ratePct === r).price, 0);
  has('home-affordability-calculator', 2, `${at(5.5)} at 5.5%`, `${at(6.5)} at 6.5%`, `${at(7.5)} at 7.5%`);
  v = run('home-affordability-calculator', { income: 60000, debts: 0, down: 50000, ratePct: 3.5, years: 25, frontPct: 35, backPct: 35, taxInsPct: 0.5 });
  has('home-affordability-calculator', 3, `about ${n(v.price, 0)}`);

  // inflation-calculator
  v = run('inflation-calculator', { amount: 1000, ratePct: 3, years: 10, direction: 'future' });
  has('inflation-calculator', 0, `About ${m(v.result)}`, `is ${v.factor}`, `up by ${v.cumulativePct}%`);
  has('inflation-calculator', 1, `about ${m(run('inflation-calculator', { direction: 'today' }).result)} today`);
  has('inflation-calculator', 2, `about ${m(run('inflation-calculator', { ratePct: -2 }).result)} after`);

  // loan-calculator
  v = run('loan-calculator', { amount: 25000, ratePct: 7, years: 5, extraMonthly: 0 });
  has('loan-calculator', 0, `About ${m(v.payment)}`, `Over ${v.months} payments`, `${m(v.totalInterest)} of interest`, `${m(v.totalPaid)} repaid`);
  v = run('loan-calculator', { extraMonthly: 100 });
  has('loan-calculator', 1, `off ${v.monthsSaved} months sooner`, `saves ${m(v.interestSaved)}`);
  v = run('loan-calculator', { ratePct: 0 });
  has('loan-calculator', 3, `${m(v.payment)} a month`);
  assert.equal(v.totalInterest, 0);

  // mortgage-calculator
  v = run('mortgage-calculator', { price: 300000, downPayment: 60000, ratePct: 4, years: 25, schedule: 'annuity' });
  const dec = run('mortgage-calculator', { schedule: 'decreasing' });
  assert.equal(v.principal, 240000);
  has('mortgage-calculator', 0, `About ${m(v.monthly)}`, `${m(v.totalInterest)} of interest`, `${m(v.totalPaid)} repaid`);
  has('mortgage-calculator', 1, `starts at ${n(dec.monthly)}`, `ends at ${m(dec.lastMonthly)}`, `from ${m(v.totalInterest)} to ${n(dec.totalInterest)}`);
  has('mortgage-calculator', 2, `For ${m(v.monthly)} a month on ${n(v.principal)}`, `it is ${v.initialRepaymentPct}%`);

  // rent-vs-buy-calculator
  v = run('rent-vs-buy-calculator', {});
  assert.equal(v.better, 'buy');
  has('rent-vs-buy-calculator', 0, `${m(v.buyNet)} for buying`, `${m(v.rentNet)} for renting`, `buying is ${m(v.difference)} cheaper`);
  const y3 = run('rent-vs-buy-calculator', { horizonYears: 3 });
  const y4 = run('rent-vs-buy-calculator', { horizonYears: 4 });
  assert.equal(y3.better, 'rent');
  assert.equal(y4.better, 'buy');
  has('rent-vs-buy-calculator', 1, `over 3 years by ${m(-y3.difference)}`, `over 4 years by ${m(y4.difference)}`);

  // recurring-deposit-calculator
  v = run('recurring-deposit-calculator', { deposit: 5000, ratePct: 7, months: 60, compounding: 'quarterly' });
  has('recurring-deposit-calculator', 0, m(v.maturity), `${n(v.deposited)} deposited`, `${m(v.interest)} of interest`);
  const q = run('recurring-deposit-calculator', { deposit: 1000, ratePct: 6, months: 12, compounding: 'quarterly' });
  const mo = run('recurring-deposit-calculator', { deposit: 1000, ratePct: 6, months: 12, compounding: 'monthly' });
  has('recurring-deposit-calculator', 1, `at ${m(q.maturity)} with quarterly`, `at ${m(mo.maturity)} with monthly`);

  // roi-calculator
  v = run('roi-calculator', { invested: 10000, returned: 15000, years: 5 });
  has('roi-calculator', 0, `gain of ${n(v.gain)}`, `a ${v.roiPct}% ROI`, `${v.multiple} times`);
  has('roi-calculator', 1, `about ${v.cagrPct}% a year`);
  v = run('roi-calculator', { invested: 10000, returned: 8000, years: 2 });
  has('roi-calculator', 2, `loss of ${-v.roiPct}%`, `about ${-v.cagrPct}% a year`);

  // sales-tax-vat-calculator
  v = run('sales-tax-vat-calculator', { mode: 'add', amount: 100, ratePct: 20 });
  has('sales-tax-vat-calculator', 0, `VAT is ${v.gross}`, `of which ${v.tax} is tax`);
  has('sales-tax-vat-calculator', 0, `is ${run('sales-tax-vat-calculator', { mode: 'add', amount: 50, ratePct: 8.875 }).gross}`);
  v = run('sales-tax-vat-calculator', { mode: 'remove', amount: 120, ratePct: 20 });
  has('sales-tax-vat-calculator', 1, `is ${v.net} net with ${v.tax} of tax`, `${v.taxShareOfGross}% of the gross`);
  has('sales-tax-vat-calculator', 1, `is ${n(run('sales-tax-vat-calculator', { mode: 'remove', amount: 1100, ratePct: 10 }).net)} net`);

  // simple-interest-calculator
  v = run('simple-interest-calculator', { principal: 10000, ratePct: 5, years: 3, months: 0 });
  has('simple-interest-calculator', 0, `= ${n(v.interest)}`, `total of ${n(v.total)}`);
  has('simple-interest-calculator', 1, `grows to ${m(v.compoundTotal)}`, `adds ${m(v.difference)}`);
  v = run('simple-interest-calculator', { principal: 2500, ratePct: 3.5, years: 1, months: 6 });
  has('simple-interest-calculator', 2, `earns ${m(v.interest)}`, `total of ${m(v.total)}`);

  // sip-calculator
  const sip = { monthly: 10000, returnPct: 12, years: 10, stepUpPct: 0, costPct: 0, timing: 'start' };
  v = run('sip-calculator', sip);
  has('sip-calculator', 0, `estimate is ${m(v.finalValue)}`, `${n(v.invested)} paid in`, `${m(v.gains)} of estimated`);
  const cost = run('sip-calculator', { ...sip, costPct: 1 });
  has('sip-calculator', 1, `down to ${m(cost.finalValue)}`, `drag of ${m(cost.costDrag)}`);
  const step = run('sip-calculator', { ...sip, stepUpPct: 10 });
  has('sip-calculator', 2, `estimate to ${m(step.finalValue)}`, `with ${m(step.lastMonthly)} a month`);
  has('sip-calculator', 3, `less: ${m(run('sip-calculator', { ...sip, timing: 'end' }).finalValue)} instead of ${m(v.finalValue)}`);

  // swp-calculator
  v = run('swp-calculator', { balance: 500000, withdrawal: 4000, increasePct: 0, returnPct: 7, years: 20 });
  assert.equal(v.lasts, 'runsOut');
  has('swp-calculator', 0, `in year ${v.runsOutYear}, month ${v.runsOutMonth}`, `after ${m(v.totalWithdrawn)}`);
  has('swp-calculator', 1, `it is ${m(v.sustainable)} a month`);
  v = run('swp-calculator', { increasePct: 5 });
  has('swp-calculator', 2, `out in year ${v.runsOutYear}, month ${v.runsOutMonth}`, `start at ${m(v.sustainableRising)}`);

  // net-worth-calculator
  v = run('net-worth-calculator', {});
  has('net-worth-calculator', 0, `${n(v.assets)} of assets`, `${n(v.debts)} of debts`, `net worth of ${n(v.netWorth)}`);
  has('net-worth-calculator', 1, `make ${n(v.liquid)} of liquid`);
  has('net-worth-calculator', 2, `${n(v.debts)} of debts against ${n(v.assets)} of assets is ${v.debtRatioPct}%`);
  v = run('net-worth-calculator', { cash: 8000, investments: 5000, retirement: 12000, property: 0, vehicles: 6000, mortgage: 0, loans: 28000, cards: 1500 });
  has('net-worth-calculator', 2, `${n(v.debts)} of debts and ${n(v.assets)} of assets is at ${v.debtRatioPct}%`);

  // margin-calculator
  v = run('margin-calculator', { cost: 60, mode: 'margin', value: 40 });
  has('margin-calculator', 0, `= ${v.price}`, `profit of ${v.profit}`);
  has('margin-calculator', 1, `profit of ${v.profit} on a price of ${v.price}`, `a ${v.markupPct}% markup`);
  v = run('margin-calculator', { cost: 60, mode: 'markup', value: 40 });
  has('margin-calculator', 1, `gives ${v.price}`, `only a ${v.marginPct}% margin`);
  v = run('margin-calculator', { cost: 25, mode: 'price', value: 39.9 });
  has('margin-calculator', 2, `profit of ${m(v.profit)}`, `margin of ${v.marginPct}%`, `markup of ${v.markupPct}%`);

  // fire-calculator
  v = run('fire-calculator', { annualSpend: 30000, savings: 50000, annualContribution: 20000, withdrawalPct: 4, realReturnPct: 4 });
  has('fire-calculator', 0, `${v.target / 30000} times`, `number of ${n(v.target)}`);
  has('fire-calculator', 1, `${n(v.target)} is reached in about ${v.years} years`, `in about ${run('fire-calculator', { annualContribution: 30000 }).years}.`);
  has('fire-calculator', 2, `needs ${m(run('fire-calculator', { withdrawalPct: 3.5 }).target)}`);

  // retirement-runway-calculator
  v = run('retirement-runway-calculator', { savings: 300000, monthlySpend: 2500, monthlyIncome: 800, realReturnPct: 2 });
  has('retirement-runway-calculator', 0, `last ${v.months} months, about ${v.years} years`);
  v = run('retirement-runway-calculator', { realReturnPct: 0 });
  has('retirement-runway-calculator', 1, `lasts ${v.months} months, about ${v.years} years`);
  // The draw quoted in answers 0 to 2 is spending minus income, 1,700: at 0% the months are savings / draw.
  assert.equal(v.months, Math.floor(300000 / 1700));
  has('retirement-runway-calculator', 0, 'draw is 1,700 a month');
  assert.equal(run('retirement-runway-calculator', { realReturnPct: 7 }).lasts, 'indefinitely');

  // retirement-age-calculator (a fixed count-from date; '@today' is resolved by the page)
  const ra = (input) => run('retirement-age-calculator', { at: '2026-12-16', ...input });
  v = ra({ country: 'us', birth: '1962-05-10' });
  assert.deepEqual([v.ageYears, v.ageMonths], [67, 0]);
  // The earliest reduced pension quoted in answer 3: 62 in the US, 63 in Germany.
  assert.equal(v.earliest, '2024-05-10');
  assert.equal(ra({ country: 'de', birth: '1962-05-10' }).earliest, '2025-05-10');
  has('retirement-age-calculator', 3, '62 in the US and 63 in Germany');
  has('retirement-age-calculator', 0, `born on ${day('1962-05-10')} reaches it on ${day(v.reachDate)}`);
  const us57 = ra({ country: 'us', birth: '1957-06-15' }).table;
  assert.deepEqual(us57.map((r) => [r.birthYear, r.years, r.months]), [[1955, 66, 2], [1956, 66, 4], [1957, 66, 6], [1958, 66, 8], [1959, 66, 10]]);
  assert.ok(ra({ country: 'us', birth: '1962-05-10' }).table.every((r) => r.years === 67 && r.months === 0));
  has('retirement-age-calculator', 0, `66 and ${us57[0].months} to ${us57[4].months} months`);
  v = ra({ country: 'de', birth: '1962-05-10' });
  has('retirement-age-calculator', 1, `${v.ageYears} and ${v.ageMonths} months for people born in 1962`, `reaches it on ${day(v.reachDate)}`, `month, ${day(v.pensionFrom)}`);
  const de64 = ra({ country: 'de', birth: '1964-07-15' });
  assert.deepEqual([de64.ageYears, de64.ageMonths], [67, 0]);
  const plw = ra({ country: 'pl', birth: '1970-09-01', sex: 'female' });
  const plm = ra({ country: 'pl', birth: '1970-09-01', sex: 'male' });
  has('retirement-age-calculator', 2, `${plw.ageYears} for women and ${plm.ageYears} for men`, `reaches it on ${day(plw.reachDate)}`, `that day on ${day(plm.reachDate)}`);

  // bonus-proration-calculator
  v = run('bonus-proration-calculator', { bonus: 10000, periodStart: '2026-01-01', periodEnd: '2026-12-31', start: '2026-04-01', end: '2026-12-31' });
  has('bonus-proration-calculator', 0, `${v.worked} of ${v.period} days`, `becomes ${m(v.prorated)}`);
  v = run('bonus-proration-calculator', { start: '2026-01-01', end: '2026-06-30' });
  has('bonus-proration-calculator', 1, `${v.worked} of ${v.period} days`, `${v.pct}% of the period`, `becomes ${m(v.prorated)}`);

  // job-offer-comparison
  v = run('job-offer-comparison', {});
  const [a, b] = v.rows;
  assert.equal(v.best, 'Offer A');
  has('job-offer-comparison', 0, `pays ${n(b.yearly)} against ${n(a.yearly)}`, `worth ${n(b.adjusted)}`, `${n(b.belowBest)} less`);
  has('job-offer-comparison', 2, `year to ${n(b.firstYear)}`, `stays at ${n(b.yearly)}`);

  // leave-accrual-calculator
  v = run('leave-accrual-calculator', { daysPerYear: 25, monthsWorked: 6, taken: 5, carried: 0 });
  has('leave-accrual-calculator', 0, `earned ${v.accrued} days`, `about ${v.perMonth} a month`, `${v.balance} days are left`);
  has('leave-accrual-calculator', 1, `make ${run('leave-accrual-calculator', { carried: 3 }).balance} days left`);

  // travel-expense-report-calculator
  const rows = (r) => Object.fromEntries(r.rows.map((x) => [x.category, x]));
  v = rows(run('travel-expense-report-calculator', { items: [{ category: 'Lodging', amount: 400, rate: 1.1 }] }));
  has('travel-expense-report-calculator', 0, `counts as ${v.Lodging.total}`);
  v = rows(run('travel-expense-report-calculator', {}));
  has('travel-expense-report-calculator', 1, `up to ${v.Lodging.cap} is`, `meals up to ${v.Meals.cap}`);
  v = run('travel-expense-report-calculator', { items: [{ category: 'Lodging', amount: 480, rate: 1 }, { category: 'Meals', amount: 200, rate: 1 }, { category: 'Transport', amount: 220, rate: 1 }] });
  has('travel-expense-report-calculator', 2, `limit of ${rows(v).Meals.cap}`, `${v.over} is above`, `of ${v.total} in total, ${v.claimable} is within`);
}
