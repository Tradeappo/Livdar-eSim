// Engine group UNITS: conversions between metric and US or imperial units, the
// ones a traveller or a newcomer meets on a weather forecast, a road sign, a
// luggage scale, a fuel pump or a tyre pressure sticker.
//
// Every factor is exact by definition and is the one given in NIST Special
// Publication 811, Appendix B (international yard and pound of 1959, US and
// imperial gallons, the standard acceleration of gravity for pound-force).
// Temperature is affine, not a factor, and is handled on its own.
//
// Pure functions: a value and its unit in, every unit of the dimension out,
// plus a short table of nearby values so a reader can read a range at a glance.

import { EngineInputError } from '../core.js';

// Factor to the base unit of each dimension (metre, kilogram, litre, km/h,
// kilopascal). Order is display order.
export const UNIT_TABLES = {
  distance: { base: 'km', units: { km: ['Kilometres', 'km', 1], mi: ['Miles', 'mi', 1.609344], nmi: ['Nautical miles', 'nmi', 1.852], m: ['Metres', 'm', 0.001], ft: ['Feet', 'ft', 0.0003048], yd: ['Yards', 'yd', 0.0009144] } },
  length: { base: 'm', units: { cm: ['Centimetres', 'cm', 0.01], in: ['Inches', 'in', 0.0254], m: ['Metres', 'm', 1], ft: ['Feet', 'ft', 0.3048], mm: ['Millimetres', 'mm', 0.001], yd: ['Yards', 'yd', 0.9144], km: ['Kilometres', 'km', 1000], mil: ['Mils (thousandths of an inch)', 'mil', 0.0000254] } },
  mass: { base: 'kg', units: { kg: ['Kilograms', 'kg', 1], lb: ['Pounds', 'lb', 0.45359237], st: ['Stone', 'st', 6.35029318], oz: ['Ounces', 'oz', 0.028349523125], g: ['Grams', 'g', 0.001], t: ['Tonnes (metric tons)', 't', 1000], tonUs: ['US short tons', 'US ton', 907.18474], tonUk: ['UK long tons', 'UK ton', 1016.0469088], dag: ['Decagrams', 'dag', 0.01] } },
  volume: { base: 'l', units: { l: ['Litres', 'L', 1], galUs: ['US gallons', 'US gal', 3.785411784], galUk: ['Imperial gallons', 'UK gal', 4.54609], ml: ['Millilitres', 'mL', 0.001], flozUs: ['US fluid ounces', 'US fl oz', 0.0295735295625], qtUs: ['US quarts', 'US qt', 0.946352946], cupUs: ['US cups', 'US cup', 0.2365882365], tbspUs: ['US tablespoons', 'US tbsp', 0.01478676478125], tspUs: ['US teaspoons', 'US tsp', 0.00492892159375], pintUs: ['US pints', 'US pt', 0.473176473], m3: ['Cubic metres', 'm³', 1000], cl: ['Centilitres', 'cl', 0.01], ft3: ['Cubic feet', 'ft³', 28.316846592], yd3: ['Cubic yards', 'yd³', 764.554857984], in3: ['Cubic inches', 'in³', 0.016387064], hl: ['Hectolitres', 'hl', 100], cm3: ['Cubic centimetres', 'cm³', 0.001] } },
  area: { base: 'm2', units: { ha: ['Hectares', 'ha', 10000], m2: ['Square metres', 'm²', 1], acre: ['Acres', 'acre', 4046.8564224], km2: ['Square kilometres', 'km²', 1000000], ft2: ['Square feet', 'ft²', 0.09290304], yd2: ['Square yards', 'yd²', 0.83612736], mi2: ['Square miles', 'mi²', 2589988.110336] } },
  time: { base: 'h', units: { s: ['Seconds', 's', 1 / 3600], min: ['Minutes', 'min', 1 / 60], h: ['Hours', 'h', 1], d: ['Days', 'd', 24], wk: ['Weeks', 'wk', 168] } },
  speed: { base: 'kmh', units: { kmh: ['Kilometres per hour', 'km/h', 1], mph: ['Miles per hour', 'mph', 1.609344], ms: ['Metres per second', 'm/s', 3.6], kn: ['Knots', 'kn', 1.852] } },
  // Mechanical horsepower (550 ft·lbf/s) and metric horsepower (PS, 75 kgf·m/s).
  power: { base: 'kw', units: { kw: ['Kilowatts', 'kW', 1], w: ['Watts', 'W', 0.001], hp: ['Horsepower (mechanical)', 'hp', 0.745699871582270], ps: ['Metric horsepower (PS)', 'PS', 0.73549875] } },
  torque: { base: 'nm', units: { nm: ['Newton metres', 'N·m', 1], lbft: ['Pound-force feet', 'lbf·ft', 1.3558179483314004], kgfm: ['Kilogram-force metres', 'kgf·m', 9.80665] } },
  force: { base: 'n', units: { n: ['Newtons', 'N', 1], kgf: ['Kilograms-force', 'kgf', 9.80665], lbf: ['Pounds-force', 'lbf', 4.4482216152605], kn: ['Kilonewtons', 'kN', 1000] } },
  // psi: pound-force per square inch = 4.4482216152605 N / 0.00064516 m^2.
  pressure: { base: 'kpa', units: { psi: ['Pounds per square inch', 'psi', 6.894757293168361], bar: ['Bar', 'bar', 100], kpa: ['Kilopascals', 'kPa', 1], atm: ['Standard atmospheres', 'atm', 101.325], mpa: ['Megapascals', 'MPa', 1000] } },
};

// Steps for the nearby-values table, per dimension and source unit.
const STEP = { distance: 10, length: 5, mass: 5, volume: 10, speed: 10, area: { ha: 1, m2: 1000, acre: 1, km2: 1, ft2: 1000, yd2: 10, mi2: 1 }, time: { s: 10, min: 10, h: 1, d: 1, wk: 1 }, power: 10, torque: 10, force: 10, pressure: { psi: 2, bar: 0.1, kpa: 10, atm: 0.1, mpa: 0.1 } };

function tableFor(dimension, from) {
  const t = UNIT_TABLES[dimension];
  if (!t) throw new Error(`unknown dimension ${dimension}`);
  if (!t.units[from]) throw new EngineInputError('unknown_unit', 'from');
  return t;
}

// Every unit of the dimension for `value` in unit `from`.
function allUnits(dimension, value, from) {
  const t = tableFor(dimension, from);
  const baseValue = value * t.units[from][2];
  return Object.entries(t.units).map(([code, [name, symbol, factor]]) => ({ code, unit: `${name} (${symbol})`, symbol, value: baseValue / factor }));
}

// Feet and inches, the way heights are given in the US and the UK.
function feetInches(metres) {
  const totalIn = metres / 0.0254;
  let ft = Math.floor(totalIn / 12);
  let inch = Math.round((totalIn - ft * 12) * 10) / 10;
  if (inch >= 12) { ft += 1; inch = 0; }
  return `${ft} ft ${inch} in`;
}

// Stone and pounds, the way body weight is given in the UK.
function stonePounds(kg) {
  const lb = kg / 0.45359237;
  let st = Math.floor(lb / 14);
  let rest = Math.round((lb - st * 14) * 10) / 10;
  if (rest >= 14) { st += 1; rest = 0; }
  return `${st} st ${rest} lb`;
}

// Generic conversion. `to` is the unit the headline shows; the rest are stats.
export function convertUnits({ value, from, to }, dimension) {
  const rows = allUnits(dimension, value, from);
  const target = rows.find((r) => r.code === to) || rows.find((r) => r.code !== from);
  const step = typeof STEP[dimension] === 'object' ? STEP[dimension][from] : STEP[dimension];
  const nearby = [-2, -1, 0, 1, 2].map((k) => value + k * step).filter((v) => v >= 0).map((v) => {
    const conv = allUnits(dimension, v, from).find((r) => r.code === target.code).value;
    return { from: { n: v, u: rows.find((r) => r.code === from).symbol }, to: { n: conv, u: target.symbol } };
  });
  const values = { headline: { n: target.value, u: target.symbol }, nearby };
  for (const r of rows) values[r.code] = { n: r.value, u: r.symbol };
  return values;
}

const pair = (dimension, a, b) => (input) => {
  if (input.value < 0) throw new EngineInputError('negative_value', 'value');
  return { values: convertUnits({ ...input, to: input.from === a ? b : a }, dimension) };
};

export function distanceConvert(input) {
  if (input.value < 0) throw new EngineInputError('negative_value', 'value');
  // Feet and yards are short distances: they convert to metres first.
  const to = { km: 'mi', mi: 'km', nmi: 'km', m: 'km', ft: 'm', yd: 'm' }[input.from];
  return { values: convertUnits({ ...input, to }, 'distance') };
}
export const speedConvert = pair('speed', 'kmh', 'mph');
export const volumeConvert = pair('volume', 'l', 'galUs');
export const pressureConvert = pair('pressure', 'psi', 'bar');

export function lengthConvert(input) {
  if (input.value < 0) throw new EngineInputError('negative_value', 'value');
  const to = { cm: 'in', in: 'cm', m: 'ft', ft: 'm', mm: 'in', yd: 'm' }[input.from];
  const values = convertUnits({ ...input, to }, 'length');
  values.feetInches = feetInches(values.m.n);
  return { values };
}

export function massConvert(input) {
  if (input.value < 0) throw new EngineInputError('negative_value', 'value');
  const to = { kg: 'lb', lb: 'kg', st: 'kg', oz: 'g', g: 'oz' }[input.from];
  const values = convertUnits({ ...input, to }, 'mass');
  values.stonePounds = stonePounds(values.kg.n);
  return { values };
}

// Temperature: affine. Absolute zero is the floor.
const TEMP = {
  c: { sym: '°C', toC: (v) => v, fromC: (c) => c },
  f: { sym: '°F', toC: (v) => ((v - 32) * 5) / 9, fromC: (c) => (c * 9) / 5 + 32 },
  k: { sym: 'K', toC: (v) => v - 273.15, fromC: (c) => c + 273.15 },
};

export function temperatureConvert({ value, from }) {
  const u = TEMP[from];
  if (!u) throw new EngineInputError('unknown_unit', 'from');
  const c = u.toC(value);
  if (c < -273.15 - 1e-9) throw new EngineInputError('below_absolute_zero', 'value');
  const to = from === 'c' ? 'f' : 'c';
  const step = 5;
  const nearby = [-2, -1, 0, 1, 2].map((k) => value + k * step).filter((v) => u.toC(v) >= -273.15).map((v) => ({ from: { n: v, u: u.sym }, to: { n: TEMP[to].fromC(u.toC(v)), u: TEMP[to].sym } }));
  const feel = c < 0 ? 'freezing' : c < 10 ? 'cold' : c < 18 ? 'cool' : c < 25 ? 'mild' : c < 32 ? 'warm' : 'hot';
  return {
    values: {
      headline: { n: TEMP[to].fromC(c), u: TEMP[to].sym },
      c: { n: c, u: '°C' }, f: { n: TEMP.f.fromC(c), u: '°F' }, k: { n: TEMP.k.fromC(c), u: 'K' },
      feel, nearby,
    },
  };
}
