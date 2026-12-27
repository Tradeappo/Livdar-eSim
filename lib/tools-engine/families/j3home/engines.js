// Family j3home: engine functions (owned by its builder).
//
// Home, garden and workshop estimates: epoxy resin, fabric yardage, fire
// glass, French drains, glass weight, hexagon quilts, ice and water shield,
// mortar, miter and crown angles, picture frames, log weight, pallet loads,
// heat loss and furnace size, mixed air temperature, lighting and generator
// size. Pure functions; every input is checked here as well as by the form
// schema. Anything that varies between products is an input.

import { EngineInputError } from '../../core.js';
import { figure } from '../../figure.js';
import { BP_WOOD, bpWoodDensity } from '../buildphys/engines.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pick = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const z0 = (n) => (Object.is(n, -0) ? 0 : n);
const qty = (n, u) => (u ? { n: z0(n), u } : { n: z0(n) });
const fx = (x, d = 2) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: d }).format(z0(x));
const imp = (unit, field = 'unit') => pick(unit, ['imperial', 'metric'], field) === 'imperial';

export const J3H_IN = 0.0254; // m, exact
export const J3H_FT = 0.3048; // m, exact
export const J3H_LB = 0.45359237; // kg, exact
export const J3H_GAL = 3.785411784; // L, US gallon, exact
export const J3H_FLOZ = 29.5735295625; // mL, US fluid ounce, exact
export const J3H_TON = 907.18474; // kg, US short ton, exact
export const J3H_BTU = 1055.05585262; // J, International Table BTU
export const J3H_GLASS = 2500; // kg/m³, soda lime glass (EN 572-1)
export const J3H_AIR_RHOC = 1200; // J/(m³ K), heat capacity of air per volume (ISO 13789)

// ---- 1. Epoxy resin -----------------------------------------------------------------------------

export function j3hEpoxy({ unit = 'metric', shape = 'rect', length = 120, width = 60, diameter = 60, depth = 3, layers = 1, waste = 10, ratioA = 1, ratioB = 1 }) {
  const im = imp(unit);
  pick(shape, ['rect', 'round'], 'shape');
  const lu = im ? J3H_IN : 0.01; // length and width: in or cm
  const du = im ? J3H_IN : 0.001; // depth: in or mm
  const area = shape === 'rect'
    ? need(length, 'length', { exclusiveMin: 0, max: 10000 }) * lu * need(width, 'width', { exclusiveMin: 0, max: 10000 }) * lu
    : Math.PI * ((need(diameter, 'diameter', { exclusiveMin: 0, max: 10000 }) * lu) / 2) ** 2;
  const d = need(depth, 'depth', { exclusiveMin: 0, max: 1000 }) * du;
  const n = need(layers, 'layers', { min: 1, max: 100, int: true });
  const w = need(waste, 'waste', { min: 0, max: 100 });
  const a = need(ratioA, 'ratioA', { exclusiveMin: 0, max: 100 }); const b = need(ratioB, 'ratioB', { exclusiveMin: 0, max: 100 });
  const net = area * d * n * 1000; // litres
  const L = net * (1 + w / 100);
  const partA = (L * a) / (a + b); const partB = (L * b) / (a + b);
  const vol = (l) => (im ? qty(l / J3H_GAL, 'gal') : qty(l, 'L'));
  return {
    values: {
      total: vol(L), litres: qty(L, 'L'), gallons: qty(L / J3H_GAL, 'gal'), floz: qty((L * 1000) / J3H_FLOZ, 'fl oz'), net: vol(net),
      partA: vol(partA), partB: vol(partB), area: im ? qty(area / (J3H_FT * J3H_FT), 'ft²') : qty(area, 'm²'),
      rows: [
        { step: 'Volume to fill', working: `${fx(area, 4)} m² x ${fx(d * 1000, 2)} mm x ${n} = ${fx(net, 3)} L` },
        { step: 'With extra', working: `${fx(net, 3)} L x (1 + ${fx(w, 1)}%) = ${fx(L, 3)} L` },
        { step: 'Split A : B', working: `${fx(a, 2)} : ${fx(b, 2)} by volume gives ${fx(partA, 3)} L + ${fx(partB, 3)} L` },
      ],
    },
    assumptions: ['Volume = area x depth x layers, plus the extra you set; the mix ratio is by volume.'],
  };
}

// ---- 2. Fabric yardage --------------------------------------------------------------------------

export function j3hFabric({ unit = 'in', fabricWidth = 44, pieceLength = 12, pieceWidth = 10, pieces = 20, rotate = 'yes', extra = 10 }) {
  pick(unit, ['in', 'cm'], 'unit');
  const FW = need(fabricWidth, 'fabricWidth', { min: 1, max: 500 });
  const pl = need(pieceLength, 'pieceLength', { exclusiveMin: 0, max: 1000 });
  const pw = need(pieceWidth, 'pieceWidth', { exclusiveMin: 0, max: 1000 });
  const n = need(pieces, 'pieces', { min: 1, max: 10000, int: true });
  pick(rotate, ['yes', 'no'], 'rotate');
  const x = need(extra, 'extra', { min: 0, max: 100 });
  const lay = (across, along) => { const per = Math.floor(FW / across); if (per < 1) return null; const rows = Math.ceil(n / per); return { per, rows, len: rows * along, across, along }; };
  const options = [lay(pw, pl), rotate === 'yes' ? lay(pl, pw) : null].filter(Boolean);
  if (!options.length) throw err('above_max', 'pieceWidth');
  const best = options.reduce((m, o) => (o.len < m.len ? o : m));
  const len = best.len * (1 + x / 100);
  const toM = unit === 'in' ? J3H_IN : 0.01;
  const m = len * toM;
  return {
    values: {
      headline: unit === 'in' ? qty(m / 0.9144, 'yd') : qty(m, 'm'), yards: qty(m / 0.9144, 'yd'), metres: qty(m, 'm'), perRow: best.per, rowCount: best.rows,
      layout: `${fx(best.across, 2)} x ${fx(best.along, 2)} ${unit}${best.across === pw ? '' : ' (turned)'}`, net: qty(best.len, unit), use: qty(((n * pl * pw) / (best.len * FW)) * 100, '%'),
      rows: [
        { step: 'Pieces across the width', working: `floor(${fx(FW, 2)} / ${fx(best.across, 2)}) = ${best.per}` },
        { step: 'Rows', working: `ceil(${n} / ${best.per}) = ${best.rows}` },
        { step: 'Length', working: `${best.rows} x ${fx(best.along, 2)} ${unit} = ${fx(best.len, 2)} ${unit}, plus ${fx(x, 1)}% = ${fx(len, 2)} ${unit}` },
      ],
    },
    assumptions: ['Pieces are cut in straight rows across the usable width; with turning allowed, the shorter of the two layouts is used.'],
  };
}

// ---- 3. Fire glass ----------------------------------------------------------------------------

export function j3hFireGlass({ unit = 'imperial', shape = 'round', length = 36, width = 24, diameter = 36, depth = 4, voids = 40, bag = 10 }) {
  const im = imp(unit);
  pick(shape, ['rect', 'round'], 'shape');
  const u = im ? J3H_IN : 0.01; // in or cm
  const area = shape === 'rect'
    ? need(length, 'length', { exclusiveMin: 0, max: 10000 }) * u * need(width, 'width', { exclusiveMin: 0, max: 10000 }) * u
    : Math.PI * ((need(diameter, 'diameter', { exclusiveMin: 0, max: 10000 }) * u) / 2) ** 2;
  const V = area * need(depth, 'depth', { exclusiveMin: 0, max: 1000 }) * u; // m³
  const vd = need(voids, 'voids', { min: 0, max: 90 });
  const bagKg = need(bag, 'bag', { exclusiveMin: 0, max: 1000 }) * (im ? J3H_LB : 1);
  const rho = J3H_GLASS * (1 - vd / 100);
  const kg = V * rho;
  return {
    values: {
      headline: im ? qty(kg / J3H_LB, 'lb') : qty(kg, 'kg'), kg: qty(kg, 'kg'), lb: qty(kg / J3H_LB, 'lb'), bags: Math.ceil(kg / bagKg - 1e-9),
      volume: im ? qty(V / J3H_FT ** 3, 'ft³') : qty(V * 1000, 'L'), litres: qty(V * 1000, 'L'), density: im ? qty(rho / (J3H_LB / J3H_FT ** 3), 'lb/ft³') : qty(rho, 'kg/m³'),
      rows: [
        { step: 'Volume', working: `${fx(area, 4)} m² x ${fx((V / area) * 100, 2)} cm = ${fx(V * 1000, 2)} L` },
        { step: 'Fill density', working: `2,500 kg/m³ x (1 - ${fx(vd, 1)}%) = ${fx(rho, 1)} kg/m³` },
        { step: 'Weight', working: `${fx(V, 5)} m³ x ${fx(rho, 1)} = ${fx(kg, 2)} kg = ${fx(kg / J3H_LB, 1)} lb` },
      ],
    },
    assumptions: ['Weight = volume x 2,500 kg/m³ (soda lime glass) x the share that is glass rather than air.'],
  };
}

// ---- 4. French drain --------------------------------------------------------------------------

export function j3hFrenchDrain({ unit = 'imperial', length = 50, width = 12, depth = 18, pipe = 4, density = 1.6, overlap = 12 }) {
  const im = imp(unit);
  const Lm = need(length, 'length', { exclusiveMin: 0, max: 10000 }) * (im ? J3H_FT : 1);
  const s = im ? J3H_IN : 0.01; // in or cm
  const W = need(width, 'width', { exclusiveMin: 0, max: 1000 }) * s;
  const D = need(depth, 'depth', { exclusiveMin: 0, max: 1000 }) * s;
  const P = need(pipe, 'pipe', { min: 0, max: 100 }) * s;
  if (P >= W || P >= D) throw err('above_max', 'pipe');
  const rho = need(density, 'density', { min: 0.5, max: 3 });
  const O = need(overlap, 'overlap', { min: 0, max: 1000 }) * s;
  const trench = Lm * W * D; const pipeV = Lm * Math.PI * (P / 2) ** 2; const V = trench - pipeV;
  const t = V * rho;
  const fabW = 2 * D + 2 * W + O; const fabA = fabW * Lm;
  return {
    values: {
      headline: im ? qty(V / 0.764554857984, 'yd³') : qty(V, 'm³'), m3: qty(V, 'm³'), yd3: qty(V / 0.764554857984, 'yd³'), ft3: qty(V / J3H_FT ** 3, 'ft³'),
      tonnes: qty(t, 't'), tons: qty((t * 1000) / J3H_TON, 'US tons'), fabricWidth: im ? qty(fabW / J3H_FT, 'ft') : qty(fabW, 'm'), fabric: im ? qty(fabA / 0.83612736, 'yd²') : qty(fabA, 'm²'),
      // A drain without a pipe (diameter 0) needs no pipe, so none is listed.
      pipeLength: P > 0 ? (im ? qty(Lm / J3H_FT, 'ft') : qty(Lm, 'm')) : null,
      rows: [
        { step: 'Trench', working: `${fx(Lm, 3)} m x ${fx(W, 3)} m x ${fx(D, 3)} m = ${fx(trench, 4)} m³` },
        { step: 'Less the pipe', working: `${fx(Lm, 3)} m x π x (${fx(P, 4)} m / 2)² = ${fx(pipeV, 4)} m³` },
        { step: 'Gravel', working: `${fx(V, 4)} m³ x ${fx(rho, 2)} t/m³ = ${fx(t, 3)} t` },
        { step: 'Fabric width', working: `2 x ${fx(D, 3)} + 2 x ${fx(W, 3)} + ${fx(O, 3)} m overlap = ${fx(fabW, 3)} m` },
      ],
    },
    assumptions: ['Gravel = trench volume less the pipe; the fabric lines the bottom and both sides and folds over the top with the overlap.'],
  };
}

// ---- 5. Glass weight ---------------------------------------------------------------------------

export function j3hGlassWeight({ unit = 'metric', length = 1000, width = 2000, thickness = 6, panes = 1, density = J3H_GLASS }) {
  const im = imp(unit);
  const a = need(length, 'length', { exclusiveMin: 0, max: 100000 }); const b = need(width, 'width', { exclusiveMin: 0, max: 100000 });
  const t = need(thickness, 'thickness', { exclusiveMin: 0, max: 1000 });
  const n = need(panes, 'panes', { min: 1, max: 10000, int: true });
  const rho = need(density, 'density', { min: 1000, max: 8000 });
  const s = im ? J3H_IN : 0.001; // in or mm
  const area = a * s * b * s; const V = area * t * s;
  const each = V * rho;
  return {
    values: {
      headline: im ? qty((each * n) / J3H_LB, 'lb') : qty(each * n, 'kg'), kg: qty(each * n, 'kg'), lb: qty((each * n) / J3H_LB, 'lb'), each: im ? qty(each / J3H_LB, 'lb') : qty(each, 'kg'),
      area: im ? qty((area * n) / J3H_FT ** 2, 'ft²') : qty(area * n, 'm²'), perArea: im ? qty((rho * t * s) / J3H_LB * J3H_FT ** 2, 'lb/ft²') : qty(rho * t * s, 'kg/m²'),
      rows: [
        { step: 'Volume of one pane', working: `${fx(area, 4)} m² x ${fx(t * s * 1000, 3)} mm = ${fx(V * 1000, 4)} L` },
        { step: 'Weight', working: `${fx(V, 6)} m³ x ${fx(rho, 0)} kg/m³ x ${n} = ${fx(each * n, 2)} kg` },
      ],
    },
    assumptions: ['Weight = length x width x thickness x density; flat glass is 2,500 kg/m³, about 2.5 kg per m² for each millimetre of thickness.'],
  };
}

// ---- 6. Hexagon quilt -------------------------------------------------------------------------

export function j3hHexQuilt({ unit = 'in', width = 60, height = 72, side = 2, seam = 0.25, fabricWidth = 42, waste = 10 }) {
  pick(unit, ['in', 'cm'], 'unit');
  const W = need(width, 'width', { exclusiveMin: 0, max: 1000 }); const H = need(height, 'height', { exclusiveMin: 0, max: 1000 });
  const s = need(side, 'side', { exclusiveMin: 0, max: 100 });
  if (s > W || s > H) throw err('above_max', 'side');
  const a = need(seam, 'seam', { min: 0, max: 10 });
  const FW = need(fabricWidth, 'fabricWidth', { min: 1, max: 500 });
  const x = need(waste, 'waste', { min: 0, max: 100 });
  const w = Math.sqrt(3) * s; // flat to flat width of a pointy top hexagon
  const rows = Math.ceil((H - s) / (1.5 * s) - 1e-9) + 1;
  const rowA = Math.ceil(W / w - 1e-9); const rowB = Math.ceil(W / w + 0.5 - 1e-9);
  const count = Math.ceil(rows / 2) * rowA + Math.floor(rows / 2) * rowB;
  const cutSide = s + (2 * a) / Math.sqrt(3);
  const cutArea = ((3 * Math.sqrt(3)) / 2) * cutSide ** 2;
  const total = count * cutArea * (1 + x / 100);
  const len = total / FW;
  return {
    values: {
      count, rowCount: rows, rowA, rowB, finished: qty(((3 * Math.sqrt(3)) / 2) * s * s, `${unit}²`), cutSide: qty(cutSide, unit), cutArea: qty(cutArea, `${unit}²`),
      fabric: unit === 'in' ? qty(len / 36, 'yd') : qty(len / 100, 'm'), across: qty(w, unit),
      rows: [
        { step: 'Hexagon width (flat to flat)', working: `sqrt(3) x ${fx(s, 3)} = ${fx(w, 3)} ${unit}` },
        { step: 'Rows', working: `ceil((${fx(H, 2)} - ${fx(s, 3)}) / (1.5 x ${fx(s, 3)})) + 1 = ${rows}` },
        { step: 'Per row', working: `ceil(${fx(W, 2)} / ${fx(w, 3)}) = ${rowA}, offset rows ${rowB}` },
        { step: 'Fabric', working: `${count} x ${fx(cutArea, 3)} ${unit}² x (1 + ${fx(x, 1)}%) / ${fx(FW, 1)} ${unit} = ${fx(len, 1)} ${unit}` },
      ],
    },
    assumptions: ['Pointy top hexagons in offset rows that cover the whole quilt top; edge hexagons are trimmed. A regular hexagon of side s has area 3 sqrt(3) / 2 x s².'],
  };
}

// ---- 7. Ice and water shield -------------------------------------------------------------------

export function j3hIceWater({ unit = 'imperial', eave = 80, pitch = 6, overhang = 12, wall = 6, inside = 24, rollWidth = 36, rollLength = 66.7, lap = 4 }) {
  const im = imp(unit);
  const E = need(eave, 'eave', { exclusiveMin: 0, max: 10000 });
  const p = need(pitch, 'pitch', { min: 0, max: 24 });
  const h = need(overhang, 'overhang', { min: 0, max: 1000 }) + need(wall, 'wall', { min: 0, max: 1000 }) + need(inside, 'inside', { min: 0, max: 1000 });
  const RW = need(rollWidth, 'rollWidth', { min: 1, max: 1000 });
  const RL = need(rollLength, 'rollLength', { exclusiveMin: 0, max: 1000 });
  const lp = need(lap, 'lap', { min: 0, max: 1000 });
  if (lp >= RW) throw err('above_max', 'lap');
  const factor = Math.sqrt(1 + (p / 12) ** 2);
  const slope = h * factor;
  const courses = slope <= RW ? 1 : 1 + Math.ceil((slope - RW) / (RW - lp) - 1e-9);
  const run = courses * E; // ft or m
  const rolls = Math.ceil(run / RL - 1e-9);
  const big = im ? 'ft' : 'm'; const small = im ? 'in' : 'cm';
  const area = run * RW / (im ? 12 : 100);
  return {
    values: {
      rolls, courses, slope: qty(slope, small), horizontal: qty(h, small), factor: qty(factor), run: qty(run, big), area: qty(area, `${big}²`),
      rows: [
        { step: 'Horizontal distance', working: `${fx(h - inside - wall, 2)} + ${fx(wall, 2)} + ${fx(inside, 2)} ${small} = ${fx(h, 2)} ${small}` },
        { step: 'Up the slope', working: `${fx(h, 2)} x sqrt(1 + (${fx(p, 2)} / 12)²) = ${fx(slope, 2)} ${small}` },
        { step: 'Courses', working: slope <= RW ? `${fx(slope, 2)} fits in one ${fx(RW, 1)} ${small} roll width` : `1 + ceil((${fx(slope, 2)} - ${fx(RW, 1)}) / (${fx(RW, 1)} - ${fx(lp, 1)})) = ${courses}` },
        { step: 'Rolls', working: `ceil(${courses} x ${fx(E, 1)} ${big} / ${fx(RL, 1)} ${big}) = ${rolls}` },
      ],
    },
    assumptions: ['The membrane runs from the eave edge, up the slope, to the distance inside the wall line you enter; courses overlap by the lap you set.'],
  };
}

// ---- 8. Mortar ---------------------------------------------------------------------------------

// Dry materials per m³ of wet mortar, waste excluded (IS 10067:1982, Table 1):
// parts by volume of cement, lime and sand, then m³ of sand and of slaked lime.
export const J3H_MORTAR_MIXES = {
  '1:3': [1, 0, 3, 0.90, 0], '1:4': [1, 0, 4, 0.96, 0], '1:5': [1, 0, 5, 0.99, 0], '1:6': [1, 0, 6, 0.99, 0],
  '1:7': [1, 0, 7, 1.01, 0], '1:8': [1, 0, 8, 1.01, 0], '1:1:6': [1, 1, 6, 0.96, 0.16], '1:2:9': [1, 2, 9, 0.96, 0.21],
};
// Weights per cubic foot (US Army FM 5-428, chapter 7): portland cement 94 lb,
// hydrated lime 50 lb, mortar sand damp and loose 85 lb; in kg/m³.
const LBFT3 = 0.45359237 / 0.028316846592;
export const J3H_MORTAR_DENSITY = { cement: 94 * LBFT3, lime: 50 * LBFT3, sand: 85 * LBFT3 };
export const J3H_CEMENT_BAGS = { '25kg': 25, '40kg': 40, '50kg': 50, '94lb': 94 * 0.45359237 };

export function j3hMortar({ unit = 'metric', length = 215, height = 65, depth = 102.5, joint = 10, area = 10, waste = 10, mix = '1:4', bag = unit === 'imperial' ? '94lb' : '25kg' }) {
  const im = imp(unit);
  pick(mix, Object.keys(J3H_MORTAR_MIXES), 'mix');
  pick(bag, Object.keys(J3H_CEMENT_BAGS), 'bag');
  const s = im ? J3H_IN : 0.001; // in or mm
  const L = need(length, 'length', { exclusiveMin: 0, max: 2000 }) * s; const H = need(height, 'height', { exclusiveMin: 0, max: 2000 }) * s;
  const W = need(depth, 'depth', { exclusiveMin: 0, max: 2000 }) * s; const j = need(joint, 'joint', { min: 0, max: 100 }) * s;
  const A = need(area, 'area', { exclusiveMin: 0, max: 100000 }) * (im ? J3H_FT ** 2 : 1);
  const x = need(waste, 'waste', { min: 0, max: 100 });
  const perM2 = 1 / ((L + j) * (H + j));
  const perUnit = (L + j) * (H + j) * W - L * H * W;
  const units = A * perM2;
  const V = units * perUnit * (1 + x / 100);
  const [cp, lp, sp, sandK, limeK] = J3H_MORTAR_MIXES[mix];
  const sand = V * sandK; const cement = (sand * cp) / sp; const lime = V * limeK;
  const cementKg = cement * J3H_MORTAR_DENSITY.cement;
  const vol = (m3) => (im ? qty(m3 / J3H_FT ** 3, 'ft³') : qty(m3, 'm³'));
  const mass = (kg) => (im ? qty(kg / 0.45359237, 'lb') : qty(kg, 'kg'));
  return {
    values: {
      headline: im ? qty(V / J3H_FT ** 3, 'ft³') : qty(V, 'm³'), m3: qty(V, 'm³'), ft3: qty(V / J3H_FT ** 3, 'ft³'), litres: qty(V * 1000, 'L'),
      units: Math.ceil(units * (1 + x / 100) - 1e-9), perArea: im ? qty(perM2 * J3H_FT ** 2, 'per ft²') : qty(perM2, 'per m²'),
      perUnit: qty(perUnit * 1e6, 'cm³'), per1000: im ? qty((perUnit * 1000) / J3H_FT ** 3, 'ft³') : qty(perUnit * 1000, 'm³'), perM2V: qty(perM2 * perUnit * 1000, 'L/m²'),
      cementVol: vol(cement), cementMass: mass(cementKg), cementBags: Math.max(0, Math.ceil(cementKg / J3H_CEMENT_BAGS[bag] - 1e-9)),
      sandVol: vol(sand), sandMass: mass(sand * J3H_MORTAR_DENSITY.sand),
      limeVol: lp ? vol(lime) : null, limeMass: lp ? mass(lime * J3H_MORTAR_DENSITY.lime) : null,
      // Dry volume per unit of wet mortar, from the mix alone (also when the joint is 0 and there is no mortar).
      dryFactor: qty(sandK + (sandK * cp) / sp + limeK),
      rows: [
        { step: 'Units per m²', working: `1 / (${fx((L + j) * 1000, 1)} mm x ${fx((H + j) * 1000, 1)} mm) = ${fx(perM2, 2)}` },
        { step: 'Mortar per unit', working: `${fx((L + j) * 1000, 1)} x ${fx((H + j) * 1000, 1)} x ${fx(W * 1000, 1)} - ${fx(L * 1000, 1)} x ${fx(H * 1000, 1)} x ${fx(W * 1000, 1)} mm³ = ${fx(perUnit * 1e6, 1)} cm³` },
        { step: 'Wall', working: `${fx(units, 1)} units x ${fx(perUnit * 1e6, 1)} cm³ x (1 + ${fx(x, 1)}%) = ${fx(V, 4)} m³` },
        { step: `Dry materials, ${mix}`, working: `sand ${fx(V, 4)} x ${fx(sandK, 2)} = ${fx(sand, 4)} m³; cement ${fx(sand, 4)} / ${sp} = ${fx(cement, 4)} m³${lp ? `; lime ${fx(V, 4)} x ${fx(limeK, 2)} = ${fx(lime, 4)} m³` : ''}` },
      ],
    },
    assumptions: ['Each unit with its share of joint fills (length + joint) x (height + joint) of the wall; the mortar is that block less the unit. Wet volume of bed and head joints; no frogs or cores.'],
  };
}

// ---- 9. Miter and crown angles -------------------------------------------------------------------

const DEG = Math.PI / 180;
export function j3hMiter({ mode = 'corner', angle = 90, sides = 6, spring = 38, wall = 90 }) {
  pick(mode, ['corner', 'polygon', 'crown'], 'mode');
  let miter; let bevel = 0; let corner; const rows = [];
  if (mode === 'corner') {
    corner = need(angle, 'angle', { min: 1, max: 179 });
    miter = 90 - corner / 2;
    rows.push({ step: 'Miter saw setting', working: `90 - ${fx(corner, 2)}° / 2 = ${fx(miter, 2)}°` });
  } else if (mode === 'polygon') {
    const n = need(sides, 'sides', { min: 3, max: 100, int: true });
    corner = (180 * (n - 2)) / n; miter = 180 / n;
    rows.push({ step: 'Inside corner of the shape', working: `180 x (${n} - 2) / ${n} = ${fx(corner, 2)}°` }, { step: 'Miter saw setting', working: `180 / ${n} = ${fx(miter, 2)}°` });
  } else {
    const S = need(spring, 'spring', { min: 1, max: 89 }); corner = need(wall, 'wall', { min: 1, max: 179 });
    miter = Math.atan(Math.sin(S * DEG) / Math.tan((corner / 2) * DEG)) / DEG;
    bevel = Math.asin(Math.cos(S * DEG) * Math.cos((corner / 2) * DEG)) / DEG;
    rows.push({ step: 'Miter', working: `atan(sin ${fx(S, 2)}° / tan(${fx(corner, 2)}° / 2)) = ${fx(miter, 2)}°` }, { step: 'Bevel', working: `asin(cos ${fx(S, 2)}° x cos(${fx(corner, 2)}° / 2)) = ${fx(bevel, 2)}°` });
  }
  return {
    values: { miter: qty(miter, '°'), bevel: qty(bevel, '°'), cut: qty(90 - miter, '°'), corner: qty(corner, '°'), rows },
    assumptions: ['Saw settings measured from a square cut (0°). Each of the two pieces is cut at the miter angle.'],
  };
}

// ---- 10. Picture frame -------------------------------------------------------------------------

export function j3hFrame({ unit = 'in', artW = 8, artH = 10, overlap = 0.25, border = 2.25, moulding = 1.25, rabbet = 0.25, waste = 10 }) {
  pick(unit, ['in', 'cm'], 'unit');
  const aw = need(artW, 'artW', { exclusiveMin: 0, max: 1000 }); const ah = need(artH, 'artH', { exclusiveMin: 0, max: 1000 });
  const o = need(overlap, 'overlap', { min: 0, max: 100 });
  const b = need(border, 'border', { min: 0, max: 100 });
  // With no mat (border 0) the glass holds the whole art: there is no window, so no overlap.
  const hasMat = b > 0;
  if (hasMat && 2 * o >= Math.min(aw, ah)) throw err('above_max', 'overlap');
  const m = need(moulding, 'moulding', { exclusiveMin: 0, max: 100 });
  const r = need(rabbet, 'rabbet', { min: 0, max: 100 });
  if (r >= m) throw err('above_max', 'rabbet');
  const x = need(waste, 'waste', { min: 0, max: 100 });
  const ww = hasMat ? aw - 2 * o : aw; const wh = hasMat ? ah - 2 * o : ah;
  const mw = ww + 2 * b; const mh = wh + 2 * b;
  const ow = mw + 2 * (m - r); const oh = mh + 2 * (m - r);
  const len = 2 * (ow + oh) * (1 + x / 100);
  return {
    values: {
      outside: `${fx(ow, 2)} x ${fx(oh, 2)} ${unit}`, window: hasMat ? `${fx(ww, 2)} x ${fx(wh, 2)} ${unit}` : null, mat: `${fx(mw, 2)} x ${fx(mh, 2)} ${unit}`,
      moulding: qty(len, unit), mouldingLong: unit === 'in' ? qty(len / 12, 'ft') : qty(len / 100, 'm'), glass: `${fx(mw, 2)} x ${fx(mh, 2)} ${unit}`, outW: qty(ow, unit), outH: qty(oh, unit),
      rows: [
        ...(hasMat ? [
          { step: 'Mat window', working: `${fx(aw, 2)} - 2 x ${fx(o, 3)} = ${fx(ww, 2)}; ${fx(ah, 2)} - 2 x ${fx(o, 3)} = ${fx(wh, 2)} ${unit}` },
          { step: 'Mat and glass size', working: `window + 2 x ${fx(b, 3)} border = ${fx(mw, 2)} x ${fx(mh, 2)} ${unit}` },
        ] : [{ step: 'Glass size', working: `no mat, so the glass is the size of the art: ${fx(mw, 2)} x ${fx(mh, 2)} ${unit}` }]),
        { step: 'Outside of the frame', working: `${hasMat ? 'mat' : 'glass'} + 2 x (${fx(m, 3)} - ${fx(r, 3)}) = ${fx(ow, 2)} x ${fx(oh, 2)} ${unit}` },
        { step: 'Moulding', working: `2 x (${fx(ow, 2)} + ${fx(oh, 2)}) x (1 + ${fx(x, 1)}%) = ${fx(len, 2)} ${unit}` },
      ],
    },
    assumptions: [hasMat
      ? 'The mat window is the art less the overlap on each side; the frame adds the moulding width less the rabbet that holds the glass on each side; moulding is cut to the outside length of each side.'
      : 'With no mat the glass is the size of the art and the overlap is not used; the frame adds the moulding width less the rabbet that holds the glass on each side; moulding is cut to the outside length of each side.'],
  };
}

// ---- 11. Log weight ------------------------------------------------------------------------------

export const J3H_SPECIES = Object.keys(BP_WOOD);
export function j3hLog({ unit = 'imperial', d1 = 12, d2 = 14, length = 10, species = 'redOak', mc = 60, count = 1 }) {
  const im = imp(unit);
  const a = need(d1, 'd1', { exclusiveMin: 0, max: 1000 }) * (im ? J3H_IN : 0.01);
  const b = need(d2, 'd2', { exclusiveMin: 0, max: 1000 }) * (im ? J3H_IN : 0.01);
  const L = need(length, 'length', { exclusiveMin: 0, max: 100 }) * (im ? J3H_FT : 1);
  const [gGreen, , name] = BP_WOOD[pick(species, J3H_SPECIES, 'species')];
  const M = need(mc, 'mc', { min: 30, max: 250 });
  const n = need(count, 'count', { min: 1, max: 10000, int: true });
  const A1 = Math.PI * (a / 2) ** 2; const A2 = Math.PI * (b / 2) ** 2;
  const V = (L * (A1 + A2)) / 2;
  const rho = bpWoodDensity(gGreen, M);
  const kg = V * rho * n;
  return {
    values: {
      headline: im ? qty(kg / J3H_LB, 'lb') : qty(kg, 'kg'), kg: qty(kg, 'kg'), lb: qty(kg / J3H_LB, 'lb'), volume: im ? qty((V * n) / J3H_FT ** 3, 'ft³') : qty(V * n, 'm³'),
      density: im ? qty(rho / (J3H_LB / J3H_FT ** 3), 'lb/ft³') : qty(rho, 'kg/m³'), species: name, g: qty(gGreen),
      rows: [
        { step: 'End areas', working: `π x (${fx(a, 4)} m / 2)² = ${fx(A1, 5)} m²; π x (${fx(b, 4)} m / 2)² = ${fx(A2, 5)} m²` },
        { step: 'Volume (Smalian)', working: `${fx(L, 3)} m x (${fx(A1, 5)} + ${fx(A2, 5)}) / 2 = ${fx(V, 5)} m³` },
        { step: 'Green density', working: `1,000 x ${fx(gGreen, 2)} x (1 + ${fx(M, 1)}%) = ${fx(rho, 1)} kg/m³` },
        { step: 'Weight', working: `${fx(V, 5)} m³ x ${fx(rho, 1)} kg/m³ x ${n} = ${fx(kg, 2)} kg` },
      ],
    },
    assumptions: ['Volume by Smalian\'s formula, the mean of the two end areas times the length, under the bark; density from the green specific gravity and the moisture content.'],
  };
}

// ---- 12. Pallet load ----------------------------------------------------------------------------

// Pallets made to inch sizes keep them exactly (48 in = 1,219.2 mm, which ISO 6780 rounds to 1,219), so a 12 in box fits 4 times along 48 in.
export const J3H_PALLETS = { eur: [1200, 800], eur2: [1200, 1000], na: [48 * 25.4, 40 * 25.4], aus: [1165, 1165], asia: [1100, 1100], sq42: [42 * 25.4, 42 * 25.4] };
export function j3hPallet({ unit = 'metric', pallet = 'eur', palletL = 1200, palletW = 800, deck = 144, maxHeight = 1650, boxL = 400, boxW = 300, boxH = 250, boxWeight = 12, maxLoad = 1000 }) {
  const im = imp(unit);
  const s = im ? 25.4 : 1; // to mm
  const ws = im ? J3H_LB : 1; // to kg
  let PL; let PW;
  if (pick(pallet, [...Object.keys(J3H_PALLETS), 'custom'], 'pallet') === 'custom') { PL = need(palletL, 'palletL', { exclusiveMin: 0, max: 10000 }) * s; PW = need(palletW, 'palletW', { exclusiveMin: 0, max: 10000 }) * s; } else [PL, PW] = J3H_PALLETS[pallet];
  const dk = need(deck, 'deck', { min: 0, max: 1000 }) * s;
  const MH = need(maxHeight, 'maxHeight', { exclusiveMin: 0, max: 10000 }) * s;
  const bl = need(boxL, 'boxL', { exclusiveMin: 0, max: 10000 }) * s; const bw = need(boxW, 'boxW', { exclusiveMin: 0, max: 10000 }) * s; const bh = need(boxH, 'boxH', { exclusiveMin: 0, max: 10000 }) * s;
  const bwt = need(boxWeight, 'boxWeight', { exclusiveMin: 0, max: 10000 }) * ws; const ml = need(maxLoad, 'maxLoad', { exclusiveMin: 0, max: 100000 }) * ws;
  const e = 1e-9;
  const o1 = Math.floor(PL / bl + e) * Math.floor(PW / bw + e); const o2 = Math.floor(PL / bw + e) * Math.floor(PW / bl + e);
  const perLayer = Math.max(o1, o2);
  if (perLayer < 1) throw err('above_max', 'boxL');
  if (MH <= dk) throw err('below_min', 'maxHeight');
  const layers = Math.floor((MH - dk) / bh + e);
  if (layers < 1) throw err('above_max', 'boxH');
  const bySpace = perLayer * layers; const byWeight = Math.floor(ml / bwt + e);
  const boxes = Math.min(bySpace, byWeight);
  const load = boxes * bwt;
  const usedLayers = Math.ceil(boxes / perLayer);
  const height = dk + usedLayers * bh;
  const L = (mm) => (im ? qty(mm / 25.4, 'in') : qty(mm, 'mm'));
  const K = (kg) => (im ? qty(kg / J3H_LB, 'lb') : qty(kg, 'kg'));
  return {
    values: {
      boxes, perLayer, layers, limit: byWeight < bySpace ? 'weight' : 'space', load: K(load), height: L(height), footprint: `${fx(PL / s, 1)} x ${fx(PW / s, 1)} ${im ? 'in' : 'mm'}`,
      areaUse: qty(((perLayer * bl * bw) / (PL * PW)) * 100, '%'),
      figure: j3hPalletLayer(PL / s, PW / s, o1 >= o2 ? bl / s : bw / s, o1 >= o2 ? bw / s : bl / s, im ? 'in' : 'mm'),
      rows: [
        { step: 'Boxes per layer', working: `max(${Math.floor(PL / bl + e)} x ${Math.floor(PW / bw + e)}, ${Math.floor(PL / bw + e)} x ${Math.floor(PW / bl + e)}) = ${perLayer}` },
        { step: 'Layers', working: `floor((${fx(MH / s, 1)} - ${fx(dk / s, 1)}) / ${fx(bh / s, 1)}) = ${layers}` },
        { step: 'By space and by weight', working: `${perLayer} x ${layers} = ${bySpace}; floor(${fx(ml / ws, 1)} / ${fx(bwt / ws, 2)}) = ${byWeight}` },
      ],
    },
    assumptions: ['All boxes face the same way in each layer, with no overhang; the better of the two orientations is used, and the load stops at the height or weight limit, whichever comes first.'],
  };
}

// One layer seen from above (output.figure), to scale: the pallet with the
// length from left to right, the boxes the way round the calculator chose (the
// box side along the pallet length first when both ways fit the same number),
// centred on the pallet, one corner box marked. Along the top, the number of
// boxes along the length and the box side that runs that way; on the right,
// the same across the width; the pallet size below and on the left.
function j3hPalletLayer(PL, PW, bx, by, u) {
  const e = 1e-9;
  const nx = Math.floor(PL / bx + e); const ny = Math.floor(PW / by + e);
  const x0 = (PL - nx * bx) / 2; const y0 = (PW - ny * by) / 2;
  const v = (x) => ({ value: qty(x, u), format: 'qty' });
  return figure({
    shapes: [
      { type: 'rect', at: [0, 0], w: PL, h: PW, style: 'muted' },
      { type: 'grid', at: [x0, y0], w: bx, h: by, nx, ny, style: 'body' },
      { type: 'rect', at: [x0, y0], w: bx, h: by, style: 'highlight' },
      { type: 'dim', from: [0, 0], to: [PL, 0], offset: -12, label: v(PL) },
      { type: 'dim', from: [0, 0], to: [0, PW], offset: 12, label: v(PW) },
    ],
    labels: [
      { at: [PL / 2, PW], dir: 'n', gap: 6, fixed: true, count: nx, ...v(bx) },
      { at: [PL, PW / 2], dir: 'e', gap: 6, fixed: true, count: ny, ...v(by) },
    ],
    note: 'toScale',
    aria: [
      { word: 'perLayer', value: nx * ny, format: 'int' },
      { word: 'alongLength', count: nx, ...v(bx) }, { word: 'acrossWidth', count: ny, ...v(by) },
      { word: 'palletLength', ...v(PL) }, { word: 'palletWidth', ...v(PW) },
    ],
  });
}

// ---- 13. Heat loss and furnace size -------------------------------------------------------------

export const J3H_U_IMP = J3H_BTU / 3600 / (J3H_FT ** 2) * 1.8; // W/(m² K) per BTU/(h ft² °F)
export function j3hHeatLoss({ unit = 'metric', elements = [], volume = 200, ach = 0.5, inside = 21, outside = -5, efficiency = 95 }) {
  const im = imp(unit);
  if (!Array.isArray(elements) || elements.length < 1) throw err('invalid_list', 'elements');
  if (elements.length > 30) throw err('too_many_items', 'elements');
  const rows = []; let UA = 0;
  elements.forEach((el, i) => {
    const A = need(el.area, `elements.${i}.area`, { min: 0, max: 100000 }) * (im ? J3H_FT ** 2 : 1);
    const U = need(el.u, `elements.${i}.u`, { min: 0, max: 10 }) * (im ? J3H_U_IMP : 1);
    UA += U * A;
    rows.push({ part: el.name || `Part ${i + 1}`, ua: qty(U * A, 'W/K'), working: `${fx(el.u, 3)} x ${fx(el.area, 2)}` });
  });
  const V = need(volume, 'volume', { min: 0, max: 1000000 }) * (im ? J3H_FT ** 3 : 1);
  const n = need(ach, 'ach', { min: 0, max: 50 });
  const Ti = need(inside, 'inside', { min: -50, max: 150 }); const To = need(outside, 'outside', { min: -60, max: 150 });
  if (Ti <= To) throw err('below_min', 'inside');
  const eff = need(efficiency, 'efficiency', { min: 10, max: 100 });
  const dT = (Ti - To) * (im ? 5 / 9 : 1);
  const vent = (J3H_AIR_RHOC / 3600) * n * V; // W/K
  const W = (UA + vent) * dT;
  const toBtu = 3600 / J3H_BTU;
  const P = (w) => (im ? qty(w * toBtu, 'BTU/h') : qty(w, 'W'));
  return {
    values: {
      loss: P(W), watts: qty(W, 'W'), btu: qty(W * toBtu, 'BTU/h'), furnace: P(W / (eff / 100)), furnaceBtu: qty((W / (eff / 100)) * toBtu, 'BTU/h'),
      fabric: P(UA * dT), vent: P(vent * dT), hlc: qty(UA + vent, 'W/K'), rows,
    },
    assumptions: ['Heat loss = (sum of U x A + 1,200 / 3,600 x air changes per hour x volume) x (inside - outside design temperature); furnace input = heat loss / efficiency.'],
  };
}

// ---- 14. Mixed air temperature --------------------------------------------------------------------

export function j3hMixedAir({ scale = 'F', flow1 = 1600, temp1 = 75, flow2 = 400, temp2 = 20 }) {
  pick(scale, ['F', 'C'], 'scale');
  const q1 = need(flow1, 'flow1', { min: 0, max: 10000000 }); const q2 = need(flow2, 'flow2', { min: 0, max: 10000000 });
  if (q1 + q2 <= 0) throw err('below_min', 'flow1');
  const t1 = need(temp1, 'temp1', { min: -100, max: 200 }); const t2 = need(temp2, 'temp2', { min: -100, max: 200 });
  const T = (q1 * t1 + q2 * t2) / (q1 + q2);
  const u = `°${scale}`;
  return {
    values: {
      mixed: qty(T, u), other: scale === 'F' ? qty(((T - 32) * 5) / 9, '°C') : qty((T * 9) / 5 + 32, '°F'), share2: qty((q2 / (q1 + q2)) * 100, '%'), total: qty(q1 + q2),
      rows: [{ step: 'Mixed temperature', working: `(${fx(q1, 1)} x ${fx(t1, 2)} + ${fx(q2, 1)} x ${fx(t2, 2)}) / (${fx(q1, 1)} + ${fx(q2, 1)}) = ${fx(T, 2)} ${u}` }],
    },
    assumptions: ['Mixed temperature = flow weighted average of the two streams, for dry air of nearly the same density (sensible heat balance).'],
  };
}

// ---- 15. Lighting (lumen method) -------------------------------------------------------------------

export function j3hLighting({ unit = 'metric', length = 5, width = 4, target = 300, uf = 0.5, mf = 0.8, lamp = 806 }) {
  const im = imp(unit);
  const A = need(length, 'length', { exclusiveMin: 0, max: 10000 }) * need(width, 'width', { exclusiveMin: 0, max: 10000 }); // m² or ft²
  const E = need(target, 'target', { exclusiveMin: 0, max: 10000 }); // lux or foot-candles
  const U = need(uf, 'uf', { min: 0.05, max: 1 }); const M = need(mf, 'mf', { min: 0.1, max: 1 });
  const lm = need(lamp, 'lamp', { min: 1, max: 1000000 });
  const lumens = (E * A) / (U * M);
  const lamps = Math.ceil(lumens / lm - 1e-9);
  const got = (lamps * lm * U * M) / A;
  const lu = im ? 'fc' : 'lux';
  return {
    values: {
      lumens: qty(lumens, 'lm'), lamps, achieved: qty(got, lu), area: qty(A, im ? 'ft²' : 'm²'), lux: im ? qty(got / (J3H_FT ** 2), 'lux') : qty(got, 'lux'), perArea: qty(lumens / A, im ? 'lm/ft²' : 'lm/m²'),
      rows: [
        { step: 'Lumens needed', working: `${fx(E, 1)} ${lu} x ${fx(A, 2)} ${im ? 'ft²' : 'm²'} / (${fx(U, 2)} x ${fx(M, 2)}) = ${fx(lumens, 0)} lm` },
        { step: 'Lamps', working: `ceil(${fx(lumens, 0)} / ${fx(lm, 0)}) = ${lamps}` },
        { step: 'Level with that many lamps', working: `${lamps} x ${fx(lm, 0)} x ${fx(U, 2)} x ${fx(M, 2)} / ${fx(A, 2)} = ${fx(got, 1)} ${lu}` },
      ],
    },
    assumptions: ['Lumen method: lamps = illuminance x area / (lamp lumens x utilisation factor x maintenance factor). 1 foot-candle = 1 lm/ft².'],
  };
}

// ---- 16. Generator size --------------------------------------------------------------------------

export function j3hGenerator({ appliances = [], margin = 20 }) {
  if (!Array.isArray(appliances) || appliances.length < 1) throw err('invalid_list', 'appliances');
  if (appliances.length > 40) throw err('too_many_items', 'appliances');
  const x = need(margin, 'margin', { min: 0, max: 200 });
  let running = 0; let extra = 0; let biggest = '';
  const rows = appliances.map((a, i) => {
    const r = need(a.running, `appliances.${i}.running`, { min: 0, max: 100000 });
    const s = need(a.starting, `appliances.${i}.starting`, { min: 0, max: 300000 });
    const n = need(a.qty, `appliances.${i}.qty`, { min: 0, max: 1000, int: true });
    running += r * n;
    const ex = n > 0 ? Math.max(0, s - r) : 0;
    if (ex > extra) { extra = ex; biggest = a.name || `Item ${i + 1}`; }
    // Both columns per unit: only one motor starts at a time, so its own surge is what counts.
    return { item: a.name || `Item ${i + 1}`, qty: n, running: qty(n > 0 ? r : 0, 'W'), starting: qty(n > 0 ? Math.max(s, r) : 0, 'W') };
  });
  const peak = running + extra;
  return {
    values: {
      recommended: qty(peak * (1 + x / 100), 'W'), running: qty(running, 'W'), peak: qty(peak, 'W'), extra: qty(extra, 'W'), biggest: biggest || 'None',
      runningKw: qty((running * (1 + x / 100)) / 1000, 'kW'), rows,
    },
    assumptions: ['Peak = all running watts + the largest extra starting surge, on the basis that motors start one at a time; the reserve is added on top.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    j3hEpoxy, j3hFabric, j3hFireGlass, j3hFrenchDrain, j3hGlassWeight, j3hHexQuilt, j3hIceWater, j3hMortar,
    j3hMiter, j3hFrame, j3hLog, j3hPallet, j3hHeatLoss, j3hMixedAir, j3hLighting, j3hGenerator,
  },
};
