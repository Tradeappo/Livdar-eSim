// Batch 6 of the Universal Tools Engine registry: everyday calculators found by
// the competitor discovery of 2026-12-17 (round B). Ids use the E prefix so
// they never collide with the T research ids or the D discovery converters.
//
// Evidence: DataForSEO Labs ranked keywords of the leading calculator sites in
// the US, DE, FR, ES, IT, BR, PL and JP, measured on 2026-12-17 and stored in
// the private seo-data repository
// (data-research/2026-12-17-master-microtools/discovery-2026-12-17b/). No
// figure is repeated here: this repository is public.
//
// Each tool computes in the page with no data source and no server (engine
// group EVERYDAY, lib/tools-engine/engines/everyday.js). Every entry is HOLD
// (preview only, noindex, not in the sitemap, not routed in production) until
// the owner approves it.
//
// Only tools with a natural link to LIVDAR (personal finance, shopping abroad,
// travel planning, Japan travel) are listed. The engine also holds generic
// maths functions (circle, cylinder, Roman numerals, fractions, number bases)
// that wait outside the registry under the strategic relevance rule.

import { schemaField as f } from './core.js';
import { MONEY_MAX } from './families/money-max.js';

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (o) => ({
  status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_17_B_MEASURED', riskClass: 'low', batch: 6,
  engineId: 'EVERYDAY', sourceIds: [], sources: [],
  ...o,
});
const qty = (path, label) => ({ path, format: 'qty', label });
const text = (path, label) => ({ path, format: 'text', label });

export function batch6Tools(currency) {
  return [
    base({
      id: 'E0001', category: 'everyday', family: 'math', slug: 'percentage-calculator', fn: 'percentage',
      name: 'Percentage Calculator', line: 'Percent of, percent change, add or remove a percentage',
      title: 'Percentage Calculator: Percent Of, Change and Increase | LIVDAR',
      description: 'Work out a percentage of a number, what percent one number is of another, the percent change between two values, or add and remove a percentage.',
      h1: 'Percentage calculator',
      intro: 'Pick the question, then enter the two numbers.',
      inputs: [
        f('mode', 'select', { label: 'Question', default: 'of', options: opts([['of', 'What is A% of B?'], ['whatPct', 'A is what percent of B?'], ['whole', 'A is B% of what number?'], ['change', 'Percent change from A to B'], ['add', 'B plus A%'], ['subtract', 'B minus A%']]) }),
        // Each field is named by what it means in the question chosen (lib/tools-engine/mode-labels.js),
        // so "B plus A%" cannot be filled the wrong way round.
        f('a', 'number', { label: 'A', default: 15, min: -1e12, max: 1e12, modeLabels: { field: 'mode', of: { label: 'Percent (A)', suffix: '%' }, whatPct: { label: 'Part (A)' }, whole: { label: 'Part (A)' }, change: { label: 'From (A)' }, add: { label: 'Percent to add (A)', suffix: '%' }, subtract: { label: 'Percent to take off (A)', suffix: '%' } } }),
        f('b', 'number', { label: 'B', default: 80, min: -1e12, max: 1e12, modeLabels: { field: 'mode', of: { label: 'Of the number (B)' }, whatPct: { label: 'Whole (B)' }, whole: { label: 'Percent (B)', suffix: '%' }, change: { label: 'To (B)' }, add: { label: 'Starting number (B)' }, subtract: { label: 'Starting number (B)' } } }),
      ],
      output: { headline: qty('headline', 'Answer'), table: { path: 'rows', columns: [{ path: 'q', label: 'Same numbers, every question', format: 'term' }, { path: 'answer', label: 'Answer', format: 'qty' }] } },
      terms: { of: 'A% of B', whatPct: 'A as a percent of B', whole: 'The number A is B% of', change: 'Percent change from A to B', add: 'B plus A%', subtract: 'B minus A%' },
      answer: 'A percentage is a share of 100. To find A% of B, multiply B by A and divide by 100: 15% of 80 is 12. To find what percent A is of B, divide A by B and multiply by 100. The percent change from an old value to a new one is (new - old) / old x 100.',
      method: ['A% of B = A x B / 100.', 'A as a percent of B = A / B x 100 (not defined when B is 0).', 'The number A is B% of = A x 100 / B (not defined when B is 0): 12 is 15% of 80.', 'Percent change from A to B = (B - A) / |A| x 100 (not defined when A is 0); a fall shows as a negative change.', 'B plus A% = B x (1 + A/100); B minus A% = B x (1 - A/100).'],
      limits: ['A rise of 50% followed by a fall of 50% does not return to the start: percentages compound on the new value.', 'Results are rounded for display; the table keeps six decimals.'],
      examples: [{ id: 'tip', title: '15% of 80', input: { mode: 'of', a: 15, b: 80 } }, { id: 'change', title: 'Change from 80 to 100', input: { mode: 'change', a: 80, b: 100 } }, { id: 'discount', title: '120 minus 25%', input: { mode: 'subtract', a: 25, b: 120 } }],
      cta: 'pulse', cta2: 'areas', related: ['sales-tax-vat-calculator', 'compound-interest-calculator', 'loan-calculator'],
    }),
    base({
      id: 'E0002', category: 'everyday', family: 'time', slug: 'week-number', fn: 'weekNumber',
      name: 'Week Number', line: 'ISO and US week of any date',
      title: 'What Week Is It? Week Number Calculator (ISO and US) | LIVDAR',
      description: 'The week number of today or any date, in the ISO 8601 system used in Europe and in the US calendar system, with the dates of the week and the weeks ahead.',
      h1: 'What week is it?',
      intro: 'Today is filled in; pick any other date to see its week.',
      inputs: [f('date', 'date', { label: 'Date', default: '@today' })],
      output: {
        headline: { path: 'week', format: 'int', label: 'ISO week number' },
        stats: [text('label', 'ISO week'), { path: 'usWeek', format: 'int', label: 'US week number' }, { path: 'weekStart', format: 'isoDate', label: 'Week starts (Monday)' }, { path: 'weekEnd', format: 'isoDate', label: 'Week ends (Sunday)' }, { path: 'weeksInYear', format: 'int', label: 'ISO weeks this year' }, { path: 'dayOfYear', format: 'int', label: 'Day of the year' }, { path: 'daysLeft', format: 'days', label: 'Days left in the year' }],
        table: { path: 'weeks', columns: [{ path: 'week', label: 'Week' }, { path: 'start', label: 'Monday', format: 'isoDate' }, { path: 'end', label: 'Sunday', format: 'isoDate' }] },
      },
      answer: 'Most of Europe and Asia number weeks with ISO 8601: a week runs Monday to Sunday and week 1 is the week with the year\'s first Thursday, so a year has 52 or 53 weeks and 1 January can fall in week 52 or 53 of the year before. US calendars start the week on Sunday and count the week holding 1 January as week 1, so the two numbers can differ by one.',
      method: ['ISO week: take the Thursday of the date\'s week (Monday to Sunday); its year is the ISO year and its week is the number of whole weeks since 1 January of that year, plus one.', 'A year has 53 ISO weeks when 28 December falls in week 53 (years starting on a Thursday, or leap years starting on a Wednesday).', 'US week: (days since 1 January + weekday of 1 January) / 7, rounded down, plus one, with Sunday as day 0.'],
      limits: ['Some businesses and countries use their own fiscal weeks; this tool gives the calendar systems only.', 'The date is a calendar day: the week does not depend on your time zone.'],
      examples: [{ id: 'new-year', title: '1 January 2027', input: { date: '2027-01-01' } }, { id: 'mid-year', title: '1 July 2026', input: { date: '2026-07-01' } }],
      cta: 'pulse', cta2: 'work', related: ['days-between-dates-calculator', 'age-calculator', 'business-days-calculator'],
    }),
    base({
      id: 'E0003', category: 'everyday', family: 'time', slug: 'japanese-era-converter', fn: 'japaneseEra',
      name: 'Japanese Era Converter', line: 'Western year to Reiwa, Heisei, Showa and back',
      title: 'Japanese Era Converter: Reiwa, Heisei, Showa to Year | LIVDAR',
      description: 'Convert a Western year to the Japanese era (Reiwa, Heisei, Showa, Taisho, Meiji) and back, with the age reached this year and the zodiac animal (eto).',
      h1: 'Japanese era converter (wareki to seireki)',
      intro: 'Convert a year in either direction.',
      inputs: [
        f('mode', 'select', { label: 'Convert', default: 'fromYear', options: opts([['fromYear', 'Western year to Japanese era'], ['fromEra', 'Japanese era to Western year']]) }),
        f('year', 'integer', { label: 'Western year', default: 1990, min: 1868, max: 2200 }),
        f('era', 'select', { label: 'Era', default: 'heisei', options: opts([['reiwa', 'Reiwa (令和)'], ['heisei', 'Heisei (平成)'], ['showa', 'Showa (昭和)'], ['taisho', 'Taisho (大正)'], ['meiji', 'Meiji (明治)']]) }),
        f('eraYear', 'integer', { label: 'Year of the era', default: 2, min: 1, max: 64 }),
        f('today', 'date', { label: 'Today', default: '@today', advanced: true }),
      ],
      output: {
        headline: { path: 'headline', format: 'era', label: 'Japanese era' },
        headlineBy: { field: 'mode', stats: { fromEra: 'western' } },
        stats: [{ path: 'western', format: 'text', label: 'Western year' }, { path: 'ageThisYear', format: 'int', label: 'Age reached this year' }, text('eto', 'Eto (干支 sign)'), { path: 'etoAnimal', format: 'term', label: 'Zodiac animal' }],
        table: { path: 'rows', columns: [{ path: 'year', label: 'Year' }, { path: 'era', label: 'Japanese era', format: 'era' }, { path: 'age', label: 'Age this year' }, { path: 'eto', label: 'Eto' }] },
      },
      terms: { rat: 'Rat', ox: 'Ox', tiger: 'Tiger', rabbit: 'Rabbit', dragon: 'Dragon', snake: 'Snake', horse: 'Horse', goat: 'Goat', monkey: 'Monkey', rooster: 'Rooster', dog: 'Dog', boar: 'Boar' },
      answer: 'A Japanese era year counts from the start of the era: Reiwa 1 is 2019, so Reiwa N is 2018 + N; Heisei N is 1988 + N; Showa N is 1925 + N; Taisho N is 1911 + N; Meiji N is 1867 + N. A year in which the emperor changed belongs to two eras: 2019 is Heisei 31 until 30 April and Reiwa 1 from 1 May.',
      method: ['Era start dates: Meiji 23 October 1868 (1 January 1868 counted as Meiji 1 by convention), Taisho 30 July 1912, Showa 25 December 1926, Heisei 8 January 1989, Reiwa 1 May 2019 (Era Name Act and the Cabinet orders naming each era).', 'Western year = first year of the era + era year - 1; the first year of an era is written 元年 (gannen).', 'The zodiac animal follows the 12 year cycle, with 2020 a year of the rat (子).'],
      limits: ['Before 1873 Japan used a lunisolar calendar, so a Meiji 1 to 5 date does not match the Western date one to one; years are converted, not days.', 'Era years past the end of an era (Heisei 32) are not accepted, although they appear on some forms printed before an era change.'],
      examples: [{ id: '1990', title: '1990 in the Japanese era', input: { mode: 'fromYear', year: 1990 } }, { id: 'reiwa8', title: 'Reiwa 8 as a Western year', input: { mode: 'fromEra', era: 'reiwa', eraYear: 8 } }, { id: 'showa64', title: '1989, the year of two eras', input: { mode: 'fromYear', year: 1989 } }],
      cta: 'walkingTour', cta2: 'pulse', related: ['age-calculator', 'week-number', 'time-zone-converter'],
    }),
    base({
      id: 'E0004', category: 'everyday', family: 'time', slug: 'age-calculator', fn: 'age',
      name: 'Age Calculator', line: 'Exact age in years, months and days',
      title: 'Age Calculator: Exact Age in Years, Months and Days | LIVDAR',
      description: 'Your exact age in years, months and days from your date of birth, with the total in weeks and days, the day of the week you were born and your next birthday.',
      h1: 'Age calculator',
      intro: 'Enter a date of birth; the age is worked out for today unless you pick another date.',
      inputs: [f('birth', 'date', { label: 'Date of birth', default: '1990-06-15' }), f('at', 'date', { label: 'Age on', default: '@today' })],
      output: {
        headline: { path: 'ymd', format: 'ymdAge', label: 'Age' },
        stats: [{ path: 'totalMonths', format: 'int', label: 'Months' }, { path: 'totalWeeks', format: 'int', label: 'Weeks' }, { path: 'totalDays', format: 'int', label: 'Days' }, { path: 'weekday', format: 'term', label: 'Born on a' }, { path: 'nextBirthday', format: 'isoDate', label: 'Next birthday' }, { path: 'daysToBirthday', format: 'days', label: 'Days to go' }, { path: 'turning', format: 'int', label: 'Turning' }],
        table: { path: 'milestones', columns: [{ path: 'days', label: 'Days old', format: 'int' }, { path: 'date', label: 'Date', format: 'isoDate' }] },
      },
      terms: { monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday' },
      answer: 'Your age is the number of whole years since your date of birth, then the whole months since your last birthday, then the days since that month-day. Someone born on 15 June 1990 is 36 years, 6 months and 2 days old on 17 December 2026.',
      method: ['Whole months are counted from the date of birth; when the birth day does not exist in a month (31 in a 30 day month, 29 February), the last day of that month counts.', 'Days are the calendar days left after the whole months. Totals in weeks and days count every calendar day between the two dates.', 'A 29 February birthday is celebrated on 28 February in common years.'],
      limits: ['Ages in some cultures are counted differently (in Korea the traditional age counts the year of birth as 1); this tool gives the international age used in law.', 'The date of birth stays in your browser: nothing is sent or stored.'],
      examples: [{ id: '1990', title: 'Born 15 June 1990', input: { birth: '1990-06-15', at: '2026-12-17' } }, { id: 'leap', title: 'Born 29 February 2000', input: { birth: '2000-02-29', at: '2026-12-17' } }],
      cta: 'pulse', cta2: 'areas', related: ['japanese-era-converter', 'week-number', 'days-between-dates-calculator'],
    }),
    base({
      id: 'E0005', category: 'work', family: 'pay', slug: 'loan-calculator', simulation: true, fn: 'loanSchedule',
      name: 'Loan Calculator', line: 'Monthly payment, interest and payoff with extra payments',
      title: 'Loan Calculator: Monthly Payment and Amortization | LIVDAR',
      description: 'Monthly payment, total interest and the yearly amortization schedule of a car, personal or student loan, and how much an extra payment each month saves.',
      h1: 'Loan calculator',
      intro: 'Enter the amount, the yearly rate and the term; add an extra monthly payment to see what it saves.',
      inputs: [
        f('amount', 'number', { label: 'Loan amount', default: 25000, exclusiveMin: 0, max: MONEY_MAX }),
        f('ratePct', 'number', { label: 'Interest rate', suffix: '% a year', default: 7, min: 0, max: 60 }),
        f('years', 'number', { label: 'Term', suffix: 'years', default: 5, min: 0.25, max: 40 }),
        f('extraMonthly', 'number', { label: 'Extra payment', suffix: 'a month', default: 0, min: 0 }),
        currency(),
      ],
      output: {
        headline: { path: 'payment', format: 'money', label: 'Monthly payment' },
        stats: [{ path: 'totalInterest', format: 'money', label: 'Total interest' }, { path: 'totalPaid', format: 'money', label: 'Total repaid' }, { path: 'payoff', format: 'ymd', label: 'Paid off in' }, { path: 'interestSaved', format: 'money', label: 'Interest saved by the extra payment' }],
        bars: { path: 'balanceBars', label: 'Balance at the end of each year', format: 'money' },
        table: { path: 'yearly', columns: [{ path: 'year', label: 'Year' }, { path: 'principal', label: 'Principal repaid', format: 'money' }, { path: 'interest', label: 'Interest', format: 'money' }, { path: 'balance', label: 'Balance', format: 'money' }] },
      },
      answer: 'A fixed-rate loan is repaid in equal monthly payments: payment = amount x r / (1 - (1 + r)^-n), with r the yearly rate divided by 12 and n the number of months. 25,000 at 7% over 5 years costs about 495 a month and 4,700 in interest. Paying more each month cuts both the term and the interest. This is a simulation on the rate you enter, not a loan offer or an official rate.',
      method: ['r = yearly rate / 12, n = years x 12; payment = amount x r / (1 - (1 + r)^-n), or amount / n at 0%.', 'Each month the interest is the balance x r; the rest of the payment, plus any extra payment, repays principal.', 'The schedule is summed by year; the savings compare the same loan with and without the extra payment.'],
      limits: ['A simulation on the rate you enter: not a loan offer, financial advice or an official rate.', 'A fixed rate and monthly payments; fees, insurance and a variable rate are not included. The APR a lender quotes includes fees, so it is higher than the interest rate.', 'Not advice: a lender decides what you can borrow and at what rate.'],
      examples: [{ id: 'car', title: 'Car loan: 25,000 at 7% over 5 years', input: { amount: 25000, ratePct: 7, years: 5 } }, { id: 'extra', title: 'Same loan, 100 extra a month', input: { amount: 25000, ratePct: 7, years: 5, extraMonthly: 100 } }],
      cta: 'areas', cta2: 'move', related: ['mortgage-calculator', 'compound-interest-calculator', 'payment-plan-calculator'],
    }),
    base({
      id: 'E0006', category: 'work', family: 'pay', slug: 'compound-interest-calculator', simulation: true, fn: 'compoundInterest',
      name: 'Compound Interest', line: 'Savings growth with monthly contributions',
      title: 'Compound Interest Calculator with Monthly Contributions | LIVDAR',
      description: 'See how savings grow with compound interest and a monthly contribution: final balance, interest earned, the yearly breakdown and how long the money takes to double.',
      h1: 'Compound interest calculator',
      intro: 'Enter what you start with, what you add each month, the rate and the number of years.',
      inputs: [
        f('principal', 'number', { label: 'Starting amount', default: 10000, min: 0, max: MONEY_MAX }),
        f('monthly', 'number', { label: 'Monthly contribution', default: 200, min: 0, max: MONEY_MAX }),
        f('ratePct', 'number', { label: 'Interest rate', suffix: '% a year', default: 5, min: 0, max: 50 }),
        f('years', 'integer', { label: 'Years', default: 10, min: 1, max: 80 }),
        f('compounding', 'select', { label: 'Compounding', default: 'monthly', options: opts([['monthly', 'Monthly'], ['quarterly', 'Quarterly'], ['yearly', 'Yearly'], ['daily', 'Daily']]) }),
        currency(),
      ],
      output: {
        headline: { path: 'balance', format: 'money', label: 'Final balance' },
        stats: [{ path: 'contributed', format: 'money', label: 'Money paid in' }, { path: 'interest', format: 'money', label: 'Interest earned' }, { path: 'apy', format: 'pct', label: 'Annual yield (APY)' }, { path: 'doubling', format: 'num1', label: 'Years to double' }],
        bars: { path: 'balanceBars', label: 'Balance at the end of each year', format: 'money' },
        table: { path: 'yearly', columns: [{ path: 'year', label: 'Year' }, { path: 'contributed', label: 'Paid in', format: 'money' }, { path: 'interest', label: 'Interest so far', format: 'money' }, { path: 'balance', label: 'Balance', format: 'money' }] },
      },
      answer: 'Compound interest earns interest on the interest already earned. Without contributions, a balance P grows to P x (1 + r/k)^(k x t) after t years at a yearly rate r compounded k times a year. 10,000 at 5% compounded monthly with 200 added each month grows to about 47,500 in 10 years, of which 34,000 is money paid in. This is a simulation on the rate you enter, not a promised return or financial advice.',
      method: ['The yearly rate and compounding give an equivalent monthly rate, (1 + r/k)^(k/12) - 1, so monthly contributions are treated the same way whatever the compounding.', 'Each month: balance = balance x (1 + monthly rate) + contribution (paid at the end of the month).', 'APY = (1 + r/k)^k - 1; time to double = ln 2 / ln(1 + APY).'],
      limits: ['A simulation on the rate you enter: not an investment offer, financial advice or a promised return.', 'A constant rate and no tax, fees or inflation; real returns vary year to year.', 'Not advice: past returns do not guarantee future returns.'],
      examples: [{ id: 'save', title: '10,000 plus 200 a month at 5% for 10 years', input: { principal: 10000, monthly: 200, ratePct: 5, years: 10, compounding: 'monthly' } }, { id: 'lump', title: '5,000 at 4% for 20 years, yearly', input: { principal: 5000, monthly: 0, ratePct: 4, years: 20, compounding: 'yearly' } }],
      cta: 'areas', cta2: 'move', related: ['loan-calculator', 'percentage-calculator', 'inflation-calculator'],
    }),
    base({
      id: 'E0007', category: 'everyday', family: 'outdoors', slug: 'moon-phase', fn: 'moonPhase',
      name: 'Moon Phase', line: 'Phase, illumination and next full moon',
      title: 'Moon Phase Today and on Any Date, Next Full Moon | LIVDAR',
      description: 'The Moon phase today or on any date, the share of the Moon lit, its age, and the dates and times of the next new moon, quarters and full moon.',
      h1: 'Moon phase calendar',
      intro: 'Today is filled in; pick any date to see the Moon on that day.',
      inputs: [f('date', 'date', { label: 'Date', default: '@today' })],
      output: {
        headline: { path: 'phase', format: 'term', label: 'Moon phase' },
        stats: [{ path: 'illumination', format: 'pctInt', label: 'Illuminated' }, { path: 'ageDays', format: 'num1', label: 'Days since the new moon' }, { path: 'nextFull', format: 'isoDate', label: 'Next full moon' }, { path: 'nextNew', format: 'isoDate', label: 'Next new moon' }],
        table: { path: 'upcoming', columns: [{ path: 'phase', label: 'Phase', format: 'term' }, { path: 'date', label: 'Date (UTC)', format: 'isoDate' }, { path: 'time', label: 'Time (UTC)' }] },
      },
      terms: { new: 'New moon', waxingCrescent: 'Waxing crescent', firstQuarter: 'First quarter', waxingGibbous: 'Waxing gibbous', full: 'Full moon', waningGibbous: 'Waning gibbous', lastQuarter: 'Last quarter', waningCrescent: 'Waning crescent' },
      answer: 'The Moon goes from new to full and back in 29.53 days on average (the synodic month). It is new when it sits between the Earth and the Sun, at first quarter a week later with its right half lit (seen from the northern hemisphere), full about 14.8 days after new, and at last quarter a week after that.',
      method: ['Times of the new moon, quarters and full moon from the lunar theory of Jean Meeus, Astronomical Algorithms (2nd edition, chapter 49), with its main periodic terms; the error is a few minutes.', 'The phase on a day is the principal phase that falls on that UTC day, else the waxing or waning crescent or gibbous between them.', 'Illuminated share at 12:00 UTC: k = (1 + cos i) / 2, with the phase angle i from the Moon\'s mean elongation and the mean anomalies of the Sun and the Moon (Meeus, chapter 48, formula 48.4).'],
      limits: ['Times are in UTC: in your time zone a phase can fall on the day before or after.', 'Whether you can see the Moon depends on its rise and set times and the weather where you are.'],
      examples: [{ id: 'full', title: 'Full moon of 25 January 2024', input: { date: '2024-01-25' } }, { id: 'new-year', title: '1 January 2027', input: { date: '2027-01-01' } }],
      cta: 'walkingTour', cta2: 'pulse', related: ['sunrise-sunset-calculator', 'week-number', 'time-zone-converter'],
    }),
    base({
      id: 'E0014', category: 'work', family: 'pay', slug: 'sales-tax-vat-calculator', simulation: true, fn: 'salesTax',
      name: 'Sales Tax and VAT', line: 'Add or remove tax at any rate',
      title: 'Sales Tax and VAT Calculator: Add or Remove Tax | LIVDAR',
      description: 'Add sales tax or VAT to a net price, or take it out of a price that includes it, at any rate: net amount, tax and gross amount in one step.',
      h1: 'Sales tax and VAT calculator',
      intro: 'Pick add or remove, then enter the amount and the rate.',
      inputs: [
        f('mode', 'select', { label: 'I want to', default: 'add', options: opts([['add', 'Add tax to a net price'], ['remove', 'Remove tax from a price including tax']]) }),
        f('amount', 'number', { label: 'Amount', default: 100, min: 0, max: 1e12 }),
        f('ratePct', 'number', { label: 'Tax rate', suffix: '%', default: 20, min: 0, max: 100 }),
        currency(),
      ],
      output: { headline: { path: 'gross', format: 'money', label: 'Price including tax' }, stats: [{ path: 'net', format: 'money', label: 'Price before tax' }, { path: 'tax', format: 'money', label: 'Tax' }, { path: 'taxShareOfGross', format: 'pct', label: 'Tax as a share of the gross price' }] },
      answer: 'To add tax, multiply the net price by (1 + rate): 100 plus 20% VAT is 120. To remove tax from a price that includes it, divide by (1 + rate), not subtract the rate: 120 including 20% VAT is 100 net, so the tax is 20, which is 16.67% of the gross price. This is a calculation on the rate you enter, not tax advice or an official rate.',
      method: ['Add: gross = net x (1 + rate / 100); tax = gross - net.', 'Remove: net = gross / (1 + rate / 100); tax = gross - net.', 'The tax share of the gross price is rate / (100 + rate), the figure a till receipt shows when VAT is included.'],
      limits: ['A calculation on the rate you enter: not tax advice or an official rate. Check the rate that applies with the tax authority.', 'Enter the rate that applies: rates differ by country, region and product (food, books and transport often have reduced rates).', 'Rounding is per total; a receipt that rounds each line can differ by a cent.'],
      examples: [{ id: 'vat', title: 'Add 20% VAT to 100', input: { mode: 'add', amount: 100, ratePct: 20 } }, { id: 'remove', title: 'Remove 10% tax from 1,100 yen', input: { mode: 'remove', amount: 1100, ratePct: 10, currency: 'JPY' } }, { id: 'us', title: 'Add 8.875% to 50 dollars', input: { mode: 'add', amount: 50, ratePct: 8.875, currency: 'USD' } }],
      cta: 'stay', cta2: 'areas', related: ['vat-refund-calculator', 'percentage-calculator', 'tip-calculator'],
    }),
  ];
}
