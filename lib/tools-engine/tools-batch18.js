// Batch 18 of the Universal Tools Engine registry (2026-12-19): statutory
// late payment interest (EU, Germany, UK), Stamp Duty Land Tax on
// residential property in England and Northern Ireland, and take-home pay
// (UK module). Ids continue the K prefix. Every entry is HOLD until the owner
// approves it, and all three are riskClass 'regulated': they also wait for a
// recorded domain review. No research figure is repeated here (this
// repository is public).
//
// The rates, bands and thresholds are dated snapshots from the official pages
// in `sources`, read on 19 December 2026; the reference rates of the late
// payment tool can be overridden by the reader.

import { schemaField as f } from './core.js';
import { SDLT_MIN_PRICE } from './engines/batch18.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const PENSION_SHOWN = { field: 'pension', in: ['net', 'ras', 'sacrifice'] };
const EU_DIR = { name: 'Directive 2011/7/EU on combating late payment in commercial transactions, Articles 2 (6) and (7), 3, 4 and 6 (EUR-Lex)', url: 'https://eur-lex.europa.eu/eli/dir/2011/7/oj' };
const ECB = { name: 'European Central Bank: key ECB interest rates (main refinancing operations)', url: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html' };
const BGB = { name: 'Gesetze im Internet: § 288 BGB, Verzugszinsen und sonstiger Verzugsschaden', url: 'https://www.gesetze-im-internet.de/bgb/__288.html' };
const BBK = { name: 'Deutsche Bundesbank: Basiszinssatz nach § 247 BGB', url: 'https://www.bundesbank.de/de/bundesbank/organisation/agb-und-regelungen/basiszinssatz-607820' };
const UK_ORDER = { name: 'legislation.gov.uk: Late Payment of Commercial Debts (Rate of Interest) (No. 3) Order 2002, article 4', url: 'https://www.legislation.gov.uk/uksi/2002/1675/article/4' };
const UK_ACT = { name: 'legislation.gov.uk: Late Payment of Commercial Debts (Interest) Act 1998, section 5A (fixed sums)', url: 'https://www.legislation.gov.uk/ukpga/1998/20/section/5A' };
const UK_GUIDE = { name: 'GOV.UK: Late commercial payments, charging interest', url: 'https://www.gov.uk/late-commercial-payments-interest-debt-recovery/charging-interest-commercial-debt' };
const BOE = { name: 'Bank of England: Bank Rate history', url: 'https://www.bankofengland.co.uk/boeapps/database/Bank-Rate.asp' };
const SDLT_RATES = { name: 'GOV.UK: Stamp Duty Land Tax, residential property rates', url: 'https://www.gov.uk/stamp-duty-land-tax/residential-property-rates' };
const SDLT_HIGHER = { name: 'GOV.UK (HMRC): Stamp Duty Land Tax, buying an additional residential property (higher rates from 1 April 2025)', url: 'https://www.gov.uk/guidance/stamp-duty-land-tax-buying-an-additional-residential-property' };
const SDLT_SCOPE = { name: 'GOV.UK: Stamp Duty Land Tax (England and Northern Ireland; Scotland and Wales have their own taxes)', url: 'https://www.gov.uk/stamp-duty-land-tax' };
const PAYE_2627 = { name: 'GOV.UK: Rates and thresholds for employers 2026 to 2027 (PAYE tax and Class 1 National Insurance)', url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027' };
const UK_TAX = { name: 'GOV.UK: Income Tax rates and Personal Allowances (income over 100,000)', url: 'https://www.gov.uk/income-tax-rates' };
const UK_LOANS = { name: 'GOV.UK (HMRC): Collection of student loans from 6 April 2026, payroll technical specification (thresholds, rates, rounding), read on 27 December 2026', url: 'https://www.gov.uk/government/publications/payroll-technical-specifications-student-loans/collection-of-student-loans-from-6-april-2026' };
const UK_LOANS_PAY = { name: 'GOV.UK: Repaying your student loan, what you pay (worked examples, more than one plan), read on 27 December 2026', url: 'https://www.gov.uk/repaying-your-student-loan/what-you-pay' };
const UK_PENSION = { name: 'GOV.UK: Workplace pensions, what you, your employer and the government pay (qualifying earnings 6,240 to 50,270, minimum contributions), read on 27 December 2026', url: 'https://www.gov.uk/workplace-pensions/what-you-your-employer-and-the-government-pay' };
const UK_PENSION_RELIEF = { name: 'GOV.UK: Tax on your private pension contributions, tax relief (net pay and relief at source), read on 27 December 2026', url: 'https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief' };
const UK_CWG2 = { name: 'GOV.UK (HMRC): CWG2 Further guide to PAYE and National Insurance contributions 2026 to 2027 (pension contributions under net pay and relief at source), read on 27 December 2026', url: 'https://www.gov.uk/government/publications/cwg2-further-guide-to-paye-and-national-insurance-contributions/2026-to-2027-employer-further-guide-to-paye-and-national-insurance-contributions' };
const UK_SACRIFICE = { name: 'GOV.UK (HMRC): Salary sacrifice and the effects on PAYE, read on 27 December 2026', url: 'https://www.gov.uk/guidance/salary-sacrifice-and-the-effects-on-paye' };

const base = (o) => ({ status: 'HOLD', researchDecision: 'UNVALIDATED_CANDIDATE_IMPLEMENTED', riskClass: 'regulated', batch: 18, sourceIds: [], sources: [], ...o });
const LATE_BASE = { regime: 'uk', amount: 10000, dueDate: '2027-01-29', paidDate: '2027-04-29' };

export function batch18Tools(currency) {
  return [
    base({
      id: 'K0035', category: 'work', family: 'pay', slug: 'late-payment-interest-calculator', engineId: 'EVERYDAY', fn: 'latePaymentInterest', simulation: true,
      sourceIds: ['euLatePayment', 'deVerzugszins', 'ukLatePayment'], sources: [EU_DIR, ECB, BGB, BBK, UK_ORDER, UK_ACT, UK_GUIDE, BOE],
      name: 'Late Payment Interest Calculator', line: 'Statutory interest on a late invoice: EU, Germany and UK rules',
      title: 'Late Payment Interest Calculator: EU, Germany and UK | LIVDAR',
      description: 'Work out statutory interest on a late invoice: the EU rule (ECB rate plus 8 points), Germany (§ 288 BGB) or the UK late payment law, with the interest per day.',
      h1: 'Late payment interest calculator',
      intro: 'Pick the rule, enter the amount, the due date and the date of payment. The reference rate is filled in from dated rates for the second half of 2026 and the first half of 2027, by the dates you enter; enter another rate to override it.',
      terms: {
        refEu: 'ECB main refinancing rate in force on 1 January 2027 (snapshot)', refDe: 'German base rate from 1 January 2027 (snapshot)',
        refUk: 'Bank Rate in force on 31 December 2026 (snapshot)', refOwn: 'The rate you entered',
        refEuH2026: 'ECB main refinancing rate in force on 1 July 2026 (2.40%)', refDeH2026: 'German base rate from 1 July 2026 (1.52%)',
        refUkH2026: 'Bank Rate in force on 30 June 2026 (3.75%), for interest that starts to run from 1 July to 31 December 2026',
        refEuSplit: 'ECB rate for each half year: 2.40% to 31 December 2026, 2.90% from 1 January 2027 (shown: the rate on the day of payment)',
        refDeSplit: 'German base rate for each half year: 1.52% to 31 December 2026, 2.02% from 1 January 2027 (shown: the rate on the day of payment)',
        refEuOutside: 'Partly outside 1 July 2026 to 30 June 2027, the half years the tool knows: the nearest known rate was used there, so enter the rate of that period yourself',
        refDeOutside: 'Partly outside 1 July 2026 to 30 June 2027, the half years the tool knows: the nearest known rate was used there, so enter the rate of that period yourself',
        refUkOutside: 'The interest starts outside 1 July 2026 to 30 June 2027, the dates the tool knows: the nearest known Bank Rate was used, so enter the Bank Rate of your reference date yourself',
        eu40: 'At least EUR 40 (Directive 2011/7/EU, Article 6)', de40: 'EUR 40 lump sum (§ 288 (5) BGB)',
        deConsumer: 'EUR 40 only if the debtor is not a consumer (§ 288 (5) BGB)',
        uk40: 'GBP 40 (debt under GBP 1,000)', uk70: 'GBP 70 (debt of GBP 1,000 to under 10,000)', uk100: 'GBP 100 (debt of GBP 10,000 or more)',
        ukGbpOnly: 'GBP 40, 70 or 100 by the debt in pounds: this currency has no ECB reference rate, so enter the debt in GBP to see which applies',
      },
      inputs: [
        f('regime', 'select', { label: 'Rule', default: 'uk', options: opts([['uk', 'UK: business to business (Bank Rate plus 8 points)'], ['eu', 'EU Directive minimum: business to business (ECB rate plus 8 points)'], ['deB2b', 'Germany: no consumer involved (base rate plus 9 points)'], ['deConsumer', 'Germany: a consumer is involved (base rate plus 5 points)']]) }),
        f('amount', 'number', { label: 'Amount owed', default: 10000, exclusiveMin: 0, max: 1e10 }),
        f('dueDate', 'date', { label: 'Due date (last day to pay)', default: LATE_BASE.dueDate }),
        f('paidDate', 'date', { label: 'Date paid (or the date to count to)', default: LATE_BASE.paidDate }),
        f('refRatePct', 'number', { label: 'Reference rate (leave empty for the dated rates)', suffix: '% a year', required: false, min: -5, max: 25, step: 0.01, advanced: true, hint: 'Filled in by date. First half of 2027: ECB 2.90%, German base rate 2.02%, Bank Rate 4.00%. Second half of 2026: ECB 2.40%, base rate 1.52%, Bank Rate 3.75%' }),
        // Pounds, the currency of the default UK rule and of its fixed sums.
        { ...currency(), default: 'GBP' },
      ],
      output: {
        headline: { path: 'interest', format: 'money', label: 'Statutory interest' },
        stats: [
          { path: 'total', format: 'money', label: 'Amount plus interest' },
          { path: 'daily', format: 'money4', label: 'Interest per day' },
          { path: 'days', format: 'days', label: 'Days late' },
          { path: 'ratePct', format: 'pct', label: 'Interest rate a year' },
          { path: 'refRatePct', format: 'pct', label: 'Reference rate used' },
          { path: 'refUsed', format: 'term', label: 'Reference rate from' },
          { path: 'lump', format: 'term', label: 'Fixed compensation you can also claim' },
        ],
        table: { path: 'table', columns: [{ path: 'days', label: 'Days late', format: 'int' }, { path: 'interest', label: 'Interest', format: 'money' }] },
      },
      answer: 'Statutory late payment interest is simple interest on the amount owed, counted per day from the day after the due date: a yearly rate divided by 365, times the days late. In the UK the rate is 8 points over the Bank of England Bank Rate on the reference date (30 June or 31 December before the interest starts), so 12% from a Bank Rate of 4.00%: 10,000 paid 90 days late earns 295.89. The EU minimum is the ECB rate plus 8 points; Germany adds 9 points to its base rate between businesses and 5 points when a consumer is involved.',
      method: [
        'Interest = amount x (reference rate + margin) / 100 / 365 x days late. Days late run from the day after the due date to the day of payment. GOV.UK works out UK statutory interest the same way, dividing the yearly interest by 365.',
        'UK: 8% a year over the Bank Rate in force on 30 June (for interest that starts to run from 1 July to 31 December) or on 31 December (from 1 January to 30 June), Late Payment of Commercial Debts (Rate of Interest) (No. 3) Order 2002. Fixed sums under section 5A of the 1998 Act: 40, 70 or 100 pounds by the size of the debt in pounds; a debt in another currency is converted to pounds at the dated ECB euro reference rates for this test only.',
        'EU: Directive 2011/7/EU sets the minimum for business to business and public authority payments: the ECB main refinancing rate in force on 1 January or 1 July plus at least 8 points, simple interest, and at least EUR 40 for recovery costs. Each Member State writes it into its own law and may set more.',
        'Germany: § 288 BGB sets 5 points over the base rate (§ 247 BGB, published by the Bundesbank) for any money debt in default, and 9 points for a payment claim where no consumer is party to the contract, plus a lump sum of EUR 40 when the debtor is not a consumer.',
        'Reference rates filled in by date, read on 21 December 2026. First half of 2027: ECB main refinancing rate 2.90% (in force on 1 January 2027, from 23 December 2026), German base rate 2.02% (from 1 January 2027, § 247 BGB) and Bank Rate 4.00% (in force on 31 December 2026). Second half of 2026: ECB 2.40%, base rate 1.52% and Bank Rate 3.75%. In the EU and Germany each half year of the delay takes its own rate; in the UK the rate of the half year in which the interest starts applies to the whole delay. Outside 1 July 2026 to 30 June 2027 the result says so: enter the rate of that period to override it.',
      ],
      limits: [
        'The tool knows the reference rates from 1 July 2026 to 30 June 2027. For a delay outside those dates it uses the nearest known rate and says so next to the result: enter the rate of your period yourself. A rate you enter applies to the whole delay.',
        'The statutory rate applies when the contract sets no other remedy: a contract can set its own interest, within the limits of the law. Public authorities, consumer debts in the UK and the EU rules of other Member States can differ. The fixed compensation is shown in the currency of the law; the tool does not convert it. A currency without an ECB reference rate is not converted for the UK band test: enter the debt in pounds to see the band. The 1998 Act does not say on which day a debt in another currency is compared with the pound bands, so near a band limit the rate of another day can give another band.',
        'Not legal advice: check the rule that applies to your contract, and ask a lawyer or an advice service before you claim.',
      ],
      examples: [
        { id: 'uk', title: 'UK: 10,000 owed, paid 90 days late', input: { ...LATE_BASE } },
        { id: 'eu', title: 'EU minimum: 10,000 owed, paid 90 days late', input: { ...LATE_BASE, regime: 'eu', currency: 'EUR' } },
        { id: 'deB2b', title: 'Germany, between businesses: 10,000, 90 days late', input: { ...LATE_BASE, regime: 'deB2b', currency: 'EUR' } },
        { id: 'own', title: 'UK with your own Bank Rate of 0.5%: 1,000, 50 days late', input: { regime: 'uk', amount: 1000, dueDate: '2026-01-01', paidDate: '2026-02-20', refRatePct: 0.5 } },
      ],
      cta: 'work', cta2: 'stay', related: ['simple-interest-calculator', 'business-days-calculator', 'days-between-dates-calculator', 'sales-tax-vat-calculator'],
    }),
    base({
      id: 'K0036', category: 'relocation', family: 'housing', slug: 'stamp-duty-calculator', engineId: 'EVERYDAY', fn: 'stampDuty', simulation: true, productCurrency: 'GBP',
      sourceIds: ['ukSdltResidential'], sources: [SDLT_RATES, SDLT_HIGHER, SDLT_SCOPE],
      name: 'Stamp Duty Calculator (England and Northern Ireland)', line: 'Stamp Duty Land Tax on a home in England or Northern Ireland',
      title: 'Stamp Duty Calculator: SDLT in England and Northern Ireland | LIVDAR',
      description: 'Work out Stamp Duty Land Tax on a home in England or Northern Ireland: standard bands, first-time buyer relief, higher rates for additional homes and non-residents.',
      h1: 'Stamp Duty calculator (England and Northern Ireland)',
      intro: 'Enter the price and who is buying. For England and Northern Ireland only: Scotland has Land and Buildings Transaction Tax and Wales Land Transaction Tax, which this tool does not cover. Amounts are in pounds.',
      terms: {
        standard: 'Standard rates (moving home or the only home you will own)', ftb: 'First-time buyer relief', ftbOver: 'Standard rates: first-time buyer relief stops above 500,000',
        higher: 'Higher rates for an additional home (5% on top)',
      },
      inputs: [
        f('price', 'integer', { label: 'Property price', default: 295000, min: SDLT_MIN_PRICE, max: 1e10, hint: 'From 40,000: the higher rates do not apply below it, and this tool does not cover lower prices' }),
        f('buyer', 'select', { label: 'Buyer', default: 'home', options: opts([['home', 'Moving home, or it will be the only home you own'], ['ftb', 'First-time buyer (every buyer has never owned a home)'], ['additional', 'Additional home (you will own more than one)']]) }),
        f('nonResident', 'boolean', { label: 'Buyer not resident in the UK (2% surcharge)', default: false }),
        { ...currency(), default: 'GBP' },
      ],
      output: {
        headline: { path: 'tax', format: 'money', label: 'Stamp Duty Land Tax' },
        stats: [
          { path: 'effectivePct', format: 'pct', label: 'Share of the price' },
          { path: 'total', format: 'money', label: 'Price plus Stamp Duty' },
          { path: 'ratesUsed', format: 'term', label: 'Rates used' },
          { path: 'reliefSaving', format: 'money', label: 'Saved by first-time buyer relief' },
          { path: 'surchargeTax', format: 'money', label: 'Of which surcharges' },
          { path: 'standardTax', format: 'money', label: 'At the standard rates, for comparison' },
        ],
        table: { path: 'table', columns: [{ path: 'band', label: 'Part of the price', format: 'text' }, { path: 'rate', label: 'Rate (%)', format: 'num1' }, { path: 'portion', label: 'Amount in the band', format: 'money' }, { path: 'tax', label: 'Tax', format: 'money' }] },
      },
      answer: 'Stamp Duty Land Tax on a home in England or Northern Ireland is charged in bands: 0% up to 125,000, 2% to 250,000, 5% to 925,000, 10% to 1.5 million and 12% above, each rate on the part of the price in its band. A 295,000 home costs 4,750. First-time buyers pay nothing up to 300,000 and 5% from 300,001 to 500,000, so 10,000 on 500,000; above 500,000 the relief stops. An additional home adds 5% to every band (20,000 on 300,000), and a buyer not resident in the UK adds 2%.',
      method: [
        'Tax = the sum, band by band, of the part of the price in the band times its rate. Standard rates from 1 April 2025 (GOV.UK): 0% up to 125,000; 2% from 125,001 to 250,000; 5% from 250,001 to 925,000; 10% from 925,001 to 1.5 million; 12% above.',
        'First-time buyer relief: 0% up to 300,000 and 5% from 300,001 to 500,000, when every buyer is a first-time buyer. If the price is over 500,000 the relief cannot be claimed and the standard rates apply.',
        'Higher rates for additional dwellings: 5% on top of each standard band (5, 7, 10, 15 and 17%) when the purchase of 40,000 or more means you will own more than one residential property; not when it replaces your main home and the old one is sold by completion.',
        'Buyers not resident in the UK for SDLT pay a 2% surcharge on top of the rates that apply, including the first-time buyer and higher rates.',
      ],
      limits: [
        'England and Northern Ireland only. In Scotland the tax is Land and Buildings Transaction Tax (Revenue Scotland) and in Wales Land Transaction Tax (Welsh Revenue Authority), with other bands: this tool does not work them out.',
        'Residential purchases by individuals only. Companies, trusts, purchases of 6 or more homes, shared ownership, new leases with rent, linked purchases, mixed use and non-residential property follow other rules. Prices under 40,000 are outside this tool.',
        'Whether the higher rates apply depends on every property each buyer owns anywhere in the world on the day of completion; a refund can be claimed when the previous main home is sold within 36 months. Not tax advice: HMRC\'s own SDLT calculator and your conveyancer give the figure on your return.',
      ],
      examples: [
        { id: 'home', title: 'Moving home: 295,000', input: { price: 295000, buyer: 'home', nonResident: false } },
        { id: 'ftb', title: 'First-time buyer: 500,000', input: { price: 500000, buyer: 'ftb', nonResident: false } },
        { id: 'additional', title: 'Additional home: 300,000', input: { price: 300000, buyer: 'additional', nonResident: false } },
        { id: 'nonResident', title: 'Buyer not resident in the UK: 295,000', input: { price: 295000, buyer: 'home', nonResident: true } },
      ],
      cta: 'move', cta2: 'areas', related: ['mortgage-calculator', 'closing-cost-calculator', 'home-affordability-calculator', 'rent-vs-buy-calculator'],
    }),
    base({
      id: 'K0037', category: 'work', family: 'pay', slug: 'take-home-pay-calculator', engineId: 'EVERYDAY', fn: 'takeHomePay', simulation: true, productCurrency: 'GBP',
      sourceIds: ['ukPaye2627', 'ukStudentLoans2627', 'ukWorkplacePension2627'], sources: [PAYE_2627, UK_TAX, UK_LOANS, UK_LOANS_PAY, UK_PENSION, UK_PENSION_RELIEF, UK_CWG2, UK_SACRIFICE],
      name: 'Take-Home Pay Calculator (UK)', line: 'Net pay after income tax and National Insurance, 2026 to 2027 tax year',
      title: 'Take-Home Pay Calculator UK 2026/27: Salary After Tax | LIVDAR',
      description: 'Take-home pay in England, Wales and Northern Ireland for 2026 to 2027: income tax, employee National Insurance and net pay a year, a month and a week.',
      h1: 'Take-home pay calculator (UK)',
      intro: 'Enter your gross pay and whether it is a year, a month or a week. UK module for England, Wales and Northern Ireland, tax year 6 April 2026 to 5 April 2027; Scotland has its own income tax bands and is not covered. Amounts are in pounds.',
      terms: {
        uk: 'United Kingdom: England, Wales and Northern Ireland', year: 'A year', month: 'A month', week: 'A week',
        none: 'No income tax', basic: 'Basic rate (20%)', higher: 'Higher rate (40%)', additional: 'Additional rate (45%)',
      },
      inputs: [
        f('country', 'select', { label: 'Country', default: 'uk', options: opts([['uk', 'United Kingdom: England, Wales and Northern Ireland (2026 to 2027)']]) }),
        f('gross', 'number', { label: 'Gross pay', default: 35000, min: 0, max: 1e9 }),
        f('period', 'select', { label: 'The pay entered is', default: 'year', options: opts([['year', 'A year'], ['month', 'A month'], ['week', 'A week']]) }),
        f('pension', 'select', { label: 'Workplace pension', default: 'none', advanced: true, options: opts([['none', 'None'], ['net', 'Net pay arrangement: taken before income tax'], ['ras', 'Relief at source: taken after tax, the scheme adds 20%'], ['sacrifice', 'Salary sacrifice: your pay is reduced']]), hint: 'Your payslip or scheme says which one you have' }),
        f('pensionPct', 'number', { label: 'Your contribution', suffix: '%', default: 5, min: 0, max: 100, advanced: true, showWhen: PENSION_SHOWN, hint: 'Automatic enrolment minimum: 5% from you, with tax relief' }),
        f('employerPct', 'number', { label: 'Your employer\'s contribution', suffix: '%', default: 3, min: 0, max: 100, advanced: true, showWhen: PENSION_SHOWN, hint: 'Automatic enrolment minimum: 3%; it does not change your take-home pay' }),
        f('pensionBasis', 'select', { label: 'Contributions worked out on', default: 'qualifying', advanced: true, showWhen: PENSION_SHOWN, options: opts([['qualifying', 'Qualifying earnings: pay between 6,240 and 50,270 a year'], ['full', 'All of your pay']]) }),
        f('studentPlan', 'select', { label: 'Student loan', default: 'none', advanced: true, options: opts([['none', 'None'], ['plan1', 'Plan 1: 9% above 26,900'], ['plan2', 'Plan 2: 9% above 29,385'], ['plan4', 'Plan 4: 9% above 33,795'], ['plan5', 'Plan 5: 9% above 25,000']]), hint: 'With more than one plan, payroll takes 9% above the lowest of their thresholds: choose that plan' }),
        f('postgrad', 'boolean', { label: 'Postgraduate Loan (6% above 21,000)', default: false, advanced: true }),
        { ...currency(), default: 'GBP' },
      ],
      output: {
        headline: { path: 'netMonth', format: 'money', label: 'Take-home pay a month' },
        stats: [
          { path: 'netYear', format: 'money', label: 'Take-home pay a year' },
          { path: 'netWeek', format: 'money', label: 'Take-home pay a week' },
          { path: 'tax', format: 'money', label: 'Income tax a year' },
          { path: 'ni', format: 'money', label: 'National Insurance a year' },
          { path: 'personalAllowance', format: 'money', label: 'Personal allowance' },
          { path: 'band', format: 'term', label: 'Highest tax band reached' },
          { path: 'marginalPct', format: 'pctInt', label: 'Tax and NI on the next pound earned' },
          { path: 'effectivePct', format: 'pct', label: 'Share of gross pay taken' },
          { path: 'pensionFromPay', format: 'money', label: 'Pension paid from your pay a year' },
          { path: 'pensionTotal', format: 'money', label: 'Paid into your pension a year, with your employer' },
          { path: 'studentLoan', format: 'money', label: 'Student loan repayments a year' },
          { path: 'postgradLoan', format: 'money', label: 'Postgraduate Loan repayments a year' },
        ],
        table: { path: 'table', columns: [{ path: 'period', label: 'Per', format: 'term' }, { path: 'gross', label: 'Gross', format: 'money' }, { path: 'tax', label: 'Income tax', format: 'money' }, { path: 'ni', label: 'National Insurance', format: 'money' }, { path: 'pension', label: 'Pension', format: 'money', hideEmpty: true }, { path: 'loans', label: 'Student loans', format: 'money', hideEmpty: true }, { path: 'net', label: 'Take-home', format: 'money' }] },
      },
      answer: 'In England, Wales and Northern Ireland in 2026 to 2027 the first 12,570 is tax free; income tax is 20% on the next 37,700, 40% up to 125,140 of taxable income and 45% above, and employees pay 8% National Insurance between 12,570 and 50,270 a year and 2% above. A salary of 35,000 pays 4,486.00 tax and 1,794.40 National Insurance, leaving 28,719.60 a year, 2,393.30 a month. Above 100,000 the allowance falls by 1 for every 2 earned, so between 100,000 and 125,140 each extra pound loses 62%: 40% tax, 20% more through the lost allowance and 2% National Insurance.',
      method: [
        'Personal allowance: 12,570, reduced by 1 for every 2 of income above 100,000, and zero from 125,140 (GOV.UK). Taxable pay = gross pay minus the allowance.',
        'Income tax on taxable pay, England, Wales and Northern Ireland, 2026 to 2027: 20% up to 37,700, 40% from 37,701 to 125,140 and 45% above 125,140 (GOV.UK, rates and thresholds for employers 2026 to 2027).',
        'Employee Class 1 National Insurance, category A: 0% up to the primary threshold of 12,570 a year, 8% from there to the upper earnings limit of 50,270 and 2% above.',
        'Take-home pay = gross pay - income tax - National Insurance - pension and student loan deductions, if chosen. A monthly or weekly pay is turned into a yearly one (x 12 or x 52) and the yearly results are divided back by 12 and 52.',
        'Workplace pension, if chosen: a share of qualifying earnings (the pay between 6,240 and 50,270 a year in 2026 to 2027) or of all pay. Net pay arrangement: taken from pay before income tax, National Insurance still on the full pay (HMRC CWG2). Relief at source: paid from pay after tax, 80% of the contribution, the scheme claims the 20% basic rate relief. Salary sacrifice: the pay is reduced, so income tax, National Insurance and student loans are worked out on the lower pay (GOV.UK).',
        'Student and Postgraduate Loans, if chosen: 9% of pay above 26,900 (Plan 1), 29,385 (Plan 2), 33,795 (Plan 4) or 25,000 (Plan 5) and 6% above 21,000 (Postgraduate Loan) in 2026 to 2027, worked out as payroll does: per month when the pay entered is a year or a month, per week for a week; the yearly threshold divided by 12 or 52 and rounded down to the penny, each deduction rounded down to the pound (HMRC specification).',
        'The engine is built from country modules: each module holds one country\'s allowances, bands and contributions for one tax year. Only the UK module is built so far.',
      ],
      limits: [
        'Scotland is not covered: Scottish taxpayers pay Scottish income tax bands (19% to 48%). Wales uses the same rates as England for 2026 to 2027.',
        'Employment pay only, with the standard tax code 1257L and National Insurance category A. Benefits in kind, other income, Marriage Allowance and Blind Person\'s Allowance are not included. Relief at source above the basic rate is claimed from HMRC and is not in the take-home pay; a salary sacrifice must not take cash pay below the National Minimum Wage, which is not checked here.',
        'Payroll works out National Insurance pay period by pay period and tax cumulatively through the year, so a payslip can differ by a few pence a month, and more when pay varies. Not tax advice: your payslip and HMRC give the actual figures.',
      ],
      examples: [
        { id: 'base', title: 'Salary of 35,000 a year', input: { country: 'uk', gross: 35000, period: 'year' } },
        { id: 'higher', title: 'Salary of 60,000 a year', input: { country: 'uk', gross: 60000, period: 'year' } },
        { id: 'taper', title: 'Salary of 110,000 a year (allowance tapered)', input: { country: 'uk', gross: 110000, period: 'year' } },
        { id: 'month', title: '3,000 a month', input: { country: 'uk', gross: 3000, period: 'month' } },
      ],
      cta: 'work', cta2: 'move', related: ['salary-converter', 'pay-raise-calculator', 'part-time-salary-calculator', 'holiday-entitlement-calculator'],
    }),
  ];
}
