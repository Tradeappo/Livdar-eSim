// Family j4home: engine functions (owned by its builder).
//
// Home, craft, kitchen and party measurements: pizza and taco bar quantities,
// sourdough baker's percentages, beer priming sugar, plant spacing, quilt
// size and backing, quilt binding, tablecloth and rug sizes, wainscoting
// panels, recessed lighting by the lumen method, TV mounting height and
// viewing distance, and shoelace length. Pure functions; every input is
// checked here. Every rate, amount per person and material value is the
// reader's input; constants are SI definitions or cited standards.

import { EngineInputError } from '../../core.js';
import { figure } from '../../figure.js';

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
const qty = (n, u) => (u ? { n: Object.is(n, -0) ? 0 : n, u } : { n: Object.is(n, -0) ? 0 : n });
// Round up, ignoring floating point noise just above a whole number (36.000000001 stays 36).
const ceil = (x) => Math.ceil(x - 1e-9);
// Drops binary noise from a value that is a whole number of steps (0.6000000000000001 is 0.6).
const tidy = (x) => Math.round(x * 1e9) / 1e9;

// Exact conversion factors (NIST SP 811, Appendix B).
export const J4H_IN_CM = 2.54;
export const J4H_FT_M = 0.3048;
export const J4H_OZ_G = 28.349523125;
export const J4H_LB_KG = 0.45359237;
export const J4H_GAL_L = 3.785411784;

// ---- 1. Pizza party --------------------------------------------------------------

export function hkPizzaParty({ people, slices, perPizza, extraPct = 0, unit = 'in', diameter }) {
  need(people, 'people', { min: 1, max: 10000, int: true });
  need(slices, 'slices', { min: 0.5, max: 20 });
  need(perPizza, 'perPizza', { min: 2, max: 24, int: true });
  need(extraPct, 'extraPct', { min: 0, max: 100 });
  pick(unit, ['in', 'cm'], 'unit');
  need(diameter, 'diameter', { min: 5, max: 100 });
  const wanted = people * slices * (1 + extraPct / 100);
  const pizzas = ceil(wanted / perPizza);
  const ordered = pizzas * perPizza;
  const area = Math.PI * (diameter / 2) ** 2;
  const u2 = unit === 'in' ? 'in²' : 'cm²';
  return {
    values: {
      pizzas, slicesWanted: qty(wanted), slicesOrdered: ordered, leftover: qty(ordered - wanted),
      areaEach: qty(area, u2), areaTotal: qty(area * pizzas, u2), areaPerPerson: qty((area * pizzas) / people, u2),
      perPerson: qty(ordered / people),
    },
    assumptions: ['Every pizza is cut into the same number of slices; the extra share is added before rounding up to whole pizzas.'],
  };
}

// ---- 2. Taco bar -----------------------------------------------------------------

export function hkTacoBar({ guests, tacos, extraPct = 0, unit = 'us', meat, cheese, toppings, lossPct, packSize }) {
  need(guests, 'guests', { min: 1, max: 10000, int: true });
  need(tacos, 'tacos', { min: 1, max: 10 });
  need(extraPct, 'extraPct', { min: 0, max: 50 });
  pick(unit, ['us', 'metric'], 'unit');
  need(meat, 'meat', { min: 0, max: 500 });
  need(cheese, 'cheese', { min: 0, max: 500 });
  need(toppings, 'toppings', { min: 0, max: 500 });
  need(lossPct, 'lossPct', { min: 0, max: 60 });
  need(packSize, 'packSize', { min: 1, max: 100, int: true });
  const count = guests * tacos * (1 + extraPct / 100);
  const tortillas = ceil(count);
  const packs = ceil(tortillas / packSize);
  // Per taco amounts are ounces (us) or grams (metric); totals in pounds or kilograms.
  const big = (x) => (unit === 'us' ? qty((x * tortillas) / 16, 'lb') : qty((x * tortillas) / 1000, 'kg'));
  const cooked = big(meat);
  const raw = qty(cooked.n / (1 - lossPct / 100), cooked.u);
  return {
    values: {
      tortillas, packs, tacos: qty(count), cookedMeat: cooked, rawMeat: raw, cheese: big(cheese), toppings: big(toppings),
      perGuest: qty(tortillas / guests),
    },
    assumptions: ['Amounts are per taco and multiplied by the tortillas, extra included. Raw meat = cooked meat / (1 - cooking loss).'],
  };
}

// ---- 3. Sourdough ----------------------------------------------------------------

export function hkSourdough({ basis = 'dough', dough, flour, hydration, starterPct, starterHydration, saltPct }) {
  pick(basis, ['dough', 'flour'], 'basis');
  if (basis === 'dough') need(dough, 'dough', { min: 100, max: 20000 });
  else need(flour, 'flour', { min: 50, max: 10000 });
  need(hydration, 'hydration', { min: 50, max: 120 });
  need(starterPct, 'starterPct', { min: 0, max: 100 });
  need(starterHydration, 'starterHydration', { min: 50, max: 200 });
  need(saltPct, 'saltPct', { min: 0, max: 5 });
  const h = hydration / 100; const s = saltPct / 100; const p = starterPct / 100; const sh = starterHydration / 100;
  const totalFlour = basis === 'dough' ? dough / (1 + h + s) : flour;
  const totalWater = totalFlour * h;
  const salt = totalFlour * s;
  const starter = totalFlour * p;
  const starterFlour = starter / (1 + sh);
  const starterWater = starter - starterFlour;
  const addFlour = totalFlour - starterFlour;
  const addWater = totalWater - starterWater;
  if (addWater < -1e-9) throw err('above_max', 'starterPct');
  const g = (x) => qty(x, 'g');
  return {
    values: {
      addFlour: g(addFlour), addWater: g(Math.max(0, addWater)), starter: g(starter), salt: g(salt),
      totalFlour: g(totalFlour), totalWater: g(totalWater), totalDough: g(totalFlour + totalWater + salt),
      starterFlour: g(starterFlour), starterWater: g(starterWater), prefermented: qty((starterFlour / totalFlour) * 100, '%'),
    },
    assumptions: ['Baker\'s percentages of the total flour, the flour in the starter included; the starter is flour and water only.'],
  };
}

// ---- 4. Priming sugar ------------------------------------------------------------

// Henry's law constant of CO2 in water at 298.15 K and its temperature
// dependence (NIST Chemistry WebBook, compilation by R. Sander): 0.034 mol/(kg bar), 2400 K.
export const J4H_KH_CO2 = 0.034;
export const J4H_KH_DT = 2400;
// Molar volume of an ideal gas at 0 °C and 1 atm (CODATA): one "volume" of CO2 is 1 L of gas per L of beer.
export const J4H_MOLAR_VOLUME = 22.414;
// Molar masses from IUPAC standard atomic weights (C 12.011, H 1.008, O 15.999).
export const J4H_MOLAR = { co2: 44.009, sucrose: 342.297, glucose: 180.156, dextrose: 198.171 };
// Moles of CO2 from one mole of sugar fully fermented: C12H22O11 + H2O gives 4 CO2, C6H12O6 gives 2 CO2.
const CO2_PER_MOL = { sucrose: 4, glucose: 2, dextrose: 2 };

export function j4hResidualCo2(tempC) {
  const T = tempC + 273.15;
  const kH = J4H_KH_CO2 * Math.exp(J4H_KH_DT * (1 / T - 1 / 298.15)); // mol/(kg bar)
  return kH * 1.01325 * J4H_MOLAR_VOLUME; // volumes at 1 atm, 1 kg of beer taken as 1 L
}

export function hkPrimingSugar({ volume, volUnit = 'L', tempUnit = 'C', tempC, tempF, target, sugar = 'sucrose' }) {
  need(volume, 'volume', { min: 0.5, max: 1000 });
  pick(volUnit, ['L', 'gal'], 'volUnit');
  pick(tempUnit, ['C', 'F'], 'tempUnit');
  if (tempUnit === 'C') need(tempC, 'tempC', { min: 0, max: 30 });
  else need(tempF, 'tempF', { min: 32, max: 86 });
  need(target, 'target', { min: 1, max: 4.5 });
  pick(sugar, ['sucrose', 'dextrose', 'glucose'], 'sugar');
  const t = tempUnit === 'C' ? tempC : (tempF - 32) * 5 / 9;
  const litres = volUnit === 'L' ? volume : volume * J4H_GAL_L;
  const residual = j4hResidualCo2(t);
  const add = target - residual;
  if (add <= 0) throw err('below_min', 'target');
  const molPerL = add / J4H_MOLAR_VOLUME;
  const gPerL = (kind) => (molPerL / CO2_PER_MOL[kind]) * J4H_MOLAR[kind];
  const grams = (kind) => gPerL(kind) * litres;
  return {
    values: {
      grams: qty(grams(sugar), 'g'), ounces: qty(grams(sugar) / J4H_OZ_G, 'oz'), perLitre: qty(gPerL(sugar), 'g/L'),
      residual: qty(residual, 'vol'), toAdd: qty(add, 'vol'), co2: qty(molPerL * J4H_MOLAR.co2, 'g/L'),
      sucrose: qty(grams('sucrose'), 'g'), dextrose: qty(grams('dextrose'), 'g'), glucose: qty(grams('glucose'), 'g'),
      litres: qty(litres, 'L'),
    },
    assumptions: ['The beer still holds the CO2 that dissolves at 1 atm at its warmest temperature after fermentation; the sugar ferments out completely.'],
  };
}

// ---- 5. Plant spacing ------------------------------------------------------------

export function hkPlantSpacing({ unit = 'us', length, width, spacing, rowSpacing }) {
  pick(unit, ['us', 'metric'], 'unit');
  need(length, 'length', { min: 0.1, max: 1000 });
  need(width, 'width', { min: 0.1, max: 1000 });
  need(spacing, 'spacing', { min: 1, max: 500 });
  need(rowSpacing, 'rowSpacing', { min: 1, max: 500 });
  // Bed in ft (us) or m (metric); spacing in in or cm.
  const small = unit === 'us' ? 12 : 100;
  const area = length * width * small * small;
  const square = spacing * spacing;
  const triangle = spacing * spacing * Math.sqrt(3) / 2;
  const rows = spacing * rowSpacing;
  const bigU = unit === 'us' ? 'ft²' : 'm²';
  const per = (each) => qty((small * small) / each, `/${bigU.slice(0, -1)}²`);
  return {
    values: {
      square: ceil(area / square), triangle: ceil(area / triangle), rows: ceil(area / rows),
      area: qty(length * width, bigU), squareDensity: per(square), triangleDensity: per(triangle), rowsDensity: per(rows),
      perPlant: qty(square, unit === 'us' ? 'in²' : 'cm²'),
    },
    assumptions: ['Plants per area = bed area / area each plant takes: s² on a square grid, s² x √3 / 2 when rows are offset (triangular), in-row spacing x row spacing in rows. Rounded up.'],
  };
}

// ---- 6. Quilt size and backing ---------------------------------------------------

export function hkQuilt({ unit = 'in', across, down, block, sashing, border, overhang, fabricWidth }) {
  pick(unit, ['in', 'cm'], 'unit');
  need(across, 'across', { min: 1, max: 50, int: true });
  need(down, 'down', { min: 1, max: 50, int: true });
  need(block, 'block', { min: 1, max: 200 });
  need(sashing, 'sashing', { min: 0, max: 50 });
  need(border, 'border', { min: 0, max: 100 });
  need(overhang, 'overhang', { min: 0, max: 50 });
  need(fabricWidth, 'fabricWidth', { min: 20, max: 300 });
  const width = across * block + (across - 1) * sashing + 2 * border;
  const length = down * block + (down - 1) * sashing + 2 * border;
  const bw = width + 2 * overhang; const bl = length + 2 * overhang;
  const vertical = { panels: ceil(bw / fabricWidth), each: bl };
  const horizontal = { panels: ceil(bl / fabricWidth), each: bw };
  const use = vertical.panels * vertical.each <= horizontal.panels * horizontal.each ? 'vertical' : 'horizontal';
  const best = use === 'vertical' ? vertical : horizontal;
  const total = best.panels * best.each;
  const big = unit === 'in' ? 36 : 100; const bigU = unit === 'in' ? 'yd' : 'm';
  const step = unit === 'in' ? 1 / 8 : 0.1;
  const fabric = total / big;
  return {
    values: {
      buy: qty(tidy(ceil(fabric / step) * step), bigU), fabric: qty(fabric, bigU), width: qty(width, unit), length: qty(length, unit),
      backingWidth: qty(bw, unit), backingLength: qty(bl, unit), panels: best.panels, seams: best.panels > 1 ? use : 'none',
      perimeter: qty(2 * (width + length), unit), blocks: across * down,
    },
    assumptions: ['Sashing runs between the blocks only; the border goes all round. The backing is pieced from full width panels in the direction that uses less fabric.'],
  };
}

// ---- 7. Quilt binding ------------------------------------------------------------

export function hkQuiltBinding({ unit = 'in', width, length, stripWidth, fabricWidth, extra }) {
  pick(unit, ['in', 'cm'], 'unit');
  need(width, 'width', { min: 1, max: 1000 });
  need(length, 'length', { min: 1, max: 1000 });
  need(stripWidth, 'stripWidth', { min: 0.5, max: 20 });
  need(fabricWidth, 'fabricWidth', { min: 20, max: 300 });
  need(extra, 'extra', { min: 0, max: 200 });
  const perimeter = 2 * (width + length);
  const needed = perimeter + extra;
  const strips = ceil(needed / fabricWidth);
  const cut = strips * stripWidth;
  const big = unit === 'in' ? 36 : 100; const bigU = unit === 'in' ? 'yd' : 'm';
  const step = unit === 'in' ? 1 / 8 : 0.1;
  return {
    values: {
      strips, buy: qty(tidy(ceil(cut / big / step) * step), bigU), fabric: qty(cut / big, bigU), cut: qty(cut, unit),
      perimeter: qty(perimeter, unit), needed: qty(needed, unit), joined: qty(strips * fabricWidth, unit), spare: qty(strips * fabricWidth - needed, unit),
    },
    assumptions: ['Straight grain strips cut across the full fabric width and joined end to end; the extra length covers the joining seams, the corners and the final join.'],
  };
}

// ---- 8. Tablecloth size ----------------------------------------------------------

export function hkTablecloth({ shape = 'rect', unit = 'in', length, width, diameter, drop }) {
  pick(shape, ['rect', 'oval', 'round'], 'shape');
  pick(unit, ['in', 'cm'], 'unit');
  if (shape === 'round') need(diameter, 'diameter', { min: 10, max: 600 });
  else { need(length, 'length', { min: 10, max: 600 }); need(width, 'width', { min: 10, max: 600 }); }
  need(drop, 'drop', { min: 0, max: 100 });
  const round = shape === 'round';
  const L = (round ? diameter : length) + 2 * drop;
  const W = (round ? diameter : width) + 2 * drop;
  const other = unit === 'in' ? 'cm' : 'in';
  const conv = (x) => (unit === 'in' ? x * J4H_IN_CM : x / J4H_IN_CM);
  const area = round ? Math.PI * (L / 2) ** 2 : shape === 'oval' ? Math.PI * (L / 2) * (W / 2) : L * W;
  return {
    values: {
      clothLength: qty(L, unit), clothWidth: qty(W, unit), otherLength: qty(conv(L), other), otherWidth: qty(conv(W), other),
      area: unit === 'in' ? qty(area / 144, 'ft²') : qty(area / 10000, 'm²'), dropEach: qty(drop, unit),
    },
    assumptions: ['The cloth hangs the same drop on every side; a round table takes a round cloth of the table diameter plus two drops.'],
  };
}

// ---- 9. Rug size -----------------------------------------------------------------

export function hkRugSize({ mode = 'room', unit = 'ft', length, width, border, chairSpace }) {
  pick(mode, ['room', 'table'], 'mode');
  pick(unit, ['ft', 'm'], 'unit');
  need(length, 'length', { min: 0.5, max: 100 });
  need(width, 'width', { min: 0.5, max: 100 });
  if (mode === 'room') need(border, 'border', { min: 0, max: 10 });
  else need(chairSpace, 'chairSpace', { min: 0, max: 10 });
  const add = mode === 'room' ? -2 * border : 2 * chairSpace;
  const a = length + add; const b = width + add;
  if (a <= 0 || b <= 0) throw err('above_max', 'border');
  const long = Math.max(a, b); const short = Math.min(a, b);
  const other = unit === 'ft' ? 'm' : 'ft';
  const conv = (x) => (unit === 'ft' ? x * J4H_FT_M : x / J4H_FT_M);
  return {
    values: {
      rugLength: qty(long, unit), rugWidth: qty(short, unit), otherLength: qty(conv(long), other), otherWidth: qty(conv(short), other),
      area: qty(long * short, `${unit}²`), share: mode === 'room' ? qty((a * b * 100) / (length * width), '%') : null,
    },
    assumptions: [mode === 'room' ? 'The rug leaves the same bare floor on every side.' : 'The rug reaches the same distance beyond every edge of the table, so chairs stay on it when pulled out.'],
  };
}

// ---- 10. Wainscoting -------------------------------------------------------------

export function hkWainscoting({ unit = 'in', wall, height, stile, panel }) {
  pick(unit, ['in', 'cm'], 'unit');
  need(wall, 'wall', { min: 10, max: 10000 });
  need(height, 'height', { min: 5, max: 500 });
  need(stile, 'stile', { min: 0, max: 50 });
  need(panel, 'panel', { min: 1, max: 500 });
  const n = Math.max(1, Math.round((wall - stile) / (panel + stile)));
  const panelWidth = (wall - (n + 1) * stile) / n;
  if (panelWidth <= 0) throw err('above_max', 'stile');
  const toBig = unit === 'in' ? (x) => x / 12 : (x) => x / 100;
  const big = unit === 'in' ? 'ft' : 'm';
  return {
    values: {
      panels: n, panelWidth: qty(panelWidth, unit), stiles: n + 1, centres: qty(panelWidth + stile, unit),
      area: qty(toBig(wall) * toBig(height), `${big}²`), rails: qty(2 * toBig(wall), big), stileLength: qty(toBig(height) * (n + 1), big),
      difference: qty(panelWidth - panel, unit),
    },
    assumptions: ['Equal panels with a stile at each end and between every two panels; the panel count is the one closest to your target width.'],
  };
}

// ---- 11. Recessed lighting -------------------------------------------------------

// The grid with the fewest lights at least n whose spacing along the room and across it are closest.
export function j4hGrid(n, L, W) {
  let best = null;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const sl = L / cols; const sw = W / rows;
    const ratio = Math.max(sl, sw) / Math.min(sl, sw);
    const count = rows * cols;
    if (!best || ratio < best.ratio - 1e-9 || (Math.abs(ratio - best.ratio) <= 1e-9 && count < best.count)) best = { rows, cols, count, ratio, sl, sw };
  }
  return best;
}

export function hkRecessedLighting({ unit = 'metric', length, width, target, lumens, utilisation }) {
  pick(unit, ['metric', 'us'], 'unit');
  need(length, 'length', { min: 0.5, max: 200 });
  need(width, 'width', { min: 0.5, max: 200 });
  need(target, 'target', { min: 1, max: 2000 });
  need(lumens, 'lumens', { min: 50, max: 20000 });
  need(utilisation, 'utilisation', { min: 10, max: 100 });
  const area = length * width;
  const needed = (area * target) / (utilisation / 100);
  const n = Math.max(1, ceil(needed / lumens));
  if (n > 400) throw err('below_min', 'lumens');
  const g = j4hGrid(n, length, width);
  const lu = unit === 'metric' ? 'm' : 'ft'; const iu = unit === 'metric' ? 'lx' : 'fc';
  return {
    values: {
      fixtures: n, gridFixtures: g.count, rows: g.rows, cols: g.cols, spacingLength: qty(g.sl, lu), spacingWidth: qty(g.sw, lu),
      wallLength: qty(g.sl / 2, lu), wallWidth: qty(g.sw / 2, lu), lumensNeeded: qty(needed, 'lm'),
      achieved: qty((g.count * lumens * (utilisation / 100)) / area, iu), area: qty(area, `${lu}²`),
      figure: j4hLightPlan(length, width, g, lu),
    },
    assumptions: ['Lumen method: lamp lumens = area x target illuminance / share of light that reaches the work plane. Lights on an even grid, half a spacing from the walls.'],
  };
}

// The ceiling plan (output.figure), to scale: the room with the length along
// x and the width along y, the grid lines through every row and column of
// lights, and the lights. Dimensions outside the room: the spacing between
// the first two lights of a row (below) and of a column (left), and the half
// spacing from the last light to the far end wall (above) and side wall
// (right).
function j4hLightPlan(L, W, g, lu) {
  const v = (x) => ({ value: { n: x, u: lu }, format: 'qty' });
  const xs = Array.from({ length: g.cols }, (_, i) => g.sl / 2 + i * g.sl);
  const ys = Array.from({ length: g.rows }, (_, j) => g.sw / 2 + j * g.sw);
  const dim = (from, to, offset, word, x) => ({ type: 'dim', from, to, offset, label: { word, join: 'line', ...v(x) } });
  return figure({
    shapes: [
      ...xs.map((x) => ({ type: 'line', from: [x, 0], to: [x, W], style: 'guide' })),
      ...ys.map((y) => ({ type: 'line', from: [0, y], to: [L, y], style: 'guide' })),
      { type: 'rect', at: [0, 0], w: L, h: W, style: 'outline' },
      // Dots a little smaller in a dense grid, so that they stay apart.
      { type: 'dots', points: ys.flatMap((y) => xs.map((x) => [x, y])), size: Math.min(3.5, 0.22 * Math.min(160 / g.cols, 120 / g.rows)), style: 'solidAccent' },
      ...(g.cols > 1 ? [dim([xs[0], 0], [xs[1], 0], -12, 'spacing', g.sl)] : []),
      ...(g.rows > 1 ? [dim([0, ys[0]], [0, ys[1]], 12, 'spacing', g.sw)] : []),
      dim([xs[g.cols - 1], W], [L, W], 12, 'wall', g.sl / 2),
      dim([L, ys[g.rows - 1]], [L, W], -12, 'wall', g.sw / 2),
    ],
    note: 'toScale',
    aria: [
      { word: 'lights', value: g.count, format: 'int' }, { word: 'rows', value: g.rows, format: 'int' }, { word: 'perRow', value: g.cols, format: 'int' },
      { word: 'spacingL', ...v(g.sl) }, { word: 'spacingW', ...v(g.sw) }, { word: 'wallL', ...v(g.sl / 2) }, { word: 'wallW', ...v(g.sw / 2) },
    ],
  });
}

// ---- 12. TV mounting height ------------------------------------------------------

export const J4H_ASPECTS = { '16:9': [16, 9], '21:9': [64, 27], '4:3': [4, 3] };
const screen = (diagonal, aspect) => {
  const [w, h] = J4H_ASPECTS[aspect];
  const d = Math.hypot(w, h);
  return { w: (diagonal * w) / d, h: (diagonal * h) / d };
};

export function hkTvMountHeight({ diagonal, aspect = '16:9', unit = 'in', eyeHeight }) {
  need(diagonal, 'diagonal', { min: 10, max: 120 });
  pick(aspect, Object.keys(J4H_ASPECTS), 'aspect');
  pick(unit, ['in', 'cm'], 'unit');
  need(eyeHeight, 'eyeHeight', { min: 20, max: 250 });
  const s = screen(diagonal, aspect); // inches
  const k = unit === 'in' ? 1 : J4H_IN_CM;
  const h = s.h * k; const w = s.w * k;
  const bottom = eyeHeight - h / 2;
  if (bottom < 0) throw err('below_min', 'eyeHeight');
  return {
    values: {
      centre: qty(eyeHeight, unit), bottom: qty(bottom, unit), top: qty(eyeHeight + h / 2, unit),
      screenHeight: qty(h, unit), screenWidth: qty(w, unit),
      centreOther: unit === 'in' ? qty(eyeHeight * J4H_IN_CM, 'cm') : qty(eyeHeight / J4H_IN_CM, 'in'),
    },
    assumptions: ['The middle of the picture is at the seated eye height you entered; edges are measured from the floor to the picture, not to the TV frame.'],
  };
}

// ---- 13. TV viewing distance -----------------------------------------------------

export const J4H_RES = { 1080: 1920, 2160: 3840, 4320: 7680 };
// One arcminute of visual angle per pixel, the resolving power of 20/20 (6/6) vision.
const ARCMIN = Math.tan(Math.PI / (180 * 60));
const fromAngle = (deg) => 1 / (2 * Math.tan((deg * Math.PI) / 360)); // distance / screen width

export function hkTvDistance({ mode = 'distance', diagonal, distance, dUnit = 'ft', aspect = '16:9', resolution = '2160' }) {
  pick(mode, ['distance', 'size'], 'mode');
  if (mode === 'distance') need(diagonal, 'diagonal', { min: 10, max: 150 });
  else need(distance, 'distance', { min: 1, max: 50 });
  pick(dUnit, ['ft', 'm'], 'dUnit');
  pick(aspect, Object.keys(J4H_ASPECTS), 'aspect');
  pick(resolution, Object.keys(J4H_RES), 'resolution');
  const [aw, ah] = J4H_ASPECTS[aspect];
  const widthPerDiag = aw / Math.hypot(aw, ah);
  const px = J4H_RES[resolution] * (aspect === '21:9' ? 4 / 3 : aspect === '4:3' ? 3 / 4 : 1);
  const toUnit = (inches) => (dUnit === 'ft' ? qty(inches / 12, 'ft') : qty((inches * J4H_IN_CM) / 100, 'm'));
  if (mode === 'distance') {
    const w = diagonal * widthPerDiag;
    return {
      values: {
        smpte: toUnit(w * fromAngle(30)), thx: toUnit(w * fromAngle(40)), pixel: toUnit(w / px / ARCMIN),
        width: qty(w, 'in'), widthCm: qty(w * J4H_IN_CM, 'cm'), height: qty((diagonal * ah) / Math.hypot(aw, ah), 'in'),
      },
      assumptions: ['Distances from your eyes to the screen. 30° and 40° are the horizontal angles the picture fills.'],
    };
  }
  const dIn = dUnit === 'ft' ? distance * 12 : (distance * 100) / J4H_IN_CM;
  const diagFor = (w) => qty(w / widthPerDiag, 'in');
  const w30 = dIn / fromAngle(30);
  return {
    values: {
      smpte: diagFor(w30), thx: diagFor(dIn / fromAngle(40)), pixel: diagFor(dIn * ARCMIN * px),
      width: qty(w30, 'in'), widthCm: qty(w30 * J4H_IN_CM, 'cm'), height: qty((w30 / widthPerDiag) * (ah / Math.hypot(aw, ah)), 'in'),
    },
    assumptions: ['Screen diagonals in inches for your seat distance; the pixel limit is the largest screen at which 20/20 vision cannot pick out single pixels.'],
  };
}

// ---- 14. Shoelace length ---------------------------------------------------------

// Ian Fieggen, Ian's Shoelace Site, shoelace length formulas: P pairs of
// eyelets, H horizontal and V vertical spacing, L length of each end.
export function j4hLace(method, P, H, V, L) {
  const d1 = Math.hypot(H, V); const d2 = Math.hypot(H, 2 * V);
  if (method === 'criss') return (H + d1 * (P - 1) + L) * 2;
  if (method === 'bar') return (H * Math.floor((P + 1) / 2) + V * (P - 1) + L) * 2;
  return H * P + (d1 + L) * 2 + d2 * (P - 2);
}

export function hkShoelace({ unit = 'mm', pairs, h, v, end, method = 'criss' }) {
  pick(unit, ['mm', 'in'], 'unit');
  need(pairs, 'pairs', { min: 2, max: 12, int: true });
  need(h, 'h', { min: 0.2, max: 200 });
  need(v, 'v', { min: 0.1, max: 100 });
  need(end, 'end', { min: 0, max: 600 });
  pick(method, ['criss', 'bar', 'european'], 'method');
  const len = (m) => j4hLace(m, pairs, h, v, end);
  const other = (x) => (unit === 'mm' ? qty(x / 25.4, 'in') : qty(x * 2.54, 'cm'));
  const main = len(method);
  return {
    values: {
      length: qty(main, unit), other: other(main), criss: qty(len('criss'), unit), bar: qty(len('bar'), unit), european: qty(len('european'), unit),
      ends: qty(2 * end, unit), throughEyelets: qty(main - 2 * end, unit),
    },
    assumptions: ['Spacings measured between eyelet centres with the shoe tight on the foot; each end is the length from the middle of the knot to the tip.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    hkPizzaParty, hkTacoBar, hkSourdough, hkPrimingSugar, hkPlantSpacing, hkQuilt, hkQuiltBinding, hkTablecloth, hkRugSize, hkWainscoting,
    hkRecessedLighting, hkTvMountHeight, hkTvDistance, hkShoelace,
  },
};
