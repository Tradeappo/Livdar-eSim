// Family k2home: engine functions (owned by its builder).
//
// Home, garden, farm, kitchen, party and craft measurements: field work rate
// in acres or hectares per hour, garden pond volume and liner, archery draw
// length, cake pricing, toilet paper supply, popcorn for a crowd, fishing reel
// line capacity, horse round pens, sealant cartridges, barbecue quantities,
// diaper supply and cost, bean bag filling, egg boiling time, coverage rates
// in gallons per square foot, and half square triangles for quilts. Pure
// functions; every input is checked here. Prices, amounts per person and
// supply rates are the reader's inputs; constants are SI definitions, exact
// unit conversions or cited formulas.

import { EngineInputError } from '../../core.js';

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
// Round up, ignoring floating point noise just above a whole number.
const ceil = (x) => Math.ceil(x - 1e-9);

// Exact conversion factors (NIST SP 811, Appendix B).
export const K2H_FT_M = 0.3048;
export const K2H_IN_CM = 2.54;
export const K2H_YD_M = 0.9144;
export const K2H_GAL_L = 3.785411784; // US gallon = 231 in³
export const K2H_GAL_IN3 = 231;
export const K2H_OZ_G = 28.349523125;
export const K2H_LB_KG = 0.45359237;
export const K2H_FLOZ_ML = 29.5735295625; // US fluid ounce = 1/128 US gallon
export const K2H_CUP_ML = 236.5882365; // US cup = 8 US fl oz
export const K2H_ACRE_HA = 0.40468564224; // 43,560 ft²
export const K2H_FT3_L = 28.316846592;

// ---- 1. Acres per hour (field capacity) -----------------------------------------

// ASABE EP496: effective field capacity C = S x W x E / 8.25 in acres per hour
// with S in mph and W in feet (8.25 = 43,560 ft² per acre / 5,280 ft per mile);
// in metric C = S x W x E / 10 in hectares per hour with S in km/h and W in m.
export function khAcresPerHour({ unit = 'us', speed, width, efficiency, area }) {
  pick(unit, ['us', 'metric'], 'unit');
  need(speed, 'speed', { exclusiveMin: 0, max: 50 });
  need(width, 'width', { exclusiveMin: 0, max: 200 });
  need(efficiency, 'efficiency', { exclusiveMin: 0, max: 100 });
  need(area, 'area', { min: 0, max: 1e6 });
  const k = unit === 'us' ? 8.25 : 10;
  const theoretical = (speed * width) / k;
  const rate = theoretical * (efficiency / 100);
  const u = unit === 'us' ? 'ac/h' : 'ha/h';
  const other = unit === 'us' ? qty(rate * K2H_ACRE_HA, 'ha/h') : qty(rate / K2H_ACRE_HA, 'ac/h');
  const hours = area / rate;
  return {
    values: {
      rate: qty(rate, u), theoretical: qty(theoretical, u), other, hours: qty(hours, 'h'),
      perDay: qty(rate * 8, unit === 'us' ? 'ac' : 'ha'), lost: qty(theoretical - rate, u),
    },
    assumptions: ['Effective field capacity = theoretical capacity x field efficiency; the efficiency covers turns, overlap, filling and unloading.'],
  };
}

// ---- 2. Pond volume, liner and pump ----------------------------------------------

export function khPond({ unit = 'ft', shape = 'rect', length, width, depth, overlap, turnover, maxDepth = null }) {
  pick(unit, ['ft', 'm'], 'unit');
  pick(shape, ['rect', 'round', 'oval'], 'shape');
  need(length, 'length', { exclusiveMin: 0, max: 1000 });
  if (shape !== 'round') need(width, 'width', { exclusiveMin: 0, max: 1000 });
  need(depth, 'depth', { exclusiveMin: 0, max: 30 });
  need(overlap, 'overlap', { min: 0, max: 10 });
  need(turnover, 'turnover', { exclusiveMin: 0, max: 48 });
  // The liner follows the deepest point when it is given (a pond with shelves); the volume keeps the average depth.
  if (maxDepth != null) {
    need(maxDepth, 'maxDepth', { exclusiveMin: 0, max: 30 });
    if (maxDepth < depth) throw new EngineInputError('below_min', 'maxDepth');
  }
  const linerDepth = maxDepth ?? depth;
  const w = shape === 'round' ? length : width;
  const surface = shape === 'rect' ? length * w : (Math.PI * length * w) / 4;
  const vol = surface * depth; // ft³ or m³
  const linerL = length + 2 * linerDepth + 2 * overlap;
  const linerW = w + 2 * linerDepth + 2 * overlap;
  const us = unit === 'ft';
  const gal = us ? vol * ((12 ** 3) / K2H_GAL_IN3) : (vol * 1000) / K2H_GAL_L;
  const litres = us ? gal * K2H_GAL_L : vol * 1000;
  const main = us ? qty(gal, 'gal') : qty(litres, 'L');
  const flow = us ? qty(gal / turnover, 'gal/h') : qty(litres / turnover, 'L/h');
  return {
    values: {
      volume: main, other: us ? qty(litres, 'L') : qty(gal, 'gal'), cubic: qty(vol, us ? 'ft³' : 'm³'),
      linerLength: qty(linerL, unit), linerWidth: qty(linerW, unit), linerArea: qty(linerL * linerW, us ? 'ft²' : 'm²'),
      surface: qty(surface, us ? 'ft²' : 'm²'), pump: flow,
    },
    assumptions: [maxDepth != null ? 'The volume uses the average depth and the liner the deepest point. The liner is a rectangle covering the longest length and width, both walls and the overlap on every edge.' : 'The depth is the average depth. The liner is a rectangle covering the longest length and width, both walls and the overlap on every edge.'],
  };
}

// ---- 3. Archery draw length -----------------------------------------------------

// Archery 360: draw length = arm span (fingertip to fingertip) / 2.5.
export function khDrawLength({ unit = 'in', span }) {
  pick(unit, ['in', 'cm'], 'unit');
  need(span, 'span', unit === 'in' ? { min: 30, max: 100 } : { min: 76, max: 254 });
  const spanIn = unit === 'in' ? span : span / K2H_IN_CM;
  const drawIn = spanIn / 2.5;
  return {
    values: {
      draw: unit === 'in' ? qty(drawIn, 'in') : qty(drawIn * K2H_IN_CM, 'cm'),
      other: unit === 'in' ? qty(drawIn * K2H_IN_CM, 'cm') : qty(drawIn, 'in'),
      halfInch: qty(Math.round(drawIn * 2) / 2, 'in'),
      spanIn: qty(spanIn, 'in'),
    },
    assumptions: ['A starting estimate from the arm span; a bow shop measures the draw at full draw on your own bow.'],
  };
}

// ---- 4. Cake pricing ------------------------------------------------------------

export const K2H_MONEY_MAX = 1e9;

export function khCakePrice({ ingredients, packaging, hours, rate, overheadPct, markupPct, servings }) {
  need(ingredients, 'ingredients', { min: 0, max: K2H_MONEY_MAX });
  need(packaging, 'packaging', { min: 0, max: K2H_MONEY_MAX });
  need(hours, 'hours', { min: 0, max: 1000 });
  need(rate, 'rate', { min: 0, max: 1e6 });
  need(overheadPct, 'overheadPct', { min: 0, max: 200 });
  need(markupPct, 'markupPct', { min: 0, max: 1000 });
  need(servings, 'servings', { min: 1, max: 10000, int: true });
  const labour = hours * rate;
  const base = ingredients + packaging + labour;
  const overhead = base * (overheadPct / 100);
  const cost = base + overhead;
  const price = cost * (1 + markupPct / 100);
  const profit = price - cost;
  return {
    values: {
      price, perServing: price / servings, cost, labour, overhead, profit,
      margin: qty(price > 0 ? (profit / price) * 100 : 0, '%'), costPerServing: cost / servings,
    },
    assumptions: ['Cost = ingredients + packaging + hours x your hourly rate, plus overhead as a share of that sum; price = cost x (1 + markup).'],
  };
}

// ---- 5. Toilet paper ------------------------------------------------------------

export function khToiletPaper({ people, perDay, sheetsPerRoll, rolls, days }) {
  need(people, 'people', { min: 1, max: 1000, int: true });
  need(perDay, 'perDay', { exclusiveMin: 0, max: 500 });
  need(sheetsPerRoll, 'sheetsPerRoll', { min: 10, max: 5000, int: true });
  need(rolls, 'rolls', { min: 0, max: 100000, int: true });
  need(days, 'days', { min: 1, max: 3650, int: true });
  const daily = people * perDay;
  const stock = rolls * sheetsPerRoll;
  const lasts = stock / daily;
  const neededSheets = daily * days;
  const rollsNeeded = ceil(neededSheets / sheetsPerRoll);
  return {
    values: {
      lasts: qty(lasts, 'd'), lastsWeeks: qty(lasts / 7, 'wk'), daily: qty(daily), rollsNeeded,
      perWeek: qty((daily * 7) / sheetsPerRoll), shortfall: Math.max(0, rollsNeeded - rolls),
      perRollDays: qty(sheetsPerRoll / daily, 'd'),
    },
    assumptions: ['Everyone uses the same number of sheets a day; the rolls you have are counted at the sheets per roll on the pack.'],
  };
}

// ---- 6. Popcorn -----------------------------------------------------------------

// The Popcorn Board: 2 tablespoons (1/8 cup) of kernels make about 1 quart
// (4 cups) of popped popcorn, a 32 to 1 expansion by volume.
export function khPopcorn({ unit = 'us', people, perPerson, extraPct = 0, ratio }) {
  pick(unit, ['us', 'metric'], 'unit');
  need(people, 'people', { min: 1, max: 100000, int: true });
  need(perPerson, 'perPerson', { exclusiveMin: 0, max: 50 });
  need(extraPct, 'extraPct', { min: 0, max: 100 });
  need(ratio, 'ratio', { min: 5, max: 60 });
  const popped = people * perPerson * (1 + extraPct / 100); // cups or litres
  if (unit === 'us') {
    const kernelsCups = popped / ratio;
    return {
      values: {
        kernels: qty(kernelsCups, 'cup'), tbsp: qty(kernelsCups * 16, 'tbsp'), popped: qty(popped, 'cup'),
        poppedQuarts: qty(popped / 4, 'qt'), other: qty(kernelsCups * K2H_CUP_ML, 'ml'),
        batches: ceil((kernelsCups * 16) / 4), perPersonKernels: qty((kernelsCups * 16) / people, 'tbsp'),
      },
      assumptions: ['Kernels = popped volume / expansion ratio; 1 cup = 16 tablespoons, 1 quart = 4 cups. Batches assume a quarter cup (4 tablespoons) of kernels each.'],
    };
  }
  const kernelsMl = (popped * 1000) / ratio;
  return {
    values: {
      kernels: qty(kernelsMl, 'ml'), tbsp: qty(kernelsMl / (K2H_CUP_ML / 16), 'tbsp'), popped: qty(popped, 'L'),
      poppedQuarts: qty((popped * 1000) / (K2H_CUP_ML * 4), 'qt'), other: qty(kernelsMl / K2H_CUP_ML, 'cup'),
      batches: ceil(kernelsMl / (K2H_CUP_ML / 4)), perPersonKernels: qty(kernelsMl / people, 'ml'),
    },
    assumptions: ['Kernels = popped volume / expansion ratio; a US tablespoon is 14.787 ml. Batches assume a quarter cup (59 ml) of kernels each.'],
  };
}

// ---- 7. Fishing reel line capacity ----------------------------------------------

// The spool holds a fixed volume of line, so length x diameter² is constant.
export function khReelCapacity({ lenUnit = 'yd', diaUnit = 'mm', rated, ratedDia, newDia }) {
  pick(lenUnit, ['yd', 'm'], 'lenUnit');
  pick(diaUnit, ['mm', 'in'], 'diaUnit');
  need(rated, 'rated', { exclusiveMin: 0, max: 10000 });
  const dmax = diaUnit === 'mm' ? 3 : 0.12;
  need(ratedDia, 'ratedDia', { exclusiveMin: 0, max: dmax });
  need(newDia, 'newDia', { exclusiveMin: 0, max: dmax });
  const ratio = (ratedDia / newDia) ** 2;
  const cap = rated * ratio;
  return {
    values: {
      capacity: qty(cap, lenUnit), other: lenUnit === 'yd' ? qty(cap * K2H_YD_M, 'm') : qty(cap / K2H_YD_M, 'yd'),
      ratio: qty(ratio), change: qty((ratio - 1) * 100, '%'),
      newVsRated: qty(newDia / ratedDia),
    },
    assumptions: ['Capacity scales with the square of the diameter ratio: the spool holds the same volume of line whatever its thickness. Packing and backing are ignored.'],
  };
}

// ---- 8. Round pen ---------------------------------------------------------------

// A pen of n straight panels of length L is a regular polygon: across the
// corners D = L / sin(π / n), area = n L² / (4 tan(π / n)).
export function khRoundPen({ unit = 'ft', mode = 'diameter', diameter, panelLength, panels }) {
  pick(unit, ['ft', 'm'], 'unit');
  pick(mode, ['diameter', 'panels'], 'mode');
  need(panelLength, 'panelLength', { exclusiveMin: 0, max: unit === 'ft' ? 30 : 10 });
  let n;
  if (mode === 'diameter') {
    need(diameter, 'diameter', { exclusiveMin: 0, max: unit === 'ft' ? 500 : 150 });
    n = Math.max(3, Math.floor((Math.PI * diameter) / (1.21 * panelLength)));
    while (panelLength / Math.sin(Math.PI / n) < diameter - 1e-9) n += 1;
  } else {
    need(panels, 'panels', { min: 3, max: 200, int: true });
    n = panels;
  }
  const across = panelLength / Math.sin(Math.PI / n);
  const flats = panelLength / Math.tan(Math.PI / n);
  const area = (n * panelLength ** 2) / (4 * Math.tan(Math.PI / n));
  const a2 = unit === 'ft' ? 'ft²' : 'm²';
  return {
    values: {
      panels: n, across: qty(across, unit), flats: qty(flats, unit), perimeter: qty(n * panelLength, unit),
      area: qty(area, a2), areaOther: unit === 'ft' ? qty(area / 43560, 'ac') : qty(area / 10000, 'ha'),
      circle: qty(mode === 'diameter' ? Math.PI * diameter : Math.PI * across, unit),
    },
    assumptions: ['Panel length is the length each panel adds to the fence line, connectors included; the pen is a regular polygon of straight panels.'],
  };
}

// ---- 9. Sealant -----------------------------------------------------------------

// US fluid ounce = 1.8046875 in³ (231 / 128).
export function khSealant({ unit = 'in', profile = 'rect', width, depth, length, cartridge, wastePct = 0 }) {
  pick(unit, ['in', 'mm'], 'unit');
  pick(profile, ['rect', 'triangle'], 'profile');
  need(width, 'width', { exclusiveMin: 0, max: unit === 'in' ? 4 : 100 });
  need(depth, 'depth', { exclusiveMin: 0, max: unit === 'in' ? 4 : 100 });
  need(length, 'length', { exclusiveMin: 0, max: 100000 });
  need(cartridge, 'cartridge', { exclusiveMin: 0, max: 5000 });
  need(wastePct, 'wastePct', { min: 0, max: 100 });
  const section = width * depth * (profile === 'triangle' ? 0.5 : 1); // in² or mm²
  let vol; let perCart; let lenUnit; let volU;
  if (unit === 'in') {
    const in3 = section * length * 12; // length in feet
    vol = in3 / (K2H_GAL_IN3 / 128); // fl oz
    perCart = (cartridge * (K2H_GAL_IN3 / 128)) / section / 12; // feet per cartridge
    lenUnit = 'ft'; volU = 'fl oz';
  } else {
    vol = (section * length * 1000) / 1000; // ml (length in metres: mm² x mm / 1000)
    perCart = (cartridge * 1000) / section / 1000; // metres per cartridge
    lenUnit = 'm'; volU = 'ml';
  }
  const withWaste = vol * (1 + wastePct / 100);
  return {
    values: {
      cartridges: ceil(withWaste / cartridge), volume: qty(withWaste, volU), net: qty(vol, volU),
      perCartridge: qty(perCart, lenUnit),
      other: unit === 'in' ? qty(withWaste * K2H_FLOZ_ML, 'ml') : qty(withWaste / K2H_FLOZ_ML, 'fl oz'),
    },
    assumptions: ['Volume = joint width x depth x length (half that for a triangular fillet), plus the waste share; rounded up to whole cartridges.'],
  };
}

// ---- 10. Barbecue party -----------------------------------------------------------

export function khBbq({ unit = 'us', adults, children, childPct, meat, yieldPct, sides, buns }) {
  pick(unit, ['us', 'metric'], 'unit');
  need(adults, 'adults', { min: 0, max: 10000, int: true });
  need(children, 'children', { min: 0, max: 10000, int: true });
  if (adults + children < 1) throw err('below_min', 'adults');
  need(childPct, 'childPct', { min: 0, max: 100 });
  need(meat, 'meat', { min: 0, max: 2000 });
  need(yieldPct, 'yieldPct', { min: 20, max: 100 });
  need(sides, 'sides', { min: 0, max: 2000 });
  need(buns, 'buns', { min: 0, max: 10 });
  const eq = adults + children * (childPct / 100);
  const big = (x) => (unit === 'us' ? qty(x / 16, 'lb') : qty(x / 1000, 'kg'));
  const cooked = eq * meat;
  const raw = cooked / (yieldPct / 100);
  return {
    values: {
      raw: big(raw), cooked: big(cooked), sides: big(eq * sides), buns: ceil(eq * buns),
      eaters: qty(eq), rawPer: unit === 'us' ? qty(raw / eq, 'oz') : qty(raw / eq, 'g'),
    },
    assumptions: ['Children eat the share of an adult portion you set. Raw meat = cooked meat / cooking yield, the cooked weight as a share of the raw weight.'],
  };
}

// ---- 11. Diapers ----------------------------------------------------------------

export function khDiaper({ perDay, days, packSize, packPrice }) {
  need(perDay, 'perDay', { exclusiveMin: 0, max: 30 });
  need(days, 'days', { min: 1, max: 1500, int: true });
  need(packSize, 'packSize', { min: 1, max: 1000, int: true });
  need(packPrice, 'packPrice', { min: 0, max: K2H_MONEY_MAX });
  const count = ceil(perDay * days);
  const packs = ceil(count / packSize);
  const unitPrice = packPrice / packSize;
  return {
    values: {
      count, packs, spend: packs * packPrice, perDiaper: unitPrice, perDay: perDay * unitPrice,
      perMonth: perDay * unitPrice * (365.25 / 12), spare: packs * packSize - count,
    },
    assumptions: ['The same number of diapers every day; packs are bought whole, so the spend covers a few spare diapers. A month is 365.25 / 12 days.'],
  };
}

// ---- 12. Bean bag filling ---------------------------------------------------------

export function khBeanBag({ unit = 'cm', shape = 'cylinder', diameter, height, length, width, fillPct, bagSize, bagUnit = 'L' }) {
  pick(unit, ['cm', 'in'], 'unit');
  pick(shape, ['sphere', 'cylinder', 'box'], 'shape');
  pick(bagUnit, ['L', 'ft3'], 'bagUnit');
  const lim = { exclusiveMin: 0, max: unit === 'cm' ? 500 : 200 };
  let v; // cm³ or in³
  if (shape === 'sphere') { need(diameter, 'diameter', lim); v = (Math.PI * diameter ** 3) / 6; }
  else if (shape === 'cylinder') { need(diameter, 'diameter', lim); need(height, 'height', lim); v = (Math.PI * diameter ** 2 * height) / 4; }
  else { need(length, 'length', lim); need(width, 'width', lim); need(height, 'height', lim); v = length * width * height; }
  need(fillPct, 'fillPct', { min: 10, max: 100 });
  need(bagSize, 'bagSize', { exclusiveMin: 0, max: 10000 });
  const litres = unit === 'cm' ? v / 1000 : (v * K2H_IN_CM ** 3) / 1000;
  const fill = litres * (fillPct / 100);
  const bagL = bagUnit === 'L' ? bagSize : bagSize * K2H_FT3_L;
  return {
    values: {
      fill: qty(fill, 'L'), fillFt3: qty(fill / K2H_FT3_L, 'ft³'), bags: ceil(fill / bagL),
      shell: qty(litres, 'L'), shellFt3: qty(litres / K2H_FT3_L, 'ft³'),
    },
    assumptions: ['Volume of the cover shape times the fill share; a soft cover is never a perfect shape, so buy a little extra.'],
  };
}

// ---- 13. Egg boiling time ---------------------------------------------------------

// C. D. H. Williams (University of Exeter): t = M^(2/3) c ρ^(1/3) / (K π² (4π/3)^(2/3))
// x ln(0.76 (T_egg - T_water) / (T_yolk - T_water)), with c = 3.7 J/(g K),
// ρ = 1.038 g/cm³ and K = 5.4 x 10⁻³ W/(cm K), which gives 0.451 min per g^(2/3).
export const K2H_EGG_C = 3.7;
export const K2H_EGG_RHO = 1.038;
export const K2H_EGG_K = 5.4e-3;
export const K2H_EGG_KAPPA_MIN = (K2H_EGG_C * K2H_EGG_RHO ** (1 / 3)) / (K2H_EGG_K * Math.PI ** 2 * ((4 * Math.PI) / 3) ** (2 / 3)) / 60;

// Boiling point of water at an altitude: pressure from the U.S. Standard
// Atmosphere 1976 troposphere, then the Antoine equation for water
// (A 8.07131, B 1730.63, C 233.426, mmHg and °C, 1 to 100 °C).
export function k2hBoilingPoint(altM) {
  const p = 101325 * (1 - 2.25577e-5 * altM) ** 5.25588; // Pa
  const mmHg = p / 133.322387415;
  return 1730.63 / (8.07131 - Math.log10(mmHg)) - 233.426;
}

export function khEggBoil({ mass, startTemp, yolk, altUnit = 'm', altitude = 0 }) {
  need(mass, 'mass', { min: 30, max: 100 });
  need(startTemp, 'startTemp', { min: 0, max: 30 });
  need(yolk, 'yolk', { min: 60, max: 85 });
  pick(altUnit, ['m', 'ft'], 'altUnit');
  need(altitude, 'altitude', { min: 0, max: altUnit === 'm' ? 5000 : 16400 });
  const altM = altUnit === 'm' ? altitude : altitude * K2H_FT_M;
  const water = altM === 0 ? 100 : k2hBoilingPoint(altM);
  if (yolk >= water - 0.5) throw err('above_max', 'yolk');
  const minutes = K2H_EGG_KAPPA_MIN * mass ** (2 / 3) * Math.log((0.76 * (startTemp - water)) / (yolk - water));
  const sea = K2H_EGG_KAPPA_MIN * mass ** (2 / 3) * Math.log((0.76 * (startTemp - 100)) / (yolk - 100));
  const safe = Math.max(0, minutes);
  return {
    values: {
      time: qty(safe, 'min'), seconds: Math.round(safe * 60), water: qty(water, '°C'),
      extra: qty(safe - Math.max(0, sea), 'min'), kappa: qty(K2H_EGG_KAPPA_MIN, 'min'),
    },
    assumptions: ['The egg goes into water that is already boiling and stays at the boil; the egg is treated as a uniform sphere (Williams).'],
  };
}

// ---- 14. Gallons per square foot (coverage rate) ------------------------------------

// 1 US gal/ft² = 3.785411784 L / 0.09290304 m² = 40.745833 L/m²;
// spread evenly it is 231 in³ / 144 in² = 1.6042 in deep.
export const K2H_GALFT2_LM2 = K2H_GAL_L / (K2H_FT_M ** 2);

export function khCoverage({ rateUnit = 'ft2gal', rate, areaUnit = 'ft2', area }) {
  pick(rateUnit, ['galft2', 'ft2gal', 'lm2', 'm2l'], 'rateUnit');
  need(rate, 'rate', { exclusiveMin: 0, max: 100000 });
  pick(areaUnit, ['ft2', 'm2'], 'areaUnit');
  need(area, 'area', { min: 0, max: 1e8 });
  const galft2 = rateUnit === 'galft2' ? rate : rateUnit === 'ft2gal' ? 1 / rate : rateUnit === 'lm2' ? rate / K2H_GALFT2_LM2 : 1 / (rate * K2H_GALFT2_LM2);
  const lm2 = galft2 * K2H_GALFT2_LM2;
  const areaFt2 = areaUnit === 'ft2' ? area : area / K2H_FT_M ** 2;
  const gallons = galft2 * areaFt2;
  return {
    values: {
      galft2: qty(galft2, 'gal/ft²'), ft2gal: qty(1 / galft2, 'ft²/gal'), lm2: qty(lm2, 'L/m²'), m2l: qty(1 / lm2, 'm²/L'),
      depthMm: qty(lm2, 'mm'), depthIn: qty(galft2 * (K2H_GAL_IN3 / 144), 'in'), mils: qty(galft2 * (K2H_GAL_IN3 / 144) * 1000, 'mil'),
      gallons: qty(gallons, 'gal'), litres: qty(gallons * K2H_GAL_L, 'L'),
    },
    assumptions: ['US gallons; a coverage rate spread evenly equals a layer depth (1 L/m² = 1 mm). Wet film only: what is left after drying depends on the product.'],
  };
}

// ---- 15. Half square triangles --------------------------------------------------------

// Two at a time: square = finished + seam x (2 + √2), so 7/8 in over the
// finished size with a 1/4 in seam. Eight at a time: twice that square.
export function khHst({ unit = 'in', method = 'two', finished, seam, count, trim = 0 }) {
  pick(unit, ['in', 'cm'], 'unit');
  pick(method, ['two', 'eight'], 'method');
  need(finished, 'finished', { exclusiveMin: 0, max: unit === 'in' ? 24 : 60 });
  need(seam, 'seam', { min: unit === 'in' ? 0.125 : 0.3, max: unit === 'in' ? 0.5 : 1.5 });
  need(count, 'count', { min: 1, max: 5000, int: true });
  need(trim, 'trim', { min: 0, max: unit === 'in' ? 1 : 2.5 });
  const exact = finished + seam * (2 + Math.SQRT2);
  const step = unit === 'in' ? 0.125 : 0.25;
  const rounded = ceil(exact / step) * step;
  const square = (method === 'two' ? rounded : 2 * rounded) + trim;
  const perPair = method === 'two' ? 2 : 8;
  const pairs = ceil(count / perPair);
  return {
    values: {
      square: qty(square, unit), exact: qty(method === 'two' ? exact : 2 * exact, unit), unfinished: qty(finished + 2 * seam, unit),
      pairs, made: pairs * perPair, spare: pairs * perPair - count, perPair,
    },
    assumptions: ['A pair is one square of each fabric, right sides together. The cut size is rounded up to the next 1/8 in (or 0.25 cm), then the trimming allowance is added.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    khAcresPerHour, khPond, khDrawLength, khCakePrice, khToiletPaper, khPopcorn, khReelCapacity, khRoundPen,
    khSealant, khBbq, khDiaper, khBeanBag, khEggBoil, khCoverage, khHst,
  },
};
