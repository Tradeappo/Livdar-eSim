// Family sportsize: engine functions (owned by its builder).
//
// Sport sizing and fitness estimates: an estimated VO2 max from four published
// field tests, a ski length from height and level, and a bike frame or kids
// wheel size from inseam or height. Pure functions; inputs are validated here.
// Unit conversions are exact by definition (1 in = 2.54 cm, 1 ft = 12 in,
// 1 mile = 1,609.344 m, 1 lb = 0.45359237 kg). The ski offsets, the bike frame
// factors, the letter size bands and the kids wheel chart are rules of thumb
// that differ between manufacturers, and each tool says so on its page.

import { EngineInputError, round } from '../../core.js';

const need = (v, field, { min = -Infinity, max = Infinity } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};
const fmt = (x, d = 2) => String(round(x, d));
const step = (s, working, value) => ({ step: s, working, value });
const IN = 2.54; // cm
const MILE = 1609.344; // m
const LB = 0.45359237; // kg

// ---- VO2 max ----------------------------------------------------------------

export const SZ_VO2_METHODS = ['hr', 'cooper', 'run15', 'rockport'];
export const SZ_VO2_LIMITS = {
  age: [18, 90], hrRest: [30, 120], hrMax: [100, 230],
  distM: [1000, 5000], distMi: [0.6, 3.1], kg: [30, 250], lb: [66, 550],
  runMin: [5, 30], walkMin: [8, 25], sec: [0, 59.99], hrWalk: [60, 220],
};

export function szVo2Max({ method = 'hr', unit = 'metric', age = 35, hrRest = 60, hrMax = 0, distance, runMinutes = 12, runSeconds = 0, walkMinutes = 15, walkSeconds = 0, weight, sex = 'male', hrEnd = 120 }) {
  oneOf(method, SZ_VO2_METHODS, 'method');
  oneOf(unit, ['metric', 'imperial'], 'unit');
  const L = SZ_VO2_LIMITS;
  const rows = [];
  let vo2;
  let hrMaxUsed = null, hrMaxSource = null, distanceM = null, timeMin = null, absolute = null;
  const assumptions = ['The result is an estimate from a field test equation, not a laboratory measurement.'];

  if (method === 'hr') {
    const rest = need(hrRest, 'hrRest', { min: L.hrRest[0], max: L.hrRest[1] });
    if (hrMax === 0 || hrMax === undefined || hrMax === null) {
      const a = need(age, 'age', { min: L.age[0], max: L.age[1] });
      hrMaxUsed = 208 - 0.7 * a;
      hrMaxSource = 'tanaka';
      rows.push(step('Maximum heart rate, Tanaka estimate', `208 - 0.7 x ${a} = ${fmt(hrMaxUsed, 1)} bpm`, { n: round(hrMaxUsed, 1), u: 'bpm' }));
      assumptions.push('No maximum heart rate was entered, so the Tanaka estimate from age is used.');
    } else {
      hrMaxUsed = need(hrMax, 'hrMax', { min: L.hrMax[0], max: L.hrMax[1] });
      hrMaxSource = 'entered';
      rows.push(step('Maximum heart rate, as entered', `${fmt(hrMaxUsed, 1)} bpm`, { n: round(hrMaxUsed, 1), u: 'bpm' }));
    }
    if (hrMaxUsed <= rest) throw new EngineInputError('below_min', 'hrMax');
    vo2 = 15.3 * hrMaxUsed / rest;
    rows.push(step('Ratio of maximum to resting heart rate', `${fmt(hrMaxUsed, 1)} / ${fmt(rest, 1)} = ${fmt(hrMaxUsed / rest, 4)}`, { n: round(hrMaxUsed / rest, 4) }));
    rows.push(step('Uth Sorensen equation', `15.3 x ${fmt(hrMaxUsed / rest, 4)} = ${fmt(vo2, 2)}`, { n: round(vo2, 2), u: 'ml/kg/min' }));
  } else if (method === 'cooper') {
    const lim = unit === 'metric' ? L.distM : L.distMi;
    const d = need(distance, 'distance', { min: lim[0], max: lim[1] });
    distanceM = unit === 'metric' ? d : d * MILE;
    if (unit === 'imperial') rows.push(step('Distance in metres', `${fmt(d, 3)} mi x 1,609.344 = ${fmt(distanceM, 1)} m`, { n: round(distanceM, 1), u: 'm' }));
    vo2 = (distanceM - 504.9) / 44.73;
    rows.push(step('Subtract 504.9', `${fmt(distanceM, 1)} - 504.9 = ${fmt(distanceM - 504.9, 1)}`, { n: round(distanceM - 504.9, 1) }));
    rows.push(step('Divide by 44.73', `${fmt(distanceM - 504.9, 1)} / 44.73 = ${fmt(vo2, 2)}`, { n: round(vo2, 2), u: 'ml/kg/min' }));
  } else if (method === 'run15') {
    const m = need(runMinutes, 'runMinutes', { min: L.runMin[0], max: L.runMin[1] });
    const s = need(runSeconds, 'runSeconds', { min: L.sec[0], max: L.sec[1] });
    timeMin = m + s / 60;
    vo2 = 483 / timeMin + 3.5;
    rows.push(step('Time in minutes', `${fmt(m, 0)} + ${fmt(s, 2)} / 60 = ${fmt(timeMin, 4)} min`, { n: round(timeMin, 4), u: 'min' }));
    rows.push(step('Divide 483 by the time', `483 / ${fmt(timeMin, 4)} = ${fmt(483 / timeMin, 2)}`, { n: round(483 / timeMin, 2) }));
    rows.push(step('Add 3.5', `${fmt(483 / timeMin, 2)} + 3.5 = ${fmt(vo2, 2)}`, { n: round(vo2, 2), u: 'ml/kg/min' }));
  } else {
    const wLim = unit === 'metric' ? L.kg : L.lb;
    const w = need(weight, 'weight', { min: wLim[0], max: wLim[1] });
    const wLb = unit === 'metric' ? w / LB : w;
    const a = need(age, 'age', { min: L.age[0], max: L.age[1] });
    oneOf(sex, ['male', 'female'], 'sex');
    const sx = sex === 'male' ? 1 : 0;
    const m = need(walkMinutes, 'walkMinutes', { min: L.walkMin[0], max: L.walkMin[1] });
    const s = need(walkSeconds, 'walkSeconds', { min: L.sec[0], max: L.sec[1] });
    const hr = need(hrEnd, 'hrEnd', { min: L.hrWalk[0], max: L.hrWalk[1] });
    timeMin = m + s / 60;
    const parts = [0.0769 * wLb, 0.3877 * a, 6.315 * sx, 3.2649 * timeMin, 0.1565 * hr];
    vo2 = 132.853 - parts[0] - parts[1] + parts[2] - parts[3] - parts[4];
    if (unit === 'metric') rows.push(step('Weight in pounds', `${fmt(w, 1)} kg / 0.45359237 = ${fmt(wLb, 2)} lb`, { n: round(wLb, 2), u: 'lb' }));
    rows.push(step('Time in minutes', `${fmt(m, 0)} + ${fmt(s, 2)} / 60 = ${fmt(timeMin, 4)} min`, { n: round(timeMin, 4), u: 'min' }));
    rows.push(step('Weight term', `0.0769 x ${fmt(wLb, 2)} = ${fmt(parts[0], 3)}`, { n: round(parts[0], 3) }));
    rows.push(step('Age term', `0.3877 x ${a} = ${fmt(parts[1], 3)}`, { n: round(parts[1], 3) }));
    rows.push(step('Sex term (1 male, 0 female)', `6.315 x ${sx} = ${fmt(parts[2], 3)}`, { n: round(parts[2], 3) }));
    rows.push(step('Time term', `3.2649 x ${fmt(timeMin, 4)} = ${fmt(parts[3], 3)}`, { n: round(parts[3], 3) }));
    rows.push(step('Heart rate term', `0.1565 x ${fmt(hr, 0)} = ${fmt(parts[4], 3)}`, { n: round(parts[4], 3) }));
    rows.push(step('Rockport equation', `132.853 - ${fmt(parts[0], 3)} - ${fmt(parts[1], 3)} + ${fmt(parts[2], 3)} - ${fmt(parts[3], 3)} - ${fmt(parts[4], 3)} = ${fmt(vo2, 2)}`, { n: round(vo2, 2), u: 'ml/kg/min' }));
    absolute = vo2 * (wLb * LB) / 1000;
  }
  // Only the Rockport equation can fall to zero inside the input bounds (a very
  // slow walk with a high weight and age): outside what the equation covers.
  if (!(vo2 > 0)) throw new EngineInputError('above_max', 'walkMinutes');
  const formula = {
    hr: 'VO2 max = 15.3 x HRmax / HRrest',
    cooper: 'VO2 max = (distance in m - 504.9) / 44.73',
    run15: 'VO2 max = 483 / time in min + 3.5',
    rockport: 'VO2 max = 132.853 - 0.0769 W(lb) - 0.3877 age + 6.315 sex - 3.2649 t(min) - 0.1565 HR',
  }[method];
  return {
    values: {
      vo2: round(vo2, 1),
      method,
      formula,
      mets: round(vo2 / 3.5, 1),
      hrMax: hrMaxUsed === null ? null : round(hrMaxUsed, 1),
      hrMaxSource,
      distanceM: distanceM === null ? null : round(distanceM, 0),
      timeMin: timeMin === null ? null : round(timeMin, 2),
      absolute: absolute === null ? null : round(absolute, 2),
      rows,
    },
    assumptions,
  };
}

// ---- Ski length -------------------------------------------------------------

// Offsets from body height in cm: common shop rules of thumb, not a standard.
export const SZ_SKI_LEVELS = {
  adultBeginner: [-20, -12], adultIntermediate: [-12, -5], adultAdvanced: [-5, 5],
  childBeginner: [-30, -20], childIntermediate: [-20, -12], childAdvanced: [-12, -5],
};
export const SZ_SKI_TYPE_ADJ = { allMountain: 0, carving: -5, freeride: 5, park: -5, touring: -5 };
export const SZ_SKI_XC = { xcClassic: [20, 30], xcSkate: [10, 15] };
const SKI_TYPES = [...Object.keys(SZ_SKI_TYPE_ADJ), ...Object.keys(SZ_SKI_XC)];
export const SZ_SKI_LIMITS = { heightCm: [80, 230], weightKg: [20, 200], weightLb: [44, 440], offset: [-50, 40], typeAdj: [-20, 20], xc: [0, 50] };

export function szSkiSize({ skiType = 'allMountain', skier = 'adultIntermediate', unit = 'cm', heightCm, heightFt, heightIn, weight = 0, offLow = -12, offHigh = -5, typeAdj = 0, xcLow = 20, xcHigh = 30 }) {
  oneOf(skiType, SKI_TYPES, 'skiType');
  oneOf(unit, ['cm', 'ftin'], 'unit');
  const L = SZ_SKI_LIMITS;
  let h;
  if (unit === 'cm') h = need(heightCm, 'heightCm', { min: L.heightCm[0], max: L.heightCm[1] });
  else {
    const ft = need(heightFt, 'heightFt', { min: 0 });
    const inch = need(heightIn, 'heightIn', { min: 0, max: 11.99 });
    h = (ft * 12 + inch) * IN;
    if (h < L.heightCm[0]) throw new EngineInputError('below_min', 'heightFt');
    if (h > L.heightCm[1]) throw new EngineInputError('above_max', 'heightFt');
  }
  const xc = skiType in SZ_SKI_XC;
  // Weight and skier level are off the form for a cross-country ski: a value left
  // from an alpine ski is neither checked nor used.
  let wKg = 0;
  if (!xc) {
    const wLim = unit === 'cm' ? L.weightKg : L.weightLb;
    const w = need(weight, 'weight', { min: 0, max: wLim[1] });
    if (w > 0 && w < wLim[0]) throw new EngineInputError('below_min', 'weight');
    wKg = unit === 'cm' ? w : w * LB;
  }
  const assumptions = ['Ski lengths are rules of thumb from manufacturers and shops; they differ between brands and models.'];
  let lo, hi, adj = null, lean = null;
  if (xc) {
    const a = need(xcLow, 'xcLow', { min: L.xc[0], max: L.xc[1] });
    const b = need(xcHigh, 'xcHigh', { min: L.xc[0], max: L.xc[1] });
    lo = h + Math.min(a, b);
    hi = h + Math.max(a, b);
    assumptions.push('Cross-country skis are also sized by weight on the maker\'s chart; height alone is a starting point.');
  } else {
    oneOf(skier, Object.keys(SZ_SKI_LEVELS), 'skier');
    const a = need(offLow, 'offLow', { min: L.offset[0], max: L.offset[1] });
    const b = need(offHigh, 'offHigh', { min: L.offset[0], max: L.offset[1] });
    adj = need(typeAdj, 'typeAdj', { min: L.typeAdj[0], max: L.typeAdj[1] });
    lo = h + Math.min(a, b) + adj;
    hi = h + Math.max(a, b) + adj;
    if (wKg > 0 && skier.startsWith('adult') && h >= 140) {
      // Place the skier in the range by weight: at or below 0.9 x the
      // reference weight (height in cm - 100) the short end, at or above
      // 1.1 x the long end, in between in proportion. A LIVDAR convention.
      const ref = h - 100;
      lean = Math.min(1, Math.max(0, (wKg / ref - 0.9) / 0.2));
      assumptions.push('Weight places you in the range: lighter skiers toward the short end, heavier skiers toward the long end.');
    } else assumptions.push('The suggested length is the middle of the range.');
  }
  const pick = lo + (lean ?? 0.5) * (hi - lo);
  const rowFor = (level, [a, b], add) => ({ level, from: Math.round(h + a + add), to: Math.round(h + b + add), mid: Math.round(h + (a + b) / 2 + add) });
  const group = !xc && skier.startsWith('child') ? 'child' : 'adult';
  const table = [
    ...['Beginner', 'Intermediate', 'Advanced'].map((lv) => rowFor(group + lv, SZ_SKI_LEVELS[group + lv], adj ?? 0)),
    rowFor('xcClassic', SZ_SKI_XC.xcClassic, 0),
    rowFor('xcSkate', SZ_SKI_XC.xcSkate, 0),
  ];
  return {
    values: {
      length: { n: Math.round(pick), u: 'cm' },
      shortest: { n: Math.round(lo), u: 'cm' },
      longest: { n: Math.round(hi), u: 'cm' },
      lengthIn: round(Math.round(pick) / IN, 1),
      heightCm: round(h, 1),
      typeAdj: adj,
      leanPct: lean === null ? null : round(lean * 100, 0),
      table,
    },
    assumptions,
  };
}

// ---- Bike size --------------------------------------------------------------

export const SZ_BIKE_TYPES = ['road', 'mountain', 'hybrid', 'kids'];
export const SZ_BIKE_FACTORS = { road: 0.665, mountain: 0.574, hybrid: 0.685 };
// Letter bands, lower bounds: XS, S, M, L, XL, XXL. Below the first: XXS.
export const SZ_BIKE_LETTERS = { cm: [47, 51, 54, 56, 59, 62], in: [13, 15, 17, 19, 21, 23] };
const LETTERS = ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl'];
// Kids wheel chart in cm of rider height: typical range and the pick band.
export const SZ_KIDS_WHEELS = [
  { wheel: 12, from: 85, to: 100, pickFrom: 0 },
  { wheel: 14, from: 95, to: 110, pickFrom: 95 },
  { wheel: 16, from: 105, to: 120, pickFrom: 105 },
  { wheel: 20, from: 115, to: 135, pickFrom: 115 },
  { wheel: 24, from: 130, to: 150, pickFrom: 130 },
  { wheel: 26, from: 145, to: 165, pickFrom: 145 },
];
export const SZ_BIKE_LIMITS = { heightCm: [80, 220], inseamCm: [35, 110], ratio: [0.4, 0.5], factor: [0.4, 0.8] };

const letterOf = (size, bands) => {
  let i = 0;
  while (i < bands.length && size >= bands[i]) i += 1;
  return i;
};

export function szBikeSize({ bikeType = 'road', unit = 'cm', height, inseam = 0, inseamRatio = 0.45, factor }) {
  oneOf(bikeType, SZ_BIKE_TYPES, 'bikeType');
  oneOf(unit, ['cm', 'in'], 'unit');
  const L = SZ_BIKE_LIMITS;
  const k = unit === 'cm' ? 1 : IN;
  const hRaw = need(height, 'height', { min: 0 });
  const hCm = hRaw * k;
  if (hCm < L.heightCm[0]) throw new EngineInputError('below_min', 'height');
  if (hCm > L.heightCm[1]) throw new EngineInputError('above_max', 'height');
  const assumptions = [];
  if (bikeType === 'kids') {
    let i = 0;
    while (i + 1 < SZ_KIDS_WHEELS.length && hCm >= SZ_KIDS_WHEELS[i + 1].pickFrom) i += 1;
    const pick = SZ_KIDS_WHEELS[i];
    const alt = SZ_KIDS_WHEELS.find((x) => x !== pick && hCm >= x.from && hCm <= x.to) || null;
    assumptions.push('Kids bike sizes follow a typical height chart; the child should reach the ground with the balls of both feet.');
    if (hCm < SZ_KIDS_WHEELS[0].from) assumptions.push('Below the usual range for a pedal bike: a balance bike is the usual choice.');
    if (pick.wheel === 26) assumptions.push('At this height an adult XS frame or a 26 in wheel youth bike is the usual next step.');
    return {
      values: {
        size: { n: pick.wheel, u: 'in' }, frameCm: null, frameIn: null, letter: null, alsoLetter: null,
        alsoWheel: alt ? { n: alt.wheel, u: 'in' } : null, inseamCm: null, inseamSource: null, saddleCm: null, mtbAltIn: null,
        heightCm: round(hCm, 1),
        table: SZ_KIDS_WHEELS.map((x) => ({ label: `w${x.wheel}`, from: { n: unit === 'cm' ? x.from : round(x.from / IN, 1), u: unit === 'cm' ? 'cm' : 'in' }, to: { n: unit === 'cm' ? x.to : round(x.to / IN, 1), u: unit === 'cm' ? 'cm' : 'in' }, fits: x === pick ? 'pick' : x === alt ? 'alt' : null })),
      },
      assumptions,
    };
  }
  const r = need(inseamRatio, 'inseamRatio', { min: L.ratio[0], max: L.ratio[1] });
  const fac = need(factor ?? SZ_BIKE_FACTORS[bikeType], 'factor', { min: L.factor[0], max: L.factor[1] });
  const ins = need(inseam, 'inseam', { min: 0 });
  let inseamCm, source;
  if (ins === 0) {
    inseamCm = hCm * r;
    source = 'estimated';
    assumptions.push('No inseam was entered, so it is estimated from height; a measured inseam is more reliable.');
  } else {
    inseamCm = ins * k;
    if (inseamCm < L.inseamCm[0]) throw new EngineInputError('below_min', 'inseam');
    if (inseamCm > L.inseamCm[1]) throw new EngineInputError('above_max', 'inseam');
    source = 'measured';
  }
  const frameCm = inseamCm * fac;
  const frameIn = frameCm / IN;
  const mtb = bikeType === 'mountain';
  const shown = mtb ? round(frameIn, 1) : round(frameCm, 1);
  const bands = mtb ? SZ_BIKE_LETTERS.in : SZ_BIKE_LETTERS.cm;
  const li = letterOf(shown, bands);
  // Within 1 cm (0.5 in) of a band edge, the neighbouring letter also fits.
  const near = mtb ? 0.5 : 1;
  let alsoLetter = null;
  if (li < bands.length && bands[li] - shown <= near) alsoLetter = LETTERS[li + 1];
  else if (li > 0 && shown - bands[li - 1] < near) alsoLetter = LETTERS[li - 1];
  assumptions.push('Frame sizes and letter sizes differ between brands: check the maker\'s chart and test ride when you can.');
  const u = mtb ? 'in' : 'cm';
  const table = LETTERS.map((l, i) => ({
    label: l,
    from: i === 0 ? null : { n: bands[i - 1], u },
    to: i === LETTERS.length - 1 ? null : { n: round(bands[i] - 0.1, 1), u },
    fits: i === li ? 'pick' : l === alsoLetter ? 'alt' : null,
  }));
  return {
    values: {
      size: { n: shown, u },
      frameCm: round(frameCm, 1),
      frameIn: round(frameIn, 1),
      letter: LETTERS[li],
      alsoLetter,
      alsoWheel: null,
      inseamCm: round(inseamCm, 1),
      inseamSource: source,
      saddleCm: round(inseamCm * 0.883, 1),
      mtbAltIn: mtb ? round((inseamCm / IN) * 0.66 - 4, 1) : null,
      heightCm: round(hCm, 1),
      table,
    },
    assumptions,
  };
}

export const ENGINES = { EVERYDAY: { szVo2Max, szSkiSize, szBikeSize } };
