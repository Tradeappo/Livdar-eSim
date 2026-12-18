// Family home_volume: engine functions (owned by its builder).
//
// Volumes of boxes and tanks, room cooling size by the square foot rule of
// thumb, and decimal inches to tape measure fractions. Pure functions; every
// input is checked here. Unit factors are exact by definition (NIST SP 811):
// 1 in = 2.54 cm, 1 ft = 0.3048 m, 1 US gallon = 3.785411784 L,
// 1 UK gallon = 4.54609 L, 1 Btu (IT) per hour = 0.29307107 W.

import { EngineInputError, round } from '../../core.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const optional = (v, field, opts) => (v === undefined || v === null ? null : need(v, field, opts));

// Metres per unit of length.
export const HV_LENGTH = { cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 };
export const HV_FT3 = 0.028316846592; // m³ in one cubic foot
export const HV_YD3 = 0.764554857984; // m³ in one cubic yard
export const HV_US_GAL = 3.785411784; // litres
export const HV_UK_GAL = 4.54609; // litres
export const HV_FT2 = 0.09290304; // m² in one square foot
export const HV_BTUH_W = 0.29307107; // watts in one Btu per hour

// ---- Cubic metres and cubic feet of boxes or items -------------------------

export const HV_ROWS = 10;
// Commonly quoted internal volumes of standard dry containers (typical; they
// vary by maker and model).
export const HV_CONTAINER_20 = 33.2;
export const HV_CONTAINER_40 = 67.7;

export function hvCubicVolume({ unit = 'cm', items }) {
  const k = HV_LENGTH[unit];
  if (!k) throw new EngineInputError('invalid_option', 'unit');
  if (!Array.isArray(items) || items.length === 0) throw new EngineInputError('too_few_items', 'items');
  if (items.length > HV_ROWS) throw new EngineInputError('too_many_items', 'items');
  let m3 = 0;
  let count = 0;
  const rows = items.map((r, i) => {
    const l = need(r.length, `items.${i}.length`, { exclusiveMin: true, max: 1e4 });
    const w = need(r.width, `items.${i}.width`, { exclusiveMin: true, max: 1e4 });
    const h = need(r.height, `items.${i}.height`, { exclusiveMin: true, max: 1e4 });
    const q = need(r.qty ?? 1, `items.${i}.qty`, { min: 1, max: 10000 });
    if (!Number.isInteger(q)) throw new EngineInputError('not_an_integer', `items.${i}.qty`);
    const each = l * w * h * k ** 3;
    const line = each * q;
    m3 += line;
    count += q;
    return { label: r.label || `i${i + 1}`, qty: q, each: { n: round(each, 4), u: 'm³' }, m3: { n: round(line, 4), u: 'm³' }, ft3: { n: round(line / HV_FT3, 2), u: 'ft³' } };
  });
  return {
    values: {
      total: { n: round(m3, 4), u: 'm³' },
      ft3: { n: round(m3 / HV_FT3, 2), u: 'ft³' },
      litres: round(m3 * 1000, 1),
      yd3: { n: round(m3 / HV_YD3, 3), u: 'yd³' },
      count,
      container20: round((m3 / HV_CONTAINER_20) * 100, 2),
      container40: round((m3 / HV_CONTAINER_40) * 100, 2),
      containers20: Math.ceil(round(m3 / HV_CONTAINER_20, 9)),
      containers40: Math.ceil(round(m3 / HV_CONTAINER_40, 9)),
      rows,
    },
    assumptions: [
      'Outer dimensions multiplied as rectangular boxes; round or irregular items are counted as the box around them.',
      'Container shares use the typical internal volume of a 20 ft and a 40 ft standard container; the space you can really fill is smaller.',
    ],
  };
}

// ---- Tank volume --------------------------------------------------------------

export const HV_TANKS = ['vcyl', 'hcyl', 'rect', 'sphere'];

// Area of a circular segment of depth h in a circle of radius r.
export function hvSegmentArea(r, h) {
  if (h <= 0) return 0;
  if (h >= 2 * r) return Math.PI * r * r;
  return r * r * Math.acos((r - h) / r) - (r - h) * Math.sqrt(2 * r * h - h * h);
}

const tankLine = (what, m3) => ({ what, litres: round(m3 * 1000, 1), usGal: round((m3 * 1000) / HV_US_GAL, 1), ukGal: round((m3 * 1000) / HV_UK_GAL, 1), m3: round(m3, 3) });

export function hvTankVolume({ shape = 'vcyl', unit = 'cm', diameter, length, width, height, fill }) {
  if (!HV_TANKS.includes(shape)) throw new EngineInputError('invalid_option', 'shape');
  const k = HV_LENGTH[unit];
  if (!k) throw new EngineInputError('invalid_option', 'unit');
  const dim = (v, field) => need(v, field, { exclusiveMin: true, max: 1e4 }) * k;
  let total, depth, filled;
  const f = optional(fill, 'fill', { min: 0, max: 1e4 });
  const h = f === null ? null : f * k;
  if (shape === 'vcyl') {
    const d = dim(diameter, 'diameter'), H = dim(height, 'height');
    total = (Math.PI * d * d / 4) * H; depth = H;
    if (h !== null) filled = (Math.PI * d * d / 4) * h;
  } else if (shape === 'hcyl') {
    const d = dim(diameter, 'diameter'), L = dim(length, 'length');
    total = (Math.PI * d * d / 4) * L; depth = d;
    if (h !== null) filled = hvSegmentArea(d / 2, h) * L;
  } else if (shape === 'rect') {
    const L = dim(length, 'length'), W = dim(width, 'width'), H = dim(height, 'height');
    total = L * W * H; depth = H;
    if (h !== null) filled = L * W * h;
  } else {
    const d = dim(diameter, 'diameter');
    total = (Math.PI * d ** 3) / 6; depth = d;
    if (h !== null) filled = (Math.PI * h * h * (1.5 * d - h)) / 3;
  }
  if (h !== null && h > depth * (1 + 1e-12)) throw new EngineInputError('above_max', 'fill');
  const has = h !== null;
  const rows = [tankLine('capacity', total)];
  if (has) rows.push(tankLine('filled', filled), tankLine('empty', Math.max(0, total - filled)));
  const assumptions = ['Inside dimensions of an ideal shape: wall thickness, domed ends, fittings and sloping floors are not included.'];
  if (shape === 'hcyl' && has) assumptions.push('A horizontal cylinder holds less per centimetre near the bottom and the top, so the filled share is not the share of the height.');
  return {
    values: {
      litres: round(total * 1000, 1),
      usGal: { n: round((total * 1000) / HV_US_GAL, 1), u: 'US gal' },
      ukGal: { n: round((total * 1000) / HV_UK_GAL, 1), u: 'UK gal' },
      m3: { n: round(total, 4), u: 'm³' },
      ft3: { n: round(total / HV_FT3, 2), u: 'ft³' },
      filledLitres: has ? round(filled * 1000, 1) : null,
      filledUsGal: has ? { n: round((filled * 1000) / HV_US_GAL, 1), u: 'US gal' } : null,
      filledUkGal: has ? { n: round((filled * 1000) / HV_UK_GAL, 1), u: 'UK gal' } : null,
      filledPct: has ? round((filled / total) * 100, 1) : null,
      emptyLitres: has ? round(Math.max(0, total - filled) * 1000, 1) : null,
      rows,
    },
    assumptions,
  };
}

// ---- BTU: room air conditioner size from the ENERGY STAR sizing chart -------

export const HV_AC_SIZES = [5000, 6000, 8000, 10000, 12000, 14000, 18000, 24000, 30000, 36000];
// ENERGY STAR room air conditioner sizing chart: [upper bound of the floor
// area band in ft², capacity in Btu/h]. The chart starts at 100 ft² and ends at 2,500 ft².
export const HV_BTU_BANDS = [
  [150, 5000], [250, 6000], [300, 7000], [350, 8000], [400, 9000], [450, 10000], [550, 12000],
  [700, 14000], [1000, 18000], [1200, 21000], [1400, 23000], [1500, 24000], [2000, 30000], [2500, 34000],
];
export const HV_BTU_MAX_FT2 = 2500;
const INSULATION = { good: 0.9, average: 1, poor: 1.1 }; // this tool's convention
const SUN = { shaded: 0.9, normal: 1, sunny: 1.1 }; // ENERGY STAR adjustment
const n0 = (x) => x.toLocaleString('en-GB');

export function hvBtu({ unit = 'ft', length, width, area, ceiling, insulation = 'average', sun = 'normal', occupants = 2, kitchen = false }) {
  if (!['ft', 'm'].includes(unit)) throw new EngineInputError('invalid_option', 'unit');
  if (!INSULATION[insulation]) throw new EngineInputError('invalid_option', 'insulation');
  if (!SUN[sun]) throw new EngineInputError('invalid_option', 'sun');
  const k = HV_LENGTH[unit];
  let sqft;
  const a = optional(area, 'area', { exclusiveMin: true, max: 1e6 });
  if (a !== null) {
    sqft = (a * k * k) / HV_FT2;
    // Above the chart: a whole home needs a professional load calculation.
    if (sqft > HV_BTU_MAX_FT2) throw new EngineInputError('above_max', 'area');
  } else {
    const l = need(length, 'length', { exclusiveMin: true, max: 1e4 });
    const w = need(width, 'width', { exclusiveMin: true, max: 1e4 });
    sqft = (l * w * k * k) / HV_FT2;
    if (sqft > HV_BTU_MAX_FT2) throw new EngineInputError('above_max', 'length');
  }
  const c = need(ceiling ?? (unit === 'm' ? 2.4384 : 8), 'ceiling', { exclusiveMin: true, max: 100 });
  const ceilFt = (c * k) / 0.3048;
  if (ceilFt < 6) throw new EngineInputError('below_min', 'ceiling');
  if (ceilFt > 20) throw new EngineInputError('above_max', 'ceiling');
  need(occupants, 'occupants', { min: 1, max: 50 });
  if (!Number.isInteger(occupants)) throw new EngineInputError('not_an_integer', 'occupants');
  const band = HV_BTU_BANDS.find(([upTo]) => sqft <= upTo + 1e-9);
  const chart = band[1];
  const base = chart * (ceilFt / 8) * INSULATION[insulation] * SUN[sun];
  const people = 600 * Math.max(0, occupants - 2);
  const kitchenAdd = kitchen ? 4000 : 0;
  const btu = Math.round(base + people + kitchenAdd);
  let nearest = null;
  if (btu <= HV_AC_SIZES[HV_AC_SIZES.length - 1]) {
    nearest = HV_AC_SIZES.reduce((best, s) => (Math.abs(s - btu) < Math.abs(best - btu) || (Math.abs(s - btu) === Math.abs(best - btu) && s > best) ? s : best));
  }
  const i = HV_BTU_BANDS.indexOf(band);
  const assumptions = ['Capacity from the ENERGY STAR room air conditioner sizing chart for the floor area, with its sun, people and kitchen adjustments; the ceiling height and insulation steps are conventions of this tool. It is not a load calculation.'];
  if (sqft < 100) assumptions.push('The chart starts at 100 ft² (9.3 m²): a smaller room gets the smallest band.');
  if (a !== null) assumptions.push('The floor area entered is used; length and width are ignored.');
  if (nearest === null) assumptions.push('The need is above the largest room unit in the list: look at several units or a central system.');
  return {
    values: {
      btu: { n: btu, u: 'Btu/h' },
      kw: { n: round((btu * HV_BTUH_W) / 1000, 2), u: 'kW' },
      tons: round(btu / 12000, 2),
      nearest: nearest === null ? null : { n: nearest, u: 'Btu/h' },
      sqft: round(sqft, 1),
      m2: round(sqft * HV_FT2, 1),
      band: `${i === 0 ? 'up to' : `${n0(HV_BTU_BANDS[i - 1][0])} to`} ${n0(band[0])} ft²`,
      chart: { n: chart, u: 'Btu/h' },
      peopleAdd: people,
      kitchenAdd,
    },
    assumptions,
  };
}

// ---- Decimal inches to the nearest fraction ------------------------------------

export const HV_DENOMINATORS = [2, 4, 8, 16, 32, 64];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const trim = (x, d) => String(round(x, d));
const signed = (x, d) => { const r = round(x, d); return r === 0 ? '0' : (r > 0 ? '+' : '-') + String(Math.abs(r)); };

export function hvFractionOf(inches, den) {
  const n = Math.round(inches * den);
  const whole = Math.floor(n / den);
  let num = n - whole * den;
  let d = den;
  const g = gcd(num, d);
  if (num) { num /= g; d /= g; }
  const text = num === 0 ? `${whole} in` : whole === 0 ? `${num}/${d} in` : `${whole} ${num}/${d} in`;
  return { text, value: n / den, num, den: num ? d : 1, whole };
}

export function hvInchFraction({ value, unit = 'in', precision = '16' }) {
  if (!['in', 'mm'].includes(unit)) throw new EngineInputError('invalid_option', 'unit');
  const den = Number(precision);
  if (!HV_DENOMINATORS.includes(den)) throw new EngineInputError('invalid_option', 'precision');
  need(value, 'value', { min: 0, max: unit === 'mm' ? 254000 : 10000 }); // the form max (10,000) fits both units
  const inches = unit === 'mm' ? value / 25.4 : value;
  const fr = hvFractionOf(inches, den);
  const err = fr.value - inches;
  const rows = HV_DENOMINATORS.map((d) => {
    const x = hvFractionOf(inches, d);
    return { precision: `1/${d} in`, fraction: x.text, decimal: `${trim(x.value, 6)} in`, error: `${signed(x.value - inches, 5)} in`, errorMm: `${signed((x.value - inches) * 25.4, 3)} mm` };
  });
  return {
    values: {
      fraction: fr.text,
      decimal: `${trim(fr.value, 6)} in`,
      error: `${signed(err, 5)} in`,
      errorMm: `${signed(err * 25.4, 3)} mm`,
      inches: `${trim(inches, 6)} in`,
      mm: { n: round(inches * 25.4, 3), u: 'mm' },
      fractionMm: { n: round(fr.value * 25.4, 3), u: 'mm' },
      rows,
    },
    assumptions: ['Rounded to the nearest mark: halfway values go up. The fraction is shown in lowest terms.'],
  };
}

export const ENGINES = { EVERYDAY: { hvCubicVolume, hvTankVolume, hvBtu, hvInchFraction } };
