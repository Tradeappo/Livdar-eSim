// Family life: tool definitions (owned by its builder).
//
// Everyday life questions: a cat's age in human years, jeans and clothing
// sizes abroad, oven gas marks, scaling a recipe and roasting times by weight.
// Ids use the LF prefix. No research figure is repeated here (this repository
// is public). HOLD until the owner approves them.

import { schemaField as f } from '../../core.js';
import { CAT_MAX_YEARS, JEANS_LENGTH, RECIPE_ROWS, RECIPE_MAX_SERVINGS, RECIPE_MAX_AMOUNT, ROAST_WEIGHT, CLOTHING_SIZE_MAX } from './engines.js';

const ICC = { name: 'International Cat Care: How to tell your cat\'s age in human years', url: 'https://icatcare.org/advice/how-to-tell-your-cats-age-in-human-years/' };
const AAHA_AAFP = { name: '2021 AAHA/AAFP Feline Life Stage Guidelines, Journal of Feline Medicine and Surgery 23(3), 211 to 233', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10812130/' };
const BOSS_W = { name: 'HUGO BOSS size chart: womenswear trousers', url: 'https://www.hugoboss.com/size-charts/womenswear-trousers/size-chart_BOSS_w6.html' };
const BOSS_M = { name: 'HUGO BOSS size chart: menswear trousers (regular, long, stocky and extra long)', url: 'https://www.hugoboss.com/size-charts/menswear-trousers/size-chart_BOSS_m8.html' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };

const FSIS_TEMPS = { name: 'USDA FSIS: Safe Minimum Internal Temperature Chart', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart' };
const FSIS_TURKEY = { name: 'USDA FSIS: Let\'s Talk Turkey, a consumer guide to safely roasting a turkey (timetable at 325 °F)', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/poultry/lets-talk-turkey-roasting' };
const FOODSAFETY_CHARTS = { name: 'FoodSafety.gov (US Department of Health and Human Services and USDA): meat and poultry roasting charts', url: 'https://www.foodsafety.gov/food-safety-charts/meat-poultry-charts' };
const FSIS_HOLIDAY = { name: 'USDA FSIS: Roasting Those "Other" Holiday Meats (holiday meat roasting chart)', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/meat/roasting-those-other-holiday-meats' };
const HGIC = { name: 'Clemson Cooperative Extension, Home and Garden Information Center: Holiday Meats, Not Just Turkey (roasting chart)', url: 'https://hgic.clemson.edu/factsheet/holiday-meats-not-just-turkey/' };
const WIKI_SIZES = { name: 'Wikipedia: Clothing sizes (comparison of women\'s dresses and suits sizes; men\'s suits, suit jackets, blazers and overcoats)', url: 'https://en.wikipedia.org/wiki/Clothing_sizes' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
// Recipe rows: ingredient names offered in each row, then the units.
const INGREDIENTS = [
  ['flour', 'Flour'], ['sugar', 'Sugar'], ['butter', 'Butter'], ['oil', 'Oil'], ['milk', 'Milk'], ['cream', 'Cream'],
  ['water', 'Water'], ['eggs', 'Eggs'], ['salt', 'Salt'], ['yeast', 'Yeast'], ['bakingPowder', 'Baking powder'],
  ['rice', 'Rice'], ['pasta', 'Pasta'], ['meat', 'Meat'], ['vegetables', 'Vegetables'],
  ['other1', 'Other ingredient 1'], ['other2', 'Other ingredient 2'], ['other3', 'Other ingredient 3'], ['other4', 'Other ingredient 4'], ['other5', 'Other ingredient 5'],
];
const RECIPE_UNIT_OPTIONS = opts([['g', 'g'], ['kg', 'kg'], ['ml', 'ml'], ['l', 'litres (L)'], ['cup', 'cups'], ['tbsp', 'tablespoons (tbsp)'], ['tsp', 'teaspoons (tsp)'], ['oz', 'ounces (oz)'], ['lb', 'pounds (lb)'], ['piece', 'pieces (eggs, onions)']]);
const RECIPE_DEFAULT = [
  { label: 'flour', amount: 200, unit: 'g' }, { label: 'milk', amount: 300, unit: 'ml' }, { label: 'eggs', amount: 2, unit: 'piece' },
  { label: 'sugar', amount: 2, unit: 'tbsp' }, { label: 'butter', amount: 30, unit: 'g' }, { label: 'bakingPowder', amount: 2, unit: 'tsp' },
];
const base = (t) => ({
  category: 'everyday', family: 'life', engineId: 'EVERYDAY', status: 'HOLD',
  researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 18,
  sourceIds: [], sources: [], ...t,
});

// Batch 22: three more everyday tools, English only (HOLD).
const BATCH22 = { batch: 22, researchDecision: 'UNVALIDATED_CANDIDATE_IMPLEMENTED' };

export function TOOLS() {
  return [
    base({
      id: 'LF001', slug: 'cat-age-calculator', fn: 'lfCatAge',
      name: 'Cat Age Calculator', line: 'Cat years in human years, with the life stage',
      title: 'Cat Age Calculator: Cat Years to Human Years | LIVDAR',
      description: 'Convert your cat\'s age in years and months to human years: 10 at six months, 15 at one, 24 at two, then 4 a year, with the life stage from kitten to senior.',
      h1: 'Cat years to human years',
      intro: 'Enter your cat\'s age in years and months.',
      inputs: [
        f('years', 'integer', { label: 'Years', default: 5, min: 0, max: CAT_MAX_YEARS }),
        f('months', 'integer', { label: 'Months', default: 0, min: 0, max: 11 }),
      ],
      output: {
        headline: { path: 'human', format: 'num1', label: 'Human years' },
        stats: [{ path: 'stage', format: 'term', label: 'Life stage' }, { path: 'nextBirthday', format: 'int', label: 'Human years at the next birthday' }],
        table: { path: 'table', columns: [{ path: 'age', label: 'Cat age (years)', format: 'num1' }, { path: 'human', label: 'Human years', format: 'int' }, { path: 'stage', label: 'Life stage', format: 'term' }] },
      },
      terms: { kitten: 'Kitten', youngAdult: 'Young adult', matureAdult: 'Mature adult', senior: 'Senior' },
      answer: 'Cats grow up fast: a 6 month old kitten is about 10 in human years, a 1 year old cat about 15 and a 2 year old about 24. After that each cat year adds about 4 human years. A cat aged 5 is about 36 in human years, not 35 as the old times 7 rule says, and one aged 3 years and 6 months about 30.',
      method: ['First two years, International Cat Care table (cat age: human years): 1 month: 1, 2 months: 2, 3 months: 4, 4 months: 6, 5 months: 8, 6 months: 10, 7 months: 12, 12 months: 15, 18 months: 21, 24 months: 24.', 'Between two points of the table the human years are interpolated linearly (9 months is 12 + 3 x 2 / 5 = 13.2).', 'From two years on: human years = 24 + 4 x (age in years - 2), with months as a fraction of the year (6 months = 0.5).', 'Life stages of the 2021 AAHA/AAFP Feline Life Stage Guidelines, by completed years: kitten under 1 year, young adult 1 to 6 years, mature adult 7 to 10 years, senior over 10 years (from 11).'],
      limits: ['A widely used convention, published by International Cat Care, not a veterinary assessment: breed, health, weight and indoor or outdoor life all change how a cat ages.', 'The guidelines say their age groupings are not absolutes. International Cat Care uses six stages instead (kitten, junior, adult, mature, senior, super senior), so stage names differ between sources.'],
      examples: [{ id: 'five', title: 'Cat, 5 years', input: { years: 5, months: 0 } }, { id: 'kitten', title: 'Kitten, 6 months (10 human years)', input: { years: 0, months: 6 } }, { id: 'senior', title: 'Cat, 14 years 3 months', input: { years: 14, months: 3 } }],
      sources: [ICC, AAHA_AAFP],
      cta: 'stay', cta2: 'move', related: ['dog-age-calculator', 'age-calculator', 'pet-crate-size-calculator'],
    }),
    base({
      id: 'LF002', slug: 'jeans-size-converter', fn: 'lfJeansSize',
      name: 'Jeans Size Converter', line: 'Jeans W/L sizes in EU, UK, French and Italian sizes',
      title: 'Jeans Size Converter: W/L to EU, UK, US (One Brand\'s Chart) | LIVDAR',
      description: 'Convert a jeans size in W and L inches to EU, UK, US, French, Italian and letter sizes on one published brand chart, for women and men, with waist and inseam in cm.',
      h1: 'Jeans size converter',
      intro: 'Sizes follow one published brand chart (HUGO BOSS; for men, the fit series that lists your W and L); other brands can differ by a size or more, so check the chart of the brand you buy. Pick women\'s or men\'s jeans and enter the W (waist) and L (length) numbers from the label.',
      inputs: [
        f('gender', 'select', {
          label: 'Jeans for', default: 'women', options: opts([['women', 'Women'], ['men', 'Men']]),
          presets: { women: { waist: 28, length: 32 }, men: { waist: 32, length: 32 } },
        }),
        f('waist', 'integer', { label: 'Waist (W)', suffix: 'in', default: 28, min: 24, max: 44, crossCheck: true, hint: 'The chart covers W24 to W35 for women and W29 to W44 for men.' }),
        f('length', 'integer', { label: 'Length (L)', suffix: 'in', default: 32, min: JEANS_LENGTH[0], max: JEANS_LENGTH[1], hint: 'The chart lists lengths from L30 to L36.' }),
      ],
      output: {
        headline: { path: 'eu', format: 'text', label: 'EU size on the HUGO BOSS chart' },
        stats: [{ path: 'series', format: 'term', label: 'Fit series on the chart' }, { path: 'waistCm', format: 'num1', label: 'Waist (cm)' }, { path: 'inseamCm', format: 'num1', label: 'Inseam (cm)' }, { path: 'uk', format: 'text', label: 'UK size' }, { path: 'us', format: 'text', label: 'US size' }, { path: 'ukUs', format: 'text', label: 'UK/US trouser size on this chart' }, { path: 'fr', format: 'text', label: 'French size' }, { path: 'it', format: 'text', label: 'Italian size' }, { path: 'letter', format: 'text', label: 'Letter size' }, { path: 'match', format: 'term', label: 'Width on the chart' }, { path: 'alsoEu', format: 'text', label: 'Same W and L in another fit series (EU)' }],
        table: { path: 'table', columns: [{ path: 'w', label: 'W', format: 'text' }, { path: 'l', label: 'L', format: 'int' }, { path: 'letter', label: 'Letter', format: 'text' }, { path: 'eu', label: 'EU', format: 'int' }, { path: 'uk', label: 'UK', format: 'text' }, { path: 'us', label: 'US', format: 'text' }, { path: 'fr', label: 'France', format: 'int' }, { path: 'it', label: 'Italy', format: 'int' }] },
      },
      terms: {
        listed: 'Listed', twoSizes: 'Listed under two sizes', between: 'Between two chart sizes',
        regular: 'Regular', short: 'Short', long: 'Long', stocky: 'Stocky', extraLong: 'Extra long',
        lengthNotListed: 'This length is not listed for this width: regular size shown',
      },
      answer: 'On the HUGO BOSS chart used here, women\'s jeans W28 L32 are EU 38, UK 10, US 6, French 40 and Italian 42, a size M, with a 71.1 cm waist and an 81.3 cm inseam; for women the L number only sets the leg length. Men\'s W32 L32 are EU 46 (S) in the regular series, but the length picks the men\'s series: W32 L36 is EU 90 (extra long) and W32 L30 is EU 23 (stocky).',
      method: ['Waist cm = W x 2.54 and inseam cm = L x 2.54 (1 inch = 2.54 cm exactly).', 'W and L are looked up in one brand chart, the HUGO BOSS size charts for women\'s and men\'s trousers, which list jeans widths and lengths next to the EU, UK, US, French and Italian sizes and the letter size.', 'Women: the chart\'s four fit tabs (short L30, regular L32, long L34, extra long L36) carry the same sizes, so only W sets the size.', 'Men: the chart has four fit series with their own sizes: regular (L32 up to XL, L34 from XXL, EU 44 to 60), long (L32 to L36, EU 88 to 114), stocky (L30 and L32, EU 22 to 28) and extra long (L36, EU 88 to 114). The tool takes the first series, in that order, that lists the W with your L; when none does it shows the regular size and says so.', 'Where the chart lists a width under two sizes (women W34, men W40), or a width falls between listed widths (men W37, W39, W41, W43), both sizes are shown, as in 52/54.', 'For women, French sizes are the EU (German) size + 2 and Italian sizes + 4 on this chart; for men the EU, French and Italian numbers are the same.'],
      limits: ['Jeans sizes are not standardised: this is one brand\'s chart, and other brands and cuts (skinny, straight, relaxed) can differ by a size or more. Check the chart of the brand you buy when one exists.', 'Some men\'s W and L pairs appear in two series (W32 L32 is regular EU 46 and long EU 90): the tool shows the first and names the other EU size. The series follow body build (height and proportions), so a length alone does not always say which one fits.', 'The men\'s UK/US column of this chart (28R, 30L, 32E and so on) is a trouser size and need not match the W number; in the US and the UK men\'s jeans are usually sold by W and L.', 'W and L are labels, not body measurements: the garment\'s waist and the stretch of the denim vary. Sizes outside the chart (women below W24 or above W35, men below W29 or above W44, lengths outside L30 to L36) are not converted.'],
      examples: [{ id: 'w28', title: 'Women W28 L32', input: { gender: 'women', waist: 28, length: 32 } }, { id: 'm32', title: 'Men W32 L32', input: { gender: 'men', waist: 32, length: 32 } }, { id: 'm37', title: 'Men W37 L34, between two sizes', input: { gender: 'men', waist: 37, length: 34 } }],
      sourceIds: ['nistUnits'], sources: [BOSS_W, BOSS_M, NIST],
      cta: 'pulse', cta2: 'stay', related: ['shoe-size-converter', 'glove-size-chart', 'bra-size-calculator'],
    }),
    base({
      batch: 20, researchDecision: 'DISCOVERY_2026_12_18_C_MEASURED', category: 'relocation',
      id: 'LF003', slug: 'gas-mark-converter', fn: 'lfGasMark',
      name: 'Gas Mark Converter', line: 'Gas mark to °C, fan oven °C and °F, and back',
      title: 'Gas Mark Converter: Gas Mark to °C, Fan and °F | LIVDAR',
      description: 'Convert a UK gas mark to degrees Celsius, fan oven °C and Fahrenheit, or an oven temperature to the nearest gas mark, with the rounded values recipes print.',
      h1: 'Gas mark converter',
      intro: 'Cooking from a British recipe, or with a gas oven after a move? Enter a gas mark or an oven temperature and pick what it is.',
      terms: {
        quarter: 'Gas mark 1/4', half: 'Gas mark 1/2',
        m1: 'Gas mark 1', m2: 'Gas mark 2', m3: 'Gas mark 3', m4: 'Gas mark 4', m5: 'Gas mark 5',
        m6: 'Gas mark 6', m7: 'Gas mark 7', m8: 'Gas mark 8', m9: 'Gas mark 9', m10: 'Gas mark 10',
        below: 'Below gas mark 1/4: cooler than the gas mark scale',
        above: 'Above gas mark 10: hotter than the gas mark scale',
      },
      inputs: [
        f('value', 'number', {
          label: 'Gas mark or temperature', default: 4, min: 0, max: 575, crossCheck: true,
          hint: 'Gas marks: 1/4 (enter 0.25), 1/2 (0.5) and 1 to 10. Temperatures: 0 to 300 °C or 32 to 575 °F.',
        }),
        f('from', 'select', {
          label: 'This is', default: 'gasMark',
          presets: { gasMark: { value: 4 }, c: { value: 180 }, cFan: { value: 160 }, f: { value: 350 } },
          options: opts([['gasMark', 'A gas mark'], ['c', 'Degrees Celsius, conventional oven'], ['cFan', 'Degrees Celsius, fan oven'], ['f', 'Degrees Fahrenheit']]),
        }),
      ],
      output: {
        headline: { path: 'headline', format: 'qty', label: 'Converted' },
        stats: [
          { path: 'mark', format: 'term', label: 'Gas mark' },
          { path: 'recipeC', format: 'qty', label: 'Usual recipe value, conventional oven (rounded)' },
          { path: 'recipeFan', format: 'qty', label: 'Usual recipe value, fan oven (rounded, about 20 °C lower)' },
          { path: 'c', format: 'qty', label: 'Conventional oven, exact' },
          { path: 'cFan', format: 'qty', label: 'Fan oven, exact less 20 °C' },
          { path: 'f', format: 'qty', label: 'Fahrenheit' },
          { path: 'markF', format: 'qty', label: 'That gas mark in °F' },
          { path: 'markC', format: 'qty', label: 'That gas mark in °C, exact' },
        ],
        table: {
          path: 'table',
          columns: [
            { path: 'mark', label: 'Gas mark', format: 'text' }, { path: 'f', label: '°F', format: 'int' },
            { path: 'c', label: '°C, exact', format: 'int' }, { path: 'recipeC', label: '°C in recipes', format: 'int' },
            { path: 'recipeFan', label: 'Fan °C in recipes', format: 'int' },
          ],
        },
      },
      answer: 'Gas mark 4 is 350 °F, which is about 177 °C; most UK recipes print it as 180 °C, or 160 °C for a fan oven. From gas mark 1 to 10 each mark adds 25 °F to 250 °F: gas mark 6 is 400 °F, about 204 °C, printed as 200 °C. Gas mark 1/2 is 250 °F and gas mark 1/4 is 225 °F. The other way, 200 °C is gas mark 6 and 375 °F is gas mark 5.',
      method: [
        'Gas mark 1 to 10: °F = 250 + 25 x gas mark. Gas mark 1/2 = 250 °F and gas mark 1/4 = 225 °F. This is the definition in wide use in the UK.',
        '°C = (°F minus 32) x 5 / 9, and °F = °C x 9 / 5 + 32. Temperatures are rounded to whole degrees.',
        'The usual recipe values are the rounded Celsius figures most UK recipes print: 110, 130, 140, 150, 170, 180, 190, 200, 220, 230, 240 and 260 °C for gas mark 1/4, 1/2 and 1 to 10. They are a common rounding, not part of the scale.',
        'Fan oven: about 20 °C lower than a conventional oven, a widely used convention.',
        'From a temperature: the nearest gas mark by degrees F. Up to half a step (12.5 °F) beyond the ends still reads as gas mark 1/4 or 10; beyond that the temperature is outside the scale. A Celsius value that recipes print with a gas mark, such as 170 °C for gas mark 3, takes that mark.',
      ],
      limits: [
        'Ovens differ: the thermostat of a gas or electric oven can run hotter or cooler than its dial, and some gas ovens stop at gas mark 9 or have a slow setting below 1/4. An oven thermometer shows the real temperature.',
        'The 20 °C fan oven reduction is a convention, not a rule: follow the recipe or the oven maker\'s manual when they say otherwise.',
        'Recipe charts round differently: gas mark 3 is printed as 160 or 170 °C and gas mark 1/2 as 120 or 130 °C. French thermostat numbers (th. 6 and so on) are another scale and are not converted here.',
      ],
      examples: [
        { id: 'mark4', title: 'Gas mark 4 in °C', input: { value: 4, from: 'gasMark' } },
        { id: 'c200', title: '200 °C to a gas mark', input: { value: 200, from: 'c' } },
        { id: 'f375', title: '375 °F to a gas mark', input: { value: 375, from: 'f' } },
      ],
      cta: 'move', cta2: 'areas', related: ['grams-to-cups-converter', 'celsius-to-fahrenheit', 'tbsp-to-ml', 'oz-to-cups'],
    }),
    base({
      ...BATCH22, id: 'LF004', slug: 'recipe-scaler', fn: 'lfRecipeScale',
      name: 'Recipe Scaler', line: 'Scale every ingredient to the servings you need',
      title: 'Recipe Scaler: Resize a Recipe for More or Fewer Servings | LIVDAR',
      description: 'Scale a recipe up or down: enter the servings it makes, the servings you need and each ingredient with its unit, and get every amount multiplied, eggs in whole pieces.',
      h1: 'Recipe scaler',
      intro: 'Enter how many servings the recipe makes and how many you need, then add a row for each ingredient with the amount and unit the recipe gives.',
      terms: Object.fromEntries(INGREDIENTS),
      inputs: [
        f('servings', 'integer', { label: 'The recipe makes', suffix: 'servings', default: 4, min: 1, max: RECIPE_MAX_SERVINGS }),
        f('wanted', 'integer', { label: 'You need', suffix: 'servings', default: 6, min: 1, max: RECIPE_MAX_SERVINGS }),
        f('items', 'list', {
          label: 'Ingredients', minItems: 1, maxItems: RECIPE_ROWS, default: RECIPE_DEFAULT,
          item: [
            f('label', 'select', { label: 'Ingredient', options: opts(INGREDIENTS) }),
            f('amount', 'number', { label: 'Amount in the recipe', min: 0, max: RECIPE_MAX_AMOUNT }),
            f('unit', 'select', { label: 'Unit', options: RECIPE_UNIT_OPTIONS }),
          ],
        }),
      ],
      output: {
        headline: { path: 'factor', format: 'num3', label: 'Scale factor (each amount is multiplied by it)' },
        stats: [
          { path: 'servings', format: 'int', label: 'Servings in the recipe' }, { path: 'wanted', format: 'int', label: 'Servings you need' },
          { path: 'count', format: 'int', label: 'Ingredients scaled' }, { path: 'roundedPieces', format: 'int', label: 'Whole items rounded to a whole piece' },
        ],
        table: { path: 'rows', columns: [{ path: 'label', label: 'Ingredient', format: 'term' }, { path: 'original', label: 'In the recipe', format: 'qty' }, { path: 'scaled', label: 'Scaled', format: 'qty' }, { path: 'exact', label: 'Whole items before rounding', format: 'qty' }] },
      },
      answer: 'To scale a recipe, divide the servings you need by the servings it makes and multiply every ingredient by that factor. Pancakes for 4 made for 6 use a factor of 6 / 4 = 1.5: 200 g of flour becomes 300 g, 300 ml of milk 450 ml, 2 tbsp of sugar 3 tbsp and 2 eggs 3 eggs. Cutting a batch of 24 cookies to 8 uses a factor of 0.333: 2.25 cups of flour become 0.75 cup, 1 cup of butter 0.33 cup, and 2 eggs become 0.67 egg, rounded to 1 whole egg.',
      method: [
        'Scale factor = servings you need / servings the recipe makes. Every amount is multiplied by the factor and keeps its unit: grams stay grams and cups stay cups, so nothing is converted between weight and volume.',
        'Scaled amounts are shown to 2 decimals. Whole items (the pieces unit, such as eggs or onions) are rounded to the nearest whole piece, a half rounding up, and never below 1 piece when the scaled amount is above 0; the amount before rounding is shown next to it.',
        'To turn the scaled amounts into other kitchen units, such as grams of flour into cups, use the cooking converter.',
      ],
      limits: [
        'Baking times, oven temperatures and pan sizes do not scale with the amounts: a cake twice the size needs a larger or second pan and a different baking time, and a deeper dish takes longer. Check doneness rather than multiplying the time.',
        'Eggs are rounded to whole pieces, so a scaled recipe can hold a little more or less egg than the exact proportion: beat an egg and weigh or measure part of it when the proportion matters. Salt, spices, yeast and leavening often need less than a strict proportion in large batches; season to taste.',
        'Amounts are only multiplied: the tool does not check the recipe, its units or its servings, and a pinch or a handful cannot be scaled exactly.',
      ],
      examples: [
        { id: 'pancakes', title: 'Pancakes for 4 made for 6', input: { servings: 4, wanted: 6, items: RECIPE_DEFAULT } },
        { id: 'cookies', title: '24 cookies cut to 8, in cups', input: { servings: 24, wanted: 8, items: [{ label: 'flour', amount: 2.25, unit: 'cup' }, { label: 'butter', amount: 1, unit: 'cup' }, { label: 'sugar', amount: 0.75, unit: 'cup' }, { label: 'eggs', amount: 2, unit: 'piece' }, { label: 'salt', amount: 1, unit: 'tsp' }] } },
        { id: 'chili', title: 'Chili for 4 made for 10, in pounds and ounces', input: { servings: 4, wanted: 10, items: [{ label: 'meat', amount: 1, unit: 'lb' }, { label: 'vegetables', amount: 1, unit: 'piece' }, { label: 'other1', amount: 15, unit: 'oz' }, { label: 'other2', amount: 28, unit: 'oz' }, { label: 'other3', amount: 2, unit: 'tbsp' }] } },
      ],
      cta: 'stay', cta2: 'move', related: ['grams-to-cups-converter', 'cups-to-tablespoons', 'tbsp-to-ml', 'gas-mark-converter', 'roast-cooking-time-calculator'],
    }),
    base({
      ...BATCH22, id: 'LF005', slug: 'roast-cooking-time-calculator', fn: 'lfRoastTime',
      name: 'Roast Cooking Time Calculator', line: 'Roasting time by weight from USDA charts, with the safe internal temperature',
      title: 'Roast Cooking Time Calculator: Turkey, Beef, Pork, Lamb | LIVDAR',
      description: 'Estimate how long to roast a turkey, chicken, beef rib roast, pork loin or leg of lamb by weight in kg or lb, from USDA charts, with the safe internal temperature.',
      h1: 'Roast cooking time calculator by weight',
      intro: 'Pick the roast and enter its weight. The time is a range from published USDA charts to plan the meal; a food thermometer tells you when it is done.',
      terms: {
        listed: 'Listed on the chart', twoRows: 'On the edge of two rows: both shown', between: 'Between two rows of the chart: both shown',
        below: 'Lighter than the chart lists: no time given', above: 'Heavier than the chart lists: no time given',
        stand20: 'Let it stand 20 minutes before carving (USDA advice, for quality)', rest3: 'Rest at least 3 minutes before carving or eating',
      },
      inputs: [
        f('meat', 'select', {
          label: 'Roast', default: 'turkey',
          options: opts([
            ['turkey', 'Turkey, whole, unstuffed'], ['turkeyStuffed', 'Turkey, whole, stuffed'], ['turkeyBreast', 'Turkey breast'],
            ['chicken', 'Chicken, whole'], ['beef', 'Beef rib roast, bone in'], ['pork', 'Pork loin roast, bone in'], ['lamb', 'Leg of lamb, bone in'],
          ]),
        }),
        f('unit', 'select', { label: 'Weight in', default: 'lb', options: opts([['lb', 'pounds (lb)'], ['kg', 'kilograms (kg)']]), presets: { lb: { weight: 16 }, kg: { weight: 7 } } }),
        f('weight', 'number', { label: 'Weight', default: 16, min: ROAST_WEIGHT[0], max: ROAST_WEIGHT[1], step: 0.1, hint: 'The charts list: whole turkey 8 to 24 lb, turkey breast 4 to 8 lb, chicken 3 to 7 lb, beef rib roast 4 to 8 lb, pork loin 3 to 5 lb, leg of lamb 5 to 9 lb.' }),
      ],
      output: {
        headline: { path: 'time', format: 'text', label: 'Estimated roasting time' },
        stats: [
          { path: 'safeF', format: 'qty', label: 'Minimum safe internal temperature' }, { path: 'safeC', format: 'qty', label: 'Minimum safe internal temperature in °C' },
          { path: 'rest', format: 'term', label: 'Before carving' },
          { path: 'ovenF', format: 'qty', label: 'Oven setting on the chart' }, { path: 'ovenC', format: 'qty', label: 'Oven setting in °C (conventional oven)' },
          { path: 'fit', format: 'term', label: 'Weight on the chart' }, { path: 'chartRow', format: 'text', label: 'Chart row used' },
          { path: 'perLb', format: 'text', label: 'Minutes per pound on the chart' }, { path: 'chartRange', format: 'text', label: 'Weights the chart lists for this roast' },
          { path: 'weightLb', format: 'lb', label: 'Weight in pounds' }, { path: 'weightKg', format: 'kg', label: 'Weight in kilograms' },
        ],
        table: { path: 'table', columns: [{ path: 'lb', label: 'Weight (lb)', format: 'text' }, { path: 'kg', label: 'Weight (kg)', format: 'text' }, { path: 'time', label: 'Roasting time', format: 'text' }] },
      },
      answer: 'On the USDA timetable at 325 °F (163 °C), a 16 lb whole turkey, unstuffed, takes about 3 h 45 min to 4 h 15 min, and a 10 lb stuffed turkey 3 h 00 min to 3 h 30 min. A 2.5 kg (5.5 lb) beef rib roast at 23 to 30 minutes per pound takes about 2 h 07 min to 2 h 45 min. The clock is only a guide: poultry is safe at 165 °F (74 °C), and whole cuts of beef, pork and lamb at 145 °F (63 °C) with a 3 minute rest, read on a food thermometer.',
      method: [
        'Turkey: the USDA FSIS roasting timetable at 325 °F, by weight band, for a whole turkey unstuffed (8 to 24 lb) or stuffed, and for a turkey breast (4 to 8 lb). The time shown is the band\'s range.',
        'Whole chicken: the USDA chicken roasting chart at 350 °F as given on FoodSafety.gov: 3 to 4 lb, 1 h 15 min to 1 h 30 min; 5 to 7 lb, 2 h to 2 h 15 min.',
        'Beef rib roast, pork loin roast and leg of lamb, bone in: the USDA FSIS holiday meat roasting chart at 325 °F, as reproduced by Clemson Cooperative Extension: 23 to 30 minutes per pound for a 4 to 8 lb rib roast, 20 to 25 for a 3 to 5 lb pork loin and 20 to 26 for a 5 to 9 lb leg of lamb. Time = weight in pounds x minutes per pound, rounded to the minute. This is a guide, not a rule.',
        'A weight on the edge of two rows of a chart, or between two rows (a 4.5 lb chicken), shows the range from the shorter row\'s shortest time to the longer row\'s longest time. No time is given outside the weights a chart lists.',
        'Minimum safe internal temperatures from the USDA FSIS safe temperature chart: poultry 165 °F (74 °C); whole cuts of beef, pork and lamb 145 °F (63 °C) with a rest of at least 3 minutes. Kilograms are converted at 1 lb = 0.45359237 kg and °C = (°F minus 32) x 5 / 9.',
      ],
      limits: [
        'The clock is only a guide: the roast is done when a food thermometer in the thickest part (for a turkey, the innermost thigh and wing and the thickest part of the breast; for a stuffed bird, also the center of the stuffing) reads at least the safe minimum temperature. Start checking before the shortest time.',
        'Ovens, the starting temperature of the meat, the shape of the roast, the pan and how often the oven is opened all change the time. The charts are for a conventional oven at the stated setting with fully thawed meat; a fan oven usually cooks faster. Times for a frozen roast are longer and are not given here.',
        'Published charts differ by a few minutes per pound for beef, pork and lamb, and the times in this tool come from the USDA charts named in the sources. Cooking to a higher temperature is a matter of taste (medium or well done); this tool gives food safety minimums, not health or medical advice.',
      ],
      examples: [
        { id: 'turkey16', title: 'Whole turkey, 16 lb', input: { meat: 'turkey', unit: 'lb', weight: 16 } },
        { id: 'stuffed', title: 'Stuffed turkey, 10 lb', input: { meat: 'turkeyStuffed', unit: 'lb', weight: 10 } },
        { id: 'beef', title: 'Beef rib roast, 2.5 kg', input: { meat: 'beef', unit: 'kg', weight: 2.5 } },
        { id: 'chicken', title: 'Whole chicken, 1.6 kg', input: { meat: 'chicken', unit: 'kg', weight: 1.6 } },
      ],
      sourceIds: [], sources: [FSIS_TURKEY, FOODSAFETY_CHARTS, FSIS_HOLIDAY, HGIC, FSIS_TEMPS],
      cta: 'stay', cta2: 'move', related: ['gas-mark-converter', 'celsius-to-fahrenheit', 'kg-to-lbs', 'recipe-scaler'],
    }),
    base({
      ...BATCH22, id: 'LF006', slug: 'clothing-size-converter', fn: 'lfClothingSize',
      name: 'Clothing Size Converter', line: 'Adult clothing sizes between US, UK, EU, French and Italian',
      title: 'Clothing Size Converter: US, UK, EU, French, Italian | LIVDAR',
      description: 'Convert an adult clothing size between US, UK, EU, French and Italian sizes on one widely published chart: women\'s dresses and tops, men\'s suits and jackets.',
      h1: 'Clothing size converter for adults',
      intro: 'Pick women\'s or men\'s clothing, the country system of the size you know and the size on the label. Sizes follow one widely published comparison chart; brands differ, so check the chart of the brand you buy.',
      terms: {
        listed: 'Listed on the chart', between: 'Between two chart sizes: both shown',
        below: 'Smaller than the chart lists', above: 'Larger than the chart lists',
        noRow: 'The men\'s chart lists no French or Italian sizes: use the EU size',
      },
      inputs: [
        f('gender', 'select', { label: 'Clothing for', default: 'women', options: opts([['women', 'Women: dresses, tops, blouses and suits'], ['men', 'Men: suits, jackets, blazers and coats']]), presets: { women: { size: 8 }, men: { size: 40 } } }),
        f('system', 'select', {
          label: 'Size you know', default: 'us',
          options: opts([['us', 'US'], ['uk', 'UK'], ['eu', 'EU (Germany and most of Europe)'], ['fr', 'France'], ['it', 'Italy']]),
          presets: { us: { size: 8 }, uk: { size: 12 }, eu: { size: 38 }, fr: { size: 40 }, it: { size: 44 } },
        }),
        f('size', 'number', { label: 'Size', default: 8, min: 0, max: CLOTHING_SIZE_MAX, hint: 'Women: US 0 to 24, UK 4 to 28, EU 30 to 54, French 32 to 56, Italian 36 to 60. Men: UK/US 30 to 54 (chest in inches), EU 40 to 64.' }),
      ],
      output: {
        headline: { path: 'headline', format: 'text', label: 'Size on the chart' },
        stats: [
          { path: 'us', format: 'text', label: 'US size' }, { path: 'uk', format: 'text', label: 'UK size' },
          { path: 'ukUs', format: 'text', label: 'UK/US size (chest in inches)' }, { path: 'eu', format: 'text', label: 'EU size' },
          { path: 'fr', format: 'text', label: 'French size' }, { path: 'it', format: 'text', label: 'Italian size' },
          { path: 'letter', format: 'text', label: 'Letter size on this chart' }, { path: 'match', format: 'term', label: 'Size on the chart' },
        ],
        table: { path: 'table', columns: [{ path: 'letter', label: 'Letter', format: 'text' }, { path: 'us', label: 'US', format: 'int' }, { path: 'uk', label: 'UK', format: 'int' }, { path: 'eu', label: 'EU', format: 'int' }, { path: 'fr', label: 'France', format: 'int' }, { path: 'it', label: 'Italy', format: 'int' }] },
      },
      answer: 'On the widely published comparison chart used here, a women\'s US 8 is a UK 12, an EU 38, a French 40 and an Italian 44, a size S on that chart; a UK 16 is a US 12, EU 42, French 44 and Italian 48. An EU 37 falls between two sizes, so both are shown: US 6/8 and UK 10/12. For men\'s suits and jackets, EU 50 is a UK/US 40, the chest in inches. Brands differ, so the brand\'s own chart comes first.',
      method: [
        'Sizes are looked up column by column in one widely published comparison chart (Wikipedia, Clothing sizes): for women\'s dresses and suits, US 0 to 24, UK 4 to 28, EU (German numbering) 30 to 54, French 32 to 56 and Italian 36 to 60, with the letter sizes of that chart; for men\'s suits, jackets, blazers and coats, UK/US 30 to 54 against EU 40 to 64.',
        'On this chart the steps are regular: UK = US + 4, EU = US + 30, French = EU + 2 and Italian = EU + 6 for women; for men, EU = UK/US + 10, and the UK/US number is the chest in inches.',
        'A size between two chart sizes (an odd number such as US 7) shows both neighbouring sizes, as in 6/8. Sizes outside the chart are not converted.',
        'Japanese sizes are left out: the Japanese rows of the chart do not line up with the other columns, and Japanese women\'s sizes (5, 7, 9, 11 and so on) follow their own standard, JIS L 4005. The men\'s chart lists no French, Italian or letter sizes that line up.',
      ],
      limits: [
        'Brands size differently, and the brand\'s own chart is the authority. On the HUGO BOSS chart used by the jeans size converter, for example, a women\'s EU 38 is a US 6 and UK 10, one size off this chart. Measure yourself and compare with the brand\'s measurements when you can.',
        'Women\'s sizes here are for dresses, tops, blouses and suits; men\'s for suits, jackets, blazers and coats. Men\'s shirts are sized by collar, and jeans and trousers by waist and leg: use the jeans size converter for those.',
        'Letter sizes (S, M, L) vary most between brands and countries. Children\'s clothes use other sizes: see the kids clothing size chart.',
      ],
      examples: [
        { id: 'us8', title: 'Women US 8', input: { gender: 'women', system: 'us', size: 8 } },
        { id: 'uk16', title: 'Women UK 16', input: { gender: 'women', system: 'uk', size: 16 } },
        { id: 'eu37', title: 'Women EU 37, between two sizes', input: { gender: 'women', system: 'eu', size: 37 } },
        { id: 'men50', title: 'Men EU 50 jacket', input: { gender: 'men', system: 'eu', size: 50 } },
      ],
      sourceIds: [], sources: [WIKI_SIZES],
      cta: 'pulse', cta2: 'stay', related: ['jeans-size-converter', 'kids-clothing-size-chart', 'shoe-size-converter', 'glove-size-chart', 'hat-size-calculator', 'bra-size-calculator'],
    }),
  ];
}

export const ART = {
  'cat-age-calculator': ['a cat growing from kitten to senior', 'a small kitten and an older calm cat side by side on a cushion, a ball of yarn, a food bowl and a soft blanket'],
  'jeans-size-converter': ['jeans sizes across countries', 'a folded pair of blue jeans, a tailor\'s measuring tape, a shopping bag and a small globe'],
  'recipe-scaler': ['scaling a recipe for more guests', 'a clay mixing bowl with flour, two eggs, a measuring cup and a set of measuring spoons, a small stack of plates and a recipe card'],
  'roast-cooking-time-calculator': ['roasting a joint and checking it with a thermometer', 'a clay roast turkey in a roasting pan, a kitchen timer and a meat thermometer with a dial, an oven glove beside it'],
  'clothing-size-converter': ['clothing sizes across countries', 'a clay dress and a folded jacket on hangers, a tailor\'s measuring tape, size labels without text and a small globe'],
  'gas-mark-converter': ['an oven dial in gas marks and degrees', 'a clay kitchen oven with a round dial without numbers, a small blue gas flame, a tray of baked bread rolls and an oven glove'],
};
