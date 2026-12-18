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
  ];
}

export const ART = {
  'cat-age-calculator': ['a cat growing from kitten to senior', 'a small kitten and an older calm cat side by side on a cushion, a ball of yarn, a food bowl and a soft blanket'],
  'jeans-size-converter': ['jeans sizes across countries', 'a folded pair of blue jeans, a tailor\'s measuring tape, a shopping bag and a small globe'],
};
