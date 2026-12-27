// Family savings: tool definitions (owned by its builder).
//
// Regulated and government savings of three markets: the Livret A and LDDS
// (France), CETES (Mexico) and a CDB at a percentage of the CDI (Brazil).
// Ids use the SV prefix. Every rate is the reader's input: the defaults are
// examples, labelled as such, and each page names the official place where
// the rate in force is published. No research figure is repeated here (this
// repository is public). HOLD until the owner approves publication.

import { schemaField as f } from '../../core.js';
import { CETES_DAYS } from './engines.js';

const SP_LIVRET_A = { name: 'Service-public.gouv.fr: Livret A (fortnights, ceiling, interest on 31 December, tax)', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2365' };
const SP_LDDS = { name: 'Service-public.gouv.fr: Livret de développement durable et solidaire (LDDS)', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F2368' };
const BDF_RATE = { name: 'Banque de France, Webstat: Taux du Livret A (the rate in force, month by month)', url: 'https://webstat.banque-france.fr/fr/catalogue/mir1/MIR1.M.FR.B.L23FRLA.D.R.A.2230U6.EUR.O' };
const BANXICO_METHOD = { name: 'Banco de México: Certificados de la Tesorería (CETES), Apéndice 1A, valuación de los CETES', url: 'https://www.banxico.org.mx/elib/mercado-valores-gub/OEBPS/Rsc/anexo0201.pdf' };
const BANXICO_AUCTIONS = { name: 'Banco de México: resultados de la subasta de valores gubernamentales (weekly CETES rates)', url: 'https://www.banxico.org.mx/apps/dao-web/4/54/4/resultadosgubernamental.html' };
const CETESDIRECTO = { name: 'cetesdirecto, the federal government programme that sells CETES to individuals', url: 'https://www.cetesdirecto.com/' };
const B3_DI_METHOD = { name: 'B3: Índice DI, metodologia de cálculo acumulado do DI (daily factor, 8 decimals)', url: 'https://b3.com.br/pt_br/market-data-e-indices/indices/indices-de-segmentos-e-setoriais/di/metodologia-de-calcudo-acumulado-de-di/' };
const B3_252 = { name: 'B3: Interest rates, the 252 business day exponential convention', url: 'https://b3.com.br/en_us/products-and-services/trading/interest-rates/di-training-program/02-taxas-de-juros.htm' };
const B3_DI = { name: 'B3: Índice DI and the DI rate published each business day', url: 'https://www.b3.com.br/pt_br/market-data-e-indices/indices/indices-de-segmentos-e-setoriais/di/' };
const BCB_SELIC = { name: 'Banco Central do Brasil: taxa Selic', url: 'https://www.bcb.gov.br/controleinflacao/taxaselic' };
const LEI_11033 = { name: 'Lei nº 11.033/2004, art. 1º (income tax on fixed income by holding period: 22.5%, 20%, 17.5%, 15%)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11033.htm' };
const LEI_8981 = { name: 'Lei nº 8.981/1995, art. 65, § 1º (the income tax base is the gain net of IOF)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8981.htm' };
const DEC_6306 = { name: 'Decreto nº 6.306/2007, art. 32 and Anexo (IOF on redemptions within 30 days)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/decreto/d6306.htm' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const COMMON = {
  status: 'HOLD', researchDecision: 'UNVALIDATED_CANDIDATE_IMPLEMENTED', riskClass: 'low', simulation: true,
  batch: 19, engineId: 'EVERYDAY', category: 'finance', family: 'money', sourceIds: [], sources: [],
};
const MONTH_TERMS = {
  jan: 'January', feb: 'February', mar: 'March', apr: 'April', may: 'May', jun: 'June',
  jul: 'July', aug: 'August', sep: 'September', oct: 'October', nov: 'November', dec: 'December',
};
const LIVRET_BASE = { account: 'livretA', opening: 5000, ratePct: 2, monthly: 100, monthlyDay: 5, moveType: 'none', moveAmount: 1000, moveMonth: 6, moveDay: 10, rateChangeMonth: 0, rate2Pct: 2, year: 2027 };

export function TOOLS(currency) {
  return [
    {
      ...COMMON, id: 'SV001', productCurrency: 'EUR', slug: 'livret-a-calculator', fn: 'svLivretA',
      name: 'Livret A Interest Calculator', line: 'Livret A and LDDS interest for a year, by fortnights',
      title: 'Livret A Interest Calculator: Fortnight Rule and LDDS | LIVDAR',
      description: 'Work out a year of interest on a Livret A or LDDS with the fortnight rule, monthly deposits and a withdrawal, the balance on 31 December and the ceiling.',
      h1: 'Livret A and LDDS interest calculator',
      intro: 'Enter the balance on 1 January, the rate, a monthly deposit and, if you like, one extra deposit or withdrawal. The rate shown is an example: the rate in force is published by Banque de France and on service-public.gouv.fr.',
      inputs: [
        f('account', 'select', { label: 'Account', default: 'livretA', options: opts([['livretA', 'Livret A (ceiling 22,950)'], ['ldds', 'LDDS (ceiling 12,000)']]) }),
        f('opening', 'number', { label: 'Balance on 1 January', default: 5000, min: 0, max: 1e6 }),
        f('ratePct', 'number', { label: 'Yearly rate', suffix: '%', default: 2, min: 0, max: 20, step: 0.05, hint: 'Example rate only: enter the rate in force (Banque de France, service-public.gouv.fr)' }),
        f('monthly', 'number', { label: 'Deposit every month', default: 100, min: 0, max: 22950 }),
        f('monthlyDay', 'integer', { label: 'Day of the month of that deposit', default: 5, min: 1, max: 31, hint: 'Days 1 to 15 earn from the 16th, days 16 to 31 from the 1st of the next month' }),
        f('moveType', 'select', { label: 'Extra movement', default: 'none', options: opts([['none', 'None'], ['deposit', 'One extra deposit'], ['withdrawal', 'One withdrawal']]) }),
        f('moveAmount', 'number', { label: 'Amount of that movement', default: 1000, min: 0, max: 1e6, crossCheck: true, hint: 'A withdrawal cannot be larger than the balance on that day' }),
        f('moveMonth', 'integer', { label: 'Month of that movement', suffix: '1 to 12', default: 6, min: 1, max: 12 }),
        f('moveDay', 'integer', { label: 'Day of that movement', default: 10, min: 1, max: 31 }),
        f('rateChangeMonth', 'integer', { label: 'New rate from month', default: 0, min: 0, max: 12, advanced: true, hint: '0 = the same rate all year; the new rate applies from the 1st of that month' }),
        f('rate2Pct', 'number', { label: 'New yearly rate', suffix: '%', default: 2, min: 0, max: 20, step: 0.05, advanced: true }),
        f('year', 'integer', { label: 'Year', default: 2027, min: 1900, max: 2200 }),
        { ...currency(), default: 'EUR' },
      ],
      output: {
        headline: { path: 'interest', format: 'money', label: 'Interest for the year' },
        stats: [
          { path: 'closing', format: 'money', label: 'Balance on 31 December, interest added' },
          { path: 'creditedOn', format: 'isoDate', label: 'Interest added to the balance on' },
          { path: 'deposited', format: 'money', label: 'Deposits accepted' },
          { path: 'withdrawn', format: 'money', label: 'Withdrawals' },
          { path: 'refused', format: 'money', label: 'Deposits refused above the ceiling' },
          { path: 'ceiling', format: 'money', label: 'Ceiling of the account' },
          { path: 'room', format: 'money', label: 'Room left under the ceiling after 31 December' },
        ],
        table: { path: 'table', columns: [{ path: 'month', label: 'Month', format: 'term' }, { path: 'movement', label: 'Deposits less withdrawals', format: 'moneySigned' }, { path: 'earning1', label: 'Earning interest, 1st to 15th', format: 'money' }, { path: 'earning2', label: 'Earning interest, 16th to month end', format: 'money' }, { path: 'interest', label: 'Interest of the month', format: 'money' }] },
      },
      terms: MONTH_TERMS,
      answer: 'A Livret A pays interest by whole fortnights that start on the 1st and the 16th: money paid in up to the 15th earns from the 16th, money paid in later from the 1st of the next month, and a withdrawal stops earning at the end of the previous fortnight. Each fortnight earns a 24th of the yearly rate, and the interest is added on 31 December, tax free. At an example rate of 2%, 5,000 plus 100 paid in on the 5th of every month earns 112.00 in the year and ends at 6,312.00.',
      method: [
        'The year has 24 fortnights: the 1st to the 15th and the 16th to the end of each month (service-public.gouv.fr).',
        'A deposit made from the 1st to the 15th earns from the 16th of the same month; one made from the 16th earns from the 1st of the next month. A withdrawal made from the 1st to the 15th stops earning at the end of the previous month; one made from the 16th stops earning on the 15th.',
        'Interest of a fortnight = balance earning in that fortnight x yearly rate / 24. With a new rate from a given month, it applies from the 1st of that month.',
        'Interest for the year = the sum of the 24 fortnights, rounded to the cent and added to the balance on 31 December. Balance on 31 December = balance on 1 January + deposits - withdrawals + interest.',
        'Ceiling: 22,950 for a Livret A held by an individual and 12,000 for an LDDS. A deposit that would take the balance above the ceiling is counted only up to it; interest can take the balance above the ceiling.',
      ],
      limits: [
        'The rate is yours to enter: the default is an example, not the rate in force. The State sets the rate, Banque de France publishes it and service-public.gouv.fr states it; when it changes during the year, use the new rate field.',
        'Banks work fortnight by fortnight and may round each step differently, so the result can differ by a few cents. A fortnight whose dated balance would fall below zero earns nothing here.',
        'One account for one calendar year, with one monthly deposit day and one extra movement. The ceiling of a Livret A held by an association or a social housing body differs, and minimum amounts per operation (10 in general) are not checked. Not financial advice.',
      ],
      examples: [
        { id: 'base', title: '5,000 plus 100 a month at an example 2%', input: { ...LIVRET_BASE } },
        { id: 'withdrawal', title: '10,000 with 3,000 withdrawn on 10 May', input: { ...LIVRET_BASE, opening: 10000, monthly: 0, moveType: 'withdrawal', moveAmount: 3000, moveMonth: 5, moveDay: 10 } },
        { id: 'ceiling', title: 'LDDS near its ceiling with 200 a month', input: { ...LIVRET_BASE, account: 'ldds', opening: 11500, monthly: 200, monthlyDay: 20 } },
        { id: 'rateChange', title: '10,000 with a new example rate from August', input: { ...LIVRET_BASE, opening: 10000, monthly: 0, rateChangeMonth: 8, rate2Pct: 1.5 } },
      ],
      sources: [SP_LIVRET_A, SP_LDDS, BDF_RATE],
      cta: 'move', cta2: 'areas', related: ['compound-interest-calculator', 'savings-goal-calculator', 'simple-interest-calculator', 'inflation-calculator'],
    },
    {
      ...COMMON, id: 'SV002', productCurrency: 'MXN', slug: 'cetes-calculator', fn: 'svCetes',
      name: 'CETES Calculator', line: 'Titles, price, cost and gain of Mexican CETES',
      title: 'CETES Calculator: Price, Titles and Gain at Maturity | LIVDAR',
      description: 'Work out how many CETES an amount buys, the price of each 10 peso title from the yield rate and the term, the cost, the amount at maturity and the gross gain.',
      h1: 'CETES calculator',
      intro: 'Enter the amount, the term in days and the yearly yield rate (tasa de rendimiento). CETES are sold in Mexican pesos, so amounts open in MXN. The rate shown is an example: Banco de México publishes the rates of each weekly auction.',
      inputs: [
        f('amount', 'number', { label: 'Amount to invest', default: 10000, min: 10, max: 1e9 }),
        f('days', 'integer', { label: 'Term', suffix: 'days', default: 28, min: CETES_DAYS[0], max: CETES_DAYS[1], hint: 'Common terms are 28 and 91 days, and about six months and one year: use the days of your issue' }),
        f('ratePct', 'number', { label: 'Yearly yield rate', suffix: '%', default: 7, min: 0, max: 50, step: 0.01, hint: 'Example rate only: enter the rate of the auction (Banco de México) or the one cetesdirecto shows' }),
        f('reinvest', 'integer', { label: 'Reinvest at maturity', suffix: 'times', default: 0, min: 0, max: 120, hint: '0 = no reinvestment; each time at the same rate and term' }),
        { ...currency(), default: 'MXN' },
      ],
      output: {
        headline: { path: 'maturity', format: 'money', label: 'Amount at maturity' },
        stats: [
          { path: 'titles', format: 'int', label: 'Titles bought (whole titles)' },
          { path: 'price', format: 'money4', label: 'Price per title (face value 10)' },
          { path: 'cost', format: 'money', label: 'Cost of the titles' },
          { path: 'gain', format: 'money', label: 'Gross gain' },
          { path: 'left', format: 'money', label: 'Cash left over' },
          { path: 'periodPct', format: 'num3', label: 'Gain over the term (%)' },
          { path: 'discountPct', format: 'num3', label: 'Equivalent discount rate (% a year)' },
          { path: 'final', format: 'money', label: 'Amount after the reinvestments' },
          { path: 'totalGain', format: 'money', label: 'Total gross gain after the reinvestments' },
          { path: 'totalDays', format: 'days', label: 'Total time invested' },
        ],
        table: { path: 'table', columns: [{ path: 'period', label: 'Period', format: 'int' }, { path: 'titles', label: 'Titles', format: 'int' }, { path: 'cost', label: 'Cost', format: 'money' }, { path: 'maturity', label: 'Repaid at maturity', format: 'money' }, { path: 'end', label: 'Cash at the end, with what was left over', format: 'money' }] },
      },
      answer: 'CETES are zero coupon bonds of the Mexican federal government with a face value of 10 pesos, sold below it. The price of a title is 10 / (1 + r x t / 360), with r the yearly yield rate and t the term in days, rounded to 7 decimals. At an example rate of 7% for 28 days a title costs 9.9458504, so 10,000 pesos buy 1,005 titles for 9,995.58 and leave 4.42; at maturity they repay 10,050.00, a gross gain of 54.42 before tax.',
      method: [
        'Price per title P = 10 / (1 + r x t / 360), rounded to 7 decimals (Banco de México, valuation of CETES). Banco de México\'s own example: 4.39% for 91 days gives 9.8902485.',
        'Titles = the whole number of titles the amount buys (amount / P, rounded down). Cost = titles x P, rounded to the cent; cash left over = amount - cost.',
        'Amount at maturity = titles x 10. Gross gain = amount at maturity - cost. Gain over the term = 10 / P - 1.',
        'Equivalent discount rate b = r / (1 + r x t / 360), so that P = 10 x (1 - b x t / 360).',
        'Reinvestment: the amount at maturity plus the cash left over buys new titles at the same rate and term, as many times as entered.',
      ],
      limits: [
        'The yield rate is yours to enter: the default is an example, not a current rate. Each weekly auction sets new rates, published by Banco de México, and cetesdirecto shows the rate at which it sells. Reinvestments here keep the same rate, which real auctions do not.',
        'The income tax (ISR) withheld on the gain is not computed: the gain shown is gross. Commissions or minimum amounts of the platform you use are not counted.',
        'The term is entered in days: the most used terms are 28 and 91 days, and close to six months and one year; the exact days of an issue are in the auction results. Not financial advice.',
      ],
      examples: [
        { id: 'base', title: '10,000 pesos for 28 days at an example 7%', input: { amount: 10000, days: 28, ratePct: 7, reinvest: 0 } },
        { id: 'banxico', title: 'Banco de México\'s example: 4.39% for 91 days', input: { amount: 100000, days: 91, ratePct: 4.39, reinvest: 0 } },
        { id: 'reinvest', title: '50,000 pesos for 28 days, reinvested 12 times', input: { amount: 50000, days: 28, ratePct: 7, reinvest: 12 } },
      ],
      sources: [BANXICO_METHOD, BANXICO_AUCTIONS, CETESDIRECTO],
      cta: 'move', cta2: 'areas', related: ['cd-calculator', 'compound-interest-calculator', 'simple-interest-calculator', 'apr-apy-calculator'],
    },
    {
      ...COMMON, riskClass: 'regulated', id: 'SV003', productCurrency: 'BRL', researchDecision: 'HOLD_RANKING', slug: 'cdb-cdi-calculator', fn: 'svCdbCdi',
      name: 'CDB Calculator (Percentage of the CDI)', line: 'Gross yield of a CDB at a percentage of the CDI',
      title: 'CDB Calculator: Yield at a Percentage of the CDI | LIVDAR',
      description: 'Work out the gross yield of a CDB paying a percentage of the CDI: the amount at maturity, the gross gain and the equivalent yearly rate, on 252 business days.',
      h1: 'CDB calculator at a percentage of the CDI',
      intro: 'Enter the amount, the yearly CDI rate, the percentage of the CDI the CDB pays and the term. CDBs are Brazilian bank deposits in reais, so amounts open in BRL. The CDI rate shown is an example: B3 publishes the DI rate every business day.',
      inputs: [
        f('amount', 'number', { label: 'Amount invested', default: 10000, exclusiveMin: 0, max: 1e10 }),
        f('cdiPct', 'number', { label: 'CDI rate', suffix: '% a year', default: 10, min: 0, max: 100, step: 0.01, hint: 'Example rate only: enter the DI rate published by B3' }),
        f('pctOfCdi', 'number', { label: 'Percentage of the CDI paid', suffix: '% of the CDI', default: 100, min: 0, max: 300, step: 0.5 }),
        f('termUnit', 'select', {
          label: 'Term counted in', default: 'months', options: opts([['months', 'months (21 business days each)'], ['businessDays', 'business days']]),
          presets: { months: { term: 12 }, businessDays: { term: 252 } },
        }),
        f('term', 'integer', { label: 'Term', default: 12, min: 1, max: 2520 }),
        { ...currency(), default: 'BRL' },
      ],
      output: {
        headline: { path: 'gross', format: 'money', label: 'Gross amount at maturity' },
        stats: [
          { path: 'gain', format: 'money', label: 'Gross gain, before IR and IOF' },
          { path: 'net', format: 'money', label: 'Net amount after IR and IOF' },
          { path: 'netGain', format: 'money', label: 'Net gain' },
          { path: 'ir', format: 'money', label: 'Income tax (IR)' },
          { path: 'irRate', format: 'pct', label: 'Income tax rate (IR)' },
          { path: 'iof', format: 'money', label: 'IOF on the redemption' },
          { path: 'calendarDays', format: 'int', label: 'Calendar days, estimated for IR and IOF' },
          { path: 'gainPct', format: 'pct', label: 'Gross gain over the term' },
          { path: 'annualPct', format: 'pct', label: 'Equivalent gross rate a year' },
          { path: 'businessDays', format: 'int', label: 'Business days counted' },
          { path: 'dailyPct', format: 'num3', label: 'Gross rate per business day (%)' },
        ],
        table: { path: 'table', columns: [{ path: 'months', label: 'Months', format: 'int' }, { path: 'businessDays', label: 'Business days', format: 'int' }, { path: 'gross', label: 'Gross amount', format: 'money' }, { path: 'gain', label: 'Gross gain', format: 'money' }, { path: 'net', label: 'Net amount', format: 'money' }] },
      },
      answer: 'A CDB at p% of the CDI earns, on each business day, p% of the daily DI rate: daily factor = 1 + ((1 + CDI)^(1/252) - 1) x p, compounded over the business days of the term. With an example CDI of 10% a year, 10,000 at 100% of the CDI for 12 months (252 business days) grows to 11,000.01 gross; at 110% of the CDI for 24 months it reaches 12,332.84, an equivalent of 11.05% a year. Income tax (IR) is withheld on the gain by holding period, from 22.5% up to 180 days to 15% above 720 days: the 12 month example (365 days) pays 17.5% of 1,000.01, so 175.00, and leaves 10,825.01 net. IOF is due only on a redemption within 30 days.',
      method: [
        'Daily DI rate TDI = (1 + CDI)^(1/252) - 1, rounded to 8 decimals, as in the DI methodology of B3, where rates run on a year of 252 business days.',
        'At p% of the CDI: daily factor = 1 + TDI x p / 100; over n business days, factor = (1 + TDI x p / 100)^n. Gross amount = amount x factor; gross gain = gross amount - amount.',
        'A term in months counts 21 business days a month (252 / 12). Equivalent gross rate a year = (1 + TDI x p / 100)^252 - 1.',
        'Net: IOF on a redemption within 30 days is the Anexo percentage of the gain for the days held, from 96% on day 1 to 0% on day 30, and at most 1% a day of the amount redeemed (Decreto 6.306/2007 art. 32). IR is 22.5% up to 180 days, 20% from 181 to 360, 17.5% from 361 to 720 and 15% above 720 (Lei 11.033/2004 art. 1), on the gain less the IOF (Lei 8.981/1995 art. 65 § 1). Days are calendar days, estimated as 365 / 12 a month or 365 / 252 a business day.',
        'The table repeats the gross and the net amount after 1, 3, 6, 12, 24, 36 and 60 months at the same rates.',
      ],
      limits: [
        'The CDI rate is yours to enter: the default is an example, not the current rate. The DI rate changes every business day and is published by B3; the tool keeps the rate entered for the whole term.',
        'IR and IOF are those withheld at source on fixed income, on calendar days estimated from the term: your exact dates can change the rate near 30, 180, 360 and 720 days. Exemptions are not covered, and the issuer\'s risk and any deposit guarantee are not checked.',
        'Business days depend on the calendar and its holidays, so a term in months is approximate. Prefixed and inflation linked CDBs are not covered. Not financial advice.',
      ],
      examples: [
        { id: 'base', title: '10,000 at 100% of an example CDI of 10% for 12 months', input: { amount: 10000, cdiPct: 10, pctOfCdi: 100, termUnit: 'months', term: 12 } },
        { id: 'p110', title: '10,000 at 110% of the CDI for 24 months', input: { amount: 10000, cdiPct: 10, pctOfCdi: 110, termUnit: 'months', term: 24 } },
        { id: 'days', title: '50,000 at 95% of the CDI for 126 business days', input: { amount: 50000, cdiPct: 10, pctOfCdi: 95, termUnit: 'businessDays', term: 126 } },
      ],
      sourceIds: ['brCdbNetTax'], sources: [B3_DI_METHOD, B3_252, B3_DI, BCB_SELIC, LEI_11033, LEI_8981, DEC_6306],
      cta: 'move', cta2: 'areas', related: ['cd-calculator', 'compound-interest-calculator', 'apr-apy-calculator', 'inflation-calculator'],
    },
  ];
}

export const ART = {
  'livret-a-calculator': ['a regulated savings booklet earning interest fortnight by fortnight', 'a small blue savings booklet, a calendar page split into two halves, a stack of coins growing in steps and a piggy bank'],
  'cetes-calculator': ['short term government bonds bought below face value', 'a row of small paper certificates with a 10 marked on them, a stack of coins, an hourglass and a calendar page'],
  'cdb-cdi-calculator': ['a bank deposit growing a little every business day', 'a bank building, a small jar of coins growing day by day, a desk calendar with business days ticked and a rising line'],
};
