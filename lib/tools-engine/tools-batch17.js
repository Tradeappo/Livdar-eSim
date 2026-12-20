// Batch 17 of the Universal Tools Engine registry (2026-12-19): milligrams to
// micrograms, a foreign grade to the German scale, the school year of a child
// by birth date (Japan and England), a Tesouro Direto simulation and a
// poupanca simulation. Ids continue the K prefix. Every entry is HOLD until
// the owner approves it. No research figure is repeated here (this
// repository is public).
//
// The reader enters every rate; the Brazilian rates filled in are labelled as
// examples. The only outside facts are the cited rules in `sourceIds`.

import { schemaField as f } from './core.js';
import { TD_MIN_DAYS } from './engines/batch17.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const BIPM = { name: 'BIPM, The International System of Units (SI Brochure, 9th edition): SI prefixes', url: 'https://www.bipm.org/en/publications/si-brochure' };
const KMK = { name: 'KMK: Vereinbarung über die Festsetzung der Gesamtnote bei ausländischen Hochschulzugangszeugnissen (15 March 1991 as amended on 12 September 2013), section 3 and Anlage', url: 'https://www.kmk.org/fileadmin/pdf/ZAB/Hochschulzugang_Beschluesse_der_KMK/GesNot05.pdf' };
const ANABIN = { name: 'anabin, the KMK database on foreign education systems (best and lowest passing grade of each grading system)', url: 'https://anabin.kmk.org/' };
const JP_SEA = { name: 'e-Gov Laws: School Education Act (学校教育法), Article 17', url: 'https://laws.e-gov.go.jp/law/322AC0000000026' };
const JP_REG = { name: 'e-Gov Laws: Enforcement Regulations of the School Education Act (学校教育法施行規則), Article 59', url: 'https://laws.e-gov.go.jp/law/322M40000080011' };
const JP_AGE = { name: 'e-Gov Laws: Act on Age Calculation (年齢計算ニ関スル法律, 1902)', url: 'https://laws.e-gov.go.jp/law/135AC1000000050' };
const UK_SUMMER = { name: 'GOV.UK: Summer born children starting school: advice for parents', url: 'https://www.gov.uk/government/publications/summer-born-children-school-admission/summer-born-children-starting-school-advice-for-parents' };
const UK_START = { name: 'GOV.UK: School admissions, school starting age', url: 'https://www.gov.uk/schools-admissions/school-starting-age' };
const UK_NC = { name: 'GOV.UK: The national curriculum (year groups and key stages)', url: 'https://www.gov.uk/national-curriculum' };
const B3_FEES = { name: 'B3: Tarifas de Tesouro Direto (custody fee of 0.20% a year, Tesouro Selic up to R$ 10,000 per CPF)', url: 'https://b3.com.br/pt_br/produtos-e-servicos/tarifas/tarifas-de-tesouro-direto/' };
const LEI_11033 = { name: 'Lei nº 11.033/2004, Article 1 (income tax on fixed income by holding period)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11033.htm' };
const DEC_6306 = { name: 'Decreto nº 6.306/2007, Article 32 and Anexo (IOF on redemptions within 30 days)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/decreto/d6306.htm' };
const LEI_8177 = { name: 'Lei nº 8.177/1991, Article 12 (poupanca yield, inciso II as amended by Lei nº 12.703/2012)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8177.htm' };
const LEI_8981 = { name: 'Lei nº 8.981/1995, Article 68, III (poupanca yield of individuals exempt from income tax)', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8981.htm' };
const BCB_SELIC = { name: 'Banco Central do Brasil: taxa Selic', url: 'https://www.bcb.gov.br/controleinflacao/taxaselic' };

const base = (o) => ({ status: 'HOLD', researchDecision: 'UNVALIDATED_CANDIDATE_IMPLEMENTED', riskClass: 'low', batch: 17, sourceIds: [], sources: [], ...o });
const unitOpts = opts([['mg', 'Milligrams (mg)'], ['mcg', 'Micrograms (µg, mcg)'], ['g', 'Grams (g)'], ['kg', 'Kilograms (kg)']]);
const TD_BASE = { amount: 10000, title: 'prefixado', ratePct: 12, ipcaPct: 4, days: 730, custodyPct: 0.2 };
const POUP_BASE = { amount: 10000, monthly: 0, months: 12, selicPct: 10, trPct: 0 };

export function batch17Tools(currency) {
  return [
    base({
      id: 'K0030', category: 'everyday', family: 'units', slug: 'mg-to-mcg', engineId: 'UNITS', fn: 'mgMcg',
      sourceIds: ['bipmSi'], sources: [BIPM],
      name: 'Milligrams to Micrograms', line: 'Milligrams to micrograms, and micrograms to milligrams',
      title: 'Milligrams to Micrograms Converter (mg to µg, and µg to mg) | LIVDAR',
      description: 'Convert milligrams to micrograms and micrograms to milligrams with the SI prefixes: 1 mg is 1,000 µg (mcg). Grams and kilograms are shown too.',
      h1: 'Milligrams to micrograms converter',
      intro: 'Enter a value in milligrams; switch the unit to micrograms to convert the other way.',
      inputs: [
        f('value', 'number', { label: 'Weight', default: 1, min: 0, max: 1e12 }),
        f('from', 'select', { label: 'From', default: 'mg', options: unitOpts }),
      ],
      output: {
        headline: { path: 'headline', format: 'qty', label: 'Converted' },
        stats: [
          { path: 'mcg', format: 'qty', label: 'Micrograms' }, { path: 'mg', format: 'qty', label: 'Milligrams' },
          { path: 'g', format: 'qty', label: 'Grams' }, { path: 'kg', format: 'qty', label: 'Kilograms' },
        ],
        table: { path: 'nearby', columns: [{ path: 'from', label: 'Entered', format: 'qty' }, { path: 'to', label: 'Converted', format: 'qty' }] },
      },
      answer: '1 milligram (mg) is 1,000 micrograms (µg), and 1 microgram is 0.001 mg. The SI prefix milli means a thousandth (10^-3) and micro a millionth (10^-6), so a milligram is a thousandth of a gram and a microgram a millionth. Multiply milligrams by 1,000 to get micrograms; divide micrograms by 1,000 to get milligrams: 2.5 mg is 2,500 µg and 750 µg is 0.75 mg.',
      method: [
        '1 mg = 1,000 µg; 1 µg = 0.001 mg. From the SI prefixes: milli (m) = 10^-3 and micro (µ) = 10^-6 (BIPM, SI Brochure).',
        'Every unit is converted through the gram by a power of ten: 1 g = 1,000 mg = 1,000,000 µg, and 1 kg = 1,000 g. The factors are exact by definition; only the display is rounded.',
      ],
      limits: [
        'The SI symbol of the microgram is µg; labels and forms often write mcg (and sometimes ug) because the µ sign is hard to type. They are the same unit. Do not confuse mg and µg: they differ by a factor of 1,000.',
        'This converts amounts of mass only. It says nothing about what an amount means for a product or for your health: follow the label and the advice of a professional.',
      ],
      examples: [
        { id: 'one', title: '1 mg in micrograms', input: { value: 1, from: 'mg' } },
        { id: 'balance', title: '2.5 mg weighed on a laboratory balance', input: { value: 2.5, from: 'mg' } },
        { id: 'label', title: '750 µg from a food label in milligrams', input: { value: 750, from: 'mcg' } },
        { id: 'grams', title: '0.25 g in milligrams and micrograms', input: { value: 0.25, from: 'g' } },
      ],
      cta: 'pulse', cta2: 'move', related: ['grams-to-kg', 'decagrams-to-grams', 'grams-to-ounces', 'unit-converter', 'grams-to-mg'],
    }),
    base({
      id: 'K0031', category: 'relocation', family: 'education', slug: 'international-grade-converter', engineId: 'EVERYDAY', fn: 'internationalGrade',
      sourceIds: ['kmkGradeFormula'], sources: [KMK, ANABIN],
      name: 'International Grade Converter (German Scale)', line: 'A grade from any scale to the German 1.0 to 4.0 scale',
      title: 'International Grade Converter to the German Scale | LIVDAR',
      description: 'Convert a grade from another country\'s scale to the German 1.0 to 4.0 scale with the modified Bavarian formula, to one decimal without rounding (KMK).',
      h1: 'International grade converter to the German scale',
      intro: 'Enter the best possible grade and the lowest passing grade of your grading scale, then your grade. The anabin database lists both values for most foreign systems.',
      terms: { higherBetter: 'Higher is better on this scale', lowerBetter: 'Lower is better on this scale' },
      inputs: [
        f('best', 'number', { label: 'Best possible grade (Nmax)', default: 100, min: 0, max: 1000, step: 0.1, crossCheck: true }),
        f('pass', 'number', { label: 'Lowest passing grade (Nmin)', default: 60, min: 0, max: 1000, step: 0.1, crossCheck: true }),
        f('grade', 'number', { label: 'Your grade (Nd)', default: 85, min: 0, max: 1000, step: 0.01, crossCheck: true, hint: 'Between the lowest passing grade and the best grade' }),
      ],
      output: {
        headline: { path: 'german', format: 'num1f', label: 'German grade (one decimal, not rounded)' },
        stats: [
          { path: 'exact', format: 'num3', label: 'Formula result before cutting to one decimal' },
          { path: 'direction', format: 'term', label: 'Your scale' },
        ],
        table: { path: 'table', columns: [{ path: 'german', label: 'German grade', format: 'num1f' }, { path: 'foreign', label: 'Grade on your scale', format: 'num2' }] },
      },
      answer: 'German universities convert a grade from another grading system with the modified Bavarian formula: German grade = 1 + 3 x (Nmax - Nd) / (Nmax - Nmin), with Nmax the best possible grade, Nmin the lowest passing grade and Nd your grade. The KMK sets the result to one decimal without rounding. On a 0 to 100 scale where 60 passes, 85 gives 2.125, so 2.1; on a 20 point scale where 10 passes, 14 gives 2.8. The result is indicative: the university you apply to decides.',
      method: [
        'X = 1 + 3 x (Nmax - Nd) / (Nmax - Nmin): the formula in the annex of the KMK agreement on the overall grade of foreign school leaving certificates (1991, as amended in 2013), where Nmax and Nmin are the upper and lower reference values set for each country by the Central Office for Foreign Education (ZAB, published in anabin).',
        'The result is set to one decimal and not rounded (section 3 (1) of the agreement): 2.125 becomes 2.1 and 1.75 becomes 1.7.',
        'The formula works the same on scales where a lower number is better (best 1, lowest pass 4). The table gives the grade on your scale that matches each German grade, by solving the formula for Nd.',
      ],
      limits: [
        'An indicative conversion: the university you apply to decides on the grade it recognises, and some universities use their own tables, formulas or rounding. The KMK agreement is written for foreign school leaving certificates; many German universities apply the same formula to foreign degree grades.',
        'Use the reference values of your country and certificate in anabin: the lowest passing grade is not always the lowest grade on the certificate. Grades outside the range between the lowest pass and the best grade have no German equivalent here.',
        'For a US GPA and the reverse direction, from a German grade to another scale, use the German grade to GPA converter.',
      ],
      examples: [
        { id: 'pct', title: '85 on a 0 to 100 scale where 60 passes', input: { best: 100, pass: 60, grade: 85 } },
        { id: 'twenty', title: '14 on a 20 point scale where 10 passes', input: { best: 20, pass: 10, grade: 14 } },
        { id: 'gpa', title: 'A GPA of 3.5 on a 4.0 scale, lowest pass 1.0', input: { best: 4, pass: 1, grade: 3.5 } },
        { id: 'lower', title: '2.5 on a scale where 1 is best and 4 passes', input: { best: 1, pass: 4, grade: 2.5 } },
      ],
      cta: 'move', cta2: 'areas', related: ['german-grade-to-gpa-converter', 'german-grade-points-converter', 'study-abroad-budget-calculator', 'gpa-calculator'],
    }),
    base({
      id: 'K0032', category: 'relocation', family: 'education', slug: 'school-year-by-birthday-calculator', engineId: 'EVERYDAY', fn: 'schoolYear',
      sourceIds: ['jpSchoolLaw', 'govukSchoolYear'], sources: [JP_SEA, JP_REG, JP_AGE, UK_SUMMER, UK_START, UK_NC],
      name: 'School Year by Birthday', line: 'Which school year a child is in, from the birth date (Japan and England)',
      title: 'School Year by Birthday Calculator: Japan and England | LIVDAR',
      description: 'Find the school year a child is in from the birth date: the Japanese gakunen (2 April to 1 April cut off) or the English year group, and when school starts.',
      h1: 'School year by birthday calculator',
      intro: 'Pick the country, enter the child\'s birth date and the date you want to check. The date to check starts at today.',
      terms: {
        notYet: 'Not yet in elementary school', after: 'Past high school age (finished the usual 12 years)',
        es1: 'Elementary school, year 1 (shogakko 1 nensei)', es2: 'Elementary school, year 2', es3: 'Elementary school, year 3', es4: 'Elementary school, year 4', es5: 'Elementary school, year 5', es6: 'Elementary school, year 6',
        jh1: 'Junior high school, year 1 (chugakko 1 nensei)', jh2: 'Junior high school, year 2', jh3: 'Junior high school, year 3 (last compulsory year)',
        hs1: 'High school, year 1 (kotogakko 1 nensei)', hs2: 'High school, year 2', hs3: 'High school, year 3',
        enPre: 'Not yet in reception', enR: 'Reception', enAfter: 'Past year 11',
        en1: 'Year 1 (key stage 1)', en2: 'Year 2 (key stage 1)', en3: 'Year 3 (key stage 2)', en4: 'Year 4 (key stage 2)', en5: 'Year 5 (key stage 2)', en6: 'Year 6 (key stage 2)',
        en7: 'Year 7 (key stage 3)', en8: 'Year 8 (key stage 3)', en9: 'Year 9 (key stage 3)', en10: 'Year 10 (key stage 4)', en11: 'Year 11 (key stage 4)',
      },
      inputs: [
        f('country', 'select', { label: 'School system', default: 'jp', options: opts([['jp', 'Japan (school year from 1 April)'], ['en', 'England (year groups from 1 September)']]) }),
        f('birth', 'date', { label: 'Date of birth', default: '2019-04-02' }),
        f('at', 'date', { label: 'Date to check', default: '@today' }),
      ],
      output: {
        headline: { path: 'stage', format: 'term', label: 'School year on that date' },
        stats: [
          { path: 'startDate', format: 'isoDate', label: 'Starts elementary school (Japan) or reception (England)' },
          { path: 'juniorHigh', format: 'isoDate', label: 'Starts junior high school (Japan) or year 7 (England)' },
          { path: 'highSchool', format: 'isoDateOrNone', label: 'Starts high school (Japan)' },
          { path: 'compulsoryEnd', format: 'isoDateOrNone', label: 'Compulsory schooling ends (Japan)' },
          { path: 'schoolYearFrom', format: 'isoDate', label: 'School year of that date, from' },
          { path: 'schoolYearTo', format: 'isoDate', label: 'School year of that date, to' },
          { path: 'age', format: 'int', label: 'Age on that date' },
        ],
        table: { path: 'table', columns: [{ path: 'stage', label: 'School year', format: 'term' }, { path: 'from', label: 'From', format: 'isoDate' }, { path: 'to', label: 'To', format: 'isoDate' }] },
      },
      answer: 'In Japan the school year runs from 1 April to 31 March, and children born from 2 April to 1 April of the next year are in the same year. School starts on the first 1 April after the day following the day the child reaches 6, and in Japanese law a child reaches an age on the day before the birthday: a child born on 1 April 2019 started elementary school in April 2025, one born on 2 April 2019 in April 2026. In England children born from 1 September to 31 August are in one year group, and most start reception in the September after their fourth birthday.',
      method: [
        'Japan: compulsory schooling starts at the beginning of the first school year after the day following the day the child reaches 6 and runs to the end of the school year in which the child reaches 15 (School Education Act, Article 17); the school year runs from 1 April to 31 March (Enforcement Regulations, Article 59).',
        'Age counts from the day of birth and a year ends on the day before the birthday (Act on Age Calculation with Civil Code Article 143), so a child born on 1 April reaches 6 on 31 March. Born 2 April to 31 December: elementary school starts in the April after the 6th birthday; born 1 January to 1 April: in the April of that year.',
        'Japan stages: elementary school years 1 to 6, junior high school years 1 to 3 (both compulsory), then high school years 1 to 3 for a child who goes on to it.',
        'England: children born from 1 September to 31 August are normally educated together in one year group, and most start reception in the September after their fourth birthday (GOV.UK); then years 1 to 11, key stages 1 to 4 (the national curriculum).',
        'The year on the date to check is the school year containing it: from 1 April in Japan, from 1 September in England.',
      ],
      limits: [
        'The usual path for the birth date: a year repeated, skipped or started out of the normal age group (in England a summer born child, born 1 April to 31 August, may start reception a year later by agreement) changes it. International and private schools can follow other calendars.',
        'In England the school year is shown as 1 September to 31 August, the dates of the year group rule; schools set their own term dates. England only: Scotland, Wales and Northern Ireland have their own rules.',
      ],
      examples: [
        { id: 'april1', title: 'Born 1 April 2019, Japan, on 19 December 2026', input: { country: 'jp', birth: '2019-04-01', at: '2026-12-19' } },
        { id: 'april2', title: 'Born 2 April 2019, Japan, on 19 December 2026', input: { country: 'jp', birth: '2019-04-02', at: '2026-12-19' } },
        { id: 'teen', title: 'Born 10 September 2014, Japan, on 19 December 2026', input: { country: 'jp', birth: '2014-09-10', at: '2026-12-19' } },
        { id: 'england', title: 'Born 1 September 2020, England, on 19 December 2026', input: { country: 'en', birth: '2020-09-01', at: '2026-12-19' } },
      ],
      cta: 'move', cta2: 'areas', related: ['age-difference-calculator', 'age-calculator', 'japanese-era-converter', 'international-school-cost-calculator', 'days-between-dates-calculator'],
    }),
    base({
      id: 'K0033', category: 'finance', family: 'money', slug: 'tesouro-direto-calculator', engineId: 'EVERYDAY', fn: 'tesouroDireto', simulation: true, productCurrency: 'BRL',
      sourceIds: ['b3TesouroCustody', 'brFixedIncomeTax'], sources: [B3_FEES, LEI_11033, DEC_6306, BCB_SELIC],
      name: 'Tesouro Direto Calculator', line: 'Gross and net value of a Tesouro Direto title, after custody and income tax',
      title: 'Tesouro Direto Calculator: Net Return After IR and Custody | LIVDAR',
      description: 'Simulate a Tesouro Direto title (Prefixado, Selic or IPCA+): the gross value at your rate, the B3 custody fee, income tax by holding period and the net return.',
      h1: 'Tesouro Direto calculator',
      intro: 'Enter the amount, the title, the yearly rate and the days until you redeem. Tesouro Direto titles are in reais, so amounts are in BRL. The rates filled in are examples only: enter the rate of your title.',
      terms: {
        ir180: 'Up to 180 days', ir360: '181 to 360 days', ir720: '361 to 720 days', irOver: 'Over 720 days',
        yes: 'Yes, your term', no: 'No',
      },
      inputs: [
        f('amount', 'number', { label: 'Amount invested', default: 10000, exclusiveMin: 0, max: 1e10 }),
        f('title', 'select', { label: 'Title', default: 'prefixado', options: opts([['prefixado', 'Tesouro Prefixado (rate fixed at purchase)'], ['selic', 'Tesouro Selic (follows the Selic rate)'], ['ipca', 'Tesouro IPCA+ (real rate plus inflation)']]) }),
        f('ratePct', 'number', { label: 'Yearly rate (for IPCA+, the real rate above inflation)', suffix: '% a year', default: 12, min: 0, max: 100, step: 0.01, hint: 'Example rate only: enter the rate of your title, or for Tesouro Selic the Selic rate you expect' }),
        f('ipcaPct', 'number', { label: 'Expected inflation (IPCA), for IPCA+ only', suffix: '% a year', default: 4, min: -10, max: 100, step: 0.01, hint: 'Example only: your own assumption for the whole term' }),
        f('days', 'integer', { label: 'Days until you redeem', suffix: 'days', default: 730, min: TD_MIN_DAYS, max: 18250, hint: 'From 30 days: IOF can apply to redemptions within 30 days, so shorter terms are not simulated' }),
        f('custodyPct', 'number', { label: 'B3 custody fee', suffix: '% a year', default: 0.2, min: 0, max: 5, step: 0.01, advanced: true, hint: '0.20% a year on the B3 tariff page when checked on 19 December 2026; change it if B3 changes it' }),
        { ...currency(), default: 'BRL' },
      ],
      output: {
        headline: { path: 'net', format: 'money', label: 'Net value at redemption' },
        stats: [
          { path: 'gross', format: 'money', label: 'Gross value' },
          { path: 'gain', format: 'money', label: 'Gross gain' },
          { path: 'custody', format: 'money', label: 'B3 custody fee' },
          { path: 'irRate', format: 'pct', label: 'Income tax rate (IR)' },
          { path: 'ir', format: 'money', label: 'Income tax (IR)' },
          { path: 'netGain', format: 'money', label: 'Net gain' },
          { path: 'netAnnualPct', format: 'pct', label: 'Net return a year' },
          { path: 'grossAnnualPct', format: 'pct', label: 'Gross rate a year used' },
        ],
        table: { path: 'table', columns: [{ path: 'bracket', label: 'Held for', format: 'term' }, { path: 'rate', label: 'IR rate (%)', format: 'num1' }, { path: 'applies', label: 'Applies', format: 'term' }] },
      },
      answer: 'A Tesouro Direto title grows at its yearly rate; on redemption B3 deducts its custody fee (0.20% a year on the value of the titles) and income tax is withheld on the gain at 22.5% up to 180 days, 20% from 181 to 360, 17.5% from 361 to 720 and 15% above 720 days. At an example rate of 12% a year, 10,000 in Tesouro Prefixado for 730 days grows to 12,544.00 gross; the custody fee is about 44.90 and the tax 15% of 2,544.00, or 381.60, leaving 12,117.50, about 10.08% a year net.',
      method: [
        'Gross value = amount x (1 + yearly rate)^(days / 365). For IPCA+, the yearly rate is (1 + real rate) x (1 + expected IPCA) - 1. Official prices count business days on a 252 day year, so the exact value of a title differs slightly.',
        'Custody fee: B3 charges 0.20% a year on the value of the titles, accrued daily and pro rata; here 1/365 of the yearly fee is counted on each day\'s gross value. For Tesouro Selic there is no fee on the first R$ 10,000 per CPF, so only the value above it is charged.',
        'Income tax (Lei 11.033/2004, Article 1): 22.5% up to 180 days, 20% from 181 to 360 days, 17.5% from 361 to 720 days and 15% above 720 days, applied here to the gross gain.',
        'Net value = gross value - custody fee - income tax; net return a year = (net value / amount)^(365 / days) - 1.',
      ],
      limits: [
        'The rates are yours to enter: the defaults are examples, not current rates. Each title has its own rate on the day you buy, the Selic rate changes with Copom decisions and inflation is your assumption.',
        'The rate is assumed to hold for the whole term, as when a Tesouro Prefixado or IPCA+ is held to maturity. Before maturity, the Treasury buys the title back at the market price of the day, which can give a gain or a loss compared with this result. Titles with half yearly interest, Tesouro Educa+ and Tesouro Renda+ (which have their own custody rules) are not covered.',
        'Income tax is computed on the gross gain, before the custody fee; how your broker reports the base can differ slightly. IOF on redemptions within 30 days is not simulated (Decreto 6.306/2007): the term starts at 30 days. Broker fees, if any, are not included. Not financial advice.',
      ],
      examples: [
        { id: 'prefixado', title: '10,000 in Tesouro Prefixado at an example 12% for 730 days', input: { ...TD_BASE } },
        { id: 'selic', title: '20,000 in Tesouro Selic at an example 10% for 365 days', input: { ...TD_BASE, amount: 20000, title: 'selic', ratePct: 10, days: 365 } },
        { id: 'ipca', title: '5,000 in Tesouro IPCA+ at 6% plus an example 4% inflation for 5 years', input: { ...TD_BASE, amount: 5000, title: 'ipca', ratePct: 6, ipcaPct: 4, days: 1825 } },
      ],
      cta: 'move', cta2: 'areas', related: ['cdb-cdi-calculator', 'poupanca-calculator', 'compound-interest-calculator', 'inflation-calculator'],
    }),
    base({
      id: 'K0034', category: 'finance', family: 'money', slug: 'poupanca-calculator', engineId: 'EVERYDAY', fn: 'poupanca', simulation: true, productCurrency: 'BRL',
      sourceIds: ['poupancaRule'], sources: [LEI_8177, LEI_8981, BCB_SELIC],
      name: 'Poupanca Calculator', line: 'Yield of a Brazilian savings account from the Selic and TR you enter',
      title: 'Poupanca Calculator: Savings Account Yield in Brazil | LIVDAR',
      description: 'Simulate a Brazilian poupanca: 0.5% a month plus TR when the Selic is above 8.5%, else 70% of the Selic plus TR, with monthly deposits and the balance.',
      h1: 'Poupanca calculator',
      intro: 'Enter the amount, an optional monthly deposit, the months and the Selic target and TR you want to use. Poupanca is a Brazilian account in reais, so amounts are in BRL. The Selic and TR filled in are examples only, not current rates.',
      terms: { fixed: '0.5% a month plus TR (Selic above 8.5%)', selic70: '70% of the Selic, monthly, plus TR (Selic at or below 8.5%)' },
      inputs: [
        f('amount', 'number', { label: 'Amount deposited at the start', default: 10000, min: 0, max: 1e10 }),
        f('monthly', 'number', { label: 'Deposit every month (optional)', default: 0, min: 0, max: 1e9 }),
        f('months', 'integer', { label: 'Months', suffix: 'months', default: 12, min: 1, max: 600 }),
        f('selicPct', 'number', { label: 'Selic target', suffix: '% a year', default: 10, min: 0, max: 100, step: 0.01, hint: 'Example only: the target in force is set by the Copom and published by the Banco Central do Brasil' }),
        f('trPct', 'number', { label: 'TR (Taxa Referencial)', suffix: '% a month', default: 0, min: -5, max: 5, step: 0.0001, hint: 'Example only: enter the TR published by the Banco Central do Brasil' }),
        { ...currency(), default: 'BRL' },
      ],
      output: {
        headline: { path: 'balance', format: 'money', label: 'Balance at the end' },
        stats: [
          { path: 'yield', format: 'money', label: 'Yield (exempt from income tax for individuals)' },
          { path: 'deposited', format: 'money', label: 'Total deposited' },
          { path: 'rule', format: 'term', label: 'Rule used' },
          { path: 'monthlyPct', format: 'num3', label: 'Yield a month with TR (%)' },
          { path: 'annualPct', format: 'pct', label: 'Yield a year with TR' },
        ],
        table: { path: 'table', columns: [{ path: 'month', label: 'Month', format: 'int' }, { path: 'deposited', label: 'Deposited', format: 'money' }, { path: 'yield', label: 'Yield', format: 'money' }, { path: 'balance', label: 'Balance', format: 'money' }] },
      },
      answer: 'Poupanca pays the TR plus interest each month on its anniversary date: 0.5% a month while the Selic target is above 8.5% a year, otherwise 70% of the Selic target as a monthly rate (Lei 8.177/1991, Article 12). With an example Selic of 10% and a TR of zero, 10,000 grows to 10,616.78 in 12 months, 6.17% a year. At a Selic of 8.5% the monthly rate is (1 + 0.70 x 8.5%)^(1/12) - 1 = 0.4828%, and 5,000 earns 297.50 in a year. For individuals the yield is exempt from income tax.',
      method: [
        'Interest a month = 0.5% when the Selic target is above 8.5% a year; otherwise (1 + 0.70 x Selic target)^(1/12) - 1, the monthly equivalent of 70% of the target used here (the law says 70% of the target a year, mensalizada; the Banco Central do Brasil publishes the rates in force).',
        'Yield factor a month = (1 + TR) x (1 + interest). The yield is credited once a month on the anniversary date of the deposit, for individuals.',
        'Balance after each month = previous balance x factor + the monthly deposit, made on the anniversary date and earning from the next month. Yield = balance - everything deposited.',
        'Income tax: the poupanca yield of individuals is exempt (Lei 8.981/1995, Article 68, III).',
      ],
      limits: [
        'The Selic and TR are yours to enter: the defaults are examples, not current rates. The Selic target changes with Copom decisions and the TR every month; the tool keeps the values entered for the whole period.',
        'An account opened on the 29th, 30th or 31st has the 1st of the next month as its anniversary date, and withdrawals are not simulated. The rule as amended in 2012 is applied to every deposit. Deposits of companies are credited quarterly and are not covered by the exemption for individuals. Not financial advice.',
      ],
      examples: [
        { id: 'base', title: '10,000 for 12 months at an example Selic of 10%', input: { ...POUP_BASE } },
        { id: 'lowSelic', title: '5,000 for 12 months at a Selic of 8.5%', input: { ...POUP_BASE, amount: 5000, selicPct: 8.5 } },
        { id: 'deposits', title: '1,000 plus 200 a month for 2 years, Selic 7% and TR 0.1%', input: { ...POUP_BASE, amount: 1000, monthly: 200, months: 24, selicPct: 7, trPct: 0.1 } },
      ],
      cta: 'move', cta2: 'areas', related: ['cdb-cdi-calculator', 'tesouro-direto-calculator', 'compound-interest-calculator', 'savings-goal-calculator'],
    }),
  ];
}
