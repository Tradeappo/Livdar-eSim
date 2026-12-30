// Family bizcalc: tool definitions (owned by its builder).
//
// Business, investing and real estate formulas (money simulations on the
// reader's own figures, any currency), price elasticity, sports statistics,
// kitchen and pet estimates and everyday calculators. Ids use the BZ prefix.
// Every formula is a textbook or standard definition, cited in each tool's
// sources; every rate, fee and share is the reader's input. HOLD until the
// owner approves them. No research figures here (this repository is public).

import { schemaField as f } from '../../core.js';
import { BZ_MONEY_MAX } from './engines.js';

// ---- Sources -------------------------------------------------------------------
const OS_BOND = { name: 'OpenStax, Principles of Finance, 10.2 Bond Valuation (price as the present value of the coupons and the face value)', url: 'https://openstax.org/books/principles-finance/pages/10-2-bond-valuation' };
const OS_ANNUITY = { name: 'OpenStax, Principles of Finance, 8.2 Annuities (present and future value of an ordinary annuity and an annuity due)', url: 'https://openstax.org/books/principles-finance/pages/8-2-annuities' };
const OS_FIN = { name: 'OpenStax, Principles of Finance (chapter 5, financial statements; chapter 15, cost of capital and the weighted average cost of capital)', url: 'https://openstax.org/details/books/principles-finance' };
const OS_LIQ = { name: 'OpenStax, Principles of Finance, 6.3 Liquidity Ratios', url: 'https://openstax.org/books/principles-finance/pages/6-3-liquidity-ratios' };
const OS_SOLV = { name: 'OpenStax, Principles of Finance, 6.4 Solvency Ratios', url: 'https://openstax.org/books/principles-finance/pages/6-4-solvency-ratios' };
const OS_EFF = { name: 'OpenStax, Principles of Finance, 6.2 Operating Efficiency Ratios', url: 'https://openstax.org/books/principles-finance/pages/6-2-operating-efficiency-ratios' };
const OS_PROF = { name: 'OpenStax, Principles of Finance, 6.6 Profitability Ratios and the DuPont Method', url: 'https://openstax.org/books/principles-finance/pages/6-6-profitability-ratios-and-the-dupont-method' };
const OS_ELAST = { name: 'OpenStax, Principles of Economics 3e, 5.1 Price Elasticity of Demand and Price Elasticity of Supply (midpoint method)', url: 'https://openstax.org/books/principles-economics-3e/pages/5-1-price-elasticity-of-demand-and-price-elasticity-of-supply' };
const OS_GDP = { name: 'OpenStax, Principles of Macroeconomics 3e, 6.1 Measuring the Size of the Economy: Gross Domestic Product', url: 'https://openstax.org/books/principles-macroeconomics-3e/pages/6-1-measuring-the-size-of-the-economy-gross-domestic-product' };
const BEA_PRIMER = { name: 'US Bureau of Economic Analysis: Measuring the Economy, a primer on GDP and the National Income and Product Accounts', url: 'https://www.bea.gov/resources/methodologies/nipa-primer' };
const NIST_SMA = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 6.4.2.1 Single Moving Average', url: 'https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc421.htm' };
const NIST_EXP = { name: 'NIST/SEMATECH e-Handbook of Statistical Methods, 6.4.3.1 Single Exponential Smoothing', url: 'https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc431.htm' };
const MLB_AVG = { name: 'MLB glossary: Batting Average (AVG)', url: 'https://www.mlb.com/glossary/standard-stats/batting-average' };
const MLB_OBP = { name: 'MLB glossary: On-base Percentage (OBP)', url: 'https://www.mlb.com/glossary/standard-stats/on-base-percentage' };
const MLB_SLG = { name: 'MLB glossary: Slugging Percentage (SLG)', url: 'https://www.mlb.com/glossary/standard-stats/slugging-percentage' };
const MLB_OPS = { name: 'MLB glossary: On-base Plus Slugging (OPS)', url: 'https://www.mlb.com/glossary/standard-stats/on-base-plus-slugging' };
const MLB_WPCT = { name: 'MLB glossary: Winning Percentage (WPCT)', url: 'https://www.mlb.com/glossary/standard-stats/winning-percentage' };
const MLB_GB = { name: 'MLB glossary: Games Back (GB)', url: 'https://www.mlb.com/glossary/standard-stats/games-back' };
const NFL_TIES = { name: 'NFL Football Operations: tie-breaking procedures (ties count as one half win and one half loss)', url: 'https://operations.nfl.com/the-rules/nfl-tie-breaking-procedures/' };
const MARTIN_1998 = { name: 'Martin, Milliken, Cobb, McFadden and Coggan (1998), Validation of a mathematical model for road cycling power, Journal of Applied Biomechanics 14(3): 276 to 291', url: 'https://doi.org/10.1123/jab.14.3.276' };
const NIST_G = { name: 'NIST CODATA: standard acceleration of gravity, 9.80665 m/s² (exact)', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?gn' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };
const USA_RICE = { name: 'USA Rice: How to cook rice (1 cup of dry rice and 2 cups of water make 3 cups of cooked rice)', url: 'https://www.usarice.com/thinkrice/how-to/how-to-cook-rice' };
const MYPLATE = { name: 'USDA MyPlate: Grains group (1/2 cup of cooked rice counts as 1 ounce equivalent)', url: 'https://www.myplate.gov/eat-healthy/grains' };
const FSIS_TURKEY = { name: 'USDA Food Safety and Inspection Service: Let’s Talk Turkey, a consumer guide to safely roasting a turkey (how much to buy, thawing)', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/poultry/lets-talk-turkey-roasting' };
const FSIS_THAW = { name: 'USDA Food Safety and Inspection Service: The Big Thaw, safe defrosting methods (refrigerator, cold water)', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/poultry/turkey-basics-safe-thawing' };
const CONCANNON = { name: 'Concannon (2011), Reproductive cycles of the domestic bitch, Animal Reproduction Science 124: 200 to 210 (whelping 65 ± 1 days after the LH peak, 63 ± 1 after ovulation, 57 ± 1 after the start of diestrus)', url: 'https://doi.org/10.1016/j.anireprosci.2011.02.025' };
const OSU_KCAL = { name: 'The Ohio State University Veterinary Medical Center: Basic calorie calculator (RER = 70 x kg^0.75 and life stage factors)', url: 'https://vet.osu.edu/vmc/companion/our-services/nutrition-support-service/basic-calorie-calculator' };
const NRC_2006 = { name: 'National Research Council (2006), Nutrient Requirements of Dogs and Cats, National Academies Press (water needs in ml about equal to energy needs in kcal)', url: 'https://nap.nationalacademies.org/catalog/10668/nutrient-requirements-of-dogs-and-cats' };
const CORNELL_PUPD = { name: 'Cornell Richard P. Riney Canine Health Center: Polyuria and polydipsia (normal intake about 40 to 60 ml per kg a day; above 100 ml per kg a day is excessive)', url: 'https://riney.vet.cornell.edu/member-benefits-health-tips/polyuria-polydipsia-april-2024' };
const FRB_CASH = { name: 'Federal Reserve Financial Services: Currency and coin FAQ (a strap of 100 notes weighs 3.52 ounces)', url: 'https://www.frbservices.org/resources/financial-services/cash/faq/coin-currency.html' };
const USMINT = { name: 'United States Mint: Coin specifications (weights of circulating coins)', url: 'https://www.usmint.gov/learn/coin-and-medal-programs/coin-specifications' };
const ISO_3911 = { name: 'ISO 3911, Wheels and rims for pneumatic tyres: vocabulary, designation and marking (wheel inset and outset)', url: 'https://www.iso.org/search.html?q=ISO%203911' };
const OS_PAPPUS = { name: 'OpenStax, Calculus Volume 1, 6.6 Moments and Centers of Mass (theorem of Pappus for volume)', url: 'https://openstax.org/books/calculus-volume-1/pages/6-6-moments-and-centers-of-mass' };
const TAPPI_BASIS = { name: 'TAPPI T 410, Grammage of paper and paperboard (weight per unit area), with the basis sizes of the US paper grades', url: 'https://www.tappi.org/' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const BASE = { status: 'HOLD', researchDecision: 'DISCOVERY_2026_12_19_H_FORMULAS', riskClass: 'low', batch: 20, engineId: 'EVERYDAY', sourceIds: [], cta: 'work', cta2: 'areas' };
const FINANCE = { ...BASE, category: 'finance', family: 'money', simulation: true };
const HOUSING = { ...FINANCE, family: 'housing', cta: 'move', cta2: 'work' };
const EVERY = { ...BASE, category: 'everyday', family: 'bizcalc' };
const PETS = { ...BASE, category: 'everyday', family: 'pets', riskClass: 'health' };
const KITCHEN = { ...BASE, category: 'everyday', family: 'kitchen', cta: 'stay', cta2: 'work' };
const money = (path, label) => ({ path, format: 'money', label });
const pct = (path, label) => ({ path, format: 'pct', label });
const n2 = (path, label) => ({ path, format: 'num2', label });
const n3 = (path, label) => ({ path, format: 'num3', label });
const int = (path, label) => ({ path, format: 'int', label });
const txt = (path, label) => ({ path, format: 'text', label });
const q = (path, label) => ({ path, format: 'qty', label });
const amount = (name, label, def, o = {}) => f(name, 'number', { label, default: def, min: 0, max: BZ_MONEY_MAX, ...o });
const when = (field, ...values) => ({ showWhen: { field, in: values } });
const PET_LIMIT = 'A general estimate for a healthy adult or growing dog, not a diagnosis or a feeding or treatment plan: ask your vet, especially for a puppy, a pregnant or nursing dog, or a dog with an illness.';
const DOG_STAGES = opts([
  ['neutered', 'Neutered or spayed adult (1.6 x RER)'], ['intact', 'Intact adult (1.8 x RER)'], ['inactive', 'Inactive or prone to weight gain (1.2 to 1.4 x RER)'],
  ['loss', 'Weight loss, at the target weight (1.0 x RER)'], ['gain', 'Weight gain, at the target weight (1.2 to 1.8 x RER)'], ['working', 'Active or working dog (2.0 to 5.0 x RER)'],
  ['puppyYoung', 'Puppy up to 4 months (3.0 x RER)'], ['puppyOld', 'Puppy from 4 months to adult (2.0 x RER)'],
]);

export function TOOLS(currency) {
  return [
    // ---- 1. Bond price -------------------------------------------------------------
    {
      ...FINANCE, id: 'BZ001', slug: 'bond-price-calculator', fn: 'bzBondPrice', sources: [OS_BOND],
      name: 'Bond Price Calculator', line: 'Price from the yield, coupon and term, with duration',
      title: 'Bond Price Calculator: Price from Yield to Maturity | LIVDAR',
      description: 'Price a bond from its face value, coupon rate, yield to maturity and years left, with annual to monthly coupons, the premium or discount and the duration.',
      h1: 'Bond price calculator',
      intro: 'Enter the face value, the coupon rate, the yield to maturity you want to price at and the years to maturity. The table shows the price at nearby yields.',
      inputs: [
        amount('face', 'Face value (par)', 1000, { exclusiveMin: 0, min: undefined }),
        f('couponPct', 'number', { label: 'Coupon rate', suffix: '% a year', default: 5, min: 0, max: 50, step: 0.01 }),
        f('ytmPct', 'number', { label: 'Yield to maturity', suffix: '% a year', default: 6, min: 0, max: 50, step: 0.01, hint: 'The market yield, or the return you require' }),
        f('years', 'number', { label: 'Years to maturity', default: 10, min: 0.25, max: 100, step: 0.25, hint: 'Whole coupon periods: whole years with annual coupons, half years with semiannual ones' }),
        f('freq', 'select', { label: 'Coupons paid', default: '2', options: opts([['1', 'Once a year'], ['2', 'Twice a year (semiannual)'], ['4', 'Four times a year'], ['12', 'Every month']]) }),
        currency(),
      ],
      output: {
        headline: money('price', 'Bond price'),
        stats: [pct('pctOfFace', 'Price as a share of face value'), txt('standing', 'Premium or discount'), { path: 'premium', format: 'moneySigned', label: 'Price minus face value' },
          money('couponPayment', 'Coupon per payment'), int('payments', 'Payments left'), money('pvCoupons', 'Present value of the coupons'), money('pvFace', 'Present value of the face value'),
          pct('currentYieldPct', 'Current yield'), n3('macaulay', 'Macaulay duration (years)'), n3('modified', 'Modified duration')],
        table: { path: 'rows', columns: [{ path: 'ytm', label: 'Yield (%)', format: 'num2' }, { path: 'price', label: 'Price', format: 'money' }, { path: 'pctOfFace', label: 'Share of face value', format: 'pct' }] },
      },
      answer: 'A bond’s price is the present value of its coupons plus the present value of its face value. A 1,000 bond with a 5% coupon paid twice a year, 10 years left and a 6% yield has 20 payments of 25 discounted at 3%: 25 x 14.8775 = 371.94 plus 1,000 / 1.03²⁰ = 553.68, so the price is 925.61, a discount because the coupon is below the yield.',
      method: [
        'Price = C x (1 - (1 + y)^-n) / y + F / (1 + y)^n, with C the coupon per payment, F the face value, y the yield divided by the payments a year and n the payments left: the years times the payments a year, which must be a whole number because the price is on a coupon date (0.25 years needs quarterly or monthly coupons).',
        'Current yield = yearly coupons / price. Macaulay duration = the present value weighted average time of the payments; modified duration = Macaulay duration / (1 + y).',
      ],
      limits: [
        'Prices on a coupon date: between coupon dates the market quotes a clean price plus accrued interest, which this tool does not add.',
        'Assumes every coupon and the face value are paid in full and on time; callable bonds, taxes and fees are not modelled.',
      ],
      examples: [
        { id: 'discount', title: '5% coupon at a 6% yield, 10 years, semiannual', input: { face: 1000, couponPct: 5, ytmPct: 6, years: 10, freq: '2' } },
        { id: 'premium', title: '6% annual coupon at a 4% yield, 5 years', input: { face: 1000, couponPct: 6, ytmPct: 4, years: 5, freq: '1' } },
        { id: 'zero', title: 'Zero coupon bond, 20 years at 4.5%', input: { face: 1000, couponPct: 0, ytmPct: 4.5, years: 20, freq: '2' } },
      ],
      related: ['present-value-calculator', 'compound-interest-calculator', 'interest-rate-calculator'],
    },
    // ---- 2. Cap rate ----------------------------------------------------------------
    {
      ...HOUSING, id: 'BZ002', slug: 'cap-rate-calculator', fn: 'bzCapRate', sources: [OS_FIN],
      name: 'Cap Rate Calculator', line: 'Cap rate, property value or NOI from the other two',
      title: 'Cap Rate Calculator: Capitalization Rate and Value | LIVDAR',
      description: 'Find the capitalization rate of a rental property from its net operating income and value, or value a property from its NOI and a market cap rate.',
      h1: 'Cap rate calculator',
      intro: 'Pick what to find, then enter the other two figures. Net operating income (NOI) is the yearly rent and other income after vacancy and running costs, before any mortgage payment.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'rate', options: opts([['rate', 'Cap rate from NOI and value'], ['value', 'Property value from NOI and cap rate'], ['noi', 'NOI from value and cap rate']]) }),
        amount('noi', 'Net operating income for one year', 60000, { min: -BZ_MONEY_MAX, ...when('find', 'rate', 'value') }),
        amount('value', 'Property value or price', 1000000, { exclusiveMin: 0, min: undefined, ...when('find', 'rate', 'noi') }),
        f('ratePct', 'number', { label: 'Cap rate', suffix: '%', default: 6, exclusiveMin: 0, max: 100, step: 0.01, ...when('find', 'value', 'noi') }),
        currency(),
      ],
      output: {
        headline: { path: 'headline', format: 'num2', label: 'Result (cap rate in %, or the amount)' },
        stats: [pct('ratePct', 'Cap rate'), money('value', 'Property value'), money('noi', 'Net operating income a year'), money('noiMonthly', 'NOI a month'), n2('multiple', 'Value as a multiple of NOI')],
        table: { path: 'rows', columns: [{ path: 'ratePct', label: 'Cap rate (%)', format: 'num2' }, { path: 'value', label: 'Value at this NOI', format: 'money' }] },
      },
      answer: 'The cap rate is a year of net operating income divided by the property value: a building with 60,000 of NOI bought for 1,000,000 has a 6% cap rate. The other way round, value = NOI / cap rate: 65,000 of NOI at a 6.5% market cap rate values the property at 1,000,000, and at 6% the same NOI is worth 1,083,333.33.',
      method: [
        'Cap rate = NOI / value x 100. Value = NOI / (cap rate / 100). NOI = value x cap rate / 100.',
        'NOI = rent and other income - vacancy - operating expenses (taxes, insurance, repairs, management), before mortgage payments, income tax and depreciation.',
      ],
      limits: [
        'A cap rate compares properties on one year of income and ignores financing, growth in rent and the cost of future repairs.',
        'Market cap rates differ by place, property type and time: use figures from comparable sales, not a rule of thumb.',
      ],
      examples: [
        { id: 'rate', title: '60,000 NOI on a 1,000,000 property', input: { find: 'rate', noi: 60000, value: 1000000 } },
        { id: 'value', title: 'Value of 65,000 NOI at a 6.5% cap rate', input: { find: 'value', noi: 65000, ratePct: 6.5 } },
        { id: 'noi', title: 'NOI needed for 7% on 850,000', input: { find: 'noi', value: 850000, ratePct: 7 } },
      ],
      related: ['rental-property-cash-flow-calculator', 'rental-yield-calculator', 'roi-calculator'],
    },
    // ---- 3. Gross rent multiplier -------------------------------------------------------
    {
      ...HOUSING, id: 'BZ003', slug: 'gross-rent-multiplier-calculator', fn: 'bzGrm', sources: [OS_FIN],
      name: 'Gross Rent Multiplier Calculator', line: 'GRM, price or rent from the other two',
      title: 'Gross Rent Multiplier Calculator (GRM) | LIVDAR',
      description: 'Work out the gross rent multiplier of a rental property from its price and yearly gross rent, or the price or rent that a GRM implies, with the gross yield.',
      h1: 'Gross rent multiplier calculator',
      intro: 'Pick what to find and enter the other two figures. Gross rent is the full yearly rent before vacancy and running costs.',
      inputs: [
        f('find', 'select', { label: 'Find', default: 'grm', options: opts([['grm', 'GRM from price and rent'], ['price', 'Price from rent and GRM'], ['rent', 'Rent from price and GRM']]) }),
        amount('price', 'Price or value', 500000, { exclusiveMin: 0, min: undefined, ...when('find', 'grm', 'rent') }),
        amount('annualRent', 'Gross rent for one year', 50000, { exclusiveMin: 0, min: undefined, ...when('find', 'grm', 'price') }),
        f('grm', 'number', { label: 'Gross rent multiplier', default: 10, exclusiveMin: 0, max: 1000, step: 0.01, ...when('find', 'price', 'rent') }),
        currency(),
      ],
      output: {
        headline: { path: 'headline', format: 'num2', label: 'Result (the GRM, or the amount)' },
        stats: [n2('grm', 'Gross rent multiplier (yearly rent)'), n2('monthlyGrm', 'GRM on monthly rent'), money('price', 'Price'), money('annualRent', 'Gross rent a year'), money('monthlyRent', 'Gross rent a month'), pct('grossYieldPct', 'Gross yield (1 / GRM)')],
        table: { path: 'rows', columns: [{ path: 'grm', label: 'GRM', format: 'num2' }, { path: 'price', label: 'Price at this rent', format: 'money' }] },
      },
      answer: 'The gross rent multiplier is the price divided by a year of gross rent: a 500,000 property that rents for 50,000 a year has a GRM of 10, which is a 10% gross yield. Used the other way, a GRM of 12 on 36,000 of yearly rent suggests a price of 432,000. A lower GRM means more rent for each unit of price.',
      method: [
        'GRM = price / gross rent for one year; price = GRM x yearly rent; rent = price / GRM. On monthly rent the multiplier is 12 times larger.',
        'Gross yield = 1 / GRM x 100: the same comparison expressed as a percentage.',
      ],
      limits: [
        'The GRM ignores vacancy, running costs, taxes and financing; use it to screen properties and the cap rate or cash flow to judge them.',
        'Compare GRMs only between similar properties in the same market, worked out on the same rent basis.',
      ],
      examples: [
        { id: 'grm', title: '500,000 price, 50,000 rent a year', input: { find: 'grm', price: 500000, annualRent: 50000 } },
        { id: 'price', title: 'Price at a GRM of 12 and 36,000 rent', input: { find: 'price', annualRent: 36000, grm: 12 } },
        { id: 'rent', title: 'Rent a 300,000 home needs for a GRM of 8', input: { find: 'rent', price: 300000, grm: 8 } },
      ],
      related: ['rental-yield-calculator', 'rental-property-cash-flow-calculator', 'cap-rate-calculator'],
    },
    // ---- 4. Loan to value ----------------------------------------------------------------
    {
      ...HOUSING, id: 'BZ004', slug: 'loan-to-value-calculator', fn: 'bzLtv', sources: [OS_FIN],
      name: 'Loan to Value Calculator', line: 'LTV, combined LTV and borrowing room',
      title: 'Loan to Value Calculator: LTV and Combined LTV | LIVDAR',
      description: 'Work out the loan to value ratio of a mortgage and the combined LTV with a second loan, your equity, and the most you could borrow at a target LTV.',
      h1: 'Loan to value (LTV) calculator',
      intro: 'Enter the property value, the first mortgage and any second loan such as a home equity line. Set the LTV a lender allows to see how much room is left.',
      inputs: [
        amount('value', 'Property value (appraised or price)', 400000, { exclusiveMin: 0, min: undefined }),
        amount('loan', 'First mortgage balance', 320000),
        amount('loan2', 'Other loans on the property', 20000, { hint: 'Second mortgage or home equity line; 0 = none' }),
        f('targetPct', 'number', { label: 'Target LTV', suffix: '%', default: 80, min: 1, max: 125, step: 0.5, hint: 'The maximum your lender allows' }),
        currency(),
      ],
      output: {
        headline: pct('ltvPct', 'Loan to value (LTV)'),
        stats: [pct('cltvPct', 'Combined loan to value (CLTV)'), money('equity', 'Your equity'), pct('equityPct', 'Equity share'), money('maxLoan', 'All loans allowed at the target LTV'), { path: 'room', format: 'moneySigned', label: 'Room left at the target (minus: over it)' }],
        table: { path: 'rows', columns: [{ path: 'ltvPct', label: 'LTV (%)', format: 'int' }, { path: 'loan', label: 'Loan', format: 'money' }, { path: 'equity', label: 'Equity', format: 'money' }] },
      },
      answer: 'LTV is the loan divided by the property value: a 320,000 mortgage on a 400,000 home is an 80% LTV. Add a 20,000 home equity line and the combined LTV is 340,000 / 400,000 = 85%, leaving 60,000 (15%) of equity. At a target of 80% all loans together may reach 320,000, so the owner is 20,000 over it.',
      method: [
        'LTV = first loan / value x 100. Combined LTV = (first loan + every other loan secured on the property) / value x 100.',
        'Equity = value - all loans. Loans allowed at a target = value x target / 100; room left = that amount - the loans you have.',
      ],
      limits: [
        'Lenders use their own valuation and their own LTV limits, which depend on the loan type, the property and the country; enter the figures they give you.',
        'A simulation on your figures, not a lending decision: income, credit history and fees also decide what you can borrow.',
      ],
      examples: [
        { id: 'heloc', title: '320,000 mortgage and 20,000 line on 400,000', input: { value: 400000, loan: 320000, loan2: 20000, targetPct: 80 } },
        { id: 'purchase', title: 'Buying at 250,000 with 225,000 borrowed', input: { value: 250000, loan: 225000, loan2: 0, targetPct: 90 } },
        { id: 'refinance', title: 'Room to borrow at 75% on 600,000', input: { value: 600000, loan: 300000, loan2: 0, targetPct: 75 } },
      ],
      related: ['mortgage-calculator', 'home-equity-loan-calculator', 'heloc-calculator', 'home-affordability-calculator'],
    },
    // ---- 5. Net effective rent ----------------------------------------------------------------
    {
      ...HOUSING, id: 'BZ005', slug: 'net-effective-rent-calculator', fn: 'bzNetEffectiveRent', sources: [],
      name: 'Net Effective Rent Calculator', line: 'Monthly rent after free months and concessions',
      title: 'Net Effective Rent Calculator: Rent After Free Months | LIVDAR',
      description: 'Work out the net effective rent of a lease with free months or other concessions: the average monthly rent over the term, the yearly figure and the discount.',
      h1: 'Net effective rent calculator',
      intro: 'Enter the monthly rent on the lease, the term in months, the free months and any other concession such as a cash payment or a moving allowance.',
      inputs: [
        amount('rent', 'Monthly rent on the lease (face rent)', 3000, { exclusiveMin: 0, min: undefined }),
        f('termMonths', 'integer', { label: 'Lease term', suffix: 'months', default: 12, min: 1, max: 600 }),
        f('freeMonths', 'number', { label: 'Free months', default: 1, min: 0, max: 600, step: 0.5, crossCheck: true, hint: 'At most the term' }),
        amount('otherConcessions', 'Other concessions over the term', 0, { crossCheck: true, hint: 'Cash back, moving allowance or a fit out paid by the landlord' }),
        currency(),
      ],
      output: {
        headline: money('netMonthly', 'Net effective rent a month'),
        stats: [money('netYearly', 'Net effective rent a year'), money('saving', 'Below the face rent, a month'), pct('discountPct', 'Discount on the face rent'), money('gross', 'Face rent over the term'), money('concessions', 'Concessions'), money('net', 'Rent actually paid over the term')],
      },
      answer: 'Net effective rent spreads the free months over the whole lease: 3,000 a month for 12 months with 1 month free is 36,000 - 3,000 = 33,000 paid, or 2,750 a month on average, 8.33% below the face rent. A 60 month lease at 25,000 with 4 free months and a 50,000 allowance comes to 22,500 a month, 10% below.',
      method: [
        'Net effective rent = (face rent x term - face rent x free months - other concessions) / term.',
        'Discount = concessions / (face rent x term) x 100; the yearly figure is the monthly figure x 12.',
      ],
      limits: [
        'The average ignores when the money is paid: free months at the start are worth slightly more than free months at the end.',
        'Rent increases during the term, service charges and deposits are not included; enter them as the lease states them.',
      ],
      examples: [
        { id: 'apartment', title: '3,000 a month, 12 months, 1 month free', input: { rent: 3000, termMonths: 12, freeMonths: 1, otherConcessions: 0 } },
        { id: 'office', title: 'Office lease: 60 months, 4 free, 50,000 allowance', input: { rent: 25000, termMonths: 60, freeMonths: 4, otherConcessions: 50000 } },
        { id: 'half', title: '18 months with 6 weeks free', input: { rent: 2200, termMonths: 18, freeMonths: 1.5, otherConcessions: 0 } },
      ],
      related: ['prorated-rent-calculator', 'rent-increase-calculator', 'rent-affordability-calculator'],
    },
    // ---- 6. Real estate commission ------------------------------------------------------------
    {
      ...HOUSING, id: 'BZ006', slug: 'real-estate-commission-calculator', fn: 'bzCommission', sources: [],
      name: 'Real Estate Commission Calculator', line: 'Commission, the split between agents and the seller’s net',
      title: 'Real Estate Commission Calculator: Fee and Split | LIVDAR',
      description: 'Work out a real estate commission from the sale price and your agreed rate, how it splits between the two sides and the agent and broker, and what the seller keeps.',
      h1: 'Real estate commission calculator',
      intro: 'Enter the sale price and the commission rate in your agreement. Set the listing side’s share and the agent’s split with the broker if you want the breakdown.',
      inputs: [
        amount('price', 'Sale price', 400000, { exclusiveMin: 0, min: undefined }),
        f('ratePct', 'number', { label: 'Commission rate', suffix: '%', default: 5, min: 0, max: 20, step: 0.01, hint: 'The rate in your agreement; rates are negotiable and differ by country' }),
        amount('flatFee', 'Flat fee on top (optional)', 0, { hint: '0 = none' }),
        f('listingSharePct', 'number', { label: 'Share kept by the listing side', suffix: '%', default: 50, min: 0, max: 100, step: 1, hint: '100 if there is no buyer’s agent to pay' }),
        f('agentSplitPct', 'number', { label: 'Listing agent’s share of that side', suffix: '%', default: 70, min: 0, max: 100, step: 1, hint: 'The rest goes to the agent’s broker' }),
        currency(),
      ],
      output: {
        headline: money('commission', 'Total commission'),
        stats: [money('sellerNet', 'Sale price after commission'), pct('effectivePct', 'Commission as a share of the price'), money('listingSide', 'Listing side'), money('buyerSide', 'Buyer’s side'), money('listingAgent', 'Listing agent'), money('listingBroker', 'Listing broker')],
        table: { path: 'rows', columns: [{ path: 'ratePct', label: 'Rate (%)', format: 'int' }, { path: 'commission', label: 'Commission', format: 'money' }, { path: 'sellerNet', label: 'After commission', format: 'money' }] },
      },
      answer: 'Commission = sale price x rate. At 5% on a 400,000 sale the commission is 20,000 and the seller keeps 380,000 before other closing costs. Split 50/50, each side gets 10,000; if the listing agent keeps 70% of their side, the agent gets 7,000 and the broker 3,000.',
      method: [
        'Commission = price x rate / 100 + any flat fee. Seller’s amount after commission = price - commission.',
        'Listing side = commission x listing share; buyer’s side = the rest. Agent = listing side x agent split; broker = the rest of that side.',
      ],
      limits: [
        'No standard rate is assumed: commissions are negotiable, and who pays the buyer’s agent depends on the agreement and local rules.',
        'Taxes on the commission, closing costs, transfer taxes and mortgage payoff are not included.',
      ],
      examples: [
        { id: 'sale', title: '5% on 400,000, split 50/50, 70% to the agent', input: { price: 400000, ratePct: 5, flatFee: 0, listingSharePct: 50, agentSplitPct: 70 } },
        { id: 'lower', title: '2.5% listing only on 650,000', input: { price: 650000, ratePct: 2.5, flatFee: 0, listingSharePct: 100, agentSplitPct: 100 } },
        { id: 'flat', title: '1% plus a 2,000 flat fee on 300,000', input: { price: 300000, ratePct: 1, flatFee: 2000, listingSharePct: 100, agentSplitPct: 100 } },
      ],
      related: ['closing-cost-calculator', 'home-affordability-calculator', 'percentage-calculator'],
    },
    // ---- 7. Stock profit ---------------------------------------------------------------------
    {
      ...FINANCE, id: 'BZ007', slug: 'stock-profit-calculator', fn: 'bzStockProfit', sources: [],
      name: 'Stock Profit Calculator', line: 'Profit, return and break even price of a trade',
      title: 'Stock Profit Calculator: Gain, Return and Break Even | LIVDAR',
      description: 'Work out the profit or loss on a stock trade from the shares, the buy and sell prices and the fees, with the return and the sell price that breaks even.',
      h1: 'Stock profit calculator',
      intro: 'Enter the number of shares, the price you paid and the price you sell at (or a target), plus any trading fees.',
      inputs: [
        f('shares', 'number', { label: 'Number of shares', default: 100, exclusiveMin: 0, max: 1e10, step: 0.0001 }),
        f('buyPrice', 'number', { label: 'Buy price per share', default: 50, exclusiveMin: 0, max: 1e9, step: 0.0001 }),
        f('sellPrice', 'number', { label: 'Sell price per share', default: 65, min: 0, max: 1e9, step: 0.0001 }),
        amount('buyFee', 'Fee to buy', 5),
        amount('sellFee', 'Fee to sell', 5),
        currency(),
      ],
      output: {
        headline: { path: 'profit', format: 'moneySigned', label: 'Profit or loss' },
        stats: [{ path: 'returnPct', format: 'pctSigned', label: 'Return on the money paid' }, money('cost', 'Paid, with the fee'), money('proceeds', 'Received, after the fee'), { path: 'perShare', format: 'moneySigned', label: 'Profit per share' }, { path: 'breakEven', format: 'money4', label: 'Sell price that breaks even' }, { path: 'priceChangePct', format: 'pctSigned', label: 'Change in the share price' }, money('fees', 'Fees')],
      },
      answer: 'Profit = what you receive minus what you paid, fees included. 100 shares bought at 50 with a 5 fee cost 5,005; sold at 65 with a 5 fee they bring 6,495, a profit of 1,490 or 29.77%. The break even sell price is (5,005 + 5) / 100 = 50.10: below that the fees turn the trade into a loss.',
      method: [
        'Paid = shares x buy price + buy fee. Received = shares x sell price - sell fee. Profit = received - paid; return = profit / paid x 100.',
        'Break even sell price = (paid + sell fee) / shares.',
      ],
      limits: [
        'Dividends, taxes on the gain, currency conversion and borrowing costs are not included.',
        'A simulation of one trade on your figures, not investment advice.',
      ],
      examples: [
        { id: 'gain', title: '100 shares from 50 to 65, fees 5 each way', input: { shares: 100, buyPrice: 50, sellPrice: 65, buyFee: 5, sellFee: 5 } },
        { id: 'loss', title: '40 shares from 120 to 105', input: { shares: 40, buyPrice: 120, sellPrice: 105, buyFee: 0, sellFee: 0 } },
        { id: 'fraction', title: '2.5 shares from 400 to 460', input: { shares: 2.5, buyPrice: 400, sellPrice: 460, buyFee: 1, sellFee: 1 } },
      ],
      related: ['roi-calculator', 'dividend-yield-calculator', 'stock-average-calculator'],
    },
    // ---- 8. Stock average --------------------------------------------------------------------
    {
      ...FINANCE, id: 'BZ008', slug: 'stock-average-calculator', fn: 'bzStockAverage', sources: [],
      name: 'Stock Average Calculator', line: 'Average cost per share over several purchases',
      title: 'Stock Average Calculator: Average Cost per Share | LIVDAR',
      description: 'Work out the average price you paid per share over several purchases, with fees, the total cost and, at today’s price, your gain or loss on the position.',
      h1: 'Stock average calculator',
      intro: 'Add one row for each purchase with the shares and the price, and the fee if you paid one. Enter the current price to see the position’s gain or loss.',
      inputs: [
        f('lots', 'list', {
          label: 'Purchases', minItems: 1, maxItems: 50,
          default: [{ shares: 100, price: 50, fee: 0 }, { shares: 50, price: 40, fee: 0 }, { shares: 50, price: 30, fee: 0 }],
          item: [
            f('shares', 'number', { label: 'Shares', exclusiveMin: 0, max: 1e10, step: 0.0001 }),
            f('price', 'number', { label: 'Price per share', min: 0, max: 1e9, step: 0.0001 }),
            f('fee', 'number', { label: 'Fee', default: 0, min: 0, max: BZ_MONEY_MAX }),
          ],
        }),
        f('currentPrice', 'number', { label: 'Current price per share (optional)', default: 45, min: 0, max: 1e9, step: 0.0001, hint: '0 = skip the gain or loss' }),
        currency(),
      ],
      output: {
        headline: { path: 'average', format: 'money4', label: 'Average cost per share' },
        stats: [n3('shares', 'Shares held'), money('cost', 'Total cost'), int('lots', 'Purchases'), money('value', 'Value at the current price'), { path: 'gain', format: 'moneySigned', label: 'Gain or loss' }, { path: 'gainPct', format: 'pctSigned', label: 'Gain or loss on cost' }],
        table: { path: 'rows', columns: [{ path: 'lot', label: 'Purchase', format: 'int' }, { path: 'shares', label: 'Shares', format: 'num3' }, { path: 'price', label: 'Price', format: 'money4' }, { path: 'cost', label: 'Cost', format: 'money' }, { path: 'runningAverage', label: 'Average so far', format: 'money4' }] },
      },
      answer: 'The average cost is the total paid divided by the shares bought, not the average of the prices. 100 shares at 50, 50 at 40 and 50 at 30 cost 5,000 + 2,000 + 1,500 = 8,500 for 200 shares, an average of 42.50 (the plain average of the three prices would be 40). At 45 the position is worth 9,000, a gain of 500 or 5.88%.',
      method: [
        'Average cost = (sum of shares x price + fees) / total shares. Each row of the table shows the average after that purchase.',
        'Value = shares x current price; gain = value - total cost; gain on cost = gain / total cost x 100.',
      ],
      limits: [
        'Sales are not subtracted: enter only the purchases you still hold. Tax rules on cost basis after partial sales differ by country.',
        'Dividends reinvested count as purchases; stock splits must be entered with the adjusted shares and prices.',
      ],
      examples: [
        { id: 'average-down', title: 'Buying more at 40 and 30 after 50', input: { lots: [{ shares: 100, price: 50, fee: 0 }, { shares: 50, price: 40, fee: 0 }, { shares: 50, price: 30, fee: 0 }], currentPrice: 45 } },
        { id: 'monthly', title: 'Four monthly buys with a 1 fee each', input: { lots: [{ shares: 10, price: 98, fee: 1 }, { shares: 10, price: 104, fee: 1 }, { shares: 10, price: 95, fee: 1 }, { shares: 10, price: 101, fee: 1 }], currentPrice: 110 } },
        { id: 'two', title: 'Two buys, no current price', input: { lots: [{ shares: 30, price: 12.5, fee: 0 }, { shares: 70, price: 9.8, fee: 0 }], currentPrice: 0 } },
      ],
      related: ['stock-profit-calculator', 'average-calculator', 'dividend-yield-calculator', 'moving-average-calculator'],
    },
    // ---- 9. PVIFA ------------------------------------------------------------------------------
    {
      ...FINANCE, id: 'BZ009', slug: 'pvifa-calculator', fn: 'bzPvifa', sources: [OS_ANNUITY],
      name: 'PVIFA Calculator', line: 'Present value interest factor of an annuity, and FVIFA',
      title: 'PVIFA Calculator: Present Value Annuity Factor | LIVDAR',
      description: 'Work out the present value interest factor of an annuity (PVIFA) for a rate and number of periods, with FVIFA, PVIF, FVIF and the annuity due versions.',
      h1: 'PVIFA calculator',
      intro: 'Enter the interest rate per period and the number of periods. Add a payment to turn the factor into a present value, and pick when the payments fall.',
      inputs: [
        f('ratePct', 'number', { label: 'Rate per period', suffix: '%', default: 5, min: 0, max: 50, step: 0.001 }),
        f('periods', 'integer', { label: 'Number of periods (n)', default: 10, min: 1, max: 600 }),
        f('timing', 'select', { label: 'Payments at', default: 'end', options: opts([['end', 'End of each period (ordinary annuity)'], ['begin', 'Start of each period (annuity due)']]) }),
        amount('payment', 'Payment per period (optional)', 1000, { hint: '0 = factors only' }),
        currency(),
      ],
      output: {
        headline: n3('pvifa', 'PVIFA'),
        stats: [n3('fvifa', 'FVIFA'), n3('pvif', 'PVIF (one sum, 1 / (1 + r)^n)'), n3('fvif', 'FVIF (one sum, (1 + r)^n)'), money('pv', 'Present value of the payments'), money('fv', 'Future value of the payments')],
        table: { path: 'rows', columns: [{ path: 'ratePct', label: 'Rate (%)', format: 'num2' }, { path: 'pvifa', label: 'PVIFA', format: 'num3' }, { path: 'fvifa', label: 'FVIFA', format: 'num3' }] },
      },
      answer: 'PVIFA = (1 - (1 + r)^-n) / r. At 5% for 10 periods it is (1 - 1.05^-10) / 0.05 = 7.7217, so 10 payments of 1,000 at the end of each period are worth 7,721.73 today. Paid at the start of each period (an annuity due) the factor is 7.7217 x 1.05 = 8.1078. FVIFA at 5% for 10 periods is 12.5779.',
      method: [
        'PVIFA = (1 - (1 + r)^-n) / r; FVIFA = ((1 + r)^n - 1) / r; PVIF = (1 + r)^-n; FVIF = (1 + r)^n. At r = 0, PVIFA = FVIFA = n.',
        'Annuity due: multiply PVIFA and FVIFA by (1 + r). Present value = payment x PVIFA; future value = payment x FVIFA.',
      ],
      limits: [
        'The rate and the payments must use the same period: for monthly payments, divide a yearly rate by 12 and count months.',
        'Assumes equal payments and a constant rate; factor tables in textbooks are rounded to 3 or 4 decimals.',
      ],
      examples: [
        { id: 'textbook', title: '5% for 10 periods, 1,000 a period', input: { ratePct: 5, periods: 10, timing: 'end', payment: 1000 } },
        { id: 'due', title: 'Annuity due, 5% for 10 periods', input: { ratePct: 5, periods: 10, timing: 'begin', payment: 1000 } },
        { id: 'monthly', title: '0.5% a month for 60 months', input: { ratePct: 0.5, periods: 60, timing: 'end', payment: 500 } },
      ],
      related: ['present-value-calculator', 'annuity-calculator', 'compound-interest-calculator'],
    },
    // ---- 10. EBIT -------------------------------------------------------------------------------
    {
      ...FINANCE, id: 'BZ010', slug: 'ebit-calculator', fn: 'bzEbit', sources: [OS_FIN],
      name: 'EBIT Calculator', line: 'EBIT, EBITDA and margins from an income statement',
      title: 'EBIT Calculator: Operating Income, EBITDA and Margins | LIVDAR',
      description: 'Work out EBIT (earnings before interest and taxes) and EBITDA from revenue and costs, with gross profit, net income and each margin, plus a check from net income.',
      h1: 'EBIT calculator',
      intro: 'Enter the figures of one income statement period. Operating expenses here leave out depreciation and amortization, which have their own field.',
      inputs: [
        amount('revenue', 'Revenue (sales)', 1000000),
        amount('cogs', 'Cost of goods sold', 600000),
        amount('opex', 'Operating expenses, without depreciation', 200000, { hint: 'Salaries, rent, marketing, admin' }),
        amount('da', 'Depreciation and amortization', 50000),
        amount('interest', 'Interest expense', 20000),
        amount('tax', 'Income tax', 30000),
        amount('otherIncome', 'Other non operating income (optional)', 0, { min: -BZ_MONEY_MAX, hint: 'Investment income or one off gains; a loss is negative' }),
        currency(),
      ],
      output: {
        headline: { path: 'ebit', format: 'moneySigned', label: 'EBIT (operating income)' },
        stats: [pct('ebitMarginPct', 'EBIT margin'), { path: 'ebitda', format: 'moneySigned', label: 'EBITDA' }, pct('ebitdaMarginPct', 'EBITDA margin'), { path: 'gross', format: 'moneySigned', label: 'Gross profit' }, pct('grossMarginPct', 'Gross margin'), { path: 'ebt', format: 'moneySigned', label: 'Earnings before tax' }, { path: 'net', format: 'moneySigned', label: 'Net income' }, pct('netMarginPct', 'Net margin'), txt('check', 'Check from net income')],
      },
      answer: 'EBIT is revenue minus the cost of goods sold, operating expenses and depreciation. With 1,000,000 of revenue, 600,000 of cost of goods, 200,000 of operating expenses and 50,000 of depreciation, EBIT is 150,000, a 15% margin, and EBITDA is 200,000. After 20,000 of interest and 30,000 of tax, net income is 100,000; adding the interest and tax back gives EBIT again.',
      method: [
        'Gross profit = revenue - cost of goods sold. EBITDA = gross profit - operating expenses. EBIT = EBITDA - depreciation and amortization.',
        'Earnings before tax = EBIT + other income - interest; net income = earnings before tax - income tax. From the bottom: EBIT = net income + interest + tax - other income.',
      ],
      limits: [
        'Companies classify some items differently (leases, one off charges, other income); compare EBIT only between statements built the same way.',
        'EBITDA is not a cash flow: it leaves out capital spending, changes in working capital and taxes.',
      ],
      examples: [
        { id: 'company', title: '1,000,000 revenue, 15% EBIT margin', input: { revenue: 1000000, cogs: 600000, opex: 200000, da: 50000, interest: 20000, tax: 30000, otherIncome: 0 } },
        { id: 'service', title: 'Service business with no cost of goods', input: { revenue: 480000, cogs: 0, opex: 390000, da: 12000, interest: 4000, tax: 17000, otherIncome: 0 } },
        { id: 'loss', title: 'An operating loss', input: { revenue: 250000, cogs: 180000, opex: 90000, da: 15000, interest: 8000, tax: 0, otherIncome: 2000 } },
      ],
      related: ['margin-calculator', 'break-even-calculator', 'financial-ratios-calculator'],
    },
    // ---- 11. Financial ratios ------------------------------------------------------------------------
    {
      ...FINANCE, id: 'BZ011', slug: 'financial-ratios-calculator', fn: 'bzRatios', sources: [OS_LIQ, OS_SOLV, OS_EFF, OS_PROF],
      name: 'Financial Ratios Calculator', line: 'Liquidity, leverage, efficiency and profitability ratios',
      title: 'Financial Ratios Calculator: Liquidity, Debt and ROE | LIVDAR',
      description: 'Work out the main financial ratios from a balance sheet and an income statement: current and quick ratio, debt to equity, interest coverage, margins, ROA and ROE.',
      h1: 'Financial ratios calculator',
      intro: 'Enter the balance sheet totals and the income statement figures for the same company and year. Equity is worked out as total assets minus total liabilities.',
      inputs: [
        amount('currentAssets', 'Current assets', 500000, { crossCheck: true }),
        amount('inventory', 'Inventory', 150000, { crossCheck: true }),
        amount('cash', 'Cash and equivalents', 100000, { crossCheck: true }),
        amount('currentLiabilities', 'Current liabilities', 250000),
        amount('totalAssets', 'Total assets', 2000000),
        amount('totalLiabilities', 'Total liabilities', 1200000),
        amount('revenue', 'Revenue', 3000000),
        amount('cogs', 'Cost of goods sold', 1800000),
        amount('ebit', 'Operating income (EBIT)', 400000),
        amount('interest', 'Interest expense', 50000),
        amount('netIncome', 'Net income', 240000, { min: -BZ_MONEY_MAX }),
        currency(),
      ],
      output: {
        headline: n2('currentRatio', 'Current ratio'),
        stats: [n2('quickRatio', 'Quick ratio'), n2('cashRatio', 'Cash ratio'), { path: 'workingCapital', format: 'moneySigned', label: 'Working capital' }, { path: 'equity', format: 'moneySigned', label: 'Equity (assets - liabilities)' },
          n2('debtToEquity', 'Debt to equity'), pct('debtRatioPct', 'Debt ratio'), n2('equityMultiplier', 'Equity multiplier'), n2('interestCoverage', 'Interest coverage (times)'),
          pct('grossMarginPct', 'Gross margin'), pct('operatingMarginPct', 'Operating margin'), pct('netMarginPct', 'Net margin'), pct('roaPct', 'Return on assets (ROA)'), pct('roePct', 'Return on equity (ROE)'),
          n2('assetTurnover', 'Asset turnover'), n2('inventoryTurnover', 'Inventory turnover')],
      },
      answer: 'With 500,000 of current assets (150,000 of it inventory) against 250,000 of current liabilities, the current ratio is 2.00 and the quick ratio 1.40. Liabilities of 1,200,000 on 2,000,000 of assets leave 800,000 of equity: debt to equity 1.50. Net income of 240,000 on 3,000,000 of revenue is an 8% margin, ROA is 12% and ROE 30%, which is 8% x 1.5 turnover x 2.5 equity multiplier.',
      method: [
        'Liquidity: current ratio = current assets / current liabilities; quick ratio = (current assets - inventory) / current liabilities; cash ratio = cash / current liabilities.',
        'Solvency: debt to equity = total liabilities / equity; debt ratio = total liabilities / total assets; interest coverage = EBIT / interest expense.',
        'Profitability and efficiency: margins = profit / revenue; ROA = net income / total assets; ROE = net income / equity = net margin x asset turnover x equity multiplier (DuPont).',
      ],
      limits: [
        'Ratios mean most when compared with the same company over time or with companies in the same industry; there is no single good value.',
        'Year end figures can differ from the average over the year; a ratio with a zero or negative denominator is left blank.',
      ],
      examples: [
        { id: 'company', title: 'A trading company', input: { currentAssets: 500000, inventory: 150000, cash: 100000, currentLiabilities: 250000, totalAssets: 2000000, totalLiabilities: 1200000, revenue: 3000000, cogs: 1800000, ebit: 400000, interest: 50000, netIncome: 240000 } },
        { id: 'tight', title: 'Tight liquidity, high debt', input: { currentAssets: 180000, inventory: 120000, cash: 15000, currentLiabilities: 200000, totalAssets: 900000, totalLiabilities: 750000, revenue: 1100000, cogs: 800000, ebit: 60000, interest: 40000, netIncome: 12000 } },
        { id: 'software', title: 'No inventory, no debt', input: { currentAssets: 800000, inventory: 0, cash: 600000, currentLiabilities: 200000, totalAssets: 1000000, totalLiabilities: 250000, revenue: 1500000, cogs: 300000, ebit: 350000, interest: 0, netIncome: 270000 } },
      ],
      related: ['ebit-calculator', 'debt-to-income-ratio-calculator', 'margin-calculator'],
    },
    // ---- 12. GDP ------------------------------------------------------------------------------------
    {
      ...FINANCE, id: 'BZ012', slug: 'gdp-calculator', fn: 'bzGdp', sources: [OS_GDP, BEA_PRIMER],
      name: 'GDP Calculator', line: 'Expenditure approach: C + I + G + (X - M)',
      title: 'GDP Calculator: Expenditure Approach C + I + G + (X - M) | LIVDAR',
      description: 'Work out gross domestic product with the expenditure approach from consumption, investment, government purchases, exports and imports, with shares and GDP per person.',
      h1: 'GDP calculator (expenditure approach)',
      intro: 'Enter the five components for the same year, in the same currency and the same unit (for example billions). Add the population, in the matching unit, for GDP per person.',
      inputs: [
        f('consumption', 'number', { label: 'Consumption (C)', default: 14000, min: 0, max: 1e15, hint: 'Household spending on goods and services' }),
        f('investment', 'number', { label: 'Investment (I)', default: 4000, min: -1e15, max: 1e15, hint: 'Business investment, new homes and the change in inventories' }),
        f('government', 'number', { label: 'Government purchases (G)', default: 3500, min: 0, max: 1e15, hint: 'Without transfer payments such as pensions' }),
        f('exports', 'number', { label: 'Exports (X)', default: 2500, min: 0, max: 1e15 }),
        f('imports', 'number', { label: 'Imports (M)', default: 3000, min: 0, max: 1e15 }),
        f('population', 'number', { label: 'Population (optional)', default: 330, min: 0, max: 1e10, hint: 'In the matching unit: billions of money and millions of people give thousands per person. 0 = skip' }),
        currency(),
      ],
      output: {
        headline: { path: 'gdp', format: 'moneySigned', label: 'GDP (in the unit you used)' },
        stats: [{ path: 'netExports', format: 'moneySigned', label: 'Net exports (X - M)' }, pct('consumptionPct', 'Consumption share'), pct('investmentPct', 'Investment share'), pct('governmentPct', 'Government share'), { path: 'netExportsPct', format: 'pctSigned', label: 'Net exports share' }, pct('tradePct', 'Exports plus imports, share of GDP'), money('perCapita', 'GDP per person (unit ratio)')],
        table: { path: 'rows', columns: [{ path: 'part', label: 'Component', format: 'text' }, { path: 'amount', label: 'Amount', format: 'moneySigned' }, { path: 'sharePct', label: 'Share of GDP (%)', format: 'num2' }] },
      },
      answer: 'With the expenditure approach GDP = C + I + G + (X - M). Consumption of 14,000, investment of 4,000, government purchases of 3,500, exports of 2,500 and imports of 3,000 (all in billions) give 14,000 + 4,000 + 3,500 + (2,500 - 3,000) = 21,000 billion. Consumption is 66.67% of it, and the trade deficit of 500 takes 2.38% off.',
      method: [
        'GDP = consumption + investment + government purchases + exports - imports. Imports are subtracted because C, I and G already include spending on foreign goods.',
        'Each share = component / GDP x 100. GDP per person = GDP / population, in the ratio of the units you used.',
      ],
      limits: [
        'Use one source and one period for every figure: official statistics (for example the national accounts) are revised, and nominal and real (inflation adjusted) figures must not be mixed.',
        'Transfer payments, second hand goods and purely financial transactions are not part of GDP.',
      ],
      examples: [
        { id: 'country', title: 'C 14,000, I 4,000, G 3,500, X 2,500, M 3,000 (billions)', input: { consumption: 14000, investment: 4000, government: 3500, exports: 2500, imports: 3000, population: 330 } },
        { id: 'surplus', title: 'An export surplus economy', input: { consumption: 2000, investment: 900, government: 800, exports: 1600, imports: 1300, population: 84 } },
        { id: 'class', title: 'Textbook exercise, no population', input: { consumption: 500, investment: 150, government: 200, exports: 80, imports: 100, population: 0 } },
      ],
      related: ['inflation-calculator', 'percentage-calculator', 'average-calculator'],
    },
    // ---- 13. WACC ------------------------------------------------------------------------------------
    {
      ...FINANCE, id: 'BZ013', slug: 'wacc-calculator', fn: 'bzWacc', sources: [OS_FIN],
      name: 'WACC Calculator', line: 'Weighted average cost of capital with the tax shield',
      title: 'WACC Calculator: Weighted Average Cost of Capital | LIVDAR',
      description: 'Work out the weighted average cost of capital from the value of equity, debt and preferred stock, their costs and the tax rate, with each weight and the debt tax shield.',
      h1: 'WACC calculator',
      intro: 'Enter the market value of equity and debt (and preferred stock if any), the cost of each and the tax rate on profits.',
      inputs: [
        amount('equity', 'Value of equity (E)', 600),
        amount('debt', 'Value of debt (D)', 400),
        amount('preferred', 'Value of preferred stock (P, optional)', 0),
        f('costEquityPct', 'number', { label: 'Cost of equity (Re)', suffix: '%', default: 10, min: 0, max: 100, step: 0.01, hint: 'The return shareholders require, for example from CAPM' }),
        f('costDebtPct', 'number', { label: 'Cost of debt before tax (Rd)', suffix: '%', default: 6, min: 0, max: 100, step: 0.01 }),
        f('costPreferredPct', 'number', { label: 'Cost of preferred stock (Rp)', suffix: '%', default: 0, min: 0, max: 100, step: 0.01 }),
        f('taxPct', 'number', { label: 'Tax rate (T)', suffix: '%', default: 25, min: 0, max: 100, step: 0.1 }),
        currency(),
      ],
      output: {
        headline: pct('waccPct', 'WACC'),
        stats: [pct('weightEquityPct', 'Weight of equity'), pct('weightDebtPct', 'Weight of debt'), pct('weightPreferredPct', 'Weight of preferred stock'), pct('afterTaxDebtPct', 'Cost of debt after tax'), pct('equityPartPct', 'Equity part'), pct('debtPartPct', 'Debt part'), pct('preferredPartPct', 'Preferred part'), pct('taxShieldPct', 'Lowered by the tax shield'), money('total', 'Total capital (V)')],
      },
      answer: 'WACC = E/V x Re + D/V x Rd x (1 - T). With 600 of equity at 10% and 400 of debt at 6% and a 25% tax rate, the weights are 60% and 40%, debt costs 6% x 0.75 = 4.5% after tax, and WACC = 0.6 x 10% + 0.4 x 4.5% = 6% + 1.8% = 7.8%. Without the tax deduction it would be 8.4%.',
      method: [
        'V = E + D + P. WACC = E/V x Re + D/V x Rd x (1 - T) + P/V x Rp.',
        'Interest is tax deductible, so debt costs Rd x (1 - T) after tax; the tax shield lowers WACC by D/V x Rd x T.',
      ],
      limits: [
        'Use market values and current costs where you can; book values and old coupon rates can give a misleading WACC.',
        'The cost of equity is an estimate (CAPM, dividend growth): small changes to it move WACC a lot. Interest deductibility limits differ by country.',
      ],
      examples: [
        { id: 'textbook', title: '60% equity at 10%, 40% debt at 6%, 25% tax', input: { equity: 600, debt: 400, preferred: 0, costEquityPct: 10, costDebtPct: 6, costPreferredPct: 0, taxPct: 25 } },
        { id: 'preferred', title: 'With preferred stock', input: { equity: 5000, debt: 3000, preferred: 1000, costEquityPct: 11, costDebtPct: 5.5, costPreferredPct: 7, taxPct: 21 } },
        { id: 'all-equity', title: 'No debt', input: { equity: 1000, debt: 0, preferred: 0, costEquityPct: 9, costDebtPct: 0, costPreferredPct: 0, taxPct: 25 } },
      ],
      related: ['present-value-calculator', 'roi-calculator', 'interest-rate-calculator'],
    },
    // ---- 14. Moving average ----------------------------------------------------------------------------
    {
      ...FINANCE, id: 'BZ014', slug: 'moving-average-calculator', fn: 'bzMovingAverage', sources: [NIST_SMA, NIST_EXP],
      name: 'Moving Average Calculator', line: 'Simple and exponential moving average of a list',
      title: 'Moving Average Calculator: Simple (SMA) and EMA | LIVDAR',
      description: 'Work out the simple and the exponential moving average of a list of prices or values for a window you choose, with every average in a table and the latest value.',
      h1: 'Moving average calculator',
      intro: 'Paste the values in time order, oldest first, separated by spaces, commas or new lines, and choose how many values each average covers.',
      inputs: [
        f('numbers', 'text', { label: 'Values, oldest first', default: '22, 24, 23, 26, 28, 27, 29, 31', maxLength: 5000, hint: 'Closing prices, sales or temperatures; use ; between numbers written with a decimal comma' }),
        f('window', 'integer', { label: 'Window (values per average)', default: 4, min: 2, max: 200, crossCheck: true, hint: 'At most the number of values' }),
      ],
      output: {
        headline: n3('sma', 'Latest simple moving average (SMA)'),
        stats: [n3('ema', 'Latest exponential moving average (EMA)'), n3('latest', 'Latest value'), txt('trend', 'Latest value against the SMA'), int('count', 'Values'), int('averages', 'Averages worked out'), n3('alpha', 'EMA smoothing factor')],
        chart: { label: 'Values with the SMA and the EMA', path: 'points', kind: 'line', x: { path: 'n', label: 'Value no.', format: 'int' }, y: { zero: false }, series: [{ path: 'value', label: 'Value', format: 'num3' }, { path: 'sma', label: 'SMA', format: 'num3' }, { path: 'ema', label: 'EMA', format: 'num3' }] },
        table: { path: 'rows', columns: [{ path: 'n', label: 'No.', format: 'int' }, { path: 'value', label: 'Value', format: 'text' }, { path: 'sma', label: 'SMA', format: 'text' }, { path: 'ema', label: 'EMA', format: 'text' }] },
      },
      answer: 'A simple moving average is the mean of the last n values; an exponential one weights recent values more. For 22, 24, 23, 26, 28, 27, 29, 31 with a window of 4 the last SMA is (28 + 27 + 29 + 31) / 4 = 28.75. The EMA uses the factor 2 / (4 + 1) = 0.4, starts from the first SMA of 23.75 and ends at 28.745.',
      method: [
        'SMA at a point = the sum of the last n values / n, from the n-th value onwards.',
        'EMA = α x value + (1 - α) x previous EMA, with α = 2 / (n + 1), which gives the EMA the same average age of data as an n value SMA. It starts from the first SMA.',
        'The chart draws the values in the order entered with both averages over them, from the n-th value, so you can see how far each average lags behind.',
      ],
      limits: [
        'Moving averages lag behind the data: they describe the past and do not predict prices.',
        'Charting platforms may start the EMA differently (from the first value), so their first EMA values can differ slightly; up to 1,000 values.',
      ],
      examples: [
        { id: 'prices', title: 'Eight closing prices, window 4', input: { numbers: '22, 24, 23, 26, 28, 27, 29, 31', window: 4 } },
        { id: 'sales', title: 'Monthly sales, 3 month average', input: { numbers: '120 135 128 150 162 158 171 169 180 176 190 205', window: 3 } },
        { id: 'temps', title: 'Daily temperatures, 7 day average', input: { numbers: '14 16 15 13 12 15 17 18 19 17 16 18 20 21', window: 7 } },
      ],
      related: ['average-calculator', 'mean-median-mode-calculator', 'standard-deviation-calculator'],
    },
    // ---- 15. Price elasticity -----------------------------------------------------------------------------
    {
      ...BASE, category: 'work', family: 'bizcalc', id: 'BZ015', slug: 'elasticity-calculator', fn: 'bzElasticity', sources: [OS_ELAST],
      name: 'Price Elasticity of Demand Calculator', line: 'Midpoint method, with the effect on revenue',
      title: 'Price Elasticity of Demand Calculator (Midpoint) | LIVDAR',
      description: 'Work out the price elasticity of demand from two prices and the quantities sold at each (midpoint method): elastic, inelastic or unit elastic, and the revenue effect.',
      h1: 'Price elasticity of demand calculator',
      intro: 'Enter the starting price and quantity, then the new price and the quantity at that price. The midpoint method gives the same answer whichever way the price moved.',
      inputs: [
        f('p1', 'number', { label: 'Starting price', default: 10, exclusiveMin: 0, max: 1e12, step: 0.01 }),
        f('q1', 'number', { label: 'Quantity at the starting price', default: 100, min: 0, max: 1e15 }),
        f('p2', 'number', { label: 'New price', default: 12, exclusiveMin: 0, max: 1e12, step: 0.01, crossCheck: true, hint: 'Must differ from the starting price' }),
        f('q2', 'number', { label: 'Quantity at the new price', default: 80, min: 0, max: 1e15 }),
      ],
      output: {
        headline: n3('elasticity', 'Price elasticity of demand'),
        stats: [txt('kind', 'Demand is'), { path: 'qChangePct', format: 'pctSigned', label: 'Change in quantity (midpoint)' }, { path: 'pChangePct', format: 'pctSigned', label: 'Change in price (midpoint)' }, n3('absolute', 'Size of the elasticity'), n2('revenue1', 'Revenue before (price x quantity)'), n2('revenue2', 'Revenue after'), txt('revenueEffect', 'Effect of the price change on revenue'), txt('working', 'Working')],
      },
      answer: 'With the midpoint method each change is divided by the average of the two values. A price rise from 10 to 12 that cuts sales from 100 to 80 changes the quantity by -20 / 90 = -22.22% and the price by 2 / 11 = 18.18%, so the elasticity is -22.22 / 18.18 = -1.22. That is elastic: revenue falls from 1,000 to 960.',
      method: [
        '% change in quantity = (Q2 - Q1) / ((Q1 + Q2) / 2) x 100; % change in price = (P2 - P1) / ((P1 + P2) / 2) x 100.',
        'Elasticity = % change in quantity / % change in price. Its size above 1 is elastic, below 1 inelastic, exactly 1 unit elastic. With elastic demand a price rise lowers revenue; with inelastic demand it raises it.',
      ],
      limits: [
        'Assumes nothing else changed between the two observations (income, competitors’ prices, the season); real data mixes these effects.',
        'The arc elasticity describes the stretch between two points, not the elasticity at a single price.',
      ],
      examples: [
        { id: 'elastic', title: 'Price 10 to 12, quantity 100 to 80', input: { p1: 10, q1: 100, p2: 12, q2: 80 } },
        { id: 'inelastic', title: 'Price 2 to 2.50, quantity 1,000 to 950', input: { p1: 2, q1: 1000, p2: 2.5, q2: 950 } },
        { id: 'cut', title: 'Price cut 50 to 40, quantity 200 to 260', input: { p1: 50, q1: 200, p2: 40, q2: 260 } },
      ],
      related: ['percentage-calculator', 'break-even-calculator', 'margin-calculator', 'gdp-calculator'],
    },
    // ---- 16. Winning percentage -----------------------------------------------------------------------------
    {
      ...EVERY, id: 'BZ016', slug: 'winning-percentage-calculator', fn: 'bzWinningPct', sources: [MLB_WPCT, NFL_TIES, MLB_GB],
      name: 'Winning Percentage Calculator', line: 'Win percentage with ties, and games behind',
      title: 'Winning Percentage Calculator with Ties and Games Behind | LIVDAR',
      description: 'Work out a team’s winning percentage from wins, losses and ties (ties as half a win or left out), written .600 style, plus games behind the leader.',
      h1: 'Winning percentage calculator',
      intro: 'Enter the wins, losses and ties. Add the leader’s record to see how many games behind the team is.',
      inputs: [
        f('wins', 'integer', { label: 'Wins', default: 10, min: 0, max: 100000 }),
        f('losses', 'integer', { label: 'Losses', default: 6, min: 0, max: 100000 }),
        f('ties', 'integer', { label: 'Ties', default: 1, min: 0, max: 100000 }),
        f('tieMode', 'select', { label: 'Count ties as', default: 'half', options: opts([['half', 'Half a win and half a loss (NFL, most leagues)'], ['ignore', 'Left out (wins / (wins + losses))']]) }),
        f('leaderWins', 'integer', { label: 'Leader’s wins (optional)', default: 12, min: 0, max: 100000, hint: '0 and 0 = skip games behind' }),
        f('leaderLosses', 'integer', { label: 'Leader’s losses (optional)', default: 5, min: 0, max: 100000 }),
      ],
      output: {
        headline: txt('decimal', 'Winning percentage'),
        stats: [pct('pct', 'As a percentage'), txt('record', 'Record'), int('games', 'Games played'), n2('gamesBehind', 'Games behind the leader'), int('winsFor600', 'More wins in a row to reach .600')],
      },
      answer: 'Winning percentage = wins / games, with a tie counted as half a win. A 10-6-1 record gives (10 + 0.5) / 17 = .618, or 61.76%. A team at 10-6 behind a 12-5 leader is ((12 - 10) + (6 - 5)) / 2 = 1.5 games behind. A 95-67 baseball season is 95 / 162 = .586.',
      method: [
        'With ties as half: (wins + ties / 2) / (wins + losses + ties). With ties left out: wins / (wins + losses). Shown to three decimals without the leading zero, as in the standings.',
        'Games behind = ((leader’s wins - team’s wins) + (team’s losses - leader’s losses)) / 2.',
      ],
      limits: [
        'Leagues differ: some give points for ties or overtime losses instead; check the rules of your league.',
        'Games behind compares two records only; tiebreakers decide places when percentages are equal.',
      ],
      examples: [
        { id: 'ties', title: '10 wins, 6 losses, 1 tie', input: { wins: 10, losses: 6, ties: 1, tieMode: 'half', leaderWins: 12, leaderLosses: 5 } },
        { id: 'baseball', title: '95-67 season', input: { wins: 95, losses: 67, ties: 0, tieMode: 'half', leaderWins: 0, leaderLosses: 0 } },
        { id: 'ignore', title: '8-4-2, ties left out', input: { wins: 8, losses: 4, ties: 2, tieMode: 'ignore', leaderWins: 0, leaderLosses: 0 } },
      ],
      related: ['percentage-calculator', 'batting-average-calculator', 'ratio-calculator'],
    },
    // ---- 17. Batting average ---------------------------------------------------------------------------------
    {
      ...EVERY, id: 'BZ017', slug: 'batting-average-calculator', fn: 'bzBatting', sources: [MLB_AVG, MLB_OBP, MLB_SLG, MLB_OPS],
      name: 'Batting Average Calculator', line: 'AVG, OBP, SLG and OPS from a stat line',
      title: 'Batting Average Calculator: AVG, OBP, SLG and OPS | LIVDAR',
      description: 'Work out a baseball or softball batting average from hits and at bats, plus on base percentage, slugging percentage, OPS and isolated power from the full stat line.',
      h1: 'Batting average calculator',
      intro: 'Enter at bats and hits for the batting average. Add doubles, triples, home runs, walks, hit by pitch and sacrifice flies for OBP, slugging and OPS.',
      inputs: [
        f('atBats', 'integer', { label: 'At bats (AB)', default: 500, min: 1, max: 100000 }),
        f('hits', 'integer', { label: 'Hits (H)', default: 150, min: 0, max: 100000, crossCheck: true }),
        f('doubles', 'integer', { label: 'Doubles (2B)', default: 30, min: 0, max: 100000, crossCheck: true }),
        f('triples', 'integer', { label: 'Triples (3B)', default: 5, min: 0, max: 100000, crossCheck: true }),
        f('homeRuns', 'integer', { label: 'Home runs (HR)', default: 20, min: 0, max: 100000, crossCheck: true }),
        f('walks', 'integer', { label: 'Walks (BB)', default: 60, min: 0, max: 100000 }),
        f('hitByPitch', 'integer', { label: 'Hit by pitch (HBP)', default: 5, min: 0, max: 100000 }),
        f('sacFlies', 'integer', { label: 'Sacrifice flies (SF)', default: 5, min: 0, max: 100000 }),
      ],
      output: {
        headline: txt('avgText', 'Batting average (AVG)'),
        stats: [txt('obpText', 'On base percentage (OBP)'), txt('slgText', 'Slugging percentage (SLG)'), txt('opsText', 'On base plus slugging (OPS)'), n3('iso', 'Isolated power (SLG - AVG)'), int('totalBases', 'Total bases'), int('singles', 'Singles'), int('plateAppearances', 'AB + BB + HBP + SF')],
      },
      answer: 'Batting average = hits / at bats: 150 hits in 500 at bats is .300. With 60 walks, 5 hit by pitch and 5 sacrifice flies, OBP = (150 + 60 + 5) / (500 + 60 + 5 + 5) = .377. Thirty doubles, 5 triples and 20 home runs make 250 total bases, so SLG = 250 / 500 = .500 and OPS = .877.',
      method: [
        'AVG = H / AB. OBP = (H + BB + HBP) / (AB + BB + HBP + SF).',
        'Total bases = singles + 2 x doubles + 3 x triples + 4 x home runs, with singles = H - 2B - 3B - HR. SLG = total bases / AB; OPS = OBP + SLG; isolated power = SLG - AVG.',
      ],
      limits: [
        'Walks, hit by pitch, sacrifices and catcher interference are not at bats; enter at bats as the scorebook counts them.',
        'Rate stats from few at bats swing a lot; leagues set a minimum of plate appearances for batting titles.',
      ],
      examples: [
        { id: 'season', title: '150 hits in 500 at bats, full line', input: { atBats: 500, hits: 150, doubles: 30, triples: 5, homeRuns: 20, walks: 60, hitByPitch: 5, sacFlies: 5 } },
        { id: 'simple', title: '3 for 4 in a game', input: { atBats: 4, hits: 3, doubles: 1, triples: 0, homeRuns: 0, walks: 0, hitByPitch: 0, sacFlies: 0 } },
        { id: 'softball', title: 'Softball season, 42 for 110', input: { atBats: 110, hits: 42, doubles: 9, triples: 2, homeRuns: 3, walks: 14, hitByPitch: 2, sacFlies: 1 } },
      ],
      related: ['winning-percentage-calculator', 'percentage-calculator', 'average-calculator'],
    },
    // ---- 18. Cycling power -----------------------------------------------------------------------------------
    {
      ...EVERY, id: 'BZ018', slug: 'cycling-power-calculator', fn: 'bzCyclingPower', sources: [MARTIN_1998, NIST_G],
      name: 'Cycling Power Calculator', line: 'Watts for a speed, or speed for your watts',
      title: 'Cycling Power Calculator: Watts, Speed, Climbs, Wind | LIVDAR',
      description: 'Work out the power in watts to ride at a speed, or the speed your power gives, from weight, gradient and wind, with rolling, climbing and air drag shown apart.',
      h1: 'Cycling power calculator',
      intro: 'Pick what to find, then enter your weight, the bike’s weight, the gradient and the wind. Rolling resistance, frontal drag area and air density open at typical values you can change.',
      inputs: [
        f('mode', 'select', { label: 'Find', default: 'power', options: opts([['power', 'Power for a speed'], ['speed', 'Speed for a power']]) }),
        f('speedKmh', 'number', { label: 'Speed', suffix: 'km/h', default: 30, min: 1, max: 100, step: 0.1, ...when('mode', 'power') }),
        f('powerW', 'number', { label: 'Power at the pedals', suffix: 'W', default: 250, min: 1, max: 3000, step: 1, ...when('mode', 'speed') }),
        f('riderKg', 'number', { label: 'Rider weight', suffix: 'kg', default: 75, min: 20, max: 250, step: 0.1 }),
        f('bikeKg', 'number', { label: 'Bike and kit weight', suffix: 'kg', default: 9, min: 3, max: 60, step: 0.1 }),
        f('gradePct', 'number', { label: 'Gradient', suffix: '%', default: 0, min: -20, max: 25, step: 0.1, hint: 'Negative downhill' }),
        f('windKmh', 'number', { label: 'Headwind', suffix: 'km/h', default: 0, min: -60, max: 60, step: 0.1, hint: 'Negative for a tailwind' }),
        f('crr', 'number', { label: 'Rolling resistance coefficient (Crr)', default: 0.005, min: 0.001, max: 0.05, step: 0.0001, hint: 'About 0.004 good road tyres, 0.008 or more gravel' }),
        f('cda', 'number', { label: 'Drag area (CdA)', suffix: 'm²', default: 0.32, min: 0.1, max: 1.2, step: 0.001, hint: 'About 0.25 on the drops, 0.4 or more upright' }),
        f('rho', 'number', { label: 'Air density', suffix: 'kg/m³', default: 1.225, min: 0.6, max: 1.5, step: 0.001, hint: '1.225 at sea level and 15 °C; lower when hot or high' }),
        f('efficiencyPct', 'number', { label: 'Drivetrain efficiency', suffix: '%', default: 97.7, min: 80, max: 100, step: 0.1 }),
      ],
      output: {
        headline: n2('headline', 'Result (watts, or km/h)'),
        stats: [n2('powerW', 'Power at the pedals (W)'), n2('wPerKg', 'Watts per kg of rider'), n2('speedKmh', 'Speed (km/h)'), n2('speedMph', 'Speed (mph)'), n2('rollingW', 'Rolling resistance (W)'), n2('gravityW', 'Climbing (W)'), n2('aeroW', 'Air drag (W)'), n2('drivetrainW', 'Lost in the drivetrain (W)'), int('kjPerHour', 'Work in one hour (kJ)')],
        table: { path: 'rows', columns: [{ path: 'speed', label: 'Speed (km/h)', format: 'num1' }, { path: 'power', label: 'Power (W)', format: 'num1' }] },
      },
      answer: 'At 30 km/h on the flat with no wind, a 75 kg rider on a 9 kg bike (Crr 0.005, CdA 0.32 m², air 1.225 kg/m³) needs 34.3 W for rolling and 113.4 W against the air, 151.2 W at the pedals with a 97.7% efficient drivetrain. Up a 5% climb, 250 W gives about 17.6 km/h, with 201 W of it lifting rider and bike.',
      method: [
        'Power at the wheel = v x (m x g x Crr x cos θ + m x g x sin θ) + v x 1/2 x ρ x CdA x (v + headwind)², with m the total mass, g = 9.80665 m/s² and θ = arctan(gradient / 100).',
        'Power at the pedals = wheel power / drivetrain efficiency. For a speed from a power, the equation is solved numerically.',
      ],
      limits: [
        'Steady riding only: accelerating, braking, drafting and changing wind are not included. Crr and CdA vary a lot with tyres, surface, position and clothing, so treat the defaults as typical values.',
        'An estimate from a physics model, not a power meter reading.',
      ],
      examples: [
        { id: 'flat', title: '30 km/h on the flat', input: { mode: 'power', speedKmh: 30, riderKg: 75, bikeKg: 9, gradePct: 0, windKmh: 0 } },
        { id: 'climb', title: '250 W up a 5% climb', input: { mode: 'speed', powerW: 250, riderKg: 75, bikeKg: 9, gradePct: 5, windKmh: 0 } },
        { id: 'wind', title: '25 km/h into a 15 km/h headwind', input: { mode: 'power', speedKmh: 25, riderKg: 68, bikeKg: 8, gradePct: 0, windKmh: 15 } },
      ],
      related: ['cycling-time-calculator', 'bike-gear-ratio-calculator', 'speed-distance-time-calculator'],
    },
    // ---- 19. Cooked rice ----------------------------------------------------------------------------------------
    {
      ...KITCHEN, id: 'BZ019', slug: 'cooked-rice-calculator', fn: 'bzCookedRice', sources: [USA_RICE, MYPLATE, NIST],
      name: 'Cooked Rice Calculator', line: 'Dry rice and water for the cooked rice you need',
      title: 'Cooked Rice Calculator: Dry Rice and Water per Person | LIVDAR',
      description: 'Work out how much dry rice and water to cook for a number of people, or how much cooked rice a cup of dry rice makes, in US cups and millilitres.',
      h1: 'Cooked rice calculator',
      intro: 'Pick whether you start from the people you feed or from the dry rice you have. The yield and the water open at the figures for white long grain rice; check your package for other rice.',
      inputs: [
        f('mode', 'select', { label: 'Start from', default: 'people', options: opts([['people', 'The number of people'], ['dry', 'The dry rice I have']]) }),
        f('people', 'integer', { label: 'People', default: 6, min: 1, max: 1000, ...when('mode', 'people') }),
        f('cookedPerPerson', 'number', { label: 'Cooked rice per person', suffix: 'US cups', default: 1, min: 0.25, max: 4, step: 0.25, hint: '1/2 cup is a side serving; about 1 cup as a main base', ...when('mode', 'people') }),
        f('dryCups', 'number', { label: 'Dry rice', suffix: 'US cups', default: 2, min: 0.25, max: 200, step: 0.25, ...when('mode', 'dry') }),
        f('yieldRatio', 'number', { label: 'Cooked cups from 1 cup of dry rice', default: 3, min: 1, max: 6, step: 0.1 }),
        f('waterRatio', 'number', { label: 'Cups of water for 1 cup of dry rice', default: 2, min: 0.5, max: 6, step: 0.05 }),
      ],
      output: {
        headline: n2('headline', 'Result in US cups (dry rice to cook, or cooked rice you get)'),
        stats: [n2('dryCups', 'Dry rice (US cups)'), n2('waterCups', 'Water (US cups)'), n2('cookedCups', 'Cooked rice (US cups)'), int('dryMl', 'Dry rice (ml)'), int('waterMl', 'Water (ml)'), int('cookedMl', 'Cooked rice (ml)'), int('halfCupServings', 'Half cup servings')],
      },
      answer: 'One cup of dry white rice cooked in 2 cups of water makes about 3 cups of cooked rice. For 6 people at 1 cup of cooked rice each you need 6 / 3 = 2 cups of dry rice and 4 cups of water, about 473 ml of rice and 946 ml of water. Two cups of dry rice give 12 half cup servings.',
      method: [
        'Dry rice = people x cooked rice per person / yield; cooked rice = dry rice x yield; water = dry rice x water ratio.',
        'Millilitres use the US cup of 236.588 ml.',
      ],
      limits: [
        'Brown, wild, basmati, jasmine and short grain rice take different water and give different yields; the package directions come first.',
        'Rice cookers, pressure cookers and the pasta method use other water amounts.',
      ],
      examples: [
        { id: 'dinner', title: 'Dinner for 6, 1 cup each', input: { mode: 'people', people: 6, cookedPerPerson: 1, yieldRatio: 3, waterRatio: 2 } },
        { id: 'dry', title: 'What 2 cups of dry rice make', input: { mode: 'dry', dryCups: 2, yieldRatio: 3, waterRatio: 2 } },
        { id: 'party', title: 'Side dish for 25 people', input: { mode: 'people', people: 25, cookedPerPerson: 0.5, yieldRatio: 3, waterRatio: 2 } },
      ],
      related: ['recipe-scaler', 'grams-to-cups-converter', 'cups-to-ml'],
    },
    // ---- 20. Turkey size -----------------------------------------------------------------------------------------
    {
      ...KITCHEN, id: 'BZ020', slug: 'turkey-size-calculator', fn: 'bzTurkey', sources: [FSIS_TURKEY, FSIS_THAW],
      name: 'Turkey Size Calculator', line: 'How big a turkey to buy, and how long it takes to thaw',
      title: 'Turkey Size Calculator: How Much Turkey per Person | LIVDAR',
      description: 'Work out how big a turkey to buy for your guests (whole, bone in breast or boneless), with extra for leftovers and the thawing time in the fridge or cold water.',
      h1: 'Turkey size calculator',
      intro: 'Enter the number of guests and the kind of turkey. The amount per person opens at the USDA guidance for that kind; add a share for leftovers if you want them.',
      inputs: [
        f('guests', 'integer', { label: 'Guests', default: 12, min: 1, max: 200 }),
        f('kind', 'select', {
          label: 'Kind of turkey', default: 'whole',
          options: opts([['whole', 'Whole bird (1 lb per person)'], ['breast', 'Bone in breast (3/4 lb per person)'], ['boneless', 'Boneless breast (1/2 lb per person)']]),
          presets: { whole: { perPersonLb: 1 }, breast: { perPersonLb: 0.75 }, boneless: { perPersonLb: 0.5 } },
        }),
        f('perPersonLb', 'number', { label: 'Raw weight per person', suffix: 'lb', default: 1, min: 0.25, max: 3, step: 0.05, hint: '1 lb = 0.454 kg' }),
        f('leftoversPct', 'number', { label: 'Extra for leftovers', suffix: '%', default: 0, min: 0, max: 200, step: 5 }),
      ],
      output: {
        headline: q('lb', 'Turkey to buy'),
        stats: [q('kg', 'In kilograms'), int('fridgeDays', 'Days to thaw in the refrigerator (at 4 lb a day)'), int('fridgeDaysShort', 'Days to thaw at 5 lb a day'), n2('coldWaterHours', 'Hours to thaw in cold water')],
      },
      answer: 'The USDA suggests about 1 pound of whole turkey per person, 3/4 pound of bone in breast or 1/2 pound of boneless breast. For 12 guests buy a 12 lb (5.44 kg) whole turkey, or 18 lb with 50% extra for leftovers. A 12 lb bird needs about 3 days in the refrigerator (24 hours for every 4 to 5 pounds) or 6 hours in cold water.',
      method: [
        'Turkey to buy = guests x raw weight per person x (1 + leftovers / 100); 1 lb = 0.45359237 kg.',
        'Refrigerator thawing: 24 hours for every 4 to 5 pounds, rounded up to whole days. Cold water: about 30 minutes a pound, with the water changed every 30 minutes.',
      ],
      limits: [
        'Appetites, side dishes and the size of the bird change what you need: small birds have more bone for their weight.',
        'Roasting times and the safe internal temperature are in the roast cooking time calculator; a turkey thawed in cold water must be cooked at once.',
      ],
      examples: [
        { id: 'twelve', title: '12 guests, whole turkey', input: { guests: 12, kind: 'whole', perPersonLb: 1, leftoversPct: 0 } },
        { id: 'leftovers', title: '12 guests with 50% for leftovers', input: { guests: 12, kind: 'whole', perPersonLb: 1, leftoversPct: 50 } },
        { id: 'breast', title: '6 guests, boneless breast', input: { guests: 6, kind: 'boneless', perPersonLb: 0.5, leftoversPct: 0 } },
      ],
      related: ['roast-cooking-time-calculator', 'recipe-scaler', 'kg-to-lbs'],
    },
    // ---- 21. Dog pregnancy -----------------------------------------------------------------------------------------
    {
      ...PETS, id: 'BZ021', slug: 'dog-pregnancy-calculator', fn: 'bzDogPregnancy', sources: [CONCANNON],
      name: 'Dog Pregnancy Calculator', line: 'Due date and whelping window from the mating or ovulation date',
      title: 'Dog Pregnancy Calculator: Due Date and Whelping Window | LIVDAR',
      description: 'Estimate when a dog is due from the mating date or a vet’s ovulation or LH date: the expected whelping date, the usual window, the days so far and the days to go.',
      h1: 'Dog pregnancy calculator',
      intro: 'Enter the date of the first mating, or the ovulation or LH peak date your vet found from blood tests, and choose which it is. Dates from a vet’s tests give a much narrower window.',
      inputs: [
        f('date', 'date', { label: 'Date', default: '@today+-30' }),
        f('basis', 'select', { label: 'The date is', default: 'mating', options: opts([['mating', 'The first mating (63 days, range 57 to 72)'], ['ovulation', 'Ovulation, from a vet’s test (63 ± 1 days)'], ['lh', 'The LH peak, from a vet’s test (65 ± 1 days)'], ['diestrus', 'The first day of diestrus, from a smear (57 ± 1 days)']]) }),
        f('today', 'date', { label: 'Today', default: '@today', advanced: true }),
      ],
      output: {
        headline: { path: 'due', format: 'isoDate', label: 'Expected whelping date' },
        stats: [{ path: 'from', format: 'isoDate', label: 'Usual window from' }, { path: 'to', format: 'isoDate', label: 'Usual window to' }, { path: 'elapsed', format: 'days', label: 'Days since the date entered' }, { path: 'weeksDays', format: 'weeksDays', label: 'Weeks since the date entered' }, { path: 'toGo', format: 'days', label: 'Days to the expected date' }, txt('status', 'Today is')],
        table: { path: 'rows', columns: [{ path: 'day', label: 'Day', format: 'int' }, { path: 'date', label: 'Date', format: 'isoDate' }] },
      },
      answer: 'Dogs whelp about 63 days after ovulation. From a single mating the window is wider, about 57 to 72 days, because sperm survive for days and the mating date is not the ovulation date. A first mating on 1 November 2026 gives an expected date of 3 January 2027 and a window from 28 December 2026 to 12 January 2027; on 19 December the dog is 48 days along with 15 days to go.',
      method: [
        'Expected date = the date entered + 63 days from a mating or ovulation, + 65 days from the LH peak, + 57 days from the first day of diestrus.',
        'The window is 57 to 72 days from a mating, and ± 1 day from the hormone or smear dates (Concannon, 2011).',
      ],
      limits: [
        PET_LIMIT,
        'It cannot tell whether a dog is pregnant: only a vet can confirm it, by ultrasound or an X ray, and should be called if she is past the window or unwell.',
      ],
      examples: [
        { id: 'mating', title: 'Mated on 1 November 2026', input: { date: '2026-11-01', basis: 'mating', today: '2026-12-19' } },
        { id: 'ovulation', title: 'Ovulation on 1 November 2026 (vet test)', input: { date: '2026-11-01', basis: 'ovulation', today: '2026-12-19' } },
        { id: 'lh', title: 'LH peak on 20 October 2026', input: { date: '2026-10-20', basis: 'lh', today: '2026-12-19' } },
      ],
      related: ['dog-age-calculator', 'dog-calorie-calculator', 'days-between-dates-calculator'],
    },
    // ---- 22. Dog calories ---------------------------------------------------------------------------------------------
    {
      ...PETS, id: 'BZ022', slug: 'dog-calorie-calculator', fn: 'bzDogCalories', sources: [OSU_KCAL],
      name: 'Dog Calorie Calculator', line: 'Daily calories from weight and life stage (RER x factor)',
      title: 'Dog Calorie Calculator: Daily Calories by Weight | LIVDAR',
      description: 'Estimate how many calories a dog needs a day from its weight and life stage with the resting energy requirement (RER) and standard factors, and the cups of food.',
      h1: 'Dog calorie calculator',
      intro: 'Enter the dog’s weight (its ideal weight if it should lose or gain) and pick its life stage. Add the kcal per cup from the food bag to get the amount to feed.',
      inputs: [
        f('weight', 'number', { label: 'Weight', default: 20, min: 0.5, max: 220, step: 0.1 }),
        f('unit', 'select', { label: 'Unit', default: 'kg', options: opts([['kg', 'kg'], ['lb', 'lb']]), presets: { kg: { weight: 20 }, lb: { weight: 44 } } }),
        f('stage', 'select', { label: 'Life stage', default: 'neutered', options: DOG_STAGES }),
        f('kcalPerCup', 'number', { label: 'Food energy (optional)', suffix: 'kcal per cup', default: 350, min: 0, max: 1000, step: 1, hint: 'From the bag label; 0 = skip' }),
      ],
      output: {
        headline: int('kcal', 'Calories a day (kcal)'),
        stats: [int('low', 'Low end of the range (kcal)'), int('high', 'High end of the range (kcal)'), int('rer', 'Resting energy requirement (kcal)'), txt('factor', 'Factor used'), n2('cups', 'Cups of food a day'), n2('kg', 'Weight in kg')],
        table: { path: 'rows', columns: [{ path: 'stage', label: 'Life stage', format: 'text' }, { path: 'kcal', label: 'kcal a day', format: 'int' }] },
      },
      answer: 'A dog’s resting energy requirement is RER = 70 x (weight in kg)^0.75. A 20 kg dog has an RER of 70 x 20^0.75 = 662 kcal; as a neutered adult (1.6 x RER) it needs about 1,059 kcal a day, which is 3.03 cups of a food with 350 kcal per cup. A 10 kg neutered dog needs about 630 kcal.',
      method: [
        'RER = 70 x (body weight in kg)^0.75. Daily energy = RER x the life stage factor; for a range, the middle is shown with both ends.',
        'Factors: neutered adult 1.6, intact adult 1.8, inactive 1.2 to 1.4, weight loss 1.0 and weight gain 1.2 to 1.8 at the target weight, working 2.0 to 5.0, puppy to 4 months 3.0, from 4 months to adult 2.0.',
      ],
      limits: [
        PET_LIMIT,
        'Individual needs can differ by as much as 50% from the estimate: weigh the dog and check its body condition every few weeks and adjust. Treats count towards the total.',
      ],
      examples: [
        { id: 'adult', title: '20 kg neutered adult, 350 kcal per cup', input: { weight: 20, unit: 'kg', stage: 'neutered', kcalPerCup: 350 } },
        { id: 'small', title: '10 kg neutered adult', input: { weight: 10, unit: 'kg', stage: 'neutered', kcalPerCup: 0 } },
        { id: 'puppy', title: '30 lb puppy over 4 months', input: { weight: 30, unit: 'lb', stage: 'puppyOld', kcalPerCup: 400 } },
      ],
      related: ['dog-water-intake-calculator', 'dog-age-calculator', 'pet-crate-size-calculator'],
    },
    // ---- 23. Dog water intake ----------------------------------------------------------------------------------------
    {
      ...PETS, id: 'BZ023', slug: 'dog-water-intake-calculator', fn: 'bzDogWater', sources: [NRC_2006, OSU_KCAL, CORNELL_PUPD],
      name: 'Dog Water Intake Calculator', line: 'How much water a dog needs a day',
      title: 'Dog Water Intake Calculator: How Much Should a Dog Drink | LIVDAR',
      description: 'Estimate how much water a dog needs a day from its weight and life stage, in litres, cups and fl oz, and the level above which drinking is excessive.',
      h1: 'Dog water intake calculator',
      intro: 'Enter the dog’s weight and life stage. The estimate covers water from food and from the bowl together, so a dog on wet food drinks less from the bowl.',
      inputs: [
        f('weight', 'number', { label: 'Weight', default: 20, min: 0.5, max: 220, step: 0.1 }),
        f('unit', 'select', { label: 'Unit', default: 'kg', options: opts([['kg', 'kg'], ['lb', 'lb']]), presets: { kg: { weight: 20 }, lb: { weight: 44 } } }),
        f('stage', 'select', { label: 'Life stage', default: 'neutered', options: DOG_STAGES }),
      ],
      output: {
        headline: int('ml', 'Water a day (ml)'),
        stats: [n2('litres', 'Litres a day'), n2('cups', 'US cups a day'), n2('flOz', 'US fl oz a day'), n2('mlPerKg', 'ml per kg a day'), int('limitMl', 'Ask a vet if a resting dog drinks over (100 ml per kg, ml a day)'), n2('kg', 'Weight in kg')],
      },
      answer: 'A dog needs roughly 1 ml of water for each kcal it burns. A 20 kg neutered adult needs about 70 x 20^0.75 x 1.6 = 1,059 kcal, so about 1,059 ml (1.06 litres, 4.5 US cups) of water a day from food and bowl, about 53 ml per kg. Drinking more than 100 ml per kg, 2,000 ml for this dog, is excessive and worth a vet visit.',
      method: [
        'Water (ml a day) ≈ daily energy needs (kcal) = 70 x (weight in kg)^0.75 x the life stage factor.',
        'Normal intake is about 40 to 60 ml per kg a day; more than 100 ml per kg a day is considered excessive (polydipsia).',
      ],
      limits: [
        PET_LIMIT,
        'Heat, exercise, nursing, salty food and some medicines raise water needs; always leave fresh water out rather than rationing it to this figure.',
      ],
      examples: [
        { id: 'adult', title: '20 kg neutered adult', input: { weight: 20, unit: 'kg', stage: 'neutered' } },
        { id: 'small', title: '5 kg small dog', input: { weight: 5, unit: 'kg', stage: 'neutered' } },
        { id: 'intact', title: '60 lb intact adult', input: { weight: 60, unit: 'lb', stage: 'intact' } },
      ],
      related: ['dog-calorie-calculator', 'dog-age-calculator', 'pet-travel-cost-calculator'],
    },
    // ---- 24. Paper weight ---------------------------------------------------------------------------------------------
    {
      ...EVERY, id: 'BZ024', slug: 'paper-weight-calculator', fn: 'bzPaperWeight', sources: [TAPPI_BASIS, NIST],
      name: 'Paper Weight Calculator', line: 'gsm and US basis weight (bond, text, cover), sheet and ream weight',
      title: 'Paper Weight Calculator: gsm to lb Bond, Text, Cover | LIVDAR',
      description: 'Convert paper weight between gsm and US basis weights (bond, text, cover, bristol, index, tag), with the weight of one sheet and of a stack of sheets.',
      h1: 'Paper weight calculator (gsm and lb)',
      intro: 'Enter the paper weight and pick its unit: gsm or the pound weight of a US grade. Pick a sheet size and a sheet count for the weight of a ream or a mailing.',
      inputs: [
        f('value', 'number', { label: 'Paper weight', default: 20, exclusiveMin: 0, max: 2000, step: 0.1 }),
        f('from', 'select', { label: 'Unit', default: 'bond', options: opts([['gsm', 'Grams per square metre (gsm)'], ['bond', 'lb bond, writing or ledger (17 x 22 in)'], ['text', 'lb text, book or offset (25 x 38 in)'], ['cover', 'lb cover (20 x 26 in)'], ['bristol', 'lb bristol (22.5 x 28.5 in)'], ['index', 'lb index (25.5 x 30.5 in)'], ['tag', 'lb tag (24 x 36 in)'], ['newsprint', 'lb newsprint (24 x 36 in)']]) }),
        f('sheet', 'select', { label: 'Sheet size', default: 'letter', options: opts([['letter', 'US Letter (8.5 x 11 in)'], ['legal', 'US Legal (8.5 x 14 in)'], ['tabloid', 'Tabloid (11 x 17 in)'], ['a4', 'A4 (210 x 297 mm)'], ['a3', 'A3 (297 x 420 mm)'], ['a5', 'A5 (148 x 210 mm)']]) }),
        f('sheets', 'integer', { label: 'Number of sheets', default: 500, min: 1, max: 100000 }),
      ],
      output: {
        headline: q('headline', 'Converted (gsm, or lb bond from gsm)'),
        stats: [q('gsm', 'Grams per square metre'), q('bond', 'Bond, writing, ledger'), q('text', 'Text, book, offset'), q('cover', 'Cover'), q('bristol', 'Bristol'), q('index', 'Index'), q('tag', 'Tag and newsprint'), n2('sheetG', 'One sheet (g)'), n3('totalKg', 'All sheets (kg)'), n2('totalLb', 'All sheets (lb)')],
      },
      answer: 'Basis weight is the weight of 500 sheets of a grade’s basis size, so the same paper has different pound numbers by grade. 20 lb bond (500 sheets of 17 x 22 in) is 75.2 gsm, the same paper as 50.8 lb text. 80 gsm office paper is 21.3 lb bond, and 65 lb cover is 175.8 gsm. A ream of 500 US Letter sheets of 20 lb bond weighs 2.27 kg (5 lb).',
      method: [
        'gsm = basis weight in lb x 453.59237 g / (500 x basis width x basis height in inches x 0.00064516 m² per in²). For bond that is 3.7597 gsm per lb; text 1.4801; cover 2.7041.',
        'One sheet = gsm x sheet area in m²; the stack = one sheet x the number of sheets.',
      ],
      limits: [
        'Mills round their figures, so 20 lb bond is often sold as 75 gsm and 24 lb as 90 gsm.',
        'Weight is not thickness: two papers of the same gsm can differ in caliper and feel.',
      ],
      examples: [
        { id: 'bond', title: '20 lb bond in gsm', input: { value: 20, from: 'bond', sheet: 'letter', sheets: 500 } },
        { id: 'gsm', title: '80 gsm A4 in lb bond', input: { value: 80, from: 'gsm', sheet: 'a4', sheets: 500 } },
        { id: 'cover', title: '65 lb cover stock', input: { value: 65, from: 'cover', sheet: 'letter', sheets: 250 } },
      ],
      related: ['unit-converter', 'grams-to-pounds', 'pack-weight-calculator'],
    },
    // ---- 25. Money weight -----------------------------------------------------------------------------------------------
    {
      ...EVERY, id: 'BZ025', slug: 'money-weight-calculator', fn: 'bzMoneyWeight', sources: [FRB_CASH, USMINT],
      name: 'Money Weight Calculator', line: 'How much a sum in US notes or coins weighs',
      title: 'Money Weight Calculator: Weight of US Dollar Bills and Coins | LIVDAR',
      description: 'Work out how much a sum of US dollars weighs in notes of one denomination or in coins: the number of pieces and the weight in kg, g, lb and oz.',
      h1: 'Money weight calculator (US dollars)',
      intro: 'Enter the amount in US dollars and pick the note or coin it is paid in. Every US note weighs the same, so only the number of notes matters.',
      inputs: [
        f('amount', 'number', { label: 'Amount (US dollars)', default: 1000000, exclusiveMin: 0, max: 1e10, step: 0.01 }),
        f('piece', 'select', { label: 'Paid in', default: '100', options: opts([['100', '100 dollar notes'], ['50', '50 dollar notes'], ['20', '20 dollar notes'], ['10', '10 dollar notes'], ['5', '5 dollar notes'], ['2', '2 dollar notes'], ['1', '1 dollar notes'], ['dollarCoin', 'Dollar coins (8.1 g)'], ['half', 'Half dollars (11.34 g)'], ['quarter', 'Quarters (5.67 g)'], ['dime', 'Dimes (2.268 g)'], ['nickel', 'Nickels (5 g)'], ['cent', 'Cents (2.5 g)']]) }),
      ],
      output: {
        headline: q('kg', 'Weight'),
        stats: [q('lb', 'In pounds'), q('g', 'In grams'), q('oz', 'In ounces'), int('count', 'Number of notes or coins'), n2('leftover', 'Left over, not a whole piece (dollars)'), n3('eachG', 'Weight of one piece (g)')],
        table: { path: 'rows', columns: [{ path: 'piece', label: 'In', format: 'text' }, { path: 'count', label: 'Notes', format: 'int' }, { path: 'kg', label: 'Weight (kg)', format: 'num3' }] },
      },
      answer: 'A US banknote weighs about 1 gram whatever its value: the Federal Reserve gives 3.52 ounces for a strap of 100 notes, 0.998 g a note. One million dollars in 100 dollar notes is 10,000 notes weighing 9.98 kg (22 lb); in 1 dollar notes it is a million notes and about 998 kg. Ten dollars in quarters is 40 coins of 5.67 g, 226.8 g.',
      method: [
        'Pieces = amount / face value, rounded down; weight = pieces x the weight of one piece.',
        'Note weight = 3.52 oz / 100 = 0.9979 g (1 oz = 28.349523125 g). Coin weights are the US Mint specifications.',
      ],
      limits: [
        'US dollars only, from the figures the Federal Reserve and the US Mint publish; worn, wet or old notes and coins weigh slightly differently.',
        'Bands, straps and bags add weight; cash in mixed denominations needs one row per denomination (see the money counter).',
      ],
      examples: [
        { id: 'million', title: '1 million dollars in 100s', input: { amount: 1000000, piece: '100' } },
        { id: 'twenties', title: '10,000 dollars in 20s', input: { amount: 10000, piece: '20' } },
        { id: 'quarters', title: '10 dollars in quarters', input: { amount: 10, piece: 'quarter' } },
      ],
      related: ['money-counter', 'grams-to-pounds', 'kg-to-lbs'],
    },
    // ---- 26. Wheel offset -----------------------------------------------------------------------------------------------
    {
      ...EVERY, family: 'auto', id: 'BZ026', slug: 'wheel-offset-calculator', fn: 'bzWheelOffset', sources: [ISO_3911],
      name: 'Wheel Offset Calculator', line: 'Compare two wheels: inner clearance and poke',
      title: 'Wheel Offset Calculator: Clearance and Poke (ET) | LIVDAR',
      description: 'Compare a new wheel with your current one from rim width and offset (ET): how much closer the inside edge comes to the suspension and how far the outside sticks out.',
      h1: 'Wheel offset calculator',
      intro: 'Enter the rim width in inches and the offset in mm (the ET number) of the current wheel and of the new one.',
      inputs: [
        f('width1', 'number', { label: 'Current rim width', suffix: 'in', default: 8, min: 3, max: 16, step: 0.5 }),
        f('offset1', 'number', { label: 'Current offset (ET)', suffix: 'mm', default: 45, min: -100, max: 100, step: 1 }),
        f('width2', 'number', { label: 'New rim width', suffix: 'in', default: 9, min: 3, max: 16, step: 0.5 }),
        f('offset2', 'number', { label: 'New offset (ET)', suffix: 'mm', default: 35, min: -100, max: 100, step: 1 }),
      ],
      output: {
        headline: txt('summary', 'What changes'),
        stats: [n2('innerChange', 'Inside edge towards the suspension (mm)'), n2('outerChange', 'Outside edge outwards (mm)'), n2('trackChange', 'Track width on the axle (mm)'), n2('inner1', 'Current: inside edge from the hub face (mm)'), n2('inner2', 'New: inside edge from the hub face (mm)'), n2('outer1', 'Current: outside edge from the hub face (mm)'), n2('outer2', 'New: outside edge from the hub face (mm)'), n2('widthChange', 'Width change (mm)'), n2('offsetChange', 'Offset change (mm)')],
        figure: {
          label: 'The two wheels against the hub face', ratio: [4, 3],
          words: {
            toScale: 'Drawn to scale across the wheel, heights schematic; the suspension is to the left, the rim centreline dashed',
            current: 'Current', new: 'New', hubFace: 'Hub face', inwards: 'Inwards', outwards: 'Outwards', unchanged: 'Unchanged',
            inner1: 'Current: inside edge from the hub face', outer1: 'Current: outside edge from the hub face',
            inner2: 'New: inside edge from the hub face', outer2: 'New: outside edge from the hub face',
            innerChange: 'Inside edge towards the suspension', outerChange: 'Outside edge outwards',
          },
        },
      },
      answer: 'Offset (ET) is the distance from the wheel’s centreline to the face that bolts to the hub. Going from an 8 in ET45 wheel to a 9 in ET35 wheel moves the inside edge 2.7 mm closer to the suspension (127 / 2 + 35 = 149.3 mm against 146.6 mm) and the outside edge 22.7 mm further out, so the track grows by 45.4 mm on that axle.',
      method: [
        'Inside edge from the hub face = rim width x 25.4 / 2 + offset; outside edge = rim width x 25.4 / 2 - offset (mm).',
        'Change = new - current; the track width changes by twice the outside change, one wheel on each side.',
      ],
      limits: [
        'Uses the nominal rim width; the real outer edges and the tyre bulge add a little on each side. Check brake caliper, strut and fender clearance on the car.',
        'Spacers add to the outside and take from the inside, like a lower offset. Rules on wheels that stick out past the bodywork differ by country.',
      ],
      examples: [
        { id: 'wider', title: '8 in ET45 to 9 in ET35', input: { width1: 8, offset1: 45, width2: 9, offset2: 35 } },
        { id: 'same', title: 'Same width, ET40 to ET30', input: { width1: 7.5, offset1: 40, width2: 7.5, offset2: 30 } },
        { id: 'truck', title: 'Truck wheel 8 in ET0 to 9 in ET-12', input: { width1: 8, offset1: 0, width2: 9, offset2: -12 } },
      ],
      related: ['tire-size-calculator', 'inches-to-mm', 'mils-to-mm'],
    },
    // ---- 27. Age difference ---------------------------------------------------------------------------------------------------
    {
      ...EVERY, id: 'BZ027', slug: 'age-difference-calculator', fn: 'bzAgeDifference', sources: [],
      name: 'Age Difference Calculator', line: 'Age gap between two people in years, months and days',
      title: 'Age Difference Calculator: Age Gap Between Two People | LIVDAR',
      description: 'Work out the age difference between two people from their birth dates in years, months and days, who is older, each age today and the day the older was twice as old.',
      h1: 'Age difference calculator',
      intro: 'Enter the two birth dates. The difference is counted in calendar years, months and days; today’s date sets the ages shown.',
      inputs: [
        f('birth1', 'date', { label: 'Birth date of person 1', default: '1990-03-15' }),
        f('birth2', 'date', { label: 'Birth date of person 2', default: '1994-07-30' }),
        f('today', 'date', { label: 'Today', default: '@today', advanced: true }),
      ],
      output: {
        headline: { path: 'difference', format: 'ymd', label: 'Age difference' },
        stats: [txt('older', 'Older'), { path: 'days', format: 'days', label: 'In days' }, { path: 'weeks', format: 'weeksDays', label: 'In weeks' }, int('months', 'In whole months'), n2('years', 'In years (decimal)'), { path: 'ageOlder', format: 'ymd', label: 'Older person’s age today' }, { path: 'ageYounger', format: 'ymd', label: 'Younger person’s age today' }, { path: 'twiceDate', format: 'isoDateOrNone', label: 'The older was exactly twice as old on' }, n3('ratio', 'Older age / younger age today')],
      },
      answer: 'Count from the earlier birth date to the later one: from 15 March 1990 to 30 July 1994 is 4 years, 4 months and 15 days, or 1,598 days. On 19 December 2026 they are 36 years 9 months and 32 years 4 months old. The older person was exactly twice as old on 14 December 1998, when the younger was 1,598 days old.',
      method: [
        'Years, then months, then days are counted from the earlier date; when the day of the later date is smaller, a month is borrowed with its real length.',
        'Twice as old: on the date when the younger’s age equals the difference, the younger birth date + the difference in days.',
      ],
      limits: [
        'Dates in the Gregorian calendar; birth times and time zones are not counted, so a gap of a few hours may show as one day.',
        'Ages today need a today on or after both birth dates.',
      ],
      examples: [
        { id: 'couple', title: '15 March 1990 and 30 July 1994', input: { birth1: '1990-03-15', birth2: '1994-07-30', today: '2026-12-19' } },
        { id: 'siblings', title: 'Siblings born 2015 and 2019', input: { birth1: '2019-01-31', birth2: '2015-05-31', today: '2026-12-19' } },
        { id: 'generations', title: 'Parent and child', input: { birth1: '1968-11-02', birth2: '1997-02-14', today: '2026-12-19' } },
      ],
      related: ['age-calculator', 'days-between-dates-calculator', 'date-calculator'],
    },
    // ---- 28. Long addition ------------------------------------------------------------------------------------------------------
    {
      ...EVERY, id: 'BZ028', slug: 'long-addition-calculator', fn: 'bzLongAddition', sources: [],
      name: 'Long Addition Calculator', line: 'Column addition with carries, decimals included',
      title: 'Long Addition Calculator with Carries and Steps | LIVDAR',
      description: 'Add two or more whole numbers or decimals in columns: each column from the right with its carry, the digit written down and the total, with the numbers lined up.',
      h1: 'Long addition calculator',
      intro: 'Enter the numbers to add, separated by + signs, spaces or new lines. Decimals are lined up on the point, and missing places count as zeros.',
      inputs: [
        f('numbers', 'text', { label: 'Numbers to add', default: '4587 + 2965 + 318', maxLength: 400, hint: 'Up to 12 numbers, 18 digits before and 10 after the point' }),
      ],
      output: {
        headline: txt('sum', 'Sum'),
        stats: [txt('expression', 'Calculation, lined up'), int('columns', 'Columns'), int('carries', 'Carries'), int('decimals', 'Decimal places'), txt('check', 'Check')],
        table: { path: 'rows', columns: [{ path: 'column', label: 'Column', format: 'text' }, { path: 'working', label: 'Working', format: 'text' }, { path: 'write', label: 'Write', format: 'text' }, { path: 'carry', label: 'Carry', format: 'text' }] },
      },
      answer: 'Line the numbers up by place value and add each column from the right, carrying the tens. 4,587 + 2,965 + 318: ones 7 + 5 + 8 = 20, write 0 carry 2; tens 8 + 6 + 1 + 2 = 17, write 7 carry 1; hundreds 5 + 9 + 3 + 1 = 18, write 8 carry 1; thousands 4 + 2 + 1 = 7. The sum is 7,870.',
      method: [
        'Write the numbers under each other with the decimal points lined up; fill missing decimal places with zeros.',
        'Add each column from the right with the carry from the column before; write the last digit and carry the rest to the next column. A carry left after the last column is written in front.',
      ],
      limits: [
        'Whole numbers and decimals from 0 up; up to 12 numbers. For subtraction with negative numbers, use the scientific calculator.',
      ],
      examples: [
        { id: 'three', title: '4587 + 2965 + 318', input: { numbers: '4587 + 2965 + 318' } },
        { id: 'decimals', title: '12.5 + 3.75 + 0.125', input: { numbers: '12.5 + 3.75 + 0.125' } },
        { id: 'big', title: '999,999 + 1', input: { numbers: '999999 + 1' } },
      ],
      related: ['long-multiplication-calculator', 'long-division-calculator', 'big-number-calculator', 'adding-machine'],
    },
    // ---- 29. Torus ------------------------------------------------------------------------------------------------------------------
    {
      ...EVERY, family: 'shapes', id: 'BZ029', slug: 'torus-calculator', fn: 'bzTorus', sources: [OS_PAPPUS],
      name: 'Torus Calculator', line: 'Volume and surface area of a doughnut shape',
      title: 'Torus Calculator: Volume and Surface Area of a Ring | LIVDAR',
      description: 'Work out the volume and surface area of a torus (a doughnut or ring shape) from its two radii, or from its outer and inner diameters, with every other size.',
      h1: 'Torus calculator',
      intro: 'Enter the major radius R (centre of the hole to the centre of the tube) and the minor radius r (the tube), or the outer and inner diameters of the ring.',
      inputs: [
        f('input', 'select', { label: 'I know', default: 'radii', options: opts([['radii', 'Major radius R and tube radius r'], ['diameters', 'Outer and inner diameters']]) }),
        f('major', 'number', { label: 'Major radius R, or outer diameter', default: 10, exclusiveMin: 0, max: 1e6, step: 0.01 }),
        f('minor', 'number', { label: 'Tube radius r, or inner diameter', default: 3, exclusiveMin: 0, max: 1e6, step: 0.01, crossCheck: true, hint: 'r at most R; the inner diameter below the outer' }),
        f('unit', 'select', { label: 'Unit', default: 'cm', options: opts([['mm', 'mm'], ['cm', 'cm'], ['m', 'm'], ['in', 'in'], ['ft', 'ft']]) }),
      ],
      output: {
        headline: q('volume', 'Volume'),
        stats: [q('area', 'Surface area'), q('R', 'Major radius R'), q('r', 'Tube radius r'), q('outer', 'Outer diameter'), q('inner', 'Inner diameter (hole)'), q('tube', 'Tube diameter'), q('centre', 'Length of the tube’s centre circle'), txt('kind', 'Shape')],
      },
      answer: 'By the theorem of Pappus a torus is a circle of radius r swept around a circle of radius R: volume = 2π²Rr² and surface area = 4π²Rr. With R = 10 cm and r = 3 cm, the volume is 180π² = 1,776.5 cm³ and the surface 120π² = 1,184.4 cm². A ring 10 cm across with a 4 cm hole has R = 3.5 cm and r = 1.5 cm.',
      method: [
        'Volume = (area of the tube’s circle, πr²) x (length of its centre path, 2πR) = 2π²Rr². Surface = (circumference 2πr) x 2πR = 4π²Rr.',
        'From diameters: R = (outer + inner) / 4 and r = (outer - inner) / 4.',
      ],
      limits: [
        'For a ring torus (r below R) or a horn torus (r = R); a self intersecting spindle torus (r above R) is not covered.',
        'A real doughnut or tyre is not a perfect torus; the result is the ideal shape.',
      ],
      examples: [
        { id: 'radii', title: 'R = 10 cm, r = 3 cm', input: { input: 'radii', major: 10, minor: 3, unit: 'cm' } },
        { id: 'ring', title: 'Ring 10 cm across with a 4 cm hole', input: { input: 'diameters', major: 10, minor: 4, unit: 'cm' } },
        { id: 'tube', title: 'Swim ring: 36 in outside, 16 in hole', input: { input: 'diameters', major: 36, minor: 16, unit: 'in' } },
      ],
      related: ['sphere-volume-calculator', 'cylinder-volume-calculator', 'circle-calculator'],
    },
  ];
}

export const ART = {
  'bond-price-calculator': ['what a bond is worth today', 'a clay bond certificate with a coupon strip, a small stack of clay coins and a downward sloping clay line'],
  'cap-rate-calculator': ['income against the value of a building', 'a small clay apartment building beside a clay coin stack and a clay percent sign'],
  'gross-rent-multiplier-calculator': ['price as a multiple of rent', 'a clay house beside ten small clay rent envelopes in a row'],
  'loan-to-value-calculator': ['the loan against the home value', 'a clay house on a balance scale with a clay key and a stack of clay coins on the other side'],
  'net-effective-rent-calculator': ['rent averaged over a lease with free months', 'a clay calendar with one month marked free, a clay door key and a clay coin'],
  'real-estate-commission-calculator': ['a sale price split into fees', 'a clay house with a sold sign and a clay coin pile split into two smaller piles'],
  'stock-profit-calculator': ['buying low and selling higher', 'a rising clay chart line with two clay markers and a small clay coin purse'],
  'stock-average-calculator': ['averaging several purchases', 'three clay coin stacks of different heights levelled by a clay ruler'],
  'pvifa-calculator': ['equal payments brought back to today', 'a row of identical clay coins shrinking towards a clay hourglass'],
  'ebit-calculator': ['earnings before interest and tax', 'a clay income statement sheet with layers peeled back and a clay calculator'],
  'financial-ratios-calculator': ['ratios from the accounts', 'a clay balance sheet, a clay magnifying glass and two small clay gauges'],
  'gdp-calculator': ['adding up an economy', 'clay blocks for homes, factories, a government building and ships stacked into one tower'],
  'wacc-calculator': ['the blended cost of capital', 'two clay jars of different colours pouring into one clay bowl, with a small clay percent sign'],
  'moving-average-calculator': ['smoothing a jumpy series', 'a jagged clay line with a smooth clay curve running through it on a small clay board'],
  'elasticity-calculator': ['how demand answers a price change', 'a clay price tag and a clay rubber band stretched between two clay shopping bags'],
  'winning-percentage-calculator': ['wins against games played', 'a clay trophy, a clay scoreboard with tally marks and a clay ball'],
  'batting-average-calculator': ['hits per at bat', 'a clay baseball bat, a clay baseball and a small clay scorecard'],
  'cycling-power-calculator': ['the power to ride against air and slope', 'a clay road bike on a gentle clay slope with swirling clay wind lines'],
  'cooked-rice-calculator': ['dry rice swelling into cooked rice', 'a small clay cup of dry rice beside a larger clay bowl of fluffy rice and a clay measuring jug'],
  'turkey-size-calculator': ['a turkey sized for the table', 'a clay roast turkey on a platter beside a row of clay plates'],
  'dog-pregnancy-calculator': ['counting the weeks to puppies', 'a clay dog resting on a cushion beside a clay calendar with a circled day'],
  'dog-calorie-calculator': ['a dog’s daily food energy', 'a clay dog beside a clay food bowl and a clay measuring cup'],
  'dog-water-intake-calculator': ['a dog’s daily water', 'a clay dog drinking from a clay water bowl beside a clay measuring jug'],
  'paper-weight-calculator': ['paper weight by area and by ream', 'a clay ream of paper on a small clay scale with a single raised sheet'],
  'money-weight-calculator': ['the weight of a pile of cash', 'clay banknote bundles on a clay kitchen scale beside a few clay coins'],
  'wheel-offset-calculator': ['where a wheel sits in the arch', 'a clay car wheel and tyre with a clay ruler across the rim face'],
  'age-difference-calculator': ['the gap between two birthdays', 'two clay birthday cakes of different sizes with a clay calendar between them'],
  'long-addition-calculator': ['adding numbers in columns', 'clay number tiles stacked in columns with small clay carry markers above'],
  'torus-calculator': ['a ring shaped solid', 'a glossy clay doughnut ring beside a clay ruler and a clay compass'],
};
