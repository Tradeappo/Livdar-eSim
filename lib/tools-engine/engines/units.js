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
//
// Batch 27 pair converters added decimetres, nanometres, milligrams, the oil
// barrel (42 US gallons, NIST SP 811), km/s, the pound-force inch (0.0254 m x
// 1 lbf), the millimetre of mercury and the torr (both 1/760 standard
// atmosphere here, see PAIR_ONLY_UNITS). They serve pair converters only.
//
// The length table also holds the mile and the nautical mile (as the distance
// table, NIST SP 811), and the volume table the imperial quart, pint and fluid
// ounce: 1/4, 1/8 and 1/160 of the imperial gallon of 4.54609 L (UK Weights
// and Measures Act 1985, Schedule 1), for the length and volume converters.
export const UNIT_TABLES = {
  distance: { base: 'km', units: { km: ['Kilometres', 'km', 1], mi: ['Miles', 'mi', 1.609344], nmi: ['Nautical miles', 'nmi', 1.852], m: ['Metres', 'm', 0.001], ft: ['Feet', 'ft', 0.0003048], yd: ['Yards', 'yd', 0.0009144] } },
  length: { base: 'm', units: { cm: ['Centimetres', 'cm', 0.01], in: ['Inches', 'in', 0.0254], m: ['Metres', 'm', 1], ft: ['Feet', 'ft', 0.3048], mm: ['Millimetres', 'mm', 0.001], yd: ['Yards', 'yd', 0.9144], km: ['Kilometres', 'km', 1000], mil: ['Mils (thousandths of an inch)', 'mil', 0.0000254], dm: ['Decimetres', 'dm', 0.1], nm: ['Nanometres', 'nm', 1e-9], mi: ['Miles', 'mi', 1609.344], nmi: ['Nautical miles', 'nmi', 1852] } },
  mass: { base: 'kg', units: { kg: ['Kilograms', 'kg', 1], lb: ['Pounds', 'lb', 0.45359237], st: ['Stone', 'st', 6.35029318], oz: ['Ounces', 'oz', 0.028349523125], g: ['Grams', 'g', 0.001], t: ['Tonnes (metric tons)', 't', 1000], tonUs: ['US short tons', 'US ton', 907.18474], tonUk: ['UK long tons', 'UK ton', 1016.0469088], dag: ['Decagrams', 'dag', 0.01], mg: ['Milligrams', 'mg', 0.000001] } },
  volume: { base: 'l', units: { l: ['Litres', 'L', 1], galUs: ['US gallons', 'US gal', 3.785411784], galUk: ['Imperial gallons', 'UK gal', 4.54609], ml: ['Millilitres', 'mL', 0.001], flozUs: ['US fluid ounces', 'US fl oz', 0.0295735295625], qtUs: ['US quarts', 'US qt', 0.946352946], cupUs: ['US cups', 'US cup', 0.2365882365], tbspUs: ['US tablespoons', 'US tbsp', 0.01478676478125], tspUs: ['US teaspoons', 'US tsp', 0.00492892159375], pintUs: ['US pints', 'US pt', 0.473176473], m3: ['Cubic metres', 'm³', 1000], cl: ['Centilitres', 'cl', 0.01], ft3: ['Cubic feet', 'ft³', 28.316846592], yd3: ['Cubic yards', 'yd³', 764.554857984], in3: ['Cubic inches', 'in³', 0.016387064], hl: ['Hectolitres', 'hl', 100], cm3: ['Cubic centimetres', 'cm³', 0.001], bblOil: ['Oil barrels', 'bbl', 158.987294928], qtUk: ['Imperial quarts', 'UK qt', 1.1365225], pintUk: ['Imperial pints', 'UK pt', 0.56826125], flozUk: ['Imperial fluid ounces', 'UK fl oz', 0.0284130625] } },
  area: { base: 'm2', units: { ha: ['Hectares', 'ha', 10000], m2: ['Square metres', 'm²', 1], acre: ['Acres', 'acre', 4046.8564224], km2: ['Square kilometres', 'km²', 1000000], ft2: ['Square feet', 'ft²', 0.09290304], yd2: ['Square yards', 'yd²', 0.83612736], mi2: ['Square miles', 'mi²', 2589988.110336] } },
  time: { base: 'h', units: { s: ['Seconds', 's', 1 / 3600], min: ['Minutes', 'min', 1 / 60], h: ['Hours', 'h', 1], d: ['Days', 'd', 24], wk: ['Weeks', 'wk', 168] } },
  speed: { base: 'kmh', units: { kmh: ['Kilometres per hour', 'km/h', 1], mph: ['Miles per hour', 'mph', 1.609344], ms: ['Metres per second', 'm/s', 3.6], kn: ['Knots', 'kn', 1.852], kms: ['Kilometres per second', 'km/s', 3600] } },
  // Mechanical horsepower (550 ft·lbf/s) and metric horsepower (PS, 75 kgf·m/s).
  power: { base: 'kw', units: { kw: ['Kilowatts', 'kW', 1], w: ['Watts', 'W', 0.001], hp: ['Horsepower (mechanical)', 'hp', 0.745699871582270], ps: ['Metric horsepower (PS)', 'PS', 0.73549875] } },
  torque: { base: 'nm', units: { nm: ['Newton metres', 'N·m', 1], lbft: ['Pound-force feet', 'lbf·ft', 1.3558179483314004], kgfm: ['Kilogram-force metres', 'kgf·m', 9.80665], lbfin: ['Pound-force inches', 'lbf·in', 0.0254 * 4.4482216152605] } },
  force: { base: 'n', units: { n: ['Newtons', 'N', 1], kgf: ['Kilograms-force', 'kgf', 9.80665], lbf: ['Pounds-force', 'lbf', 4.4482216152605], kn: ['Kilonewtons', 'kN', 1000] } },
  // psi: pound-force per square inch = 4.4482216152605 N / 0.00064516 m^2.
  pressure: { base: 'kpa', units: { psi: ['Pounds per square inch', 'psi', 6.894757293168361], bar: ['Bar', 'bar', 100], kpa: ['Kilopascals', 'kPa', 1], atm: ['Standard atmospheres', 'atm', 101.325], mpa: ['Megapascals', 'MPa', 1000], mmhg: ['Millimetres of mercury', 'mmHg', 101.325 / 760], torr: ['Torr', 'Torr', 101.325 / 760] } },
  // Batch 20 hubs. Rotational speed: 1 revolution = 2π rad, so 1 rad/s = 60 / (2π) rpm.
  angularSpeed: { base: 'rpm', units: { rpm: ['Revolutions per minute', 'rpm', 1], rps: ['Revolutions per second', 'rev/s', 60], rph: ['Revolutions per hour', 'rev/h', 1 / 60], rads: ['Radians per second', 'rad/s', 30 / Math.PI], degs: ['Degrees per second', '°/s', 1 / 6], radmin: ['Radians per minute', 'rad/min', 1 / (2 * Math.PI)] } },
  frequency: { base: 'hz', units: { hz: ['Hertz', 'Hz', 1], khz: ['Kilohertz', 'kHz', 1e3], mhz: ['Megahertz', 'MHz', 1e6], ghz: ['Gigahertz', 'GHz', 1e9], thz: ['Terahertz', 'THz', 1e12], millihz: ['Millihertz', 'mHz', 1e-3], cpm: ['Cycles per minute', 'cycles/min', 1 / 60], cph: ['Cycles per hour', 'cycles/h', 1 / 3600] } },
  // CGS electromagnetic (ab) and electrostatic (stat) units, NIST SP 811 Appendix B;
  // the stat units use c = 299,792,458 m/s exactly (statC = 1 / (10 c) C with c in m/s).
  current: { base: 'a', units: { a: ['Amperes', 'A', 1], ka: ['Kiloamperes', 'kA', 1e3], ma: ['Milliamperes', 'mA', 1e-3], ua: ['Microamperes', 'µA', 1e-6], na: ['Nanoamperes', 'nA', 1e-9], aba: ['Abamperes (CGS electromagnetic)', 'abA', 10], stata: ['Statamperes (CGS electrostatic)', 'statA', 1 / 2997924580] } },
  // e: elementary charge, exact in the SI since 2019 (NIST CODATA).
  charge: { base: 'c', units: { c: ['Coulombs', 'C', 1], kc: ['Kilocoulombs', 'kC', 1e3], mc: ['Millicoulombs', 'mC', 1e-3], uc: ['Microcoulombs', 'µC', 1e-6], nc: ['Nanocoulombs', 'nC', 1e-9], pc: ['Picocoulombs', 'pC', 1e-12], ah: ['Ampere hours', 'A·h', 3600], mah: ['Milliampere hours', 'mA·h', 3.6], e: ['Elementary charges', 'e', 1.602176634e-19], abc: ['Abcoulombs (CGS electromagnetic)', 'abC', 10], statc: ['Statcoulombs (CGS electrostatic)', 'statC', 1 / 2997924580] } },
  voltage: { base: 'v', units: { v: ['Volts', 'V', 1], kv: ['Kilovolts', 'kV', 1e3], megav: ['Megavolts', 'MV', 1e6], mv: ['Millivolts', 'mV', 1e-3], uv: ['Microvolts', 'µV', 1e-6], nv: ['Nanovolts', 'nV', 1e-9], abv: ['Abvolts (CGS electromagnetic)', 'abV', 1e-8], statv: ['Statvolts (CGS electrostatic)', 'statV', 299.792458] } },
  // Illuminance only (luminous flux per area): 1 fc = 1 lm/ft² = 1 / 0.09290304 lx; 1 ph = 1 lm/cm².
  illuminance: { base: 'lx', units: { lx: ['Lux', 'lx', 1], klx: ['Kilolux', 'klx', 1e3], mlx: ['Millilux', 'mlx', 1e-3], fc: ['Foot-candles', 'fc', 1 / 0.09290304], ph: ['Phots', 'ph', 1e4], lmm2: ['Lumens per square metre', 'lm/m²', 1], lmft2: ['Lumens per square foot', 'lm/ft²', 1 / 0.09290304] } },
  // Data rate: decimal prefixes are powers of 1,000, binary ones powers of 1,024 (IEC 80000-13); 1 byte = 8 bits.
  dataRate: { base: 'bps', units: { bps: ['Bits per second', 'bit/s', 1], kbps: ['Kilobits per second', 'kbit/s', 1e3], mbps: ['Megabits per second', 'Mbit/s', 1e6], gbps: ['Gigabits per second', 'Gbit/s', 1e9], tbps: ['Terabits per second', 'Tbit/s', 1e12], byps: ['Bytes per second', 'B/s', 8], kbyps: ['Kilobytes per second', 'kB/s', 8e3], mbyps: ['Megabytes per second', 'MB/s', 8e6], gbyps: ['Gigabytes per second', 'GB/s', 8e9], kibyps: ['Kibibytes per second', 'KiB/s', 8192], mibyps: ['Mebibytes per second', 'MiB/s', 8388608], gibyps: ['Gibibytes per second', 'GiB/s', 8589934592], kibps: ['Kibibits per second', 'Kibit/s', 1024], mibps: ['Mebibits per second', 'Mibit/s', 1048576] } },
};

// Units that only pair converters and hubs use: the universal converter
// (families/convert.js) lists every other unit of its dimensions, and leaves
// these out so that its page stays as it was.
export const PAIR_ONLY_UNITS = new Set(['length.dm', 'length.nm', 'mass.mg', 'volume.bblOil', 'speed.kms', 'torque.lbfin', 'pressure.mmhg', 'pressure.torr', 'volume.qtUk', 'volume.pintUk', 'volume.flozUk']);

// Steps for the nearby-values table, per dimension and source unit.
const STEP = { distance: 10, length: 5, mass: 5, volume: 10, speed: 10, area: { ha: 1, m2: 1000, acre: 1, km2: 1, ft2: 1000, yd2: 10, mi2: 1 }, time: { s: 10, min: 10, h: 1, d: 1, wk: 1 }, power: 10, torque: 10, force: 10, pressure: { psi: 2, bar: 0.1, kpa: 10, atm: 0.1, mpa: 0.1, mmhg: 10, torr: 10 },
  angularSpeed: { rpm: 100, rps: 1, rph: 100, rads: 10, degs: 10, radmin: 100 }, frequency: 10, current: 10, charge: 10, voltage: 10, illuminance: { lx: 100, klx: 1, mlx: 100, fc: 10, ph: 0.1, lmm2: 100, lmft2: 10 }, dataRate: 10 };

// The rows of a nearby-values table: the value entered and two steps either
// side, none below the lowest value the unit takes (0, or absolute zero). The
// usual step of the unit (10 km, 5 kg) shrinks tenfold while it is larger
// than the room above that floor. Every row other than the value entered must
// read exactly as it converts: when the value has more digits than the page
// shows (5.000001 m is shown as 5 m), the rows are whole multiples of the
// step around it. If a row still cannot be shown exactly, or two rows show the
// same entered or converted value (9,995 ft and 10,000 ft are both 3.05 km),
// the step grows (1, 2, 5, 10, 20...). So 0.25 mi gives 0.05 to 0.45 mi,
// 10,000 ft in km gives 9,900 to 10,100 ft, and 0.000001 m in nm gives 0 to
// 0.000003 m.
const tidy = (x) => (x === 0 ? 0 : Number(x.toPrecision(12)));
const FIXED = [0, 1, 2, 4, 6].map((d) => new Intl.NumberFormat('en', { maximumFractionDigits: d, useGrouping: false }));
const TINY = new Intl.NumberFormat('en', { maximumSignificantDigits: 4, maximumFractionDigits: 20, useGrouping: false });
// A quantity as the page shows it (the 'qty' format: 1 decimal from 1,000,
// 2 from 1, 4 from 0.01, 6 below, 4 significant digits under one millionth).
const shown = (x) => {
  const a = Math.abs(x);
  return Number((a > 0 && a < 1e-6 ? TINY : FIXED[a === 0 ? 0 : a >= 1000 ? 1 : a >= 1 ? 2 : a >= 0.01 ? 3 : 4]).format(x));
};
const nextStep = (s) => {
  const p = 10 ** Math.floor(Math.log10(s) + 1e-9);
  const m = tidy(s / p);
  return tidy((m < 2 ? 2 : m < 5 ? 5 : 10) * p);
};
// A step that grows with the value, for a page where whole units apart are
// what a reader compares (5,000 lb in US tons gives rows 1,000 lb apart, 1.5
// to 3.5 tons): the largest 1, 2 or 5 times a power of ten that goes five
// times into the value. nearbyValues still checks every row.
export function scaledStep(value, fallback) {
  if (!(value > 0)) return fallback;
  const p = 10 ** Math.floor(Math.log10(value / 5) + 1e-9);
  const m = tidy(value / 5 / p);
  return tidy((m >= 5 ? 5 : m >= 2 ? 2 : 1) * p);
}
export function nearbyValues(value, step, convert, min = 0) {
  const same = (a, b) => shown(a) === shown(b) || shown(convert(a)) === shown(convert(b));
  let s = step;
  if (value > min) while (s > value - min) s = tidy(s / 10);
  for (let tries = 0; tries < 60; tries++, s = nextStep(s)) {
    const lo = Math.floor(tidy(value / s));
    const plain = [-2, -1, 1, 2].map((k) => tidy(value + k * s));
    const others = plain.every((v) => shown(v) === v) ? plain : [lo - 1, lo, lo + 1, lo + 2].map((k) => tidy(k * s)).filter((v) => !same(v, value));
    const rows = [...others.filter((v) => v >= min), value].sort((a, b) => a - b);
    if (others.every((v) => shown(v) === v) && rows.every((v, i) => i === 0 || !same(v, rows[i - 1]))) return rows;
  }
  return [value];
}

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
export function feetInches(metres) {
  const totalIn = metres / 0.0254;
  let ft = Math.floor(totalIn / 12);
  let inch = Math.round((totalIn - ft * 12) * 10) / 10;
  if (inch >= 12) { ft += 1; inch = 0; }
  return `${ft} ft ${inch} in`;
}

// Stone and pounds, the way body weight is given in the UK.
export function stonePounds(kg) {
  const lb = kg / 0.45359237;
  let st = Math.floor(lb / 14);
  let rest = Math.round((lb - st * 14) * 10) / 10;
  if (rest >= 14) { st += 1; rest = 0; }
  return `${st} st ${rest} lb`;
}

// Generic conversion. `to` is the unit the headline shows; the rest are stats.
// opts.step replaces the usual step of the nearby table (see scaledStep).
export function convertUnits({ value, from, to }, dimension, opts = {}) {
  const rows = allUnits(dimension, value, from);
  const target = rows.find((r) => r.code === to) || rows.find((r) => r.code !== from);
  const step = opts.step ?? (typeof STEP[dimension] === 'object' ? STEP[dimension][from] : STEP[dimension]);
  const toTarget = (v) => allUnits(dimension, v, from).find((r) => r.code === target.code).value;
  const nearby = nearbyValues(value, step, toTarget).map((v) => {
    const conv = toTarget(v);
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
  const toTarget = (v) => TEMP[to].fromC(u.toC(v));
  const nearby = nearbyValues(value, step, toTarget, tidy(u.fromC(-273.15))).map((v) => ({ from: { n: v, u: u.sym }, to: { n: toTarget(v), u: TEMP[to].sym } }));
  const feel = c < 0 ? 'freezing' : c < 10 ? 'cold' : c < 18 ? 'cool' : c < 25 ? 'mild' : c < 32 ? 'warm' : 'hot';
  return {
    values: {
      headline: { n: TEMP[to].fromC(c), u: TEMP[to].sym },
      c: { n: c, u: '°C' }, f: { n: TEMP.f.fromC(c), u: '°F' }, k: { n: TEMP.k.fromC(c), u: 'K' },
      feel, nearby,
    },
  };
}
