// Family life: engine functions (owned by its builder).
//
// Everyday life questions: a cat's age in human years and jeans sizes
// abroad. Pure functions; inputs are validated here.
//
// Cat years: the table published by International Cat Care (month by month
// in the first two years: 10 human years at 6 months, 15 at one, 24 at two,
// then 4 a year), interpolated linearly between its points. Life stages: the
// four age based stages of the 2021 AAHA/AAFP Feline Life Stage Guidelines,
// by completed years.
//
// Jeans: one brand chart used consistently, the HUGO BOSS size charts for
// womenswear and menswear trousers, read on 2026-12-18. W and L are inches;
// centimetres are exact (1 in = 2.54 cm). Widths the chart lists under two
// sizes, or that fall between two listed widths, show both sizes. For men the
// length picks the chart's fit series (regular, long, stocky, extra long).

import { EngineInputError, round } from '../../core.js';

const need = (v, field, { min = 0, max = Infinity } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const whole = (v, field, min, max) => {
  need(v, field, { min, max });
  if (!Number.isInteger(v)) throw new EngineInputError('required', field);
  return v;
};
const IN_CM = 2.54;

// ---- Cat age ------------------------------------------------------------------

export const CAT_MAX_YEARS = 30;

// International Cat Care's table, in months of the cat's life and human
// years: 0 to 1 month is 0 to 1 year, then 2, 4, 6, 8 and 10 years at 2 to 6
// months, 12 at 7 months, 15 at 12, 21 at 18 and 24 at 24 months.
export const CAT_POINTS = [[0, 0], [1, 1], [2, 2], [3, 4], [4, 6], [5, 8], [6, 10], [7, 12], [12, 15], [18, 21], [24, 24]];

// Human years for a cat age in years: linear between the points of the table,
// then 4 human years for each year after two. Pure; valid for any age >= 0.
export function catHumanYears(ageInYears) {
  const m = ageInYears * 12;
  if (m >= 24) return 24 + 4 * (ageInYears - 2);
  for (let i = 1; i < CAT_POINTS.length; i++) {
    const [m1, h1] = CAT_POINTS[i];
    if (m <= m1) {
      const [m0, h0] = CAT_POINTS[i - 1];
      return h0 + ((h1 - h0) * (m - m0)) / (m1 - m0);
    }
  }
  return 24;
}
// 2021 AAHA/AAFP life stages by completed years: kitten under 1, young adult
// 1 to 6, mature adult 7 to 10, senior from 11 (over 10).
export function catStage(ageInYears) {
  const y = Math.floor(ageInYears);
  return y < 1 ? 'kitten' : y <= 6 ? 'youngAdult' : y <= 10 ? 'matureAdult' : 'senior';
}
export function lfCatAge({ years, months = 0 }) {
  whole(years, 'years', 0, CAT_MAX_YEARS);
  whole(months, 'months', 0, 11);
  const a = years + months / 12;
  const table = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 14, 16, 18, 20].map((x) => ({ age: x, human: catHumanYears(x), stage: catStage(x) }));
  return {
    values: {
      human: round(catHumanYears(a), 1),
      catYears: round(a, 2),
      stage: catStage(a),
      nextBirthday: catHumanYears(years + 1),
      table,
    },
    assumptions: [
      'International Cat Care table: linear between its points in the first two years, then 4 human years for each further year.',
      'Life stages of the 2021 AAHA/AAFP Feline Life Stage Guidelines by completed years; the age groupings are not absolutes.',
    ],
  };
}

// ---- Jeans sizes ----------------------------------------------------------------

// HUGO BOSS size charts, copied cell by cell (2026-12-18). Each column: jeans
// widths, jeans length, letter, Europe, UK, US, France, Italy.
const col = (w, l, letter, eu, uk, us, fr, it) => ({ w, l, letter, eu, uk, us, fr, it });

// Womenswear trousers (BOSS w6). The four body fit tabs (short L30, regular
// L32, long L34, extra long L36) carry the same sizes; only the length
// differs. W34 is listed under XXL and XXXL.
const WOMEN = [
  col([24], 32, 'XXS', 32, '4', '0', 34, 36),
  col([25, 26], 32, 'XS', 34, '6', '2', 36, 38),
  col([27], 32, 'S', 36, '8', '4', 38, 40),
  col([28, 29], 32, 'M', 38, '10', '6', 40, 42),
  col([30], 32, 'L', 40, '12', '8', 42, 44),
  col([31, 32], 32, 'XL', 42, '14', '10', 44, 46),
  col([33, 34], 32, 'XXL', 44, '16', '12', 46, 48),
  col([34, 35], 32, 'XXXL', 46, '18', '14', 48, 50),
];
const WOMEN_SERIES = { 30: 'short', 32: 'regular', 34: 'long', 36: 'extraLong' };

// Menswear trousers (BOSS m8): four body fit tabs with their own sizes. The
// UK and US columns are the same on this chart (R regular, L long, E stocky).
const MEN = {
  regular: [
    col([29, 30], 32, 'XS', 44, '28R', '28R', 44, 44),
    col([31, 32], 32, 'S', 46, '30R', '30R', 46, 46),
    col([33], 32, 'M', 48, '32R', '32R', 48, 48),
    col([34, 35], 32, 'L', 50, '34R', '34R', 50, 50),
    col([36], 32, 'XL', 52, '36R', '36R', 52, 52),
    col([38], 34, 'XXL', 54, '38R', '38R', 54, 54),
    col([40], 34, 'XXXL', 56, '40R', '40R', 56, 56),
    col([40], 34, 'XXXL', 58, '42R', '42R', 58, 58),
    col([42, 44], 34, '4XL', 60, '44R', '44R', 60, 60),
  ],
  long: [
    col([29, 30], 32, 'XS', 88, '28L', '28L', 88, 88),
    col([31, 32], 32, 'S', 90, '30L', '30L', 90, 90),
    col([33], 34, 'M', 94, '32L', '32L', 94, 94),
    col([34, 35], 34, 'L', 98, '34L', '34L', 98, 98),
    col([36], 34, 'XL', 102, '36L', '36L', 102, 102),
    col([38], 34, 'XXL', 106, '38L', '38L', 106, 106),
    col([40], 36, 'XXXL', 110, '40L', '40L', 110, 110),
    col([40], 36, 'XXXL', 114, '42L', '42L', 114, 114),
  ],
  stocky: [
    col([29, 30], 30, 'XS', 22, '28E', '28E', 22, 22),
    col([31, 32], 30, 'S', 23, '30E', '30E', 23, 23),
    col([33], 30, 'M', 24, '32E', '32E', 24, 24),
    col([34, 35], 30, 'L', 25, '34E', '34E', 25, 25),
    col([36], 30, 'XL', 26, '36E', '36E', 26, 26),
    col([38], 32, 'XXL', 27, '38E', '38E', 27, 27),
    col([40], 32, 'XXXL', 28, '40E', '40E', 28, 28),
  ],
  extraLong: [
    col([29, 30], 36, 'XS', 88, '28L', '28L', 88, 88),
    col([31, 32], 36, 'S', 90, '30L', '30L', 90, 90),
    col([33], 36, 'M', 94, '32L', '32L', 94, 94),
    col([34, 35], 36, 'L', 98, '34L', '34L', 98, 98),
    col([36], 36, 'XL', 102, '36L', '36L', 102, 102),
    col([38], 36, 'XXL', 106, '38L', '38L', 106, 106),
    col([40], 36, 'XXXL', 110, '40L', '40L', 110, 110),
    col([40], 36, 'XXXL', 114, '42L', '42L', 114, 114),
  ],
};
export const JEANS_CHARTS = { women: { regular: WOMEN }, men: MEN };
export const JEANS_WAIST = { women: [24, 35], men: [29, 44] };
export const JEANS_LENGTH = [30, 36];

// Join the distinct values of the matched columns: 44 / 46 -> '44/46'.
const join = (cols, key) => [...new Set(cols.map((c) => String(c[key])))].join('/');
const row = (c) => ({ w: c.w.join('/'), l: c.l, letter: c.letter, eu: c.eu, uk: c.uk, us: c.us, fr: c.fr, it: c.it });

// Columns of one series for a width: the columns that list it, else the
// columns either side (W37 sits between W36 and W38; W43 between the 42 and
// 44 of the 42/44 column). Empty when the width is outside the series.
export function jeansColumns(series, waist) {
  const listed = series.map((c, i) => (c.w.includes(waist) ? i : -1)).filter((i) => i >= 0);
  if (listed.length) return { idx: listed, between: false };
  let lo = -1;
  let hi = -1;
  series.forEach((c, i) => {
    if (Math.min(...c.w) < waist) lo = i;
    if (hi < 0 && Math.max(...c.w) > waist) hi = i;
  });
  if (lo < 0 || hi < 0) return { idx: [], between: true };
  return { idx: [...new Set([lo, hi])], between: true };
}

export function lfJeansSize({ gender = 'women', waist, length }) {
  if (!JEANS_CHARTS[gender]) throw new EngineInputError('invalid_option', 'gender');
  const [wMin, wMax] = JEANS_WAIST[gender];
  whole(waist, 'waist', wMin, wMax);
  whole(length, 'length', JEANS_LENGTH[0], JEANS_LENGTH[1]);
  const charts = JEANS_CHARTS[gender];
  let name = 'regular';
  let found = jeansColumns(charts.regular, waist);
  let series = null;
  let also = [];
  if (gender === 'women') {
    // The length tab does not change a woman's size on this chart.
    series = WOMEN_SERIES[length] || null;
  } else {
    // The first fit series, in chart order, whose columns for this width list
    // this length (for a width between two columns, both must list it); else
    // the regular size with a warning.
    const fits = Object.keys(MEN).map((k) => ({ k, ...jeansColumns(MEN[k], waist) }))
      .filter((s) => s.idx.length > 0 && (s.between ? s.idx.every((i) => MEN[s.k][i].l === length) : s.idx.some((i) => MEN[s.k][i].l === length)));
    if (fits.length) {
      ({ k: name } = fits[0]);
      found = fits[0];
      series = name;
      also = fits.slice(1).filter((s) => !s.between).map((s) => s.idx.map((i) => MEN[s.k][i]).filter((c) => c.l === length)).flat();
    } else {
      series = 'lengthNotListed';
    }
  }
  const chart = charts[name];
  const cols = found.idx.map((i) => chart[i]);
  const first = found.idx[0];
  const last = found.idx[found.idx.length - 1];
  const table = chart.slice(Math.max(0, first - 1), Math.min(chart.length, last + 2)).map(row);
  const alsoEu = also.length ? [...new Set(also.map((c) => c.eu))].filter((eu) => !cols.some((c) => c.eu === eu)) : [];
  const men = gender === 'men';
  return {
    values: {
      eu: join(cols, 'eu'),
      waistCm: round(waist * IN_CM, 1),
      inseamCm: round(length * IN_CM, 1),
      uk: men ? null : join(cols, 'uk'),
      us: men ? null : join(cols, 'us'),
      ukUs: men ? join(cols, 'uk') : null,
      fr: join(cols, 'fr'),
      it: join(cols, 'it'),
      letter: join(cols, 'letter'),
      match: found.between ? 'between' : cols.length > 1 ? 'twoSizes' : 'listed',
      series,
      alsoEu: alsoEu.length ? alsoEu.join('/') : null,
      table,
    },
    assumptions: [
      'HUGO BOSS size chart; other brands and cuts differ.',
      found.between ? 'This width is not on the chart; the sizes either side are shown.' : cols.length > 1 ? 'The chart lists this width under two sizes; both are shown.' : 'This width is listed on the chart.',
    ],
  };
}

// ---- Gas mark, Celsius, fan oven and Fahrenheit ------------------------------

// The gas mark scale as widely used in the UK: gas mark 1 to 10 is
// 250 + 25 x mark degrees Fahrenheit, gas mark 1/2 is 250 F and 1/4 is 225 F.
// Rows: [mark, key, degrees F, the usual rounded Celsius value printed in UK
// recipes]. The recipe values are a common rounding, not part of the scale:
// charts differ by up to 10 degrees (gas mark 3 is printed 160 or 170 C).
export const GAS_MARKS = [
  [0.25, 'quarter', 225, 110], [0.5, 'half', 250, 130],
  [1, 'm1', 275, 140], [2, 'm2', 300, 150], [3, 'm3', 325, 170], [4, 'm4', 350, 180], [5, 'm5', 375, 190],
  [6, 'm6', 400, 200], [7, 'm7', 425, 220], [8, 'm8', 450, 230], [9, 'm9', 475, 240], [10, 'm10', 500, 260],
];
// A fan (convection) oven is commonly set about 20 C lower than a
// conventional one: a convention, not a rule.
export const FAN_OFFSET_C = 20;
// Oven temperatures accepted, per unit entered.
export const OVEN_LIMITS = { c: [0, 300], cFan: [0, 300], f: [32, 575] };
// Half a step (12.5 F) beyond either end of the scale still reads as that end.
const GAS_HALF_STEP_F = 12.5;
const toC = (f) => ((f - 32) * 5) / 9;
const toF = (c) => (c * 9) / 5 + 32;
const degC = (c) => ({ n: round(c, 0), u: '°C' });
const degF = (f) => ({ n: round(f, 0), u: '°F' });
const markLabel = (m) => (m === 0.25 ? '1/4' : m === 0.5 ? '1/2' : String(m));

export function lfGasMark({ value, from = 'gasMark' }) {
  if (!['gasMark', 'c', 'cFan', 'f'].includes(from)) throw new EngineInputError('invalid_option', 'from');
  let row = null;
  let recipe = null;
  let f;
  if (from === 'gasMark') {
    need(value, 'value', { min: 0.25, max: 10 });
    row = GAS_MARKS.find((r) => r[0] === value);
    if (!row) throw new EngineInputError('not_an_integer', 'value');
    f = row[2];
  } else {
    need(value, 'value', { min: OVEN_LIMITS[from][0], max: OVEN_LIMITS[from][1] });
    f = from === 'f' ? value : toF(from === 'cFan' ? value + FAN_OFFSET_C : value);
    const lo = GAS_MARKS[0][2], hi = GAS_MARKS[GAS_MARKS.length - 1][2];
    // A Celsius value that recipes print with a gas mark takes that mark
    // (170 C is gas mark 3 in recipes, though nearer gas mark 4 by degrees).
    const conventional = from === 'cFan' ? value + FAN_OFFSET_C : value;
    recipe = from !== 'f' && GAS_MARKS.find((r) => r[3] === conventional);
    if (recipe) row = recipe;
    else if (f >= lo - GAS_HALF_STEP_F && f <= hi + GAS_HALF_STEP_F) {
      // Nearest mark by degrees F; a tie goes to the cooler mark.
      row = GAS_MARKS.reduce((best, r) => (Math.abs(r[2] - f) < Math.abs(best[2] - f) ? r : best));
    }
  }
  const c = toC(f);
  const range = row ? 'within' : f < GAS_MARKS[0][2] ? 'below' : 'above';
  const assumptions = ['Gas mark 1 to 10 is 250 + 25 x the mark in degrees F; gas mark 1/2 is 250 F and 1/4 is 225 F.'];
  if (from === 'cFan') assumptions.push('A fan oven temperature is taken as about 20 C below a conventional oven, a common convention.');
  if (recipe) assumptions.push('This is one of the usual recipe temperatures, so the gas mark recipes print with it is shown.');
  else if (from !== 'gasMark' && row) assumptions.push('The nearest gas mark is shown; most gas ovens have no settings in between.');
  return {
    values: {
      headline: from === 'gasMark' ? degC(c) : row ? { n: row[0], u: 'gas mark' } : null,
      mark: from === 'gasMark' ? null : row ? row[1] : range,
      c: degC(c),
      cFan: degC(c - FAN_OFFSET_C),
      f: degF(f),
      recipeC: row ? degC(row[3]) : null,
      recipeFan: row ? degC(row[3] - FAN_OFFSET_C) : null,
      markC: from !== 'gasMark' && row ? degC(toC(row[2])) : null,
      markF: from !== 'gasMark' && row ? degF(row[2]) : null,
      range,
      table: GAS_MARKS.map(([m, , mf, rc]) => ({ mark: markLabel(m), f: mf, c: round(toC(mf), 0), recipeC: rc, recipeFan: rc - FAN_OFFSET_C })),
    },
    assumptions,
  };
}

export const ENGINES = { EVERYDAY: { lfCatAge, lfJeansSize, lfGasMark } };
