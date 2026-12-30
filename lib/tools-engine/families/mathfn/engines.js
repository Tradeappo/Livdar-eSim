// Family mathfn: engine functions (owned by its builder).
//
// Functions and transformations for school and university maths, each with
// its working: the average rate of change, coterminal angles, parabolas, the
// point slope form of a line, the law of sines with the ambiguous case,
// absolute value equations and inequalities, FOIL expansion, hyperbolic
// functions, quaternions, rotations of points and trigonometric identities.
// Pure functions; every input is checked here. Exact fractions (BigInt
// rationals) are used wherever a coefficient or a solution is shown as a
// fraction, so the working never carries a floating point error.

import { EngineInputError, round } from '../../core.js';
import { maFromNum, maGcdBig, maShowQ, maParseFraction, maSqrtSimplify, maIsqrt, maSup } from '../maths/engines.js';
import { alEvaluate, alSci, alPiForm, alTrigDeg } from '../algebra/engines.js';
import { gsParseNumbers } from '../geomstats/engines.js';

const err = (code, field) => new EngineInputError(code, field);
const pick = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};
const need = (v, field, { min = -Infinity, max = Infinity, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const textIn = (v, field, max = 60) => {
  if (typeof v !== 'string' || !v.trim()) throw err('required', field);
  const t = v.trim();
  if (t.length > max) throw err('too_long', field);
  return t;
};
const DEG = Math.PI / 180;

// ---- Number text ----------------------------------------------------------------

// A plain number for the working: up to `s` significant digits, no thousands
// separators (points and lists use commas), never "-0", scientific when very
// large or very small.
export function xaNum(x, s = 10) {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-9) return alSci(x, Math.min(s, 10));
  const r = Number(x.toPrecision(s));
  if (r === 0) return '0';
  const t = String(r);
  return /e/.test(t) ? alSci(r, s) : t;
}
// Snap rounding noise to zero or to a whole number (sin 180° is 0, not 1.2e-16).
const snap = (x, scale = 1) => {
  const tol = 1e-12 * Math.max(1, Math.abs(scale));
  if (Math.abs(x) < tol) return 0;
  const r = Math.round(x);
  return Math.abs(x - r) < tol ? r : x;
};
const snapDeg = (d) => (Math.abs(d - Math.round(d)) < 1e-9 * Math.max(1, Math.abs(d)) ? Math.round(d) + 0 : d);
const par = (s) => (String(s).startsWith('-') ? `(${s})` : String(s));
const qn = (n) => ({ n: Object.is(n, -0) ? 0 : n });
const deg = (n) => ({ n: Object.is(n, -0) ? 0 : n, u: '°' });
const pt = (x, y) => `(${x}, ${y})`;

// ---- Exact rationals (BigInt) ---------------------------------------------------

const babs = (x) => (x < 0n ? -x : x);
const Q = (n, d = 1n) => {
  if (d === 0n) throw new Error('zero denominator');
  if (d < 0n) { n = -n; d = -d; }
  const g = maGcdBig(n, d) || 1n;
  return { n: n / g, d: d / g };
};
const qadd = (x, y) => Q(x.n * y.d + y.n * x.d, x.d * y.d);
const qsub = (x, y) => Q(x.n * y.d - y.n * x.d, x.d * y.d);
const qmul = (x, y) => Q(x.n * y.n, x.d * y.d);
const qdiv = (x, y) => Q(x.n * y.d, x.d * y.n);
const qneg = (x) => ({ n: -x.n, d: x.d });
const qabs = (x) => ({ n: babs(x.n), d: x.d });
const qnum = (x) => Number(x.n) / Number(x.d);
const qint = (k) => ({ n: BigInt(k), d: 1n });
const qzero = (x) => x.n === 0n;
const qeq = (x, y) => x.n === y.n && x.d === y.d;
const qcmp = (x, y) => { const s = x.n * y.d - y.n * x.d; return s > 0n ? 1 : s < 0n ? -1 : 0; };
const qfrac = (x) => (x.d === 1n ? String(x.n) : `${x.n}/${x.d}`);
const qs = (x) => maShowQ(x);
const qOf = (x) => maFromNum(x);
const lcmBig = (a, b) => (a === 0n || b === 0n ? 0n : babs((a / maGcdBig(a, b)) * b));
const isSquareQ = (q) => {
  if (q.n < 0n) return null;
  const sn = maIsqrt(q.n); const sd = maIsqrt(q.d);
  return sn * sn === q.n && sd * sd === q.d ? Q(sn, sd) : null;
};

// A coefficient in front of a variable: "3x", "x", "-x", "(2/3)x", "1.5x".
const coefVar = (q, v) => {
  if (q.d === 1n && q.n === 1n) return v;
  if (q.d === 1n && q.n === -1n) return `-${v}`;
  const t = qs(q);
  return t.includes('/') ? `${t.startsWith('-') ? '-' : ''}(${t.replace('-', '')})${v}` : `${t}${v}`;
};
// A polynomial a_n x^n + ... from exact coefficients, highest power first.
function polyQ(coefs, v = 'x') {
  const deg0 = coefs.length - 1;
  let out = '';
  coefs.forEach((c, i) => {
    if (qzero(c)) return;
    const p = deg0 - i;
    const name = p === 0 ? '' : p === 1 ? v : `${v}${maSup(p)}`;
    const mag = qabs(c);
    const body = p === 0 ? qs(mag) : coefVar(mag, name);
    if (!out) out = c.n < 0n ? `-${body}` : body;
    else out += c.n < 0n ? ` - ${body}` : ` + ${body}`;
  });
  return out || '0';
}
// y = mx + b from exact slope and intercept.
const lineText = (m, b) => `y = ${polyQ([m, b])}`;
// "(x - 2)", "(x + 3)", "x" for the shift by h.
const shiftText = (h, v = 'x') => (qzero(h) ? v : `(${v} ${h.n > 0n ? '-' : '+'} ${qs(qabs(h))})`);

// ---- Angle text -----------------------------------------------------------------

const QUADRANT = (r) => (r === 0 ? 'axisPosX' : r === 90 ? 'axisPosY' : r === 180 ? 'axisNegX' : r === 270 ? 'axisNegY' : r < 90 ? 'q1' : r < 180 ? 'q2' : r < 270 ? 'q3' : 'q4');
export const XA_QUADRANT_TERMS = {
  q1: 'Quadrant I', q2: 'Quadrant II', q3: 'Quadrant III', q4: 'Quadrant IV',
  axisPosX: 'On the positive x axis', axisPosY: 'On the positive y axis', axisNegX: 'On the negative x axis', axisNegY: 'On the negative y axis',
};
const norm360 = (d) => { let r = snapDeg(((d % 360) + 360) % 360); if (r === 360) r = 0; return r; };
const refAngle = (r) => (r <= 90 ? r : r <= 180 ? 180 - r : r <= 270 ? r - 180 : 360 - r);
const angleIn = (text, unit, field) => {
  const a = alEvaluate(textIn(text, field), 'rad', field).value;
  const d = unit === 'deg' ? a : a / DEG;
  if (d > 1e9) throw err('above_max', field);
  if (d < -1e9) throw err('below_min', field);
  return { typed: a, deg: snapDeg(d) };
};
const piText = (d) => { const p = alPiForm(d); return p && p !== '0' ? p : null; };

// ---- 1. Average rate of change -------------------------------------------------

const POLY_MAX_DEGREE = 10;
const evalPoly = (coefs, x) => coefs.reduce((acc, c) => qadd(qmul(acc, x), c), qint(0));

export function xaAvgRate({ mode = 'poly', coeffs = '1, 0, 0', x1 = 1, x2 = 3, y1 = 2, y2 = 10 }) {
  pick(mode, ['poly', 'points'], 'mode');
  need(x1, 'x1', { min: -1e6, max: 1e6 });
  need(x2, 'x2', { min: -1e6, max: 1e6 });
  if (x1 === x2) throw err('division_by_zero', 'x2');
  const a = qOf(x1); const b = qOf(x2);
  const rows = [];
  let fa; let fb; let poly = null;
  if (mode === 'poly') {
    const cs = gsParseNumbers(typeof coeffs === 'string' ? coeffs : '', 'coeffs', 1);
    if (cs.length > POLY_MAX_DEGREE + 1) throw err('too_many_items', 'coeffs');
    let qc = cs.map(qOf);
    while (qc.length > 1 && qzero(qc[0])) qc = qc.slice(1);
    poly = polyQ(qc);
    fa = evalPoly(qc, a); fb = evalPoly(qc, b);
    rows.push({ step: 'The function', working: `f(x) = ${poly}` });
    rows.push({ step: 'Value at the start', working: `f(${qs(a)}) = ${qs(fa)}` });
    rows.push({ step: 'Value at the end', working: `f(${qs(b)}) = ${qs(fb)}` });
  } else {
    need(y1, 'y1', { min: -1e12, max: 1e12 });
    need(y2, 'y2', { min: -1e12, max: 1e12 });
    fa = qOf(y1); fb = qOf(y2);
    rows.push({ step: 'The two points', working: `${pt(qs(a), qs(fa))} and ${pt(qs(b), qs(fb))}` });
  }
  const dy = qsub(fb, fa); const dx = qsub(b, a);
  const rate = qdiv(dy, dx);
  const intercept = qsub(fa, qmul(rate, a));
  rows.push({ step: 'Change in y', working: `${qs(fb)} - ${par(qs(fa))} = ${qs(dy)}` });
  rows.push({ step: 'Change in x', working: `${qs(b)} - ${par(qs(a))} = ${qs(dx)}` });
  rows.push({ step: 'Average rate of change', working: `${qs(dy)} / ${par(qs(dx))} = ${qs(rate)}` });
  rows.push({ step: 'Secant line', working: `${lineText(rate, intercept)}, through both points` });
  const pctChange = qzero(fa) ? null : (qnum(dy) / Math.abs(qnum(fa))) * 100;
  return {
    values: {
      rate: qn(qnum(rate)), exact: qfrac(rate), dy: qn(qnum(dy)), dx: qn(qnum(dx)),
      fa: qn(qnum(fa)), fb: qn(qnum(fb)), secant: lineText(rate, intercept),
      percent: pctChange === null ? null : Number(pctChange.toPrecision(12)),
      angle: deg(Math.atan(qnum(rate)) / DEG), polynomial: poly, rows,
    },
    assumptions: [
      'The average rate of change is the slope of the secant line between the two points.',
      'Coefficients and points are read exactly as typed, so the fraction is exact.',
    ],
  };
}

// ---- 2. Coterminal angles ------------------------------------------------------

export function xaCoterminal({ angle = '-45', unit = 'deg', count = 3, compare }) {
  pick(unit, ['deg', 'rad'], 'unit');
  need(count, 'count', { min: 1, max: 10, int: true });
  const { deg: d } = angleIn(angle, unit, 'angle');
  const r = norm360(d);
  const turns = Math.round((d - r) / 360);
  const inUnit = (x) => (unit === 'deg' ? deg(x) : { n: x * DEG, u: 'rad' });
  const other = (x) => (unit === 'deg' ? { n: x * DEG, u: 'rad' } : deg(x));
  const table = [];
  for (let k = -count; k <= count; k++) {
    if (k === 0) continue;
    const x = snapDeg(d + 360 * k);
    table.push({ k, degrees: deg(x), radians: { n: x * DEG, u: 'rad' }, pi: piText(x) || '' });
  }
  let cmp = null; let cmpNote = null;
  if (typeof compare === 'string' && compare.trim()) {
    const { deg: d2 } = angleIn(compare, unit, 'compare');
    const diff = snapDeg(d - d2);
    const k = diff / 360;
    const yes = Math.abs(k - Math.round(k)) < 1e-9;
    cmp = yes ? 'yes' : 'no';
    cmpNote = yes
      ? `They differ by ${xaNum(diff)}°, which is ${Math.abs(Math.round(k))} full turn${Math.abs(Math.round(k)) === 1 ? '' : 's'}`
      : `They differ by ${xaNum(diff)}°, which is not a whole number of turns (${xaNum(k, 6)} turns)`;
  }
  const typedText = unit === 'deg' ? `${xaNum(d)}°` : `${piText(d) || xaNum(d * DEG)} rad`;
  const rows = [
    { step: 'The angle', working: unit === 'deg' ? typedText : `${typedText} = ${xaNum(d)}°` },
    { step: 'Coterminal angles', working: `θ + 360°k (θ + 2πk in radians) for any whole number k` },
    { step: 'Bring it between 0° and 360°', working: `${xaNum(d)}° ${turns > 0 ? '-' : '+'} ${Math.abs(turns)} x 360° = ${xaNum(r)}°` },
    { step: 'Largest negative coterminal angle', working: `${xaNum(r)}° - 360° = ${xaNum(r - 360)}°` },
    { step: 'Reference angle', working: `${xaNum(refAngle(r))}°, the acute angle to the x axis` },
  ];
  return {
    values: {
      principal: inUnit(r), other: other(r), pi: piText(r), negative: inUnit(r - 360),
      turns: -turns, reference: deg(refAngle(r)), quadrant: QUADRANT(r), compare: cmp, compareNote: cmpNote, table, rows,
    },
    assumptions: [
      'Coterminal angles share the same terminal side: they differ by whole turns of 360° (2π radians).',
      'The principal angle is taken from 0° up to but not including 360°.',
    ],
  };
}

// ---- 3. Parabola ----------------------------------------------------------------

const COEF_MAX = 1e6;
const vertexText = (A, H, K) => `y = ${coefVar(A, shiftText(H) + '²')}${qzero(K) ? '' : K.n < 0n ? ` - ${qs(qabs(K))}` : ` + ${qs(K)}`}`;
export function xaParabola({ form = 'standard', a = 1, b = -4, c = 3, h = 2, k = -1 }) {
  pick(form, ['standard', 'vertex'], 'form');
  need(a, 'a', { min: -COEF_MAX, max: COEF_MAX });
  if (a === 0) throw err('division_by_zero', 'a');
  const A = qOf(a);
  let B; let C; let H; let K;
  const rows = [];
  if (form === 'standard') {
    need(b, 'b', { min: -COEF_MAX, max: COEF_MAX });
    need(c, 'c', { min: -COEF_MAX, max: COEF_MAX });
    B = qOf(b); C = qOf(c);
    H = qdiv(qneg(B), qmul(qint(2), A));
    K = qsub(C, qdiv(qmul(B, B), qmul(qint(4), A)));
    rows.push({ step: 'Standard form', working: `y = ${polyQ([A, B, C])}` });
    rows.push({ step: 'Vertex x', working: `h = -b / (2a) = ${par(qs(qneg(B)))} / ${par(qs(qmul(qint(2), A)))} = ${qs(H)}` });
    rows.push({ step: 'Vertex y', working: `k = c - b² / (4a) = ${qs(C)} - ${par(qs(qmul(B, B)))} / ${par(qs(qmul(qint(4), A)))} = ${qs(K)}` });
  } else {
    need(h, 'h', { min: -COEF_MAX, max: COEF_MAX });
    need(k, 'k', { min: -COEF_MAX, max: COEF_MAX });
    H = qOf(h); K = qOf(k);
    B = qmul(qmul(qint(-2), A), H);
    C = qadd(qmul(A, qmul(H, H)), K);
    rows.push({ step: 'Vertex form', working: vertexText(A, H, K) });
    rows.push({ step: 'Expand', working: `b = -2ah = ${qs(B)}, c = ah² + k = ${qs(C)}, so y = ${polyQ([A, B, C])}` });
  }
  const p = qdiv(qint(1), qmul(qint(4), A));
  const focusY = qadd(K, p); const directrix = qsub(K, p);
  rows.push({ step: 'Focal length', working: `p = 1 / (4a) = 1 / ${par(qs(qmul(qint(4), A)))} = ${qs(p)}` });
  rows.push({ step: 'Focus', working: `(h, k + p) = ${pt(qs(H), qs(focusY))}` });
  rows.push({ step: 'Directrix', working: `y = k - p = ${qs(directrix)}` });
  const D = qsub(qmul(B, B), qmul(qint(4), qmul(A, C)));
  let roots; let factored = null; let x1 = null; let x2 = null;
  if (D.n < 0n) roots = 'None (the parabola does not cross the x axis)';
  else if (D.n === 0n) { roots = `x = ${qs(H)} (touches the x axis at the vertex)`; x1 = qnum(H); factored = `y = ${coefVar(A, shiftText(H) + '²')}`; }
  else {
    const s = isSquareQ(D);
    const twoA = qmul(qint(2), A);
    if (s) {
      const r1 = qdiv(qsub(qneg(B), s), twoA); const r2 = qdiv(qadd(qneg(B), s), twoA);
      const [lo, hi] = qcmp(r1, r2) < 0 ? [r1, r2] : [r2, r1];
      roots = `x = ${qs(lo)} and x = ${qs(hi)}`;
      x1 = qnum(lo); x2 = qnum(hi);
      factored = `y = ${coefVar(A, `${shiftText(lo)}${shiftText(hi)}`)}`;
    } else {
      const dn = qnum(D); const ta = qnum(twoA);
      const r1 = (-qnum(B) - Math.sqrt(dn)) / ta; const r2 = (-qnum(B) + Math.sqrt(dn)) / ta;
      [x1, x2] = r1 < r2 ? [r1, r2] : [r2, r1];
      let surd = '';
      const nd = D.n * D.d;
      if (nd <= 9000000000000000n) {
        const [s0, t] = maSqrtSimplify(Number(nd));
        const coef = qdiv(Q(BigInt(s0), D.d), qabs(twoA));
        surd = ` (exactly ${qzero(H) ? '' : `${qs(H)} `}±${qzero(H) ? '' : ' '}${qeq(coef, qint(1)) ? '' : coef.d === 1n ? qs(coef) : `(${qfrac(coef)})`}√${t})`;
      }
      roots = `x ≈ ${xaNum(x1, 7)} and x ≈ ${xaNum(x2, 7)}${surd}`;
    }
  }
  rows.push({ step: 'Discriminant', working: `b² - 4ac = ${qs(D)}${D.n < 0n ? ' < 0: no x intercepts' : D.n === 0n ? ' = 0: one x intercept' : ' > 0: two x intercepts'}` });
  rows.push({ step: 'x intercepts', working: roots });
  const up = A.n > 0n;
  // The chart: the parabola and its directrix at 101 points across h ± w,
  // w the larger of 1 / |a| (where the curve has risen 4|p|, four times the
  // vertex to focus distance) and 1.5 times the half distance between the
  // x intercepts, and at least 1.25 |h| when x = 0 is within twice that, so
  // the y intercept shows. Values rounded to about six digits of the range.
  const [hN, kN, aN] = [qnum(H), qnum(K), qnum(A)];
  let w = Math.max(1 / Math.abs(aN), x2 === null ? 0 : 0.75 * (x2 - x1));
  if (Math.abs(hN) <= 2 * w) w = Math.max(w, 1.25 * Math.abs(hN));
  const places = (scale) => Math.min(12, Math.max(0, 5 - Math.floor(Math.log10(scale))));
  const rx = (v) => round(v, places(w)) + 0, ry = (v) => round(v, places(Math.abs(aN) * w * w)) + 0;
  const dirY = ry(qnum(directrix));
  const curve = Array.from({ length: 101 }, (_, i) => {
    const xx = hN + (w * (i - 50)) / 50;
    return { x: rx(xx), y: ry(aN * (xx - hN) ** 2 + kN), dir: dirY };
  });
  return {
    values: {
      curve,
      vertex: pt(qs(H), qs(K)), vx: qn(qnum(H)), vy: qn(qnum(K)), focus: pt(qs(H), qs(focusY)), focusY: qn(qnum(focusY)), directrix: `y = ${qs(directrix)}`,
      axis: `x = ${qs(H)}`, opens: up ? 'up' : 'down', extremeKind: up ? 'minimum' : 'maximum', extreme: qn(qnum(K)),
      focal: qn(Math.abs(qnum(p))), latus: qn(Math.abs(1 / qnum(A))), yIntercept: qn(qnum(C)), roots,
      discriminant: qn(qnum(D)), standard: `y = ${polyQ([A, B, C])}`,
      vertexForm: vertexText(A, H, K),
      factored, rows,
    },
    assumptions: [
      'A vertical parabola y = ax² + bx + c with a not zero; it opens up when a > 0 and down when a < 0.',
      'Every point on the parabola is as far from the focus as from the directrix.',
    ],
  };
}

// ---- 4. Point slope form ----------------------------------------------------------

export function xaPointSlope({ given = 'pointSlope', x1 = 1, y1 = 2, slope = '2/3', x2 = 4, y2 = 4 }) {
  pick(given, ['pointSlope', 'twoPoints'], 'given');
  need(x1, 'x1', { min: -1e6, max: 1e6 });
  need(y1, 'y1', { min: -1e6, max: 1e6 });
  const X1 = qOf(x1); const Y1 = qOf(y1);
  const rows = [];
  let M;
  if (given === 'pointSlope') {
    const raw = maParseFraction(slope, 'slope');
    M = Q(raw.n, raw.d);
    if (Math.abs(qnum(M)) > 1e6) throw err(M.n > 0n ? 'above_max' : 'below_min', 'slope');
    rows.push({ step: 'Point and slope', working: `${pt(qs(X1), qs(Y1))}, m = ${qfrac(M)}` });
  } else {
    need(x2, 'x2', { min: -1e6, max: 1e6 });
    need(y2, 'y2', { min: -1e6, max: 1e6 });
    const X2 = qOf(x2); const Y2 = qOf(y2);
    if (qeq(X1, X2)) {
      if (qeq(Y1, Y2)) throw err('division_by_zero', 'y2');
      return {
        values: {
          pointSlope: `x = ${qs(X1)}`, slopeIntercept: null, standard: `x = ${qs(X1)}`, general: `${polyQ([qint(1), qneg(X1)])} = 0`,
          slope: null, slopeExact: 'Undefined (vertical line)', yIntercept: null, xIntercept: qn(qnum(X1)), angle: deg(90),
          rows: [
            { step: 'The two points', working: `${pt(qs(X1), qs(Y1))} and ${pt(qs(X2), qs(Y2))}` },
            { step: 'Slope', working: `m = (${qs(Y2)} - ${par(qs(Y1))}) / (${qs(X2)} - ${par(qs(X1))}) = ${qs(qsub(Y2, Y1))} / 0: undefined` },
            { step: 'Vertical line', working: `Every point has x = ${qs(X1)}, so the line has no point slope or slope intercept form` },
          ],
        },
        assumptions: ['A vertical line has no slope; its equation is x = a constant.'],
      };
    }
    M = qdiv(qsub(Y2, Y1), qsub(X2, X1));
    rows.push({ step: 'The two points', working: `${pt(qs(X1), qs(Y1))} and ${pt(qs(X2), qs(Y2))}` });
    rows.push({ step: 'Slope', working: `m = (y2 - y1) / (x2 - x1) = (${qs(Y2)} - ${par(qs(Y1))}) / (${qs(X2)} - ${par(qs(X1))}) = ${qs(qsub(Y2, Y1))} / ${qs(qsub(X2, X1))} = ${qfrac(M)}` });
  }
  // y - y1 = m(x - x1)
  const lhs = `${shiftText(Y1, 'y').replace(/^\((.*)\)$/, '$1')}`;
  const mText = qzero(M) ? '0' : M.d === 1n ? (M.n === 1n ? '' : M.n === -1n ? '-' : String(M.n)) : `(${qfrac(M)})`;
  const ps = qzero(M) ? `${lhs} = 0` : `${lhs} = ${mText}${shiftText(X1)}`;
  const Bq = qsub(Y1, qmul(M, X1));
  const si = lineText(M, Bq);
  rows.push({ step: 'Point slope form', working: `y - y1 = m(x - x1): ${ps}` });
  rows.push({ step: 'Slope intercept form', working: `b = y1 - m x1 = ${qs(Y1)} - ${par(qfrac(M))} x ${par(qs(X1))} = ${qs(Bq)}, so ${si}` });
  // Standard form Ax + By = C with whole numbers, A >= 0.
  const L = lcmBig(M.d, Bq.d);
  let SA = -M.n * (L / M.d); let SB = L; let SC = Bq.n * (L / Bq.d);
  if (SA < 0n || (SA === 0n && SB < 0n)) { SA = -SA; SB = -SB; SC = -SC; }
  const g = maGcdBig(maGcdBig(SA, SB), SC) || 1n;
  SA /= g; SB /= g; SC /= g;
  const axby = (() => {
    let s = '';
    const add = (k, v) => {
      if (k === 0n) return;
      const body = babs(k) === 1n && v ? v : `${babs(k)}${v}`;
      s += s ? (k < 0n ? ` - ${body}` : ` + ${body}`) : (k < 0n ? `-${body}` : body);
    };
    add(SA, 'x'); add(SB, 'y');
    return s;
  })();
  const standard = `${axby} = ${SC}`;
  const general = `${axby}${SC === 0n ? '' : SC > 0n ? ` - ${SC}` : ` + ${-SC}`} = 0`;
  rows.push({ step: 'Standard form', working: `Multiply by ${L} and move the x term: ${standard}` });
  const xInt = qzero(M) ? null : qdiv(qneg(Bq), M);
  return {
    values: {
      pointSlope: ps, slopeIntercept: si, standard, general, slope: qn(qnum(M)), slopeExact: qfrac(M),
      yIntercept: qn(qnum(Bq)), xIntercept: xInt === null ? null : qn(qnum(xInt)), angle: deg(Math.atan(qnum(M)) / DEG), rows,
    },
    assumptions: [
      'Point slope form y - y1 = m(x - x1), slope intercept form y = mx + b and standard form Ax + By = C describe the same line.',
      'Standard form uses whole numbers with no common factor and A not negative.',
    ],
  };
}

// ---- 5. Law of sines ---------------------------------------------------------------

const LEN_MAX = 1e6;
const sinD = (d) => alTrigDeg(d).sin;
export function xaLawOfSines({ given = 'ssa', a = 6, b = 8, c = 10, A = 40, B = 60 }) {
  pick(given, ['ssa', 'aas', 'asa'], 'given');
  const side = (v, f) => { need(v, f, { max: LEN_MAX }); if (v <= 0) throw err('below_min', f); return v; };
  // Below a thousandth of a degree the sines underflow and the triangle is degenerate.
  const ang = (v, f) => { need(v, f, { max: 179.99 }); if (v < 0.001) throw err('below_min', f); return v; };
  const rows = [];
  const area = (x, y, Cdeg) => 0.5 * x * y * sinD(Cdeg);
  const sol = (s) => ({ a: qn(s.a), b: qn(s.b), c: qn(s.c), A: deg(s.A), B: deg(s.B), C: deg(s.C), area: qn(s.area), perimeter: qn(s.a + s.b + s.c) });
  const empty = { B2: null, C2: null, c2: null, area2: null };
  let count; let s1 = null; let s2 = null; let height = null;
  if (given === 'ssa') {
    side(a, 'a'); side(b, 'b'); ang(A, 'A');
    const ratio = a / sinD(A);
    height = b * sinD(A);
    const sinB = (b * sinD(A)) / a;
    rows.push({ step: 'Known', working: `a = ${xaNum(a)}, b = ${xaNum(b)}, A = ${xaNum(A)}° (two sides and an angle not between them, SSA)` });
    rows.push({ step: 'Law of sines', working: `sin B = b sin A / a = ${xaNum(b)} x ${xaNum(sinD(A), 8)} / ${xaNum(a)} = ${xaNum(sinB, 8)}` });
    rows.push({ step: 'Height from C', working: `h = b sin A = ${xaNum(height, 8)}` });
    const make = (Bd) => {
      const Cd = 180 - A - Bd;
      const cc = (a * sinD(Cd)) / sinD(A);
      return { a, b, c: cc, A, B: Bd, C: Cd, area: area(a, b, Cd) };
    };
    if (A >= 90) {
      if (a > b) { count = 'one'; s1 = make(Math.asin(sinB) / DEG); rows.push({ step: 'Cases', working: `A is not acute and a > b: exactly one triangle` }); }
      else { count = 'none'; rows.push({ step: 'Cases', working: `A is not acute and a ≤ b: side a cannot reach, no triangle` }); }
    } else if (sinB > 1 + 1e-12) {
      count = 'none';
      rows.push({ step: 'Cases', working: `sin B > 1 (a < h): side a is too short to reach the base, no triangle` });
    } else if (Math.abs(sinB - 1) <= 1e-12) {
      count = 'one'; s1 = make(90);
      rows.push({ step: 'Cases', working: `sin B = 1 (a = h): one right triangle with B = 90°` });
    } else {
      const B1 = Math.asin(sinB) / DEG;
      s1 = make(B1);
      rows.push({ step: 'First angle B', working: `B = arcsin(${xaNum(sinB, 8)}) = ${xaNum(B1, 8)}°` });
      if (a >= b) {
        count = 'one';
        rows.push({ step: 'Cases', working: `a ≥ b: the obtuse angle 180° - B would leave no room for C, so one triangle` });
      } else {
        count = 'two'; s2 = make(180 - B1);
        rows.push({ step: 'Cases', working: `h < a < b: two triangles (the ambiguous case), with B = ${xaNum(B1, 8)}° or B = 180° - ${xaNum(B1, 8)}° = ${xaNum(180 - B1, 8)}°` });
      }
    }
    if (s1) rows.push({ step: 'Triangle 1', working: `C = 180° - A - B = ${xaNum(s1.C, 8)}°, c = a sin C / sin A = ${xaNum(s1.c, 8)}` });
    if (s2) rows.push({ step: 'Triangle 2', working: `C = 180° - A - B = ${xaNum(s2.C, 8)}°, c = a sin C / sin A = ${xaNum(s2.c, 8)}` });
    const v1 = s1 ? sol(s1) : { a: null, b: null, c: null, A: null, B: null, C: null, area: null, perimeter: null };
    return {
      values: {
        count, ...v1, ratio: qn(ratio), height: qn(height),
        ...(s2 ? { B2: deg(s2.B), C2: deg(s2.C), c2: qn(s2.c), area2: qn(s2.area) } : empty), rows,
      },
      assumptions: [
        'Side a is opposite angle A, b opposite B and c opposite C; angles are in degrees.',
        'With two sides and an angle not between them there can be two triangles, one or none.',
      ],
    };
  }
  ang(A, 'A'); ang(B, 'B');
  if (A + B >= 180) throw err('above_max', 'B');
  const Cd = 180 - A - B;
  rows.push({ step: 'Third angle', working: `C = 180° - ${xaNum(A)}° - ${xaNum(B)}° = ${xaNum(Cd)}°` });
  let s;
  if (given === 'aas') {
    side(a, 'a');
    const k = a / sinD(A);
    s = { a, b: k * sinD(B), c: k * sinD(Cd), A, B, C: Cd };
    rows.push({ step: 'Law of sines', working: `a / sin A = ${xaNum(a)} / ${xaNum(sinD(A), 8)} = ${xaNum(k, 8)}` });
  } else {
    side(c, 'c');
    const k = c / sinD(Cd);
    s = { a: k * sinD(A), b: k * sinD(B), c, A, B, C: Cd };
    rows.push({ step: 'Law of sines', working: `c / sin C = ${xaNum(c)} / ${xaNum(sinD(Cd), 8)} = ${xaNum(k, 8)}` });
  }
  rows.push({ step: 'Missing sides', working: `a = ${xaNum(s.a, 8)}, b = ${xaNum(s.b, 8)}, c = ${xaNum(s.c, 8)}` });
  s.area = area(s.a, s.b, Cd);
  rows.push({ step: 'Area', working: `ab sin C / 2 = ${xaNum(s.area, 8)}` });
  return {
    values: { count: 'one', ...sol(s), ratio: qn(s.a / sinD(A)), height: null, ...empty, rows },
    assumptions: [
      'Side a is opposite angle A, b opposite B and c opposite C; angles are in degrees.',
      'Two angles and a side always fix exactly one triangle when the angles add up to less than 180°.',
    ],
  };
}

// ---- 6. Absolute value ----------------------------------------------------------

const REL = { eq: '=', lt: '<', le: '≤', gt: '>', ge: '≥' };
export function xaAbsolute({ mode = 'solve', expr = '-7.5', a = 2, b = -3, relation = 'eq', c = 5 }) {
  pick(mode, ['value', 'solve'], 'mode');
  if (mode === 'value') {
    const src = textIn(expr, 'expr', 100);
    const v = snap(alEvaluate(src, 'rad', 'expr').value, 1e6);
    const shown = /^[+-]?[\d.]+$/.test(src.replace(/\s+/g, '')) ? xaNum(v) : src.replace(/\s+/g, ' ');
    const abs = Math.abs(v);
    return {
      values: {
        result: `|${shown}| = ${xaNum(abs)}`, absValue: qn(abs), opposite: qn(v === 0 ? 0 : -v), kind: null, x1: null, x2: null, interval: null, check: null, equation: null,
        rows: [
          { step: 'Value inside the bars', working: shown === xaNum(v) ? xaNum(v) : `${shown} = ${xaNum(v)}` },
          { step: 'Absolute value', working: v < 0 ? `${xaNum(v)} is negative, so drop the sign: ${xaNum(abs)}` : `${xaNum(v)} is not negative, so it stays ${xaNum(abs)}` },
          { step: 'Meaning', working: `${xaNum(abs)} is the distance from ${xaNum(v)} to 0 on the number line` },
        ],
      },
      assumptions: ['|x| = x when x ≥ 0 and -x when x < 0: the distance from x to zero.'],
    };
  }
  pick(relation, Object.keys(REL), 'relation');
  need(a, 'a', { min: -1e6, max: 1e6 });
  need(b, 'b', { min: -1e6, max: 1e6 });
  need(c, 'c', { min: -1e6, max: 1e6 });
  const A = qOf(a); const B = qOf(b); const C = qOf(c);
  const inner = polyQ([A, B]);
  const eqText = `|${inner}| ${REL[relation]} ${qs(C)}`;
  const rows = [{ step: 'Solve', working: eqText }];
  const strict = relation === 'lt' || relation === 'gt';
  const less = relation === 'lt' || relation === 'le';
  let result; let interval; let kind; let x1 = null; let x2 = null; let check = null;
  if (qzero(A)) {
    const lhs = qabs(B);
    const cmp = qcmp(lhs, C);
    const holds = relation === 'eq' ? cmp === 0 : relation === 'lt' ? cmp < 0 : relation === 'le' ? cmp <= 0 : relation === 'gt' ? cmp > 0 : cmp >= 0;
    kind = holds ? 'all' : 'none';
    rows.push({ step: 'No x term', working: `a = 0, so the left side is always ${qs(lhs)}: the statement ${qs(lhs)} ${REL[relation]} ${qs(C)} is ${holds ? 'true for every x' : 'never true'}` });
  } else if (C.n < 0n) {
    kind = relation === 'eq' || less ? 'none' : 'all';
    rows.push({ step: 'Negative right side', working: `An absolute value is never negative, so |...| ${REL[relation]} ${qs(C)} is ${kind === 'all' ? 'true for every x' : 'never true'}` });
  } else {
    const p1 = qdiv(qsub(C, B), A); const p2 = qdiv(qsub(qneg(C), B), A);
    const [lo, hi] = qcmp(p1, p2) <= 0 ? [p1, p2] : [p2, p1];
    rows.push({ step: 'Two cases', working: `${inner} = ${qs(C)} or ${inner} = ${qs(qneg(C))}` });
    rows.push({ step: 'Boundary points', working: `x = (${qs(C)} - ${par(qs(B))}) / ${par(qs(A))} = ${qs(p1)} and x = (${qs(qneg(C))} - ${par(qs(B))}) / ${par(qs(A))} = ${qs(p2)}` });
    if (C.n === 0n) {
      x1 = qnum(lo);
      if (relation === 'eq' || relation === 'le') kind = 'point';
      else if (relation === 'lt') kind = 'none';
      else if (relation === 'gt') kind = 'notPoint';
      else kind = 'all';
    } else {
      x1 = qnum(lo); x2 = qnum(hi);
      kind = relation === 'eq' ? 'two' : less ? 'between' : 'outside';
      check = `|${polyQ([A, B]).replace(/x/g, `(${qs(lo)})`)}| = |${qs(qadd(qmul(A, lo), B))}| = ${qs(C)} and |${polyQ([A, B]).replace(/x/g, `(${qs(hi)})`)}| = |${qs(qadd(qmul(A, hi), B))}| = ${qs(C)}`;
    }
    const L = qs(lo); const H = qs(hi);
    const lt = strict ? '<' : '≤'; const gt = strict ? '>' : '≥';
    const lb = strict ? '(' : '['; const rb = strict ? ')' : ']';
    if (kind === 'two') { result = `x = ${L} or x = ${H}`; interval = `{${L}, ${H}}`; }
    else if (kind === 'between') { result = `${L} ${lt} x ${lt} ${H}`; interval = `${lb}${L}, ${H}${rb}`; rows.push({ step: 'Less than: between', working: `${qs(qneg(C))} ${lt} ${inner} ${lt} ${qs(C)}, so ${result}` }); }
    else if (kind === 'outside') { result = `x ${lt} ${L} or x ${gt} ${H}`; interval = `(-∞, ${L}${rb} ∪ ${lb}${H}, ∞)`; rows.push({ step: 'Greater than: outside', working: `${inner} ${lt} ${qs(qneg(C))} or ${inner} ${gt} ${qs(C)}, so ${result}` }); }
    else if (kind === 'point') { result = `x = ${L}`; interval = `{${L}}`; }
    else if (kind === 'notPoint') { result = `x ≠ ${L}`; interval = `(-∞, ${L}) ∪ (${L}, ∞)`; }
  }
  if (kind === 'all') { result = 'All real numbers'; interval = '(-∞, ∞)'; }
  if (kind === 'none') { result = 'No solution'; interval = '∅ (empty set)'; }
  rows.push({ step: 'Solution', working: `${result}, in interval notation ${interval}` });
  return {
    values: {
      result, absValue: null, opposite: null, kind, interval, x1: x1 === null ? null : qn(x1), x2: x2 === null ? null : qn(x2), check, equation: eqText, rows,
    },
    assumptions: [
      '|u| = c splits into u = c or u = -c; |u| < c means -c < u < c; |u| > c means u < -c or u > c.',
      'Dividing by a negative a turns the inequality round; the boundary points are sorted so the answer reads from left to right.',
    ],
  };
}

// ---- 7. FOIL --------------------------------------------------------------------

const mono = (q, p) => (p === 0 || qzero(q) ? qs(q) : coefVar(q, p === 1 ? 'x' : 'x²'));
export function xaFoil({ mode = 'product', a = 2, b = 5, c = 3, d = -4 }) {
  pick(mode, ['product', 'square'], 'mode');
  need(a, 'a', { min: -1e6, max: 1e6 });
  need(b, 'b', { min: -1e6, max: 1e6 });
  const A = qOf(a); const B = qOf(b);
  let Cc; let D;
  if (mode === 'square') { Cc = A; D = B; } else {
    need(c, 'c', { min: -1e6, max: 1e6 });
    need(d, 'd', { min: -1e6, max: 1e6 });
    Cc = qOf(c); D = qOf(d);
  }
  if (qzero(A) && qzero(B)) throw err('division_by_zero', 'a');
  if (qzero(Cc) && qzero(D)) throw err('division_by_zero', 'c');
  const f1 = `(${polyQ([A, B])})`; const f2 = `(${polyQ([Cc, D])})`;
  const product = mode === 'square' ? `${f1}²` : `${f1}${f2}`;
  const F = qmul(A, Cc); const O = qmul(A, D); const I = qmul(B, Cc); const L = qmul(B, D);
  const mid = qadd(O, I);
  const expanded = polyQ([F, mid, L]);
  const t = (x, p) => `(${mono(x, p)})`;
  const first = `${t(A, 1)}${t(Cc, 1)} = ${mono(F, 2)}`;
  const outer = `${t(A, 1)}${t(D, 0)} = ${mono(O, 1)}`;
  const inner = `${t(B, 0)}${t(Cc, 1)} = ${mono(I, 1)}`;
  const last = `${t(B, 0)}${t(D, 0)} = ${mono(L, 0)}`;
  const rows = [
    { step: 'First', working: first }, { step: 'Outer', working: outer },
    { step: 'Inner', working: inner }, { step: 'Last', working: last },
    { step: 'Add the four terms', working: `${mono(F, 2)} + ${par(mono(O, 1))} + ${par(mono(I, 1))} + ${par(mono(L, 0))}` },
    { step: 'Combine like terms', working: `${mono(O, 1)} + ${par(mono(I, 1))} = ${mono(mid, 1)}, so ${product} = ${expanded}` },
  ];
  let pattern = 'general';
  if (mode === 'square' || (qeq(A, Cc) && qeq(B, D))) {
    pattern = 'perfectSquare';
    rows.push({ step: 'Pattern', working: `(p + q)² = p² + 2pq + q² with p = ${mono(A, 1)} and q = ${qs(B)}: ${expanded}` });
  } else if (qeq(A, Cc) && qeq(B, qneg(D)) && !qzero(B)) {
    pattern = 'differenceOfSquares';
    rows.push({ step: 'Pattern', working: `(p + q)(p - q) = p² - q²: the outer and inner terms cancel` });
  }
  const zs = [];
  if (!qzero(A)) zs.push(qdiv(qneg(B), A));
  if (!qzero(Cc)) zs.push(qdiv(qneg(D), Cc));
  const uniq = zs.filter((z, i) => zs.findIndex((w) => qeq(w, z)) === i).sort(qcmp);
  const X = qint(2);
  const v1 = qadd(qmul(A, X), B); const v2 = qadd(qmul(Cc, X), D);
  const ve = qadd(qadd(qmul(F, qint(4)), qmul(mid, X)), L);
  const check = `At x = 2: (${qs(v1)})(${qs(v2)}) = ${qs(qmul(v1, v2))} and ${expanded.replace(/x²/g, '(4)').replace(/x/g, '(2)')} = ${qs(ve)}`;
  return {
    values: {
      expanded, product, first, outer, inner, last, x2: qn(qnum(F)), x1: qn(qnum(mid)), x0: qn(qnum(L)), pattern,
      zeros: uniq.length ? uniq.map((z) => `x = ${qs(z)}`).join(' or ') : null, check, rows,
    },
    assumptions: [
      'FOIL multiplies the First, Outer, Inner and Last terms of two binomials, then adds them.',
      'Coefficients are read exactly as typed, so fractions and decimals stay exact.',
    ],
  };
}

// ---- 8. Hyperbolic functions --------------------------------------------------------

const HYP = ['sinh', 'cosh', 'tanh', 'csch', 'sech', 'coth'];
const HYP_DEF = {
  sinh: '(eˣ - e⁻ˣ) / 2', cosh: '(eˣ + e⁻ˣ) / 2', tanh: 'sinh x / cosh x', csch: '1 / sinh x', sech: '1 / cosh x', coth: 'cosh x / sinh x',
};
const INV_LOG = {
  sinh: 'ln(x + √(x² + 1))', cosh: 'ln(x + √(x² - 1)), x ≥ 1', tanh: '½ ln((1 + x) / (1 - x)), |x| < 1',
  csch: 'ln(1/x + √(1/x² + 1)), x ≠ 0', sech: 'ln((1 + √(1 - x²)) / x), 0 < x ≤ 1', coth: '½ ln((x + 1) / (x - 1)), |x| > 1',
};
const hypValues = (x) => {
  const s = Math.sinh(x); const c = Math.cosh(x); const t = Math.tanh(x);
  return { sinh: s, cosh: c, tanh: t, csch: x === 0 ? null : 1 / s, sech: 1 / c, coth: x === 0 ? null : 1 / t };
};
const hypInverse = (fn, v) => {
  switch (fn) {
    case 'sinh': return Math.asinh(v);
    case 'cosh': return v < 1 ? null : Math.acosh(v);
    case 'tanh': return Math.abs(v) >= 1 ? null : Math.atanh(v);
    case 'csch': return v === 0 ? null : Math.asinh(1 / v);
    case 'sech': return v <= 0 || v > 1 ? null : Math.acosh(1 / v);
    default: return Math.abs(v) <= 1 ? null : Math.atanh(1 / v);
  }
};
export function xaHyperbolic({ mode = 'functions', fn = 'sinh', x = 1, value = 2 }) {
  pick(mode, ['functions', 'inverse'], 'mode');
  pick(fn, HYP, 'fn');
  if (mode === 'functions') {
    need(x, 'x', { min: -700, max: 700 });
    const v = hypValues(x);
    const ex = Math.exp(x); const enx = Math.exp(-x);
    const show = (f) => (v[f] === null ? 'Not defined at x = 0' : xaNum(v[f]));
    const result = v[fn] === null ? `${fn}(0) is not defined (division by zero)` : `${fn}(${xaNum(x)}) = ${xaNum(v[fn])}`;
    const rows = HYP.map((f) => ({ fn: `${f}(${xaNum(x)})`, formula: HYP_DEF[f], value: show(f) }));
    rows.unshift({ fn: `eˣ and e⁻ˣ`, formula: `e^${par(xaNum(x))} and e^${par(xaNum(-x))}`, value: `${xaNum(ex)} and ${xaNum(enx)}` });
    const identity = Math.abs(x) <= 20 ? `cosh²(${xaNum(x)}) - sinh²(${xaNum(x)}) = ${xaNum(v.cosh * v.cosh - v.sinh * v.sinh, 8)}` : null;
    return {
      values: {
        result, value: null,
        sinh: qn(v.sinh), cosh: qn(v.cosh), tanh: qn(v.tanh), csch: v.csch === null ? null : qn(v.csch), sech: qn(v.sech), coth: v.coth === null ? null : qn(v.coth),
        exp: qn(ex), identity, logForm: null, check: null, other: null, rows,
      },
      assumptions: [
        'sinh x = (eˣ - e⁻ˣ) / 2 and cosh x = (eˣ + e⁻ˣ) / 2; the other four are their quotients and reciprocals.',
        'x is a real number (no angle unit: hyperbolic functions take a plain number).',
        'Values are shown to 10 significant digits.',
      ],
    };
  }
  need(value, 'value', { min: -1e12, max: 1e12 });
  const r = hypInverse(fn, value);
  if (r === null) {
    if (fn === 'cosh') throw err('below_min', 'value');
    if (fn === 'tanh') throw err(value >= 1 ? 'above_max' : 'below_min', 'value');
    if (fn === 'csch') throw err('division_by_zero', 'value');
    if (fn === 'sech') throw err(value > 1 ? 'above_max' : 'below_min', 'value');
    throw err(value >= 0 ? 'below_min' : 'above_max', 'value');
  }
  const y = snap(r);
  const vt = xaNum(value);
  const rows = HYP.map((f) => {
    const z = hypInverse(f, value);
    return { fn: `ar${f}(${vt})`, formula: INV_LOG[f], value: z === null ? 'Not defined (outside its domain)' : xaNum(snap(z)) };
  });
  const fwd = hypValues(y)[fn];
  return {
    values: {
      result: `ar${fn}(${vt}) = ${xaNum(y)}`, value: qn(y),
      sinh: null, cosh: null, tanh: null, csch: null, sech: null, coth: null, exp: null, identity: null,
      logForm: `ar${fn}(x) = ${INV_LOG[fn]}`, check: `${fn}(${xaNum(y)}) = ${xaNum(fwd)}`,
      other: (fn === 'cosh' || fn === 'sech') && y !== 0 ? `${fn} is even, so x = ${xaNum(-y)} gives the same value; ar${fn} returns the value ≥ 0` : null,
      rows,
    },
    assumptions: [
      'The inverse hyperbolic functions are written arsinh, arcosh and so on (also asinh or sinh⁻¹).',
      'arcosh and arsech return the value that is zero or more.',
    ],
  };
}

// ---- 9. Quaternions ------------------------------------------------------------------

const XA_Q_OPS = ['add', 'subtract', 'multiply', 'divide', 'conjugate', 'norm', 'inverse', 'normalize', 'rotate', 'rotateQ'];
const parseN = (text, field, n) => {
  const xs = gsParseNumbers(typeof text === 'string' ? text : '', field, n);
  if (xs.length > n) throw err('too_many_items', field);
  return xs;
};
const qMul = ([w1, x1, y1, z1], [w2, x2, y2, z2]) => [
  w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
  w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
  w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
  w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2,
];
const qConj = ([w, x, y, z]) => [w, -x, -y, -z];
const qNorm2 = (q) => q.reduce((s, v) => s + v * v, 0);
const clean = (q) => { const sc = Math.max(1, ...q.map(Math.abs)); return q.map((v) => snap(v, sc) + 0); };
export function xaQText(q) {
  const [w, x, y, z] = q;
  let s = xaNum(w);
  for (const [v, u] of [[x, 'i'], [y, 'j'], [z, 'k']]) s += v < 0 ? ` - ${xaNum(-v)}${u}` : ` + ${xaNum(v)}${u}`;
  return s;
}
const vText = (v) => `(${v.map((t) => xaNum(t)).join(', ')})`;
function rotMatrix([w, x, y, z]) {
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
    [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
    [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
  ].map((r) => r.map((t) => snap(t) + 0));
}
export function xaQuaternion({ op = 'multiply', q1 = '1, 2, 3, 4', q2 = '5, 6, 7, 8', vector = '1, 0, 0', axis = '0, 0, 1', angle = 90 }) {
  pick(op, XA_Q_OPS, 'op');
  const out = { result: null, w: null, x: null, y: null, z: null, norm: null, rotated: null, angle: null, axisOut: null, matrix: null, reverse: null, rows: [] };
  const setQ = (q) => { const c = clean(q); out.result = xaQText(c); [out.w, out.x, out.y, out.z] = c.map(qn); out.norm = qn(Math.sqrt(qNorm2(c))); return c; };
  const rows = out.rows;
  const rotate = (qu, v) => {
    const p = [0, ...v];
    const r = clean(qMul(qMul(qu, p), qConj(qu)));
    const vr = r.slice(1);
    rows.push({ step: 'Vector as a pure quaternion', working: `p = ${xaQText(p)}` });
    rows.push({ step: 'Rotate', working: `p' = q p q* = ${xaQText(r)}` });
    out.result = `${vText(v)} → ${vText(vr)}`;
    out.rotated = vText(vr);
    out.norm = qn(Math.sqrt(vr.reduce((s, t) => s + t * t, 0)));
    out.matrix = rotMatrix(qu).map((row) => `[${row.map((t) => xaNum(t, 6)).join(', ')}]`).join(' ');
    [out.w, out.x, out.y, out.z] = clean(qu).map(qn);
  };
  if (op === 'rotate') {
    need(angle, 'angle', { min: -360, max: 360 });
    const v = parseN(vector, 'vector', 3);
    const ax = parseN(axis, 'axis', 3);
    const len = Math.hypot(...ax);
    if (len === 0) throw err('division_by_zero', 'axis');
    const n = ax.map((t) => t / len);
    const t = alTrigDeg(angle / 2);
    const qu = [t.cos, t.sin * n[0], t.sin * n[1], t.sin * n[2]];
    rows.push({ step: 'Unit axis', working: `${vText(ax)} / ${xaNum(len)} = ${vText(n)}` });
    rows.push({ step: 'Rotation quaternion', working: `q = cos(θ/2) + sin(θ/2)(xi + yj + zk) = ${xaQText(clean(qu))}` });
    rotate(qu, v);
    out.angle = deg(angle); out.axisOut = vText(n);
    return { values: out, assumptions: ['Rotations follow the right hand rule: a positive angle turns counterclockwise when the axis points at you.', 'The rotation quaternion is a unit quaternion; q and -q give the same rotation.'] };
  }
  const a = parseN(q1, 'q1', 4);
  rows.push({ step: 'q1', working: xaQText(a) });
  if (op === 'rotateQ') {
    const v = parseN(vector, 'vector', 3);
    const n2 = qNorm2(a);
    if (n2 === 0) throw err('division_by_zero', 'q1');
    const qu = a.map((t) => t / Math.sqrt(n2));
    rows.push({ step: 'Normalize q1', working: `q = q1 / |q1| = ${xaQText(clean(qu))}` });
    const half = Math.acos(Math.max(-1, Math.min(1, qu[0])));
    const s = Math.sin(half);
    out.angle = deg(snap((2 * half) / DEG));
    out.axisOut = s < 1e-12 ? 'Any axis (no rotation)' : vText(clean([0, qu[1] / s, qu[2] / s, qu[3] / s]).slice(1));
    rotate(qu, v);
    return { values: out, assumptions: ['q1 is scaled to a unit quaternion before rotating, so only its direction matters.', 'Rotations follow the right hand rule.'] };
  }
  const n2 = qNorm2(a);
  if (op === 'conjugate') { setQ(qConj(a)); rows.push({ step: 'Conjugate', working: `q1* = w - xi - yj - zk = ${out.result}` }); }
  else if (op === 'norm') {
    setQ(a);
    out.result = `|q1| = ${xaNum(Math.sqrt(n2))}`;
    rows.push({ step: 'Norm', working: `√(w² + x² + y² + z²) = √${xaNum(n2)} = ${xaNum(Math.sqrt(n2))}` });
  } else if (op === 'inverse' || op === 'normalize') {
    if (n2 === 0) throw err('division_by_zero', 'q1');
    if (op === 'inverse') {
      const r = setQ(qConj(a).map((t) => t / n2));
      rows.push({ step: 'Inverse', working: `q1⁻¹ = q1* / |q1|² = (${xaQText(qConj(a))}) / ${xaNum(n2)} = ${xaQText(r)}` });
      rows.push({ step: 'Check', working: `q1 q1⁻¹ = ${xaQText(clean(qMul(a, r)))}` });
    } else {
      const r = setQ(a.map((t) => t / Math.sqrt(n2)));
      rows.push({ step: 'Unit quaternion', working: `q1 / |q1| = q1 / ${xaNum(Math.sqrt(n2))} = ${xaQText(r)}` });
    }
  } else {
    const b = parseN(q2, 'q2', 4);
    rows.push({ step: 'q2', working: xaQText(b) });
    if (op === 'add') { setQ(a.map((t, i) => t + b[i])); rows.push({ step: 'Add each part', working: `q1 + q2 = ${out.result}` }); }
    else if (op === 'subtract') { setQ(a.map((t, i) => t - b[i])); rows.push({ step: 'Subtract each part', working: `q1 - q2 = ${out.result}` }); }
    else if (op === 'multiply') {
      const [w1, x1, y1, z1] = a; const [w2, x2, y2, z2] = b;
      rows.push({ step: 'Real part', working: `w1w2 - x1x2 - y1y2 - z1z2 = ${xaNum(w1 * w2)} - ${par(xaNum(x1 * x2))} - ${par(xaNum(y1 * y2))} - ${par(xaNum(z1 * z2))}` });
      rows.push({ step: 'i part', working: `w1x2 + x1w2 + y1z2 - z1y2 = ${xaNum(w1 * x2)} + ${par(xaNum(x1 * w2))} + ${par(xaNum(y1 * z2))} - ${par(xaNum(z1 * y2))}` });
      rows.push({ step: 'j part', working: `w1y2 - x1z2 + y1w2 + z1x2 = ${xaNum(w1 * y2)} - ${par(xaNum(x1 * z2))} + ${par(xaNum(y1 * w2))} + ${par(xaNum(z1 * x2))}` });
      rows.push({ step: 'k part', working: `w1z2 + x1y2 - y1x2 + z1w2 = ${xaNum(w1 * z2)} + ${par(xaNum(x1 * y2))} - ${par(xaNum(y1 * x2))} + ${par(xaNum(z1 * w2))}` });
      setQ(qMul(a, b));
      rows.push({ step: 'Product', working: `q1 q2 = ${out.result}` });
      out.reverse = xaQText(clean(qMul(b, a)));
    } else {
      const m2 = qNorm2(b);
      if (m2 === 0) throw err('division_by_zero', 'q2');
      const inv = qConj(b).map((t) => t / m2);
      rows.push({ step: 'Inverse of q2', working: `q2⁻¹ = q2* / |q2|² = ${xaQText(clean(inv))}` });
      setQ(qMul(a, inv));
      rows.push({ step: 'Divide', working: `q1 q2⁻¹ = ${out.result}` });
    }
  }
  return {
    values: out,
    assumptions: ['Hamilton\'s rules: i² = j² = k² = ijk = -1, so ij = k but ji = -k: the order of a product matters.', 'Components are written w + xi + yj + zk and shown to 10 significant digits.'],
  };
}

// ---- 10. Rotation of a point ------------------------------------------------------

const COORD = 1e9;
export function xaRotation({ x = 3, y = 1, angle = '90', unit = 'deg', direction = 'ccw', cx = 0, cy = 0 }) {
  pick(unit, ['deg', 'rad'], 'unit');
  pick(direction, ['ccw', 'cw'], 'direction');
  need(x, 'x', { min: -COORD, max: COORD });
  need(y, 'y', { min: -COORD, max: COORD });
  need(cx, 'cx', { min: -COORD, max: COORD });
  need(cy, 'cy', { min: -COORD, max: COORD });
  const { deg: d } = angleIn(angle, unit, 'angle');
  const th = direction === 'ccw' ? d : -d;
  const t = alTrigDeg(th);
  const dx = x - cx; const dy = y - cy;
  const sc = Math.max(1, Math.abs(x), Math.abs(y), Math.abs(cx), Math.abs(cy));
  const nx = snap(cx + dx * t.cos - dy * t.sin, sc) + 0;
  const ny = snap(cy + dx * t.sin + dy * t.cos, sc) + 0;
  const origin = cx === 0 && cy === 0;
  const r360 = norm360(th);
  const RULES = { 0: '(x, y) → (x, y)', 90: '(x, y) → (-y, x)', 180: '(x, y) → (-x, -y)', 270: '(x, y) → (y, -x)' };
  const rule = origin && RULES[r360] ? RULES[r360] : null;
  const radius = Math.hypot(dx, dy);
  const before = radius === 0 ? null : norm360(Math.atan2(dy, dx) / DEG);
  const after = before === null ? null : norm360(before + th);
  const typed = unit === 'deg' ? `${xaNum(d)}°` : `${piText(d) || xaNum(d * DEG)} rad = ${xaNum(d)}°`;
  const rows = [
    { step: 'Angle', working: `${typed} ${direction === 'ccw' ? 'counterclockwise (positive)' : 'clockwise, so θ = ' + xaNum(th) + '°'}` },
    { step: 'cos θ and sin θ', working: `cos θ = ${xaNum(t.cos)}, sin θ = ${xaNum(t.sin)}` },
    { step: 'Move the centre to the origin', working: `(x - cx, y - cy) = ${pt(xaNum(dx), xaNum(dy))}` },
    { step: 'New x', working: `cx + (x - cx) cos θ - (y - cy) sin θ = ${xaNum(cx)} + ${par(xaNum(dx))} x ${par(xaNum(t.cos))} - ${par(xaNum(dy))} x ${par(xaNum(t.sin))} = ${xaNum(nx)}` },
    { step: 'New y', working: `cy + (x - cx) sin θ + (y - cy) cos θ = ${xaNum(cy)} + ${par(xaNum(dx))} x ${par(xaNum(t.sin))} + ${par(xaNum(dy))} x ${par(xaNum(t.cos))} = ${xaNum(ny)}` },
  ];
  if (rule) rows.push({ step: 'Rule', working: `About the origin by ${r360}° counterclockwise: ${rule}` });
  return {
    values: {
      image: pt(xaNum(nx), xaNum(ny)), nx: qn(nx), ny: qn(ny), rule, radius: qn(radius),
      before: before === null ? null : deg(before), after: after === null ? null : deg(after), signed: deg(th),
      matrix: `[${xaNum(t.cos, 6)}, ${xaNum(-t.sin + 0, 6)}] [${xaNum(t.sin, 6)}, ${xaNum(t.cos, 6)}]`, rows,
    },
    assumptions: [
      'A positive angle turns counterclockwise, the usual convention in maths; clockwise turns use the negative angle.',
      'A rotation keeps the distance to the centre: only the direction changes.',
    ],
  };
}

// ---- 11. Trig identities -------------------------------------------------------------

export function xaTrigIdentities({ A = '30', B = '45', unit = 'deg' }) {
  pick(unit, ['deg', 'rad'], 'unit');
  const a = angleIn(A, unit, 'A').deg;
  const b = angleIn(B, unit, 'B').deg;
  const tr = (d) => { const t = alTrigDeg(d); return { s: t.sin, c: t.cos, t: t.cos === 0 ? null : t.sin / t.cos }; };
  const TA = tr(a); const TB = tr(b);
  const rows = [];
  let checked = 0; let verified = 0;
  const show = (v) => (v === null ? 'Not defined' : xaNum(snap(v), 10));
  const add = (group, identity, left, right) => {
    const ok = left !== null && right !== null;
    let holds = 'Not defined here';
    if (ok) {
      checked += 1;
      const good = Math.abs(left - right) <= 1e-9 * Math.max(1, Math.abs(left));
      if (good) verified += 1;
      holds = good ? 'Holds' : 'Does not hold';
    }
    rows.push({ group, identity, left: show(left), right: show(right), holds });
  };
  const inv = (v) => (v === null || v === 0 ? null : 1 / v);
  const sq = (v) => (v === null ? null : v * v);
  const sec = inv(TA.c); const csc = inv(TA.s); const cot = TA.s === 0 ? null : TA.c / TA.s;
  add('Pythagorean', 'sin²A + cos²A = 1', TA.s * TA.s + TA.c * TA.c, 1);
  add('Pythagorean', '1 + tan²A = sec²A', TA.t === null ? null : 1 + TA.t * TA.t, sq(sec));
  add('Pythagorean', '1 + cot²A = csc²A', cot === null ? null : 1 + cot * cot, sq(csc));
  const T2 = tr(2 * a);
  add('Double angle', 'sin 2A = 2 sin A cos A', T2.s, 2 * TA.s * TA.c);
  add('Double angle', 'cos 2A = cos²A - sin²A', T2.c, TA.c * TA.c - TA.s * TA.s);
  add('Double angle', 'cos 2A = 2cos²A - 1 = 1 - 2sin²A', T2.c, 1 - 2 * TA.s * TA.s);
  add('Double angle', 'tan 2A = 2 tan A / (1 - tan²A)', T2.t, TA.t === null || Math.abs(1 - TA.t * TA.t) < 1e-12 ? null : (2 * TA.t) / (1 - TA.t * TA.t));
  const half = alTrigDeg(a / 2);
  const TH = tr(a / 2);
  add('Half angle', 'sin(A/2) = ±√((1 - cos A) / 2)', TH.s, (half.ss < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (1 - TA.c) / 2)));
  add('Half angle', 'cos(A/2) = ±√((1 + cos A) / 2)', TH.c, (half.cs < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (1 + TA.c) / 2)));
  add('Half angle', 'tan(A/2) = (1 - cos A) / sin A', TH.t, TA.s === 0 ? null : (1 - TA.c) / TA.s);
  const S = tr(a + b); const Dd = tr(a - b);
  add('Sum', 'sin(A + B) = sin A cos B + cos A sin B', S.s, TA.s * TB.c + TA.c * TB.s);
  add('Sum', 'cos(A + B) = cos A cos B - sin A sin B', S.c, TA.c * TB.c - TA.s * TB.s);
  add('Sum', 'tan(A + B) = (tan A + tan B) / (1 - tan A tan B)', S.t, TA.t === null || TB.t === null || Math.abs(1 - TA.t * TB.t) < 1e-12 ? null : (TA.t + TB.t) / (1 - TA.t * TB.t));
  add('Difference', 'sin(A - B) = sin A cos B - cos A sin B', Dd.s, TA.s * TB.c - TA.c * TB.s);
  add('Difference', 'cos(A - B) = cos A cos B + sin A sin B', Dd.c, TA.c * TB.c + TA.s * TB.s);
  add('Difference', 'tan(A - B) = (tan A - tan B) / (1 + tan A tan B)', Dd.t, TA.t === null || TB.t === null || Math.abs(1 + TA.t * TB.t) < 1e-12 ? null : (TA.t - TB.t) / (1 + TA.t * TB.t));
  add('Cofunction', 'sin(90° - A) = cos A', tr(90 - a).s, TA.c);
  const label = (d, typed) => (unit === 'deg' ? `${xaNum(d)}°` : `${piText(d) || typed} rad = ${xaNum(d)}°`);
  const n = (v) => (v === null ? null : qn(snap(v)));
  return {
    values: {
      verified, checked, angles: `A = ${label(a, xaNum(a * DEG))}, B = ${label(b, xaNum(b * DEG))}`,
      sinA: n(TA.s), cosA: n(TA.c), tanA: n(TA.t), sin2A: n(T2.s), cos2A: n(T2.c), sinHalf: n(TH.s), cosHalf: n(TH.c),
      sinSum: n(S.s), cosSum: n(S.c), sinDiff: n(Dd.s), cosDiff: n(Dd.c), rows,
    },
    assumptions: [
      'Each left side is worked out directly from its angle and each right side from sin A, cos A, sin B and cos B; an identity holds when both agree to 9 significant digits.',
      'In the half angle formulas the sign of the root is the sign of the function in the quadrant of A/2.',
      'Rows with tan, sec, csc or cot are skipped where the function is not defined (tan 90°, cot 0°).',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: { xaAvgRate, xaCoterminal, xaParabola, xaPointSlope, xaLawOfSines, xaAbsolute, xaFoil, xaHyperbolic, xaQuaternion, xaRotation, xaTrigIdentities },
};
