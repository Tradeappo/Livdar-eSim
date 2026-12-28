// Family health: engine functions (owned by its builder).
// General information calculators built on published, named formulas: BMI
// (WHO), basal metabolic rate (Mifflin-St Jeor 1990, Harris-Benedict revised by
// Roza and Shizgal 1984), energy expenditure (FAO/WHO/UNU 2004 PAL), body fat
// (US Navy circumference method), ideal weight formulas, pregnancy dating
// (Naegele's rule, ACOG Committee Opinion 700), the calendar fertile window,
// heart rate (Tanaka 2001, Karvonen), water (EFSA 2010, NASEM 2004), activity
// energy (2024 Adult Compendium of Physical Activities) and body surface area.
// Pure functions; inputs are validated here. Not medical advice: every tool is
// HOLD until a qualified professional has reviewed it.

import { EngineInputError, isIsoDate, round } from '../../core.js';

const DAY = 86400000;
const LB = 0.45359237; // kg per pound, exact
const IN = 2.54; // cm per inch, exact
const KJ = 4.184; // kJ per kcal (thermochemical calorie)

const num = (v, field) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  return v;
};
const range = (v, field, min, max) => {
  num(v, field);
  if (v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const option = (v, field, list) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};
const date = (v, field) => {
  if (!isIsoDate(v)) throw new EngineInputError('invalid_date', field);
  return Date.parse(v + 'T00:00:00Z');
};
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const weeksDays = (days) => [Math.floor(days / 7), days % 7];

// Body inputs: one field per quantity, read in the unit system picked.
// Engine bounds depend on the unit, so the fields carry crossCheck in the form.
export const HL_BOUNDS = {
  height: { metric: [90, 250], us: [36, 98] },
  weight: { metric: [20, 300], us: [44, 660] },
  neck: { metric: [20, 70], us: [8, 28] },
  waist: { metric: [40, 200], us: [16, 80] },
  hip: { metric: [40, 200], us: [16, 80] },
};
const UNITS = ['metric', 'us'];
const lengthCm = (v, field, units, bounds = HL_BOUNDS[field][units]) => {
  range(v, field, ...bounds);
  return units === 'us' ? v * IN : v;
};
const massKg = (v, units) => {
  range(v, 'weight', ...HL_BOUNDS.weight[units]);
  return units === 'us' ? v * LB : v;
};
const SEXES = ['female', 'male'];

// "170 cm (5 ft 6.9 in)" or "67 in (5 ft 7 in, 170.2 cm)".
export function hlFeetInches(cm) {
  const totalIn = round(cm / IN, 1);
  const ft = Math.floor(totalIn / 12);
  const inch = round(totalIn - ft * 12, 1);
  return `${ft} ft ${inch} in`;
}
const heightText = (cm, units) => (units === 'us' ? `${hlFeetInches(cm)} (${round(cm, 1)} cm)` : `${round(cm, 1)} cm (${hlFeetInches(cm)})`);
const massOut = (kg, units, d = 1) => (units === 'us' ? { n: round(kg / LB, d), u: 'lb' } : { n: round(kg, d), u: 'kg' });

// ---- BMI (WHO adult classification) ----

const WHO_BMI = [
  { key: 'under', from: null, to: 18.5 },
  { key: 'normal', from: 18.5, to: 25 },
  { key: 'pre', from: 25, to: 30 },
  { key: 'ob1', from: 30, to: 35 },
  { key: 'ob2', from: 35, to: 40 },
  { key: 'ob3', from: 40, to: null },
];
export const hlBmiCategory = (bmi1) => WHO_BMI.find((c) => (c.from === null || bmi1 >= c.from) && (c.to === null || bmi1 < c.to)).key;

export function hlBmi({ units = 'metric', height, weight }) {
  option(units, 'units', UNITS);
  const cm = lengthCm(height, 'height', units);
  const kg = massKg(weight, units);
  const m = cm / 100;
  const bmi = round(kg / (m * m), 1);
  const w = (b) => massOut(b * m * m, units);
  return {
    values: {
      bmi,
      category: hlBmiCategory(bmi),
      healthyMin: w(18.5),
      healthyMax: w(24.9),
      bmiPrime: round(bmi / 25, 2),
      height: heightText(cm, units),
      table: WHO_BMI.map((c) => ({
        category: c.key,
        bmiFrom: c.from,
        bmiTo: c.to === null ? null : round(c.to - 0.1, 1),
        weightFrom: c.from === null ? null : w(c.from),
        weightTo: c.to === null ? null : w(c.to - 0.1),
      })),
    },
    assumptions: [
      'BMI = weight in kg / (height in m) squared, rounded to one decimal before it is classified.',
      'WHO adult cut-off points; not for children, pregnancy or very muscular people.',
    ],
  };
}

// ---- BMR: Mifflin-St Jeor (1990) and Harris-Benedict revised (Roza and Shizgal 1984) ----

export function hlMifflin(sex, kg, cm, age) {
  return 10 * kg + 6.25 * cm - 5 * age + (sex === 'male' ? 5 : -161);
}
export function hlHarrisRoza(sex, kg, cm, age) {
  return sex === 'male'
    ? 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * age
    : 447.593 + 9.247 * kg + 3.098 * cm - 4.330 * age;
}
const bodyInputs = ({ units = 'metric', sex, age, height, weight }) => {
  option(units, 'units', UNITS);
  option(sex, 'sex', SEXES);
  if (!Number.isInteger(age)) throw new EngineInputError('required', 'age');
  range(age, 'age', 18, 100);
  return { units, sex, age, cm: lengthCm(height, 'height', units), kg: massKg(weight, units) };
};

export function hlBmr(input) {
  const { sex, age, cm, kg } = bodyInputs(input);
  // kJ from the unrounded kcal: each figure is rounded once.
  const mifflinRaw = hlMifflin(sex, kg, cm, age);
  const harrisRaw = hlHarrisRoza(sex, kg, cm, age);
  const mifflin = Math.round(mifflinRaw);
  const harris = Math.round(harrisRaw);
  return {
    values: {
      mifflin,
      mifflinKj: Math.round(mifflinRaw * KJ),
      harris,
      harrisKj: Math.round(harrisRaw * KJ),
      difference: Math.abs(harris - mifflin),
      perHour: round(mifflin / 24, 1),
      table: [
        { equation: 'mifflin', kcal: mifflin, kj: Math.round(mifflinRaw * KJ) },
        { equation: 'harris', kcal: harris, kj: Math.round(harrisRaw * KJ) },
      ],
    },
    assumptions: [
      'Resting energy of an adult at complete rest, in kcal per day; 1 kcal = 4.184 kJ.',
      'Equations from group averages: an individual can differ by 10% or more.',
    ],
  };
}

// ---- TDEE: BMR (Mifflin-St Jeor) x physical activity level (FAO/WHO/UNU 2004) ----

export const HL_PAL = { p140: 1.4, p153: 1.53, p176: 1.76, p200: 2.0, p225: 2.25, p240: 2.4 };

export function hlTdee({ activity = 'p153', palCustom = 1.6, ...rest }) {
  const { sex, age, cm, kg } = bodyInputs(rest);
  option(activity, 'activity', [...Object.keys(HL_PAL), 'custom']);
  const pal = activity === 'custom' ? range(palCustom, 'palCustom', 1.0, 2.5) : HL_PAL[activity];
  const bmr = hlMifflin(sex, kg, cm, age);
  const tdee = Math.round(bmr * pal);
  return {
    values: {
      tdee,
      // From the unrounded figure, as the BMR tool does: 8,612 kJ, not 4.184 x 8,611 rounded.
      tdeeKj: Math.round(bmr * pal * KJ),
      bmr: Math.round(bmr),
      pal,
      activityKcal: tdee - Math.round(bmr),
      table: Object.entries(HL_PAL).map(([key, p]) => ({ level: key, pal: p, kcal: Math.round(bmr * p) })),
    },
    assumptions: [
      'Daily energy expenditure = basal metabolic rate (Mifflin-St Jeor) x physical activity level (PAL).',
      'PAL levels from the FAO/WHO/UNU 2004 report on human energy requirements.',
    ],
  };
}

// ---- Body fat: US Navy circumference method (Hodgdon and Beckett 1984) ----

export const HL_ACE = {
  female: [['essential', 10], ['athletes', 14], ['fitness', 21], ['average', 25], ['obese', 32]],
  male: [['essential', 2], ['athletes', 6], ['fitness', 14], ['average', 18], ['obese', 25]],
};
export function hlAceCategory(sex, pct) {
  const rows = HL_ACE[sex];
  if (pct < rows[0][1]) return 'below';
  let key = rows[0][0];
  for (const [k, from] of rows) if (pct >= from) key = k;
  return key;
}
// Inch form of the equations (log10), as used by the US Department of Defense.
export function hlNavyPct(sex, heightIn, neckIn, waistIn, hipIn) {
  return sex === 'male'
    ? 86.010 * Math.log10(waistIn - neckIn) - 70.041 * Math.log10(heightIn) + 36.76
    : 163.205 * Math.log10(waistIn + hipIn - neckIn) - 97.684 * Math.log10(heightIn) - 78.387;
}

export function hlBodyFat({ units = 'metric', sex, height, neck, waist, hip, weight }) {
  option(units, 'units', UNITS);
  option(sex, 'sex', SEXES);
  const cm = lengthCm(height, 'height', units);
  const neckCm = lengthCm(neck, 'neck', units);
  const waistCm = lengthCm(waist, 'waist', units);
  const hipCm = sex === 'female' ? lengthCm(hip, 'hip', units) : null;
  const kg = massKg(weight, units);
  const span = sex === 'male' ? waistCm - neckCm : waistCm + hipCm - neckCm;
  if (span <= 0) throw new EngineInputError('below_min', 'waist');
  const raw = hlNavyPct(sex, cm / IN, neckCm / IN, waistCm / IN, hipCm === null ? 0 : hipCm / IN);
  if (raw < 0) throw new EngineInputError('below_min', 'waist');
  if (raw > 75) throw new EngineInputError('above_max', 'waist');
  const pct = round(raw, 1);
  const fatKg = kg * pct / 100;
  return {
    values: {
      pct,
      category: hlAceCategory(sex, pct),
      fatMass: massOut(fatKg, units),
      leanMass: massOut(kg - fatKg, units),
      table: HL_ACE[sex].map(([key, from], i, all) => ({ category: key, from, to: i + 1 < all.length ? all[i + 1][1] - 1 : null })),
    },
    assumptions: [
      'US Navy circumference equations (Hodgdon and Beckett 1984), inch form, log base 10.',
      'Categories from the American Council on Exercise (ACE) body fat chart.',
    ],
  };
}

// ---- Ideal weight formulas (Devine, Robinson, Miller, Hamwi) and the BMI range ----

export const HL_IDEAL = {
  // [kg at 5 ft, kg per inch above 5 ft]; Hamwi is published in pounds.
  devine: { male: [50, 2.3], female: [45.5, 2.3] },
  robinson: { male: [52, 1.9], female: [49, 1.7] },
  miller: { male: [56.2, 1.41], female: [53.1, 1.36] },
  hamwi: { male: [106 * LB, 6 * LB], female: [100 * LB, 5 * LB] },
};
const IDEAL_BOUNDS = { metric: [152.4, 250], us: [60, 98] };

export function hlIdealWeight({ units = 'metric', sex, height }) {
  option(units, 'units', UNITS);
  option(sex, 'sex', SEXES);
  const cm = lengthCm(height, 'height', units, IDEAL_BOUNDS[units]);
  const over = cm / IN - 60;
  const kgs = Object.fromEntries(Object.entries(HL_IDEAL).map(([k, v]) => [k, v[sex][0] + v[sex][1] * over]));
  const list = Object.values(kgs);
  const avg = list.reduce((a, b) => a + b, 0) / list.length;
  const m = cm / 100;
  return {
    values: {
      average: massOut(avg, units),
      devine: massOut(kgs.devine, units),
      robinson: massOut(kgs.robinson, units),
      miller: massOut(kgs.miller, units),
      hamwi: massOut(kgs.hamwi, units),
      bmiMin: massOut(18.5 * m * m, units),
      bmiMax: massOut(24.9 * m * m, units),
      height: heightText(cm, units),
      table: Object.entries(kgs).map(([k, kg]) => ({ formula: k, weight: massOut(kg, units), bmi: round(kg / (m * m), 1) })),
    },
    assumptions: [
      'Each formula adds a fixed weight per inch of height above 5 feet (152.4 cm).',
      'The formulas date from 1964 to 1983 and were made for drug dosing or insurance tables, not as health targets.',
    ],
  };
}

// ---- Pregnancy dating: Naegele's rule (LMP + 280 days), ACOG Committee Opinion 700 ----

const OFFSET = { lmp: 280, conception: 266, ivf3: 263, ivf5: 261 };
const MILESTONES = [
  ['conception', 14], ['firstEnd', 97], ['second', 98], ['third', 196],
  ['earlyTerm', 259], ['fullTerm', 273], ['due', 280], ['lateTerm', 287], ['postTerm', 294],
];
export const hlTrimester = (days) => (days < 98 ? 'first' : days < 196 ? 'second' : 'third');
const MAX_GA = 308; // 44 weeks

export function hlDueDate({ method = 'lmp', start, cycle = 28, onDate }) {
  option(method, 'method', Object.keys(OFFSET));
  const t0 = date(start, 'start');
  const tOn = date(onDate, 'onDate');
  if (method === 'lmp') {
    if (!Number.isInteger(cycle)) throw new EngineInputError('required', 'cycle');
    range(cycle, 'cycle', 20, 45);
  }
  const edd = t0 + (OFFSET[method] + (method === 'lmp' ? cycle - 28 : 0)) * DAY;
  const lmpEq = edd - 280 * DAY;
  const ga = Math.round((tOn - lmpEq) / DAY);
  const inRange = ga >= 0 && ga <= MAX_GA;
  return {
    values: {
      dueDate: iso(edd),
      lmpEquivalent: iso(lmpEq),
      conception: iso(lmpEq + 14 * DAY),
      gestationalAge: inRange ? weeksDays(ga) : null,
      trimester: inRange ? hlTrimester(ga) : null,
      daysToDue: inRange && ga <= 280 ? 280 - ga : null,
      table: MILESTONES.map(([key, d]) => ({ milestone: key, ga: weeksDays(d), date: iso(lmpEq + d * DAY) })),
    },
    assumptions: [
      'Due date = first day of the last menstrual period + 280 days (Naegele\'s rule), moved by the cycle length minus 28 days.',
      'From conception + 266 days; from an IVF transfer + 263 days (day 3 embryo) or + 261 days (day 5 embryo), as in ACOG Committee Opinion 700.',
      'Trimesters as ACOG counts them: up to 13 weeks 6 days, 14 weeks 0 days to 27 weeks 6 days, then from 28 weeks 0 days.',
    ],
  };
}

export function hlPregnancyWeek({ mode = 'due', lmp, dueDate, onDate }) {
  option(mode, 'mode', ['lmp', 'due']);
  const tOn = date(onDate, 'onDate');
  const start = mode === 'lmp' ? date(lmp, 'lmp') : date(dueDate, 'dueDate') - 280 * DAY;
  const ga = Math.round((tOn - start) / DAY);
  if (ga < 0) throw new EngineInputError('below_min', 'onDate');
  if (ga > MAX_GA) throw new EngineInputError('above_max', 'onDate');
  const edd = start + 280 * DAY;
  const [w, d] = weeksDays(ga);
  return {
    values: {
      gestationalAge: [w, d],
      weekOf: w + 1,
      trimester: hlTrimester(ga),
      dueDate: iso(edd),
      lmpEquivalent: iso(start),
      daysToDue: ga <= 280 ? 280 - ga : null,
      pctOf40: round(Math.min(ga, 280) / 280 * 100, 1),
      weekStart: iso(start + w * 7 * DAY),
      weekEnd: iso(start + (w * 7 + 6) * DAY),
    },
    assumptions: [
      'Gestational age counts from the first day of the last menstrual period, two weeks before conception in a 28 day cycle.',
      'From a due date the start is the due date minus 280 days.',
    ],
  };
}

// ---- Ovulation and fertile window: calendar method ----

export function hlOvulation({ lmp, cycle = 28, luteal = 14 }) {
  const t0 = date(lmp, 'lmp');
  if (!Number.isInteger(cycle)) throw new EngineInputError('required', 'cycle');
  range(cycle, 'cycle', 20, 45);
  if (!Number.isInteger(luteal)) throw new EngineInputError('required', 'luteal');
  range(luteal, 'luteal', 10, 16);
  if (cycle - luteal < 6) throw new EngineInputError('above_max', 'luteal');
  const rows = [0, 1, 2].map((i) => {
    const start = t0 + i * cycle * DAY;
    const next = start + cycle * DAY;
    const ov = next - luteal * DAY;
    return { cycle: i + 1, periodStart: iso(start), fertileStart: iso(ov - 5 * DAY), ovulation: iso(ov), fertileEnd: iso(ov), nextPeriod: iso(next) };
  });
  return {
    values: {
      ovulation: rows[0].ovulation,
      fertileStart: rows[0].fertileStart,
      fertileEnd: rows[0].fertileEnd,
      nextPeriod: rows[0].nextPeriod,
      cycleDay: cycle - luteal + 1,
      table: rows,
    },
    assumptions: [
      'Ovulation is estimated as the next period start minus the luteal phase (14 days unless you change it).',
      'Fertile window: the 5 days before ovulation and the day of ovulation (Wilcox et al. 1995).',
    ],
  };
}

// ---- Target heart rate: Tanaka (2001) HRmax and Karvonen heart rate reserve ----

const ZONES = [[50, 60], [60, 70], [70, 80], [80, 90], [90, 100]];

export function hlHeartRate({ age, resting = 65, measuredMax = 0 }) {
  if (!Number.isInteger(age)) throw new EngineInputError('required', 'age');
  range(age, 'age', 18, 90);
  if (!Number.isInteger(resting)) throw new EngineInputError('required', 'resting');
  range(resting, 'resting', 30, 120);
  if (!Number.isInteger(measuredMax)) throw new EngineInputError('required', 'measuredMax');
  range(measuredMax, 'measuredMax', 0, 230);
  const tanaka = Math.round(208 - 0.7 * age);
  const fox = 220 - age;
  const max = measuredMax > 0 ? measuredMax : tanaka;
  if (max <= resting + 20) throw new EngineInputError('below_min', 'measuredMax');
  const reserve = max - resting;
  const pctMax = (p) => Math.round(max * p / 100);
  const karv = (p) => Math.round(resting + reserve * p / 100);
  const span = (a, b) => `${a} to ${b} bpm`;
  return {
    values: {
      max,
      tanaka,
      fox,
      reserve,
      moderateMax: span(pctMax(64), pctMax(76)),
      vigorousMax: span(pctMax(77), pctMax(95)),
      moderateHrr: span(karv(40), karv(59)),
      vigorousHrr: span(karv(60), karv(89)),
      table: ZONES.map(([a, b], i) => ({ zone: `z${i + 1}`, pct: `${a} to ${b}%`, fromMax: pctMax(a), toMax: pctMax(b), fromHrr: karv(a), toHrr: karv(b) })),
    },
    assumptions: [
      'Maximum heart rate = 208 - 0.7 x age (Tanaka 2001) unless you enter a measured maximum.',
      'Karvonen: target = resting rate + share x (maximum - resting rate).',
    ],
  };
}

// ---- Water: EFSA 2010 and NASEM (IOM) 2004 adequate intakes of total water ----

export const HL_WATER = { efsa: { female: 2.0, male: 2.5 }, nasem: { female: 2.7, male: 3.7 } };
export const HL_SWEAT = { light: 0.5, moderate: 1.0, heavy: 1.5 };
const DRINK_SHARE = 0.8;
const FLOZ = 29.5735295625; // mL per US fluid ounce

export function hlWater({ sex, reference = 'efsa', exerciseMin = 0, sweat = 'moderate' }) {
  option(sex, 'sex', SEXES);
  option(reference, 'reference', ['efsa', 'nasem']);
  option(sweat, 'sweat', Object.keys(HL_SWEAT));
  if (!Number.isInteger(exerciseMin)) throw new EngineInputError('required', 'exerciseMin');
  range(exerciseMin, 'exerciseMin', 0, 600);
  const ai = HL_WATER[reference][sex];
  const other = HL_WATER[reference === 'efsa' ? 'nasem' : 'efsa'][sex];
  // Unrounded litres: each figure shown is rounded once, from these.
  const extra = HL_SWEAT[sweat] * exerciseMin / 60;
  const drinks = ai * DRINK_SHARE + extra;
  return {
    values: {
      total: round(ai + extra, 2),
      drinks: round(drinks, 2),
      food: round(ai * (1 - DRINK_SHARE), 2),
      exercise: round(extra, 2),
      glasses: round(drinks * 1000 / 250, 1),
      flOz: Math.round(drinks * 1000 / FLOZ),
      cups: round(drinks * 1000 / (8 * FLOZ), 1),
      reference: ai,
      // Like for like with the total: the other reference plus the same exercise extra.
      other: round(other + extra, 2),
    },
    assumptions: [
      'Adequate intakes of total water from drinks and food for adults: EFSA 2010 or NASEM (IOM) 2004.',
      'About 80% of total water comes from drinks and 20% from food.',
      'Exercise adds the sweat loss: the sweat rate picked x the exercise time, all from drinks.',
    ],
  };
}

// ---- Calories burned: MET x body weight x time (2024 Adult Compendium) ----

// [code, MET] from the 2024 Adult Compendium of Physical Activities.
export const HL_ACTIVITIES = {
  walk25: ['17170', 3.0], walk3: ['17190', 3.8], walk35: ['17200', 4.8], walk4: ['17220', 5.5],
  dog: ['17165', 3.0], hike: ['17080', 6.0], stairs: ['17131', 6.8],
  jog: ['12020', 7.5], run5: ['12030', 8.5], run6: ['12050', 9.3], run75: ['12080', 11.8],
  bike10: ['01020', 6.8], bike12: ['01030', 8.0], bikeStat: ['01200', 6.8],
  swimSlow: ['18240', 5.8], swimLeisure: ['18310', 6.0],
  elliptical: ['02048', 5.0], rower: ['02071', 5.0], weights: ['02054', 3.5], aerobic: ['02000', 7.3],
  rope: ['02068', 11.0], yoga: ['02150', 2.3], dance: ['03042', 6.0],
  tennis: ['15675', 6.8], soccer: ['15610', 7.0], basketball: ['15055', 7.5], golf: ['15265', 4.3],
  garden: ['08245', 3.8], cleaning: ['05030', 3.3],
};

export function hlCaloriesBurned({ units = 'metric', weight, activity = 'walk35', minutes = 30 }) {
  option(units, 'units', UNITS);
  const kg = massKg(weight, units);
  option(activity, 'activity', Object.keys(HL_ACTIVITIES));
  range(minutes, 'minutes', 1, 600);
  const h = minutes / 60;
  const [code, met] = HL_ACTIVITIES[activity];
  const kcal = Math.round(met * kg * h);
  return {
    values: {
      kcal,
      kj: Math.round(met * kg * h * KJ),
      net: Math.round((met - 1) * kg * h),
      perHour: Math.round(met * kg),
      met,
      code,
      table: Object.entries(HL_ACTIVITIES).map(([key, [c, m]]) => ({ activity: key, code: c, met: m, kcal: Math.round(m * kg * h) })),
    },
    assumptions: [
      'Energy = MET x body weight in kg x hours, taking 1 MET as 1 kcal per kg per hour.',
      'MET values and codes from the 2024 Adult Compendium of Physical Activities (adults 19 to 59).',
    ],
  };
}

// ---- Body surface area: Mosteller (1987), Du Bois and Du Bois (1916), Haycock (1978) ----

export const hlMosteller = (cm, kg) => Math.sqrt(cm * kg / 3600);
export const hlDuBois = (cm, kg) => 0.007184 * kg ** 0.425 * cm ** 0.725;
export const hlHaycock = (cm, kg) => 0.024265 * kg ** 0.5378 * cm ** 0.3964;

export function hlBodySurface({ units = 'metric', height, weight }) {
  option(units, 'units', UNITS);
  const cm = lengthCm(height, 'height', units);
  const kg = massKg(weight, units);
  const m2 = (x) => ({ n: round(x, 2), u: 'm²' });
  const mo = hlMosteller(cm, kg);
  return {
    values: {
      mosteller: m2(mo),
      dubois: m2(hlDuBois(cm, kg)),
      haycock: m2(hlHaycock(cm, kg)),
      ft2: { n: round(mo / 0.09290304, 1), u: 'ft²' },
      height: heightText(cm, units),
    },
    assumptions: [
      'Mosteller: BSA = square root of (height in cm x weight in kg / 3600).',
      'Du Bois: 0.007184 x W^0.425 x H^0.725; Haycock: 0.024265 x W^0.5378 x H^0.3964 (W in kg, H in cm).',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: {
    hlBmi, hlBmr, hlTdee, hlBodyFat, hlIdealWeight, hlDueDate, hlOvulation,
    hlPregnancyWeek, hlHeartRate, hlWater, hlCaloriesBurned, hlBodySurface,
  },
};
