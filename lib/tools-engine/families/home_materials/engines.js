// Family home_materials: engine functions (owned by its builder).
//
// Building materials for people furnishing or fixing up a home: concrete,
// gravel, mulch, roofing and stairs. Pure functions; inputs are validated
// here. Unit conversions are exact by definition (1 ft = 0.3048 m,
// 1 in = 2.54 cm, 1 US ton = 2,000 lb = 0.90718474 t). Bag yields, bulk
// densities, bundles per square and the waste allowances are conventions or
// typical values, and each tool says so on its page.

import { EngineInputError, round } from '../../core.js';
import { MONEY_MAX } from '../money-max.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};
// Round up, ignoring floating point noise (33.0000000001 bags is 33 bags).
const ceil = (x) => Math.ceil(round(x, 6));

const FT = 0.3048; // m
const IN = 0.0254; // m
const FT2 = FT * FT; // m² in one ft²
const FT3 = FT * FT * FT; // m³ in one ft³ (0.028316846592)
const YD3 = 27 * FT3; // m³ in one yd³ (0.764554857984)
const US_TON = 0.90718474; // tonnes in one US (short) ton
const SYSTEMS = ['us', 'metric'];
const PCT_MAX = 50;

// ---- Concrete ---------------------------------------------------------------

// Yield of one bag of premixed concrete as printed by manufacturers: typical
// values, to check on the bag.
export const CONCRETE_BAGS = [
  { key: 'b80', m3: 0.6 * FT3 },
  { key: 'b60', m3: 0.45 * FT3 },
  { key: 'b40', m3: 0.3 * FT3 },
  { key: 'b25', m3: 0.012 },
];
const CONCRETE_SHAPES = ['slab', 'column', 'ring'];
const CONCRETE_PRICE = ['yd3', 'm3', 'b80', 'b60', 'b40', 'b25'];

export function hmConcrete({ unit = 'us', shape = 'slab', length, width, thickness, diameter, inner, height, quantity = 1, wastePct = 10, price = 0, priceBasis = 'yd3' }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(shape, CONCRETE_SHAPES, 'shape');
  oneOf(priceBasis, CONCRETE_PRICE, 'priceBasis');
  if (!Number.isInteger(quantity)) throw new EngineInputError('required', 'quantity');
  need(quantity, 'quantity', { min: 1, max: 10000 });
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: MONEY_MAX });
  // Long sides in ft or m; thickness and diameters in in or cm.
  const big = unit === 'us' ? FT : 1;
  const small = unit === 'us' ? IN : 0.01;
  let one;
  if (shape === 'slab') {
    const l = need(length, 'length', { exclusiveMin: true, max: 10000 });
    const w = need(width, 'width', { exclusiveMin: true, max: 10000 });
    const t = need(thickness, 'thickness', { exclusiveMin: true, max: 10000 });
    one = l * big * w * big * t * small;
  } else {
    const d = need(diameter, 'diameter', { exclusiveMin: true, max: 10000 });
    const h = need(height, 'height', { exclusiveMin: true, max: 1000 });
    let di = 0;
    if (shape === 'ring') {
      di = need(inner, 'inner', { exclusiveMin: true, max: 10000 });
      if (di >= d) throw new EngineInputError('above_max', 'inner');
    }
    one = (Math.PI / 4) * ((d * small) ** 2 - (di * small) ** 2) * h * big;
  }
  const net = one * quantity;
  const m3 = net * (1 + wastePct / 100);
  const bags = Object.fromEntries(CONCRETE_BAGS.map((b) => [b.key, ceil(m3 / b.m3)]));
  let cost = null;
  if (price > 0) {
    const units = priceBasis === 'yd3' ? m3 / YD3 : priceBasis === 'm3' ? m3 : bags[priceBasis];
    cost = round(price * units, 2);
  }
  const show = (x) => (unit === 'us' ? { n: round(x / YD3, 2), u: 'yd³' } : { n: round(x, 2), u: 'm³' });
  const assumptions = [
    'Bag yields are typical values printed by manufacturers: check the yield on the bag you buy.',
    'The extra for waste covers spillage, an uneven base and forms that bulge; it is added to every result except the net volume.',
  ];
  if (shape !== 'slab') assumptions.push('Round shapes are cylinders: volume = π x diameter² / 4 x height.');
  return {
    values: {
      order: show(m3),
      // The stat in the unit of the headline is left out (null): it would repeat it.
      m3: unit === 'metric' ? null : round(m3, 2), yd3: unit === 'us' ? null : round(m3 / YD3, 2), ft3: round(m3 / FT3, 1),
      net: show(net),
      bags80: bags.b80, bags60: bags.b60, bags40: bags.b40, bags25: bags.b25,
      cost,
      bags: CONCRETE_BAGS.map((b) => ({ bag: b.key, yieldFt3: round(b.m3 / FT3, 3), yieldL: round(b.m3 * 1000, 1), bags: bags[b.key] })),
    },
    assumptions,
  };
}

// ---- Gravel, stone, sand and soil -------------------------------------------

// Typical loose, dry bulk densities in tonnes per m³. Real loads vary with
// moisture, grading and compaction: the supplier's figure is better.
export const BULK_DENSITY = { gravel: 1.65, crushed: 1.6, pea: 1.5, sand: 1.55, topsoil: 1.25 };
const GRAVEL_PRICE = ['ton', 'tonne', 'yd3', 'm3'];

// Area in m² from either length x width or an area, in ft/ft² or m/m².
function areaM2(unit, areaMode, length, width, area) {
  oneOf(areaMode, ['dims', 'area'], 'areaMode');
  if (areaMode === 'area') return need(area, 'area', { exclusiveMin: true, max: 1e8 }) * (unit === 'us' ? FT2 : 1);
  const l = need(length, 'length', { exclusiveMin: true, max: 100000 });
  const w = need(width, 'width', { exclusiveMin: true, max: 100000 });
  return l * w * (unit === 'us' ? FT2 : 1);
}

export function hmGravel({ unit = 'us', areaMode = 'dims', length, width, area, depth, material = 'gravel', density = 0, wastePct = 10, price = 0, priceBasis = 'ton' }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(material, Object.keys(BULK_DENSITY), 'material');
  oneOf(priceBasis, GRAVEL_PRICE, 'priceBasis');
  need(density, 'density', { max: 5 });
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: MONEY_MAX });
  const a = areaM2(unit, areaMode, length, width, area);
  const d = need(depth, 'depth', { exclusiveMin: true, max: 1000 }) * (unit === 'us' ? IN : 0.01);
  const m3 = a * d * (1 + wastePct / 100);
  const rho = density > 0 ? density : BULK_DENSITY[material];
  const tonnes = m3 * rho;
  let cost = null;
  if (price > 0) {
    const units = { ton: tonnes / US_TON, tonne: tonnes, yd3: m3 / YD3, m3 }[priceBasis];
    cost = round(price * units, 2);
  }
  const assumptions = [
    'Weights use typical loose, dry bulk densities; wet, compacted or differently graded material can weigh 10 to 20% more or less.',
    'The extra for waste covers compaction, settling and spreading losses.',
  ];
  if (density > 0) assumptions.push('The weight uses the density you entered instead of the typical value for the material.');
  return {
    values: {
      volume: unit === 'us' ? { n: round(m3 / YD3, 2), u: 'yd³' } : { n: round(m3, 2), u: 'm³' },
      m3: unit === 'metric' ? null : round(m3, 2), yd3: unit === 'us' ? null : round(m3 / YD3, 2), ft3: round(m3 / FT3, 1),
      tonnes: round(tonnes, 2), usTons: round(tonnes / US_TON, 2),
      area: unit === 'us' ? { n: round(a / FT2, 1), u: 'ft²' } : { n: round(a, 2), u: 'm²' },
      cost,
      materials: Object.entries(BULK_DENSITY).map(([key, r]) => ({
        material: key, density: r, lbYd3: Math.round((r * 1000 * YD3) / 0.45359237), tonnes: round(m3 * r, 2), usTons: round((m3 * r) / US_TON, 2),
      })),
    },
    assumptions,
  };
}

// ---- Mulch ------------------------------------------------------------------

export const MULCH_BAGS = { '2ft3': 2 * FT3, '3ft3': 3 * FT3, '50l': 0.05, '70l': 0.07 };
const MULCH_TABLE = { us: [2, 3, 4], metric: [5, 7.5, 10] };

export function hmMulch({ unit = 'us', areaMode = 'dims', length, width, area, depth = 3, bag = '2ft3', wastePct = 5, price = 0, priceBasis = 'bag' }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(bag, Object.keys(MULCH_BAGS), 'bag');
  oneOf(priceBasis, ['bag', 'yd3', 'm3'], 'priceBasis');
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: MONEY_MAX });
  const a = areaM2(unit, areaMode, length, width, area);
  const per = unit === 'us' ? IN : 0.01;
  need(depth, 'depth', { exclusiveMin: true, max: unit === 'us' ? 24 : 60 }); // 2 ft or 60 cm
  const extra = 1 + wastePct / 100;
  const vol = (dep) => a * dep * per * extra;
  const m3 = vol(depth);
  const bags = ceil(m3 / MULCH_BAGS[bag]);
  let cost = null;
  if (price > 0) cost = round(price * (priceBasis === 'bag' ? bags : priceBasis === 'yd3' ? m3 / YD3 : m3), 2);
  return {
    values: {
      bags,
      volume: unit === 'us' ? { n: round(m3 / YD3, 2), u: 'yd³' } : { n: round(m3, 2), u: 'm³' },
      yd3: unit === 'us' ? null : round(m3 / YD3, 2), m3: unit === 'metric' ? null : round(m3, 2), ft3: round(m3 / FT3, 1), litres: round(m3 * 1000, 1),
      cost,
      depths: MULCH_TABLE[unit].map((dep) => ({
        depth: { n: dep, u: unit === 'us' ? 'in' : 'cm' }, yd3: round(vol(dep) / YD3, 2), m3: round(vol(dep), 2), bags: ceil(vol(dep) / MULCH_BAGS[bag]),
      })),
    },
    assumptions: [
      'Bag sizes are the volume printed on the bag; mulch settles, so a bag can hold a little less once spread.',
      'The extra for waste covers settling and uneven ground.',
    ],
  };
}

// ---- Roofing ----------------------------------------------------------------

export const ROOF_PITCHES = Array.from({ length: 13 }, (_, i) => String(i));
const pitchFactor = (rise) => Math.sqrt(1 + (rise / 12) ** 2);

export function hmRoofing({ unit = 'us', length, width, overhang = 1, pitch = '6', angle = 30, wastePct = 10, bundlesPerSquare = 3, price = 0, priceBasis = 'square' }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(pitch, [...ROOF_PITCHES, 'angle'], 'pitch');
  oneOf(priceBasis, ['square', 'm2', 'bundle'], 'priceBasis');
  const l = need(length, 'length', { exclusiveMin: true, max: 10000 });
  const w = need(width, 'width', { exclusiveMin: true, max: 10000 });
  const oh = need(overhang, 'overhang', { max: unit === 'us' ? 10 : 3 });
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(bundlesPerSquare, 'bundlesPerSquare', { min: 1, max: 10 });
  need(price, 'price', { max: MONEY_MAX });
  let rise;
  if (pitch === 'angle') rise = 12 * Math.tan((need(angle, 'angle', { max: 75 }) * Math.PI) / 180);
  else rise = Number(pitch);
  const k = unit === 'us' ? FT2 : 1; // m² per square unit
  const planM2 = (l + 2 * oh) * (w + 2 * oh) * k;
  const extra = 1 + wastePct / 100;
  const roofM2 = planM2 * pitchFactor(rise);
  const orderFt2 = (roofM2 * extra) / FT2;
  const squares = orderFt2 / 100;
  const bundles = ceil(squares * bundlesPerSquare);
  let cost = null;
  if (price > 0) cost = round(price * (priceBasis === 'square' ? squares : priceBasis === 'm2' ? roofM2 * extra : bundles), 2);
  const show = (m2) => (unit === 'us' ? { n: round(m2 / FT2, 1), u: 'ft²' } : { n: round(m2, 2), u: 'm²' });
  return {
    values: {
      area: show(roofM2),
      ft2: unit === 'us' ? null : round(roofM2 / FT2, 1), m2: unit === 'metric' ? null : round(roofM2, 2),
      withWaste: show(roofM2 * extra),
      squares: round(squares, 2), bundles,
      factor: round(pitchFactor(rise), 3), angle: round((Math.atan(rise / 12) * 180) / Math.PI, 1),
      plan: show(planM2),
      cost,
      pitches: ROOF_PITCHES.map((p) => {
        const r = Number(p);
        const m2 = planM2 * pitchFactor(r);
        return { pitch: `${p}/12`, angle: round((Math.atan(r / 12) * 180) / Math.PI, 1), factor: round(pitchFactor(r), 3), ft2: Math.round(m2 / FT2), m2: round(m2, 1), squares: round((m2 * extra) / FT2 / 100, 2) };
      }),
    },
    assumptions: [
      'Simple gable or hip roof: roof area = plan area including the overhang x the pitch factor. Dormers, valleys and different pitches are not modelled.',
      'One roofing square is 100 ft². Bundles per square follow the typical figure for asphalt shingles: check the coverage on the bundle.',
    ],
  };
}

// ---- Stairs -----------------------------------------------------------------

// 2R + T comfort range (Blondel's rule), in the unit of the input.
const STRIDE = { us: [24, 25], metric: [60, 65] };

export function hmStairs({ unit = 'us', totalRise, targetRiser, tread }) {
  oneOf(unit, SYSTEMS, 'unit');
  const toCm = unit === 'us' ? 2.54 : 1;
  const u = unit === 'us' ? 'in' : 'cm';
  // Bounds in cm, wide enough for every value the form accepts in inches or
  // in centimetres (riser 4 to 25, tread 6 to 60, rise up to 500).
  const rise = need(totalRise, 'totalRise', { exclusiveMin: true, max: 1300 / toCm });
  const target = need(targetRiser, 'targetRiser', { min: 4 / toCm, max: 64 / toCm });
  const t = need(tread, 'tread', { min: 6 / toCm, max: 153 / toCm });
  if (rise <= target) throw new EngineInputError('below_min', 'totalRise');
  const [lo, hi] = STRIDE[unit];
  const flight = (n) => {
    const r = rise / n;
    const run = (n - 1) * t;
    const stride = 2 * r + t;
    const s = round(stride, 2);
    return { risers: n, r, run, stride, comfort: s < lo ? 'short' : s > hi ? 'long' : 'ok', angle: (Math.atan(r / t) * 180) / Math.PI, stringer: Math.hypot(rise, run) };
  };
  const n = ceil(rise / target);
  const f0 = flight(n);
  const q = (x) => ({ n: round(x, 2), u });
  // The other unit: m for cm input, ft for inches.
  const alt = (x) => (unit === 'us' ? { n: round(x / 12, 2), u: 'ft' } : { n: round(x / 100, 2), u: 'm' });
  const options = [n - 1, n, n + 1].filter((k) => k >= 2).map(flight);
  return {
    values: {
      risers: n,
      riser: q(f0.r), riserAlt: unit === 'us' ? { n: round(f0.r * 2.54, 1), u: 'cm' } : { n: round(f0.r / 2.54, 2), u: 'in' },
      treads: n - 1,
      run: q(f0.run), runAlt: alt(f0.run),
      angle: round(f0.angle, 1),
      stringer: q(f0.stringer), stringerAlt: alt(f0.stringer),
      stride: q(f0.stride), comfort: f0.comfort,
      options: options.map((o) => ({ risers: o.risers, riser: q(o.r), run: q(o.run), angle: round(o.angle, 1), stride: q(o.stride), comfort: o.comfort })),
    },
    assumptions: [
      'Every riser is the same height: the total rise divided by the number of risers, rounded up from your target.',
      'A straight flight with one tread fewer than risers: the top floor is the last step. Landings, winders and nosing overhang are not modelled.',
      'The stringer length is the straight line from the bottom to the top of the flight; cut the board longer for the end cuts.',
    ],
  };
}

export const ENGINES = { EVERYDAY: { hmConcrete, hmGravel, hmMulch, hmRoofing, hmStairs } };
