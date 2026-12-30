// Family shapes: engine functions (owned by its builder).
//
// Plane shapes (area and perimeter of common shapes, rectangles, regular
// polygons, rhombuses), solids (cuboids, cubes, triangular prisms,
// hemispheres), coordinate geometry (distance between points, where two lines
// cross), latitude and longitude (format conversion, great-circle bearing and
// distance) and map and model scales. Pure functions; every input is checked
// here. Unit factors are exact by definition (NIST SP 811): 1 in = 2.54 cm,
// 1 ft = 0.3048 m, 1 US gallon = 3.785411784 L.

import { EngineInputError, round } from '../../core.js';
import { distanceKm, initialBearing, KM_PER_MILE, KM_PER_NAUTICAL_MILE } from '../../engines/geo.js';
import { figure, figLabel, sideLabels, cornerLabels } from '../../figure.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin = false, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin ? v <= min : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw err('invalid_option', field);
  return v;
};

export const SH_LEN_MAX = 1e6;
export const SH_VALUE_MAX = 1e12;
export const SH_COORD_MAX = 1e9;
const len = (v, field, max = SH_LEN_MAX) => need(v, field, { min: 0, exclusiveMin: true, max });
const coord = (v, field) => need(v, field, { min: -SH_COORD_MAX, max: SH_COORD_MAX });
const DEG = Math.PI / 180;
const US_GAL = 3.785411784; // litres
const PHI = (1 + Math.sqrt(5)) / 2;

// ---- Text and quantities ------------------------------------------------------------

// Plain number for the working: up to `d` decimals, never "-0".
export function shNum(x, d = 4) {
  if (x !== 0 && Math.abs(x) < 1e-4) return x.toExponential(3).replace('e', ' x 10^');
  const r = round(x, d);
  return String(Object.is(r, -0) ? 0 : r);
}
// Operand in working text: a negative number goes in brackets.
const w = (x, d = 4) => { const t = shNum(x, d); return t.startsWith('-') ? `(${t})` : t; };
const clean = (x) => (Object.is(x, -0) ? 0 : x);
const q = (x, u, d = 6) => (u ? { n: clean(round(x, d)), u } : { n: clean(round(x, d)) });
const group = (x, d = 6) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: d }).format(clean(round(x, d)));
const row = (step, working, value) => ({ step, working, value });

// Metres per unit of length.
export const SH_UNITS = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 };
const unitOf = (unit) => {
  if (!SH_UNITS[unit]) throw err('invalid_option', 'unit');
  return { k: SH_UNITS[unit], l: unit, a: `${unit}²`, v: `${unit}³` };
};
const m2 = (area, U) => area * U.k * U.k;
const ft2 = (area, U) => m2(area, U) / (0.3048 * 0.3048);
const litresOf = (vol, U) => vol * U.k ** 3 * 1000;
const clamp1 = (x) => Math.max(-1, Math.min(1, x));

// Triangle helpers: strict triangle inequality, Heron's area.
function checkTriangle(sides) {
  const sorted = [...sides].sort((p, r) => r[0] - p[0]);
  if (sorted[0][0] >= sorted[1][0] + sorted[2][0]) throw err('above_max', sorted[0][1]);
}
export function shHeron(a, b, c) {
  // Stable form (Kahan): sort a >= b >= c.
  const [x, y, z] = [a, b, c].sort((p, r) => r - p);
  return Math.sqrt(Math.max(0, (x + (y + z)) * (z - (x - y)) * (z + (x - y)) * (x + (y - z)))) / 4;
}

// ---- Polygon names ---------------------------------------------------------------------

const POLY_NAMES = { 3: 'equilateral triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 11: 'hendecagon', 12: 'dodecagon', 15: 'pentadecagon', 16: 'hexadecagon', 20: 'icosagon', 100: 'hectogon' };
export const shPolygonName = (n) => POLY_NAMES[n] || `${n}-gon`;

// ---- 1. Area of a shape ----------------------------------------------------------------

export const SH_AREA_SHAPES = ['rectangle', 'square', 'triangle', 'triangle3', 'circle', 'ellipse', 'sector', 'trapezoid', 'parallelogram', 'rhombus', 'polygon', 'quad'];

export function shArea({ shape = 'rectangle', unit = 'cm', a, b, c, d, h, angle, angle2, n }) {
  oneOf(shape, SH_AREA_SHAPES, 'shape');
  const U = unitOf(unit);
  const rows = [];
  const assumptions = [];
  let area, formula;
  switch (shape) {
    case 'rectangle': {
      const L = len(a, 'a'), W = len(b, 'b');
      area = L * W; formula = 'A = length x width';
      rows.push(row('Area', `${w(L)} x ${w(W)}`, q(area, U.a)));
      break;
    }
    case 'square': {
      const s = len(a, 'a');
      area = s * s; formula = 'A = side²';
      rows.push(row('Area', `${w(s)}²`, q(area, U.a)));
      break;
    }
    case 'triangle': {
      const B = len(a, 'a'), H = len(h, 'h');
      area = (B * H) / 2; formula = 'A = base x height / 2';
      rows.push(row('Area', `${w(B)} x ${w(H)} / 2`, q(area, U.a)));
      break;
    }
    case 'triangle3': {
      const x = len(a, 'a'), y = len(b, 'b'), z = len(c, 'c');
      checkTriangle([[x, 'a'], [y, 'b'], [z, 'c']]);
      const s = (x + y + z) / 2;
      area = shHeron(x, y, z); formula = 'A = √(s(s - a)(s - b)(s - c)), s = (a + b + c) / 2 (Heron)';
      rows.push(
        row('Half perimeter s', `(${w(x)} + ${w(y)} + ${w(z)}) / 2`, q(s, U.l)),
        row('Area', `√(${w(s)} x ${w(s - x)} x ${w(s - y)} x ${w(s - z)})`, q(area, U.a)),
      );
      break;
    }
    case 'circle': {
      const r = len(a, 'a');
      area = Math.PI * r * r; formula = 'A = πr²';
      rows.push(row('Area', `π x ${w(r)}²`, q(area, U.a)));
      break;
    }
    case 'ellipse': {
      const x = len(a, 'a'), y = len(b, 'b');
      area = Math.PI * x * y; formula = 'A = π x a x b (a and b are the semi axes)';
      rows.push(row('Area', `π x ${w(x)} x ${w(y)}`, q(area, U.a)));
      break;
    }
    case 'sector': {
      const r = len(a, 'a'), t = need(angle, 'angle', { min: 0, exclusiveMin: true, max: 360 });
      area = (t / 360) * Math.PI * r * r; formula = 'A = θ / 360 x πr²';
      rows.push(
        row('Area', `${w(t)} / 360 x π x ${w(r)}²`, q(area, U.a)),
        row('Arc length', `${w(t)} / 360 x 2π x ${w(r)}`, q((t / 360) * 2 * Math.PI * r, U.l)),
      );
      break;
    }
    case 'trapezoid': {
      const x = len(a, 'a'), y = len(b, 'b'), H = len(h, 'h');
      area = ((x + y) / 2) * H; formula = 'A = (a + b) / 2 x h';
      rows.push(row('Area', `(${w(x)} + ${w(y)}) / 2 x ${w(H)}`, q(area, U.a)));
      break;
    }
    case 'parallelogram': {
      const B = len(a, 'a'), H = len(h, 'h');
      area = B * H; formula = 'A = base x height';
      rows.push(row('Area', `${w(B)} x ${w(H)}`, q(area, U.a)));
      break;
    }
    case 'rhombus': {
      const p = len(a, 'a'), r = len(b, 'b');
      area = (p * r) / 2; formula = 'A = p x q / 2 (p and q are the diagonals)';
      rows.push(row('Area', `${w(p)} x ${w(r)} / 2`, q(area, U.a)));
      break;
    }
    case 'polygon': {
      const k = need(n, 'n', { min: 3, max: 100, int: true }), s = len(a, 'a');
      area = (k * s * s) / (4 * Math.tan(Math.PI / k)); formula = 'A = n x s² / (4 x tan(180° / n))';
      rows.push(
        row('Apothem', `${w(s)} / (2 x tan(180° / ${k}))`, q(s / (2 * Math.tan(Math.PI / k)), U.l)),
        row('Area', `${k} x ${w(s)}² / (4 x tan(180° / ${k}))`, q(area, U.a)),
      );
      break;
    }
    case 'quad': {
      const x = len(a, 'a'), y = len(b, 'b'), z = len(c, 'c'), v = len(d, 'd');
      const A = need(angle, 'angle', { min: 0, exclusiveMin: true, max: 179.99 });
      const C = need(angle2, 'angle2', { min: 0, exclusiveMin: true, max: 179.99 });
      const s = (x + y + z + v) / 2;
      const big = Math.max(x, y, z, v);
      if (big >= s) throw err('above_max', ['a', 'b', 'c', 'd'][[x, y, z, v].indexOf(big)]);
      // cos 90° in floating point is about 6e-17, not 0; snap that rounding noise so the
      // working shows 0 for two right angles instead of a tiny power of ten.
      const cosRaw = Math.cos(((A + C) / 2) * DEG);
      const cos2 = Math.abs(cosRaw) < 1e-12 ? 0 : cosRaw * cosRaw;
      const rad = (s - x) * (s - y) * (s - z) * (s - v) - x * y * z * v * cos2;
      if (!(rad > 0)) throw err('above_max', 'angle2');
      area = Math.sqrt(rad); formula = 'A = √((s - a)(s - b)(s - c)(s - d) - abcd x cos²((A + C) / 2)) (Bretschneider)';
      const bd1 = Math.sqrt(Math.max(0, x * x + v * v - 2 * x * v * Math.cos(A * DEG)));
      const bd2 = Math.sqrt(Math.max(0, y * y + z * z - 2 * y * z * Math.cos(C * DEG)));
      rows.push(
        row('Half perimeter s', `(${w(x)} + ${w(y)} + ${w(z)} + ${w(v)}) / 2`, q(s, U.l)),
        row('cos²((A + C) / 2)', `cos²((${w(A)}° + ${w(C)}°) / 2)`, q(cos2)),
        row('Area', `√(${w(s - x)} x ${w(s - y)} x ${w(s - z)} x ${w(s - v)} - ${w(x)} x ${w(y)} x ${w(z)} x ${w(v)} x ${w(cos2, 6)})`, q(area, U.a)),
        row('Diagonal from angle A (check)', `√(${w(x)}² + ${w(v)}² - 2 x ${w(x)} x ${w(v)} x cos(${w(A)}°))`, q(bd1, U.l)),
        row('Same diagonal from angle C (check)', `√(${w(y)}² + ${w(z)}² - 2 x ${w(y)} x ${w(z)} x cos(${w(C)}°))`, q(bd2, U.l)),
      );
      assumptions.push('Sides a, b, c and d go around the shape in order; angle A is between sides d and a, angle C between sides b and c, and the shape is convex.');
      if (Math.abs(bd1 - bd2) > 0.01 * Math.max(bd1, bd2)) {
        assumptions.push('The two angles do not quite fit the four sides: the diagonal worked out from each angle differs by more than 1%, so measure again; the area is only as good as the measurements.');
      }
      break;
    }
    default: break;
  }
  return {
    values: {
      area: q(area, U.a),
      formula,
      areaM2: q(m2(area, U), 'm²'),
      areaFt2: q(ft2(area, U), 'ft²'),
      rows,
      figure: shShapeFigure(shape, U, { a, b, c, d, h, n, angle, angle2 }),
    },
    assumptions: [...assumptions, 'Lengths are all in the unit you pick; the area is in that unit squared.'],
  };
}

// The shape with its measurements (output.figure), so it is clear which
// field is which: drawn from the values the shape uses, to scale where they
// fix the shape; where they do not (a triangle from base and height, a
// trapezoid or parallelogram from its height; for the perimeter, a
// parallelogram from its sides, any quadrilateral from its four sides), the
// slant or the angles are an example and the note says so. Labels carry the
// field name and its value.
const along = (p, r, t) => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t];
const ring = (rx, ry, from, to, steps) => Array.from({ length: steps + 1 }, (_, i) => {
  const t = (from + ((to - from) * i) / steps) * DEG;
  return [rx * Math.cos(t), ry * Math.sin(t)];
});
// Corner C of quadrilateral ABCD from sides b = BC and c = CD, on the far side of BD from A.
function shQuadC(PA, PB, PD, b, c) {
  const bd = [PD[0] - PB[0], PD[1] - PB[1]];
  const p = Math.hypot(bd[0], bd[1]);
  const k = (b * b - c * c + p * p) / (2 * p);
  const hh = b * b - k * k;
  if (!(p > 0) || hh < 0) return null;
  const M = [PB[0] + (k * bd[0]) / p, PB[1] + (k * bd[1]) / p];
  const off = [(-bd[1] / p) * Math.sqrt(hh), (bd[0] / p) * Math.sqrt(hh)];
  const side = (P) => Math.sign(bd[0] * (P[1] - PB[1]) - bd[1] * (P[0] - PB[0]));
  const c1 = [M[0] + off[0], M[1] + off[1]];
  return side(c1) !== side(PA) ? c1 : [M[0] - off[0], M[1] - off[1]];
}
function shShapeFigure(shape, U, { a, b, c, d, h, n, angle, angle2 }, perimeter = false) {
  const L = (text, v) => ({ text, value: q(v, U.l, 6), format: 'qty' });
  const deg = (text, v) => ({ text, value: q(v, '°', 4), format: 'qty' });
  const fill = (points) => ({ type: 'polygon', points, style: 'fill' });
  // A dashed height from (x, top) down to the base, square at its foot, labelled h on its right.
  const height = (x, top, H) => ({
    shapes: [{ type: 'line', from: [x, top], to: [x, 0], style: 'dashed' }, { type: 'angle', at: [x, 0], from: [x + 1, 0], to: [x, top], right: true, style: 'thin' }],
    label: { ...figLabel([x, top / 2], 'e', 'h', { gap: 4 }), ...L('h', H) },
  });
  switch (shape) {
    case 'rectangle': case 'square': {
      const W = shape === 'square' ? a : b;
      const pts = [[0, 0], [a, 0], [a, W], [0, W]];
      return figure({ shapes: [fill(pts)], labels: sideLabels(pts, [L('a', a), shape === 'square' ? null : L('b', W), null, null]), note: 'toScale' });
    }
    case 'triangle': {
      const x = 0.35 * a;
      const pts = [[0, 0], [a, 0], [x, h]];
      const ht = height(x, h, h);
      return figure({ shapes: [fill(pts), ...ht.shapes], labels: [...sideLabels(pts, [L('a', a), null, null]), ht.label], note: 'slant' });
    }
    case 'triangle3': {
      const x = (a * a + c * c - b * b) / (2 * a);
      const pts = [[0, 0], [a, 0], [x, Math.sqrt(Math.max(0, c * c - x * x))]];
      return figure({ shapes: [fill(pts)], labels: sideLabels(pts, [L('a', a), L('b', b), L('c', c)]), note: 'toScale' });
    }
    case 'circle':
      return figure({
        shapes: [{ type: 'circle', at: [0, 0], r: a, style: 'fill' }, { type: 'line', from: [0, 0], to: [a, 0], style: 'outline' }, { type: 'dots', points: [[0, 0]], size: 3, style: 'solid' }],
        labels: [{ ...figLabel([a / 2, 0], 'n', 'a', { gap: 4 }), ...L('a', a) }],
        note: 'toScale',
      });
    case 'ellipse':
      return figure({
        shapes: [fill(ring(a, b, 0, 360, 72).slice(0, 72)), { type: 'line', from: [0, 0], to: [a, 0], style: 'outline' }, { type: 'line', from: [0, 0], to: [0, b], style: 'outline' }, { type: 'dots', points: [[0, 0]], size: 3, style: 'solid' }],
        labels: [{ ...figLabel([a / 2, 0], 's', 'a', { gap: 4 }), ...L('a', a) }, { ...figLabel([0, b / 2], 'w', 'b', { gap: 4 }), ...L('b', b) }],
        note: 'toScale',
      });
    case 'sector': {
      const full = angle >= 360;
      const arc = ring(a, a, 0, angle, Math.max(4, Math.ceil(angle / 3)));
      return figure({
        shapes: [
          fill(full ? arc.slice(0, -1) : [[0, 0], ...arc]),
          ...(full ? [{ type: 'line', from: [0, 0], to: [a, 0], style: 'outline' }] : [{ type: 'angle', at: [0, 0], from: [a, 0], to: arc[arc.length - 1], right: Math.abs(angle - 90) < 1e-7, reflex: angle > 180, style: 'thin', label: deg('θ', angle) }]),
        ],
        labels: [{ ...figLabel([a / 2, 0], 's', 'a', { gap: 4 }), ...L('a', a) }],
        note: 'toScale',
        aria: [L('a', a), deg('θ', angle)],
      });
    }
    case 'trapezoid': {
      if (perimeter) {
        // Legs c (left) and d (right): the top starts at (u, H) with u² + H² = c² and
        // (u + b - a)² + H² = d²; equal parallel sides leave the angle open (example: 70°).
        const u = a === b ? c * Math.cos(70 * DEG) : (d * d - c * c - (b - a) ** 2) / (2 * (b - a));
        const H = Math.sqrt(Math.max(0, c * c - u * u));
        const pts = [[0, 0], [a, 0], [u + b, H], [u, H]];
        return figure({ shapes: [fill(pts)], labels: sideLabels(pts, [L('a', a), L('d', d), L('b', b), L('c', c)]), note: a === b ? 'angle' : 'toScale', aria: [L('a', a), L('b', b), L('c', c), L('d', d)] });
      }
      const x0 = (a - b) / 2;
      const pts = [[0, 0], [a, 0], [x0 + b, h], [x0, h]];
      const ht = height(a / 2, h, h);
      return figure({ shapes: [fill(pts), ...ht.shapes], labels: [...sideLabels(pts, [L('a', a), null, L('b', b), null]), ht.label], note: 'slant' });
    }
    case 'parallelogram': {
      if (perimeter) {
        const k = [b * Math.cos(70 * DEG), b * Math.sin(70 * DEG)];
        const pts = [[0, 0], [a, 0], [a + k[0], k[1]], k];
        return figure({ shapes: [fill(pts)], labels: sideLabels(pts, [L('a', a), L('b', b), null, null]), note: 'angle' });
      }
      const o = Math.min(0.4 * h, 0.5 * a);
      const pts = [[0, 0], [a, 0], [a + o, h], [o, h]];
      const ht = height(o, h, h);
      return figure({ shapes: [fill(pts), ...ht.shapes], labels: [...sideLabels(pts, [L('a', a), null, null, null]), ht.label], note: 'slant' });
    }
    case 'rhombus': {
      const E = [a / 2, 0]; const N = [0, b / 2]; const Wp = [-a / 2, 0]; const S = [0, -b / 2];
      const chip = (P, Q, text, v) => ({ at: along(P, Q, 0.25), alts: [0.75, 0.15, 0.85].map((t) => along(P, Q, t)), on: [P, Q], dir: 'c', style: 'chip', ...L(text, v) });
      return figure({
        shapes: [fill([Wp, S, E, N]), { type: 'line', from: Wp, to: E, style: 'dashed' }, { type: 'line', from: S, to: N, style: 'dashed' }],
        labels: [chip(Wp, E, 'a', a), chip(S, N, 'b', b)],
        note: 'toScale',
      });
    }
    case 'polygon': {
      const R = a / (2 * Math.sin(Math.PI / n));
      const pts = Array.from({ length: n }, (_, k) => {
        const t = (-90 - 180 / n + (k * 360) / n) * DEG;
        return [R * Math.cos(t), R * Math.sin(t)];
      });
      return figure({
        shapes: [fill(pts)],
        labels: [...sideLabels(pts, [L('a', a)]), { at: [0, 0], dir: 'c', offset: [0, 0], text: 'n', value: n, format: 'int' }],
        note: 'toScale',
      });
    }
    case 'quad': {
      if (perimeter) {
        // Four sides do not fix the angles: drawn as the shape with its corners on one
        // circle (cos A = (a² + d² - b² - c²) / (2(ad + bc)), Brahmagupta), which always exists.
        const A = Math.acos(clamp1((a * a + d * d - b * b - c * c) / (2 * (a * d + b * c))));
        const PA = [0, 0]; const PB = [a, 0]; const PD = [d * Math.cos(A), d * Math.sin(A)];
        const PC = shQuadC(PA, PB, PD, b, c);
        if (!PC) return null;
        const pts = [PA, PB, PC, PD];
        return figure({ shapes: [fill(pts)], labels: [...sideLabels(pts, [L('a', a), L('b', b), L('c', c), L('d', d)]), ...cornerLabels(pts, ['A', 'B', 'C', 'D'])], note: 'oneShape' });
      }
      const PA = [0, 0]; const PB = [a, 0]; const PD = [d * Math.cos(angle * DEG), d * Math.sin(angle * DEG)];
      const PC = shQuadC(PA, PB, PD, b, c);
      if (!PC) return null;
      const pts = [PA, PB, PC, PD];
      const drawnC = Math.acos(clamp1(((PB[0] - PC[0]) * (PD[0] - PC[0]) + (PB[1] - PC[1]) * (PD[1] - PC[1])) / (b * c))) / DEG;
      return figure({
        shapes: [
          fill(pts),
          { type: 'angle', at: PA, from: PB, to: PD, right: Math.abs(angle - 90) < 1e-7, style: 'thin', label: deg('A', angle) },
          { type: 'angle', at: PC, from: PD, to: PB, right: Math.abs(angle2 - 90) < 1e-7, style: 'thin', label: deg('C', angle2) },
        ],
        labels: [...sideLabels(pts, [L('a', a), L('b', b), L('c', c), L('d', d)]), ...cornerLabels(pts, [null, 'B', null, 'D'])],
        note: Math.abs(drawnC - angle2) < 0.05 ? 'toScale' : 'fromA',
      });
    }
    default: return null;
  }
}

// ---- 2. Perimeter of a shape -------------------------------------------------------

export const SH_PERIM_SHAPES = ['rectangle', 'square', 'triangle3', 'circle', 'ellipse', 'sector', 'trapezoid', 'parallelogram', 'rhombus', 'polygon', 'quad'];

export function shEllipsePerimeter(a, b) {
  const hh = ((a - b) / (a + b)) ** 2;
  return Math.PI * (a + b) * (1 + (3 * hh) / (10 + Math.sqrt(4 - 3 * hh)));
}

export function shPerimeter({ shape = 'rectangle', unit = 'cm', a, b, c, d, angle, n }) {
  oneOf(shape, SH_PERIM_SHAPES, 'shape');
  const U = unitOf(unit);
  const rows = [];
  const assumptions = [];
  let P, formula;
  switch (shape) {
    case 'rectangle': {
      const L = len(a, 'a'), W = len(b, 'b');
      P = 2 * (L + W); formula = 'P = 2 x (length + width)';
      rows.push(row('Perimeter', `2 x (${w(L)} + ${w(W)})`, q(P, U.l)));
      break;
    }
    case 'square': {
      const s = len(a, 'a');
      P = 4 * s; formula = 'P = 4 x side';
      rows.push(row('Perimeter', `4 x ${w(s)}`, q(P, U.l)));
      break;
    }
    case 'triangle3': {
      const x = len(a, 'a'), y = len(b, 'b'), z = len(c, 'c');
      checkTriangle([[x, 'a'], [y, 'b'], [z, 'c']]);
      P = x + y + z; formula = 'P = a + b + c';
      rows.push(row('Perimeter', `${w(x)} + ${w(y)} + ${w(z)}`, q(P, U.l)));
      break;
    }
    case 'circle': {
      const r = len(a, 'a');
      P = 2 * Math.PI * r; formula = 'C = 2πr';
      rows.push(row('Circumference', `2 x π x ${w(r)}`, q(P, U.l)));
      break;
    }
    case 'ellipse': {
      const x = len(a, 'a'), y = len(b, 'b');
      const hh = ((x - y) / (x + y)) ** 2;
      P = shEllipsePerimeter(x, y); formula = 'P ≈ π(a + b)(1 + 3h / (10 + √(4 - 3h))), h = (a - b)² / (a + b)² (Ramanujan, an approximation)';
      rows.push(
        row('h', `(${w(x)} - ${w(y)})² / (${w(x)} + ${w(y)})²`, q(hh)),
        row('Perimeter (approximate)', `π x ${w(x + y)} x (1 + 3 x ${w(hh, 6)} / (10 + √(4 - 3 x ${w(hh, 6)})))`, q(P, U.l)),
      );
      assumptions.push('An ellipse has no exact perimeter formula in elementary terms; Ramanujan\'s second approximation is used, accurate to far better than one part in a million for most ellipses.');
      break;
    }
    case 'sector': {
      const r = len(a, 'a'), t = need(angle, 'angle', { min: 0, exclusiveMin: true, max: 360 });
      const arc = (t / 360) * 2 * Math.PI * r;
      P = 2 * r + arc; formula = 'P = 2r + θ / 360 x 2πr';
      rows.push(
        row('Arc length', `${w(t)} / 360 x 2 x π x ${w(r)}`, q(arc, U.l)),
        row('Perimeter', `2 x ${w(r)} + ${w(arc)}`, q(P, U.l)),
      );
      break;
    }
    case 'trapezoid': {
      const x = len(a, 'a'), y = len(b, 'b'), z = len(c, 'c'), v = len(d, 'd');
      const diff = Math.abs(x - y);
      // The legs and the difference of the parallel sides must form a triangle.
      if (diff === 0 ? Math.abs(z - v) > 1e-9 * Math.max(z, v) : (z >= diff + v || v >= diff + z || diff >= z + v)) throw err('above_max', 'd');
      P = x + y + z + v; formula = 'P = a + b + c + d';
      rows.push(row('Perimeter', `${w(x)} + ${w(y)} + ${w(z)} + ${w(v)}`, q(P, U.l)));
      if (diff > 0) {
        const H = (2 * shHeron(diff, z, v)) / diff;
        rows.push(row('Height (from the four sides)', `2 x area of the triangle ${w(diff)}, ${w(z)}, ${w(v)} / ${w(diff)}`, q(H, U.l)));
      }
      assumptions.push('Sides a and b are the parallel sides; c and d are the legs.');
      break;
    }
    case 'parallelogram': {
      const x = len(a, 'a'), y = len(b, 'b');
      P = 2 * (x + y); formula = 'P = 2 x (a + b)';
      rows.push(row('Perimeter', `2 x (${w(x)} + ${w(y)})`, q(P, U.l)));
      break;
    }
    case 'rhombus': {
      const p = len(a, 'a'), r = len(b, 'b');
      const s = Math.hypot(p / 2, r / 2);
      P = 4 * s; formula = 'P = 4 x √((p / 2)² + (q / 2)²) (p and q are the diagonals)';
      rows.push(
        row('Side', `√((${w(p)} / 2)² + (${w(r)} / 2)²)`, q(s, U.l)),
        row('Perimeter', `4 x ${w(s)}`, q(P, U.l)),
      );
      break;
    }
    case 'polygon': {
      const k = need(n, 'n', { min: 3, max: 100, int: true }), s = len(a, 'a');
      P = k * s; formula = 'P = n x s';
      rows.push(row('Perimeter', `${k} x ${w(s)}`, q(P, U.l)));
      break;
    }
    case 'quad': {
      const x = len(a, 'a'), y = len(b, 'b'), z = len(c, 'c'), v = len(d, 'd');
      P = x + y + z + v;
      const big = Math.max(x, y, z, v);
      if (big >= P - big) throw err('above_max', ['a', 'b', 'c', 'd'][[x, y, z, v].indexOf(big)]);
      formula = 'P = a + b + c + d';
      rows.push(row('Perimeter', `${w(x)} + ${w(y)} + ${w(z)} + ${w(v)}`, q(P, U.l)));
      break;
    }
    default: break;
  }
  return {
    values: {
      perimeter: q(P, U.l),
      formula,
      perimeterM: q(P * U.k, 'm'),
      perimeterFt: q((P * U.k) / 0.3048, 'ft'),
      rows,
      figure: shShapeFigure(shape, U, { a, b, c, d, n, angle }, true),
    },
    assumptions: [...assumptions, 'All lengths are in the unit you pick, and so is the perimeter.'],
  };
}

// ---- 3. Rectangle from any two measurements -------------------------------------------

export const SH_RECT_GIVEN = ['lw', 'la', 'lp', 'ld', 'wa', 'wp', 'wd', 'ap', 'ad', 'pd'];

export function shRectangle({ given = 'lw', unit = 'cm', length, width, area, perimeter, diagonal }) {
  oneOf(given, SH_RECT_GIVEN, 'given');
  const U = unitOf(unit);
  const rows = [];
  let L, W;
  const A = () => need(area, 'area', { min: 0, exclusiveMin: true, max: SH_VALUE_MAX });
  const P = () => len(perimeter, 'perimeter', 4 * SH_LEN_MAX);
  const D = () => len(diagonal, 'diagonal', 2 * SH_LEN_MAX);
  // One side s and one other measure: solve for the second side.
  const fromSide = (s, other, oName) => {
    if (other === 'a') { const a = A(); rows.push(row(oName, `${w(a)} / ${w(s)}`, null)); return a / s; }
    if (other === 'p') {
      const p = P();
      if (p <= 2 * s) throw err('below_min', 'perimeter');
      rows.push(row(oName, `${w(p)} / 2 - ${w(s)}`, null));
      return p / 2 - s;
    }
    const dg = D();
    if (dg <= s) throw err('below_min', 'diagonal');
    rows.push(row(oName, `√(${w(dg)}² - ${w(s)}²)`, null));
    return Math.sqrt(dg * dg - s * s);
  };
  if (given[0] === 'l') {
    L = len(length, 'length');
    W = given === 'lw' ? len(width, 'width') : fromSide(L, given[1], 'Width');
  } else if (given[0] === 'w') {
    W = len(width, 'width');
    L = fromSide(W, given[1], 'Length');
  } else if (given === 'ap') {
    const a = A(), p = P();
    const disc = (p * p) / 16 - a;
    if (disc < 0) throw err('below_min', 'perimeter');
    L = p / 4 + Math.sqrt(disc); W = p / 4 - Math.sqrt(disc);
    rows.push(row('Length', `${w(p)} / 4 + √(${w(p)}² / 16 - ${w(a)})`, null), row('Width', `${w(p)} / 4 - √(${w(p)}² / 16 - ${w(a)})`, null));
  } else if (given === 'ad') {
    const a = A(), dg = D();
    if (dg * dg < 2 * a) throw err('below_min', 'diagonal');
    const sum = Math.sqrt(dg * dg + 2 * a), dif = Math.sqrt(dg * dg - 2 * a);
    L = (sum + dif) / 2; W = (sum - dif) / 2;
    rows.push(row('Length', `(√(${w(dg)}² + 2 x ${w(a)}) + √(${w(dg)}² - 2 x ${w(a)})) / 2`, null), row('Width', `(√(${w(dg)}² + 2 x ${w(a)}) - √(${w(dg)}² - 2 x ${w(a)})) / 2`, null));
  } else {
    const p = P(), dg = D();
    const s = p / 2;
    if (s <= dg) throw err('below_min', 'perimeter');
    if (s > dg * Math.SQRT2 * (1 + 1e-12)) throw err('above_max', 'perimeter');
    const root = Math.sqrt(Math.max(0, 2 * dg * dg - s * s));
    L = (s + root) / 2; W = (s - root) / 2;
    rows.push(row('Length', `(${w(s)} + √(2 x ${w(dg)}² - ${w(s)}²)) / 2`, null), row('Width', `(${w(s)} - √(2 x ${w(dg)}² - ${w(s)}²)) / 2`, null));
  }
  if (!(L > 0) || !(W > 0)) throw err('below_min', given.includes('p') ? 'perimeter' : 'area');
  // Fill the values of the solved rows.
  for (const r of rows) r.value = q(r.step === 'Length' ? L : W, U.l);
  const ar = L * W, pr = 2 * (L + W), dg = Math.hypot(L, W);
  const long = Math.max(L, W), short = Math.min(L, W);
  const ratio = long / short;
  const golden = Math.abs(ratio / PHI - 1) <= 0.01;
  const square = Math.abs(ratio - 1) <= 1e-9;
  rows.push(
    row('Area', `${w(L)} x ${w(W)}`, q(ar, U.a)),
    row('Perimeter', `2 x (${w(L)} + ${w(W)})`, q(pr, U.l)),
    row('Diagonal', `√(${w(L)}² + ${w(W)}²)`, q(dg, U.l)),
    row('Ratio of the sides', `${w(long)} / ${w(short)}`, q(ratio)),
  );
  return {
    values: {
      area: q(ar, U.a),
      length: q(L, U.l),
      width: q(W, U.l),
      perimeter: q(pr, U.l),
      diagonal: q(dg, U.l),
      angle: q(Math.atan2(W, L) / DEG, '°', 4),
      ratio: `${shNum(ratio, 4)} : 1`,
      golden: square ? 'A square (ratio 1 : 1), not a golden rectangle' : golden ? `Yes: within 1% of the golden ratio 1.618 : 1` : `No: the golden ratio is 1.618 : 1`,
      goldenShort: q(long / PHI, U.l),
      areaM2: q(m2(ar, U), 'm²'),
      areaFt2: q(ft2(ar, U), 'ft²'),
      rows,
    },
    assumptions: ['The length is taken as the longer side when it is worked out from the area, perimeter or diagonal.', 'A golden rectangle has sides in the ratio φ = (1 + √5) / 2, about 1.618; within 1% counts as golden here.'],
  };
}

// ---- 4. Regular polygon ---------------------------------------------------------------------

export const SH_POLY_KNOWN = ['side', 'apothem', 'radius', 'area', 'perimeter'];

export function shPolygon({ n, known = 'side', unit = 'cm', value }) {
  const k = need(n, 'n', { min: 3, max: 100, int: true });
  oneOf(known, SH_POLY_KNOWN, 'known');
  const U = unitOf(unit);
  const v = need(value, 'value', { min: 0, exclusiveMin: true, max: SH_VALUE_MAX });
  const t = Math.tan(Math.PI / k), sn = Math.sin(Math.PI / k);
  const s = { side: v, apothem: 2 * v * t, radius: 2 * v * sn, area: Math.sqrt((4 * v * t) / k), perimeter: v / k }[known];
  const apothem = s / (2 * t), R = s / (2 * sn), P = k * s, A = (P * apothem) / 2;
  const first = {
    side: [],
    apothem: [row('Side', `2 x ${w(v)} x tan(180° / ${k})`, q(s, U.l))],
    radius: [row('Side', `2 x ${w(v)} x sin(180° / ${k})`, q(s, U.l))],
    area: [row('Side', `√(4 x ${w(v)} x tan(180° / ${k}) / ${k})`, q(s, U.l))],
    perimeter: [row('Side', `${w(v)} / ${k}`, q(s, U.l))],
  }[known];
  const rest = [
    ['apothem', row('Apothem (inradius)', `${w(s)} / (2 x tan(180° / ${k}))`, q(apothem, U.l))],
    ['radius', row('Circumradius', `${w(s)} / (2 x sin(180° / ${k}))`, q(R, U.l))],
    ['perimeter', row('Perimeter', `${k} x ${w(s)}`, q(P, U.l))],
    ['area', row('Area', `${w(P)} x ${w(apothem)} / 2`, q(A, U.a))],
  ].filter(([key]) => key !== known).map(([, r]) => r);
  const interior = ((k - 2) * 180) / k;
  return {
    values: {
      area: q(A, U.a),
      name: shPolygonName(k),
      side: q(s, U.l),
      apothem: q(apothem, U.l),
      radius: q(R, U.l),
      perimeter: q(P, U.l),
      interior: q(interior, '°', 4),
      exterior: q(360 / k, '°', 4),
      angleSum: q((k - 2) * 180, '°'),
      diagonals: (k * (k - 3)) / 2,
      rows: [
        ...first, ...rest,
        row('Interior angle', `(${k} - 2) x 180° / ${k}`, q(interior, '°', 4)),
        row('Exterior (and central) angle', `360° / ${k}`, q(360 / k, '°', 4)),
      ],
    },
    assumptions: ['A regular polygon: all sides equal and all angles equal, so it fits exactly inside a circle (the circumradius) and around a circle (the apothem).'],
  };
}

// ---- 5. Cuboid (rectangular prism) ---------------------------------------------------------

export function shCuboid({ unit = 'cm', length, width, height }) {
  const U = unitOf(unit);
  const L = len(length, 'length'), W = len(width, 'width'), H = len(height, 'height');
  const V = L * W * H, S = 2 * (L * W + L * H + W * H), D = Math.sqrt(L * L + W * W + H * H);
  const lit = litresOf(V, U);
  return {
    values: {
      volume: q(V, U.v),
      surface: q(S, U.a),
      diagonal: q(D, U.l),
      litres: q(lit, 'L'),
      usGal: q(lit / US_GAL, 'US gal'),
      m3: q(lit / 1000, 'm³', 9),
      ft3: q(lit / 1000 / 0.3048 ** 3, 'ft³'),
      lateral: q(2 * H * (L + W), U.a),
      faceLW: q(Math.hypot(L, W), U.l),
      faceLH: q(Math.hypot(L, H), U.l),
      faceWH: q(Math.hypot(W, H), U.l),
      rows: [
        row('Volume', `${w(L)} x ${w(W)} x ${w(H)}`, q(V, U.v)),
        row('Surface area', `2 x (${w(L)} x ${w(W)} + ${w(L)} x ${w(H)} + ${w(W)} x ${w(H)})`, q(S, U.a)),
        row('Side surface (no top or bottom)', `2 x ${w(H)} x (${w(L)} + ${w(W)})`, q(2 * H * (L + W), U.a)),
        row('Space diagonal', `√(${w(L)}² + ${w(W)}² + ${w(H)}²)`, q(D, U.l)),
        row('Litres', `${w(V)} ${U.v} x ${shNum(U.k ** 3 * 1000, 9)} L per ${U.v}`, q(lit, 'L')),
        row('US gallons', `${w(lit)} / 3.785411784`, q(lit / US_GAL, 'US gal')),
      ],
    },
    assumptions: ['A rectangular box with square corners. For a container, use the inside dimensions to get what it holds.'],
  };
}

// ---- 6. Cube ------------------------------------------------------------------------------------

export const SH_CUBE_KNOWN = ['edge', 'face', 'space', 'volume', 'surface'];

export function shCube({ known = 'edge', unit = 'cm', value }) {
  oneOf(known, SH_CUBE_KNOWN, 'known');
  const U = unitOf(unit);
  const v = need(value, 'value', { min: 0, exclusiveMin: true, max: SH_VALUE_MAX });
  const a = { edge: v, face: v / Math.SQRT2, space: v / Math.sqrt(3), volume: Math.cbrt(v), surface: Math.sqrt(v / 6) }[known];
  const first = {
    edge: [],
    face: [row('Edge', `${w(v)} / √2`, q(a, U.l))],
    space: [row('Edge', `${w(v)} / √3`, q(a, U.l))],
    volume: [row('Edge', `∛${w(v)}`, q(a, U.l))],
    surface: [row('Edge', `√(${w(v)} / 6)`, q(a, U.l))],
  }[known];
  const V = a ** 3, S = 6 * a * a;
  const lit = litresOf(V, U);
  const rest = [
    ['face', row('Face diagonal', `${w(a)} x √2`, q(a * Math.SQRT2, U.l))],
    ['space', row('Space diagonal', `${w(a)} x √3`, q(a * Math.sqrt(3), U.l))],
    ['volume', row('Volume', `${w(a)}³`, q(V, U.v))],
    ['surface', row('Surface area', `6 x ${w(a)}²`, q(S, U.a))],
  ].filter(([key]) => key !== known).map(([, r]) => r);
  return {
    values: {
      volume: q(V, U.v),
      edge: q(a, U.l),
      face: q(a * Math.SQRT2, U.l),
      space: q(a * Math.sqrt(3), U.l),
      surface: q(S, U.a),
      faceArea: q(a * a, U.a),
      litres: q(lit, 'L'),
      usGal: q(lit / US_GAL, 'US gal'),
      inR: q(a / 2, U.l),
      outR: q((a * Math.sqrt(3)) / 2, U.l),
      rows: [...first, ...rest, row('Litres', `${w(V)} ${U.v} in litres`, q(lit, 'L'))],
    },
    assumptions: ['A perfect cube: six equal square faces meeting at right angles.'],
  };
}

// ---- 7. Triangular prism ---------------------------------------------------------------------

export function shTriPrism({ given = 'sss', unit = 'cm', a, b, c, base, height, length }) {
  oneOf(given, ['sss', 'bh'], 'given');
  const U = unitOf(unit);
  const Lp = len(length, 'length');
  let x, y, z, T;
  const rows = [];
  const assumptions = [];
  if (given === 'sss') {
    x = len(a, 'a'); y = len(b, 'b'); z = len(c, 'c');
    checkTriangle([[x, 'a'], [y, 'b'], [z, 'c']]);
    T = shHeron(x, y, z);
    const s = (x + y + z) / 2;
    rows.push(row('Triangle area (Heron)', `√(${w(s)} x ${w(s - x)} x ${w(s - y)} x ${w(s - z)})`, q(T, U.a)));
  } else {
    const B = len(base, 'base'), H = len(height, 'height');
    x = B; y = Math.hypot(B / 2, H); z = y;
    T = (B * H) / 2;
    rows.push(
      row('Triangle area', `${w(B)} x ${w(H)} / 2`, q(T, U.a)),
      row('Each sloping side', `√((${w(B)} / 2)² + ${w(H)}²)`, q(y, U.l)),
    );
    assumptions.push('With a base and a height the triangle is taken as isosceles (the top above the middle of the base), as in a tent or a roof; for any other triangle enter its three sides.');
  }
  const Pt = x + y + z, V = T * Lp, lateral = Pt * Lp, S = 2 * T + lateral;
  const lit = litresOf(V, U);
  rows.push(
    row('Volume', `${w(T)} x ${w(Lp)}`, q(V, U.v)),
    row('Side faces', `(${w(x)} + ${w(y)} + ${w(z)}) x ${w(Lp)}`, q(lateral, U.a)),
    row('Total surface', `2 x ${w(T)} + ${w(lateral)}`, q(S, U.a)),
    row('Litres', `${w(V)} ${U.v} in litres`, q(lit, 'L')),
  );
  return {
    values: {
      volume: q(V, U.v),
      surface: q(S, U.a),
      lateral: q(lateral, U.a),
      triangle: q(T, U.a),
      trianglePerimeter: q(Pt, U.l),
      sides: `${shNum(x)}, ${shNum(y)}, ${shNum(z)} ${U.l}`,
      litres: q(lit, 'L'),
      usGal: q(lit / US_GAL, 'US gal'),
      rows,
    },
    assumptions: [...assumptions, 'A right prism: the two triangular ends are equal and parallel, and the side faces are rectangles.'],
  };
}

// ---- 8. Hemisphere ---------------------------------------------------------------------------

export function shHemisphere({ known = 'r', unit = 'cm', value }) {
  oneOf(known, ['r', 'd', 'V', 'S'], 'known');
  const U = unitOf(unit);
  const v = need(value, 'value', { min: 0, exclusiveMin: true, max: SH_VALUE_MAX });
  const r = { r: v, d: v / 2, V: Math.cbrt((3 * v) / (2 * Math.PI)), S: Math.sqrt(v / (3 * Math.PI)) }[known];
  const first = {
    r: [],
    d: [row('Radius', `${w(v)} / 2`, q(r, U.l))],
    V: [row('Radius', `∛(3 x ${w(v)} / (2π))`, q(r, U.l))],
    S: [row('Radius', `√(${w(v)} / (3π))`, q(r, U.l))],
  }[known];
  const V = (2 / 3) * Math.PI * r ** 3, curved = 2 * Math.PI * r * r, flat = Math.PI * r * r, total = curved + flat;
  const lit = litresOf(V, U);
  const rest = [
    ['V', row('Volume', `2/3 x π x ${w(r)}³`, q(V, U.v))],
    ['curved', row('Curved surface', `2 x π x ${w(r)}²`, q(curved, U.a))],
    ['flat', row('Flat base (circle)', `π x ${w(r)}²`, q(flat, U.a))],
    ['S', row('Total surface', `3 x π x ${w(r)}²`, q(total, U.a))],
  ].filter(([key]) => key !== known).map(([, x]) => x);
  return {
    values: {
      volume: q(V, U.v),
      radius: q(r, U.l),
      diameter: q(2 * r, U.l),
      curved: q(curved, U.a),
      flat: q(flat, U.a),
      total: q(total, U.a),
      litres: q(lit, 'L'),
      usGal: q(lit / US_GAL, 'US gal'),
      rows: [...first, ...rest, row('Litres', `${w(V)} ${U.v} in litres`, q(lit, 'L'))],
    },
    assumptions: ['An exact half of a solid sphere. For a bowl or a dome, use the inside radius to get what it holds.'],
  };
}

// ---- 9. Rhombus ---------------------------------------------------------------------------------

export const SH_RHOMBUS_GIVEN = ['pq', 'sangle', 'sh', 'sp', 'sarea'];

export function shRhombus({ given = 'pq', unit = 'cm', side, p, q: qd, angle, height, area }) {
  oneOf(given, SH_RHOMBUS_GIVEN, 'given');
  const U = unitOf(unit);
  let s, alpha; // side and the acute angle in degrees
  const rows = [];
  if (given === 'pq') {
    const d1 = len(p, 'p'), d2 = len(qd, 'q');
    s = Math.hypot(d1 / 2, d2 / 2);
    alpha = (2 * Math.atan(Math.min(d1, d2) / Math.max(d1, d2))) / DEG;
    rows.push(
      row('Side', `√((${w(d1)} / 2)² + (${w(d2)} / 2)²)`, q(s, U.l)),
      row('Acute angle', `2 x atan(${w(Math.min(d1, d2))} / ${w(Math.max(d1, d2))})`, q(alpha, '°', 4)),
    );
  } else {
    s = len(side, 'side');
    if (given === 'sangle') {
      const t = need(angle, 'angle', { min: 0, exclusiveMin: true, max: 179.99 });
      alpha = Math.min(t, 180 - t);
    } else if (given === 'sh') {
      const h = len(height, 'height');
      if (h > s) throw err('above_max', 'height');
      alpha = Math.asin(clamp1(h / s)) / DEG;
      rows.push(row('Acute angle', `asin(${w(h)} / ${w(s)})`, q(alpha, '°', 4)));
    } else if (given === 'sp') {
      const d = len(p, 'p');
      if (d >= 2 * s) throw err('above_max', 'p');
      const other = 2 * Math.sqrt(s * s - (d / 2) ** 2);
      alpha = (2 * Math.atan(Math.min(d, other) / Math.max(d, other))) / DEG;
      rows.push(
        row('Other diagonal', `2 x √(${w(s)}² - (${w(d)} / 2)²)`, q(other, U.l)),
        row('Acute angle', `2 x atan(${w(Math.min(d, other))} / ${w(Math.max(d, other))})`, q(alpha, '°', 4)),
      );
    } else {
      const ar = need(area, 'area', { min: 0, exclusiveMin: true, max: SH_VALUE_MAX });
      if (ar > s * s * (1 + 1e-12)) throw err('above_max', 'area');
      alpha = Math.asin(clamp1(ar / (s * s))) / DEG;
      rows.push(row('Acute angle', `asin(${w(ar)} / ${w(s)}²)`, q(alpha, '°', 4)));
    }
  }
  const rad = alpha * DEG;
  const A = s * s * Math.sin(rad), h = s * Math.sin(rad);
  const long = 2 * s * Math.cos(rad / 2), short = 2 * s * Math.sin(rad / 2);
  rows.push(
    row('Area', `${w(s)}² x sin(${w(alpha)}°)`, q(A, U.a)),
    row('Height', `${w(s)} x sin(${w(alpha)}°)`, q(h, U.l)),
    row('Long diagonal', `2 x ${w(s)} x cos(${w(alpha / 2)}°)`, q(long, U.l)),
    row('Short diagonal', `2 x ${w(s)} x sin(${w(alpha / 2)}°)`, q(short, U.l)),
    row('Perimeter', `4 x ${w(s)}`, q(4 * s, U.l)),
  );
  return {
    values: {
      area: q(A, U.a),
      side: q(s, U.l),
      perimeter: q(4 * s, U.l),
      height: q(h, U.l),
      long: q(long, U.l),
      short: q(short, U.l),
      acute: q(alpha, '°', 4),
      obtuse: q(180 - alpha, '°', 4),
      inradius: q(h / 2, U.l),
      rows,
    },
    assumptions: ['A rhombus has four equal sides; its diagonals cross at right angles and halve each other. With a 90° angle it is a square.'],
  };
}

// ---- 10. Distance between two points --------------------------------------------------------

const intGcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
// √n for a whole number n: [outside, inside] with inside square free.
export function shSurd(n) {
  let out = 1, inside = n;
  for (let i = 2; i * i <= inside; i += 1) {
    while (inside % (i * i) === 0) { inside /= i * i; out *= i; }
  }
  return [out, inside];
}
function lineEq(x1, y1, x2, y2) {
  // A x + B y = C through the two points, with whole numbers when possible.
  let A = y2 - y1, B = x1 - x2, C = A * x1 + B * y1;
  if ([A, B, C].every(Number.isInteger)) {
    const g = intGcd(intGcd(A, B), C) || 1;
    A /= g; B /= g; C /= g;
  }
  if (A < 0 || (A === 0 && B < 0)) { A = -A; B = -B; C = -C; }
  return { A, B, C };
}
const termText = (coef, v, first) => {
  if (coef === 0) return '';
  const sign = coef < 0 ? (first ? '-' : ' - ') : (first ? '' : ' + ');
  const mag = Math.abs(coef);
  return `${sign}${mag === 1 && v ? '' : shNum(mag)}${v}`;
};
export function shStandardText(A, B, C) {
  const lhs = `${termText(A, 'x', true)}${termText(B, 'y', A === 0)}`;
  return `${lhs} = ${shNum(C)}`;
}
export function shSlopeText(m, b) {
  if (m === 0) return `y = ${shNum(b)}`;
  const mt = m === 1 ? '' : m === -1 ? '-' : shNum(m);
  const br = round(b, 4);
  return `y = ${mt}x${br === 0 ? '' : br > 0 ? ` + ${shNum(br)}` : ` - ${shNum(-br)}`}`;
}

export function shDistance({ dims = '2d', x1, y1, z1, x2, y2, z2 }) {
  oneOf(dims, ['2d', '3d'], 'dims');
  const three = dims === '3d';
  const ax = coord(x1, 'x1'), ay = coord(y1, 'y1'), az = three ? coord(z1, 'z1') : 0;
  const bx = coord(x2, 'x2'), by = coord(y2, 'y2'), bz = three ? coord(z2, 'z2') : 0;
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const sq = dx * dx + dy * dy + dz * dz;
  const dist = Math.sqrt(sq);
  let exact = null;
  if (Number.isInteger(sq) && sq > 0 && sq <= 1e12) {
    const [o, i] = shSurd(sq);
    exact = i === 1 ? String(o) : o === 1 ? `√${i}` : `${o}√${i}`;
  }
  const rows = [
    row('Δx', `${w(bx)} - ${w(ax)}`, q(dx)),
    row('Δy', `${w(by)} - ${w(ay)}`, q(dy)),
    ...(three ? [row('Δz', `${w(bz)} - ${w(az)}`, q(dz))] : []),
    row('Sum of squares', three ? `${w(dx)}² + ${w(dy)}² + ${w(dz)}²` : `${w(dx)}² + ${w(dy)}²`, q(sq)),
    row('Distance', `√${w(sq)}`, q(dist)),
  ];
  const mid = three ? `(${shNum((ax + bx) / 2)}, ${shNum((ay + by) / 2)}, ${shNum((az + bz) / 2)})` : `(${shNum((ax + bx) / 2)}, ${shNum((ay + by) / 2)})`;
  let slope = null, equation, standard = null, angle = null;
  const same = sq === 0;
  if (three) {
    equation = same ? 'One point: no line' : `(x, y, z) = (${shNum(ax)}, ${shNum(ay)}, ${shNum(az)}) + t x (${shNum(dx)}, ${shNum(dy)}, ${shNum(dz)})`;
  } else if (same) {
    equation = 'One point: no line';
  } else if (dx === 0) {
    slope = 'undefined (vertical line)';
    equation = `x = ${shNum(ax)}`;
    const L = lineEq(ax, ay, bx, by);
    standard = shStandardText(L.A, L.B, L.C);
    angle = q(90, '°', 4);
  } else {
    const m = dy / dx, b = ay - m * ax;
    slope = shNum(m, 6);
    if (Number.isInteger(dx) && Number.isInteger(dy) && dy !== 0) {
      const g = intGcd(dy, dx);
      const num = Math.abs(dy) / g, den = Math.abs(dx) / g;
      if (den !== 1) slope = `${dx * dy < 0 ? '-' : ''}${num}/${den} = ${shNum(m, 6)}`;
    }
    equation = shSlopeText(m, b);
    const L = lineEq(ax, ay, bx, by);
    standard = shStandardText(L.A, L.B, L.C);
    angle = q(Math.atan(m) / DEG, '°', 4);
    rows.push(row('Slope m', `${w(dy)} / ${w(dx)}`, q(m)), row('Intercept b', `${w(ay)} - ${w(m)} x ${w(ax)}`, q(b)));
  }
  return {
    values: {
      distance: q(dist),
      exact,
      squared: q(sq),
      midpoint: mid,
      dx: q(dx), dy: q(dy), dz: three ? q(dz) : null,
      slope,
      equation,
      standard,
      angle,
      rows,
    },
    assumptions: [three
      ? 'Straight line distance in 3D (Euclidean); the line through the points is written with a parameter t (t = 0 at the first point, t = 1 at the second).'
      : 'Straight line distance on a flat plane (Euclidean), in the same unit as the coordinates. For places on the Earth use latitude and longitude with the bearing calculator.'],
  };
}

// ---- 11. Intersection of two lines --------------------------------------------------------

// A line typed as "y = 2x + 1", "3x - 2y = 4", "x = 5" or two points
// "(1, 2) (3, 5)". Returns { A, B, C } for A x + B y = C.
const NUM = '(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
const TERM_RE = new RegExp(`^(${NUM}(?:/${NUM})?)?([xy])?(?:/(${NUM}))?$`);
const numOf = (t) => {
  if (!t) return 1;
  const [p, r] = t.split('/');
  const v = r === undefined ? Number(p) : Number(p) / Number(r);
  return v;
};
function sideTerms(side, field) {
  const out = { x: 0, y: 0, c: 0 };
  if (side === '') throw err('invalid_equation', field);
  const parts = side.replace(/-/g, '+-').split('+');
  parts.forEach((raw, i) => {
    if (raw === '') { if (i === 0) return; throw err('invalid_equation', field); }
    let t = raw, sign = 1;
    if (t.startsWith('-')) { sign = -1; t = t.slice(1); }
    if (t === '') throw err('invalid_equation', field);
    const m = TERM_RE.exec(t);
    if (!m || (!m[1] && !m[2])) throw err('invalid_equation', field);
    let v = numOf(m[1]);
    if (m[3] !== undefined) {
      if (!m[2]) throw err('invalid_equation', field);
      v /= Number(m[3]);
    }
    if (!Number.isFinite(v)) throw err('invalid_equation', field);
    out[m[2] || 'c'] += sign * v;
  });
  return out;
}
export function shParseLine(text, field) {
  if (typeof text !== 'string' || text.trim() === '') throw err('required', field);
  const s = text.toLowerCase().replace(/[\u2212\u2012\u2013\u2014]/g, '-').replace(/[×·*]/g, '');
  if (s.includes('(')) {
    const pts = [...s.matchAll(/\(([^()]*)\)/g)].map((m) => {
      const inner = m[1].trim();
      const bits = (inner.includes(';') ? inner.split(';').map((x) => x.replace(',', '.')) : inner.split(',')).map((x) => x.trim());
      if (bits.length !== 2 || bits.some((x) => !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(x))) throw err('invalid_equation', field);
      return bits.map(Number);
    });
    if (pts.length !== 2 || s.replace(/\([^()]*\)/g, '').replace(/[\s,;and]/g, '') !== '') throw err('invalid_equation', field);
    const [[x1, y1], [x2, y2]] = pts;
    for (const v of [x1, y1, x2, y2]) if (Math.abs(v) > SH_COORD_MAX) throw err('above_max', field);
    if (x1 === x2 && y1 === y2) throw err('division_by_zero', field);
    return { ...lineEq(x1, y1, x2, y2), points: [[x1, y1], [x2, y2]] };
  }
  const eq = s.replace(/\s+/g, '');
  const halves = eq.split('=');
  if (halves.length !== 2) throw err('invalid_equation', field);
  const L = sideTerms(halves[0], field), R = sideTerms(halves[1], field);
  const A = L.x - R.x, B = L.y - R.y, C = R.c - L.c;
  if (A === 0 && B === 0) throw err('invalid_equation', field);
  for (const v of [A, B, C]) if (Math.abs(v) > SH_COORD_MAX) throw err('above_max', field);
  return { A: A + 0, B: B + 0, C: C + 0, points: null }; // + 0 turns -0 into 0
}
const lineText = ({ A, B, C }) => (B === 0 ? `x = ${shNum(C / A)}` : shSlopeText(-A / B, C / B));
// Exact fraction n / d for whole numbers, else null.
const frac = (n, d) => {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0 || Math.abs(n) > 1e15 || Math.abs(d) > 1e15) return null;
  const g = intGcd(n, d) || 1;
  let a = n / g, b = d / g;
  if (b < 0) { a = -a; b = -b; }
  return b === 1 ? String(a) : `${a}/${b}`;
};

export function shLines({ line1, line2 }) {
  const l1 = shParseLine(line1, 'line1'), l2 = shParseLine(line2, 'line2');
  const det = l1.A * l2.B - l2.A * l1.B;
  const scale = (Math.abs(l1.A) + Math.abs(l1.B)) * (Math.abs(l2.A) + Math.abs(l2.B));
  const parallel = Math.abs(det) <= 1e-12 * scale;
  const dot = l1.A * l2.A + l1.B * l2.B;
  const angle = parallel ? 0 : Math.atan2(Math.abs(det), Math.abs(dot)) / DEG;
  const rows = [
    row('Line 1 as A₁x + B₁y = C₁', shStandardText(l1.A, l1.B, l1.C), null),
    row('Line 2 as A₂x + B₂y = C₂', shStandardText(l2.A, l2.B, l2.C), null),
    row('Determinant A₁B₂ - A₂B₁', `${w(l1.A)} x ${w(l2.B)} - ${w(l2.A)} x ${w(l1.B)}`, q(det)),
  ];
  let point, x = null, y = null, exact = null, relation;
  if (parallel) {
    // Same line when one equation is a multiple of the other.
    const k = Math.abs(l1.A) > Math.abs(l1.B) ? l2.A / l1.A : l2.B / l1.B;
    const identical = Math.abs(l2.C - k * l1.C) <= 1e-9 * Math.max(1, Math.abs(l2.C), Math.abs(k * l1.C));
    relation = identical ? 'Identical: the same line' : 'Parallel: they never meet';
    point = identical ? 'Every point of the line (the lines are the same)' : 'None: the lines are parallel';
    if (!identical) {
      const n1 = Math.hypot(l1.A, l1.B);
      const gap = Math.abs(l2.C / k - l1.C) / n1;
      rows.push(row('Gap between the lines', `|C₂ / k - C₁| / √(A₁² + B₁²), k = ${w(k, 6)}`, q(gap)));
    }
  } else {
    x = (l1.C * l2.B - l2.C * l1.B) / det;
    y = (l1.A * l2.C - l2.A * l1.C) / det;
    point = `(${shNum(x, 6)}, ${shNum(y, 6)})`;
    const fx = frac(l1.C * l2.B - l2.C * l1.B, det), fy = frac(l1.A * l2.C - l2.A * l1.C, det);
    if (fx && fy && (fx.includes('/') || fy.includes('/'))) exact = `(${fx}, ${fy})`;
    relation = Math.abs(dot) <= 1e-12 * scale ? 'Perpendicular: they cross at 90°' : 'They cross at one point';
    rows.push(
      row('x = (C₁B₂ - C₂B₁) / det', `(${w(l1.C)} x ${w(l2.B)} - ${w(l2.C)} x ${w(l1.B)}) / ${w(det)}`, q(x)),
      row('y = (A₁C₂ - A₂C₁) / det', `(${w(l1.A)} x ${w(l2.C)} - ${w(l2.A)} x ${w(l1.C)}) / ${w(det)}`, q(y)),
      row('Angle between the lines', `atan(|det| / |A₁A₂ + B₁B₂|)`, q(angle, '°')),
    );
  }
  const slope = (l) => (l.B === 0 ? 'undefined (vertical)' : shNum(-l.A / l.B, 6));
  // The chart: both lines at 41 points across x0 ± half. Crossing lines are
  // centred on the crossing, half = the larger of 2 and half its distance
  // from x = 0. Parallel lines are centred on x = 0, half wide enough for the
  // lines to climb or fall by their vertical gap (at least 2). A vertical line
  // has no y for each x: it is drawn as a mark at its x, which is also the crossing.
  const yAt = (l, xx) => (l.B === 0 ? null : clean(round((l.C - l.A * xx) / l.B, 9)));
  let x0 = 0, half = 2;
  if (!parallel) {
    x0 = x; half = Math.max(2, Math.abs(x) / 2);
  } else if (l1.B !== 0 && l2.B !== 0 && l1.A !== 0) {
    half = Math.max(2, Math.abs(l1.C / l1.B - l2.C / l2.B) / Math.abs(l1.A / l1.B));
  }
  const drawn = l1.B !== 0 || l2.B !== 0;
  const points = drawn ? Array.from({ length: 41 }, (_, i) => {
    const xx = i === 20 ? x0 : x0 + (half * (i - 20)) / 20;
    return { x: clean(round(xx, 9)), y1: yAt(l1, xx), y2: yAt(l2, xx) };
  }) : [];
  return {
    values: {
      points,
      crossX: !parallel && l1.B !== 0 && l2.B !== 0 ? q(x) : null,
      vertical1: drawn && l1.B === 0 ? q(l1.C / l1.A) : null,
      vertical2: drawn && l2.B === 0 ? q(l2.C / l2.A) : null,
      point,
      x: x === null ? null : q(x),
      y: y === null ? null : q(y),
      exact,
      relation,
      // Six decimals, so the page rounds the angle once (atan 8 = 82.874984° shows as 82.87).
      angle: q(angle, '°'),
      eq1: lineText(l1),
      eq2: lineText(l2),
      slope1: slope(l1),
      slope2: slope(l2),
      rows,
    },
    assumptions: ['Both lines are straight and endless (not segments), on a flat x, y plane.'],
  };
}

// ---- 12. Latitude and longitude formats -----------------------------------------------------

// Parse one coordinate: decimal degrees (48.8566, -2.35, 48.8566 N),
// degrees and decimal minutes (48 51.396 N, 48°51.396'N) or degrees, minutes
// and seconds (48°51'23.76"N, N 48 51 23.76). Returns signed decimal degrees.
export function shParseCoord(text, kind, field) {
  if (typeof text !== 'string' || text.trim() === '') throw err('required', field);
  let s = text.trim().toUpperCase().replace(/[\u2212\u2012\u2013\u2014]/g, '-').replace(/,(?=\d)/g, '.');
  const letters = s.match(/[A-Z]/g) || [];
  const allowed = kind === 'lat' ? ['N', 'S'] : ['E', 'W'];
  if (letters.length > 1 || letters.some((l) => !allowed.includes(l))) throw err('invalid_coordinate', field);
  const hemi = letters[0] || null;
  s = s.replace(/[A-Z]/g, ' ');
  let sign = 1;
  if (/^\s*-/.test(s)) { sign = -1; s = s.replace('-', ' '); }
  if (/^\s*\+/.test(s)) s = s.replace('+', ' ');
  if (/[^0-9.\s°º'"′″:]/.test(s) || /-/.test(s)) throw err('invalid_coordinate', field);
  const nums = s.split(/[\s°º'"′″:]+/).filter(Boolean);
  if (nums.length < 1 || nums.length > 3 || nums.some((x) => !/^(\d+\.?\d*|\.\d+)$/.test(x))) throw err('invalid_coordinate', field);
  const [d, m = 0, sec = 0] = nums.map(Number);
  // Only the last part may carry decimals; minutes and seconds stay below 60.
  if (nums.slice(0, -1).some((x) => x.includes('.')) || m >= 60 || sec >= 60) throw err('invalid_coordinate', field);
  if (hemi && sign < 0) throw err('invalid_coordinate', field);
  let dd = d + m / 60 + sec / 3600;
  if (hemi === 'S' || hemi === 'W' || sign < 0) dd = -dd;
  const max = kind === 'lat' ? 90 : 180;
  if (Math.abs(dd) > max) throw err('invalid_coordinate', field);
  return { dd, format: ['DD', 'DDM', 'DMS'][nums.length - 1] };
}

export function shDms(dd, kind) {
  const letter = kind === 'lat' ? (dd < 0 ? 'S' : 'N') : (dd < 0 ? 'W' : 'E');
  const hundredths = Math.round(Math.abs(dd) * 360000);
  const deg = Math.floor(hundredths / 360000), rest = hundredths - deg * 360000;
  const min = Math.floor(rest / 6000), sec = (rest - min * 6000) / 100;
  return { text: `${deg}°${min}'${sec.toFixed(2)}"${letter}`, deg, min, sec, letter };
}
export function shDdm(dd, kind) {
  const letter = kind === 'lat' ? (dd < 0 ? 'S' : 'N') : (dd < 0 ? 'W' : 'E');
  const units = Math.round(Math.abs(dd) * 600000); // 1/10000 of a minute
  const deg = Math.floor(units / 600000), min = (units - deg * 600000) / 10000;
  return { text: `${deg}°${min.toFixed(4)}'${letter}`, deg, min, letter };
}

export function shCoordinates({ lat, lon }) {
  const a = shParseCoord(lat, 'lat', 'lat'), b = shParseCoord(lon, 'lon', 'lon');
  const la = round(a.dd, 6), lo = round(b.dd, 6);
  const dmsA = shDms(a.dd, 'lat'), dmsB = shDms(b.dd, 'lon');
  const ddmA = shDdm(a.dd, 'lat'), ddmB = shDdm(b.dd, 'lon');
  const ddText = (x) => clean(x).toFixed(6);
  const steps = (dd, kind) => {
    const abs = Math.abs(dd), deg = Math.floor(abs), minutes = (abs - deg) * 60;
    const name = kind === 'lat' ? 'Latitude' : 'Longitude';
    return [
      row(`${name}: whole degrees`, `${shNum(abs, 6)} → ${deg}°`, null),
      row(`${name}: minutes`, `${shNum(abs - deg, 6)} x 60 = ${shNum(minutes, 4)}'`, null),
      row(`${name}: seconds`, `${shNum(minutes - Math.floor(minutes), 6)} x 60 = ${shNum((minutes - Math.floor(minutes)) * 60, 2)}"`, null),
    ];
  };
  return {
    values: {
      decimal: `${ddText(la)}, ${ddText(lo)}`,
      dms: `${dmsA.text} ${dmsB.text}`,
      ddm: `${ddmA.text} ${ddmB.text}`,
      latDd: ddText(la),
      lonDd: ddText(lo),
      latDms: dmsA.text,
      lonDms: dmsB.text,
      latDdm: ddmA.text,
      lonDdm: ddmB.text,
      read: `${a.format === 'DD' ? 'decimal degrees' : a.format === 'DDM' ? 'degrees and decimal minutes' : 'degrees, minutes and seconds'} / ${b.format === 'DD' ? 'decimal degrees' : b.format === 'DDM' ? 'degrees and decimal minutes' : 'degrees, minutes and seconds'}`,
      rows: [...steps(a.dd, 'lat'), ...steps(b.dd, 'lon')],
    },
    assumptions: ['North and east are positive, south and west negative. Decimal degrees are shown to 6 places (about 0.1 m), seconds to 2 places (about 0.3 m) and decimal minutes to 4 places (about 0.2 m).'],
  };
}

// ---- 13. Bearing and distance between two latitude and longitude points ----------------------

export const SH_WINDS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const shCompass = (b) => SH_WINDS[Math.round((((b % 360) + 360) % 360) / 22.5) % 16];

export function shBearing({ lat1, lon1, lat2, lon2 }) {
  const p1 = { lat: need(lat1, 'lat1', { min: -90, max: 90 }), lon: need(lon1, 'lon1', { min: -180, max: 180 }) };
  const p2 = { lat: need(lat2, 'lat2', { min: -90, max: 90 }), lon: need(lon2, 'lon2', { min: -180, max: 180 }) };
  if (p1.lat === p2.lat && (p1.lon === p2.lon || Math.abs(p1.lat) === 90 || Math.abs(p1.lon - p2.lon) === 360)) throw err('same_place', 'lat2');
  const km = distanceKm(p1, p2);
  const initial = initialBearing(p1, p2);
  const final = (initialBearing(p2, p1) + 180) % 360;
  const back = (initial + 180) % 360;
  const reverse = (final + 180) % 360;
  // Great-circle midpoint.
  const f1 = p1.lat * DEG, f2 = p2.lat * DEG, l1 = p1.lon * DEG, dl = (p2.lon - p1.lon) * DEG;
  const bx = Math.cos(f2) * Math.cos(dl), by = Math.cos(f2) * Math.sin(dl);
  const fm = Math.atan2(Math.sin(f1) + Math.sin(f2), Math.sqrt((Math.cos(f1) + bx) ** 2 + by * by));
  const lm = l1 + Math.atan2(by, Math.cos(f1) + bx);
  const lonM = ((lm / DEG + 540) % 360) - 180;
  const df = f2 - f1;
  const hav = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(hav), Math.sqrt(1 - hav));
  const assumptions = ['Great-circle bearings and distance on a sphere of radius 6371.0088 km (the mean Earth radius): the shortest path over the Earth, accurate to about 0.5% against the real, slightly flattened Earth. Bearings are from true north, not magnetic north.'];
  if (Math.abs(p1.lat) === 90 || Math.abs(p2.lat) === 90) assumptions.push('At a pole every direction is south (or north), so a bearing to or from a pole is only a convention.');
  if (km > 20000) assumptions.push('The points are almost opposite each other on the globe, so many great circles join them and the bearing can change a lot with a tiny move.');
  return {
    values: {
      initial: q(initial, '°', 2),
      compass: shCompass(initial),
      final: q(final, '°', 2),
      finalCompass: shCompass(final),
      back: q(back, '°', 2),
      reverse: q(reverse, '°', 2),
      km: q(km, 'km', 3),
      miles: q(km / KM_PER_MILE, 'mi', 3),
      nmi: q(km / KM_PER_NAUTICAL_MILE, 'nmi', 3),
      midpoint: `${shNum(fm / DEG, 6)}, ${shNum(lonM, 6)}`,
      rows: [
        row('Δφ (latitude difference)', `${w(p2.lat, 6)}° - ${w(p1.lat, 6)}°`, q(p2.lat - p1.lat, '°')),
        row('Δλ (longitude difference)', `${w(p2.lon, 6)}° - ${w(p1.lon, 6)}°`, q(p2.lon - p1.lon, '°')),
        row('Haversine a', 'sin²(Δφ / 2) + cos φ₁ x cos φ₂ x sin²(Δλ / 2)', q(hav, undefined, 9)),
        row('Central angle c', `2 x atan2(√a, √(1 - a))`, q(c / DEG, '°')),
        row('Distance', `6371.0088 km x ${w(c, 6)} rad`, q(km, 'km', 3)),
        row('Initial bearing', 'atan2(sin Δλ x cos φ₂, cos φ₁ x sin φ₂ - sin φ₁ x cos φ₂ x cos Δλ)', q(initial, '°', 2)),
        row('Final bearing', '(bearing from B to A + 180°) mod 360°', q(final, '°', 2)),
      ],
    },
    assumptions,
  };
}

// ---- 14. Map and model scale ---------------------------------------------------------------

export const SH_SCALE_UNITS = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 };
const scaleUnit = (u, field) => {
  if (!SH_SCALE_UNITS[u]) throw err('invalid_option', field);
  return SH_SCALE_UNITS[u];
};
export const SH_COMMON_SCALES = [
  [25, 'Architectural details'],
  [50, 'Building plans and sections'],
  [87, 'H0 model railways'],
  [100, 'Floor plans'],
  [1000, 'Site plans'],
  [25000, 'Hiking maps'],
  [50000, 'Topographic maps'],
];
const ratioText = (n) => (n >= 1 ? `1:${group(n, n >= 100 ? 0 : 4)}` : `${group(1 / n, 4)}:1`);
// A length in metres in a readable unit of the same system as `unit`.
function readable(m, unit) {
  const imperial = ['in', 'ft', 'yd', 'mi'].includes(unit);
  if (imperial) {
    if (m >= 1609.344) return q(m / 1609.344, 'mi', 4);
    if (m >= 0.3048) return q(m / 0.3048, 'ft', 4);
    return q(m / 0.0254, 'in', 4);
  }
  if (m >= 1000) return q(m / 1000, 'km', 4);
  if (m >= 1) return q(m, 'm', 4);
  if (m >= 0.01) return q(m * 100, 'cm', 4);
  return q(m * 1000, 'mm', 4);
}

export function shScale({ mode = 'real', scale, scaled, scaledUnit = 'cm', real, realUnit = 'm' }) {
  oneOf(mode, ['real', 'scaled', 'scale'], 'mode');
  const ks = scaleUnit(scaledUnit, 'scaledUnit'), kr = scaleUnit(realUnit, 'realUnit');
  let n, sM, rM;
  const rows = [];
  if (mode === 'scale') {
    sM = len(scaled, 'scaled') * ks;
    rM = need(real, 'real', { min: 0, exclusiveMin: true, max: 1e9 }) * kr;
    n = rM / sM;
    if (n > 1e9 || n < 1e-6) throw err(n > 1e9 ? 'above_max' : 'below_min', 'real');
    rows.push(
      row('Both lengths in metres', `${w(scaled)} ${scaledUnit} = ${shNum(sM, 6)} m; ${w(real)} ${realUnit} = ${shNum(rM, 6)} m`, null),
      row('Scale factor n', `${shNum(rM, 6)} / ${shNum(sM, 6)}`, q(n)),
    );
  } else {
    n = need(scale, 'scale', { min: 0, exclusiveMin: true, max: 1e7 });
    if (mode === 'real') {
      sM = len(scaled, 'scaled') * ks;
      rM = sM * n;
      rows.push(row('Real size', `${w(scaled)} ${scaledUnit} x ${shNum(n)}`, q(scaled * n, scaledUnit)));
    } else {
      rM = need(real, 'real', { min: 0, exclusiveMin: true, max: 1e9 }) * kr;
      sM = rM / n;
      rows.push(row('Scaled size', `${w(real)} ${realUnit} / ${shNum(n)}`, q(real / n, realUnit)));
    }
  }
  const realQ = q(rM / kr, realUnit), scaledQ = q(sM / ks, scaledUnit);
  rows.push(
    row('Real size in your unit', `${shNum(rM, 6)} m / ${shNum(kr, 6)}`, realQ),
    row('Scaled size in your unit', `${shNum(sM, 6)} m / ${shNum(ks, 6)}`, scaledQ),
  );
  const headline = mode === 'scale' ? ratioText(n)
    : mode === 'real' ? `${group(rM / kr, 4)} ${realUnit}`
      : `${group(sM / ks, 4)} ${scaledUnit}`;
  return {
    values: {
      headline,
      scale: ratioText(n),
      factor: q(n),
      real: realQ,
      scaled: scaledQ,
      realReadable: readable(rM, realUnit),
      perCm: readable(0.01 * n, 'm'),
      perIn: readable(0.0254 * n, 'ft'),
      working: rows,
      rows: SH_COMMON_SCALES.map(([k, use]) => ({
        scale: `1:${group(k, 0)}`,
        use,
        perCm: readable(0.01 * k, 'm'),
        realOf: readable(sM * k, realUnit),
        scaledOf: readable(rM / k, scaledUnit),
      })),
    },
    assumptions: ['A scale 1:n means one unit on the map, plan or model stands for n of the same unit in reality, whatever the unit.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    shArea, shPerimeter, shRectangle, shPolygon, shCuboid, shCube, shTriPrism, shHemisphere,
    shRhombus, shDistance, shLines, shCoordinates, shBearing, shScale,
  },
};
