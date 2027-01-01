// Family natfin: tool definitions (owned by its builder).
//
// National savings products and one national admission score: US savings
// bonds (Series I and EE), the Indian Public Provident Fund, loan EMI and
// fixed deposit, and the Polish secondary school admission points. Ids use the NF prefix. Every rate is the
// reader's input: each default is dated and names the official body that
// published it, and no rate is presented as current beyond that date. No
// research figure is repeated here (this repository is public). HOLD until the
// owner approves publication.

import { schemaField as f } from '../../core.js';
import { PPF_MIN, PPF_MAX, BOND_MIN_MONTHS, BOND_MAX_MONTHS, BOND_LAST_ISSUE_YEAR, BOND_LAST_VALUE_LABEL, BOND_LAST_RATES_LABEL, BOND_PAPER_FACES, E8_CONTEST_MAX, FD_MAX_YEARS } from './engines.js';
import { MONEY_MAX } from '../money-max.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const COMMON = {
  status: 'HOLD', researchDecision: 'RECONCILIATION_2026_12_19_VALIDATED', riskClass: 'low',
  batch: 25, engineId: 'EVERYDAY', sourceIds: [], sources: [],
};
const FINANCE = { ...COMMON, category: 'finance', family: 'money', simulation: true };

const TD_I = { name: 'TreasuryDirect: I bonds (how they earn interest, cashing before 5 years, purchase rules)', url: 'https://www.treasurydirect.gov/savings-bonds/i-bonds/' };
const TD_I_RATES = { name: 'TreasuryDirect: I bonds interest rates (fixed, inflation and composite rates, the composite rate formula)', url: 'https://www.treasurydirect.gov/savings-bonds/i-bonds/i-bonds-interest-rates/' };
const TD_EE = { name: 'TreasuryDirect: EE bonds (current rate, doubling at 20 years, cashing before 5 years)', url: 'https://www.treasurydirect.gov/savings-bonds/ee-bonds/' };
const TD_EE_2005 = { name: 'TreasuryDirect: EE bonds issued May 2005 and later (fixed rate of each issue period since May 2005, the adjustment at 20 years)', url: 'https://www.treasurydirect.gov/savings-bonds/ee-bonds/may-2005-and-later/' };
const CFR_359 = { name: '31 CFR part 359, Offering of United States Savings Bonds, Series I (eCFR): composite rate, redemption values, penalty, maturity', url: 'https://www.ecfr.gov/current/title-31/subtitle-B/chapter-II/subchapter-A/part-359' };
const CFR_351 = { name: '31 CFR part 351, Offering of United States Savings Bonds, Series EE (eCFR): fixed rate, value at 20 years, redemption values, penalty', url: 'https://www.ecfr.gov/current/title-31/subtitle-B/chapter-II/subchapter-A/part-351' };
const FD_VALUES = { name: 'Fiscal Data (Bureau of the Fiscal Service): Savings Bonds Value Files, the redemption values the tool is checked against', url: 'https://fiscaldata.treasury.gov/datasets/savings-bond-value-files/' };
const FD_I_RATES = { name: 'Fiscal Data (Bureau of the Fiscal Service): I Bonds Interest Rates, fixed, inflation and composite rates of every I bond', url: 'https://fiscaldata.treasury.gov/datasets/i-bonds-interest-rates/' };
const IP_SAVINGS = { name: 'India Post (Department of Posts): Post Office Savings Schemes, rate of interest of the PPF', url: 'https://www.indiapost.gov.in/banking-services/savings' };
const DOP_SB_ORDER = { name: 'Department of Posts, S.B. Order 08/2020: Public Provident Fund Scheme 2019, deposits of 500 to 1,50,000 a financial year', url: 'https://utilities.cept.gov.in/dop/pdfbind.ashx?id=4242' };
const SBI_PPF = { name: 'State Bank of India: PPF, rules of the Public Provident Fund Scheme 2019 (G.S.R. 915(E)), interest on the lowest balance after the 5th, extensions', url: 'https://sbi.bank.in/web/personal-banking/investments-deposits/govt-schemes/ppf' };
const ISAP_E8 = { name: 'ISAP (Sejm): Rozporządzenie Ministra Edukacji z dnia 3 kwietnia 2025 r. w sprawie przeprowadzania postępowania rekrutacyjnego (Dz.U. 2025 poz. 464)', url: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20250000464' };
const ELI_E8 = { name: 'Dziennik Ustaw 2025 poz. 464, text of the regulation (paragraphs 3 to 8: points)', url: 'https://api.sejm.gov.pl/eli/acts/DU/2025/464/text.pdf' };
const ELI_E8_AMEND = { name: 'Dziennik Ustaw 2026 poz. 1008, the amendment of 23 July 2026 (it does not change the points)', url: 'https://api.sejm.gov.pl/eli/acts/DU/2026/1008/text.pdf' };

const EMI_BAJAJ = { name: 'Bajaj Finserv: EMI calculation in the reducing balance method (formula)', url: 'https://www.bajajfinserv.in/emi-calculation-in-reducing-balance-method' };
const EMI_WIKI = { name: 'Equated monthly installment: formula and a worked example', url: 'https://en.wikipedia.org/wiki/Equated_monthly_installment' };
const FD_TJSB = { name: 'TJSB Bank: method of calculation of interest on deposits (quarterly compounding, broken period, discounted monthly payout)', url: 'https://www.tjsb.bank.in/assets/images/pages_pdf/interest-rates/METHOD-OF-CALCULATION-OF-INTEREST-ON-DEPOSITS.pdf' };
const FD_AU = { name: 'AU Small Finance Bank: basis for interest calculation on term deposits', url: 'https://www.au.bank.in/notice-board-language/basis-for-interest-calculation-on-term-deposits/English.pdf' };
const FD_CANARA = { name: 'Canara Bank: method of calculation of interest on deposits', url: 'https://canarabank.bank.in/method-of-calculation-of-interest-on-deposits' };

const FD_BASE = { deposit: 100000, ratePct: 7, extraPct: 0, years: 5, months: 0, days: 0, payout: 'cumulative' };
const BOND_BASE = { series: 'I', amount: 10000, months: 36, fixedPct: 1.4, inflationPct: 2.04, eeRatePct: 2.9 };
const BOND_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const BOND_FACE_LABELS = { 1000: '1,000', 5000: '5,000', 10000: '10,000' };
const PPF_BASE = { deposit: 150000, ratePct: 7.1, pattern: 'lump', month: 'apr', day: 'by5', openingYear: false, extensions: 0, extDeposits: true };
const PPF_MONTH_OPTIONS = [['apr', 'April'], ['may', 'May'], ['jun', 'June'], ['jul', 'July'], ['aug', 'August'], ['sep', 'September'], ['oct', 'October'], ['nov', 'November'], ['dec', 'December'], ['jan', 'January'], ['feb', 'February'], ['mar', 'March']];
const GRADE_OPTIONS = opts([['6', '6, celujący'], ['5', '5, bardzo dobry'], ['4', '4, dobry'], ['3', '3, dostateczny'], ['2', '2, dopuszczający']]);
const E8_BASE = { examMode: 'results', polishPct: 72, mathsPct: 60, langPct: 80, gradePolish: '5', gradeMaths: '4', gradeSubject1: '5', gradeSubject2: '4', gradeLanguage: '5', distinction: false, volunteering: false, contestPoints: 0 };

export function TOOLS(currency) {
  return [
    {
      ...FINANCE, id: 'NF001', productCurrency: 'USD', slug: 'savings-bond-calculator', fn: 'nfSavingsBond',
      name: 'Savings Bond Calculator (Series I and EE)', line: 'What a US I bond or EE bond is worth when you cash it',
      title: 'Savings Bond Calculator: I Bond and EE Bond Value | LIVDAR',
      description: 'Estimate what a US Series I or EE savings bond is worth when you cash it: the I bond composite rate, the 3 month penalty before 5 years and EE doubling.',
      h1: 'Savings bond calculator for I bonds and EE bonds',
      intro: 'Pick the series, enter the amount and how many months you will hold the bond. The rates open at the ones TreasuryDirect published for bonds issued from 1 November 2026 to 30 April 2027 (read on 19 December 2026); change them to model other rates. For a bond you already own, choose A bond I already hold: it is valued from its issue month with the rates Treasury has published. Savings bonds are sold in US dollars, so amounts open in USD.',
      terms: {
        notYet12: 'Not cashable before 12 months',
        notYet6: 'Not cashable before 6 months',
      },
      inputs: [
        f('mode', 'select', { label: 'Bond', default: 'project', options: opts([['project', 'A bond bought now'], ['held', 'A bond I already hold']]) }),
        f('series', 'select', { label: 'Series', default: 'I', options: opts([['I', 'Series I (inflation linked)'], ['EE', 'Series EE (fixed rate, doubles at 20 years)']]) }),
        f('issueMonth', 'select', { label: 'Issue month', default: '1', options: opts(BOND_MONTHS.map((m, i) => [String(i + 1), m])) }),
        f('issueYear', 'integer', { label: 'Issue year', default: 2010, min: 1998, max: BOND_LAST_ISSUE_YEAR, hint: 'As printed on a paper bond or listed in TreasuryDirect: I bonds from September 1998, EE bonds from May 2005' }),
        f('eeForm', 'select', { label: 'EE bond held as', default: 'electronic', options: opts([['electronic', 'Electronic (TreasuryDirect)'], ['paper', 'Paper (sold until 2011)']]) }),
        f('amount', 'number', { label: 'Amount bought', default: 10000, min: 25, max: 10000, step: 0.01, hint: '25 minimum; up to 10,000 of each series per person per calendar year in TreasuryDirect' }),
        f('faceValue', 'select', { label: 'Face value of the paper bond', default: '100', hint: 'Printed on the bond. A paper EE bond cost half its face value', options: opts(BOND_PAPER_FACES.map((v) => [String(v), BOND_FACE_LABELS[v] || String(v)])) }),
        f('months', 'integer', { label: 'Held for', suffix: 'months', default: 36, min: BOND_MIN_MONTHS, max: BOND_MAX_MONTHS, hint: 'At least 12 months; the bonds earn interest for 30 years (360 months)' }),
        f('fixedPct', 'number', { label: 'I bond fixed rate', suffix: '% a year', default: 1.4, min: 0, max: 10, step: 0.01, hint: 'Series I only. 1.40% as published by TreasuryDirect for I bonds issued 1 November 2026 to 30 April 2027' }),
        f('inflationPct', 'number', { label: 'I bond semiannual inflation rate', suffix: '% for 6 months', default: 2.04, min: -10, max: 10, step: 0.01, hint: 'Series I only. 2.04% as set by TreasuryDirect on 1 November 2026; it is reset every May and November' }),
        f('eeRatePct', 'number', { label: 'EE bond rate', suffix: '% a year', default: 2.9, min: 0, max: 10, step: 0.01, hint: 'Series EE only. 2.90% as published by TreasuryDirect for EE bonds issued 1 November 2026 to 30 April 2027' }),
        f('valueDate', 'date', { label: 'Value it in the month of', default: '@today', advanced: true, hint: `Today unless you change it. A bond gains its interest on the first day of each month; the rates published so far give values up to ${BOND_LAST_VALUE_LABEL}` }),
        { ...currency(), default: 'USD' },
      ],
      output: {
        headline: { path: 'value', format: 'money', label: 'Value when cashed, after any penalty' },
        headlineBy: { field: 'mode', stats: { held: 'heldValue' } },
        stats: [
          { path: 'interest', format: 'money', label: 'Interest you keep' },
          { path: 'penalty', format: 'money', label: 'Interest lost: last 3 months, cashed before 5 years' },
          { path: 'ratePct', format: 'pct', label: 'Yearly rate used (I bond composite rate or EE rate)' },
          { path: 'effectivePct', format: 'pct', label: 'Effective yearly rate with compounding every 6 months' },
          { path: 'annualizedPct', format: 'pct', label: 'Yearly return actually earned, after any penalty' },
          { path: 'topUp', format: 'money', label: 'Added by the Treasury at 20 years to double an EE bond' },
          { path: 'heldValue', format: 'money', label: "Estimated redemption value under Treasury's rules", ifNull: 'heldNote' },
          { path: 'heldMonth', format: 'text', label: 'Valued in' },
          { path: 'heldRatePct', format: 'pct', label: 'Yearly rate of its current 6-month period' },
          { path: 'heldFixedPct', format: 'pct', label: 'Fixed rate set when the I bond was issued' },
          { path: 'heldPrice', format: 'money', label: 'Price paid: half the face value' },
          { path: 'heldCashableFrom', format: 'text', label: 'Can be cashed from' },
          { path: 'heldNoPenaltyFrom', format: 'text', label: 'No 3-month penalty from' },
          { path: 'heldDoubleFrom', format: 'text', label: 'Worth at least twice its price from' },
          { path: 'heldFinalMonth', format: 'text', label: 'Stops earning interest in' },
        ],
        table: { path: 'table', hideEmpty: true, columns: [{ path: 'months', label: 'Months held', format: 'int' }, { path: 'value', label: 'Value with all interest', format: 'money' }, { path: 'penalty', label: 'Penalty if cashed then', format: 'money' }, { path: 'paid', label: 'Paid if cashed then', format: 'money' }] },
        tables: [
          { path: 'heldPeriods', hideEmpty: true, label: 'Rate and value of each 6-month period', columns: [{ path: 'from', label: 'From', format: 'text' }, { path: 'inflationPct', label: 'Inflation rate, 6 months', format: 'pct', hideEmpty: true }, { path: 'ratePct', label: 'Yearly rate', format: 'pct' }, { path: 'value', label: 'Value at start', format: 'money' }] },
        ],
      },
      answer: 'An I bond earns a composite rate = fixed rate + 2 x semiannual inflation rate + fixed rate x semiannual inflation rate. For bonds issued from November 2026 to April 2027 that is 1.40% + 2 x 2.04% + 1.40% x 2.04% = 5.51%. At that rate 10,000 grows to 11,771.12 in 36 months, but cashed before 5 years it loses the last 3 months of interest (158.87), so you get 11,612.25; held 60 months it is worth 13,122.89 with no penalty. A bond you already hold earns every rate Treasury has set since its issue month: a 10,000 I bond bought in May 2022 pays 11,972.00 if cashed in December 2026, after the 3-month penalty, the value in Treasury\'s redemption tables.',
      method: [
        'I bond composite rate = fixed + 2 x semiannual inflation + fixed x semiannual inflation, rounded to 4 decimals (0.0550856 becomes 0.0551) and never below zero (TreasuryDirect, I bonds interest rates, read on 19 December 2026). An EE bond earns its fixed rate.',
        'A bond bought now: interest is earned monthly and compounded every 6 months at the rates you enter, which stay the same for the whole period: value after m months = amount x (1 + yearly rate / 2)^(m / 6).',
        'Cashed before 60 months, the bond pays its value of 3 months earlier: penalty = value at m months - value at m - 3 months. A bond cannot be cashed in its first 12 months.',
        'EE bonds bought now are guaranteed to be worth twice their price at 20 years: if the rate does not get there, the Treasury adds the difference. After 20 years this mode keeps the same rate, which the Treasury may change.',
        'Yearly return actually earned = (value paid / amount)^(12 / months) - 1. The table shows the value at the end of each year held and at the month entered.',
        'A bond I hold is valued as Treasury values it (31 CFR parts 359 and 351): a 25 dollar unit of an I bond, or an EE bond of 12.50 dollar principal, grows period by period from the issue month. At the end of each 6-month period it is worth its value at the start x (1 + yearly rate / 2); m months into a period, its value at the start x (1 + yearly rate / 2)^(m / 6), rounded to the cent.',
        'The rate of an I bond in each period is the composite rate of its fixed rate, set in its issue month, and the inflation rate Treasury announced last before the period began; when that result is negative the rate is zero (359.39). An EE bond issued from May 2005 keeps the fixed rate of its issue month, and at 20 years its value is raised to twice its price if it is lower (351.35).',
        'Your bond is worth its price / 100 x the value of a 100 dollar purchase (four I bond units or eight EE units), rounded to the cent (359.55, 351.70); a paper EE bond cost half its face value. Cashed before 5 years it pays the value of 3 months earlier; it cannot be cashed in its first 12 months (6 for bonds issued before February 2003) and it stops earning interest after 30 years.',
        `Checked against Treasury's own redemption values (Savings Bonds Value Files, Fiscal Data, read on 27 December 2026): the tool gives, to the cent, all 94,907 values published for I bonds since September 1998 and EE bonds since May 2005, up to ${BOND_LAST_VALUE_LABEL}.`,
      ],
      limits: [
        'For a bond bought now the rates are yours to enter: the defaults are those TreasuryDirect published for bonds issued from 1 November 2026 to 30 April 2027, read on 19 December 2026, and are not claimed to be current after that. An I bond rate changes every 6 months with inflation; this mode keeps the rate entered for the whole period, so it is an estimate, not a forecast.',
        'TreasuryDirect values bonds in 25 dollar units rounded to the cent: a bond you hold is valued the same way, but the figures for a bond bought now are not, so they can differ by a few cents. Federal income tax on the interest, the education exclusion and state rules are not computed.',
        `A bond you hold is valued with the rates Treasury announced up to ${BOND_LAST_RATES_LABEL} (read on 27 December 2026), which give values up to ${BOND_LAST_VALUE_LABEL}; a later month is valued in ${BOND_LAST_VALUE_LABEL}. The figure is an estimate of the redemption value under Treasury's rules: the amount Treasury pays is the one in your TreasuryDirect account or its Savings Bond Calculator.`,
        'Not covered: EE bonds issued before May 2005, Series E, H and HH bonds and savings notes, which follow other rules. A paper I bond is valued from its face value, which was its price. Results are estimates, not financial advice.',
      ],
      examples: [
        { id: 'i36', title: 'I bond: 10,000 cashed after 36 months', input: { ...BOND_BASE } },
        { id: 'i60', title: 'I bond: 10,000 held 5 years, no penalty', input: { ...BOND_BASE, months: 60 } },
        { id: 'ee20', title: 'EE bond: 5,000 held 20 years until it doubles', input: { ...BOND_BASE, series: 'EE', amount: 5000, months: 240 } },
        { id: 'iheld', title: 'I bond I hold: 10,000 bought in May 2022, valued in December 2026', input: { mode: 'held', series: 'I', issueMonth: '5', issueYear: 2022, amount: 10000, valueDate: '2026-12-01' } },
        { id: 'eepaper', title: 'Paper EE bond I hold: 100 face value, issued January 2006, valued in December 2026', input: { mode: 'held', series: 'EE', eeForm: 'paper', faceValue: '100', issueMonth: '1', issueYear: 2006, valueDate: '2026-12-01' } },
      ],
      sourceIds: ['treasurySavingsBonds', 'cfrSavingsBonds'],
      sources: [TD_I, TD_I_RATES, TD_EE, TD_EE_2005, CFR_359, CFR_351, FD_VALUES, FD_I_RATES],
      cta: 'move', cta2: 'areas', related: ['cd-calculator', 'inflation-calculator', 'compound-interest-calculator', 'savings-goal-calculator'],
    },
    {
      ...FINANCE, id: 'NF002', productCurrency: 'INR', slug: 'ppf-calculator', fn: 'nfPpf',
      name: 'PPF Calculator', line: 'Maturity value of an Indian Public Provident Fund account',
      title: 'PPF Calculator: Maturity Value, Interest and Extensions | LIVDAR',
      description: 'Work out the maturity value of a Public Provident Fund account in India: yearly deposits, the 5th of the month rule, 15 years and 5 year extensions.',
      h1: 'PPF calculator',
      intro: 'Enter what you pay in each financial year, when you pay it and the interest rate. The rate opens at 7.1% a year, the rate India Post showed for the PPF on 19 December 2026; the Ministry of Finance notifies the rate every quarter. The PPF is held in Indian rupees, so amounts open in INR.',
      terms: Object.fromEntries(PPF_MONTH_OPTIONS),
      inputs: [
        f('deposit', 'number', { label: 'Deposit each financial year', default: 150000, min: PPF_MIN, max: PPF_MAX, step: 50, hint: '500 to 1,50,000 a financial year, in multiples of 50' }),
        f('ratePct', 'number', { label: 'Interest rate', suffix: '% a year', default: 7.1, min: 0, max: 15, step: 0.05, hint: '7.1% as shown by India Post on 19 December 2026; the Ministry of Finance notifies it each quarter' }),
        f('pattern', 'select', { label: 'Paid as', default: 'lump', options: opts([['lump', 'one deposit a year'], ['monthly', '12 equal monthly instalments']]) }),
        f('month', 'select', { label: 'Month of the yearly deposit', default: 'apr', options: opts(PPF_MONTH_OPTIONS), hint: 'For one deposit a year; the financial year runs from April to March' }),
        f('day', 'select', { label: 'Paid', default: 'by5', options: opts([['by5', 'by the 5th of the month'], ['after5', 'after the 5th of the month']]), hint: 'Money paid after the 5th earns interest only from the next month' }),
        f('openingYear', 'boolean', { label: 'Also deposit in the year the account is opened', default: false, hint: 'The account matures 15 full years after the end of the year of opening, so a deposit in that year adds a 16th year' }),
        f('extensions', 'integer', { label: 'Extensions of 5 years after maturity', default: 0, min: 0, max: 10 }),
        f('extDeposits', 'boolean', { label: 'Keep depositing during the extensions', default: true, advanced: true }),
        { ...currency(), default: 'INR' },
      ],
      output: {
        headline: { path: 'maturity', format: 'money', label: 'Balance at maturity' },
        stats: [
          { path: 'deposited', format: 'money', label: 'Total deposited' },
          { path: 'interest', format: 'money', label: 'Interest earned' },
          { path: 'interestPct', format: 'pct', label: 'Interest as a share of the deposits' },
          { path: 'years', format: 'int', label: 'Financial years counted' },
          { path: 'atMaturity', format: 'money', label: 'Balance at the original maturity, before the extensions' },
          { path: 'firstYearInterest', format: 'money', label: 'Interest of the first year' },
        ],
        chart: { label: 'Balance and deposits by financial year', path: 'growth', kind: 'area', x: { path: 'year', label: 'Financial year', format: 'int' }, series: [{ path: 'balance', label: 'Balance', format: 'money' }, { path: 'deposited', label: 'Deposited so far', format: 'money' }], marks: [{ path: 'maturityYear', label: 'Original maturity', format: 'int' }] },
        table: { path: 'table', columns: [{ path: 'year', label: 'Financial year', format: 'int' }, { path: 'deposit', label: 'Deposit', format: 'money' }, { path: 'interest', label: 'Interest added on 31 March', format: 'money' }, { path: 'balance', label: 'Balance at the end of the year', format: 'money' }] },
      },
      answer: 'PPF interest is worked out each month on the lowest balance between the close of the 5th and the end of the month, and added once a year on 31 March. Paying the maximum of 1,50,000 by 5 April every year for 15 years at 7.1% gives 22,50,000 deposited and a balance of 40,68,209.22 at maturity, of which 18,18,209.22 is interest. Paid in 12 monthly instalments instead, the first year earns 5,768.75 rather than 10,650 and the balance ends at 39,44,599.22.',
      method: [
        'Interest of a month = yearly rate / 12 x the lowest balance between the close of the 5th and the end of the month; the 12 months are added together and credited on 31 March, so interest compounds once a year (Public Provident Fund Scheme, 2019, as stated by SBI and India Post, read on 19 December 2026).',
        'A deposit made by the 5th of a month counts for that month; one made after the 5th counts from the next month. One deposit in month k of the financial year (April = 1) therefore earns for 13 - k months when paid by the 5th, 12 - k months otherwise.',
        'Interest of a year = rate / 12 x (12 x balance at the start of the year + deposit x months it counts). With 12 monthly instalments, each instalment counts from its own month.',
        'The account matures 15 years after the end of the financial year in which it was opened. Year 1 here is the first full year; tick the opening year option to count deposits in the year of opening as well. Each extension adds a block of 5 years, with or without deposits.',
        'The chart shows the balance at the end of each financial year against the deposits made so far; with extensions, the original maturity is marked.',
      ],
      limits: [
        'The rate is yours to enter: 7.1% is the rate India Post showed on 19 December 2026 and is not claimed to be current after that. The Ministry of Finance notifies the rate every quarter, and the tool keeps the rate entered for every year, so the result is an estimate.',
        'Deposits must be 500 to 1,50,000 a financial year in multiples of 50; amounts above the limit earn no interest. Loans, partial withdrawals, premature closure and the penalty for a year without the minimum deposit are not modelled.',
        'Amounts are not rounded to the rupee as an account statement may be. Income tax treatment is not computed. Results are estimates, not financial advice.',
      ],
      examples: [
        { id: 'max', title: '1,50,000 by 5 April every year for 15 years', input: { ...PPF_BASE } },
        { id: 'monthly', title: '1,50,000 a year in 12 monthly instalments', input: { ...PPF_BASE, pattern: 'monthly' } },
        { id: 'extend', title: 'Extended 5 years without new deposits', input: { ...PPF_BASE, extensions: 1, extDeposits: false } },
      ],
      sources: [IP_SAVINGS, DOP_SB_ORDER, SBI_PPF],
      cta: 'work', cta2: 'areas', related: ['recurring-deposit-calculator', 'sip-calculator', 'compound-interest-calculator', 'retirement-savings-calculator'],
    },
    {
      ...COMMON, id: 'NF003', category: 'everyday', family: 'education', slug: 'poland-e8-points-calculator', fn: 'nfE8Points',
      name: 'Polish Secondary School Admission Points Calculator (E8)', line: 'Admission points from the E8 exam and the certificate, out of 200',
      title: 'Poland E8 Points Calculator: Secondary School Admission | LIVDAR',
      description: 'Add up the admission points for a Polish secondary school: the eighth grade exam (E8), four certificate grades, the distinction, volunteering and contests.',
      h1: 'Polish secondary school admission points calculator',
      intro: 'Enter the E8 exam results in percent, the final grades in Polish, maths and the two subjects the school counts, and any distinction, volunteering or contest points. The points follow the regulation of the Minister of Education of 3 April 2025 (Dz.U. 2025 poz. 464).',
      terms: {
        polish: 'E8 exam: Polish', maths: 'E8 exam: maths', language: 'E8 exam: foreign language',
        gPolish: 'Grade: Polish', gMaths: 'Grade: maths', gSubject1: 'Grade: first subject the school counts', gSubject2: 'Grade: second subject the school counts',
        distinction: 'Certificate with distinction', volunteering: 'Volunteering on the certificate', contests: 'Contests and other achievements',
      },
      inputs: [
        f('examMode', 'select', { label: 'E8 exam', default: 'results', options: opts([['results', 'I have the exam results in percent'], ['exempt', 'Exempt from the exam (points from the grades)']]) }),
        f('polishPct', 'number', { label: 'E8 result in Polish', suffix: '%', default: 72, min: 0, max: 100, step: 1 }),
        f('mathsPct', 'number', { label: 'E8 result in maths', suffix: '%', default: 60, min: 0, max: 100, step: 1 }),
        f('langPct', 'number', { label: 'E8 result in the foreign language', suffix: '%', default: 80, min: 0, max: 100, step: 1 }),
        f('gradePolish', 'select', { label: 'Final grade in Polish', default: '5', options: GRADE_OPTIONS }),
        f('gradeMaths', 'select', { label: 'Final grade in maths', default: '4', options: GRADE_OPTIONS }),
        f('gradeSubject1', 'select', { label: 'Final grade in the first subject the school counts', default: '5', options: GRADE_OPTIONS, hint: 'Each school lists the two subjects it counts for each class' }),
        f('gradeSubject2', 'select', { label: 'Final grade in the second subject the school counts', default: '4', options: GRADE_OPTIONS }),
        f('gradeLanguage', 'select', { label: 'Final grade in the foreign language', default: '5', options: GRADE_OPTIONS, hint: 'Used only when exempt from the exam' }),
        f('distinction', 'boolean', { label: 'Certificate with distinction (świadectwo z wyróżnieniem)', default: false }),
        f('volunteering', 'boolean', { label: 'Volunteering noted on the certificate', default: false }),
        f('contestPoints', 'number', { label: 'Points for contests and other achievements', default: 0, min: 0, max: E8_CONTEST_MAX, step: 1, hint: 'Up to 18 in total; which contests count and for how much depends on the contest and the voivodeship' }),
      ],
      output: {
        headline: { path: 'total', format: 'num2', label: 'Admission points (out of 200)' },
        stats: [
          { path: 'examPoints', format: 'num2', label: 'Points from the E8 exam (out of 100)' },
          { path: 'gradePoints', format: 'int', label: 'Points from the four grades (out of 72)' },
          { path: 'extraPoints', format: 'num2', label: 'Distinction, volunteering and contests (out of 28)' },
          { path: 'sharePct', format: 'pct', label: 'Share of the 200 points' },
          { path: 'missing', format: 'num2', label: 'Points below the maximum' },
        ],
        table: { path: 'table', columns: [{ path: 'part', label: 'Part', format: 'term' }, { path: 'points', label: 'Points', format: 'num2' }] },
      },
      answer: 'Admission points add the E8 exam (Polish and maths in percent x 0.35, the foreign language x 0.3, up to 100), four certificate grades (18, 17, 14, 8 or 2 points each, up to 72), 7 for a distinction, 3 for volunteering and up to 18 for contests: 200 at most. With 72% in Polish, 60% in maths and 80% in the language the exam gives 25.2 + 21 + 24 = 70.2; grades 5, 4, 5 and 4 give 17 + 14 + 17 + 14 = 62, so 132.2 points.',
      method: [
        'Exam points = Polish % x 0.35 + maths % x 0.35 + foreign language % x 0.3, at most 100 (regulation of the Minister of Education of 3 April 2025, Dz.U. 2025 poz. 464, paragraph 3, read through the ISAP API on 19 December 2026; the amendment of 23 July 2026, Dz.U. 2026 poz. 1008, does not change the points).',
        'Grades in Polish, maths and the two subjects the school counts (paragraph 4): celujący 18, bardzo dobry 17, dobry 14, dostateczny 8, dopuszczający 2 points, at most 72.',
        'Certificate with distinction 7 points (paragraph 5); volunteering or other social activity noted on the certificate 3 points (paragraph 7); contests and other achievements up to 18 points in total (paragraph 6).',
        'Exempt from the exam (paragraph 8): the grades in Polish and maths give 35, 30, 25, 15 or 10 points each and the grade in the foreign language 30, 25, 20, 10 or 5 points.',
      ],
      limits: [
        'Contest points are a free field: the regulation gives from 1 to 10 points per title depending on the contest, its level and whether it is run by the voivodeship education office (kuratorium), and lists differ by voivodeship. Add up your own and the tool caps the total at 18.',
        'Each school chooses the two counted subjects per class, may hold aptitude tests for some classes, and sets its own threshold each year. Partial exemption from one exam subject and the rules for candidates from abroad are not modelled.',
        'The points follow the regulation in force on 19 December 2026; check the recruitment rules published by your voivodeship and the school before relying on them.',
      ],
      examples: [
        { id: 'base', title: '72%, 60% and 80% with grades 5, 4, 5 and 4', input: { ...E8_BASE } },
        { id: 'top', title: 'Strong results with distinction, volunteering and a contest', input: { ...E8_BASE, polishPct: 90, mathsPct: 88, langPct: 96, gradePolish: '6', gradeMaths: '5', gradeSubject1: '6', gradeSubject2: '5', distinction: true, volunteering: true, contestPoints: 7 } },
        { id: 'exempt', title: 'Exempt from the exam, grades 5, 4 and 5', input: { ...E8_BASE, examMode: 'exempt' } },
      ],
      sources: [ISAP_E8, ELI_E8, ELI_E8_AMEND],
      cta: 'move', cta2: 'areas', related: ['grade-calculator', 'gpa-calculator', 'final-grade-calculator', 'international-school-cost-calculator'],
    },
    {
      ...FINANCE, batch: 27, researchDecision: 'GROWTH_PLAN_2026_12_22', reviewed: '2026-12-25', id: 'NF004', productCurrency: 'INR', slug: 'emi-calculator', fn: 'nfEmi',
      name: 'EMI Calculator', line: 'Monthly instalment of a home, car or personal loan in India',
      title: 'EMI Calculator: Home, Car and Personal Loan EMI | LIVDAR',
      description: 'Work out the EMI of a home, car or personal loan in rupees, with the total interest, the EMI per lakh, the processing fee and the balance after each year.',
      h1: 'EMI calculator',
      intro: 'Enter the loan amount, the yearly interest rate and the tenure in years and months. Amounts are in Indian rupees; the rate is an example, so use the one your lender quotes.',
      inputs: [
        f('amount', 'number', { label: 'Loan amount', default: 2500000, exclusiveMin: 0, max: MONEY_MAX, hint: '1 lakh = 1,00,000; 1 crore = 1,00,00,000' }),
        f('ratePct', 'number', { label: 'Interest rate', suffix: '% a year', default: 8.5, min: 0, max: 60, step: 0.05, hint: 'The reducing balance rate, not a flat rate' }),
        f('years', 'integer', { label: 'Tenure', suffix: 'years', default: 20, min: 0, max: 40 }),
        f('months', 'integer', { label: 'and', suffix: 'months', default: 0, min: 0, max: 11, crossCheck: true }),
        f('feePct', 'number', { label: 'Processing fee (optional)', suffix: '% of the loan', default: 0, min: 0, max: 10, step: 0.05 }),
        { ...currency(), default: 'INR' },
      ],
      output: {
        headline: { path: 'emi', format: 'money', label: 'EMI' },
        stats: [
          { path: 'interest', format: 'money', label: 'Total interest' },
          { path: 'total', format: 'money', label: 'Total of all EMIs' },
          { path: 'interestPct', format: 'pct', label: 'Interest as a share of the loan' },
          { path: 'perLakh', format: 'money', label: 'EMI per lakh borrowed' },
          { path: 'instalments', format: 'int', label: 'Number of EMIs' },
          { path: 'fee', format: 'money', label: 'Processing fee' },
          { path: 'totalWithFee', format: 'money', label: 'Total with the processing fee' },
        ],
        bars: { path: 'balanceBars', label: 'Balance at the end of each year', format: 'money' },
        table: { path: 'yearly', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'principal', label: 'Principal repaid', format: 'money' }, { path: 'interest', label: 'Interest', format: 'money' }, { path: 'balance', label: 'Balance', format: 'money' }] },
      },
      answer: 'EMI = P x r x (1 + r)^n / ((1 + r)^n - 1), with P the loan, r the yearly rate divided by 12 and n the number of months. A loan of 25,00,000 at 8.5% over 20 years has an EMI of 21,695.58: 240 EMIs add up to 52,06,939.40, of which 27,06,939.40 is interest. At the same rate and tenure every lakh borrowed costs 867.82 a month.',
      method: [
        'r = yearly rate / 12 and n = years x 12 + months. EMI = P x r x (1 + r)^n / ((1 + r)^n - 1), or P / n at 0%.',
        'Reducing balance: each month the interest is the balance x r and the rest of the EMI repays principal, so the interest part falls and the principal part grows. The last EMI clears the loan.',
        'EMI per lakh is the EMI of a loan of 1,00,000 at the same rate and tenure. The processing fee is a share of the loan, paid once and not added to the EMI.',
      ],
      limits: [
        'An estimate, not a loan offer or financial advice. Lenders usually round the EMI to the rupee, so the last EMI and the total can differ slightly.',
        'The rate is kept for the whole tenure. With a floating rate, the lender changes the EMI or the tenure when the rate moves. Tax on the fee, insurance, part prepayments and the interest before the first EMI are not included.',
        'A flat rate is worked out on the full loan for the whole tenure and costs much more than the same reducing balance rate: ask the lender which one it quotes.',
      ],
      examples: [
        { id: 'home', title: 'Home loan: 25 lakh at 8.5% for 20 years', input: { amount: 2500000, ratePct: 8.5, years: 20, months: 0, feePct: 0 } },
        { id: 'car', title: 'Car loan: 8 lakh at 9% for 5 years', input: { amount: 800000, ratePct: 9, years: 5, months: 0, feePct: 0 } },
        { id: 'personal', title: 'Personal loan: 5 lakh at 11% for 3 years', input: { amount: 500000, ratePct: 11, years: 3, months: 0, feePct: 0 } },
      ],
      sources: [EMI_BAJAJ, EMI_WIKI],
      cta: 'areas', cta2: 'move', related: ['loan-calculator', 'mortgage-calculator', 'fd-calculator', 'auto-loan-calculator', 'sip-calculator'],
    },
    {
      ...FINANCE, batch: 27, researchDecision: 'GROWTH_PLAN_2026_12_22', reviewed: '2026-12-25', id: 'NF005', productCurrency: 'INR', slug: 'fd-calculator', fn: 'nfFd',
      name: 'FD Calculator', line: 'Maturity value and interest of an Indian fixed deposit',
      title: 'FD Calculator: Fixed Deposit Maturity and Interest | LIVDAR',
      description: 'Work out the maturity value of a fixed deposit in India with quarterly compounding, or the interest paid every month or quarter, for any tenure up to 10 years.',
      h1: 'FD calculator',
      intro: 'Enter the deposit, the interest rate and the tenure, then choose whether the interest stays in the deposit or is paid out. Amounts are in Indian rupees; the rate is an example, so use the one your bank offers for your tenure.',
      inputs: [
        f('deposit', 'number', { label: 'Deposit', default: 100000, exclusiveMin: 0, max: MONEY_MAX, hint: '1 lakh = 1,00,000' }),
        f('ratePct', 'number', { label: 'Interest rate', suffix: '% a year', default: 7, min: 0, max: 20, step: 0.05 }),
        f('extraPct', 'number', { label: 'Extra rate for senior citizens (optional)', suffix: '% a year', default: 0, min: 0, max: 2, step: 0.05, hint: 'Added to the rate above; each bank sets its own' }),
        f('years', 'integer', { label: 'Tenure', suffix: 'years', default: 5, min: 0, max: FD_MAX_YEARS }),
        f('months', 'integer', { label: 'and', suffix: 'months', default: 0, min: 0, max: 11 }),
        f('days', 'integer', { label: 'and', suffix: 'days', default: 0, min: 0, max: 30, crossCheck: true, hint: 'At least 7 days in all, at most 10 years' }),
        f('payout', 'select', { label: 'Interest', default: 'cumulative', options: opts([['cumulative', 'paid at maturity (cumulative)'], ['quarterly', 'paid out every quarter'], ['monthly', 'paid out every month']]) }),
        { ...currency(), default: 'INR' },
      ],
      output: {
        headline: { path: 'total', format: 'money', label: 'Deposit plus all interest' },
        stats: [
          { path: 'interest', format: 'money', label: 'Total interest' },
          { path: 'payoutEach', format: 'money', label: 'Interest per full quarter or month' },
          { path: 'usedPct', format: 'pct', label: 'Rate used' },
          { path: 'yieldPct', format: 'pct', label: 'Effective yearly rate with compounding' },
          { path: 'simplePct', format: 'pct', label: 'Average interest a year, as a share of the deposit' },
        ],
        table: { path: 'rows', columns: [{ path: 'after', label: 'After', format: 'text' }, { path: 'interest', label: 'Interest to date', format: 'money' }, { path: 'value', label: 'Deposit plus interest', format: 'money' }] },
      },
      answer: 'A cumulative FD compounds every quarter: maturity value = P x (1 + r / 4)^(quarters). A deposit of 1,00,000 at 7% for 5 years grows to 1,41,477.82, of which 41,477.82 is interest. Paid out instead, the same deposit gives 1,750 every quarter, or 579.95 every month, and 1,00,000 back at maturity.',
      method: [
        'Cumulative: value after the completed quarters = P x (1 + r / 4)^q. The months and days left over earn simple interest on that accumulated amount.',
        'Quarterly payout: P x r / 4 each quarter; the interest does not compound. A broken period earns simple interest on the deposit.',
        'Monthly payout: the quarterly interest at its discounted value, P x r / (12 + r) each month with r as a decimal, a little less than a third of the quarterly amount because it is paid earlier.',
        'A left over month counts as 1/12 of a year and a left over day as 1/365. Effective yearly rate = (value / deposit)^(1 / years) - 1, shown from a tenure of 1 year.',
      ],
      limits: [
        'An estimate, not a bank offer or financial advice. Banks round interest to the rupee, and some count the actual days of a broken period or use 366 days in a leap year.',
        'TDS and income tax on the interest are not deducted, and the penalty for closing the FD early is not applied.',
        'Some banks pay simple interest on short deposits: up to 3 months at some, on any deposit under 12 months at others. This tool uses simple interest below 3 months only. The rate depends on the bank, the tenure and the amount.',
      ],
      examples: [
        { id: 'five-years', title: '1 lakh at 7% for 5 years, cumulative', input: { ...FD_BASE } },
        { id: 'monthly', title: 'The same with interest paid every month', input: { ...FD_BASE, payout: 'monthly' } },
        { id: 'broken', title: '1 lakh at 7% for 1 year, 1 month and 14 days', input: { ...FD_BASE, years: 1, months: 1, days: 14 } },
      ],
      sources: [FD_TJSB, FD_AU, FD_CANARA],
      cta: 'move', cta2: 'areas', related: ['recurring-deposit-calculator', 'cd-calculator', 'ppf-calculator', 'emi-calculator', 'sip-calculator'],
    },
  ];
}

export const ART = {
  'savings-bond-calculator': ['a government savings bond growing in value over the years', 'a paper bond certificate with a ribbon, a stack of coins growing in steps, a small calendar and an hourglass'],
  'ppf-calculator': ['a long term government savings account growing every year', 'a small savings passbook, a row of coin stacks rising year after year, a calendar page and a growing plant'],
  'emi-calculator': ['a loan repaid in equal monthly instalments', 'a small house beside a desk calendar with three marked days and a row of four equal coin stacks'],
  'fd-calculator': ['a fixed deposit growing until maturity', 'a closed glass jar full of coins, a desk calendar with one marked day, a padlock and two coin stacks, the second one higher'],
  'poland-e8-points-calculator': ['admission points adding up from an exam and a school certificate', 'an exam sheet, a school certificate with a small ribbon, a stack of building blocks forming a score bar and a pencil'],
};
