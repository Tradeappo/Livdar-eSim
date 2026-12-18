// Family home_outdoor: engine functions (owned by its builder).
//
// Outdoor projects at a new or newly bought home: an asphalt driveway, a
// swimming pool, a deck, a paver patio, a fence and a new lawn of sod. Pure
// functions; inputs are validated here. Unit conversions are exact by
// definition (1 ft = 0.3048 m, 1 in = 2.54 cm, 1 lb = 0.45359237 kg,
// 1 US gallon = 3.785411784 litres, 1 imperial gallon = 4.54609 litres,
// 1 US ton = 2,000 lb). Densities, bag yields, roll and pallet sizes, the
// screw count and the waste allowances are conventions or typical values, and
// each tool says so on its page.

import { EngineInputError, round } from '../../core.js';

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
const count = (v, field, min, max) => {
  if (!Number.isInteger(v)) throw new EngineInputError('required', field);
  return need(v, field, { min, max });
};
// Round up, ignoring floating point noise (33.0000000001 is 33).
const ceil = (x) => Math.ceil(round(x, 6));

const FT = 0.3048; // m
const IN = 0.0254; // m
const FT2 = FT * FT; // m² in one ft²
const FT3 = FT * FT * FT; // m³ in one ft³
const YD3 = 27 * FT3; // m³ in one yd³
const LB = 0.45359237; // kg
const US_TON = 0.90718474; // tonnes in one US (short) ton
const US_GAL = 0.003785411784; // m³
const IMP_GAL = 0.00454609; // m³
const SYSTEMS = ['us', 'metric'];
const PCT_MAX = 50;

// Long lengths in ft or m, short ones in in or cm.
const bigOf = (unit) => (unit === 'us' ? FT : 1);
const smallOf = (unit) => (unit === 'us' ? IN : 0.01);
const areaQty = (unit, m2) => (unit === 'us' ? { n: round(m2 / FT2, 1), u: 'ft²' } : { n: round(m2, 2), u: 'm²' });
const volQty = (unit, m3) => (unit === 'us' ? { n: round(m3 / YD3, 2), u: 'yd³' } : { n: round(m3, 2), u: 'm³' });

// Area in m² from either length x width or an area, in ft/ft² or m/m².
function areaM2(unit, areaMode, length, width, area) {
  oneOf(areaMode, ['dims', 'area'], 'areaMode');
  if (areaMode === 'area') return need(area, 'area', { exclusiveMin: true, max: 1e8 }) * (unit === 'us' ? FT2 : 1);
  const l = need(length, 'length', { exclusiveMin: true, max: 100000 });
  const w = need(width, 'width', { exclusiveMin: true, max: 100000 });
  return l * w * (unit === 'us' ? FT2 : 1);
}

// ---- Asphalt ----------------------------------------------------------------

// Typical density of compacted hot mix asphalt: 145 lb/ft³, about 2.32 t/m³.
export const ASPHALT_DENSITY = { us: 145, metric: 2.32 };
const ASPHALT_TABLE = { us: [2, 3, 4, 6], metric: [5, 7.5, 10, 15] };

export function hoAsphalt({ unit = 'us', areaMode = 'dims', length, width, area, thickness, density, wastePct = 5, price = 0, priceBasis = 'ton' }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(priceBasis, ['ton', 'tonne', 'ft2', 'm2'], 'priceBasis');
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: 1e6 });
  const a = areaM2(unit, areaMode, length, width, area);
  const t = need(thickness, 'thickness', { exclusiveMin: true, max: 30 });
  // lb/ft³ in US units, t/m³ in metric: each unit has its own upper bound, so a
  // figure typed in lb/ft³ is refused, not read as t/m³, after a switch to metric.
  const rho = need(density ?? ASPHALT_DENSITY[unit], 'density', { exclusiveMin: true, max: unit === 'us' ? 200 : 5 });
  const tPerM3 = unit === 'us' ? (rho * LB) / 1000 / FT3 : rho;
  const extra = 1 + wastePct / 100;
  const vol = (th) => a * th * smallOf(unit) * extra;
  const m3 = vol(t);
  const tonnes = m3 * tPerM3;
  let cost = null;
  if (price > 0) {
    const units = { ton: tonnes / US_TON, tonne: tonnes, ft2: a / FT2, m2: a }[priceBasis];
    cost = round(price * units, 2);
  }
  const assumptions = [
    'The weight uses the density of compacted hot mix asphalt; loose mix in the truck takes more room than the finished layer.',
    'The extra for waste covers uneven ground, edges and losses while spreading; it is added to the volume and the weight.',
  ];
  if (priceBasis === 'ft2' || priceBasis === 'm2') assumptions.push('A price per area applies to the paved area, without the extra for waste.');
  return {
    values: {
      weight: unit === 'us' ? { n: round(tonnes / US_TON, 2), u: 'US tons' } : { n: round(tonnes, 2), u: 't' },
      // The stat in the unit of the headline is left out (null): it would repeat it.
      usTons: unit === 'us' ? null : round(tonnes / US_TON, 2), tonnes: unit === 'metric' ? null : round(tonnes, 2),
      lb: Math.round((tonnes * 1000) / LB),
      volume: volQty(unit, m3), ft3: round(m3 / FT3, 1), m3: unit === 'metric' ? null : round(m3, 2), yd3: unit === 'us' ? null : round(m3 / YD3, 2),
      area: areaQty(unit, a),
      density: round(tPerM3, 3),
      cost,
      thicknesses: ASPHALT_TABLE[unit].map((th) => ({
        thickness: { n: th, u: unit === 'us' ? 'in' : 'cm' }, yd3: round(vol(th) / YD3, 2), m3: round(vol(th), 2), usTons: round((vol(th) * tPerM3) / US_TON, 2), tonnes: round(vol(th) * tPerM3, 2),
      })),
    },
    assumptions,
  };
}

// ---- Pool volume ------------------------------------------------------------

// Share of the length x width rectangle covered by the water surface.
// Rectangle and round are exact; oval is an ellipse (π/4); a kidney pool is
// approximated by a factor of 0.75 of its length x widest width, a convention.
export const POOL_FACTORS = { rect: 1, round: Math.PI / 4, oval: Math.PI / 4, kidney: 0.75 };
const POOL_LAYERS = { us: [1, 3, 6, 12], metric: [1, 5, 10, 20] };

export function hoPoolVolume({ unit = 'us', shape = 'rect', length, width, shallow, deep }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(shape, Object.keys(POOL_FACTORS), 'shape');
  const big = bigOf(unit);
  const w = need(width, 'width', { exclusiveMin: true, max: 200 });
  // A round pool has one size: its diameter, entered as the width.
  const l = shape === 'round' ? w : need(length, 'length', { exclusiveMin: true, max: 200 });
  const s = need(shallow, 'shallow', { exclusiveMin: true, max: 15 });
  const d = need(deep, 'deep', { exclusiveMin: true, max: 15 });
  const surface = POOL_FACTORS[shape] * l * big * w * big; // m²
  const avg = ((s + d) / 2) * big; // m
  const m3 = surface * avg;
  const q = (x) => (unit === 'us' ? { n: Math.round(x / US_GAL), u: 'US gal' } : { n: Math.round(x * 1000), u: 'L' });
  const assumptions = [
    'The floor slopes evenly from the shallow end to the deep end, so the average depth is the mean of the two.',
    'Depths are water depths, not wall heights: measure from the floor to the water line.',
  ];
  if (shape === 'kidney') assumptions.push('A kidney pool is approximated as 0.75 x length x widest width; free form pools vary, so treat the figure as an estimate.');
  if (shape === 'oval') assumptions.push('An oval pool is treated as an ellipse: π / 4 x length x width.');
  return {
    values: {
      volume: q(m3),
      usGal: unit === 'us' ? null : Math.round(m3 / US_GAL), litres: unit === 'metric' ? null : Math.round(m3 * 1000),
      m3: round(m3, 2), impGal: Math.round(m3 / IMP_GAL), ft3: round(m3 / FT3, 1),
      surface: areaQty(unit, surface),
      avgDepth: unit === 'us' ? { n: round(avg / FT, 2), u: 'ft' } : { n: round(avg, 2), u: 'm' },
      layers: POOL_LAYERS[unit].map((h) => {
        const v = surface * h * smallOf(unit);
        return { layer: { n: h, u: unit === 'us' ? 'in' : 'cm' }, usGal: Math.round(v / US_GAL), litres: Math.round(v * 1000), m3: round(v, 2), impGal: Math.round(v / IMP_GAL) };
      }),
    },
    assumptions,
  };
}

// ---- Deck -------------------------------------------------------------------

// Stock board lengths in metres: 8, 10, 12, 16 ft and 2.4, 3.0, 3.6, 4.8 m.
export const DECK_BOARDS = { '8ft': 8 * FT, '10ft': 10 * FT, '12ft': 12 * FT, '16ft': 16 * FT, '2.4m': 2.4, '3.0m': 3, '3.6m': 3.6, '4.8m': 4.8 };
const DECK_TABLE = { us: ['8ft', '10ft', '12ft', '16ft'], metric: ['2.4m', '3.0m', '3.6m', '4.8m'] };

export function hoDeck({ unit = 'us', length, width, boardWidth, gap = 0, boardLength = '16ft', joistSpacing, wastePct = 10, price = 0, priceBasis = 'board' }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(boardLength, Object.keys(DECK_BOARDS), 'boardLength');
  oneOf(priceBasis, ['board', 'ft', 'm'], 'priceBasis');
  const big = bigOf(unit);
  const small = smallOf(unit);
  const L = need(length, 'length', { exclusiveMin: true, max: 200 }) * big;
  const W = need(width, 'width', { exclusiveMin: true, max: 200 }) * big;
  const bw = need(boardWidth, 'boardWidth', { min: 1, max: 30 }) * small;
  const g = need(gap, 'gap', { max: 2 }) * small;
  const sp = need(joistSpacing, 'joistSpacing', { min: 6, max: 60 }) * small;
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: 1e6 });
  // n boards and n minus 1 gaps cover the width; the last row may be ripped.
  const rows = ceil((W + g) / (bw + g));
  const plan = (key) => {
    const per = ceil(L / DECK_BOARDS[key]);
    const boards = ceil(rows * per * (1 + wastePct / 100));
    return { per, boards, linear: boards * DECK_BOARDS[key] };
  };
  const p = plan(boardLength);
  const joists = ceil(L / sp) + 1;
  const screws = rows * joists * 2;
  let cost = null;
  if (price > 0) cost = round(price * (priceBasis === 'board' ? p.boards : priceBasis === 'ft' ? p.linear / FT : p.linear), 2);
  const len = (m) => (unit === 'us' ? { n: round(m / FT, 1), u: 'ft' } : { n: round(m, 2), u: 'm' });
  return {
    values: {
      boards: p.boards,
      area: areaQty(unit, L * W),
      rows, perRow: p.per,
      linear: len(p.linear), net: len(rows * L),
      joists, joistLength: len(W), joistTotal: len(joists * W),
      screws,
      cost,
      lengths: DECK_TABLE[unit].map((key) => {
        const x = plan(key);
        return { board: key, perRow: x.per, boards: x.boards, linear: len(x.linear), offcut: round((1 - L / (x.per * DECK_BOARDS[key])) * 100, 1) };
      }),
    },
    assumptions: [
      'Boards run along the length and the joists run across it, spaced along the length; each row is cut from whole boards.',
      'Two screws per board at every joist is a common convention; hidden fasteners and joints over a joist change the count.',
      'This is a material estimate, not a structural design: joist size, beams, posts and footings follow span tables and the local permit.',
    ],
  };
}

// ---- Pavers -----------------------------------------------------------------

// Typical loose, dry bulk densities in tonnes per m³ (the same values as the
// gravel calculator): crushed stone for the base, sand for the bedding.
const BASE_DENSITY = 1.6;
const SAND_DENSITY = 1.55;
const PAVER_SIZES = {
  us: [[4, 8], [6, 6], [6, 9], [12, 12], [16, 16], [24, 24]],
  metric: [[10, 20], [20, 20], [30, 30], [40, 40], [30, 60], [60, 60]],
};

export function hoPaver({ unit = 'us', areaMode = 'dims', length, width, area, paverLength, paverWidth, joint = 0, wastePct = 10, baseDepth = 0, sandDepth = 0, price = 0, priceBasis = 'paver' }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(priceBasis, ['paver', 'ft2', 'm2'], 'priceBasis');
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: 1e6 });
  const small = smallOf(unit);
  const a = areaM2(unit, areaMode, length, width, area);
  // Up to 48 in or 120 cm: large metric slabs (60 x 90, 80 x 80 cm) fit.
  const pMax = unit === 'us' ? 48 : 120;
  const pl = need(paverLength, 'paverLength', { min: 1, max: pMax }) * small;
  const pw = need(paverWidth, 'paverWidth', { min: 1, max: pMax }) * small;
  const j = need(joint, 'joint', { max: 2 }) * small;
  const bd = need(baseDepth, 'baseDepth', { max: 24 }) * small;
  const sd = need(sandDepth, 'sandDepth', { max: 6 }) * small;
  const extra = 1 + wastePct / 100;
  const pavers = (l, w) => ceil((a * extra) / ((l + j) * (w + j)));
  const n = pavers(pl, pw);
  const baseM3 = a * bd * extra;
  const sandM3 = a * sd * extra;
  const wt = (t) => (unit === 'us' ? { n: round(t / US_TON, 2), u: 'US tons' } : { n: round(t, 2), u: 't' });
  let cost = null;
  if (price > 0) cost = round(price * (priceBasis === 'paver' ? n : priceBasis === 'ft2' ? (a * extra) / FT2 : a * extra), 2);
  const perArea = (unit === 'us' ? FT2 : 1) / ((pl + j) * (pw + j));
  return {
    values: {
      pavers: n,
      area: areaQty(unit, a),
      perArea: round(perArea, 2),
      // No base or no sand: the line is hidden.
      base: bd > 0 ? volQty(unit, baseM3) : null, baseWeight: bd > 0 ? wt(baseM3 * BASE_DENSITY) : null,
      sand: sd > 0 ? volQty(unit, sandM3) : null, sandWeight: sd > 0 ? wt(sandM3 * SAND_DENSITY) : null,
      cost,
      sizes: PAVER_SIZES[unit].map(([w, l]) => ({ size: `${w} x ${l} ${unit === 'us' ? 'in' : 'cm'}`, perArea: round((unit === 'us' ? FT2 : 1) / ((l * small + j) * (w * small + j)), 2), pavers: pavers(l * small, w * small) })),
    },
    assumptions: [
      'Each paver covers its own size plus one joint width in each direction.',
      'The extra for waste covers cuts at the edges and broken pavers; it is also added to the base and the sand as an allowance for compaction.',
      'Weights use typical loose, dry densities: crushed stone for the base, sand for the bedding layer.',
    ],
  };
}

// ---- Fence ------------------------------------------------------------------

// Typical yield of premixed concrete: an 80 lb bag about 0.60 ft³, a 25 kg bag
// about 0.012 m³ (12 litres).
const BAG80 = 0.6 * FT3;
const BAG25 = 0.012;
const FENCE_TABLE = { us: [6, 8, 10], metric: [1.8, 2.4, 3] };

export function hoFence({ unit = 'us', fenceLength, style = 'pickets', postSpacing, panelWidth, gates = 0, gateWidth = 0, railsPerSection = 2, picketWidth, picketGap = 0, holeDiameter, holeDepth, wastePct = 5 }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(style, ['pickets', 'panels'], 'style');
  const big = bigOf(unit);
  const small = smallOf(unit);
  const total = need(fenceLength, 'fenceLength', { exclusiveMin: true, max: 10000 }) * big;
  const nGates = count(gates, 'gates', 0, 20);
  const gw = need(gateWidth, 'gateWidth', { max: 20 }) * big;
  if (nGates > 0 && gw <= 0) throw new EngineInputError('below_min', 'gateWidth');
  const run = total - nGates * gw;
  if (run <= 0) throw new EngineInputError('above_max', 'gateWidth');
  const nRails = count(railsPerSection, 'railsPerSection', 1, 5);
  const d = need(holeDiameter, 'holeDiameter', { min: 4, max: 36 }) * small;
  const depth = need(holeDepth, 'holeDepth', { min: 6, max: 120 }) * small;
  need(wastePct, 'wastePct', { max: PCT_MAX });
  const spacing = style === 'panels'
    ? need(panelWidth, 'panelWidth', { min: 1, max: 10 }) * big
    : need(postSpacing, 'postSpacing', { min: 1, max: 10 }) * big;
  const holeM3 = (Math.PI / 4) * d * d * depth;
  // A straight line: one post more than sections, and one more for every gate.
  const layout = (sp) => {
    const sections = ceil(run / sp);
    const posts = sections + 1 + nGates;
    return { sections, posts, m3: posts * holeM3 };
  };
  const lay = layout(spacing);
  let pickets = null;
  if (style === 'pickets') {
    const pw = need(picketWidth, 'picketWidth', { min: 1, max: 24 }) * small;
    const pg = need(picketGap, 'picketGap', { max: 12 }) * small;
    pickets = ceil(ceil((run + pg) / (pw + pg)) * (1 + wastePct / 100));
  }
  const len = (m) => (unit === 'us' ? { n: round(m / FT, 1), u: 'ft' } : { n: round(m, 2), u: 'm' });
  return {
    values: {
      posts: lay.posts,
      sections: lay.sections,
      rails: style === 'pickets' ? lay.sections * nRails : null,
      railLength: style === 'pickets' ? len(run * nRails) : null,
      pickets,
      panels: style === 'panels' ? lay.sections : null,
      run: len(run),
      concrete: unit === 'us' ? { n: round(lay.m3 / FT3, 2), u: 'ft³' } : { n: round(lay.m3, 3), u: 'm³' },
      // Bags per post in the bag of the unit system; the other one is hidden.
      perPost80: unit === 'us' ? round(holeM3 / BAG80, 2) : null, perPost25: unit === 'metric' ? round(holeM3 / BAG25, 2) : null,
      bags80: ceil(lay.m3 / BAG80), bags25: ceil(lay.m3 / BAG25),
      spacings: FENCE_TABLE[unit].map((s) => {
        const x = layout(s * big);
        return { spacing: { n: s, u: unit === 'us' ? 'ft' : 'm' }, sections: x.sections, posts: x.posts, bags80: ceil(x.m3 / BAG80), bags25: ceil(x.m3 / BAG25) };
      }),
    },
    assumptions: [
      'A straight fence line: posts = sections + 1, plus one post for every gate. Corners and ends of separate runs need extra posts.',
      'Each hole is a cylinder filled with concrete; the post itself is not subtracted, which leaves a small margin.',
      'Bag yields are typical values printed on premix bags: check the yield on the bag you buy.',
    ],
  };
}

// ---- Sod --------------------------------------------------------------------

// Typical roll and pallet sizes in m²: a US roll of 2 x 5 ft (10 ft²) on a
// pallet of about 450 ft²; a UK or European roll of 1 m² on a pallet of about
// 50 m² (40 to 60 m² depending on the grower).
export const SOD_ROLLS = { us10: { roll: 10 * FT2, pallet: 450 * FT2 }, eu1: { roll: 1, pallet: 50 } };
const SOD_WASTE = [0, 5, 10, 15];

export function hoSod({ unit = 'us', areaMode = 'dims', length, width, area, roll = 'us10', rollArea, palletArea, wastePct = 5, price = 0, priceBasis = 'roll' }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(roll, [...Object.keys(SOD_ROLLS), 'custom'], 'roll');
  oneOf(priceBasis, ['roll', 'pallet', 'ft2', 'm2'], 'priceBasis');
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: 1e6 });
  const a = areaM2(unit, areaMode, length, width, area);
  const k = unit === 'us' ? FT2 : 1;
  let r;
  if (roll === 'custom') {
    r = { roll: need(rollArea, 'rollArea', { min: 0.1, max: 100 }) * k, pallet: need(palletArea, 'palletArea', { min: 1, max: 5000 }) * k };
  } else r = SOD_ROLLS[roll];
  const plan = (pct) => {
    const m2 = a * (1 + pct / 100);
    return { m2, rolls: ceil(m2 / r.roll), pallets: m2 / r.pallet };
  };
  const p = plan(wastePct);
  let cost = null;
  if (price > 0) cost = round(price * { roll: p.rolls, pallet: ceil(p.pallets), ft2: p.m2 / FT2, m2: p.m2 }[priceBasis], 2);
  const assumptions = [
    'The extra for waste covers cuts along edges, curves and beds; it is added to the area to order.',
    'Pallets are the area to order divided by the area on one pallet; a price per pallet is charged on whole pallets.',
  ];
  if (roll !== 'custom') assumptions.push('Roll and pallet sizes are typical values: growers differ, so check the sizes with your supplier.');
  return {
    values: {
      rolls: p.rolls,
      area: areaQty(unit, a), order: areaQty(unit, p.m2),
      pallets: round(p.pallets, 2), fullPallets: ceil(p.pallets),
      rollSize: areaQty(unit, r.roll), palletSize: areaQty(unit, r.pallet),
      cost,
      waste: SOD_WASTE.map((pct) => {
        const x = plan(pct);
        return { pct, order: areaQty(unit, x.m2), rolls: x.rolls, pallets: round(x.pallets, 2) };
      }),
    },
    assumptions,
  };
}

// ---- Land area: square feet, acres, square metres, hectares ------------------

// Square metres in one unit. Exact by definition: 1 ft = 0.3048 m, so
// 1 ft² = 0.09290304 m², 1 yd² = 0.83612736 m², 1 acre = 43,560 ft² =
// 4,046.8564224 m² and 1 mi² = 640 acres = 2,589,988.110336 m²; 1 ha = 10,000 m².
export const LAND_UNITS = {
  ft2: ['ft²', FT2],
  acre: ['ac', 43560 * FT2],
  m2: ['m²', 1],
  ha: ['ha', 10000],
  yd2: ['yd²', 9 * FT2],
  km2: ['km²', 1e6],
  mi2: ['mi²', 640 * 43560 * FT2],
};
export const LAND_MAX = 1e12;
// Lot sizes in acres for the lot table, and farm and land sizes for the farm table
// (160 acres is a quarter section and 640 acres a section, one square mile).
export const LAND_LOTS = [0.125, 0.25, 0.5, 0.75, 1, 2, 5];
export const LAND_FARMS = [1, 5, 10, 20, 40, 80, 160, 320, 640];
// Eight significant digits: enough for any display, no floating point noise.
const sig8 = (x) => (x === 0 ? 0 : Number(x.toPrecision(8)));
const landQty = (m2, unit) => ({ n: sig8(m2 / LAND_UNITS[unit][1]), u: LAND_UNITS[unit][0] });
const landRow = (acres) => {
  const m2 = acres * LAND_UNITS.acre[1];
  return { acres, ft2: sig8(m2 / FT2), yd2: sig8(m2 / LAND_UNITS.yd2[1]), m2: sig8(m2), ha: sig8(m2 / 10000) };
};

export function hoLandArea({ value, from = 'ft2', to = 'acre' }) {
  oneOf(from, Object.keys(LAND_UNITS), 'from');
  oneOf(to, Object.keys(LAND_UNITS), 'to');
  need(value, 'value', { max: LAND_MAX });
  const m2 = value * LAND_UNITS[from][1];
  const side = Math.sqrt(m2);
  return {
    values: {
      headline: landQty(m2, to),
      ...Object.fromEntries(Object.keys(LAND_UNITS).map((u) => [u, landQty(m2, u)])),
      // The side of a square plot of this area, to picture it.
      sideFt: round(side / FT, 1),
      sideM: round(side, 1),
      lots: LAND_LOTS.map(landRow),
      farms: LAND_FARMS.map(landRow),
    },
    assumptions: [
      'Areas use the international foot of exactly 0.3048 m; the acre is 43,560 square feet.',
      'The side of a square is shown to picture the area: a real plot can have any shape.',
    ],
  };
}

export const ENGINES = { EVERYDAY: { hoAsphalt, hoPoolVolume, hoDeck, hoPaver, hoFence, hoSod, hoLandArea } };
