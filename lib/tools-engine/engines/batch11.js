// Batch 11 engines: shopping, money over time, home projects, weather, travel
// arithmetic and school grades, computed in the page with no data source.
//
// Pure functions: the same input always gives the same output. Each returns
// { values, assumptions } and throws EngineInputError(code, field) on input
// the formula cannot take.

import { EngineInputError } from '../core.js';
import { dewPointC } from './weather.js';
import { convertUnits } from './units.js';

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

// ---- Unit price ------------------------------------------------------------

// Every unit maps to a base unit of its dimension: grams, millilitres or
// pieces. The shelf price is shown per kilogram, per litre or per piece, the
// way EU unit price labels (Directive 98/6/EC) and US shelf tags show it.
const UNIT = {
  g: ['mass', 1], kg: ['mass', 1000], oz: ['mass', 28.349523125], lb: ['mass', 453.59237],
  ml: ['volume', 1], l: ['volume', 1000], flOz: ['volume', 29.5735295625], gal: ['volume', 3785.411784],
  pc: ['count', 1],
};
const PER = { mass: { key: 'perKg', base: 1000 }, volume: { key: 'perL', base: 1000 }, count: { key: 'perPiece', base: 1 } };

export function unitPrice(input) {
  const items = [];
  for (const id of ['a', 'b', 'c']) {
    const price = input[`price${id.toUpperCase()}`];
    const qty = input[`qty${id.toUpperCase()}`];
    const unit = input[`unit${id.toUpperCase()}`];
    if (id === 'c' && !(price > 0 && qty > 0)) continue; // the third item is optional
    if (!(price >= 0)) throw new EngineInputError('below_min', `price${id.toUpperCase()}`);
    if (!(qty > 0)) throw new EngineInputError('below_min', `qty${id.toUpperCase()}`);
    if (!UNIT[unit]) throw new EngineInputError('invalid_option', `unit${id.toUpperCase()}`);
    items.push({ id, price, qty, unit });
  }
  const dim = UNIT[items[0].unit][0];
  for (const it of items) if (UNIT[it.unit][0] !== dim) throw new EngineInputError('invalid_option', `unit${it.id.toUpperCase()}`);
  const per = PER[dim];
  const rows = items.map((it) => {
    const baseQty = it.qty * UNIT[it.unit][1];
    const unitP = (it.price / baseQty) * per.base;
    return { item: it.id, per: per.key, unitPrice: round(unitP, 4), per100: dim === 'count' ? null : round((it.price / baseQty) * 100, 4) };
  });
  const sorted = [...rows].sort((x, y) => x.unitPrice - y.unitPrice);
  const best = sorted[0]; const worst = sorted[sorted.length - 1];
  const savingPct = worst.unitPrice > 0 ? ((worst.unitPrice - best.unitPrice) / worst.unitPrice) * 100 : 0;
  const tie = sorted.length > 1 && Math.abs(sorted[1].unitPrice - best.unitPrice) < 1e-9;
  return {
    values: {
      best: tie ? 'tie' : best.item, bestUnitPrice: round(best.unitPrice, 2), per: per.key,
      savingPct: round(savingPct, 1), rows: rows.map((r) => ({ ...r, unitPrice: round(r.unitPrice, 2), per100: r.per100 == null ? null : round(r.per100, 2) })),
    },
    assumptions: [],
  };
}

// ---- Simple interest ---------------------------------------------------------

// I = P x r x t, with the same principal and rate compounded once a year
// alongside it, so the reader sees what simple interest leaves out.
export function simpleInterest({ principal, ratePct, years, months = 0 }) {
  if (!(principal >= 0)) throw new EngineInputError('below_min', 'principal');
  if (!(ratePct >= 0)) throw new EngineInputError('below_min', 'ratePct');
  const t = years + months / 12;
  if (!(t > 0)) throw new EngineInputError('below_min', 'years');
  const r = ratePct / 100;
  const interest = principal * r * t;
  const compound = principal * (1 + r) ** t;
  const table = [];
  const whole = Math.ceil(t);
  for (let y = 1; y <= Math.min(whole, 50); y++) {
    const ty = Math.min(y, t);
    table.push({ year: round(ty, 2), interest: round(principal * r * ty), balance: round(principal * (1 + r * ty)), compound: round(principal * (1 + r) ** ty) });
  }
  return {
    values: {
      interest: round(interest), total: round(principal + interest), perYear: round(principal * r),
      compoundTotal: round(compound), difference: round(compound - principal - interest), table,
    },
    assumptions: [],
  };
}

// ---- Margin and markup -------------------------------------------------------

// Margin is profit over the selling price; markup is profit over the cost.
export function marginMarkup({ mode, cost, value }) {
  if (!(cost >= 0)) throw new EngineInputError('below_min', 'cost');
  let price;
  if (mode === 'price') price = value;
  else if (mode === 'margin') {
    if (!(value < 100)) throw new EngineInputError('above_max', 'value');
    price = cost / (1 - value / 100);
  } else if (mode === 'markup') price = cost * (1 + value / 100);
  else throw new EngineInputError('invalid_option', 'mode');
  if (!(price > 0)) throw new EngineInputError('below_min', 'value');
  const profit = price - cost;
  const table = [10, 20, 25, 30, 40, 50, 60].map((m) => ({ margin: m, markup: round((m / (100 - m)) * 100, 2), price: round(cost / (1 - m / 100)) }));
  return {
    values: {
      price: round(price), profit: round(profit),
      marginPct: round((profit / price) * 100, 2),
      markupPct: cost > 0 ? round((profit / cost) * 100, 2) : null,
      table,
    },
    assumptions: [],
  };
}

// ---- Tiles -------------------------------------------------------------------

// Tiles over a rectangle: the area plus a waste allowance, divided by the
// area of one tile with its grout joint, rounded up; boxes rounded up too.
export function tiles({ system, length, width, tileL, tileW, jointMm = 3, wastePct = 10, perBox = 0, boxPrice = 0 }) {
  for (const [k, v] of Object.entries({ length, width, tileL, tileW })) if (!(v > 0)) throw new EngineInputError('below_min', k);
  if (wastePct < 0) throw new EngineInputError('below_min', 'wastePct');
  const imperial = system === 'imperial';
  if (!imperial && system !== 'metric') throw new EngineInputError('invalid_option', 'system');
  // Room in m (or ft), tile in cm (or in), joint in mm for both.
  const roomM2 = imperial ? length * width * 0.09290304 : length * width;
  const tileLcm = imperial ? tileL * 2.54 : tileL;
  const tileWcm = imperial ? tileW * 2.54 : tileW;
  const j = jointMm / 10;
  const tileM2 = ((tileLcm + j) * (tileWcm + j)) / 10000;
  const exact = roomM2 / tileM2;
  const needed = Math.ceil(exact * (1 + wastePct / 100) - 1e-9);
  const boxes = perBox > 0 ? Math.ceil(needed / perBox) : null;
  const cost = boxes != null && boxPrice > 0 ? round(boxes * boxPrice) : null;
  const table = [0, 5, 10, 15, 20].map((w) => ({ wastePct: w, tiles: Math.ceil(exact * (1 + w / 100) - 1e-9), boxes: perBox > 0 ? Math.ceil(Math.ceil(exact * (1 + w / 100) - 1e-9) / perBox) : null }));
  return {
    values: {
      tiles: needed, exact: round(exact, 1), area: imperial ? round(roomM2 / 0.09290304, 2) : round(roomM2, 2),
      areaUnit: imperial ? 'ft²' : 'm²', boxes, cost, table,
    },
    assumptions: [],
  };
}

// ---- Dew point and relative humidity -------------------------------------------

const toC = (f) => ((f - 32) * 5) / 9;
const toF = (c) => (c * 9) / 5 + 32;
// Relative humidity from the air and dew point temperatures (Magnus, the same
// constants as dewPointC, so the two directions agree).
const rhFrom = (Tc, Tdc) => {
  const a = 17.625; const b = 243.04;
  return 100 * Math.exp((a * Tdc) / (b + Tdc) - (a * Tc) / (b + Tc));
};
// Comfort by dew point, the scale US forecasters use (in °F: under 55 dry,
// 55 to 65 sticky, over 65 oppressive), in finer steps.
const comfort = (dpC) => (dpC < 10 ? 'dry' : dpC < 13 ? 'comfortable' : dpC < 16 ? 'pleasant' : dpC < 18 ? 'sticky' : dpC < 21 ? 'humid' : dpC < 24 ? 'muggy' : 'oppressive');

export function dewPoint({ mode, unit, temperature, humidity, dew }) {
  const f = unit === 'f';
  const Tc = f ? toC(temperature) : temperature;
  if (Tc < -60) throw new EngineInputError('below_min', 'temperature');
  if (Tc > 60) throw new EngineInputError('above_max', 'temperature');
  let dpC; let rh;
  if (mode === 'dew') {
    if (!(humidity > 0)) throw new EngineInputError('below_min', 'humidity');
    if (humidity > 100) throw new EngineInputError('above_max', 'humidity');
    rh = humidity; dpC = dewPointC(Tc, humidity);
  } else if (mode === 'rh') {
    const Td = f ? toC(dew) : dew;
    if (Td > Tc + 1e-9) throw new EngineInputError('above_max', 'dew');
    dpC = Td; rh = rhFrom(Tc, Td);
  } else throw new EngineInputError('invalid_option', 'mode');
  const show = (c) => ({ n: round(f ? toF(c) : c, 1), u: f ? '°F' : '°C' });
  const table = [30, 40, 50, 60, 70, 80, 90].map((h) => ({ humidity: h, dewPoint: show(dewPointC(Tc, h)), comfort: comfort(dewPointC(Tc, h)) }));
  return {
    values: {
      dewPoint: show(dpC), humidity: round(rh, 1), comfort: comfort(dpC),
      spread: { n: round(f ? (Tc - dpC) * 9 / 5 : Tc - dpC, 1), u: f ? '°F' : '°C' },
      table,
    },
    assumptions: [],
  };
}

// ---- Speed, distance and time ------------------------------------------------

export function speedDistanceTime({ mode, unit, distance, speed, hours = 0, minutes = 0 }) {
  const mi = unit === 'mi';
  if (!mi && unit !== 'km') throw new EngineInputError('invalid_option', 'unit');
  const h = hours + minutes / 60;
  let d; let v; let t;
  if (mode === 'speed') {
    if (!(distance > 0)) throw new EngineInputError('below_min', 'distance');
    if (!(h > 0)) throw new EngineInputError('below_min', 'hours');
    d = distance; t = h; v = d / t;
  } else if (mode === 'time') {
    if (!(distance > 0)) throw new EngineInputError('below_min', 'distance');
    if (!(speed > 0)) throw new EngineInputError('below_min', 'speed');
    d = distance; v = speed; t = d / v;
  } else if (mode === 'distance') {
    if (!(speed > 0)) throw new EngineInputError('below_min', 'speed');
    if (!(h > 0)) throw new EngineInputError('below_min', 'hours');
    v = speed; t = h; d = v * t;
  } else throw new EngineInputError('invalid_option', 'mode');
  const KM = 1.609344;
  const km = mi ? d * KM : d;
  const kmh = mi ? v * KM : v;
  const totalMin = Math.round(t * 60);
  // Pace per km or mile for walkers and runners, in minutes.
  const table = [5, 30, 50, 80, 100, 120].map((s) => ({ speed: s, minutes: Math.round((d / s) * 60) }));
  return {
    values: {
      // Quantities rounded once, for the page (1,234.549 km is 1,234.5 km, not 1,234.55 then 1,234.6).
      speed: { n: v, u: mi ? 'mph' : 'km/h' }, distance: { n: d, u: mi ? 'mi' : 'km' }, minutes: totalMin,
      kmh: round(kmh, 1), mph: round(kmh / KM, 1), km: round(km, 2), mi: round(km / KM, 2),
      paceMin: v > 0 ? round(60 / v, 2) : null, table,
    },
    assumptions: [],
  };
}

// ---- Weeks, days and hours in a year -------------------------------------------

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const dow = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
// An ISO year has 53 weeks when it starts on a Thursday, or on a Wednesday in
// a leap year (equivalently, 28 December falls in week 53).
const isoWeeks = (y) => (dow(y, 1, 1) === 4 || (isLeap(y) && dow(y, 1, 1) === 3) ? 53 : 52);
const weekdays = (y) => {
  let n = 0;
  const days = isLeap(y) ? 366 : 365;
  const start = dow(y, 1, 1);
  for (let i = 0; i < days; i++) { const w = (start + i) % 7; if (w !== 0 && w !== 6) n++; }
  return n;
};

export function yearLength({ year }) {
  if (!Number.isInteger(year) || year < 1583) throw new EngineInputError('below_min', 'year');
  if (year > 9999) throw new EngineInputError('above_max', 'year');
  const days = isLeap(year) ? 366 : 365;
  const table = [];
  // The year and the five after it, up to 9999, the last year the tool accepts.
  for (let y = year; y < Math.min(year + 6, 10000); y++) table.push({ year: y, days: isLeap(y) ? 366 : 365, isoWeeks: isoWeeks(y), weekdays: weekdays(y) });
  return {
    values: {
      days, weeks: [Math.floor(days / 7), days % 7], weeksDecimal: round(days / 7, 4),
      hours: days * 24, minutes: days * 1440, seconds: days * 86400,
      isoWeeks: isoWeeks(year), weekdays: weekdays(year), leap: isLeap(year) ? 'leap' : 'common', table,
    },
    assumptions: [],
  };
}

// ---- German grade points (Punkte in Noten) -------------------------------------

// The 15 point scale of the German upper secondary school (KMK agreement on
// the Gymnasiale Oberstufe): 15 to 13 points are grade 1, ... 0 points grade
// 6. The Abitur average is N = 17/3 - P/180 for a total P of 300 to 900
// points, cut (not rounded) to one decimal; 823 to 900 points give 1.0.
const GRADE = ['6', '5-', '5', '5+', '4-', '4', '4+', '3-', '3', '3+', '2-', '2', '2+', '1-', '1', '1+'];
const GRADE_DEC = [6.0, 5.3, 5.0, 4.7, 4.3, 4.0, 3.7, 3.3, 3.0, 2.7, 2.3, 2.0, 1.7, 1.3, 1.0, 0.7];
export function abiturGrade(P) {
  if (P >= 823) return 1.0;
  const n = 17 / 3 - P / 180;
  return Math.floor(n * 10 + 1e-9) / 10;
}
export function gradePoints({ mode, points }) {
  if (mode === 'points') {
    if (!Number.isInteger(points) || points < 0) throw new EngineInputError('below_min', 'points');
    if (points > 15) throw new EngineInputError('above_max', 'points');
    const table = Array.from({ length: 16 }, (_, i) => 15 - i).map((p) => ({ points: p, grade: GRADE[p], average: GRADE_DEC[p] }));
    return { values: { grade: GRADE[points], decimal: GRADE_DEC[points], status: points >= 5 ? 'pass' : 'deficit', table }, assumptions: [] };
  }
  if (mode === 'abitur') {
    if (!(points >= 300)) throw new EngineInputError('below_min', 'points');
    if (points > 900) throw new EngineInputError('above_max', 'points');
    const n = abiturGrade(points);
    // Points needed for each better average, a common next question.
    const table = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0].map((g) => {
      let need = 300;
      while (need <= 900 && abiturGrade(need) > g) need++;
      return { points: need, grade: g.toFixed(1), average: g };
    });
    return { values: { grade: n.toFixed(1), decimal: n, table }, assumptions: [] };
  }
  throw new EngineInputError('invalid_option', 'mode');
}

// ---- APR and APY ----------------------------------------------------------------

const PERIODS = { annual: 1, semiannual: 2, quarterly: 4, monthly: 12, weekly: 52, daily: 365 };
const apyOf = (apr, n) => (n === 'continuous' ? Math.exp(apr) - 1 : (1 + apr / PERIODS[n]) ** PERIODS[n] - 1);
const aprOf = (apy, n) => (n === 'continuous' ? Math.log(1 + apy) : PERIODS[n] * ((1 + apy) ** (1 / PERIODS[n]) - 1));

export function aprApy({ mode, ratePct, compounding }) {
  if (compounding !== 'continuous' && !PERIODS[compounding]) throw new EngineInputError('invalid_option', 'compounding');
  if (!(ratePct >= 0)) throw new EngineInputError('below_min', 'ratePct');
  if (ratePct > 1000) throw new EngineInputError('above_max', 'ratePct');
  const r = ratePct / 100;
  let apr; let apy;
  if (mode === 'toApy') { apr = r; apy = apyOf(r, compounding); } else if (mode === 'toApr') { apy = r; apr = aprOf(r, compounding); } else throw new EngineInputError('invalid_option', 'mode');
  const periodRate = compounding === 'continuous' ? null : round((apr / PERIODS[compounding]) * 100, 4);
  const table = [...Object.keys(PERIODS), 'continuous'].map((c) => ({ compounding: c, apy: round(apyOf(apr, c) * 100, 4) }));
  return { values: { apr: round(apr * 100, 4), apy: round(apy * 100, 4), periodRate, table }, assumptions: [] };
}

// ---- Unit pairs with their own headline ------------------------------------------

// A converter page for one pair (cm to feet, litres to ounces, pounds to
// ounces) shows that pair in the headline in both directions; every other
// unit of the dimension stays in the stats.
const feetInches = (m) => {
  const totalIn = m / 0.0254;
  let ft = Math.floor(totalIn / 12);
  let inch = Math.round((totalIn - ft * 12) * 10) / 10;
  if (inch >= 12) { ft += 1; inch = 0; }
  return `${ft} ft ${inch} in`;
};
// Stone and pounds, the way body weight is given in the UK and Ireland.
const stonePounds = (kg) => {
  const lb = kg / 0.45359237;
  let st = Math.floor(lb / 14);
  let rest = Math.round((lb - st * 14) * 10) / 10;
  if (rest >= 14) { st += 1; rest = 0; }
  return `${st} st ${rest} lb`;
};
const pairOf = (dimension, a, b, fallback) => (input) => {
  if (!(input.value >= 0)) throw new EngineInputError('negative_value', 'value');
  const to = input.from === a ? b : input.from === b ? a : fallback;
  const values = convertUnits({ ...input, to }, dimension);
  if (dimension === 'length') values.feetInches = feetInches(values.m.n);
  if (dimension === 'mass') values.stonePounds = stonePounds(values.kg.n);
  return { values };
};
export const cmFeet = pairOf('length', 'cm', 'ft', 'cm');
export const litresOunces = pairOf('volume', 'l', 'flozUs', 'flozUs');
export const poundsOunces = pairOf('mass', 'lb', 'oz', 'oz');
export const inchesMm = pairOf('length', 'in', 'mm', 'mm');
export const feetInchesPair = pairOf('length', 'ft', 'in', 'in');
export const metresYards = pairOf('length', 'm', 'yd', 'yd');
export const gramsPounds = pairOf('mass', 'g', 'lb', 'lb');
export const kmhKnots = pairOf('speed', 'kmh', 'kn', 'kn');
export const knotsMph = pairOf('speed', 'kn', 'mph', 'mph');
export const kgStone = pairOf('mass', 'kg', 'st', 'st');
export const mlOunces = pairOf('volume', 'ml', 'flozUs', 'flozUs');
export const ouncesCups = pairOf('volume', 'flozUs', 'cupUs', 'cupUs');
export const tbspMl = pairOf('volume', 'tbspUs', 'ml', 'ml');
export const feetMiles = pairOf('distance', 'ft', 'mi', 'mi');
export const feetYards = pairOf('length', 'ft', 'yd', 'yd');
export const inchesMetres = pairOf('length', 'in', 'm', 'm');
export const metresMiles = pairOf('distance', 'm', 'mi', 'mi');
export const hectaresSquareMetres = pairOf('area', 'ha', 'm2', 'm2');
export const milesYards = pairOf('distance', 'mi', 'yd', 'yd');
export const litresQuarts = pairOf('volume', 'l', 'qtUs', 'qtUs');

// Seconds to weeks. The headline is the next unit up (minutes to hours, days
// to hours for a stay), and the breakdown writes the span as days, hours,
// minutes and seconds. Calendar months and years vary in length and are left
// out on purpose.
export function timeUnits(input) {
  if (!(input.value >= 0)) throw new EngineInputError('negative_value', 'value');
  const to = { s: 'min', min: 'h', h: 'min', d: 'h', wk: 'd' }[input.from];
  if (!to) throw new EngineInputError('unknown_unit', 'from');
  const values = convertUnits({ ...input, to }, 'time');
  let rest = Math.round(values.s.n);
  const d = Math.floor(rest / 86400); rest -= d * 86400;
  const h = Math.floor(rest / 3600); rest -= h * 3600;
  const m = Math.floor(rest / 60); const sec = rest - m * 60;
  values.breakdown = `${d} d ${h} h ${m} min ${sec} s`;
  return { values };
}
