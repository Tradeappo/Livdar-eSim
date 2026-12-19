// Family homeenergy: engine functions (owned by its builder).
//
// Energy and materials for a home: solar panels for a yearly use, insulation
// thickness for a target R-value, grout for a tiled floor, lumber and shiplap
// boards, and the savings of LED bulbs. Pure functions; inputs are validated
// here. Unit conversions are exact by definition (1 ft = 0.3048 m, 1 in =
// 2.54 cm, 1 lb = 0.45359237 kg) or from NIST SP 811 (1 ft²·h·°F/Btu =
// 0.1761102 m²·K/W). Sun hours, system losses, R per inch, grout density,
// coverage per pack and waste allowances are conventions or typical published
// values: every one is an editable input on the page.

import { EngineInputError, round } from '../../core.js';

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
// Round up, ignoring floating point noise (21.0000000001 rows is 21 rows).
const ceil = (x) => Math.ceil(round(x, 6));

const FT = 0.3048; // m
const IN = 0.0254; // m
const FT2 = FT * FT; // m² in one ft²
const FT3 = FT * FT * FT; // m³ in one ft³
const BF = 144 * IN * IN * IN; // m³ in one board foot
const LB = 0.45359237; // kg
const R_SI = 0.1761101838; // m²·K/W in one ft²·h·°F/Btu (NIST SP 811)
const SYSTEMS = ['us', 'metric'];
const PCT_MAX = 50;
const PRICE_MAX = 1e7;

// ---- Solar panels -------------------------------------------------------------

export const SUN_TABLE = [3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5];

export function heSolarPanels({
  unit = 'metric', period = 'year', usage, sunHours = 4.5, panelWatts = 400, lossesPct = 14, panelArea = 1.95, costPerWatt = 0, price = 0,
}) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(period, ['year', 'month'], 'period');
  const use = need(usage, 'usage', { exclusiveMin: true, max: 1e7 });
  const sun = need(sunHours, 'sunHours', { min: 0.5, max: 12 });
  const w = need(panelWatts, 'panelWatts', { min: 50, max: 1000 });
  const loss = need(lossesPct, 'lossesPct', { max: PCT_MAX });
  const pa = need(panelArea, 'panelArea', { exclusiveMin: true, max: 50 });
  need(costPerWatt, 'costPerWatt', { max: 1e6 });
  need(price, 'price', { max: 1e5 });
  const us = unit === 'us';
  const annual = period === 'month' ? use * 12 : use; // kWh per year
  const perKw = sun * 365 * (1 - loss / 100); // kWh a year from 1 kW of panels
  const kwNeeded = annual / perKw;
  const panels = Math.max(1, ceil((kwNeeded * 1000) / w));
  const kw = (panels * w) / 1000;
  const output = kw * perKw;
  const area = panels * pa; // m² or ft²
  const cost = costPerWatt > 0 ? kw * 1000 * costPerWatt : null;
  const savings = price > 0 ? Math.min(output, annual) * price : null;
  const au = us ? 'ft²' : 'm²';
  return {
    values: {
      panels,
      kwNeeded: { n: round(kwNeeded, 2), u: 'kW' },
      kw: { n: round(kw, 2), u: 'kW' },
      output: { n: Math.round(output), u: 'kWh a year' },
      monthly: { n: Math.round(output / 12), u: 'kWh a month' },
      daily: { n: round(output / 365, 1), u: 'kWh a day' },
      annual: { n: Math.round(annual), u: 'kWh a year' },
      coverage: round((output / annual) * 100, 1),
      perKw: { n: round(perKw, 1), u: 'kWh per kW a year' },
      roof: { n: round(area, us ? 0 : 1), u: au },
      roofAlt: us ? { n: round(area * FT2, 1), u: 'm²' } : { n: Math.round(area / FT2), u: 'ft²' },
      cost: cost === null ? null : round(cost, 2),
      savings: savings === null ? null : round(savings, 2),
      payback: cost !== null && savings !== null ? round(cost / savings, 1) : null,
      rows: SUN_TABLE.map((s) => {
        const k = s * 365 * (1 - loss / 100);
        const n = Math.max(1, ceil(((annual / k) * 1000) / w));
        return { sun: s, kwNeeded: round(annual / k, 2), panels: n, output: Math.round(((n * w) / 1000) * k) };
      }),
    },
    assumptions: [
      'Yearly output of 1 kW of panels = peak sun hours a day x 365 x (1 - system losses).',
      'Panels are rounded up to whole panels; the roof area counts the panels only, not the gaps, walkways or setbacks.',
      'Savings value the electricity the system makes up to your own yearly use at the price entered; exported power, incentives, tax rules, financing, maintenance and panel ageing are left out.',
    ],
  };
}

// ---- Insulation ---------------------------------------------------------------

// Typical R-value per inch (ft²·h·°F/Btu per inch) of common insulation
// materials: middle of the published ranges, approximations only.
export const INSULATION = {
  fiberglass: 3.2, mineralWool: 4.0, cellulose: 3.5, openCell: 3.6, closedCell: 6.5, xps: 5.0, eps: 4.0, polyiso: 6.0,
};
// RSI per metre of thickness from R per inch.
const rsiPerM = (rPerInch) => (rPerInch * R_SI) / IN;

export function heInsulation({
  unit = 'us', areaMode = 'area', area, length, height, target = 'r', rValue, uValue, existingR = 0,
  material = 'fiberglass', custom = 0, coverage, unitThickness = 0, wastePct = 5, price = 0,
}) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(areaMode, ['area', 'dims'], 'areaMode');
  oneOf(target, ['r', 'u'], 'target');
  oneOf(material, Object.keys(INSULATION), 'material');
  const us = unit === 'us';
  let a;
  if (areaMode === 'area') a = need(area, 'area', { exclusiveMin: true, max: 100000 });
  else a = need(length, 'length', { exclusiveMin: true, max: 1000 }) * need(height, 'height', { exclusiveMin: true, max: 1000 });
  const goal = target === 'r' ? need(rValue, 'rValue', { exclusiveMin: true, max: 100 }) : 1 / need(uValue, 'uValue', { exclusiveMin: true, max: 10 });
  const have = need(existingR, 'existingR', { max: 100 });
  const c = need(custom, 'custom', { max: 10 });
  const cov = need(coverage, 'coverage', { exclusiveMin: true, max: 10000 });
  const ut = need(unitThickness, 'unitThickness', { max: 1000 });
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: PRICE_MAX });
  // Custom value: R per inch in US units, conductivity λ (W/m·K) in metric.
  const rpi = c > 0 ? (us ? c : IN / (c * R_SI)) : INSULATION[material]; // R per inch
  const add = Math.max(0, goal - have); // in the system's R (US R or RSI)
  const addUs = us ? add : add / R_SI; // US R still needed
  const tM = (addUs / rpi) * IN; // thickness in metres
  const t = us ? addUs / rpi : tM * 1000; // in or mm
  const layers = add <= 0 ? 0 : ut > 0 ? ceil(t / ut) : 1;
  const units = layers * ceil((a * (1 + wastePct / 100)) / cov);
  const aM2 = us ? a * FT2 : a;
  const goalRsi = us ? goal * R_SI : goal;
  const tq = (inches) => (us ? { n: round(inches, 2), u: 'in' } : { n: round(inches * IN * 1000, 0), u: 'mm' });
  return {
    values: {
      thickness: tq(addUs / rpi),
      thicknessAlt: us ? { n: round(tM * 1000, 0), u: 'mm' } : { n: round(addUs / rpi, 2), u: 'in' },
      units,
      layers: ut > 0 ? layers : null,
      area: { n: round(a, us ? 0 : 1), u: us ? 'ft²' : 'm²' },
      volume: us ? { n: round((aM2 * tM) / FT3, 1), u: 'ft³' } : { n: round(aM2 * tM, 2), u: 'm³' },
      rUs: round(us ? goal : goal / R_SI, 1),
      rsi: round(goalRsi, 2),
      uSi: round(1 / goalRsi, 3),
      uUs: round(R_SI / goalRsi, 4),
      rPerInch: round(rpi, 2),
      lambda: round(1 / rsiPerM(rpi), 4),
      cost: price > 0 ? round(units * price, 2) : null,
      rows: Object.entries(INSULATION).map(([k, r]) => ({ material: k, rPerInch: r, lambda: round(1 / rsiPerM(r), 3), thickness: tq(addUs / r) })),
    },
    assumptions: [
      'Thickness = R-value still needed / R-value per unit of thickness of the material.',
      'R per inch values are typical published figures for each material, not the rating of a given product.',
      'The U-value shown is for the insulation layer alone; framing, air films and other layers change the U-value of the whole wall, roof or floor.',
    ],
  };
}

// ---- Grout --------------------------------------------------------------------

export function heGrout({ unit = 'metric', area, tileLength, tileWidth, tileThickness, joint, density = 1.6, wastePct = 10, bagSize }) {
  oneOf(unit, SYSTEMS, 'unit');
  const us = unit === 'us';
  const k = us ? 25.4 : 1; // mm per input unit of the tile and joint
  const a = need(area, 'area', { exclusiveMin: true, max: 100000 });
  const L = need(tileLength, 'tileLength', { exclusiveMin: true, max: 2000 }) * k;
  const W = need(tileWidth, 'tileWidth', { exclusiveMin: true, max: 2000 }) * k;
  const T = need(tileThickness, 'tileThickness', { exclusiveMin: true, max: 100 }) * k;
  const J = need(joint, 'joint', { exclusiveMin: true, max: 50 }) * k;
  const d = need(density, 'density', { min: 0.5, max: 3 });
  need(wastePct, 'wastePct', { max: PCT_MAX });
  const bag = need(bagSize, 'bagSize', { exclusiveMin: true, max: 100 }) * (us ? LB : 1); // kg
  const aM2 = us ? a * FT2 : a;
  const perMm = (L + W) / (L * W); // joint length per area, in mm per mm²
  const litresPerM2 = perMm * J * T; // dm³ per m²
  const kgPerM2 = litresPerM2 * d;
  const kg = kgPerM2 * aM2;
  const total = kg * (1 + wastePct / 100);
  const bags = ceil(total / bag);
  const jointM = perMm * 1000 * aM2; // m of joint
  const kgQ = (x) => ({ n: round(x, 2), u: 'kg' });
  return {
    values: {
      total: us ? { n: round(total / LB, 1), u: 'lb' } : kgQ(total),
      kg: round(total, 2),
      lb: round(total / LB, 1),
      bags,
      net: us ? { n: round(kg / LB, 1), u: 'lb' } : kgQ(kg),
      kgPerM2: round(kgPerM2, 3),
      lbPer100: round((kgPerM2 * FT2 * 100) / LB, 2),
      litres: round(litresPerM2 * aM2 * (1 + wastePct / 100), 2),
      jointLength: us ? { n: Math.round(jointM / FT), u: 'ft' } : { n: round(jointM, 1), u: 'm' },
      steps: [
        { step: 'jointPerArea', value: { n: round(perMm * 1000, 3), u: 'm per m²' } },
        { step: 'litresPerArea', value: { n: round(litresPerM2, 4), u: 'L per m²' } },
        { step: 'kgPerArea', value: { n: round(kgPerM2, 3), u: 'kg per m²' } },
        { step: 'area', value: { n: round(aM2, 2), u: 'm²' } },
        { step: 'net', value: kgQ(kg) },
        { step: 'withWaste', value: kgQ(total) },
        { step: 'bags', value: { n: bags, u: 'bags' } },
      ],
    },
    assumptions: [
      'Grout per m² = (tile length + tile width) / (tile length x tile width) x joint width x joint depth x density, in mm with the density in kg/dm³.',
      'The joint is filled to the full thickness of the tile; the density is that of the mixed grout as laid, a typical figure unless the product states its own.',
    ],
  };
}

// ---- Lumber -------------------------------------------------------------------

export function heLumber({
  unit = 'us', mode = 'area', length, width, courses = 1, boardWidth, thickness, gap = 0, boardLength, wastePct = 10, price = 0,
}) {
  oneOf(unit, SYSTEMS, 'unit');
  oneOf(mode, ['area', 'run'], 'mode');
  const us = unit === 'us';
  const big = us ? FT : 1; // m per ft or m
  const small = us ? IN : 0.001; // m per in or mm
  const L = need(length, 'length', { exclusiveMin: true, max: 1000 }) * big;
  const Wd = need(width, 'width', { exclusiveMin: true, max: 1000 }) * big;
  const n = count(courses, 'courses', 1, 1000);
  const bw = need(boardWidth, 'boardWidth', { exclusiveMin: true, max: 2000 }) * small;
  const t = need(thickness, 'thickness', { exclusiveMin: true, max: 600 }) * small;
  const g = need(gap, 'gap', { max: 100 }) * small;
  const bl = need(boardLength, 'boardLength', { exclusiveMin: true, max: 30 }) * big;
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: PRICE_MAX });
  const rows = mode === 'area' ? ceil((Wd + g) / (bw + g)) : n;
  const linear = rows * L; // m
  const order = linear * (1 + wastePct / 100);
  const boards = ceil(order / bl);
  const m3 = boards * t * bw * bl;
  const lq = (m) => (us ? { n: round(m / FT, 1), u: 'ft' } : { n: round(m, 2), u: 'm' });
  const area = mode === 'area' ? L * Wd : null; // m²
  return {
    values: {
      boards,
      order: lq(order),
      linear: lq(linear),
      orderAlt: us ? { n: round(order, 2), u: 'm' } : { n: round(order / FT, 1), u: 'ft' },
      rows,
      area: area === null ? null : us ? { n: round(area / FT2, 1), u: 'ft²' } : { n: round(area, 2), u: 'm²' },
      boardFeet: round(m3 / BF, 2),
      m3: round(m3, 4),
      cost: price > 0 ? round(boards * price, 2) : null,
      steps: [
        { step: mode === 'area' ? 'rowsArea' : 'rowsRun', value: { n: rows, u: 'rows' } },
        { step: 'linear', value: lq(linear) },
        { step: 'order', value: lq(order) },
        { step: 'boards', value: { n: boards, u: 'boards' } },
        { step: 'boardFeet', value: { n: round(m3 / BF, 2), u: 'board ft' } },
      ],
    },
    assumptions: [
      'Rows across an area = (width + gap) / (board width + gap), rounded up: the last row may be ripped to fit.',
      'Boards = total length x (1 + waste) / board length, rounded up; offcuts are assumed to be reused where the joints allow.',
      'Board feet and m³ use the board sizes entered, so they are the real volume of wood for actual sizes.',
    ],
  };
}

// ---- Shiplap ------------------------------------------------------------------

export function heShiplap({
  unit = 'us', wallWidth, wallHeight, walls = 1, doors = 0, doorWidth = 0, doorHeight = 0, windows = 0, windowWidth = 0, windowHeight = 0,
  boardWidth, overlap = 0, boardLength, wastePct = 10, price = 0,
}) {
  oneOf(unit, SYSTEMS, 'unit');
  const us = unit === 'us';
  const big = us ? FT : 1;
  const small = us ? IN : 0.001;
  const ww = need(wallWidth, 'wallWidth', { exclusiveMin: true, max: 200 });
  const wh = need(wallHeight, 'wallHeight', { exclusiveMin: true, max: 50 });
  const nw = count(walls, 'walls', 1, 50);
  const nd = count(doors, 'doors', 0, 20);
  const dw = need(doorWidth, 'doorWidth', { max: 50 });
  const dh = need(doorHeight, 'doorHeight', { max: 50 });
  const nwin = count(windows, 'windows', 0, 50);
  const xw = need(windowWidth, 'windowWidth', { max: 50 });
  const xh = need(windowHeight, 'windowHeight', { max: 50 });
  const bw = need(boardWidth, 'boardWidth', { exclusiveMin: true, max: 1000 });
  const ov = need(overlap, 'overlap', { max: 100 });
  const bl = need(boardLength, 'boardLength', { exclusiveMin: true, max: 30 });
  need(wastePct, 'wastePct', { max: PCT_MAX });
  need(price, 'price', { max: PRICE_MAX });
  if (ov >= bw) throw new EngineInputError('above_max', 'overlap');
  const gross = nw * ww * wh; // ft² or m²
  const doorArea = nd * dw * dh;
  const openings = doorArea + nwin * xw * xh;
  // Name the field, in form order, whose openings take the total past the walls.
  if (openings >= gross) throw new EngineInputError('above_max', doorArea >= gross ? 'doors' : 'windows');
  const net = gross - openings;
  const exposed = (bw - ov) * small; // m
  const netM2 = net * big * big;
  const linear = netM2 / exposed; // m
  const order = linear * (1 + wastePct / 100);
  const boards = ceil(order / (bl * big));
  const rowsPerWall = ceil((wh * big) / exposed);
  const lq = (m) => (us ? { n: round(m / FT, 1), u: 'ft' } : { n: round(m, 2), u: 'm' });
  const aq = (x) => ({ n: round(x, us ? 1 : 2), u: us ? 'ft²' : 'm²' });
  return {
    values: {
      boards,
      order: lq(order),
      linear: lq(linear),
      orderAlt: us ? { n: round(order, 2), u: 'm' } : { n: round(order / FT, 1), u: 'ft' },
      net: aq(net),
      netAlt: us ? { n: round(netM2, 2), u: 'm²' } : { n: round(net / FT2, 1), u: 'ft²' },
      gross: aq(gross),
      openings: openings > 0 ? aq(openings) : null,
      exposed: us ? { n: round(bw - ov, 3), u: 'in' } : { n: round(bw - ov, 1), u: 'mm' },
      rowsPerWall,
      cost: price > 0 ? round(boards * price, 2) : null,
      steps: [
        { step: 'gross', value: aq(gross) },
        { step: 'openings', value: aq(openings) },
        { step: 'net', value: aq(net) },
        { step: 'exposed', value: us ? { n: round(bw - ov, 3), u: 'in' } : { n: round(bw - ov, 1), u: 'mm' } },
        { step: 'linear', value: lq(linear) },
        { step: 'order', value: lq(order) },
        { step: 'boards', value: { n: boards, u: 'boards' } },
      ],
    },
    assumptions: [
      'Walls are rectangles; doors and windows are subtracted as rectangles.',
      'Each course covers the exposed face only: the board width less the overlap of the shiplap joint.',
      'Boards = net area / exposed face x (1 + waste) / board length, rounded up.',
    ],
  };
}

// ---- LED savings --------------------------------------------------------------

export const LED_PERIODS = ['day', 'month', 'year', 'tenYears'];

export function heLedSavings({ bulbs, oldWatts, ledWatts, hours, days = 365, price = 0, ledCost = 0, gridFactor = 0 }) {
  const n = count(bulbs, 'bulbs', 1, 10000);
  const ow = need(oldWatts, 'oldWatts', { exclusiveMin: true, max: 2000 });
  const lw = need(ledWatts, 'ledWatts', { exclusiveMin: true, max: 2000 });
  const h = need(hours, 'hours', { exclusiveMin: true, max: 24 });
  const dy = count(days, 'days', 1, 366);
  const p = need(price, 'price', { max: 1e5 });
  const lc = need(ledCost, 'ledCost', { max: PRICE_MAX });
  const gf = need(gridFactor, 'gridFactor', { max: 2 });
  if (lw >= ow) throw new EngineInputError('above_max', 'ledWatts');
  const oldKwh = (n * ow * h * dy) / 1000; // a year
  const ledKwh = (n * lw * h * dy) / 1000;
  const saved = oldKwh - ledKwh;
  const moneySaved = p > 0 ? saved * p : null;
  const outlay = n * lc;
  const per = { day: 1 / dy, month: 1 / 12, year: 1, tenYears: 10 };
  return {
    values: {
      saved: { n: round(saved, 1), u: 'kWh a year' },
      moneySaved: moneySaved === null ? null : round(moneySaved, 2),
      oldKwh: { n: round(oldKwh, 1), u: 'kWh a year' },
      ledKwh: { n: round(ledKwh, 1), u: 'kWh a year' },
      pct: round(((ow - lw) / ow) * 100, 1),
      oldCost: p > 0 ? round(oldKwh * p, 2) : null,
      ledCostYear: p > 0 ? round(ledKwh * p, 2) : null,
      outlay: lc > 0 ? round(outlay, 2) : null,
      paybackMonths: lc > 0 && p > 0 ? round((outlay / moneySaved) * 12, 1) : null,
      tenYearNet: lc > 0 && p > 0 ? round(moneySaved * 10 - outlay, 2) : null,
      co2: gf > 0 ? round(saved * gf, 1) : null,
      rows: LED_PERIODS.map((k) => ({
        period: k,
        oldKwh: round(oldKwh * per[k], 2),
        ledKwh: round(ledKwh * per[k], 2),
        saved: round(saved * per[k], 2),
        money: p > 0 ? round(saved * per[k] * p, 2) : null,
      })),
    },
    assumptions: [
      'Energy = bulbs x watts x hours a day x days a year / 1,000, in kWh; the saving is the difference between the old bulbs and the LEDs.',
      'The price per kWh is held constant; standing charges do not change with the bulbs and are left out.',
      'Payback counts the price of the LED bulbs only, not fittings, installation or the longer life of LEDs.',
    ],
  };
}

export const ENGINES = { EVERYDAY: { heSolarPanels, heInsulation, heGrout, heLumber, heShiplap, heLedSavings } };
