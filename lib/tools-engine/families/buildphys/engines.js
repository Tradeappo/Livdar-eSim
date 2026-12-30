// Family buildphys: engine functions (owned by its builder).
//
// Building and home quantities (pipes, blocks, flooring, slopes, lumber and
// metal weights, retaining walls, wall framing, ventilation, concrete weight,
// spiral stairs, arches, balusters, carpet, deck stain, soil and grass seed)
// and everyday physics, electrics, light, sound and photography (capacitance,
// impulse, normal force, displacement, joules and volts, lumens and watts,
// resistance, horsepower, earthquake energy, battery life, note frequencies,
// image file size, focal length, exposure, film exposure, pixel density and
// projector throw). Pure functions; every input is checked here.
//
// Unit factors are the exact NIST SP 811 values; standard gravity is
// 9.80665 m/s² (exact); the electric constant is the CODATA 2022 value.
// Material figures name their source next to the constant.

import { EngineInputError, round } from '../../core.js';
import { snOut, snScaled, SN_G0, SN_LB, SN_LBF, SN_FT, SN_IN, SN_GAL, SN_FT3, SN_E } from '../science/engines.js';
import { PH_RHO20, PH_ALPHA20, PH_AWG, phAwgArea, phSteps } from '../physics/engines.js';

// ---- Shared helpers ----------------------------------------------------------------

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin = false, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin ? v <= min : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pos = (v, field, max) => need(v, field, { min: 0, exclusiveMin: true, max });
const nonNeg = (v, field, max) => need(v, field, { min: 0, max });
const count = (v, field, max, min = 1) => need(v, field, { min, max, int: true });
const pick = (table, key, field) => {
  if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(table, key)) throw err('invalid_option', field);
  return table[key];
};
const qty = (n, u) => ({ n: snOut(n), u });
const ceilSafe = (x) => Math.ceil(x - 1e-9);
const DEG = Math.PI / 180;
const nf = (d) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: d });

export const BP_G0 = SN_G0;
export const BP_YD = 0.9144; // m, exact
export const BP_YD3 = BP_YD ** 3; // m³
export const BP_UKGAL = 0.00454609; // m³, exact
export const BP_SHORT_TON = 2000 * SN_LB; // kg
export const BP_HP = 550 * SN_FT * SN_LBF; // W, mechanical horsepower (550 ft lbf/s) = 745.69987158227022 W
export const BP_PS = 75 * SN_G0; // W, metric horsepower (75 kgf m/s) = 735.49875 W
export const BP_EHP = 746; // W, electrical horsepower (by definition)
export const BP_LB_PER_1000FT2_TO_G_M2 = (SN_LB * 1000) / (1000 * SN_FT * SN_FT); // 4.88242763638 g/m² per lb/1,000 ft²

export const BP_LEN = { mm: [1e-3, 'mm'], cm: [1e-2, 'cm'], m: [1, 'm'], in: [SN_IN, 'in'], ft: [SN_FT, 'ft'], yd: [BP_YD, 'yd'] };

// ---- 1. Pipe volume -------------------------------------------------------------------

export const BP_PIPE_MAX = { diameter: 1e5, length: 1e6, count: 10000 };

export function bpPipeVolume({ measure = 'id', dUnit = 'mm', diameter, wall = 0, length, lUnit = 'm', count: n = 1 }) {
  const [dk, du] = pick({ mm: BP_LEN.mm, cm: BP_LEN.cm, in: BP_LEN.in }, dUnit, 'dUnit');
  const [lk, lu] = pick({ m: BP_LEN.m, ft: BP_LEN.ft }, lUnit, 'lUnit');
  const d = pos(diameter, 'diameter', BP_PIPE_MAX.diameter) * dk;
  let id = d;
  if (measure === 'od') {
    const w = nonNeg(wall, 'wall', BP_PIPE_MAX.diameter) * dk;
    id = d - 2 * w;
    if (id <= 0) throw err('above_max', 'wall');
  } else if (measure !== 'id') throw err('invalid_option', 'measure');
  const L = pos(length, 'length', BP_PIPE_MAX.length) * lk;
  const N = count(n, 'count', BP_PIPE_MAX.count);
  const area = (Math.PI / 4) * id * id; // m²
  const V = area * L * N; // m³
  const litres = V * 1000;
  return {
    values: {
      result: qty(litres, 'L'), litres: qty(litres, 'L'), usgal: qty(V / SN_GAL, 'US gal'), ukgal: qty(V / BP_UKGAL, 'UK gal'), m3: qty(V, 'm³'), ft3: qty(V / SN_FT3, 'ft³'),
      perMetre: qty(area * 1000, 'L/m'), perFoot: qty((area * SN_FT) / SN_GAL, 'US gal/ft'),
      waterKg: qty(litres, 'kg'), waterLb: qty(litres / SN_LB, 'lb'),
      inner: qty(id / dk, du), area: qty(area / (dk * dk), `${du}²`), totalLength: qty((L * N) / lk, lu),
      rows: [0.25, 0.5, 1, 2, 5, 10].map((x) => ({ length: qty((x * L) / lk, lu), litres: qty(area * x * L * 1000, 'L'), usgal: qty((area * x * L) / SN_GAL, 'US gal') })),
    },
    assumptions: [
      'Volume of a full round pipe: π/4 x inner diameter² x length, for each run.',
      'Water weighs 1 kg per litre (at 4 °C; 0.998 kg at room temperature), 8.345 lb per US gallon.',
    ],
  };
}

// ---- 2. Concrete blocks ------------------------------------------------------------------

// Face size of one block laid with its joint (coordinating size), in metres.
export const BP_BLOCKS = {
  us16x8: [16 * SN_IN, 8 * SN_IN, '16 x 8 in nominal (15 5/8 x 7 5/8 in block, 3/8 in joints)'],
  m400x200: [0.4, 0.2, '400 x 200 mm (390 x 190 mm block, 10 mm joints)'],
  m450x225: [0.45, 0.225, '450 x 225 mm (440 x 215 mm block, 10 mm joints)'],
};
export const BP_BLOCK_MAX = { length: 1e4, height: 100, openings: 1e5, waste: 100 };

export function bpConcreteBlock({ unit = 'metric', length, height, block = 'm400x200', openings = 0, wastePct = 5 }) {
  const lk = pick({ metric: 1, us: SN_FT }, unit, 'unit');
  const au = unit === 'us' ? 'ft²' : 'm²'; const lu = unit === 'us' ? 'ft' : 'm';
  const [bl, bh, label] = pick(BP_BLOCKS, block, 'block');
  const L = pos(length, 'length', BP_BLOCK_MAX.length) * lk;
  const H = pos(height, 'height', BP_BLOCK_MAX.height) * lk;
  const open = nonNeg(openings, 'openings', BP_BLOCK_MAX.openings) * lk * lk;
  const w = nonNeg(wastePct, 'wastePct', BP_BLOCK_MAX.waste) / 100;
  const area = L * H - open;
  if (area <= 0) throw err('above_max', 'openings');
  const perM2 = 1 / (bl * bh);
  const net = area * perM2;
  const buy = ceilSafe(net * (1 + w));
  return {
    values: {
      result: buy, blocks: buy, net: round(net, 1), perArea: qty(perM2 * lk * lk, `per ${au}`),
      area: qty(area / (lk * lk), au), courses: ceilSafe(H / bh), perCourse: qty(L / bl, 'blocks'), block: label,
      rows: [0, 5, 10, 15].map((p) => ({ waste: p, blocks: ceilSafe(net * (1 + p / 100)) })),
      lengthShown: qty(L / lk, lu),
    },
    assumptions: [
      `Blocks per area = 1 / (length x height of one block with its joint): ${nf(2).format(perM2)} per m² for this size.`,
      'Openings are taken off the wall area; cut blocks at the ends and around openings come out of the extra allowance.',
    ],
  };
}

// ---- 3. Flooring ------------------------------------------------------------------------

export const BP_FLOOR_MAX = { side: 1000, rooms: 10, waste: 100, box: 1000 };

export function bpFlooring({ unit = 'ft', rooms = [], wastePct = 10, perBox }) {
  const lk = pick({ ft: SN_FT, m: 1 }, unit, 'unit');
  const au = unit === 'ft' ? 'ft²' : 'm²';
  if (!Array.isArray(rooms) || rooms.length < 1) throw err('required', 'rooms');
  if (rooms.length > BP_FLOOR_MAX.rooms) throw err('above_max', 'rooms');
  const rows = rooms.map((r, i) => {
    const a = pos(r.length, 'rooms', BP_FLOOR_MAX.side) * pos(r.width, 'rooms', BP_FLOOR_MAX.side);
    return { label: `Room ${i + 1}`, area: a };
  });
  const area = rows.reduce((s, r) => s + r.area, 0);
  const w = nonNeg(wastePct, 'wastePct', BP_FLOOR_MAX.waste) / 100;
  const box = pos(perBox, 'perBox', BP_FLOOR_MAX.box);
  const need2 = area * (1 + w);
  const boxes = ceilSafe(need2 / box);
  const bought = boxes * box;
  const toM2 = lk * lk;
  return {
    values: {
      result: boxes, boxes, area: qty(area, au), withWaste: qty(need2, au), bought: qty(bought, au), spare: qty(bought - area, au),
      areaOther: unit === 'ft' ? qty(area * toM2, 'm²') : qty(area / (SN_FT * SN_FT), 'ft²'),
      rows: rows.map((r) => ({ label: r.label, area: qty(r.area, au), share: round((r.area / area) * 100, 1) })),
    },
    assumptions: [
      'Area of each room = length x width; the extra allowance covers cuts, end pieces and pattern matching.',
      'Boxes are rounded up to whole boxes of the coverage printed on the box.',
    ],
  };
}

// ---- 4. Grade percentage -------------------------------------------------------------------

export const BP_GRADE_MAX = { length: 1e6, percent: 1000, angle: 89 };
export const BP_COMMON_GRADES = [1, 2, 5, 100 / 12, 10, 12, 15, 20, 25, 100 / 3, 50, 100];

export function bpGrade({ mode = 'riseRun', unit = 'm', rise, run, slopeLength, percent, angle }) {
  const [, lu] = pick(BP_LEN, unit, 'unit');
  let R; let H; // rise and horizontal run, in the chosen unit
  if (mode === 'riseRun') { R = need(rise, 'rise', { min: -BP_GRADE_MAX.length, max: BP_GRADE_MAX.length }); H = pos(run, 'run', BP_GRADE_MAX.length); }
  else if (mode === 'riseSlope') {
    R = need(rise, 'rise', { min: -BP_GRADE_MAX.length, max: BP_GRADE_MAX.length });
    const S = pos(slopeLength, 'slopeLength', BP_GRADE_MAX.length);
    if (Math.abs(R) >= S) throw err('below_min', 'slopeLength');
    H = Math.sqrt(S * S - R * R);
  } else if (mode === 'percent') { H = pos(run, 'run', BP_GRADE_MAX.length); R = (need(percent, 'percent', { min: -BP_GRADE_MAX.percent, max: BP_GRADE_MAX.percent }) / 100) * H; }
  else if (mode === 'angle') { H = pos(run, 'run', BP_GRADE_MAX.length); R = Math.tan(need(angle, 'angle', { min: -BP_GRADE_MAX.angle, max: BP_GRADE_MAX.angle }) * DEG) * H; }
  else throw err('invalid_option', 'mode');
  const g = (R / H) * 100;
  const a = Math.atan2(R, H) / DEG;
  return {
    values: {
      result: qty(g, '%'), percent: qty(g, '%'), angle: qty(a, '°'), permille: qty(g * 10, '‰'),
      ratio: R === 0 ? null : qty(Math.abs(H / R), ''), pitch: qty(Math.abs(R / H) * 12, 'in per ft'),
      rise: qty(R, lu), run: qty(H, lu), slopeLength: qty(Math.hypot(R, H), lu), per100: qty(g, `${lu} per 100 ${lu}`),
      rows: BP_COMMON_GRADES.map((p) => ({ grade: qty(p, '%'), angle: qty(Math.atan(p / 100) / DEG, '°'), ratio: qty(100 / p, ''), rise: qty((p / 100) * H, lu) })),
    },
    assumptions: [
      'Grade = rise / horizontal run x 100%; angle = arctan(rise / run); the slope length is √(rise² + run²).',
      'A negative rise is a downhill grade.',
    ],
  };
}

// ---- 5. Lumber weight --------------------------------------------------------------------

// Specific gravity [green (basic), at 12% moisture content], oven-dry weight
// over green volume or volume at 12%: USDA Forest Products Laboratory, Wood
// Handbook, as tabulated in Penn State Extension, "Calculating the Green
// Weight of Wood Species", Table 1 (read 2026-12-19).
export const BP_WOOD = {
  douglasFir: [0.45, 0.48, 'Douglas-fir (coast)'], loblolly: [0.47, 0.51, 'Southern pine, loblolly'], shortleaf: [0.47, 0.51, 'Southern pine, shortleaf'],
  longleaf: [0.54, 0.59, 'Southern pine, longleaf'], ponderosa: [0.38, 0.40, 'Ponderosa pine'], lodgepole: [0.38, 0.41, 'Lodgepole pine'],
  whitePine: [0.34, 0.35, 'Eastern white pine'], westernRedCedar: [0.31, 0.32, 'Western redcedar'], easternRedCedar: [0.44, 0.47, 'Eastern redcedar'],
  redwood: [0.38, 0.40, 'Redwood (old growth)'], westernHemlock: [0.42, 0.45, 'Western hemlock'], easternHemlock: [0.38, 0.40, 'Eastern hemlock'],
  sitka: [0.37, 0.40, 'Sitka spruce'], engelmann: [0.33, 0.35, 'Engelmann spruce'], balsamFir: [0.33, 0.35, 'Balsam fir'], westernLarch: [0.48, 0.52, 'Western larch'],
  whiteOak: [0.60, 0.68, 'White oak'], redOak: [0.56, 0.63, 'Northern red oak'], sugarMaple: [0.56, 0.63, 'Sugar maple'], beech: [0.56, 0.64, 'American beech'],
  yellowBirch: [0.55, 0.62, 'Yellow birch'], whiteAsh: [0.55, 0.60, 'White ash'], blackWalnut: [0.51, 0.55, 'Black walnut'], yellowPoplar: [0.40, 0.42, 'Yellow-poplar'],
  aspen: [0.35, 0.38, 'Quaking aspen'], hickory: [0.66, 0.75, 'Pignut hickory'],
};
export const BP_LUMBER_MAX = { thick: 1000, width: 2000, length: 100, qty: 100000, pieces: 10, mc: 250 };
// Nominal size (in) of a minimum dressed dry size (in), from NIST Voluntary
// Product Standard PS 20-20, American Softwood Lumber Standard, Table 3
// (boards, dimension and timbers; read 2026-12-28): 3/4 is a nominal 1,
// 1 1/2 a 2, 3 1/2 a 4, 5 1/2 a 6, 7 1/4 an 8, and so on. Timbers of 7 to 15
// in are 3/4 in under nominal (6 1/4 is a 7).
export const BP_NOMINAL_IN = [
  [5 / 16, 3 / 8], [7 / 16, 1 / 2], [9 / 16, 5 / 8], [5 / 8, 3 / 4], [3 / 4, 1], [1, 1.25], [1.25, 1.5], [1.5, 2], [2, 2.5], [2.5, 3],
  [3, 3.5], [3.5, 4], [4, 4.5], [4.5, 5], [5.5, 6], [6.25, 7], [6.5, 7], [7.25, 8], [8.25, 9], [9.25, 10], [10.25, 11], [11.25, 12],
  [12.25, 13], [13.25, 14], [14.25, 15], [15.25, 16],
];
// A size that is not a dressed size of the table (rough or full sawn lumber)
// counts as it is.
export const bpNominalIn = (x) => (BP_NOMINAL_IN.find(([d]) => Math.abs(d - x) < 1 / 64) || [x, x])[1];

// Density at a moisture content M (%), Wood Handbook: ρ = ρw x G_M x (1 + M/100).
export const bpWoodDensity = (G, M) => 1000 * G * (1 + M / 100);

export function bpLumberWeight({ unit = 'us', species = 'douglasFir', moisture = 'dry', mc = 60, pieces = [] }) {
  const [tk, lk] = pick({ us: [SN_IN, SN_FT], metric: [1e-3, 1] }, unit, 'unit');
  const [gGreen, g12, name] = pick(BP_WOOD, species, 'species');
  let rho;
  if (moisture === 'dry') rho = bpWoodDensity(g12, 12);
  else if (moisture === 'green') rho = bpWoodDensity(gGreen, need(mc, 'mc', { min: 30, max: BP_LUMBER_MAX.mc }));
  else throw err('invalid_option', 'moisture');
  if (!Array.isArray(pieces) || pieces.length < 1) throw err('required', 'pieces');
  if (pieces.length > BP_LUMBER_MAX.pieces) throw err('above_max', 'pieces');
  const tu = unit === 'us' ? 'in' : 'mm'; const lu = unit === 'us' ? 'ft' : 'm';
  const rows = pieces.map((p, i) => {
    const v = pos(p.thick, 'pieces', BP_LUMBER_MAX.thick) * tk * pos(p.width, 'pieces', BP_LUMBER_MAX.width) * tk * pos(p.length, 'pieces', BP_LUMBER_MAX.length) * lk;
    const n = count(p.qty, 'pieces', BP_LUMBER_MAX.qty);
    // Board feet from the nominal sizes, in US units only: in x in x ft / 12.
    const bfNominal = unit === 'us' ? (bpNominalIn(p.thick) * bpNominalIn(p.width) * p.length) / 12 : null;
    return { label: `${nf(3).format(p.thick)} x ${nf(3).format(p.width)} ${tu}, ${nf(3).format(p.length)} ${lu}`, n, v, kg: v * rho, bfNominal };
  });
  const V = rows.reduce((s, r) => s + r.v * r.n, 0);
  const kg = V * rho;
  return {
    values: {
      result: unit === 'us' ? qty(kg / SN_LB, 'lb') : qty(kg, 'kg'), kg: qty(kg, 'kg'), lb: qty(kg / SN_LB, 'lb'),
      m3: qty(V, 'm³'), ft3: qty(V / SN_FT3, 'ft³'), boardFeet: qty((V / SN_FT3) * 12, 'board ft'),
      boardFeetNominal: unit === 'us' ? qty(rows.reduce((s, r) => s + r.bfNominal * r.n, 0), 'board ft') : null,
      density: qty(rho, 'kg/m³'), densityLb: qty(rho * SN_FT3 / SN_LB, 'lb/ft³'), species: name,
      rows: rows.map((r) => ({ label: r.label, n: r.n, each: unit === 'us' ? qty(r.kg / SN_LB, 'lb') : qty(r.kg, 'kg'), total: unit === 'us' ? qty((r.kg * r.n) / SN_LB, 'lb') : qty(r.kg * r.n, 'kg') })),
    },
    assumptions: [
      'Weight = volume x density, with density ρ = 1,000 kg/m³ x specific gravity x (1 + moisture content / 100) (USDA Wood Handbook).',
      moisture === 'dry' ? 'Dry wood: specific gravity at 12% moisture content, the usual state of kiln dried or seasoned lumber indoors.' : 'Green wood: basic specific gravity (green volume) and the moisture content you entered.',
      'Sizes are the actual (dressed) sizes, not the nominal ones: a 2 x 4 is 1.5 x 3.5 in.',
    ],
  };
}

// ---- 6. Retaining wall (materials only) -------------------------------------------------

export const BP_RW_MAX = { length: 10000, height: 100, block: 1000, courses: 10, waste: 100, gravel: 100 };

export function bpRetainingWall({ unit = 'us', length, height, blockL, blockH, blockD, buried = 1, caps = true, baseWidth, baseDepth, drainWidth, wastePct = 5 }) {
  const [lk, bk] = pick({ us: [SN_FT, SN_IN], metric: [1, 1e-3] }, unit, 'unit');
  const L = pos(length, 'length', BP_RW_MAX.length) * lk;
  const H = pos(height, 'height', BP_RW_MAX.height) * lk;
  const bl = pos(blockL, 'blockL', BP_RW_MAX.block) * bk;
  const bh = pos(blockH, 'blockH', BP_RW_MAX.block) * bk;
  const bdep = pos(blockD, 'blockD', BP_RW_MAX.block) * bk;
  const nb = count(buried, 'buried', BP_RW_MAX.courses, 0);
  const bw = nonNeg(baseWidth, 'baseWidth', BP_RW_MAX.gravel) * lk;
  const bd = nonNeg(baseDepth, 'baseDepth', BP_RW_MAX.block) * bk;
  const dw = nonNeg(drainWidth, 'drainWidth', BP_RW_MAX.gravel) * lk;
  const w = nonNeg(wastePct, 'wastePct', BP_RW_MAX.waste) / 100;
  const above = ceilSafe(H / bh);
  const courses = above + nb;
  const perCourse = ceilSafe(L / bl);
  const net = courses * perCourse;
  const blocks = ceilSafe(net * (1 + w));
  const capN = caps ? ceilSafe(L / bl) : 0;
  const baseV = L * bw * bd;
  const drainV = L * dw * (courses * bh);
  const vol = (v) => (unit === 'us' ? qty(v / BP_YD3, 'yd³') : qty(v, 'm³'));
  return {
    values: {
      result: blocks, blocks, net, courses, above, perCourse, caps: capN,
      baseGravel: vol(baseV), drainGravel: vol(drainV), totalGravel: vol(baseV + drainV),
      gravelOther: unit === 'us' ? qty((baseV + drainV) / SN_FT3, 'ft³') : qty((baseV + drainV) / BP_YD3, 'yd³'),
      wallFace: unit === 'us' ? qty((L * courses * bh) / (SN_FT * SN_FT), 'ft²') : qty(L * courses * bh, 'm²'),
    },
    // A block deeper than the base trench is wide cannot sit fully on the gravel
    // (geometry only; a trench of 0 means no gravel base is counted).
    warnings: bw > 0 && bw < bdep - 1e-9 ? ['trench_narrower_than_block'] : [],
    assumptions: [
      'Courses = exposed height / block height, rounded up, plus the buried courses; blocks per course = wall length / block length, rounded up.',
      'Base gravel: wall length x base trench width x base depth. Drainage gravel: wall length x drainage zone width x full wall height.',
      'Materials only: this is not a structural design. A wall over your local height limit needs an engineer.',
    ],
  };
}

// ---- 7. Wall framing ---------------------------------------------------------------------

export const BP_STOCK = { '8ft': [8 * SN_FT, '8 ft'], '10ft': [10 * SN_FT, '10 ft'], '12ft': [12 * SN_FT, '12 ft'], '16ft': [16 * SN_FT, '16 ft'], '2.4m': [2.4, '2.4 m'], '3.0m': [3.0, '3.0 m'], '3.6m': [3.6, '3.6 m'], '4.8m': [4.8, '4.8 m'], '6.0m': [6.0, '6.0 m'] };
export const BP_FRAME_MAX = { length: 1000, spacing: 2000, count: 100, plates: 5, extra: 20, waste: 100 };

export function bpWallFraming({ unit = 'us', length, spacing, corners = 0, perCorner = 2, openings = 0, perOpening = 2, topPlates = 2, bottomPlates = 1, stock = '16ft', wastePct = 10 }) {
  const [lk, sk] = pick({ us: [SN_FT, SN_IN], metric: [1, 1e-3] }, unit, 'unit');
  const L = pos(length, 'length', BP_FRAME_MAX.length) * lk;
  const s = pos(spacing, 'spacing', BP_FRAME_MAX.spacing) * sk;
  const [st, stLabel] = pick(BP_STOCK, stock, 'stock');
  const nc = count(corners, 'corners', BP_FRAME_MAX.count, 0);
  const pc = count(perCorner, 'perCorner', BP_FRAME_MAX.extra, 0);
  const no = count(openings, 'openings', BP_FRAME_MAX.count, 0);
  const po = count(perOpening, 'perOpening', BP_FRAME_MAX.extra, 0);
  const tp = count(topPlates, 'topPlates', BP_FRAME_MAX.plates, 0);
  const bp = count(bottomPlates, 'bottomPlates', BP_FRAME_MAX.plates, 0);
  const w = nonNeg(wastePct, 'wastePct', BP_FRAME_MAX.waste) / 100;
  const onCentre = Math.floor(L / s + 1e-9) + 1;
  const net = onCentre + nc * pc + no * po;
  const studs = ceilSafe(net * (1 + w));
  const rows = tp + bp;
  const plateLen = rows * L;
  const perRow = ceilSafe(L / st);
  const plates = rows * perRow;
  const lu = unit === 'us' ? 'ft' : 'm';
  return {
    values: {
      result: studs, studs, onCentre, extraStuds: nc * pc + no * po, net,
      plateLength: qty(plateLen / lk, lu), plates, perRow, stock: stLabel, total: studs + plates,
    },
    assumptions: [
      'Studs on centre = wall length / spacing, rounded down, plus one for the end; extra studs for corners and openings are added as you set them.',
      'Plates: each top and bottom plate row runs the full wall length, cut from stock lengths (a row longer than one piece needs a joint).',
    ],
  };
}

// ---- 8. Angle of elevation -------------------------------------------------------------

export const BP_ELEV_MAX = { length: 1e6, angle: 89.9 };

export function bpAngleElevation({ find = 'angle', unit = 'm', height, eye = 0, distance, angle }) {
  const [, lu] = pick(BP_LEN, unit, 'unit');
  const e = nonNeg(eye, 'eye', BP_ELEV_MAX.length);
  let H; let D; let a;
  if (find === 'angle') {
    H = pos(height, 'height', BP_ELEV_MAX.length); D = pos(distance, 'distance', BP_ELEV_MAX.length);
    if (H <= e) throw err('below_min', 'height');
    a = Math.atan((H - e) / D) / DEG;
  } else if (find === 'height') {
    D = pos(distance, 'distance', BP_ELEV_MAX.length); a = pos(angle, 'angle', BP_ELEV_MAX.angle);
    H = e + D * Math.tan(a * DEG);
  } else if (find === 'distance') {
    H = pos(height, 'height', BP_ELEV_MAX.length); a = pos(angle, 'angle', BP_ELEV_MAX.angle);
    if (H <= e) throw err('below_min', 'height');
    D = (H - e) / Math.tan(a * DEG);
  } else throw err('invalid_option', 'find');
  const rise = H - e;
  return {
    values: {
      result: find === 'angle' ? qty(a, '°') : find === 'height' ? qty(H, lu) : qty(D, lu),
      angle: qty(a, '°'), height: qty(H, lu), distance: qty(D, lu), rise: qty(rise, lu), sight: qty(Math.hypot(rise, D), lu),
      grade: qty((rise / D) * 100, '%'), depression: qty(a, '°'),
      rows: [10, 20, 30, 40, 45, 50, 60, 70, 80].map((x) => ({ angle: qty(x, '°'), height: qty(e + D * Math.tan(x * DEG), lu) })),
    },
    assumptions: [
      'Right triangle: tan(angle) = (object height - eye height) / horizontal distance, on level ground.',
      'The angle of depression looking down from the top to your eye is the same angle.',
    ],
  };
}

// ---- 9. CFM (air changes per hour) -----------------------------------------------------

export const BP_CFM_MAX = { side: 1000, ach: 1000, airflow: 1e7 };

export function bpCfm({ find = 'airflow', unit = 'ft', length, width, height, ach, airflow }) {
  const lk = pick({ ft: SN_FT, m: 1 }, unit, 'unit');
  const V = pos(length, 'length', BP_CFM_MAX.side) * pos(width, 'width', BP_CFM_MAX.side) * pos(height, 'height', BP_CFM_MAX.side) * lk ** 3; // m³
  let n; let m3h;
  if (find === 'airflow') { n = pos(ach, 'ach', BP_CFM_MAX.ach); m3h = V * n; }
  else if (find === 'ach') { const af = pos(airflow, 'airflow', BP_CFM_MAX.airflow); m3h = unit === 'ft' ? af * SN_FT3 * 60 : af; n = m3h / V; }
  else throw err('invalid_option', 'find');
  const cfm = m3h / SN_FT3 / 60;
  return {
    values: {
      result: find === 'airflow' ? (unit === 'ft' ? qty(cfm, 'CFM') : qty(m3h, 'm³/h')) : qty(n, 'per hour'),
      cfm: qty(cfm, 'CFM'), m3h: qty(m3h, 'm³/h'), ls: qty(m3h / 3.6, 'L/s'), ach: qty(n, 'per hour'),
      volume: unit === 'ft' ? qty(V / SN_FT3, 'ft³') : qty(V, 'm³'), minutes: qty(60 / n, 'min'),
      rows: [0.35, 0.5, 1, 2, 4, 6, 8, 10, 12, 15, 20].map((x) => ({ ach: qty(x, 'per hour'), cfm: qty((V * x) / SN_FT3 / 60, 'CFM'), m3h: qty(V * x, 'm³/h') })),
    },
    assumptions: [
      'Airflow = room volume x air changes per hour / 60 (cubic feet per minute), or volume x air changes (m³/h).',
      'One air change moves a volume of air equal to the room; it does not replace every bit of the air, as fresh air mixes with the old.',
    ],
  };
}

// ---- 10. Concrete weight ---------------------------------------------------------------

// Normal-weight concrete, EN 1991-1-1 Table A.1: 24 kN/m³ plain, +1 kN/m³
// with normal reinforcement, +1 kN/m³ while fresh; read as the 2,400 and
// 2,500 kg/m³ used in practice (EN 206: normal-weight 2,000 to 2,600 kg/m³).
export const BP_CONCRETE = { plain: 2400, reinforced: 2500, freshPlain: 2500, freshReinforced: 2600 };
export const BP_CW_MAX = { side: 1000, thick: 1000, volume: 1e6, density: 5000, count: 10000 };

export function bpConcreteWeight({ unit = 'metric', shape = 'slab', length, width, thickness, diameter, height, volume, count: n = 1, type = 'plain', density }) {
  const [lk, tk] = pick({ metric: [1, 0.01], us: [SN_FT, SN_IN] }, unit, 'unit');
  let V;
  if (shape === 'slab') V = pos(length, 'length', BP_CW_MAX.side) * lk * pos(width, 'width', BP_CW_MAX.side) * lk * pos(thickness, 'thickness', BP_CW_MAX.thick) * tk;
  else if (shape === 'column') { const d = pos(diameter, 'diameter', BP_CW_MAX.thick) * tk; V = (Math.PI / 4) * d * d * pos(height, 'height', BP_CW_MAX.side) * lk; }
  else if (shape === 'volume') V = pos(volume, 'volume', BP_CW_MAX.volume) * (unit === 'us' ? BP_YD3 : 1);
  else throw err('invalid_option', 'shape');
  V *= count(n, 'count', BP_CW_MAX.count);
  const rho = type === 'custom' ? pos(density, 'density', BP_CW_MAX.density) * (unit === 'us' ? SN_LB / SN_FT3 : 1) : pick(BP_CONCRETE, type, 'type');
  const kg = V * rho;
  return {
    values: {
      result: unit === 'us' ? qty(kg / SN_LB, 'lb') : qty(kg, 'kg'), kg: qty(kg, 'kg'), tonnes: qty(kg / 1000, 't'), lb: qty(kg / SN_LB, 'lb'), shortTons: qty(kg / BP_SHORT_TON, 'US tons'),
      kn: qty((kg * SN_G0) / 1000, 'kN'), m3: qty(V, 'm³'), yd3: qty(V / BP_YD3, 'yd³'), density: qty(rho, 'kg/m³'), densityLb: qty((rho * SN_FT3) / SN_LB, 'lb/ft³'),
      rows: Object.entries({ plain: 'Plain, hardened', reinforced: 'Reinforced, hardened', freshPlain: 'Plain, fresh', freshReinforced: 'Reinforced, fresh' }).map(([k, label]) => ({ label, density: qty(BP_CONCRETE[k], 'kg/m³'), weight: unit === 'us' ? qty((V * BP_CONCRETE[k]) / SN_LB, 'lb') : qty(V * BP_CONCRETE[k], 'kg') })),
    },
    assumptions: [
      'Weight = volume x density. Normal-weight concrete: 2,400 kg/m³ plain and 2,500 kg/m³ reinforced, 100 kg/m³ more while fresh (EN 1991-1-1, Table A.1).',
      'The force on what carries it is the weight in kN: mass x 9.80665 m/s².',
    ],
  };
}

// ---- 11. Spiral staircase ---------------------------------------------------------------

export const BP_SPIRAL_MAX = { rise: 100000, riser: 1000, diameter: 100000, rotation: 1080, tread: 1000 };

export function bpSpiralStair({ unit = 'mm', totalRise, targetRiser, diameter, pole, rotation = 360, walkline, treadThick = 0 }) {
  const [k, u] = pick({ mm: BP_LEN.mm, in: BP_LEN.in }, unit, 'unit');
  const H = pos(totalRise, 'totalRise', BP_SPIRAL_MAX.rise);
  const r0 = pos(targetRiser, 'targetRiser', BP_SPIRAL_MAX.riser);
  const D = pos(diameter, 'diameter', BP_SPIRAL_MAX.diameter);
  const P = nonNeg(pole, 'pole', BP_SPIRAL_MAX.diameter);
  if (P >= D) throw err('above_max', 'pole');
  const rot = need(rotation, 'rotation', { min: 90, max: BP_SPIRAL_MAX.rotation });
  const wl = nonNeg(walkline, 'walkline', BP_SPIRAL_MAX.diameter);
  const tt = nonNeg(treadThick, 'treadThick', BP_SPIRAL_MAX.tread);
  const risers = Math.max(2, ceilSafe(H / r0));
  const riser = H / risers;
  const theta = rot / risers; // degrees turned per step
  const rw = Math.min(P / 2 + wl, D / 2);
  const walk = 2 * Math.PI * rw * (theta / 360);
  const outer = 2 * Math.PI * (D / 2) * (theta / 360);
  const perTurn = 360 / theta;
  const headroom = riser * perTurn - tt;
  return {
    values: {
      result: risers, risers, treads: risers - 1, riser: qty(riser, u), theta: qty(theta, '°'), perTurn: qty(perTurn, 'steps'),
      walkDepth: qty(walk, u), outerDepth: qty(outer, u), width: qty((D - P) / 2, u), headroom: qty(headroom, u),
      walkRadius: qty(rw, u), riserOther: unit === 'mm' ? qty((riser * k) / SN_IN, 'in') : qty((riser * k) / 1e-3, 'mm'),
      rows: [-2, -1, 0, 1, 2].filter((d) => risers + d >= 2).map((d) => { const n = risers + d; return { risers: n, riser: qty(H / n, u), theta: qty(rot / n, '°'), walk: qty(2 * Math.PI * rw * (rot / n / 360), u), headroom: qty((H / n) * (360 / (rot / n)) - tt, u) }; }),
    },
    assumptions: [
      'Risers = total rise / target riser height, rounded up, so no step is taller than the target; the landing at the top is the last step, so there is one tread fewer than risers.',
      'Each step turns the rotation / risers. Tread depth along an arc = 2π x radius x step angle / 360; headroom = riser height x steps per full turn - tread thickness.',
    ],
  };
}

// ---- 12. Arch (circular segment) ----------------------------------------------------------

export const BP_ARCH_MAX = 1e5;

export function bpArch({ unit = 'cm', span, rise, thickness = 0 }) {
  const [, u] = pick(BP_LEN, unit, 'unit');
  const s = pos(span, 'span', BP_ARCH_MAX);
  const h = pos(rise, 'rise', BP_ARCH_MAX);
  const t = nonNeg(thickness, 'thickness', BP_ARCH_MAX);
  const r = (s * s / 4 + h * h) / (2 * h);
  const theta = 2 * Math.atan2(s / 2, r - h); // central angle, radians
  const arc = r * theta;
  const area = (r * r / 2) * (theta - Math.sin(theta));
  const R = r + t;
  return {
    values: {
      result: qty(r, u), radius: qty(r, u), diameter: qty(2 * r, u), angle: qty(theta / DEG, '°'), arc: qty(arc, u), chord: qty(s, u), area: qty(area, `${u}²`),
      outerArc: t > 0 ? qty(R * theta, u) : null, ringArea: t > 0 ? qty((theta / 2) * (R * R - r * r), `${u}²`) : null,
      centre: qty(r - h, u), shape: h < s / 2 - 1e-12 ? 'Segmental arch (less than a half circle)' : h > s / 2 + 1e-12 ? 'More than a half circle (horseshoe)' : 'Semicircular arch (a half circle)',
      rows: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const x = (s * i) / 8; return { x: qty(x, u), y: qty(Math.max(0, Math.sqrt(Math.max(0, r * r - (x - s / 2) ** 2)) - (r - h)), u) }; }),
    },
    assumptions: [
      'A circular arch through both springing points and the crown: radius r = (span² / 4 + rise²) / (2 x rise).',
      'Central angle θ = 2 x atan2(span / 2, r - rise); arc length = r x θ; area under the arch = r² / 2 x (θ - sin θ).',
    ],
  };
}

// ---- 13. Balusters -----------------------------------------------------------------------

export const BP_BAL_MAX = { length: 100000, width: 1000, gap: 1000, sections: 100 };

export function bpBaluster({ unit = 'in', railLength, balWidth, maxGap, sections = 1 }) {
  const [, u] = pick({ in: BP_LEN.in, cm: BP_LEN.cm, mm: BP_LEN.mm }, unit, 'unit');
  const L = pos(railLength, 'railLength', BP_BAL_MAX.length);
  const w = pos(balWidth, 'balWidth', BP_BAL_MAX.width);
  const g = pos(maxGap, 'maxGap', BP_BAL_MAX.gap);
  const ns = count(sections, 'sections', BP_BAL_MAX.sections);
  const n = Math.max(0, ceilSafe((L - g) / (w + g)));
  const gap = (L - n * w) / (n + 1);
  return {
    values: {
      result: n * ns, total: n * ns, perSection: n, gap: qty(gap, u), onCentre: qty(gap + w, u), maxGap: qty(g, u), sections: ns,
      firstCentre: qty(gap + w / 2, u),
      rows: Array.from({ length: Math.min(n, 30) }, (_, i) => ({ n: i + 1, from: qty(gap * (i + 1) + w * i, u), centre: qty(gap * (i + 1) + w * i + w / 2, u) })),
    },
    assumptions: [
      'Balusters per section = (rail length - gap) / (baluster width + gap), rounded up, so every gap is at most the maximum; the gaps are then made equal.',
      'Equal gap = (rail length - balusters x width) / (balusters + 1), with a gap at each post.',
    ],
  };
}

// ---- 14. Carpet ---------------------------------------------------------------------------

export const BP_ROLLS = { '12ft': [12, 'ft'], '15ft': [15, 'ft'], '4m': [4, 'm'], '5m': [5, 'm'] };
export const BP_CARPET_MAX = { side: 1000, rooms: 10, trim: 10 };

export function bpCarpet({ unit = 'ft', rooms = [], roll = '12ft', trim = 0.25 }) {
  if (unit !== 'ft' && unit !== 'm') throw err('invalid_option', 'unit');
  const [rw, ru] = pick(BP_ROLLS, roll, 'roll');
  const rollW = ru === unit ? rw : ru === 'ft' ? rw * SN_FT : rw / SN_FT;
  const tr = nonNeg(trim, 'trim', BP_CARPET_MAX.trim);
  if (!Array.isArray(rooms) || rooms.length < 1) throw err('required', 'rooms');
  if (rooms.length > BP_CARPET_MAX.rooms) throw err('above_max', 'rooms');
  const rows = rooms.map((r, i) => {
    const L = pos(r.length, 'rooms', BP_CARPET_MAX.side); const W = pos(r.width, 'rooms', BP_CARPET_MAX.side);
    const a = { strips: ceilSafe(W / rollW), cut: L + tr }; // strips run along the length
    const b = { strips: ceilSafe(L / rollW), cut: W + tr }; // strips run along the width
    const best = a.strips * a.cut <= b.strips * b.cut ? a : b;
    return { label: `Room ${i + 1}`, area: L * W, strips: best.strips, cut: best.cut, linear: best.strips * best.cut };
  });
  const linear = rows.reduce((s, r) => s + r.linear, 0);
  const area = rows.reduce((s, r) => s + r.area, 0);
  const bought = linear * rollW;
  const au = unit === 'ft' ? 'ft²' : 'm²';
  return {
    values: {
      result: qty(linear, unit), linear: qty(linear, unit), bought: qty(bought, au), boughtYd: unit === 'ft' ? qty(bought / 9, 'yd²') : qty(bought / (SN_FT * SN_FT), 'ft²'),
      area: qty(area, au), waste: qty(((bought - area) / bought) * 100, '%'), seams: rows.reduce((s, r) => s + r.strips - 1, 0), rollWidth: qty(rollW, unit),
      rows: rows.map((r) => ({ label: r.label, strips: r.strips, cut: qty(r.cut, unit), linear: qty(r.linear, unit), area: qty(r.area, au) })),
    },
    assumptions: [
      'Each room is covered with strips cut from the roll, laid whichever way needs less carpet; every cut gets the trim allowance.',
      'Carpet bought = total length off the roll x roll width; the difference from the floor area is offcut.',
    ],
  };
}

// ---- 15. Deck stain -----------------------------------------------------------------------

export const BP_CANS = { gal1: [1, 'gal', '1 US gal'], gal5: [5, 'gal', '5 US gal'], l1: [1, 'l', '1 L'], l25: [2.5, 'l', '2.5 L'], l5: [5, 'l', '5 L'], l10: [10, 'l', '10 L'] };
export const BP_STAIN_MAX = { side: 1000, rail: 10000, railH: 10, coats: 5, coverage: 2000 };

export function bpDeckStain({ unit = 'us', length, width, railLength = 0, railHeight = 0, coats = 2, coverage, can = 'gal1' }) {
  const ak = pick({ us: SN_FT * SN_FT, metric: 1 }, unit, 'unit');
  const deck = pos(length, 'length', BP_STAIN_MAX.side) * pos(width, 'width', BP_STAIN_MAX.side);
  const rail = nonNeg(railLength, 'railLength', BP_STAIN_MAX.rail) * nonNeg(railHeight, 'railHeight', BP_STAIN_MAX.railH) * 2;
  const nc = count(coats, 'coats', BP_STAIN_MAX.coats);
  const cov = pos(coverage, 'coverage', BP_STAIN_MAX.coverage); // ft² per US gal or m² per litre
  const [cs, cu, cl] = pick(BP_CANS, can, 'can');
  const area = deck + rail;
  const amount = (area * nc) / cov; // US gal or litres
  const litres = unit === 'us' ? amount * SN_GAL * 1000 : amount;
  const canL = cu === 'gal' ? cs * SN_GAL * 1000 : cs;
  const cans = ceilSafe(litres / canL);
  const au = unit === 'us' ? 'ft²' : 'm²';
  return {
    values: {
      result: unit === 'us' ? qty(amount, 'US gal') : qty(amount, 'L'), amount: unit === 'us' ? qty(amount, 'US gal') : qty(amount, 'L'),
      litres: qty(litres, 'L'), usgal: qty(litres / (SN_GAL * 1000), 'US gal'), cans, can: cl,
      deck: qty(deck, au), rail: qty(rail, au), area: qty(area, au), coated: qty(area * nc, au), areaOther: unit === 'us' ? qty(area * ak, 'm²') : qty(area / (SN_FT * SN_FT), 'ft²'),
      rows: [1, 2, 3].map((c) => ({ coats: c, amount: unit === 'us' ? qty((area * c) / cov, 'US gal') : qty((area * c) / cov, 'L'), cans: ceilSafe(((area * c) / cov) * (unit === 'us' ? SN_GAL * 1000 : 1) / canL) })),
    },
    assumptions: [
      'Stain = area x coats / coverage per gallon or litre; the coverage is the figure on the can for your wood.',
      'Railings are counted as a solid panel on both faces (length x height x 2), which is on the generous side for open balusters.',
    ],
  };
}

// ---- 16. Metal weight ----------------------------------------------------------------------

// Density in kg/m³. Steel: EN 1993-1-1, 3.2.6. Stainless steel: EN 10088-1
// (1.4301 and 1.4401). Aluminium: EN 1999-1-1, 3.2.5. Pure elements: NIST
// X-Ray Mass Attenuation Coefficients (Standard Reference Database 126),
// Table 1. Brass and cast iron: midpoint of the EN 1991-1-1 Table A.4 range
// (83 to 85 and 71 to 72.5 kN/m³) divided by standard gravity.
export const BP_METALS = {
  steel: [7850, 'Carbon steel'], ss304: [7900, 'Stainless steel 1.4301 (304)'], ss316: [8000, 'Stainless steel 1.4401 (316)'], aluminium: [2700, 'Aluminium alloy'],
  copper: [8960, 'Copper'], brass: [84000 / SN_G0, 'Brass'], castIron: [71750 / SN_G0, 'Cast iron'], lead: [11350, 'Lead'], zinc: [7133, 'Zinc'], titanium: [4540, 'Titanium'],
  nickel: [8902, 'Nickel'], tin: [7310, 'Tin'], magnesium: [1740, 'Magnesium'], silver: [10500, 'Silver'], gold: [19320, 'Gold'], tungsten: [19300, 'Tungsten'],
};
export const BP_METAL_MAX = { dim: 100000, length: 1000, qty: 100000, density: 30000 };

export function bpMetalWeight({ unit = 'metric', shape = 'plate', material = 'steel', density, a, b, t, length, qty: n = 1 }) {
  const [dk, lk] = pick({ metric: [1e-3, 1], us: [SN_IN, SN_FT] }, unit, 'unit');
  const rho = material === 'custom' ? pos(density, 'density', BP_METAL_MAX.density) * (unit === 'us' ? SN_LB / SN_FT3 : 1) : pick(BP_METALS, material, 'material')[0];
  const A = pos(a, 'a', BP_METAL_MAX.dim) * dk;
  let area;
  if (shape === 'plate') area = A * pos(t, 't', BP_METAL_MAX.dim) * dk;
  else if (shape === 'round') area = (Math.PI / 4) * A * A;
  else if (shape === 'square') area = A * A;
  else if (shape === 'hex') area = (Math.sqrt(3) / 2) * A * A;
  else if (shape === 'tube') { const w = pos(t, 't', BP_METAL_MAX.dim) * dk; if (2 * w > A) throw err('above_max', 't'); area = (Math.PI / 4) * (A * A - (A - 2 * w) ** 2); }
  else if (shape === 'rectTube') { const B = pos(b, 'b', BP_METAL_MAX.dim) * dk; const w = pos(t, 't', BP_METAL_MAX.dim) * dk; if (2 * w > Math.min(A, B)) throw err('above_max', 't'); area = A * B - (A - 2 * w) * (B - 2 * w); }
  else throw err('invalid_option', 'shape');
  const L = pos(length, 'length', BP_METAL_MAX.length) * lk;
  const N = count(n, 'qty', BP_METAL_MAX.qty);
  const each = area * L * rho;
  const kg = each * N;
  return {
    values: {
      result: unit === 'us' ? qty(kg / SN_LB, 'lb') : qty(kg, 'kg'), kg: qty(kg, 'kg'), lb: qty(kg / SN_LB, 'lb'), each: unit === 'us' ? qty(each / SN_LB, 'lb') : qty(each, 'kg'),
      perLength: unit === 'us' ? qty((area * rho * SN_FT) / SN_LB, 'lb/ft') : qty(area * rho, 'kg/m'),
      section: unit === 'us' ? qty(area / (SN_IN * SN_IN), 'in²') : qty(area / 1e-6, 'mm²'), volume: qty(area * L * N * 1e6, 'cm³'),
      density: qty(rho, 'kg/m³'), densityLb: qty((rho * SN_FT3) / SN_LB, 'lb/ft³'),
      rows: Object.entries(BP_METALS).map(([, [d, label]]) => ({ label, density: qty(d, 'kg/m³'), weight: unit === 'us' ? qty((area * L * N * d) / SN_LB, 'lb') : qty(area * L * N * d, 'kg') })),
    },
    assumptions: [
      'Weight = cross section area x length x density x quantity.',
      'Tubes are taken with sharp corners; real rounded corners weigh slightly less. Alloys vary: check the supplier figure when it matters.',
    ],
  };
}

// ---- 17. Soil -------------------------------------------------------------------------------

export const BP_BAGS = { '1ft3': [SN_FT3, '1 ft³'], '1.5ft3': [1.5 * SN_FT3, '1.5 ft³'], '2ft3': [2 * SN_FT3, '2 ft³'], '20l': [0.02, '20 L'], '40l': [0.04, '40 L'], '50l': [0.05, '50 L'], '70l': [0.07, '70 L'] };
export const BP_SOIL_MAX = { side: 1000, small: 10000, count: 1000, extra: 100 };

export function bpSoil({ unit = 'us', shape = 'rect', length, width, diameter, depth, count: n = 1, bag = '1.5ft3', extraPct = 0 }) {
  const [lk, sk] = pick({ us: [SN_FT, SN_IN], metric: [1, 0.01] }, unit, 'unit');
  const d = pos(depth, 'depth', BP_SOIL_MAX.small) * sk;
  let area;
  if (shape === 'rect') area = pos(length, 'length', BP_SOIL_MAX.side) * lk * pos(width, 'width', BP_SOIL_MAX.side) * lk;
  else if (shape === 'round') { const D = pos(diameter, 'diameter', BP_SOIL_MAX.small) * sk; area = (Math.PI / 4) * D * D; }
  else throw err('invalid_option', 'shape');
  const N = count(n, 'count', BP_SOIL_MAX.count);
  const x = nonNeg(extraPct, 'extraPct', BP_SOIL_MAX.extra) / 100;
  const V = area * d * N * (1 + x);
  const [bv, bl] = pick(BP_BAGS, bag, 'bag');
  return {
    values: {
      result: ceilSafe(V / bv), bags: ceilSafe(V / bv), bag: bl, m3: qty(V, 'm³'), litres: qty(V * 1000, 'L'), yd3: qty(V / BP_YD3, 'yd³'), ft3: qty(V / SN_FT3, 'ft³'),
      each: unit === 'us' ? qty((area * d) / SN_FT3, 'ft³') : qty(area * d * 1000, 'L'),
      rows: Object.entries(BP_BAGS).map(([, [v, label]]) => ({ label, bags: ceilSafe(V / v) })),
    },
    assumptions: [
      'Volume = area x depth for each bed or pot, times the number of them, plus the extra you add for settling.',
      'Bags are counted by their labelled volume, rounded up to whole bags.',
    ],
  };
}

// ---- 18. Grass seed -----------------------------------------------------------------------

// New lawn seeding rates in lb of seed per 1,000 ft², for a stand of one
// species: Penn State Extension, "Turfgrass Seed and Seed Mixtures" (read
// 2026-12-19). Turf-type tall fescue; annual ryegrass is temporary cover.
export const BP_SEED = {
  kbg: [2, 3, 'Kentucky bluegrass'], prg: [4, 5, 'Perennial ryegrass (turf type)'], tallFescue: [6, 8, 'Tall fescue (turf type)'],
  fineFescue: [4, 5, 'Fine fescues'], roughBlue: [2, 3, 'Rough bluegrass (shade)'], annualRye: [4, 5, 'Annual ryegrass (temporary cover)'],
};
export const BP_SEED_MAX = { area: 1e8, rate: 100, bag: 1000 };

export function bpGrassSeed({ unit = 'us', area, species = 'tallFescue', rate, bagSize }) {
  if (unit !== 'us' && unit !== 'metric') throw err('invalid_option', 'unit');
  const A = pos(area, 'area', BP_SEED_MAX.area);
  const k1000 = unit === 'us' ? A / 1000 : A / (1000 * SN_FT * SN_FT); // thousands of ft²
  let lo; let hi; let name;
  if (species === 'custom') { lo = hi = pos(rate, 'rate', BP_SEED_MAX.rate); name = 'Your rate'; if (unit === 'metric') { lo = hi = lo / BP_LB_PER_1000FT2_TO_G_M2; } }
  else [lo, hi, name] = pick(BP_SEED, species, 'species');
  const lbLo = lo * k1000; const lbHi = hi * k1000;
  const bag = pos(bagSize, 'bagSize', BP_SEED_MAX.bag);
  const mass = (lb) => (unit === 'us' ? qty(lb, 'lb') : qty(lb * SN_LB, 'kg'));
  const hiUnits = unit === 'us' ? lbHi : lbHi * SN_LB;
  return {
    values: {
      result: mass(lbHi), high: mass(lbHi), low: mass(lbLo), mid: mass((lbLo + lbHi) / 2), bags: ceilSafe(hiUnits / bag), species: name,
      rateLb: lo === hi ? qty(lo, 'lb per 1,000 ft²') : null, rateRange: `${nf(2).format(lo)} to ${nf(2).format(hi)} lb per 1,000 ft²`,
      rateGm2: `${nf(1).format(lo * BP_LB_PER_1000FT2_TO_G_M2)} to ${nf(1).format(hi * BP_LB_PER_1000FT2_TO_G_M2)} g/m²`,
      rows: Object.entries(BP_SEED).map(([, [l, h, label]]) => ({ label, low: mass(l * k1000), high: mass(h * k1000) })),
    },
    assumptions: [
      'Seed = area x seeding rate. The rates are for a new lawn of one species, from Penn State Extension; 1 lb per 1,000 ft² = 4.88 g/m².',
      'Mixtures follow the rate of each species times its share of the mix; overseeding an existing lawn usually takes less.',
    ],
  };
}

// ---- 19. Capacitance ----------------------------------------------------------------------

export const BP_EPS0 = 8.8541878188e-12; // F/m, electric constant, CODATA 2022
export const BP_C_UNITS = { pf: [1e-12, 'pF'], nf: [1e-9, 'nF'], uf: [1e-6, 'µF'], mf: [1e-3, 'mF'], f: [1, 'F'] };
export const BP_CAP_MAX = { area: 1e6, gap: 1e6, er: 100000, cap: 1e6, voltage: 1e6, caps: 10 };

export function bpCapacitance({ mode = 'plate', area, aUnit = 'cm2', gap, gUnit = 'mm', er = 1, caps = [], cUnit = 'uf', voltage = 0 }) {
  const V = nonNeg(voltage, 'voltage', BP_CAP_MAX.voltage);
  let C; let rows = [];
  if (mode === 'plate') {
    const A = pos(area, 'area', BP_CAP_MAX.area) * pick({ mm2: 1e-6, cm2: 1e-4, m2: 1, in2: SN_IN * SN_IN }, aUnit, 'aUnit');
    const d = pos(gap, 'gap', BP_CAP_MAX.gap) * pick({ um: 1e-6, mm: 1e-3, cm: 1e-2, in: SN_IN }, gUnit, 'gUnit');
    const e = need(er, 'er', { min: 1, max: BP_CAP_MAX.er });
    C = (BP_EPS0 * e * A) / d;
    rows = [0.5, 1, 2, 4].map((x) => ({ label: `Gap x ${x}`, value: snScaled(C / x, 'F') }));
  } else if (mode === 'series' || mode === 'parallel') {
    const [ck] = pick(BP_C_UNITS, cUnit, 'cUnit');
    if (!Array.isArray(caps) || caps.length < 1) throw err('required', 'caps');
    if (caps.length > BP_CAP_MAX.caps) throw err('above_max', 'caps');
    const vals = caps.map((c) => pos(c.value, 'caps', BP_CAP_MAX.cap) * ck);
    C = mode === 'parallel' ? vals.reduce((s, x) => s + x, 0) : 1 / vals.reduce((s, x) => s + 1 / x, 0);
    rows = vals.map((x, i) => ({ label: `C${i + 1}`, value: snScaled(x, 'F') }));
  } else throw err('invalid_option', 'mode');
  return {
    values: {
      result: snScaled(C, 'F'), farads: qty(C, 'F'), pf: qty(C / 1e-12, 'pF'), uf: qty(C / 1e-6, 'µF'),
      charge: V > 0 ? snScaled(C * V, 'C') : null, energy: V > 0 ? snScaled(0.5 * C * V * V, 'J') : null,
      rows,
    },
    assumptions: mode === 'plate'
      ? ['Parallel plates: C = ε0 x εr x A / d, with ε0 = 8.8541878188 x 10^-12 F/m (CODATA 2022).', 'The plates are large next to the gap, so the field at the edges (fringing) is ignored.']
      : ['Parallel: C = C1 + C2 + ...; series: 1/C = 1/C1 + 1/C2 + ...', 'With a voltage, the charge is Q = C x V and the stored energy 1/2 C V².'],
  };
}

// ---- 20. Impulse ----------------------------------------------------------------------------

export const BP_F_UNITS = { n: [1, 'N'], kn: [1000, 'kN'], lbf: [SN_LBF, 'lbf'] };
export const BP_M_UNITS = { kg: [1, 'kg'], g: [1e-3, 'g'], lb: [SN_LB, 'lb'] };
export const BP_V_UNITS = { ms: [1, 'm/s'], kmh: [1 / 3.6, 'km/h'], mph: [0.44704, 'mph'], fts: [SN_FT, 'ft/s'] };
export const BP_IMP_MAX = { force: 1e9, time: 1e6, mass: 1e9, speed: 1e5 };

export function bpImpulse({ mode = 'forceTime', force, fUnit = 'n', time, tUnit = 's', mass, mUnit = 'kg', v1 = 0, v2, vUnit = 'ms' }) {
  const tk = pick({ s: 1, ms: 1e-3 }, tUnit, 'tUnit');
  const [mk] = pick(BP_M_UNITS, mUnit, 'mUnit');
  const [vk, vu] = pick(BP_V_UNITS, vUnit, 'vUnit');
  const T = pos(time, 'time', BP_IMP_MAX.time) * tk;
  const m = pos(mass, 'mass', BP_IMP_MAX.mass) * mk;
  let J;
  if (mode === 'forceTime') { const [fk] = pick(BP_F_UNITS, fUnit, 'fUnit'); J = need(force, 'force', { min: -BP_IMP_MAX.force, max: BP_IMP_MAX.force }) * fk * T; }
  else if (mode === 'velocity') J = m * (need(v2, 'v2', { min: -BP_IMP_MAX.speed, max: BP_IMP_MAX.speed }) - need(v1, 'v1', { min: -BP_IMP_MAX.speed, max: BP_IMP_MAX.speed })) * vk;
  else throw err('invalid_option', 'mode');
  const dv = J / m;
  return {
    values: {
      result: qty(J, 'N s'), impulse: qty(J, 'N s'), lbfs: qty(J / SN_LBF, 'lbf s'), force: qty(J / T, 'N'), forceLbf: qty(J / T / SN_LBF, 'lbf'),
      dv: qty(dv / vk, vu), dvMs: qty(dv, 'm/s'), momentum: qty(J, 'kg m/s'),
      v2: mode === 'forceTime' ? qty((need(v1, 'v1', { min: -BP_IMP_MAX.speed, max: BP_IMP_MAX.speed }) * vk + dv) / vk, vu) : null,
    },
    assumptions: [
      'Impulse J = average force x time = change in momentum m x (v2 - v1) (impulse-momentum theorem).',
      'The force is the average over the contact time; the peak force in a real impact is higher.',
    ],
  };
}

// ---- 21. Normal force -----------------------------------------------------------------------

export const BP_NF_MAX = { mass: 1e9, force: 1e9, accel: 1000, mu: 10 };

export function bpNormalForce({ mode = 'flat', mass, mUnit = 'kg', angle = 0, force = 0, fUnit = 'n', forceAngle = 0, direction = 'down', accel = 0, mu = 0 }) {
  const [mk] = pick(BP_M_UNITS, mUnit, 'mUnit');
  const m = pos(mass, 'mass', BP_NF_MAX.mass) * mk;
  const W = m * SN_G0;
  const u = nonNeg(mu, 'mu', BP_NF_MAX.mu);
  let N; let parallel = null;
  if (mode === 'flat') N = W;
  else if (mode === 'incline') { const a = need(angle, 'angle', { min: 0, max: 90 }) * DEG; N = W * Math.cos(a); parallel = W * Math.sin(a); }
  else if (mode === 'applied') {
    const [fk] = pick(BP_F_UNITS, fUnit, 'fUnit');
    const F = nonNeg(force, 'force', BP_NF_MAX.force) * fk; const phi = need(forceAngle, 'forceAngle', { min: 0, max: 90 }) * DEG;
    const sgn = pick({ down: 1, up: -1 }, direction, 'direction');
    N = W + sgn * F * Math.sin(phi); parallel = F * Math.cos(phi);
  } else if (mode === 'lift') N = m * (SN_G0 + need(accel, 'accel', { min: -SN_G0, max: BP_NF_MAX.accel }));
  else throw err('invalid_option', 'mode');
  const lifted = N < 0;
  const Nn = Math.max(0, N);
  return {
    values: {
      result: qty(Nn, 'N'), normal: qty(Nn, 'N'), normalLbf: qty(Nn / SN_LBF, 'lbf'), normalKgf: qty(Nn / SN_G0, 'kgf'), weight: qty(W, 'N'),
      ratio: qty(Nn / W, 'x weight'), parallel: parallel === null ? null : qty(parallel, 'N'), friction: qty(u * Nn, 'N'),
      lifted: lifted ? 'Yes: the pull is larger than the weight, so the object leaves the surface' : 'No',
    },
    assumptions: [
      'Flat: N = m g. Incline: N = m g cos θ, with m g sin θ pulling along the slope. A force F at an angle φ: N = m g ± F sin φ. Lift: N = m (g + a).',
      'g = 9.80665 m/s² (standard gravity). The friction shown is the most the surface can give: μ x N.',
    ],
  };
}

// ---- 22. Displacement ---------------------------------------------------------------------

export const BP_A_UNITS = { ms2: [1, 'm/s²'], fts2: [SN_FT, 'ft/s²'], g: [SN_G0, 'g'] };
export const BP_DISP_MAX = { speed: 1e5, accel: 1e4, time: 1e5 };

export function bpDisplacement({ mode = 'uat', u = 0, v, a, t, vUnit = 'ms', aUnit = 'ms2' }) {
  const [vk, vu] = pick(BP_V_UNITS, vUnit, 'vUnit');
  const [ak] = pick(BP_A_UNITS, aUnit, 'aUnit');
  const spd = (x, f) => need(x, f, { min: -BP_DISP_MAX.speed, max: BP_DISP_MAX.speed }) * vk;
  const acc = (x) => need(x, 'a', { min: -BP_DISP_MAX.accel, max: BP_DISP_MAX.accel }) * ak;
  const U = spd(u, 'u');
  let A; let T; let V; let s;
  if (mode === 'uat') { A = acc(a); T = pos(t, 't', BP_DISP_MAX.time); s = U * T + 0.5 * A * T * T; V = U + A * T; }
  else if (mode === 'uvt') { V = spd(v, 'v'); T = pos(t, 't', BP_DISP_MAX.time); s = ((U + V) / 2) * T; A = (V - U) / T; }
  else if (mode === 'uva') {
    V = spd(v, 'v'); A = acc(a);
    if (A === 0) throw err('division_by_zero', 'a');
    T = (V - U) / A;
    if (T < 0) throw err(A < 0 ? 'below_min' : 'above_max', 'a');
    s = (V * V - U * U) / (2 * A);
  } else throw err('invalid_option', 'mode');
  // Distance travelled: add both legs when the motion reverses within the time.
  const tt = A !== 0 ? -U / A : -1;
  const dist = tt > 0 && tt < T ? Math.abs(U * tt + 0.5 * A * tt * tt) + Math.abs(s - (U * tt + 0.5 * A * tt * tt)) : Math.abs(s);
  return {
    values: {
      result: qty(s, 'm'), metres: qty(s, 'm'), feet: qty(s / SN_FT, 'ft'), distance: qty(dist, 'm'),
      v: qty(V / vk, vu), u: qty(U / vk, vu), a: qty(A, 'm/s²'), t: qty(T, 's'), avg: T > 0 ? qty(s / T / vk, vu) : null,
      rows: T > 0 ? phSteps(T).map((x) => ({ t: qty(x, 's'), s: qty(U * x + 0.5 * A * x * x, 'm'), v: qty((U + A * x) / vk, vu) })) : [],
    },
    assumptions: [
      'Constant acceleration: s = u t + 1/2 a t², s = (u + v) / 2 x t, or s = (v² - u²) / (2a).',
      'Displacement is measured along a straight line from the start, with its sign; the distance travelled counts both ways if the motion reverses.',
    ],
  };
}

// ---- 23. Joules to volts ------------------------------------------------------------------

export const BP_JV_E = { j: [1, 'J'], kj: [1000, 'kJ'], wh: [3600, 'Wh'], ev: [SN_E, 'eV'] };
export const BP_JV_Q = { c: [1, 'C'], mc: [1e-3, 'mC'], uc: [1e-6, 'µC'], ah: [3600, 'Ah'], mah: [3.6, 'mAh'], e: [SN_E, 'e'] };
export const BP_JV_MAX = { energy: 1e15, charge: 1e15, voltage: 1e9 };

export function bpJoulesVolts({ find = 'volts', energy, eUnit = 'j', charge, qUnit = 'c', voltage }) {
  const [ek, eu] = pick(BP_JV_E, eUnit, 'eUnit');
  const [qk, qu] = pick(BP_JV_Q, qUnit, 'qUnit');
  let E; let Q; let V;
  if (find === 'volts') { E = pos(energy, 'energy', BP_JV_MAX.energy) * ek; Q = pos(charge, 'charge', BP_JV_MAX.charge) * qk; V = E / Q; }
  else if (find === 'energy') { V = pos(voltage, 'voltage', BP_JV_MAX.voltage); Q = pos(charge, 'charge', BP_JV_MAX.charge) * qk; E = V * Q; }
  else if (find === 'charge') { V = pos(voltage, 'voltage', BP_JV_MAX.voltage); E = pos(energy, 'energy', BP_JV_MAX.energy) * ek; Q = E / V; }
  else throw err('invalid_option', 'find');
  return {
    values: {
      result: find === 'volts' ? snScaled(V, 'V') : find === 'energy' ? qty(E / ek, eu) : qty(Q / qk, qu),
      volts: snScaled(V, 'V'), joules: snScaled(E, 'J'), wh: qty(E / 3600, 'Wh'), coulombs: snScaled(Q, 'C'), mah: qty(Q / 3.6, 'mAh'), ev: snScaled(E / SN_E, 'eV'),
    },
    assumptions: [
      'Voltage is energy per unit of charge: V = E / Q, so 1 volt = 1 joule per coulomb.',
      '1 mAh = 3.6 C, 1 Wh = 3,600 J, and one elementary charge e = 1.602176634 x 10^-19 C (exact), so 1 eV = 1.602176634 x 10^-19 J.',
    ],
  };
}

// ---- 24. Lumens to watts ------------------------------------------------------------------

// Commission Regulation (EC) No 244/2009, Annex II, Table 6: rated luminous
// flux (lm) of a CFL, halogen, or LED and other lamp that may claim
// equivalence with an incandescent lamp of the power in W (last column).
export const BP_EQUIV = [
  [125, 119, 136, 15], [229, 217, 249, 25], [432, 410, 470, 40], [741, 702, 806, 60],
  [970, 920, 1055, 75], [1398, 1326, 1521, 100], [2253, 2137, 2452, 150], [3172, 3009, 3452, 200],
];
const EQ_COL = { cfl: 0, halogen: 1, led: 2 };
export const BP_LW_MAX = { lumens: 1e6, watts: 1e5, efficacy: 300 };

// Linear interpolation between adjacent rows, as Table 6 prescribes; null
// outside the table.
export function bpInterp(x, xs, ys) {
  for (let i = 0; i < xs.length - 1; i += 1) {
    if (x >= xs[i] && x <= xs[i + 1]) return ys[i] + ((x - xs[i]) / (xs[i + 1] - xs[i])) * (ys[i + 1] - ys[i]);
  }
  return null;
}

export function bpLumensWatts({ mode = 'power', lumens, watts, efficacy, lamp = 'led', oldWatts }) {
  const col = pick(EQ_COL, lamp, 'lamp');
  const eff = pos(efficacy, 'efficacy', BP_LW_MAX.efficacy);
  const flux = BP_EQUIV.map((r) => r[col]); const pw = BP_EQUIV.map((r) => r[3]);
  let lm; let W;
  if (mode === 'power') { lm = pos(lumens, 'lumens', BP_LW_MAX.lumens); W = lm / eff; }
  else if (mode === 'lumens') { W = pos(watts, 'watts', BP_LW_MAX.watts); lm = W * eff; }
  else if (mode === 'replace') { const ow = need(oldWatts, 'oldWatts', { min: 15, max: 200 }); lm = bpInterp(ow, pw, flux); W = lm / eff; }
  else throw err('invalid_option', 'mode');
  const eq = bpInterp(lm, flux, pw);
  return {
    values: {
      result: mode === 'lumens' ? qty(lm, 'lm') : qty(W, 'W'), watts: qty(W, 'W'), lumens: qty(lm, 'lm'), efficacy: qty(eff, 'lm/W'),
      equivalent: eq === null ? null : qty(Math.round(eq), 'W'),
      equivalentNote: eq === null ? 'Outside the 15 to 200 W range of the equivalence table' : 'Incandescent lamp of the same light output (EU equivalence table)',
      kwh1000: qty(W, 'kWh per 1,000 h'),
      rows: BP_EQUIV.map((r) => ({ old: qty(r[3], 'W'), lumens: qty(r[col], 'lm'), watts: qty(r[col] / eff, 'W') })),
    },
    assumptions: [
      'Power = luminous flux / luminous efficacy: W = lm / (lm/W). The efficacy of a lamp is its lumens divided by its watts, both printed on the box.',
      'Equivalent incandescent power: Regulation (EC) No 244/2009, Annex II, Table 6, with linear interpolation between rows.',
    ],
  };
}

// ---- 25. Resistance -----------------------------------------------------------------------

export const BP_R_UNITS = { ohm: [1, 'Ω'], kohm: [1e3, 'kΩ'], mohm: [1e6, 'MΩ'] };
export const BP_RES_MAX = { size: 1000, length: 1e5, rho: 1e6, alpha: 0.1, temp: 250, tempMin: -50, voltage: 1e6, current: 1e5, res: 1e9, list: 10 };

export function bpResistance({ mode = 'wire', material = 'cu', rho, alpha = 0, sizeUnit = 'mm2', size, awg = '12', diameter, length, lUnit = 'm', temp = 20, voltage, current, resistors = [], rUnit = 'ohm' }) {
  let R; let rows = []; let extra = {};
  if (mode === 'wire') {
    let r20; let a20;
    if (material === 'custom') { r20 = pos(rho, 'rho', BP_RES_MAX.rho); a20 = need(alpha, 'alpha', { min: -BP_RES_MAX.alpha, max: BP_RES_MAX.alpha }); }
    else { r20 = pick(PH_RHO20, material, 'material'); a20 = PH_ALPHA20[material]; }
    let A;
    if (sizeUnit === 'mm2') A = pos(size, 'size', BP_RES_MAX.size);
    else if (sizeUnit === 'awg') A = phAwgArea(pick(PH_AWG, awg, 'awg'));
    else if (sizeUnit === 'dia') { const d = pos(diameter, 'diameter', BP_RES_MAX.size); A = (Math.PI / 4) * d * d; }
    else throw err('invalid_option', 'sizeUnit');
    const L = pos(length, 'length', BP_RES_MAX.length) * pick({ m: 1, ft: SN_FT }, lUnit, 'lUnit');
    const T = need(temp, 'temp', { min: BP_RES_MAX.tempMin, max: BP_RES_MAX.temp });
    const rhoT = r20 * (1 + a20 * (T - 20));
    R = (rhoT * L) / A;
    extra = { area: qty(A, 'mm²'), perKm: qty((rhoT * 1000) / A, 'Ω/km'), rhoT: qty(rhoT, 'Ω mm²/m'), roundTrip: snScaled(2 * R, 'Ω') };
    rows = [-20, 0, 20, 40, 60, 90].map((x) => ({ label: `${x} °C`, value: snScaled((r20 * (1 + a20 * (x - 20)) * L) / A, 'Ω') }));
  } else if (mode === 'ohm') {
    const V = pos(voltage, 'voltage', BP_RES_MAX.voltage); const I = pos(current, 'current', BP_RES_MAX.current);
    R = V / I; extra = { power: snScaled(V * I, 'W') };
  } else if (mode === 'series' || mode === 'parallel') {
    const [rk] = pick(BP_R_UNITS, rUnit, 'rUnit');
    if (!Array.isArray(resistors) || resistors.length < 1) throw err('required', 'resistors');
    if (resistors.length > BP_RES_MAX.list) throw err('above_max', 'resistors');
    const vals = resistors.map((r) => pos(r.value, 'resistors', BP_RES_MAX.res) * rk);
    R = mode === 'series' ? vals.reduce((s, x) => s + x, 0) : 1 / vals.reduce((s, x) => s + 1 / x, 0);
    rows = vals.map((x, i) => ({ label: `R${i + 1}`, value: snScaled(x, 'Ω') }));
  } else throw err('invalid_option', 'mode');
  return {
    values: {
      result: snScaled(R, 'Ω'), ohms: qty(R, 'Ω'), conductance: snScaled(1 / R, 'S'),
      area: null, perKm: null, rhoT: null, roundTrip: null, power: null, ...extra, rows,
    },
    assumptions: mode === 'wire'
      ? ['Wire: R = ρ x L / A, with ρ at the temperature T: ρ = ρ20 x (1 + α (T - 20 °C)).', 'Copper: ρ20 = 1/58 Ω mm²/m, α = 0.00393 per °C (IEC 60028); aluminium: 0.028264 Ω mm²/m, α = 0.00403 per °C (IEC 60889).']
      : mode === 'ohm' ? ['Ohm\'s law: R = V / I.'] : ['Series: R = R1 + R2 + ...; parallel: 1/R = 1/R1 + 1/R2 + ...'],
  };
}

// ---- 26. Engine horsepower (torque and rpm) -----------------------------------------------

export const BP_TQ = { nm: [1, 'N m'], lbft: [SN_FT * SN_LBF, 'lb ft'], kgfm: [SN_G0, 'kgf m'] };
export const BP_PW = { hp: [BP_HP, 'hp'], kw: [1000, 'kW'], ps: [BP_PS, 'PS'] };
export const BP_ENG_MAX = { torque: 1e6, rpm: 100000, power: 1e6 };

export function bpEngineHp({ find = 'power', torque, tUnit = 'nm', rpm, power, pUnit = 'hp' }) {
  const [tk, tu] = pick(BP_TQ, tUnit, 'tUnit');
  const n = pos(rpm, 'rpm', BP_ENG_MAX.rpm);
  const w = (2 * Math.PI * n) / 60; // rad/s
  let T; let P;
  if (find === 'power') { T = pos(torque, 'torque', BP_ENG_MAX.torque) * tk; P = T * w; }
  else if (find === 'torque') { const [pk] = pick(BP_PW, pUnit, 'pUnit'); P = pos(power, 'power', BP_ENG_MAX.power) * pk; T = P / w; }
  else throw err('invalid_option', 'find');
  return {
    values: {
      result: find === 'power' ? qty(P / BP_HP, 'hp') : qty(T / tk, tu), hp: qty(P / BP_HP, 'hp'), kw: qty(P / 1000, 'kW'), ps: qty(P / BP_PS, 'PS'),
      nm: qty(T, 'N m'), lbft: qty(T / (SN_FT * SN_LBF), 'lb ft'), radps: qty(w, 'rad/s'),
      rows: [0.25, 0.5, 0.75, 1, 1.25, 1.5].map((x) => ({ rpm: qty(n * x, 'rpm'), hp: qty((T * w * x) / BP_HP, 'hp'), kw: qty((T * w * x) / 1000, 'kW') })),
    },
    assumptions: [
      'Power = torque x angular speed: P = T x 2π n / 60 (P in W, T in N m, n in rpm); in US units hp = lb ft x rpm / 5,252.',
      '1 hp = 550 ft lbf/s = 745.7 W; 1 PS (metric horsepower) = 75 kgf m/s = 735.49875 W (NIST SP 811). The table keeps the torque fixed.',
    ],
  };
}

// ---- 27. Horsepower (work and time) --------------------------------------------------------

export const BP_W_UNITS = { j: [1, 'J'], kj: [1000, 'kJ'], ftlbf: [SN_FT * SN_LBF, 'ft lbf'], kwh: [3.6e6, 'kWh'], kcal: [4184, 'kcal'] };
export const BP_HP_MAX = { work: 1e12, time: 1e7, mass: 1e7, height: 1e5 };

export function bpHorsepower({ mode = 'work', work, wUnit = 'j', mass, mUnit = 'kg', height, hUnit = 'm', time, tUnit = 's' }) {
  const tk = pick({ s: 1, min: 60, h: 3600 }, tUnit, 'tUnit');
  const T = pos(time, 'time', BP_HP_MAX.time) * tk;
  let W;
  if (mode === 'work') { const [wk] = pick(BP_W_UNITS, wUnit, 'wUnit'); W = pos(work, 'work', BP_HP_MAX.work) * wk; }
  else if (mode === 'lift') {
    const [mk] = pick(BP_M_UNITS, mUnit, 'mUnit'); const hk = pick({ m: 1, ft: SN_FT }, hUnit, 'hUnit');
    W = pos(mass, 'mass', BP_HP_MAX.mass) * mk * SN_G0 * pos(height, 'height', BP_HP_MAX.height) * hk;
  } else throw err('invalid_option', 'mode');
  const P = W / T;
  return {
    values: {
      result: qty(P / BP_HP, 'hp'), hp: qty(P / BP_HP, 'hp'), ps: qty(P / BP_PS, 'PS'), ehp: qty(P / BP_EHP, 'hp (electric)'), watts: snScaled(P, 'W'),
      ftlbfs: qty(P / (SN_FT * SN_LBF), 'ft lbf/s'), work: snScaled(W, 'J'), time: qty(T, 's'),
    },
    assumptions: [
      'Power = work / time; lifting a mass m by a height h takes the work m x g x h (g = 9.80665 m/s²).',
      'Mechanical horsepower 745.7 W (550 ft lbf/s), metric horsepower 735.49875 W (75 kgf m/s), electrical horsepower 746 W (NIST SP 811).',
    ],
  };
}

// ---- 28. Earthquake energy ------------------------------------------------------------------

export const BP_TNT = 4.184e9; // J per tonne of TNT (by convention, NIST SP 811)
export const bpQuakeJ = (M) => 10 ** (1.5 * M + 4.8);
const tnt = (J) => { const t = J / BP_TNT; return t < 1 ? qty(t * 1000, 'kg TNT') : t < 1000 ? qty(t, 't TNT') : t < 1e6 ? qty(t / 1000, 'kt TNT') : qty(t / 1e6, 'Mt TNT'); };

export function bpQuakeEnergy({ magnitude, compareTo }) {
  const M = need(magnitude, 'magnitude', { min: 0, max: 10 });
  const M2 = need(compareTo, 'compareTo', { min: 0, max: 10 });
  const E = bpQuakeJ(M);
  const d = M - M2;
  return {
    values: {
      result: snScaled(E, 'J'), joules: snScaled(E, 'J'), tnt: tnt(E), kwh: qty(E / 3.6e6, 'kWh'), log: qty(1.5 * M + 4.8, ''),
      energyRatio: qty(10 ** (1.5 * d), 'x'), amplitudeRatio: qty(10 ** d, 'x'), other: snScaled(bpQuakeJ(M2), 'J'),
      rows: [2, 3, 4, 5, 6, 7, 8, 9].map((m) => ({ m: qty(m, ''), energy: snScaled(bpQuakeJ(m), 'J'), tnt: tnt(bpQuakeJ(m)), vs: qty(10 ** (1.5 * (m - M)), 'x') })),
    },
    assumptions: [
      'Gutenberg-Richter energy-magnitude relation: log10 E = 1.5 M + 4.8, with E in joules (11.8 with E in ergs).',
      'One magnitude step is 10 times the wave amplitude and about 31.6 times the energy; two steps are 1,000 times the energy. 1 t of TNT = 4.184 x 10^9 J.',
    ],
  };
}

// ---- 29. Battery life ---------------------------------------------------------------------

export const BP_BATT_MAX = { capacity: 1e7, voltage: 1000, current: 1e6, pct: 100 };

export function bpBatteryLife({ cUnit = 'mah', capacity, voltage, mode = 'constant', current, iUnit = 'ma', active, sleep, sleepUnit = 'ua', activePct, usable = 100 }) {
  let mAh;
  const C = pos(capacity, 'capacity', BP_BATT_MAX.capacity);
  if (cUnit === 'mah') mAh = C; else if (cUnit === 'ah') mAh = C * 1000;
  else if (cUnit === 'wh') mAh = (C / pos(voltage, 'voltage', BP_BATT_MAX.voltage)) * 1000;
  else throw err('invalid_option', 'cUnit');
  const u = pos(usable, 'usable', BP_BATT_MAX.pct) / 100;
  const ik = pick({ ua: 1e-3, ma: 1, a: 1000 }, iUnit, 'iUnit');
  let I;
  if (mode === 'constant') I = pos(current, 'current', BP_BATT_MAX.current) * ik;
  else if (mode === 'duty') {
    const ia = pos(active, 'active', BP_BATT_MAX.current) * ik;
    const is = nonNeg(sleep, 'sleep', BP_BATT_MAX.current) * pick({ ua: 1e-3, ma: 1 }, sleepUnit, 'sleepUnit');
    const p = need(activePct, 'activePct', { min: 0, max: 100 }) / 100;
    I = ia * p + is * (1 - p);
    if (I <= 0) throw err('below_min', 'sleep');
  } else throw err('invalid_option', 'mode');
  const h = (mAh * u) / I;
  return {
    values: {
      result: qty(h, 'h'), hours: qty(h, 'h'), days: qty(h / 24, 'days'), weeks: qty(h / 168, 'weeks'), years: qty(h / 8766, 'years'),
      average: qty(I, 'mA'), usableMah: qty(mAh * u, 'mAh'), cRate: qty(I / mAh, 'C'),
      rows: [100, 90, 80, 70, 60].map((p) => ({ usable: p, hours: qty((mAh * p) / 100 / I, 'h'), days: qty((mAh * p) / 100 / I / 24, 'days') })),
    },
    assumptions: [
      'Battery life = usable capacity / average current. With a duty cycle, the average current = active current x share of time active + sleep current x the rest.',
      'Watt-hours become milliamp-hours at the battery voltage: mAh = Wh / V x 1,000. A year is taken as 365.25 days.',
    ],
  };
}

// ---- 30. Musical note frequency --------------------------------------------------------------

export const BP_NOTES = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];
export const bpNoteHz = (midi, a4 = 440) => a4 * 2 ** ((midi - 69) / 12);
const noteName = (midi) => `${BP_NOTES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;

export function bpNoteFrequency({ mode = 'note', note = '9', octave = 4, a4 = 440, freq }) {
  const ref = need(a4, 'a4', { min: 380, max: 480 });
  let midi; let f; let cents = 0;
  if (mode === 'note') {
    const s = Number(note);
    if (!Number.isInteger(s) || s < 0 || s > 11) throw err('invalid_option', 'note');
    midi = 12 * (count(octave, 'octave', 9, -1) + 1) + s; f = bpNoteHz(midi, ref);
  } else if (mode === 'frequency') {
    f = need(freq, 'freq', { min: 8, max: 20000 });
    const exact = 69 + 12 * Math.log2(f / ref);
    midi = Math.round(exact); cents = (exact - midi) * 100;
  } else throw err('invalid_option', 'mode');
  const nearest = bpNoteHz(midi, ref);
  const oct = Math.floor(midi / 12) - 1;
  return {
    values: {
      result: qty(nearest, 'Hz'), frequency: qty(f, 'Hz'), name: noteName(midi), midi, nearest: qty(nearest, 'Hz'),
      cents: qty(cents, 'cents'), period: qty(1000 / f, 'ms'), octaveUp: qty(f * 2, 'Hz'), octaveDown: qty(f / 2, 'Hz'),
      rows: BP_NOTES.map((n, i) => ({ note: `${n}${oct}`, hz: qty(bpNoteHz(12 * (oct + 1) + i, ref), 'Hz'), midi: 12 * (oct + 1) + i })),
    },
    assumptions: [
      'Twelve-tone equal temperament: f = A4 x 2^((n - 69) / 12), where n is the MIDI note number (A4 = 69, middle C = C4 = 60).',
      'A4 = 440 Hz is the standard tuning pitch (ISO 16); an octave doubles the frequency and a semitone is 100 cents.',
    ],
  };
}

// ---- 31. Image file size --------------------------------------------------------------------

export const BP_DEPTHS = { 1: 1, 8: 8, 16: 16, 24: 24, 32: 32, 48: 48, 64: 64 };
export const BP_IMG_MAX = { px: 1e6, print: 10000, dpi: 10000, ratio: 1000, frames: 100000 };

export function bpImageSize({ mode = 'pixels', width, height, printW, printH, printUnit = 'in', dpi, depth = '24', ratio = 1, frames = 1 }) {
  let w; let h;
  if (mode === 'pixels') { w = count(width, 'width', BP_IMG_MAX.px); h = count(height, 'height', BP_IMG_MAX.px); }
  else if (mode === 'print') {
    const k = pick({ in: 1, cm: 1 / 2.54 }, printUnit, 'printUnit'); const r = pos(dpi, 'dpi', BP_IMG_MAX.dpi);
    w = Math.round(pos(printW, 'printW', BP_IMG_MAX.print) * k * r); h = Math.round(pos(printH, 'printH', BP_IMG_MAX.print) * k * r);
    if (w < 1 || h < 1) throw err('below_min', 'dpi');
  } else throw err('invalid_option', 'mode');
  const bpp = pick(BP_DEPTHS, String(depth), 'depth');
  const c = need(ratio, 'ratio', { min: 1, max: BP_IMG_MAX.ratio });
  const nfr = count(frames, 'frames', BP_IMG_MAX.frames);
  const raw = (w * h * bpp) / 8;
  const bytes = (raw / c) * nfr;
  return {
    values: {
      result: qty(bytes / 1e6, 'MB'), mb: qty(bytes / 1e6, 'MB'), mib: qty(bytes / 2 ** 20, 'MiB'), kb: qty(bytes / 1e3, 'kB'), kib: qty(bytes / 1024, 'KiB'), gb: qty(bytes / 1e9, 'GB'),
      bytes: qty(bytes, 'bytes'), megapixels: qty((w * h) / 1e6, 'MP'), pixels: `${nf(0).format(w)} x ${nf(0).format(h)} px`, raw: qty(raw / 1e6, 'MB'),
      rows: [1, 8, 16, 24, 32, 48].map((b) => ({ depth: `${b} bit`, mb: qty(((w * h * b) / 8 / c / 1e6) * nfr, 'MB') })),
    },
    assumptions: [
      'Uncompressed size = width x height (pixels) x bits per pixel / 8 bytes; divided by the compression ratio and multiplied by the number of frames.',
      'MB is 10^6 bytes and MiB is 2^20 bytes (IEC 80000-13). Headers and metadata add a little.',
    ],
  };
}

// ---- 32. Focal length -----------------------------------------------------------------------

export const BP_SENSORS = { ff: [36, 24, 'Full frame (36 x 24 mm)'], apsc: [23.5, 15.6, 'APS-C (23.5 x 15.6 mm)'], m43: [17.3, 13, 'Four Thirds (17.3 x 13 mm)'] };
export const BP_FF_DIAG = Math.hypot(36, 24);
export const BP_FOCAL_MAX = { f: 100000, dist: 1e7, sensor: 1000 };

export function bpFocalLength({ mode = 'fov', f, objDist, imgDist, dUnit = 'mm', sensor = 'ff', sw, sh }) {
  const dk = pick({ mm: 1, cm: 10, m: 1000 }, dUnit, 'dUnit');
  let F; let doo = null; let di = null;
  if (mode === 'focal') { doo = pos(objDist, 'objDist', BP_FOCAL_MAX.dist) * dk; di = pos(imgDist, 'imgDist', BP_FOCAL_MAX.dist) * dk; F = 1 / (1 / doo + 1 / di); }
  else if (mode === 'image') {
    F = pos(f, 'f', BP_FOCAL_MAX.f); doo = pos(objDist, 'objDist', BP_FOCAL_MAX.dist) * dk;
    if (Math.abs(doo - F) < 1e-9) throw err('division_by_zero', 'objDist');
    di = 1 / (1 / F - 1 / doo);
  } else if (mode === 'fov') F = pos(f, 'f', BP_FOCAL_MAX.f);
  else throw err('invalid_option', 'mode');
  let W; let H;
  if (sensor === 'custom') { W = pos(sw, 'sw', BP_FOCAL_MAX.sensor); H = pos(sh, 'sh', BP_FOCAL_MAX.sensor); }
  else [W, H] = pick(BP_SENSORS, sensor, 'sensor');
  const diag = Math.hypot(W, H);
  const aov = (d) => (2 * Math.atan(d / (2 * F))) / DEG;
  const crop = BP_FF_DIAG / diag;
  return {
    values: {
      result: mode === 'focal' ? qty(F, 'mm') : mode === 'image' ? qty(di, 'mm') : qty(aov(diag), '°'),
      focal: qty(F, 'mm'), imageDist: di === null ? null : qty(di, 'mm'), magnification: di === null ? null : qty(-di / doo, 'x'),
      image: di === null ? null : di > 0 ? 'Real and inverted (on the far side of the lens)' : 'Virtual and upright (object inside the focal length)',
      horizontal: qty(aov(W), '°'), vertical: qty(aov(H), '°'), diagonal: qty(aov(diag), '°'), crop: qty(crop, 'x'), equivalent: qty(F * crop, 'mm'),
      rows: [14, 24, 35, 50, 85, 135, 200, 400].map((x) => ({ f: qty(x, 'mm'), h: qty((2 * Math.atan(W / (2 * x))) / DEG, '°'), d: qty((2 * Math.atan(diag / (2 * x))) / DEG, '°'), eq: qty(x * crop, 'mm') })),
    },
    assumptions: [
      'Thin lens: 1/f = 1/do + 1/di, with real distances positive; magnification m = -di / do.',
      'Angle of view (focused at infinity) = 2 x arctan(sensor size / (2 f)); crop factor = 43.27 mm / sensor diagonal (full frame diagonal).',
    ],
  };
}

// ---- 33. Exposure value ----------------------------------------------------------------------

export const BP_APERTURES = [1, 1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22, 32];
export const BP_SHUTTERS = [30, 15, 8, 4, 2, 1, 1 / 2, 1 / 4, 1 / 8, 1 / 15, 1 / 30, 1 / 60, 1 / 125, 1 / 250, 1 / 500, 1 / 1000, 1 / 2000, 1 / 4000, 1 / 8000];

// "1/125", "0.5", "2" or "2s" in seconds.
export function bpParseShutter(s) {
  const t = String(s ?? '').trim().replace(/\s*s$/i, '').replace(',', '.');
  let v;
  const m = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(t);
  if (m) v = Number(m[1]) / Number(m[2]);
  else if (/^\d+(?:\.\d+)?$/.test(t)) v = Number(t);
  else throw err('not_a_number', 'shutter');
  if (!(v > 0) || v > 86400) throw err(v > 0 ? 'above_max' : 'below_min', 'shutter');
  return v;
}
export function bpShutterText(t) {
  if (t >= 1) return `${nf(t >= 10 ? 0 : 1).format(t)} s`;
  return `1/${Math.round(1 / t)} s`;
}
const nearestShutter = (t) => BP_SHUTTERS.reduce((b, x) => (Math.abs(Math.log2(x / t)) < Math.abs(Math.log2(b / t)) ? x : b), BP_SHUTTERS[0]);

export function bpExposure({ aperture, shutter, iso = 100 }) {
  const S = need(iso, 'iso', { min: 1, max: 1e6 });
  const N = need(aperture, 'aperture', { min: 0.5, max: 128 });
  const t = bpParseShutter(shutter);
  const ev = Math.log2((N * N) / t);
  const e100 = ev - Math.log2(S / 100);
  return {
    values: {
      result: qty(ev, 'EV'), ev: qty(ev, 'EV'), ev100: qty(e100, 'EV'), aperture: `f/${nf(1).format(N)}`, shutter: bpShutterText(t), nearest: bpShutterText(nearestShutter(t)),
      stopsFrom100: qty(Math.log2(S / 100), 'stops'),
      rows: BP_APERTURES.map((a) => { const tt = (a * a) / 2 ** ev; return { a: `f/${nf(1).format(a)}`, b: bpShutterText(tt), c: bpShutterText(nearestShutter(tt)) }; }),
    },
    assumptions: [
      'Exposure value of the settings: EV = log2(N² / t), with N the f-number and t the shutter time in seconds.',
      'The light level these settings suit, stated at ISO 100: EV100 = EV - log2(ISO / 100). Every line of the table gives the same exposure.',
    ],
  };
}

// ---- 34. Film exposure (sunny 16 and reciprocity) ---------------------------------------------

// Traditional daylight exposure guide: f-number for 1/ISO s in each light.
export const BP_LIGHT = {
  snow: [22, 'Snow or sand in bright sun'], sunny: [16, 'Bright sun, distinct shadows'], slight: [11, 'Hazy sun, soft shadows'],
  overcast: [8, 'Overcast, barely visible shadows'], heavy: [5.6, 'Heavy overcast, no shadows'], shade: [4, 'Open shade or sunset'],
};

export function bpFilmExposure({ mode = 'sunny16', light = 'sunny', iso = 100, aperture = 16, metered, p = 1.3 }) {
  if (mode === 'sunny16') {
    const [Nr, label] = pick(BP_LIGHT, light, 'light');
    const S = need(iso, 'iso', { min: 1, max: 1e5 });
    const N = need(aperture, 'aperture', { min: 0.5, max: 128 });
    const t = (1 / S) * (N / Nr) ** 2;
    return {
      values: {
        result: bpShutterText(nearestShutter(t)), shutter: bpShutterText(t), nearest: bpShutterText(nearestShutter(t)), ruleAperture: `f/${nf(1).format(Nr)}`, ruleShutter: bpShutterText(1 / S),
        ev100: qty(Math.log2(Nr * Nr * 100), 'EV'), light: label, corrected: null, extraStops: null,
        rows: BP_APERTURES.filter((a) => a >= 1.4).map((a) => ({ a: `f/${nf(1).format(a)}`, b: bpShutterText((1 / S) * (a / Nr) ** 2), c: bpShutterText(nearestShutter((1 / S) * (a / Nr) ** 2)) })),
      },
      assumptions: [
        'Sunny 16: in bright sun, f/16 at a shutter time of 1/ISO; each step down in light opens one stop (f/11, f/8, f/5.6, f/4), snow and sand close one stop to f/22.',
        'At another aperture the time scales with the square of the f-number: t = (1/ISO) x (N / N_rule)².',
      ],
    };
  }
  if (mode !== 'reciprocity') throw err('invalid_option', 'mode');
  const tm = bpParseShutter(metered);
  const pp = need(p, 'p', { min: 1, max: 3 });
  const tc = tm > 1 ? tm ** pp : tm;
  return {
    values: {
      result: bpShutterText(tc), corrected: bpShutterText(tc), shutter: bpShutterText(tm), extraStops: qty(Math.log2(tc / tm), 'stops'), nearest: null, ruleAperture: null, ruleShutter: null, ev100: null, light: null,
      rows: [1, 2, 4, 8, 15, 30, 60, 120, 240].map((x) => {
        const stops = nf(2).format(Math.log2((x > 1 ? x ** pp : x) / x));
        return { a: bpShutterText(x), b: bpShutterText(x > 1 ? x ** pp : x), c: `+${stops} ${stops === '1' ? 'stop' : 'stops'}` };
      }),
    },
    assumptions: [
      'Reciprocity failure, Schwarzschild\'s law: the corrected time t_c = t_m^p for metered times t_m over 1 second; p is a property of the film (p = 1 means no correction).',
      'Take p, or a correction table, from the film maker\'s data sheet; this generic model is a starting point for long exposures.',
    ],
  };
}

// ---- 35. Pixels per inch ------------------------------------------------------------------

export const BP_RESOLUTIONS = [[1280, 720, 'HD'], [1920, 1080, 'Full HD'], [2560, 1440, 'QHD'], [3840, 2160, '4K UHD'], [5120, 2880, '5K'], [7680, 4320, '8K UHD']];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

export function bpPpi({ width, height, diagonal, dUnit = 'in' }) {
  const w = count(width, 'width', 100000); const h = count(height, 'height', 100000);
  const dIn = pos(diagonal, 'diagonal', 10000) * pick({ in: 1, cm: 1 / 2.54 }, dUnit, 'dUnit');
  const px = Math.hypot(w, h);
  const ppi = px / dIn;
  const g = gcd(w, h);
  return {
    values: {
      result: qty(ppi, 'ppi'), ppi: qty(ppi, 'ppi'), ppcm: qty(ppi / 2.54, 'px/cm'), pitch: qty(25.4 / ppi, 'mm'),
      widthIn: qty((dIn * w) / px, 'in'), heightIn: qty((dIn * h) / px, 'in'), widthCm: qty((dIn * w * 2.54) / px, 'cm'), heightCm: qty((dIn * h * 2.54) / px, 'cm'),
      ratio: `${w / g}:${h / g}`, megapixels: qty((w * h) / 1e6, 'MP'), diagonalCm: qty(dIn * 2.54, 'cm'),
      rows: BP_RESOLUTIONS.map(([rw, rh, label]) => ({ label: `${label} (${rw} x ${rh})`, ppi: qty(Math.hypot(rw, rh) / dIn, 'ppi') })),
    },
    assumptions: [
      'Pixels per inch = diagonal in pixels / diagonal in inches = √(width² + height²) / diagonal.',
      'Dot pitch = 25.4 mm / ppi. Square pixels are assumed; the advertised diagonal is the visible area.',
    ],
  };
}

// ---- 36. Projector throw -----------------------------------------------------------------

export const BP_ASPECTS = { '16:9': 16 / 9, '16:10': 16 / 10, '4:3': 4 / 3, '2.39:1': 2.39, '1:1': 1 };

export function bpProjectorThrow({ find = 'distance', throwRatio, throwMax = 0, diagonal, sUnit = 'in', aspect = '16:9', distance, dUnit = 'm' }) {
  const sk = pick({ in: SN_IN, cm: 0.01 }, sUnit, 'sUnit'); const [dk, du] = pick({ m: BP_LEN.m, ft: BP_LEN.ft }, dUnit, 'dUnit');
  const r = pick(BP_ASPECTS, aspect, 'aspect');
  const tr = pos(throwRatio, 'throwRatio', 20);
  const tmax = nonNeg(throwMax, 'throwMax', 20);
  const k = r / Math.sqrt(r * r + 1); // width per unit diagonal
  let diag; let D;
  if (find === 'distance') { diag = pos(diagonal, 'diagonal', 10000) * sk; D = tr * diag * k; }
  else if (find === 'size') { D = pos(distance, 'distance', 1000) * dk; diag = D / tr / k; }
  else throw err('invalid_option', 'find');
  const W = diag * k; const H = W / r;
  const su = sUnit;
  return {
    values: {
      result: find === 'distance' ? qty(D / dk, du) : qty(diag / sk, su), distance: qty(D / dk, du), distanceOther: du === 'm' ? qty(D / SN_FT, 'ft') : qty(D, 'm'),
      diagonal: qty(diag / sk, su), width: qty(W / sk, su), height: qty(H / sk, su),
      maxDistance: tmax > tr && find === 'distance' ? qty((tmax * W) / dk, du) : null, minSize: tmax > tr && find === 'size' ? qty(D / tmax / k / sk, su) : null,
      rows: [60, 80, 100, 120, 150, 200].map((x) => ({ diag: qty(su === 'in' ? x : x * 2.54, su), distance: qty((tr * x * SN_IN * k) / dk, du) })),
    },
    assumptions: [
      'Throw ratio = throw distance / image width, so distance = throw ratio x width; width = diagonal x a / √(a² + 1) for an aspect ratio a.',
      'The distance runs from the lens to the screen; lens shift and keystone are not taken into account.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: {
    bpPipeVolume, bpConcreteBlock, bpFlooring, bpGrade, bpLumberWeight, bpRetainingWall, bpWallFraming, bpAngleElevation, bpCfm, bpConcreteWeight,
    bpSpiralStair, bpArch, bpBaluster, bpCarpet, bpDeckStain, bpMetalWeight, bpSoil, bpGrassSeed,
    bpCapacitance, bpImpulse, bpNormalForce, bpDisplacement, bpJoulesVolts, bpLumensWatts, bpResistance, bpEngineHp, bpHorsepower, bpQuakeEnergy,
    bpBatteryLife, bpNoteFrequency, bpImageSize, bpFocalLength, bpExposure, bpFilmExposure, bpPpi, bpProjectorThrow,
  },
};
