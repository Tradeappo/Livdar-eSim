// Family reglabour: tool definitions (owned by its builder).
//
// Regulated labour and benefit rules from the domain review packs of
// 19 December 2026: the 13th month pay of Brazil and Mexico, the Brazilian
// INSS employee contribution, the Brazilian seguro-desemprego, vacation pay in
// the UK and Brazil, statutory severance in France and Spain, the Brazilian
// paid weekly rest (DSR) on overtime, the Polish pension indexation of 2026
// and the Polish PPK contributions. Ids use the RL prefix. Every tool is
// riskClass 'regulated' and HOLD until a recorded domain review: each rule was
// read on the official page named in `sources` on 19 December 2026, and every
// value that was not verified there is the reader's input, with its default
// visible and a hint to check it, or is left out and named in the limits.
// National products keep their own currency; the two tools that cover two
// currencies switch the currency with their module select (presets). No
// research figure is repeated here (this repository is public).

import { schemaField as f } from '../../core.js';
import { RL_MONEY_MAX, RL_RETURN_MAX, RL_YEARS_MAX } from './engines.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const COMMON = {
  status: 'HOLD', researchDecision: 'DOMAIN_REVIEW_PACK_2026_12_19_PENDING', riskClass: 'regulated', simulation: true,
  batch: 28, engineId: 'EVERYDAY', sourceIds: [], sources: [],
};
const PAY = { ...COMMON, category: 'work', family: 'pay', cta: 'work', cta2: 'move' };
const RETIRE = { ...COMMON, category: 'finance', family: 'money', cta: 'work', cta2: 'areas' };
const money = (path, label) => ({ path, format: 'money', label });
const term = (path, label) => ({ path, format: 'term', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: RL_MONEY_MAX, ...o });

// ---- Sources (official pages, read on 19 December 2026) ------------------------------------
const BR_L4090 = { name: 'Planalto: Lei nº 4.090/1962 (gratificação de Natal), arts. 1 and 2, read on 19 December 2026', url: 'https://www.planalto.gov.br/ccivil_03/leis/l4090.htm' };
const BR_L4749 = { name: 'Planalto: Lei nº 4.749/1965 (payment by 20 December, advance between February and November), arts. 1 to 3, read on 27 December 2026', url: 'https://www.planalto.gov.br/ccivil_03/leis/l4749.htm' };
const BR_D10854 = { name: 'Planalto: Decreto nº 10.854/2021, arts. 76 to 82 (gratificação de Natal: the advance of half the salary, or half of 1/12 per month of service when hired or absent during the year, deducted from the 13th), read on 27 December 2026', url: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/decreto/d10854.htm' };
const MTE_13 = { name: 'gov.br (Ministério do Trabalho e Emprego): Décimo terceiro salário, saiba quem tem direito, como calcular e quando receber (published 2 December 2026, updated 15 December 2026), read on 27 December 2026', url: 'https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2026/dezembro/decimo-terceiro-salario-saiba-quem-tem-direito-como-calcular-e-quando-receber' };
const RFB_2026 = { name: 'gov.br (Receita Federal): Tributação de 2026, monthly IRRF table, dependant and simplified discount, reduction of Lei 15.270/2025 (updated 27 April 2026), read on 27 December 2026', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026' };
const RFB_MAFON = { name: 'gov.br (Receita Federal): MAFON 2025, Gratificação de Natal (13º salário): exclusive taxation at the final payment, no withholding on the advance, deductions; read on 27 December 2026 (the 2026 edition was not online)', url: 'https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/manuais/irrf/mafon-2025.pdf' };
const RFB_EX15270 = { name: 'gov.br (Receita Federal): Exemplos de aplicação da Lei 15.270/2025 (worked examples of the 2026 table and reduction), read on 27 December 2026', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/exemplos-de-aplicacao-da-lei-15-270-2025' };
const BR_L15270 = { name: 'Planalto: Lei nº 15.270/2025, art. 3-A of Lei 9.250/1995 (monthly reduction, also on the 13th, § 3), read on 27 December 2026', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15270.htm' };
const MX_LFT = { name: 'Cámara de Diputados: Ley Federal del Trabajo, última reforma DOF 14-05-2026, art. 87 (aguinaldo), read on 19 December 2026', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' };
const INSS_TABLE = { name: 'gov.br (INSS): Tabela de contribuição mensal (updated 13 January 2026; Portaria Interministerial MPS/MF nº 13/2026), read on 19 December 2026', url: 'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal' };
const MTE_SD = { name: 'gov.br (Ministério do Trabalho e Emprego): MTE reajusta valores do benefício seguro-desemprego (published 12 January 2026, updated 4 November 2026), read on 19 December 2026 and again on 27 December 2026', url: 'https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2026/janeiro/mte-reajusta-valores-do-beneficio-seguro-desemprego' };
const BR_L7998 = { name: 'Planalto: Lei nº 7.998/1990, arts. 3 and 4 as amended by Lei 13.134/2015 (entitlement, number of instalments, months of 15 days, rounding), read on 27 December 2026', url: 'https://www.planalto.gov.br/ccivil_03/leis/l7998.htm' };
const BR_CLT = { name: 'Planalto: Consolidação das Leis do Trabalho (Decreto-Lei nº 5.452/1943), arts. 130, 143, 145 and 146, read on 19 December 2026', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm' };
const GOVUK_HOLIDAY = { name: 'GOV.UK: Holiday entitlement (entitlement, first year, irregular hours, holiday pay, leaving a job), read on 19 December 2026. Contains public sector information licensed under the Open Government Licence v3.0', url: 'https://www.gov.uk/holiday-entitlement-rights' };
const SP_F987 = { name: 'Service-Public.fr: Indemnité de licenciement du salarié en CDI (vérifié le 20 novembre 2026), read on 19 December 2026', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F987' };
const BOE_ET = { name: 'BOE: Real Decreto Legislativo 2/2015, Estatuto de los Trabajadores, arts. 49.1.c, 53.1.b and 56.1, consolidated text, read on 19 December 2026', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430' };
const BR_L605 = { name: 'Planalto: Lei nº 605/1949 (repouso semanal remunerado), arts. 1, 7 and 9, read on 19 December 2026', url: 'https://www.planalto.gov.br/ccivil_03/leis/l0605.htm' };
const ZUS_2026 = { name: 'ZUS: Od marca emerytury i renty w górę (indexation of 1 March 2026), read on 19 December 2026 and again on 27 December 2026', url: 'https://www.zus.pl/en/-/od-marca-emerytury-i-renty-w-g%C3%B3r%C4%99' };
const MP_2026_202 = { name: 'Monitor Polski 2026 poz. 202: Komunikat Ministra Rodziny, Pracy i Polityki Społecznej z dnia 11 lutego 2026 r. w sprawie wskaźnika waloryzacji emerytur i rent w 2026 r. (105.3%), read on 27 December 2026', url: 'https://api.sejm.gov.pl/eli/acts/MP/2026/202/text.pdf' };
const DU_2026_1018 = { name: 'Dziennik Ustaw 2026 poz. 1018: Rozporządzenie Rady Ministrów z dnia 28 lipca 2026 r. w sprawie wysokości zwiększenia wskaźnika waloryzacji emerytur i rent w 2027 r. (20% of real wage growth), read on 27 December 2026', url: 'https://api.sejm.gov.pl/eli/acts/DU/2026/1018/text.pdf' };
const PPK_ACT = { name: 'ISAP: Ustawa o pracowniczych planach kapitałowych (Dz.U. 2018 poz. 2215, as amended); not opened on 19 December 2026, so no value on this page is verified', url: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20180002215' };
const PPK_PORTAL = { name: 'mojeppk.pl: the official PPK information portal (to check the current rates and payments)', url: 'https://www.mojeppk.pl/' };

const T13_BASE = { country: 'br', salary: 3000, start: '2026-01-01', end: '2026-12-31', monthsLost: 0, dailySalary: 400, aguinaldoDays: 15, daysWorked: 365, yearDays: 365 };
const VAC_BASE = { module: 'ukYear', weekPay: 600, daysPerWeek: 5, monthsWorked: 3, daysTaken: 2, hoursWorked: 30, hourlyPay: 12, salary: 3000, absences: 0, months: 7, extraDays: 0, abono: false, bonus: 'third', bonusPct: 33.33, bonusOnAbono: true };
const SEV_BASE = { module: 'fr', years: 8, months: 0, avg12: 3000, avg3: 3000, misconduct: false, annualSalary: 36500, yearDays: 365 };
const DSR_BASE = { salary: 2200, divisor: 220, hours50: 10, premiumPct: 50, hours100: 0, workingDays: 25, restDays: 5, habitual: true };
const PPK_BASE = { salary: 8000, employeePct: 2, employeeExtraPct: 0, employerPct: 1.5, employerExtraPct: 0, pitPct: 12, welcome: 250, annual: 240, annualEligible: false, returnPct: 5, years: 10 };

export function TOOLS(currency) {
  return [
    // ---- RL001 13th month pay (Brazil and Mexico) -------------------------------------------
    {
      ...PAY, id: 'RL001', slug: '13th-month-pay-calculator', fn: 'rl13thMonth', sources: [BR_L4090, BR_L4749, BR_D10854, MTE_13, INSS_TABLE, RFB_2026, RFB_EX15270, RFB_MAFON, BR_L15270, MX_LFT],
      name: '13th Month Pay Calculator (Brazil and Mexico)', line: 'Décimo terceiro salário and aguinaldo, full or proportional',
      title: '13th Month Pay Calculator: Brazil 13º and Mexico Aguinaldo | LIVDAR',
      description: 'Work out the gross 13th month pay: the Brazilian décimo terceiro by months of 15 days or more, or the Mexican aguinaldo of at least 15 days of salary.',
      h1: '13th month pay calculator for Brazil and Mexico',
      intro: 'Pick the country, then enter the pay and the dates or days worked. Brazil follows Lei 4.090/1962 and Mexico the Ley Federal del Trabajo, both read on 19 December 2026, for the 2026 year. Amounts are gross, in reais or pesos.',
      terms: {
        brFull: 'Brazil: a full year, 12 twelfths', brProportional: 'Brazil: proportional, 1/12 per month counted',
        mxFull: 'Mexico: a full year of aguinaldo', mxProportional: 'Mexico: proportional to the days worked',
        yes: 'Counted', no: 'Not counted (under 15 days)',
        legal: 'INSS on the 13th and dependants', simplified: 'Simplified discount of 607.20 (larger)',
        twoInstalments: 'Two instalments: by 30 November and by 20 December', onExit: 'Contract ended before 30 November: paid at the end of the contract',
      },
      inputs: [
        f('country', 'select', { label: 'Country', default: 'br', options: opts([['br', 'Brazil: décimo terceiro salário (CLT employee)'], ['mx', 'Mexico: aguinaldo']]), presets: { br: { currency: 'BRL' }, mx: { currency: 'MXN' } } }),
        amount('salary', 'Monthly remuneration due in December', 3000, { hint: 'With the average of habitual overtime and commission', ...when('country', 'br') }),
        f('start', 'date', { label: 'Hired on (an earlier date counts from 1 January)', default: T13_BASE.start, ...when('country', 'br') }),
        f('end', 'date', { label: 'Last day of work in the year (31 December if still employed)', default: T13_BASE.end, ...when('country', 'br') }),
        f('monthsLost', 'integer', { label: 'Months left with under 15 days by unjustified absences', default: 0, min: 0, max: 12, advanced: true, hint: 'Legal and justified absences are not deducted (art. 2)', ...when('country', 'br') }),
        f('dailySalary', 'number', { label: 'Daily salary (cuota diaria)', default: 400, min: 0, max: 1e7, ...when('country', 'mx') }),
        f('aguinaldoDays', 'number', { label: 'Days of aguinaldo a year', default: 15, min: 15, max: 365, step: 1, hint: 'The law sets at least 15; your contract or collective agreement may give more', ...when('country', 'mx') }),
        f('daysWorked', 'integer', { label: 'Days worked in the year', default: 365, min: 0, max: 366, ...when('country', 'mx') }),
        f('yearDays', 'integer', { label: 'Days of the year for the proportion', default: 365, min: 365, max: 366, advanced: true, hint: 'Days worked / 365 is the usual method, not confirmed: check', ...when('country', 'mx') }),
        f('view', 'select', { label: 'Result', default: 'gross', options: opts([['gross', 'Gross 13th'], ['net', 'Two instalments, net of INSS and IRRF (2026 tables)']]), ...when('country', 'br') }),
        f('firstInstalment', 'select', { label: 'First instalment', default: 'rule', advanced: true, showWhen: [{ field: 'country', in: ['br'] }, { field: 'view', in: ['net'] }], options: opts([['rule', 'By the rule: half of the salary, or half of 1/12 a month when hired or absent during the year'], ['amount', 'The amount I received']]) }),
        amount('firstAmount', 'First instalment received', 1500, { advanced: true, showWhen: [{ field: 'country', in: ['br'] }, { field: 'view', in: ['net'] }, { field: 'firstInstalment', in: ['amount'] }] }),
        f('dependants', 'integer', { label: 'Dependants for income tax', default: 0, min: 0, max: 20, advanced: true, showWhen: [{ field: 'country', in: ['br'] }, { field: 'view', in: ['net'] }], hint: '189.59 each off the IRRF base (2026)' }),
        { ...currency(), default: 'BRL' },
      ],
      output: {
        headline: money('amount', 'Gross 13th month pay (aguinaldo in Mexico)'),
        stats: [
          term('basis', 'Rule applied'),
          { path: 'months', format: 'int', label: 'Months counted (Brazil)' },
          money('perMonth', 'One twelfth of the remuneration (Brazil)'),
          money('full', 'Amount for a full year'),
          { path: 'days', format: 'num2', label: 'Days of salary paid (Mexico)' },
          money('first', 'First instalment, by 30 November, no deductions'),
          money('inss', 'INSS on the 13th (2026 table, apart from the salary)'),
          money('irrf', 'IRRF on the 13th, after the 2026 reduction'),
          money('second', 'Second instalment, by 20 December, after INSS and IRRF'),
          money('net', 'Net 13th, both instalments'),
          term('deduction', 'IRRF deduction used'),
          term('payment', 'How it is paid'),
        ],
        table: { path: 'table', columns: [{ path: 'month', label: 'Month', format: 'int' }, { path: 'days', label: 'Days of work', format: 'int' }, { path: 'counted', label: 'Counted', format: 'term' }] },
      },
      answer: 'In Brazil the 13th salary is 1/12 of the December remuneration for each month of service in the year, and a month with 15 or more days of work counts in full: on 3,000 BRL a full year gives 3,000, a hire on 10 March 2026 gives 10 months, 2,500, and a hire on 20 March only 9 months, 2,250. In Mexico the aguinaldo is at least 15 days of salary, paid before 20 December: 6,000 MXN on a daily salary of 400, or 2,991.78 for 182 days worked when the proportion is taken over 365 days.',
      method: [
        'Brazil: 13th = December remuneration / 12 x months counted. Each calendar month of the year counts when it has 15 or more days of work; legal and justified absences are not deducted (Lei 4.090/1962, art. 1 §§ 1 and 2 and art. 2, planalto.gov.br, read on 19 December 2026).',
        'Mexico: aguinaldo = daily salary x days of aguinaldo, at least 15; with less than a year, the part for the time worked, here days worked / days of the year (Ley Federal del Trabajo, art. 87, last reform DOF 14-05-2026, read on 19 December 2026). The proportion method is yours to confirm.',
        'Brazil, two instalments: the first, between February and 30 November, is half of the salary of the month before, or, when hired or absent during the year, half of 1/12 of the remuneration per month of service or fraction above 15 days (taken here as paid in November); the second, by 20 December, is the 13th less the first instalment, the INSS and the IRRF (Lei 4.749/1965, Decreto 10.854/2021 arts. 76 and 78, MTE, read on 27 December 2026).',
        'INSS: the 2026 table (7.5%, 9%, 12% and 14% up to 8,475.55) on the 13th apart from the month\'s pay. IRRF: exclusive taxation of the 13th, none on the advance, with the 2026 monthly table on the 13th less the INSS and 189.59 per dependant, or less the simplified discount of 607.20 when larger, then the reduction of Lei 15.270/2025 on the gross 13th: all of the tax up to 5,000.00, 978.62 - 0.133145 x the 13th up to 7,350.00 (Receita Federal, read on 27 December 2026).',
      ],
      limits: [
        'Brazil: INSS and IRRF are deducted only in the two instalment view, with the 2026 tables (the 2027 tables were not published on 27 December 2026); alimony and private pension deductions are not included. The Mexican ISR is not deducted. The loss of the proportional 13th on dismissal for just cause and the averaging of variable pay are not modelled.',
        'Calendar months are counted as in the review cases; a reviewer still has to confirm partial months at the start and end of the year. The Philippines, Indonesia and Italy are not covered.',
        'Statutes as read on 19 December 2026 for 2026; an estimate, not legal advice.',
      ],
      examples: [
        { id: 'base', title: 'Brazil: 3,000 a month, the full year', input: { ...T13_BASE } },
        { id: 'hired10', title: 'Brazil: hired on 10 March 2026', input: { ...T13_BASE, start: '2026-03-10' } },
        { id: 'left14', title: 'Brazil: 4,800 a month, dismissed without cause on 14 July 2026', input: { ...T13_BASE, salary: 4800, end: '2026-07-14' } },
        { id: 'mx182', title: 'Mexico: daily salary 400, 182 days worked', input: { ...T13_BASE, country: 'mx', currency: 'MXN', daysWorked: 182 } },
      ],
      related: ['vacation-pay-calculator', 'social-security-contributions-calculator', 'fgts-calculator', 'ptu-calculator'],
    },
    // ---- RL002 INSS (Brazil) ---------------------------------------------------------------
    {
      ...PAY, id: 'RL002', productCurrency: 'BRL', slug: 'social-security-contributions-calculator', fn: 'rlInss', sources: [INSS_TABLE],
      name: 'INSS Contribution Calculator (Brazil)', line: 'The 2026 progressive INSS table, band by band, up to the ceiling',
      title: 'INSS Calculator 2026: Brazil Social Security Contribution | LIVDAR',
      description: 'Work out the monthly INSS contribution in Brazil for 2026: the employee table band by band up to the 8,475.55 ceiling, or the 5%, 11% and 20% plans.',
      h1: 'INSS contribution calculator (Brazil, 2026)',
      intro: 'Pick how you contribute and enter the monthly pay. The 2026 table of the INSS, in force from January 2026, was read on 19 December 2026. Amounts are in reais; the employer\'s share is not included.',
      terms: {},
      inputs: [
        f('mode', 'select', { label: 'You contribute as', default: 'employee', options: opts([
          ['employee', 'An employee (progressive table)'], ['plan5', 'Individual or voluntary, 5% (low income voluntary or MEI)'],
          ['plan11', 'Individual or voluntary, 11% (simplified plan)'], ['plan20', 'Individual or voluntary, 20% (normal plan)'],
        ]) }),
        amount('salary', 'Monthly pay (salário de contribuição)', 3500, { hint: 'For the 13th salary, enter it alone: the table is applied to it separately', ...when('mode', 'employee') }),
        amount('otherJobs', 'Pay from other jobs in the same month', 0, { advanced: true, hint: 'Pay from several jobs is added up to the ceiling', ...when('mode', 'employee') }),
        amount('base20', 'Contribution base you choose', 1621, { hint: 'Between the minimum wage of 1,621.00 and the ceiling of 8,475.55', ...when('mode', 'plan20') }),
        { ...currency(), default: 'BRL' },
      ],
      output: {
        headline: money('contribution', 'INSS contribution a month'),
        stats: [
          { path: 'exact', format: 'money4', label: 'Before rounding to the cent' },
          money('payCounted', 'Pay counted, up to the ceiling'),
          money('aboveCeiling', 'Pay above the ceiling (no contribution)'),
          { path: 'effectivePct', format: 'pct', label: 'Effective rate' },
          { path: 'topRatePct', format: 'pct', label: 'Highest band rate reached' },
          money('afterInss', 'Pay after INSS, before income tax'),
        ],
        table: { path: 'table', columns: [{ path: 'from', label: 'Band from', format: 'money' }, { path: 'to', label: 'Band to', format: 'money' }, { path: 'ratePct', label: 'Rate', format: 'pct' }, { path: 'base', label: 'Pay in the band', format: 'money' }, { path: 'contribution', label: 'Contribution', format: 'money' }] },
      },
      answer: 'From January 2026 an employee\'s INSS contribution is worked out band by band: 7.5% up to 1,621.00, 9% from 1,621.01 to 2,902.84, 12% up to 4,354.27 and 14% up to the ceiling of 8,475.55, with nothing on pay above it. On 3,500.00 that is 7.5% of 1,621.00, 9% of 1,281.84 and 12% of 597.16: 308.60 a month. At the ceiling or above it is 988.09. Individual and voluntary contributors pay 81.05 (5%), 178.31 (11%) or 20% of a base from 1,621.00 to 8,475.55.',
      method: [
        'Employee contribution 2026 = 7.5% of pay up to 1,621.00 + 9% of pay from 1,621.01 to 2,902.84 + 12% from 2,902.85 to 4,354.27 + 14% from 4,354.28 to 8,475.55, each band at its own rate; pay from several jobs is added up to the ceiling (INSS, Tabela de contribuição mensal, updated 13 January 2026, read on 19 December 2026).',
        'Individual and voluntary contributors: 81.05 a month at 5%, 178.31 at 11% (simplified plan), or 20% of a base they choose, from 324.20 to 1,695.11 a month (same page).',
        'The result is rounded once, to the cent; the rounding rule of the INSS was not confirmed, so the amount before rounding is shown too.',
      ],
      limits: [
        'Brazil only, 2026 table: the 2027 table is set each January after the minimum wage and the INPC and was not published on 19 December 2026. The employer contributions, IRRF and the German social insurance are out of scope.',
        'With several jobs the split between employers is not shown, only the total on the combined pay. Rural, special and domestic employer contributions are not modelled.',
        'An estimate from the table as read on 19 December 2026, not tax advice: your payslip and the INSS decide.',
      ],
      examples: [
        { id: 'base', title: 'Employee, 3,500.00 a month', input: { mode: 'employee', salary: 3500, otherJobs: 0, base20: 1621 } },
        { id: 'min', title: 'Employee, 1,621.00 (the first band)', input: { mode: 'employee', salary: 1621, otherJobs: 0, base20: 1621 } },
        { id: 'ceiling', title: 'Employee, 12,000.00 (above the ceiling)', input: { mode: 'employee', salary: 12000, otherJobs: 0, base20: 1621 } },
        { id: 'plan11', title: 'Voluntary contributor, simplified plan (11%)', input: { mode: 'plan11', salary: 3500, otherJobs: 0, base20: 1621 } },
      ],
      related: ['13th-month-pay-calculator', 'unemployment-benefit-calculator', 'dsr-calculator', 'fgts-calculator'],
    },
    // ---- RL003 Seguro-desemprego (Brazil) ---------------------------------------------------
    {
      ...PAY, id: 'RL003', productCurrency: 'BRL', slug: 'unemployment-benefit-calculator', fn: 'rlSeguro', sources: [MTE_SD, BR_L7998],
      name: 'Unemployment Benefit Calculator (Brazil, Seguro-Desemprego)', line: 'The 2026 seguro-desemprego instalment from your last three salaries',
      title: 'Unemployment Benefit Calculator: Brazil Seguro-Desemprego | LIVDAR',
      description: 'Estimate the monthly seguro-desemprego instalment in Brazil from the average of your last three salaries, with the 2026 table and the minimum wage floor.',
      h1: 'Unemployment benefit calculator (Brazil, seguro-desemprego 2026)',
      intro: 'Enter the salaries of the last three months before the dismissal. The 2026 table of the Ministério do Trabalho e Emprego, in force from 11 January 2026, was read on 19 December 2026. Amounts are in reais. Whether you are entitled is not decided here.',
      terms: {
        sdFloor: 'Raised to the minimum wage of 1,621.00', sdBand1: 'Up to 2,222.17: 80% of the average',
        sdBand2: '2,222.18 to 3,703.99: 1,777.74 plus 50% of the excess', sdBand3: 'Above 3,703.99: the fixed maximum',
        first4: 'First claim, 12 to 23 months: 4 instalments', first5: 'First claim, 24 months or more: 5 instalments',
        firstNone: 'First claim: at least 12 months are needed, no instalment',
        second3: 'Second claim, 9 to 11 months: 3 instalments', second4: 'Second claim, 12 to 23 months: 4 instalments',
        second5: 'Second claim, 24 months or more: 5 instalments', secondNone: 'Second claim: at least 9 months are needed, no instalment',
        third3: 'Third claim or later, 6 to 11 months: 3 instalments', third4: 'Third claim or later, 12 to 23 months: 4 instalments',
        third5: 'Third claim or later, 24 months or more: 5 instalments', thirdNone: 'Third claim or later: at least 6 months are needed, no instalment',
      },
      inputs: [
        amount('salary1', 'Salary of the last month before the dismissal', 3000),
        amount('salary2', 'Salary of the month before that', 3000),
        amount('salary3', 'Salary of the third month back', 3000),
        f('count', 'select', { label: 'Number of instalments', default: 'manual', options: opts([['manual', 'I enter it'], ['byLaw', 'Work it out from the months worked and earlier claims (Lei 7.998/1990, art. 4)']]) }),
        f('instalments', 'integer', { label: 'Number of instalments you are entitled to', default: 3, min: 1, max: 5, ...when('count', 'manual'), hint: '3 to 5, as your claim on gov.br shows' }),
        f('claim', 'select', { label: 'This claim is your', default: 'first', ...when('count', 'byLaw'), options: opts([['first', 'First claim'], ['second', 'Second claim'], ['third', 'Third claim or later']]) }),
        f('monthsWorked', 'integer', { label: 'Months of employment in the 36 months before the dismissal', default: 12, min: 0, max: 36, ...when('count', 'byLaw'), hint: 'A fraction of 15 days or more counts as a month; months used for an earlier claim do not count again' }),
        { ...currency(), default: 'BRL' },
      ],
      output: {
        headline: { ...money('instalment', 'Monthly seguro-desemprego instalment'), ifNull: 'rule' },
        stats: [
          money('average', 'Average salary of the last three months'),
          term('band', 'Band of the 2026 table'),
          money('formula', 'By the formula, before the minimum wage floor'),
          { path: 'exact', format: 'money4', label: 'Before rounding to the cent' },
          { path: 'instalments', format: 'int', label: 'Instalments counted' },
          money('total', 'Total for those instalments'),
          term('rule', 'Instalments by Lei 7.998/1990, art. 4 § 2'),
        ],
      },
      answer: 'From 11 January 2026 the monthly seguro-desemprego is worked out on the average salary of the last three months: up to 2,222.17 it is 80% of the average; from 2,222.18 to 3,703.99 it is 1,777.74 plus half of the part above 2,222.17; above 3,703.99 it is a fixed 2,518.65; and it is never below the minimum wage of 1,621.00. An average of 3,000 gives 1,777.74 + 388.915 = 2,166.66 a month, and an average of 1,800 gives 1,440 by the formula, raised to 1,621.00.',
      method: [
        'Instalment 2026 = average x 0.8 up to 2,222.17; (average - 2,222.17) x 0.5 + 1,777.74 from 2,222.18 to 3,703.99; 2,518.65 above 3,703.99; never below the minimum wage of 1,621.00. In force from 11 January 2026, the bands adjusted by the INPC (MTE, news of 12 January 2026 updated 4 November 2026, read on 19 December 2026).',
        'Average = the three salaries entered / 3. The instalment is rounded once, to the cent. Art. 4 § 4 of Lei 7.998/1990 rounds a result with decimals up to the next whole unit; whether that unit is the real or the centavo is not stated (the published maximum of 2,518.65 keeps its centavos), so the amount before rounding is shown too.',
        'Instalments, when worked out here (Lei 7.998/1990, art. 4 §§ 2 and 3, as amended by Lei 13.134/2015, read on 27 December 2026): first claim 4 for 12 to 23 months of employment and 5 for 24 or more; second claim 3 for 9 to 11, 4 for 12 to 23 and 5 for 24 or more; third claim or later 3 for 6 to 11, 4 for 12 to 23 and 5 for 24 or more. Months count in the 36 months before the dismissal, a fraction of 15 days or more as a month, never months used for an earlier claim.',
      ],
      limits: [
        'Entitlement is not decided here: among other conditions it needs a dismissal without just cause and salaries in at least 12 of the last 18 months (first claim), 9 of the last 12 (second) or each of the last 6 months (third or later), art. 3 of Lei 7.998/1990. The number of instalments is your input or worked out from art. 4 § 2; check your claim on gov.br.',
        'The 2027 table is not published and is not projected. Spain and Germany are not covered yet: the Spanish IPREM for 2026 and the German 2027 tax law were not read.',
        'An estimate from the 2026 table, not benefits advice.',
      ],
      examples: [
        { id: 'base', title: 'Average of 3,000', input: { salary1: 3000, salary2: 3000, salary3: 3000, instalments: 3 } },
        { id: 'floor', title: 'Average of 1,800 (raised to the minimum wage)', input: { salary1: 1800, salary2: 1800, salary3: 1800, instalments: 3 } },
        { id: 'top', title: 'Average of 5,000 (the fixed maximum), 5 instalments', input: { salary1: 5000, salary2: 5000, salary3: 5000, instalments: 5 } },
      ],
      related: ['social-security-contributions-calculator', 'fgts-calculator', 'severance-pay-calculator', 'vacation-pay-calculator'],
    },
    // ---- RL004 Vacation pay (UK and Brazil) ---------------------------------------------------
    {
      ...PAY, id: 'RL004', slug: 'vacation-pay-calculator', fn: 'rlVacationPay', sources: [GOVUK_HOLIDAY, BR_CLT],
      name: 'Vacation Pay Calculator (UK and Brazil)', line: 'UK holiday pay and pay in lieu, Brazilian férias with the abono',
      title: 'Vacation Pay Calculator: UK Holiday Pay and Brazil Férias | LIVDAR',
      description: 'Work out gross holiday pay: UK statutory leave, untaken leave paid on leaving and irregular hours at 12.07%, or Brazilian férias by absences, with the abono.',
      h1: 'Vacation pay calculator for the UK and Brazil',
      intro: 'Pick the country and the case, then enter the pay. The UK rules are those of GOV.UK and the Brazilian ones those of the CLT, both read on 19 December 2026. Amounts are gross, in pounds or reais.',
      terms: {
        ukYear: 'UK: 5.6 weeks of a week\'s pay', ukCapped: 'UK: capped at 28 days', ukLeaving: 'UK: untaken leave paid on leaving',
        ukOvertaken: 'UK: more leave taken than earned, nothing to pay', ukIrregular: 'UK: irregular hours, 12.07% of hours worked',
        brFull: 'Brazil: a complete acquisition period', brProp: 'Brazil: proportional, 1/12 per month', brNone: 'Brazil: more than 32 absences, no holiday due',
      },
      inputs: [
        f('module', 'select', { label: 'Country and case', default: 'ukYear', options: opts([
          ['ukYear', 'UK: holiday pay for a full leave year'], ['ukLeaving', 'UK: pay for untaken leave on leaving'], ['ukIrregular', 'UK: irregular hours, holiday earned in a pay period'],
          ['brFull', 'Brazil: férias for a complete period (CLT)'], ['brProp', 'Brazil: proportional férias on termination (CLT)'],
        ]), presets: { ukYear: { currency: 'GBP' }, ukLeaving: { currency: 'GBP' }, ukIrregular: { currency: 'GBP' }, brFull: { currency: 'BRL' }, brProp: { currency: 'BRL' } } }),
        f('weekPay', 'number', { label: 'A week\'s pay (average of the last 52 paid weeks)', default: 600, min: 0, max: 1e7, hint: 'Include commission and regular overtime; count back up to 104 weeks to find 52 paid weeks', ...when('module', 'ukYear', 'ukLeaving') }),
        f('daysPerWeek', 'number', { label: 'Days worked a week', default: 5, min: 0.5, max: 7, step: 0.5, ...when('module', 'ukYear', 'ukLeaving') }),
        f('monthsWorked', 'integer', { label: 'Months worked in the leave year', default: 3, min: 0, max: 12, ...when('module', 'ukLeaving') }),
        f('daysTaken', 'number', { label: 'Days of leave already taken', default: 2, min: 0, max: 366, step: 0.5, ...when('module', 'ukLeaving') }),
        f('hoursWorked', 'number', { label: 'Hours worked in the pay period', default: 30, min: 0, max: 10000, ...when('module', 'ukIrregular') }),
        f('hourlyPay', 'number', { label: 'Average hourly pay (last 52 paid weeks)', default: 12, min: 0, max: 1e6, ...when('module', 'ukIrregular') }),
        amount('salary', 'Monthly salary', 3000, when('module', 'brFull', 'brProp')),
        f('absences', 'integer', { label: 'Unjustified absences in the acquisition period', default: 0, min: 0, max: 366, ...when('module', 'brFull', 'brProp') }),
        f('months', 'integer', { label: 'Complete months of the unfinished period', default: 7, min: 0, max: 12, ...when('module', 'brProp') }),
        f('extraDays', 'integer', { label: 'Days worked beyond those months', default: 0, min: 0, max: 30, hint: 'More than 14 days count as one more month', ...when('module', 'brProp') }),
        f('abono', 'boolean', { label: 'Sell one third of the days (abono pecuniário)', default: false, ...when('module', 'brFull') }),
        f('bonus', 'select', { label: 'Holiday bonus on top of the pay', default: 'third', options: opts([['third', 'One third more (Constituição art. 7 XVII, not verified on 19 December 2026: check)'], ['none', 'No bonus'], ['custom', 'Another rate']]), ...when('module', 'brFull', 'brProp') }),
        f('bonusPct', 'number', { label: 'Bonus rate', suffix: '% of the holiday pay', default: 33.33, min: 0, max: 100, step: 0.01, ...when('bonus', 'custom') }),
        f('bonusOnAbono', 'boolean', { label: 'The bonus also applies to the days sold', default: true, hint: 'Common practice, not verified: check', ...when('module', 'brFull') }),
        { ...currency(), default: 'GBP' },
      ],
      output: {
        headline: money('pay', 'Gross holiday pay'),
        stats: [
          term('basis', 'Rule applied'),
          { path: 'entitlement', format: 'num2', label: 'Statutory leave a year (days, UK)' },
          { path: 'accrued', format: 'num2', label: 'Leave earned so far (days, UK)' },
          { path: 'days', format: 'num2', label: 'Days paid' },
          money('dayPay', 'A day\'s pay'),
          { path: 'hours', format: 'int', label: 'Holiday hours earned (UK irregular hours)' },
          { path: 'exactHours', format: 'num3', label: 'Hours before rounding' },
          { path: 'fullDays', format: 'int', label: 'Days due for a complete period (Brazil)' },
          { path: 'twelfths', format: 'int', label: 'Twelfths counted (Brazil)' },
          money('holidayPay', 'Pay for the days of holiday (Brazil)'),
          money('bonusAmount', 'Bonus on top (Brazil)'),
          { path: 'abonoDays', format: 'num2', label: 'Days sold (abono)' },
          money('abonoPay', 'Abono pecuniário'),
        ],
      },
      answer: 'In the UK a worker on 5 days a week has 5.6 weeks of paid holiday, 28 days, paid at a week\'s pay averaged over the last 52 paid weeks; 3 days a week gives 16.8 days. Leaving after 3 months of the leave year, 7 days have built up; with 2 taken, 5 days are paid: 500 on a week\'s pay of 500. Irregular hours earn 12.07% of the hours worked: 30 hours give 3.621, rounded to 4. In Brazil 30 days of férias are due with up to 5 unjustified absences, 24 with 6 to 14: on 3,000 a month, 3,000 plus a third is 4,000, and 7 months on termination give 1,750 plus a third, 2,333.33.',
      method: [
        'UK: 5.6 weeks x days worked a week, at most 28 days; 1/12 of it a month in the first year; untaken statutory leave is paid on leaving; irregular hours earn 12.07% of the hours worked in a pay period, rounded to the nearest hour (0.5 or more up); holiday pay is a week\'s pay averaged over the last 52 paid weeks (GOV.UK, Holiday entitlement, read on 19 December 2026).',
        'Brazil: 30 days with up to 5 unjustified absences, 24 with 6 to 14, 18 with 15 to 23, 12 with 24 to 32 (CLT art. 130); one third of the days may be sold as abono pecuniário (art. 143); on termination 1/12 per month or fraction above 14 days (art. 146); a day\'s pay = monthly salary / 30 (planalto.gov.br, read on 19 December 2026).',
        'The one third bonus on top (Constituição art. 7 XVII) was not verified on that date: the rate, and whether it also applies to the days sold, are your choice in the form.',
      ],
      limits: [
        'Gross amounts: income tax, National Insurance, INSS and IRRF are not deducted. UK: bank holidays may be part of the 28 days; leave years that started before 1 April 2024, Northern Ireland and rolled-up holiday pay are not modelled, and part days are not rounded.',
        'Brazil: averages of variable pay, double pay after the concession period (art. 137), payment 2 days before the holiday (art. 145) and the deadline to ask for the abono are not modelled. Poland is not covered: its regulation could not be read.',
        'Rules as read on 19 December 2026; an estimate, not legal advice.',
      ],
      examples: [
        { id: 'base', title: 'UK: 5 days a week, a week\'s pay of 600', input: { ...VAC_BASE } },
        { id: 'uk3', title: 'UK: 3 days a week', input: { ...VAC_BASE, daysPerWeek: 3 } },
        { id: 'leaving', title: 'UK: leaving after 3 months, 2 days taken, 500 a week', input: { ...VAC_BASE, module: 'ukLeaving', weekPay: 500 } },
        { id: 'irregular', title: 'UK: irregular hours, 30 hours in a week', input: { ...VAC_BASE, module: 'ukIrregular' } },
        { id: 'br10', title: 'Brazil: 3,000 a month, 10 absences', input: { ...VAC_BASE, module: 'brFull', currency: 'BRL', absences: 10 } },
        { id: 'brProp', title: 'Brazil: proportional, 7 months', input: { ...VAC_BASE, module: 'brProp', currency: 'BRL' } },
      ],
      related: ['holiday-entitlement-calculator', 'leave-accrual-calculator', '13th-month-pay-calculator', 'severance-pay-calculator', 'dsr-calculator'],
    },
    // ---- RL005 Severance pay (France and Spain) -------------------------------------------------
    {
      ...PAY, id: 'RL005', productCurrency: 'EUR', slug: 'severance-pay-calculator', fn: 'rlSeverance', sources: [SP_F987, BOE_ET],
      name: 'Severance Pay Calculator (France and Spain)', line: 'The statutory minimum on dismissal in France and Spain',
      title: 'Severance Pay Calculator: France and Spain Statutory Minimum | LIVDAR',
      description: 'Work out the statutory minimum severance: the French indemnité légale de licenciement, or the Spanish 20, 33 or 12 days of salary per year with their caps.',
      h1: 'Severance pay calculator for France and Spain',
      intro: 'Pick the country and the kind of termination, then enter the service and the salary. France follows Service-Public.fr and Spain the Estatuto de los Trabajadores, both read on 19 December 2026. Amounts are gross, in euros, and show the legal minimum only.',
      terms: {
        frDismissal: 'France: 1/4 month a year to 10 years, 1/3 beyond', frTooShort: 'France: under 8 months of service, nothing due',
        frMisconduct: 'France: serious or gross misconduct, nothing due', esObjective: 'Spain: 20 days a year, at most 12 monthly payments',
        esUnfair: 'Spain: 33 days a year, at most 24 monthly payments', esFixedTerm: 'Spain: 12 days a year',
        capYes: 'Yes, the cap applies', capNo: 'No', ref12: 'The last 12 months', ref3: 'The last 3 months',
      },
      inputs: [
        f('module', 'select', { label: 'Country and termination', default: 'fr', options: opts([
          ['fr', 'France: dismissal of an employee on a CDI (indemnité légale)'], ['esObjective', 'Spain: objective dismissal (art. 53 ET)'],
          ['esUnfair', 'Spain: unfair dismissal, compensation instead of readmission (art. 56 ET)'], ['esFixedTerm', 'Spain: end of a fixed term contract (art. 49.1.c ET)'],
        ]) }),
        f('years', 'integer', { label: 'Complete years of service', default: 8, min: 0, max: 60 }),
        f('months', 'integer', { label: 'Plus complete months', default: 0, min: 0, max: 11 }),
        f('avg12', 'number', { label: 'Monthly average gross salary of the last 12 months', default: 3000, min: 0, max: 1e7, ...when('module', 'fr') }),
        f('avg3', 'number', { label: 'Monthly average gross salary of the last 3 months', default: 3000, min: 0, max: 1e7, hint: 'Bonuses of the period counted pro rata', ...when('module', 'fr') }),
        f('misconduct', 'boolean', { label: 'Dismissed for serious or gross misconduct (faute grave or lourde)', default: false, ...when('module', 'fr') }),
        f('annualSalary', 'number', { label: 'Yearly gross salary', default: 36500, min: 0, max: 1e8, ...when('module', 'esObjective', 'esUnfair', 'esFixedTerm') }),
        f('yearDays', 'integer', { label: 'Days of the year for the daily salary', default: 365, min: 360, max: 366, advanced: true, hint: 'Daily salary = yearly salary / these days, the usual convention, not confirmed: check', ...when('module', 'esObjective', 'esUnfair', 'esFixedTerm') }),
        { ...currency(), default: 'EUR' },
      ],
      output: {
        headline: money('amount', 'Statutory minimum severance'),
        stats: [
          term('basis', 'Rule applied'),
          { path: 'serviceYears', format: 'num2', label: 'Years of service counted' },
          money('reference', 'Reference monthly salary (France)'),
          term('referenceFrom', 'Reference taken from (France)'),
          money('perYear', 'A year of service up to 10 years (France)'),
          money('perYearBeyond', 'A year beyond 10 years (France)'),
          money('daily', 'Daily salary (Spain)'),
          { path: 'perYearDays', format: 'int', label: 'Days of salary per year (Spain)' },
          money('uncapped', 'Before the cap (Spain)'),
          money('cap', 'Cap in monthly payments (Spain)'),
          term('capped', 'Cap applied (Spain)'),
        ],
      },
      answer: 'In France an employee on a CDI dismissed other than for serious or gross misconduct, with at least 8 months of service, is owed at least 1/4 of a month of salary per year up to 10 years and 1/3 beyond: 6,000 EUR for 8 years at 3,000, and 7,500 + 2,500 = 10,000 for 12 years 6 months. In Spain an objective dismissal gives 20 days of salary per year, at most 12 monthly payments, an unfair dismissal 33 days, at most 24, and the end of a fixed term contract 12 days: on a daily salary of 100 EUR, 4 years 3 months of unfair dismissal give 14,025.',
      method: [
        'France: indemnité = reference salary x 1/4 x years up to 10 + reference salary x 1/3 x years beyond 10, incomplete years by complete months; nothing under 8 months of uninterrupted service or for serious or gross misconduct; reference = the more favourable monthly average of the last 12 or the last 3 months (Service-Public.fr F987, vérifié le 20 novembre 2026, read on 19 December 2026; Code du travail L1234-9 to L1234-11 and R1234-1 to R1234-5).',
        'Spain: compensation = daily salary x days per year x years, periods under a year by months: 20 days, at most 12 monthly payments (art. 53.1.b); 33 days, at most 24 (art. 56.1); 12 days at the end of a fixed term contract, except training and substitution contracts (art. 49.1.c) (Estatuto de los Trabajadores, BOE, read on 19 December 2026).',
        'Daily salary = yearly salary / days of the year entered and a monthly payment = yearly salary / 12: a convention the reviewer has not confirmed.',
      ],
      limits: [
        'The statutory minimum only: collective agreements, contracts and court awards may give more. Spain: contracts signed before 12 February 2012 keep 45 days a year for service before that date (not modelled); the notice of art. 53.1.c is not included. France: the rupture conventionnelle is not modelled.',
        'Mexico, Italy (TFR) and Brazil are not covered yet. Amounts before tax and social contributions.',
        'Not legal advice and not a claim valuation: check the Service-Public.fr simulator or ask SEPE or a labour adviser.',
      ],
      examples: [
        { id: 'base', title: 'France: 3,000 a month, 8 years', input: { ...SEV_BASE } },
        { id: 'fr12', title: 'France: 3,000 a month, 12 years 6 months', input: { ...SEV_BASE, years: 12, months: 6 } },
        { id: 'esUnfair', title: 'Spain: unfair dismissal, daily salary 100, 4 years 3 months', input: { ...SEV_BASE, module: 'esUnfair', years: 4, months: 3 } },
        { id: 'esCap', title: 'Spain: objective dismissal, 36,500 a year, 20 years (capped)', input: { ...SEV_BASE, module: 'esObjective', years: 20 } },
      ],
      related: ['vacation-pay-calculator', 'holiday-entitlement-calculator', 'unemployment-benefit-calculator', 'salary-converter'],
    },
    // ---- RL006 DSR on overtime (Brazil) ---------------------------------------------------------
    {
      ...PAY, id: 'RL006', productCurrency: 'BRL', slug: 'dsr-calculator', fn: 'rlDsr', sources: [BR_L605],
      name: 'DSR Calculator: Paid Weekly Rest on Overtime (Brazil)', line: 'Overtime pay and its reflection on the descanso semanal remunerado',
      title: 'DSR Calculator: Paid Weekly Rest on Overtime in Brazil | LIVDAR',
      description: 'Work out Brazilian overtime pay for a month and the DSR on habitual overtime: the overtime value divided by working days times Sundays and holidays.',
      h1: 'DSR calculator: paid weekly rest on overtime (Brazil)',
      intro: 'Enter the monthly salary, the hour divisor, the overtime hours and the day counts of the month. The rule follows Lei 605/1949 as read on 19 December 2026; the premium and the counts are yours. Amounts are in reais, for monthly salaried CLT employees.',
      terms: { dsrYes: 'Habitual overtime: reflected on the paid rest days', dsrNo: 'Occasional overtime: no reflection' },
      inputs: [
        amount('salary', 'Monthly salary', 2200),
        f('divisor', 'number', { label: 'Monthly hour divisor', default: 220, min: 1, max: 400, hint: '220 for 44 hours a week, 200 for 40: check your contract' }),
        f('hours50', 'number', { label: 'Overtime hours on working days in the month', default: 10, min: 0, max: 744, step: 0.25 }),
        f('premiumPct', 'number', { label: 'Overtime premium', suffix: '%', default: 50, min: 0, max: 300, step: 1, hint: 'At least 50% (Constituição art. 7 XVI and CLT art. 59, not verified on 19 December 2026); agreements often give more' }),
        f('hours100', 'number', { label: 'Hours on a Sunday or holiday without another day off', default: 0, min: 0, max: 744, step: 0.25, hint: 'Paid double (Lei 605/1949, art. 9)' }),
        f('workingDays', 'integer', { label: 'Working days in the month (dias úteis)', default: 25, min: 1, max: 31, hint: 'Whether Saturdays count depends on your schedule and case law: check' }),
        f('restDays', 'integer', { label: 'Sundays and holidays in the month', default: 5, min: 0, max: 31 }),
        f('habitual', 'boolean', { label: 'The overtime is habitual', default: true, hint: 'Occasional overtime does not reflect on the DSR' }),
        { ...currency(), default: 'BRL' },
      ],
      output: {
        headline: money('total', 'Overtime plus DSR on overtime'),
        stats: [
          money('hourly', 'Hourly rate'),
          money('overtime50', 'Overtime on working days'),
          money('overtime100', 'Rest day or holiday hours, paid double'),
          money('overtime', 'Overtime pay of the month'),
          money('dsr', 'DSR on overtime'),
          term('dsrStatus', 'DSR reflection'),
          money('withSalary', 'Salary plus overtime and DSR'),
        ],
      },
      answer: 'Lei 605/1949 pays the weekly rest as one day of service counting the overtime habitually worked, so habitual overtime also raises the pay of Sundays and holidays. On a salary of 2,200 with the 220 hour divisor the hour is 10.00; 10 overtime hours at 50% are 150.00; with 25 working days and 5 Sundays and holidays the DSR on overtime is 150 / 25 x 5 = 30.00, 180.00 in all. Hours on a rest day or holiday without another day off are paid double: 4 hours give 80.00.',
      method: [
        'Hourly rate = monthly salary / divisor; overtime = hours x hourly rate x (1 + premium); hours on a rest day or holiday without another day off are paid double (Lei 605/1949, art. 9, planalto.gov.br, read on 19 December 2026).',
        'DSR on overtime = overtime pay of the month / working days x Sundays and holidays: the weekly rest is paid as one day of service counting the overtime habitually worked (art. 7 a) and b), wording of Lei 7.415/1985), and is already in a monthly salary (art. 7 § 2). This formula is the practice of TST Súmula 172 and payroll, not statute text, and was not verified.',
      ],
      limits: [
        'The law does not define habitual: occasional overtime gives no reflection. The reflection of the DSR on the 13th salary, holiday pay and FGTS, the night premium and the 2023 TST change on reflections (not verified) are not modelled.',
        'The premium, the divisor and the day counts are your inputs; collective agreements may give more. The existing overtime calculator covers overtime in general; this tool covers the Brazilian DSR only.',
        'An estimate, not legal or payroll advice.',
      ],
      examples: [
        { id: 'base', title: '2,200 a month, 10 hours at 50%, 25 working days and 5 rest days', input: { ...DSR_BASE } },
        { id: 'days26', title: 'The same with 26 working days and 4 Sundays', input: { ...DSR_BASE, workingDays: 26, restDays: 4 } },
        { id: 'holiday', title: '4 hours on a holiday, no other overtime', input: { ...DSR_BASE, hours50: 0, hours100: 4 } },
        { id: 'occasional', title: 'Occasional overtime: no reflection', input: { ...DSR_BASE, habitual: false } },
      ],
      related: ['overtime-calculator', 'social-security-contributions-calculator', 'vacation-pay-calculator', '13th-month-pay-calculator'],
    },
    // ---- RL007 Poland pension indexation ------------------------------------------------------
    {
      ...RETIRE, id: 'RL007', productCurrency: 'PLN', slug: 'poland-pension-calculator', fn: 'rlPlPension', sources: [ZUS_2026, MP_2026_202, DU_2026_1018],
      name: 'Poland Pension Indexation Calculator (Waloryzacja 2026)', line: 'Your ZUS pension after the indexation of 1 March 2026',
      title: 'Poland Pension Calculator: Waloryzacja from 1 March 2026 | LIVDAR',
      description: 'See your gross ZUS pension after the indexation of 1 March 2026 by 105.3%, the increase a month and the new minimum pension of 1,978.49 PLN.',
      h1: 'Poland pension indexation calculator (waloryzacja 2026)',
      intro: 'Enter your gross pension in February 2026 and when it was granted. The indexation of 1 March 2026 was read on the ZUS site on 19 December 2026. Amounts are gross, in złoty.',
      terms: {
        indexed: 'Indexed by 105.3% from 1 March 2026', raisedToMinimum: 'Indexed, then raised to the minimum pension',
        notIndexed: 'Granted from March 2026: not indexed in 2026',
      },
      inputs: [
        f('gross', 'number', { label: 'Gross pension in February 2026', default: 3000, min: 0, max: 1e6 }),
        f('granted', 'select', { label: 'The pension was granted', default: 'byFeb', options: opts([['byFeb', 'By the end of February 2026'], ['fromMarch', 'From 1 March 2026']]) }),
        f('guarantee', 'boolean', { label: 'You have the minimum pension guarantee', default: false, hint: 'It needs qualifying periods: tick it only if ZUS confirms it' }),
        { ...currency(), default: 'PLN' },
      ],
      output: {
        headline: money('pension', 'Gross pension from 1 March 2026'),
        stats: [
          money('increase', 'Increase a month'),
          { path: 'indexPct', format: 'pct', label: 'Index applied' },
          term('status', 'Rule applied'),
          money('afterIndex', 'After the index alone'),
          money('minimum', 'Minimum pension from 1 March 2026'),
        ],
      },
      answer: 'From 1 March 2026 ZUS raised old age and disability pensions by the index of 105.3%, a purely percentage indexation, automatically and without an application, for benefits granted until the end of February 2026. A gross pension of 3,000 PLN becomes 3,159.00 and one of 5,000 becomes 5,265.00; the 2025 minimum of 1,878.91 becomes the new minimum pension of 1,978.49. A pension granted in March 2026 or later is not indexed that year.',
      method: [
        'Pension from 1 March 2026 = gross pension x 1.053, to the grosz, for benefits granted until the end of February 2026; the minimum pension from that date is 1,978.49 PLN gross (ZUS, Od marca emerytury i renty w górę, read on 19 December 2026).',
        'The index is the average consumer price index for pensioner households of the previous year plus at least 20% of real average wage growth (ZUS); the Minister announced 105.3% for 2026 under art. 89 ust. 6 of the FUS pensions act (Komunikat of 11 February 2026, Monitor Polski 2026 poz. 202, read on 27 December 2026).',
      ],
      limits: [
        'The index for 1 March 2027 was not published on 27 December 2026 and is not projected: the Council of Ministers set its real wage share at 20% (Dz.U. 2026 poz. 1018), and the index follows from the 2026 price and wage data, announced by the Minister as in February 2026. The 13th and 14th pensions and the net amount (health contribution and PIT) are left out: their acts were not read.',
        'The minimum pension guarantee needs qualifying periods, so a raised minimum does not apply to everyone. Allowances such as the dodatek pielęgnacyjny are not added.',
        'Gross amounts; an estimate, not benefits advice: your ZUS decision gives the amount.',
      ],
      examples: [
        { id: 'base', title: '3,000 PLN gross in February 2026', input: { gross: 3000, granted: 'byFeb', guarantee: false } },
        { id: 'minimum', title: 'The 2025 minimum pension, 1,878.91', input: { gross: 1878.91, granted: 'byFeb', guarantee: true } },
        { id: 'april', title: 'Granted in April 2026', input: { gross: 3000, granted: 'fromMarch', guarantee: false } },
      ],
      related: ['ppk-calculator', 'ike-ikze-calculator', 'statutory-pension-calculator', 'pension-calculator'],
    },
    // ---- RL008 PPK (Poland) -------------------------------------------------------------------
    {
      ...RETIRE, id: 'RL008', productCurrency: 'PLN', slug: 'ppk-calculator', fn: 'rlPpk', sources: [PPK_ACT, PPK_PORTAL],
      name: 'PPK Calculator (Poland)', line: 'Employee and employer PPK contributions, the tax on them and a projection',
      title: 'PPK Calculator: Employee Capital Plan Contributions | LIVDAR',
      description: 'Work out monthly PPK contributions from you and your employer, the income tax on the employer part, state payments and an illustrative balance, on rates you enter.',
      h1: 'PPK calculator (pracownicze plany kapitałowe)',
      intro: 'Every rate and amount here is your input: on 19 December 2026 the PPK act could not be opened, so the defaults are the commonly stated values, not verified. Check each one with your employer or on mojeppk.pl. Amounts are in złoty.',
      terms: {},
      inputs: [
        f('salary', 'number', { label: 'Gross monthly salary', default: 8000, min: 0, max: 1e7 }),
        f('employeePct', 'number', { label: 'Your basic contribution', suffix: '% of gross pay', default: 2, min: 0, max: 10, step: 0.1, hint: 'Commonly stated as 2%, lower on a low income: not verified, check' }),
        f('employeeExtraPct', 'number', { label: 'Your extra contribution', suffix: '% of gross pay', default: 0, min: 0, max: 10, step: 0.1 }),
        f('employerPct', 'number', { label: 'Employer basic contribution', suffix: '% of gross pay', default: 1.5, min: 0, max: 10, step: 0.1, hint: 'Commonly stated as 1.5%: not verified, check' }),
        f('employerExtraPct', 'number', { label: 'Employer extra contribution', suffix: '% of gross pay', default: 0, min: 0, max: 10, step: 0.1 }),
        f('pitPct', 'number', { label: 'Your income tax rate on the employer contribution', suffix: '%', default: 12, min: 0, max: 100, step: 1, hint: 'The employer part is commonly treated as your taxable income: not verified, check' }),
        f('welcome', 'number', { label: 'State welcome payment, once', default: 250, min: 0, max: 1e5, hint: 'Not verified: check the current amount' }),
        f('annual', 'number', { label: 'State annual payment', default: 240, min: 0, max: 1e5, hint: 'Not verified: check the amount and the contribution threshold' }),
        f('annualEligible', 'boolean', { label: 'You reach the threshold for the annual payment', default: false }),
        f('returnPct', 'number', { label: 'Yearly return for the projection', suffix: '% a year', default: 5, min: 0, max: RL_RETURN_MAX, step: 0.1, hint: 'An assumption for the illustration, not a forecast' }),
        f('years', 'integer', { label: 'Years to project', default: 10, min: 1, max: RL_YEARS_MAX }),
        { ...currency(), default: 'PLN' },
      ],
      output: {
        headline: money('monthly', 'Paid into your PPK a month'),
        stats: [
          money('employee', 'From you a month'),
          money('employer', 'From your employer a month'),
          money('pit', 'Extra income tax on the employer part a month'),
          money('employeeCost', 'Your monthly cost: your part plus that tax'),
          money('yearly', 'Contributions a year'),
          money('firstYearState', 'State payments in the first year'),
          money('projected', 'Projected balance (illustration)'),
          money('paidIn', 'Paid in from all sources'),
        ],
        table: { path: 'table', columns: [{ path: 'year', label: 'Year', format: 'int' }, { path: 'paidIn', label: 'Paid in so far', format: 'money' }, { path: 'balance', label: 'Projected balance', format: 'money' }] },
        chart: {
          label: 'Projected balance and what was paid in, by year', path: 'table', start: 'first', kind: 'area', x: { path: 'year', label: 'Year', format: 'int' },
          series: [{ path: 'balance', label: 'Projected balance', format: 'money' }, { path: 'paidIn', label: 'Paid in so far, by you, your employer and the state', format: 'money' }, { path: 'fromYou', label: 'Your own contributions so far', format: 'money' }],
        },
      },
      answer: 'PPK contributions are shares of gross pay paid each month by you and by your employer, and the employer part is commonly taxed as your income. With the defaults shown, which are not verified, on a gross salary of 8,000 PLN: 2% from you is 160, 1.5% from the employer is 120, so 280 a month and 3,360 a year go into the plan; at a 12% tax rate the employer part adds 14.40 of income tax a month, so your monthly cost is 174.40.',
      method: [
        'Your contribution = gross salary x (your basic + extra rate); employer contribution = gross salary x (employer basic + extra rate); extra tax = employer contribution x your tax rate. Every rate is the one you enter.',
        'Projection: contributions at each month end, the welcome payment in the first year and the annual payment at each year end if you tick it, growing at the yearly return you enter: an illustration, not a forecast.',
        'No rule element could be verified on an official page on 19 December 2026 (the act on isap.sejm.gov.pl did not open): every rate, threshold and amount is yours to check.',
      ],
      limits: [
        'The low income reduction (which depends on all your income), the annual payment threshold, opting out, automatic re-enrolment, withdrawals from age 60 and early withdrawal are not modelled.',
        'The tax effect is a flat rate on the employer part; monthly PIT advances and the yearly settlement can differ.',
        'An illustration on your own figures, not tax or investment advice: your employer, your PPK fund and mojeppk.pl give the figures that apply.',
      ],
      examples: [
        { id: 'base', title: '8,000 gross a month at the default rates', input: { ...PPK_BASE } },
        { id: 'extra', title: 'With a 2% extra contribution from you', input: { ...PPK_BASE, employeeExtraPct: 2 } },
        { id: 'annual', title: 'One year with the annual payment', input: { ...PPK_BASE, annualEligible: true, years: 1, returnPct: 0 } },
      ],
      related: ['poland-pension-calculator', 'ike-ikze-calculator', 'retirement-savings-calculator', 'compound-interest-calculator'],
    },
  ];
}

export const ART = {
  '13th-month-pay-calculator': ['an extra month of salary paid at the end of the year', 'a calendar with twelve small squares and one extra highlighted page, a pay envelope, a stack of coins and a small gift ribbon'],
  'social-security-contributions-calculator': ['a monthly social security contribution taken from pay in steps', 'a pay slip with four stepped bars, a small coin slot, a stack of coins and a shield'],
  'unemployment-benefit-calculator': ['a monthly benefit after losing a job, worked out from recent pay', 'three pay slips side by side, a small calendar page, a coin stack and an open hand'],
  'vacation-pay-calculator': ['paid holiday days turned into an amount of pay', 'a beach umbrella beside a calendar with marked days, a pay envelope and a stack of coins'],
  'severance-pay-calculator': ['a payment owed when a job ends, by years of service', 'a closed office door, a row of small calendar pages for the years, a pay envelope and a balance scale'],
  'dsr-calculator': ['extra hours raising the pay of the weekly rest day', 'a clock with extra hours shaded, a weekly calendar with Sunday marked, and a small coin stack'],
  'poland-pension-calculator': ['a monthly pension raised by a yearly percentage', 'a pension slip with an upward arrow, a calendar page for March, a coin stack and a pair of reading glasses'],
  'ppk-calculator': ['a workplace savings plan filled each month by the worker and the employer', 'a glass jar receiving coins from two hands, a calendar page, a small receipt with a percent sign and a growing coin stack'],
};
