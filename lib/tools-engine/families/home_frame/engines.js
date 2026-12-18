// Family home_frame: engine functions (owned by its builder).
//
// Framing and cladding a home: lumber by the board foot, roof pitch and
// rafter length, drywall sheets and siding. Pure functions; inputs are
// validated here. Unit conversions are exact by definition (1 ft = 0.3048 m,
// 1 in = 2.54 cm, 1 lb = 0.45359237 kg). Dressed lumber sizes follow the
// usual softwood convention (a 2 x 4 is 1.5 x 3.5 in); waste allowances and
// the screw rate are rules of thumb; the compound and tape rates default to
// the manufacturer's published coverage. All are editable on the page.

import { EngineInputError, round } from '../../core.js';
import { MONEY_MAX } from '../money-max.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const count = (v, field, min, max) => {
  if (!Number.isInteger(v)) throw new EngineInputError('required', field);
  return need(v, field, { min, max });
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};
// Round up, ignoring floating point noise (33.0000000001 sheets is 33 sheets).
const ceil = (x) => Math.ceil(round(x, 6));
// 6.5 -> '6.5', 6 -> '6', 6.93 -> '6.93'
const short = (x) => String(round(x, 2));

const FT = 0.3048; // m
const IN = 0.0254; // m
const FT2 = FT * FT; // m² in one ft²
const FT3 = FT * FT * FT; // m³ in one ft³
const BF = 144 * IN * IN * IN; // m³ in one board foot (144 in³ = 0.002359737216 m³)
const LB = 0.45359237; // kg
const SYSTEMS = ['us', 'metric'];
const PCT_MAX = 50;
const deg = (rad) => (rad * 180) / Math.PI;

// ---- Board feet -------------------------------------------------------------

// Dressed (actual) size of nominal softwood lumber, in inches: 1 in boards lose
// 1/4 in, 2 to 7 in lose 1/2 in, 8 in and wider lose 3/4 in; timbers 5 in and
// thicker lose 1/2 in on both sides. Below 1 in the size is kept as entered.
export function dressed(nominal, side, thick) {
  if (nominal < 1) return nominal;
  if (nominal < 2) return nominal - 0.25;
  if (thick >= 5) return nominal - 0.5;
  if (side === 'width' && nominal >= 8) return nominal - 0.75;
  return nominal - 0.5;
}

export const BF_ROWS = Array.from({ length: 10 }, (_, i) => `r${i + 1}`);

export function hfBoardFeet({ unit = 'us', sizes = 'nominal', pieces, wastePct = 0, price = 0, priceBasis = 'bf' }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(sizes, ['nominal', 'actual'], 'sizes');
  oneOf(priceBasis, ['bf', 'm3', 'lf', 'lm'], 'priceBasis');
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: MONEY_MAX });
  if (!Array.isArray(pieces) || pieces.length < 1) throw new EngineInputError('required', 'pieces');
  if (pieces.length > BF_ROWS.length) throw new EngineInputError('above_max', 'pieces');
  const us = unit === 'us';
  const small = us ? IN : 0.001; // thickness and width: in or mm
  const big = us ? FT : 1; // length: ft or m
  const showDressed = us && sizes === 'nominal';
  let m3 = 0, dressedM3 = 0, length = 0, n = 0;
  const rows = pieces.map((p, i) => {
    const field = (k) => `pieces.${i}.${k}`;
    const t = need(p.thickness, field('thickness'), { exclusiveMin: true, max: 600 });
    const w = need(p.width, field('width'), { exclusiveMin: true, max: 2000 });
    const l = need(p.length, field('length'), { exclusiveMin: true, max: 100 });
    const q = count(p.qty, field('qty'), 1, 10000);
    const each = t * small * w * small * l * big;
    m3 += each * q;
    length += l * q;
    n += q;
    let dt = null, dw = null;
    if (showDressed) {
      dt = dressed(t, 'thickness', t);
      dw = dressed(w, 'width', t);
      dressedM3 += dt * IN * dw * IN * l * big * q;
    }
    return {
      label: p.label || BF_ROWS[i],
      size: `${short(t)} x ${short(w)} ${us ? 'in' : 'mm'} x ${short(l)} ${us ? 'ft' : 'm'}`,
      qty: q,
      bfEach: round(each / BF, 2),
      bf: round((each * q) / BF, 2),
      m3: round(each * q, 4),
      dressed: dt === null ? null : `${short(dt)} x ${short(dw)} in`,
    };
  });
  const extra = 1 + wastePct / 100;
  const bf = m3 / BF;
  let cost = null;
  if (price > 0) {
    const metres = length * big * extra; // total length of boards to buy, in m
    const units = { bf: bf * extra, m3: m3 * extra, lf: metres / FT, lm: metres }[priceBasis];
    cost = round(price * units, 2);
  }
  const assumptions = [
    'Board feet are worked out on the sizes entered: lumber is priced on nominal sizes and hardwood on its rough thickness.',
  ];
  if (showDressed) assumptions.push('Dressed sizes follow the usual softwood convention: a 2 x 4 is about 1.5 x 3.5 in.');
  if (!us) assumptions.push('Metric sizes are taken as entered: sawn or planed, as the timber is sold.');
  return {
    values: {
      bf: { n: round(bf, 2), u: 'board ft' },
      withWaste: wastePct > 0 ? { n: round(bf * extra, 2), u: 'board ft' } : null,
      m3: round(m3, 4),
      ft3: round(m3 / FT3, 2),
      linear: us ? { n: round(length, 2), u: 'ft' } : { n: round(length, 2), u: 'm' },
      pieces: n,
      dressedBf: showDressed ? round(dressedM3 / BF, 2) : null,
      cost,
      rows,
    },
    assumptions,
  };
}

// ---- Roof pitch and rafter length -------------------------------------------

export const COMMON_PITCHES = Array.from({ length: 12 }, (_, i) => i + 1);

export function hfRoofPitch({ unit = 'us', mode = 'riseRun', rise, run, angle, pitch, roof = 'gable', span, overhang = 0, ridge = 0 }) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(mode, ['riseRun', 'angle', 'pitch'], 'mode');
  oneOf(roof, ['gable', 'shed'], 'roof');
  // x in x/12
  let x;
  if (mode === 'riseRun') {
    const r = need(rise, 'rise', { max: 10000 });
    const h = need(run, 'run', { exclusiveMin: true, max: 10000 });
    x = (12 * r) / h;
  } else if (mode === 'angle') {
    x = 12 * Math.tan((need(angle, 'angle', { max: 75 }) * Math.PI) / 180);
  } else {
    x = need(pitch, 'pitch', { max: 36 });
  }
  if (x > 12 * Math.tan((80 * Math.PI) / 180)) throw new EngineInputError('above_max', mode === 'riseRun' ? 'rise' : mode);
  const us = unit === 'us';
  const s = need(span, 'span', { exclusiveMin: true, max: 200 });
  const oh = need(overhang, 'overhang', { max: 4 });
  const rg = need(ridge, 'ridge', { max: 30 }) / (us ? 12 : 100); // in or cm to ft or m
  const factor = Math.sqrt(1 + (x / 12) ** 2);
  const half = roof === 'gable' ? s / 2 - rg / 2 : s;
  if (half <= 0) throw new EngineInputError('above_max', 'ridge');
  const u = us ? 'ft' : 'm';
  const q = (v) => ({ n: round(v, 2), u });
  // A gable rafter overhangs its own wall; a shed rafter overhangs both walls.
  const ohs = roof === 'shed' ? 2 * oh : oh;
  const rafter = (half + ohs) * factor;
  const assumptions = [
    'Pitch factor = √(1 + (rise / 12)²): the length of roof slope over one unit of horizontal run.',
    'The rafter is a common rafter measured along its top edge, from the ridge (or the high wall) to the end of the overhang; plumb cuts, the birdsmouth and the fascia are not modelled.',
  ];
  if (roof === 'gable') assumptions.push('A gable rafter runs half the span, less half the ridge board when one is entered.');
  else assumptions.push('A shed rafter runs the whole span and overhangs both walls.');
  return {
    values: {
      pitch: `${short(x)}/12`,
      angle: round(deg(Math.atan(x / 12)), 1),
      slope: round((x / 12) * 100, 1),
      factor: round(factor, 3),
      run: q(half),
      rise: q((half * x) / 12),
      rafter: q(rafter),
      rafterAlt: us ? { n: round(rafter * FT, 2), u: 'm' } : { n: round(rafter / FT, 2), u: 'ft' },
      toWall: q(half * factor),
      tail: oh > 0 ? q(oh * factor) : null,
      pitches: COMMON_PITCHES.map((p) => {
        const k = Math.sqrt(1 + (p / 12) ** 2);
        return { pitch: `${p}/12`, angle: round(deg(Math.atan(p / 12)), 1), slope: round((p / 12) * 100, 1), factor: round(k, 3), rafter: q((half + ohs) * k) };
      }),
    },
    assumptions,
  };
}

// ---- Drywall ----------------------------------------------------------------

// Sheet sizes in m² (4 x 8 ft = 32 ft², 1.2 x 2.4 m = 2.88 m²).
export const DRYWALL_SHEETS = {
  '4x8': 32 * FT2, '4x10': 40 * FT2, '4x12': 48 * FT2,
  '1.2x2.4': 2.88, '1.2x2.6': 3.12, '1.2x3.0': 3.6,
};

export function hfDrywall({
  unit = 'us', length, width, height, ceiling = true, doors = 0, doorArea = 20, windows = 0, windowArea = 15,
  sheet = '4x8', wastePct = 10, compoundRate = 0.01, bucket = 4.5, tapeRate = 0.37, screwRate = 1, price = 0,
}) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(sheet, Object.keys(DRYWALL_SHEETS), 'sheet');
  const us = unit === 'us';
  const l = need(length, 'length', { exclusiveMin: true, max: 100 });
  const w = need(width, 'width', { exclusiveMin: true, max: 100 });
  const h = need(height, 'height', { exclusiveMin: true, max: 20 });
  const nd = count(doors, 'doors', 0, 20);
  const nw = count(windows, 'windows', 0, 50);
  need(doorArea, 'doorArea', { max: 200 });
  need(windowArea, 'windowArea', { max: 200 });
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(compoundRate, 'compoundRate', { max: 1 });
  need(bucket, 'bucket', { exclusiveMin: true, max: 100 });
  need(tapeRate, 'tapeRate', { max: 3 });
  need(screwRate, 'screwRate', { max: 15 });
  need(price, 'price', { max: MONEY_MAX });
  const k = us ? FT2 : 1; // m² per area unit of the input
  const gross = 2 * (l + w) * h; // ft² or m²
  const openings = nd * doorArea + nw * windowArea;
  // Name the field, in form order, whose openings take the total past the walls.
  if (openings >= gross) throw new EngineInputError('above_max', nd * doorArea >= gross ? 'doors' : 'windows');
  const walls = gross - openings;
  const ceil2 = ceiling ? l * w : 0;
  const area = walls + ceil2; // ft² or m²
  const extra = 1 + wastePct / 100;
  const sheetArea = DRYWALL_SHEETS[sheet] / k; // in ft² or m²
  const sheets = ceil((area * extra) / sheetArea);
  const compound = area * compoundRate; // US gallons or litres
  const au = us ? 'ft²' : 'm²';
  const show = (a) => ({ n: round(a, us ? 1 : 2), u: au });
  return {
    values: {
      sheets,
      area: show(area),
      walls: show(walls),
      ceiling: ceiling ? show(ceil2) : null,
      openings: openings > 0 ? show(openings) : null,
      areaAlt: us ? { n: round(area * FT2, 2), u: 'm²' } : { n: round(area / FT2, 1), u: 'ft²' },
      sheetsNoWaste: ceil(area / sheetArea),
      compound: compound > 0 ? { n: round(compound, 1), u: us ? 'gal' : 'L' } : null,
      buckets: compound > 0 ? ceil(compound / bucket) : null,
      tape: tapeRate > 0 ? { n: ceil(area * tapeRate), u: us ? 'ft' : 'm' } : null,
      screws: screwRate > 0 ? ceil(area * screwRate) : null,
      cost: price > 0 ? round(price * sheets, 2) : null,
    },
    assumptions: [
      'Walls = room perimeter x ceiling height, less the doors and windows; the ceiling is length x width.',
      'Sheets = area x (1 + extra) / area of one sheet, rounded up; the extra covers offcuts around openings and corners.',
      'Joint compound, tape and screws use the rates entered per unit of board area; real use varies with the finish level and the product.',
    ],
  };
}

// ---- Siding -----------------------------------------------------------------

// Exposure (visible face of one course) in metres.
export const SIDING_EXPOSURE = {
  in4: 4 * IN, in5: 5 * IN, in6: 6 * IN, in7: 7 * IN, in8: 8 * IN, in10: 10 * IN,
  mm100: 0.1, mm125: 0.125, mm150: 0.15, mm180: 0.18, mm200: 0.2, mm250: 0.25,
};
export const WALL_ROWS = Array.from({ length: 6 }, (_, i) => `w${i + 1}`);
const SQUARE = 100 * FT2; // m² in one roofing or siding square

export function hfSiding({
  unit = 'us', walls, gables = 0, gableBase = 0, gableHeight = 0, windows = 0, windowArea = 15, doors = 0, doorArea = 20, otherArea = 0,
  exposure = 'in7', boardLength = 12, boxCoverage = 200, wastePct = 10, price = 0, priceBasis = 'square',
}) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(exposure, Object.keys(SIDING_EXPOSURE), 'exposure');
  oneOf(priceBasis, ['square', 'm2', 'box', 'piece'], 'priceBasis');
  const us = unit === 'us';
  const k = us ? FT2 : 1; // m² per area unit
  const kl = us ? FT : 1; // m per length unit
  if (!Array.isArray(walls) || walls.length < 1) throw new EngineInputError('required', 'walls');
  if (walls.length > WALL_ROWS.length) throw new EngineInputError('above_max', 'walls');
  const ng = count(gables, 'gables', 0, 20);
  // Gable sizes must be above 0 only when there are gables.
  const gb = need(gableBase, 'gableBase', { exclusiveMin: ng > 0, max: 200 });
  const gh = need(gableHeight, 'gableHeight', { exclusiveMin: ng > 0, max: 100 });
  const nw = count(windows, 'windows', 0, 100);
  const nd = count(doors, 'doors', 0, 20);
  need(windowArea, 'windowArea', { max: 500 });
  need(doorArea, 'doorArea', { max: 500 });
  need(otherArea, 'otherArea', { max: 10000 });
  const bl = need(boardLength, 'boardLength', { exclusiveMin: true, max: 30 });
  need(boxCoverage, 'boxCoverage', { max: 1000 });
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: MONEY_MAX });
  const rows = walls.map((r, i) => {
    const field = (x) => `walls.${i}.${x}`;
    const wd = need(r.width, field('width'), { exclusiveMin: true, max: 500 });
    const ht = need(r.height, field('height'), { exclusiveMin: true, max: 100 });
    const q = count(r.qty, field('qty'), 1, 100);
    return { label: r.label || WALL_ROWS[i], width: wd, height: ht, qty: q, area: wd * ht * q };
  });
  const wallArea = rows.reduce((a, r) => a + r.area, 0); // ft² or m²
  const gableArea = (ng * gb * gh) / 2;
  const gross = wallArea + gableArea;
  const openings = nw * windowArea + nd * doorArea + otherArea;
  // Name the field, in form order, whose openings take the total past the walls.
  if (openings >= gross) {
    const field = nw * windowArea >= gross ? 'windows' : nw * windowArea + nd * doorArea >= gross ? 'doors' : 'otherArea';
    throw new EngineInputError('above_max', field);
  }
  const net = gross - openings;
  const extra = 1 + wastePct / 100;
  const orderM2 = net * k * extra;
  const squares = orderM2 / SQUARE;
  const linearM = orderM2 / SIDING_EXPOSURE[exposure];
  const pieces = ceil(linearM / (bl * kl));
  const boxes = boxCoverage > 0 ? ceil(orderM2 / (boxCoverage * k)) : null;
  let cost = null;
  if (price > 0) {
    const units = { square: squares, m2: orderM2, box: boxes, piece: pieces }[priceBasis];
    if (units === null) throw new EngineInputError('required', 'boxCoverage');
    cost = round(price * units, 2);
  }
  const au = us ? 'ft²' : 'm²';
  const show = (a) => ({ n: round(a, us ? 1 : 2), u: au });
  const table = rows.map((r) => ({ label: r.label, size: `${short(r.width)} x ${short(r.height)} ${us ? 'ft' : 'm'}`, qty: r.qty, area: show(r.area) }));
  if (ng > 0) table.push({ label: 'gables', size: `${short(gb)} x ${short(gh)} ${us ? 'ft' : 'm'} / 2`, qty: ng, area: show(gableArea) });
  if (openings > 0) table.push({ label: 'openings', size: '', qty: nw + nd + (otherArea > 0 ? 1 : 0), area: show(openings) });
  return {
    values: {
      order: us ? { n: round(squares, 2), u: 'squares' } : { n: round(orderM2, 2), u: 'm²' },
      squares: us ? null : round(squares, 2),
      ft2: round(orderM2 / FT2, 1),
      m2: us ? round(orderM2, 2) : null,
      net: show(net),
      gross: show(gross),
      gableArea: ng > 0 ? show(gableArea) : null,
      openings: openings > 0 ? show(openings) : null,
      linear: us ? { n: Math.round(linearM / FT), u: 'ft' } : { n: round(linearM, 1), u: 'm' },
      pieces,
      boxes,
      cost,
      rows: table,
    },
    assumptions: [
      'Walls are rectangles and gables triangles (base x height / 2); doors, windows and other openings are subtracted.',
      'One square is 100 ft² of wall. The length of siding is the area to order divided by the exposure of one course.',
      'The extra for waste covers cuts at corners, openings and gable rakes and is added to every quantity to order.',
    ],
  };
}

export const ENGINES = { EVERYDAY: { hfBoardFeet, hfRoofPitch, hfDrywall, hfSiding } };
