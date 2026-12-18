// Batch 15 engine: square footage and floor area from the dimensions of one
// or more areas (rectangles, triangles, circles, and rectangles to subtract).
// Pure function; inputs are validated here. Conversions are exact by
// definition (1 ft = 0.3048 m, 1 in = 2.54 cm, 1 yd = 0.9144 m).

import { EngineInputError, round } from '../core.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};

// Metres per unit of length.
export const AREA_UNITS = { ft: 0.3048, m: 1, in: 0.0254, yd: 0.9144, cm: 0.01 };
const SYM = { ft: 'ft²', m: 'm²', in: 'in²', yd: 'yd²', cm: 'cm²' };
export const AREA_SHAPES = ['rect', 'tri', 'circle', 'cut'];
export const AREA_ROWS = 10;
const FT2 = 0.09290304; // m² in one square foot
const YD2 = 0.83612736; // m² in one square yard

export function floorArea({ unit = 'ft', areas, wastePct = 0, price = 0, priceBasis = 'sqft' }) {
  if (!AREA_UNITS[unit]) throw new EngineInputError('invalid_option', 'unit');
  if (!['sqft', 'sqm'].includes(priceBasis)) throw new EngineInputError('invalid_option', 'priceBasis');
  if (!Array.isArray(areas) || areas.length === 0) throw new EngineInputError('too_few_items', 'areas');
  if (areas.length > AREA_ROWS) throw new EngineInputError('too_many_items', 'areas');
  need(wastePct, 'wastePct', { max: 50 });
  need(price, 'price', { max: 1e9 });
  const k = AREA_UNITS[unit] ** 2; // m² per square unit
  let total = 0;
  const rows = areas.map((r, i) => {
    const shape = r.shape || 'rect';
    if (!AREA_SHAPES.includes(shape)) throw new EngineInputError('invalid_option', `areas.${i}.shape`);
    const a = need(r.a, `areas.${i}.a`, { exclusiveMin: true, max: 1e7 });
    const b = shape === 'circle' ? 0 : need(r.b, `areas.${i}.b`, { exclusiveMin: true, max: 1e7 });
    const size = shape === 'circle' ? (Math.PI * a * a) / 4 : shape === 'tri' ? (a * b) / 2 : a * b;
    const signed = shape === 'cut' ? -size : size;
    total += signed;
    return { label: r.label || `r${i + 1}`, shape, area: { n: round(signed, 2), u: SYM[unit] }, m2: round(signed * k, 2), ft2: round((signed * k) / FT2, 2) };
  });
  if (total <= 0) throw new EngineInputError('below_min', 'areas');
  const m2 = total * k;
  const extra = 1 + wastePct / 100;
  const cost = price > 0 ? round(price * (priceBasis === 'sqm' ? m2 : m2 / FT2) * extra, 2) : null;
  const assumptions = ['Floor (plan) area: walls, ceilings, sloped roofs and stairs are not measured. Exact conversions: 1 ft = 0.3048 m, 1 in = 2.54 cm, 1 yd = 0.9144 m.'];
  if (areas.some((r) => r.shape === 'cut')) assumptions.push('Areas marked as cut outs are subtracted from the total.');
  return {
    values: {
      total: { n: round(total, 2), u: SYM[unit] },
      m2: round(m2, 2), ft2: round(m2 / FT2, 2), yd2: round(m2 / YD2, 2),
      withWaste: { n: round(total * extra, 2), u: SYM[unit] },
      cost, rows,
    },
    assumptions,
  };
}
