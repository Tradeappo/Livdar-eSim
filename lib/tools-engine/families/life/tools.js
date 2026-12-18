// Family life: tool definitions (owned by its builder).
//
// Everyday life questions: a cat's age in human years and jeans sizes abroad.
// Ids use the LF prefix. No research figure is repeated here (this repository
// is public). HOLD until the owner approves them.

import { schemaField as f } from '../../core.js';
import { CAT_MAX_YEARS, JEANS_LENGTH } from './engines.js';

const ICC = { name: 'International Cat Care: How to tell your cat\'s age in human years', url: 'https://icatcare.org/advice/how-to-tell-your-cats-age-in-human-years/' };
const AAHA_AAFP = { name: '2021 AAHA/AAFP Feline Life Stage Guidelines, Journal of Feline Medicine and Surgery 23(3), 211 to 233', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10812130/' };
const BOSS_W = { name: 'HUGO BOSS size chart: womenswear trousers', url: 'https://www.hugoboss.com/size-charts/womenswear-trousers/size-chart_BOSS_w6.html' };
const BOSS_M = { name: 'HUGO BOSS size chart: menswear trousers (regular, long, stocky and extra long)', url: 'https://www.hugoboss.com/size-charts/menswear-trousers/size-chart_BOSS_m8.html' };
const NIST = { name: 'NIST Guide to the SI (Special Publication 811), Appendix B: conversion factors', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors' };

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const base = (t) => ({
  category: 'everyday', family: 'life', engineId: 'EVERYDAY', status: 'HOLD',
  researchDecision: 'DISCOVERY_2026_12_18_E_COMPETITOR_PAGES', riskClass: 'low', batch: 18,
  sourceIds: [], sources: [], ...t,
});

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
  ];
}

export const ART = {
  'cat-age-calculator': ['a cat growing from kitten to senior', 'a small kitten and an older calm cat side by side on a cushion, a ball of yarn, a food bowl and a soft blanket'],
  'jeans-size-converter': ['jeans sizes across countries', 'a folded pair of blue jeans, a tailor\'s measuring tape, a shopping bag and a small globe'],
  'gas-mark-converter': ['an oven dial in gas marks and degrees', 'a clay kitchen oven with a round dial without numbers, a small blue gas flame, a tray of baked bread rolls and an oven glove'],
};
