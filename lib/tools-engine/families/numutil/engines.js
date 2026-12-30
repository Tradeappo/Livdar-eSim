// Family numutil: engine functions (owned by its builder).
//
// Small formula tools that show their working: pixels to inches, the law of
// cosines, feet and inch fractions, signed integers, multiples, square
// numbers, sums, comparing two numbers, 0 to 60 times and an adding machine
// tape. Pure functions; every input is checked here. Sums, differences and
// fractions use exact BigInt rationals so that 0.1 + 0.2 is 0.3, not
// 0.30000000000000004.

import { EngineInputError } from '../../core.js';
import { maParseFraction, maGcdBig, maFromNum, maIsqrt, maDecimal } from '../maths/engines.js';
import { alTrigDeg } from '../algebra/engines.js';
import { gsParseNumbers } from '../geomstats/engines.js';
import { figure, sideLabels } from '../../figure.js';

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

// ---- Number text for the working ------------------------------------------------

const NF = {};
const nf = (d) => (NF[d] ||= new Intl.NumberFormat('en-GB', { maximumFractionDigits: d }));
// Up to `s` significant digits with thousands separators; tiny or huge values in E notation.
export function nuNum(x, s = 10) {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-9) return x.toExponential(Math.min(s, 10) - 1).replace(/\.?0+e/, 'e');
  return nf(20).format(Number(x.toPrecision(s)));
}
const group = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const par = (s) => (String(s).startsWith('-') ? `(${s})` : String(s));
const qty = (n, u) => (u ? { n: Object.is(n, -0) ? 0 : n, u } : { n: Object.is(n, -0) ? 0 : n });

// ---- Exact rationals (BigInt) ---------------------------------------------------

const babs = (x) => (x < 0n ? -x : x);
const Q = (n, d = 1n) => {
  if (d < 0n) { n = -n; d = -d; }
  const g = maGcdBig(n, d) || 1n;
  return { n: n / g, d: d / g };
};
const qadd = (x, y) => Q(x.n * y.d + y.n * x.d, x.d * y.d);
const qsub = (x, y) => Q(x.n * y.d - y.n * x.d, x.d * y.d);
const qmul = (x, y) => Q(x.n * y.n, x.d * y.d);
const qcmp = (x, y) => { const l = x.n * y.d; const r = y.n * x.d; return l > r ? 1 : l < r ? -1 : 0; };
const qnum = (x) => Number(x.n) / Number(x.d);
const qfrac = (x) => (x.d === 1n ? String(x.n) : `${x.n}/${x.d}`);
// A mixed number: 107/4 is "26 3/4", -7/2 is "-3 1/2".
const qmixed = (x) => {
  if (x.d === 1n || babs(x.n) < x.d) return qfrac(x);
  const w = babs(x.n) / x.d; const r = babs(x.n) % x.d;
  return `${x.n < 0n ? '-' : ''}${w}${r ? ` ${r}/${x.d}` : ''}`;
};
// Exact decimal text when it terminates within 30 characters, else 12 significant digits.
const qdec = (x) => {
  const e = maDecimal(x.n, x.d, 40);
  if (e.text && e.text.length <= 30) return e.text;
  if (e.repeating && e.repeating.length <= 30) return e.repeating;
  return nuNum(qnum(x), 12);
};

// ---- 1. Pixels to inches -------------------------------------------------------

// CSS Values and Units Level 3 (W3C): 1in = 96px, the reference pixel of screens.
export const NU_CSS_PPI = 96;
export const NU_LENGTH_UNITS = { in: [1, 'in'], cm: [2.54, 'cm'], mm: [25.4, 'mm'] };
const PPI_ROWS = [72, 96, 150, 300, 600];

export function nuPixelsToInches({ mode = 'toLength', pixels, ppi, length, lengthUnit = 'in' }) {
  pick(mode, ['toLength', 'toPixels'], 'mode');
  need(ppi, 'ppi', { min: 1, max: 10000 });
  pick(lengthUnit, Object.keys(NU_LENGTH_UNITS), 'lengthUnit');
  const rows = [];
  let inches; let px;
  if (mode === 'toLength') {
    need(pixels, 'pixels', { min: 1, max: 1000000, int: true });
    px = pixels;
    inches = px / ppi;
    rows.push({ step: 'Inches', working: `${group(px)} px / ${nuNum(ppi)} PPI = ${nuNum(inches)} in` });
  } else {
    need(length, 'length', { exclusiveMin: 0, max: 10000 });
    const [per, u] = NU_LENGTH_UNITS[lengthUnit];
    inches = length / per;
    if (lengthUnit !== 'in') rows.push({ step: 'To inches', working: `${nuNum(length)} ${u} / ${per} = ${nuNum(inches)} in` });
    px = inches * ppi;
    rows.push({ step: 'Pixels', working: `${nuNum(inches)} in x ${nuNum(ppi)} PPI = ${nuNum(px)} px, so ${group(Math.round(px))} px` });
  }
  rows.push({ step: 'Centimetres', working: `${nuNum(inches)} in x 2.54 = ${nuNum(inches * 2.54)} cm` });
  const ppis = [...new Set([...PPI_ROWS, ppi])].sort((x, y) => x - y);
  const table = ppis.map((p) => (mode === 'toLength'
    ? { ppi: p, result: qty(px / p, 'in'), cm: qty((px / p) * 2.54, 'cm') }
    : { ppi: p, result: qty(Math.round(inches * p), 'px'), cm: qty(inches * 2.54, 'cm') }));
  return {
    values: {
      headline: mode === 'toLength' ? qty(inches, 'in') : qty(Math.round(px), 'px'),
      inches: qty(inches, 'in'), cm: qty(inches * 2.54, 'cm'), mm: qty(inches * 25.4, 'mm'),
      pixels: qty(mode === 'toLength' ? px : Math.round(px), 'px'), ppcm: qty(ppi / 2.54, 'px/cm'),
      cssInches: qty((mode === 'toLength' ? px : Math.round(px)) / NU_CSS_PPI, 'in'),
      rows, table,
    },
    assumptions: ['Size = pixels / pixels per inch (PPI or DPI); 1 in = 2.54 cm exactly.'],
  };
}

// ---- 2. Law of cosines ---------------------------------------------------------

const LEN_MAX = 1e6;
const DEG = 180 / Math.PI;
const acosDeg = (x) => Math.acos(Math.max(-1, Math.min(1, x))) * DEG;
const snapAngle = (d) => (Math.abs(d - Math.round(d)) < 1e-9 ? Math.round(d) : d);

export function nuLawOfCosines({ given = 'sas', a, b, c, C }) {
  pick(given, ['sas', 'sss'], 'given');
  const side = (v, f) => need(v, f, { exclusiveMin: 0, max: LEN_MAX });
  side(a, 'a'); side(b, 'b');
  const rows = [];
  let A; let B; let cc; let Cd;
  if (given === 'sas') {
    need(C, 'C', { exclusiveMin: 0, max: 179.99 });
    Cd = C;
    const cos = alTrigDeg(C).cos;
    const c2 = Math.max(0, a * a + b * b - 2 * a * b * cos);
    cc = Math.sqrt(c2);
    rows.push({ step: 'Known', working: `a = ${nuNum(a)}, b = ${nuNum(b)} and the angle between them C = ${nuNum(C)}° (SAS)` });
    rows.push({ step: 'Law of cosines', working: `c² = a² + b² - 2ab cos C = ${nuNum(a * a)} + ${nuNum(b * b)} - 2 x ${nuNum(a)} x ${nuNum(b)} x ${nuNum(cos, 8)} = ${nuNum(c2, 10)}` });
    rows.push({ step: 'Side c', working: `c = √${nuNum(c2, 10)} = ${nuNum(cc, 10)}` });
    A = snapAngle(acosDeg((b * b + cc * cc - a * a) / (2 * b * cc)));
    B = snapAngle(180 - A - Cd);
    rows.push({ step: 'Angle A', working: `cos A = (b² + c² - a²) / 2bc, so A = ${nuNum(A, 8)}°` });
    rows.push({ step: 'Angle B', working: `B = 180° - A - C = ${nuNum(B, 8)}°` });
  } else {
    side(c, 'c');
    const sides = [[a, 'a'], [b, 'b'], [c, 'c']].sort((x, y) => y[0] - x[0]);
    if (sides[0][0] >= sides[1][0] + sides[2][0]) throw err('above_max', sides[0][1]);
    cc = c;
    const cosC = (a * a + b * b - c * c) / (2 * a * b);
    Cd = snapAngle(acosDeg(cosC));
    A = snapAngle(acosDeg((b * b + c * c - a * a) / (2 * b * c)));
    B = snapAngle(180 - A - Cd);
    rows.push({ step: 'Known', working: `a = ${nuNum(a)}, b = ${nuNum(b)}, c = ${nuNum(c)} (SSS); the longest side is shorter than the other two together` });
    rows.push({ step: 'Angle C', working: `cos C = (a² + b² - c²) / 2ab = (${nuNum(a * a)} + ${nuNum(b * b)} - ${nuNum(c * c)}) / ${nuNum(2 * a * b)} = ${nuNum(cosC, 8)}, so C = ${nuNum(Cd, 8)}°` });
    rows.push({ step: 'Angle A', working: `cos A = (b² + c² - a²) / 2bc = ${nuNum((b * b + c * c - a * a) / (2 * b * c), 8)}, so A = ${nuNum(A, 8)}°` });
    rows.push({ step: 'Angle B', working: `B = 180° - A - C = ${nuNum(B, 8)}°` });
  }
  const area = 0.5 * a * b * alTrigDeg(Cd).sin;
  rows.push({ step: 'Area', working: `area = ab sin C / 2 = ${nuNum(area, 10)}` });
  const largest = Math.max(A, B, Cd);
  const kind = Math.abs(largest - 90) < 1e-9 ? 'right' : largest > 90 ? 'obtuse' : 'acute';
  const val = { a: qty(a), b: qty(b), c: qty(cc), A: qty(A, '°'), B: qty(B, '°'), C: qty(Cd, '°') };
  return {
    values: {
      headline: given === 'sas' ? qty(cc) : qty(Cd, '°'),
      ...val,
      kind, area: qty(area), perimeter: qty(a + b + cc), rows,
      figure: nuTriangleFigure(a, b, cc, A, B, Cd, val),
    },
    assumptions: ['Side a is opposite angle A, b opposite B and c opposite C; angles are in degrees and all sides in one unit.'],
  };
}

// The solved triangle to scale, as the triangle calculator draws it: side c
// along the bottom from A to B, C above it at distance b from A, every side
// and angle labelled with the result's own values (a right angle as a square).
function nuTriangleFigure(a, b, c, A, B, C, val) {
  const rad = (A * Math.PI) / 180;
  const pA = [0, 0]; const pB = [c, 0]; const pC = [b * Math.cos(rad), b * Math.sin(rad)];
  const pts = [pA, pB, pC];
  const corner = (at, from, to, k, name) => ({ type: 'angle', at, from, to, right: Math.abs(k - 90) < 1e-7, style: 'thin', label: { text: name, value: val[name], format: 'qty' } });
  return figure({
    shapes: [
      { type: 'polygon', points: pts, style: 'fill' },
      corner(pA, pB, pC, A, 'A'), corner(pB, pC, pA, B, 'B'), corner(pC, pA, pB, C, 'C'),
    ],
    labels: sideLabels(pts, [
      { text: 'c', value: val.c, format: 'qty' },
      { text: 'a', value: val.a, format: 'qty' },
      { text: 'b', value: val.b, format: 'qty' },
    ]),
    note: 'toScale',
    aria: ['a', 'b', 'c', 'A', 'B', 'C'].map((k) => ({ text: k, value: val[k], format: 'qty' })),
  });
}

// ---- 3. Inch fractions ----------------------------------------------------------

export const NU_PRECISIONS = ['8', '16', '32', '64'];
const MEASURE_MAX = 1000000n;
// "5' 3 1/2\"", "5 ft 3-1/2 in", "3 5/8", "7/8", "63.5", "10'". Returns exact inches.
export function nuParseFeetInches(text, field) {
  if (typeof text !== 'string') throw err('invalid_fraction', field);
  let s = text.trim().toLowerCase().replace(/[’′]/g, "'").replace(/[”″]/g, '"').replace(/\s+/g, ' ');
  if (!s) throw err('required', field);
  let neg = false;
  if (s.startsWith('-')) { neg = true; s = s.slice(1).trim(); }
  const dec = (t) => {
    const [w, f = ''] = t.split('.');
    if (f.length > 6) throw err('too_long', field);
    return Q(BigInt(w + f), 10n ** BigInt(f.length));
  };
  let feet = Q(0n);
  let m = s.match(/^(\d+(?:\.\d+)?) ?(?:'(?!')|ft\.?|feet|foot) ?(.*)$/);
  if (m) { feet = dec(m[1]); s = m[2].trim(); }
  s = s.replace(/ ?(?:"|''|in\.?|inch|inches)$/, '').trim();
  let inches = Q(0n);
  if (s) {
    if ((m = s.match(/^(\d+) ?\/ ?(\d+)$/))) {
      if (BigInt(m[2]) === 0n) throw err('division_by_zero', field);
      inches = Q(BigInt(m[1]), BigInt(m[2]));
    } else if ((m = s.match(/^(\d+)(?: | ?- ?)(\d+) ?\/ ?(\d+)$/))) {
      if (BigInt(m[3]) === 0n) throw err('division_by_zero', field);
      inches = qadd(Q(BigInt(m[1])), Q(BigInt(m[2]), BigInt(m[3])));
    } else if (/^\d+(?:\.\d+)?$/.test(s)) {
      inches = dec(s);
    } else throw err('invalid_fraction', field);
  }
  const total = qadd(qmul(feet, Q(12n)), inches);
  if (total.n > MEASURE_MAX * total.d) throw err('above_max', field);
  return neg ? Q(-total.n, total.d) : total;
}
// Whole inches and a reduced fraction of 1/p: k sixteenths -> "11 7/16".
const inchText = (k, p) => {
  const w = k / p; const r = k % p;
  if (!r) return `${w}`;
  const g = maGcdBig(r, p);
  return `${w ? `${w} ` : ''}${r / g}/${p / g}`;
};
// k units of 1/p inch as feet and inches: 8' 11 7/16".
const feetInchText = (k, p) => {
  const sign = k < 0n ? '-' : '';
  const a = babs(k);
  const ft = a / (12n * p);
  const rest = a - ft * 12n * p;
  if (ft === 0n) return `${sign}${inchText(rest, p)}"`;
  return `${sign}${ft}' ${inchText(rest, p)}"`;
};
const showIn = (x) => `${qmixed(x)}" (${qdec(x)} in)`;

export function nuInchFraction({ a, op = 'add', b, precision = '16' }) {
  pick(op, ['add', 'subtract'], 'op');
  pick(precision, NU_PRECISIONS, 'precision');
  const p = BigInt(precision);
  const x = nuParseFeetInches(a, 'a');
  const y = nuParseFeetInches(b, 'b');
  const exact = op === 'add' ? qadd(x, y) : qsub(x, y);
  // Nearest 1/p inch, halves away from zero.
  const k = (exact.n < 0n ? -1n : 1n) * ((2n * babs(exact.n) * p + exact.d) / (2n * exact.d));
  const rounded = Q(k, p);
  const inches = qnum(rounded);
  const rows = [
    { step: 'First measurement', working: showIn(x) },
    { step: 'Second measurement', working: showIn(y) },
    { step: op === 'add' ? 'Add' : 'Subtract', working: `${qmixed(x)}" ${op === 'add' ? '+' : '-'} ${par(qmixed(y))}" = ${qmixed(exact)}" (${qdec(exact)} in)` },
    { step: `Round to 1/${precision} in`, working: `${qdec(exact)} x ${precision} = ${qdec(qmul(exact, Q(p)))}, nearest whole number ${k}, so ${k}/${precision} in = ${qmixed(rounded)}"` },
    { step: 'Feet and inches', working: `${qmixed(rounded)}" / 12 = ${feetInchText(k, p)}` },
  ];
  return {
    values: {
      result: feetInchText(k, p), inches: `${k < 0n ? '-' : ''}${inchText(babs(k), p)}"`,
      decimalIn: qty(inches, 'in'), decimalFt: qty(inches / 12, 'ft'), mm: qty(inches * 25.4, 'mm'), cm: qty(inches * 2.54, 'cm'),
      exact: `${qmixed(exact)}"`, error: qty(qnum(qsub(rounded, exact)), 'in'), rows,
    },
    assumptions: [`Rounded to the nearest 1/${precision} inch; 1 ft = 12 in and 1 in = 25.4 mm exactly.`],
  };
}

// ---- 4. Integer calculator -----------------------------------------------------

export const NU_INT_MAX = 10000000;
const signOf = (v) => (v > 0n ? 'positive' : v < 0n ? 'negative' : 'zero');

export function nuInteger({ a, op = 'add', b }) {
  pick(op, ['add', 'subtract', 'multiply', 'divide'], 'op');
  need(a, 'a', { min: -NU_INT_MAX, max: NU_INT_MAX, int: true });
  need(b, 'b', { min: -NU_INT_MAX, max: NU_INT_MAX, int: true });
  const x = BigInt(a); const y = BigInt(b);
  const rows = [];
  let result; let rule;
  const quotient = null; const remainder = null; const fraction = null;
  const absText = (v) => `|${v}| = ${babs(v)}`;
  if (op === 'add' || op === 'subtract') {
    const y2 = op === 'add' ? y : -y;
    if (op === 'subtract') rows.push({ step: 'Add the opposite', working: `${a} - ${par(b)} = ${a} + ${par(String(y2))}` });
    result = x + y2;
    const pre = op === 'add' ? 'add' : 'sub';
    if (x === 0n || y2 === 0n) rule = `${pre}Zero`;
    else if ((x > 0n) === (y2 > 0n)) {
      rule = `${pre}Same`;
      rows.push({ step: 'Same signs', working: `${absText(x)}, ${absText(y2)}: ${babs(x)} + ${babs(y2)} = ${babs(result)}, keep the sign ${x > 0n ? '+' : '-'}` });
    } else {
      rule = `${pre}Diff`;
      const big = babs(x) >= babs(y2) ? x : y2; const small = big === x ? y2 : x;
      rows.push({ step: 'Different signs', working: `${absText(x)}, ${absText(y2)}: ${babs(big)} - ${babs(small)} = ${babs(result)}, sign of the larger (${big})` });
    }
    rows.push({ step: 'Result', working: `${a} ${op === 'add' ? '+' : '-'} ${par(b)} = ${result}` });
  } else if (op === 'multiply') {
    result = x * y;
    rule = x === 0n || y === 0n ? 'mulZero' : (x > 0n) === (y > 0n) ? 'mulSame' : 'mulDiff';
    rows.push({ step: 'Sizes', working: `${babs(x)} x ${babs(y)} = ${babs(result)}` });
    rows.push({ step: 'Sign', working: rule === 'mulZero' ? 'a factor is 0, so the product is 0' : rule === 'mulSame' ? 'same signs give a positive product' : 'different signs give a negative product' });
    rows.push({ step: 'Result', working: `${a} x ${par(b)} = ${result}` });
  } else {
    if (y === 0n) throw err('division_by_zero', 'b');
    const q = Q(x, y);
    rule = x === 0n ? 'divZero' : (x > 0n) === (y > 0n) ? 'divSame' : 'divDiff';
    // Euclidean division: a = b x q + r with 0 <= r < |b|.
    const r = ((x % y) + babs(y)) % babs(y);
    const qq = (x - r) / y;
    const fraction = q.d === 1n ? String(q.n) : `${qfrac(q)} = ${qmixed(q)}`;
    rows.push({ step: 'Sizes', working: `${babs(x)} ÷ ${babs(y)} = ${qmixed(Q(babs(x), babs(y)))}` });
    rows.push({ step: 'Sign', working: rule === 'divZero' ? '0 divided by any non zero number is 0' : rule === 'divSame' ? 'same signs give a positive quotient' : 'different signs give a negative quotient' });
    rows.push({ step: 'Result', working: `${a} ÷ ${par(b)} = ${qmixed(q)} = ${qdec(q)}` });
    rows.push({ step: 'With a remainder', working: `${a} = ${par(b)} x ${par(String(qq))} + ${r}, with 0 ≤ ${r} < ${babs(y)}` });
    return {
      values: { result: qty(qnum(q)), rule, sign: signOf(q.n), quotient: Number(qq), remainder: Number(r), fraction, rows },
      assumptions: ['Integers from -10,000,000 to 10,000,000; the remainder follows Euclidean division (never negative).'],
    };
  }
  return {
    values: { result: qty(Number(result)), rule, sign: signOf(result), quotient, remainder, fraction, rows },
    assumptions: ['Integers from -10,000,000 to 10,000,000; the arithmetic is exact.'],
  };
}

// ---- 5. Multiples ----------------------------------------------------------------

const MULT_MAX = 1000000;
const LCM_MAX = 1000000000000n;
export function nuParseWholeList(text, field, { max = 5, limit = MULT_MAX } = {}) {
  if (typeof text !== 'string' || !text.trim()) throw err('required', field);
  const tokens = text.split(/[\s,;]+/).filter(Boolean);
  if (tokens.length > max) throw err('too_many_items', field);
  return tokens.map((t) => {
    if (!/^[+-]?\d+(\.\d+)?$/.test(t)) throw err('not_a_number', field);
    if (!/^[+-]?\d+$/.test(t)) throw err('not_an_integer', field);
    const n = Number(t);
    if (n < 1) throw err('below_min', field);
    if (n > limit) throw err('above_max', field);
    return n;
  });
}

export function nuMultiples({ numbers, count = 10 }) {
  const xs = nuParseWholeList(numbers, 'numbers');
  need(count, 'count', { min: 1, max: 50, int: true });
  let lcm = 1n;
  for (const v of xs) {
    const n = BigInt(v);
    lcm = (lcm / maGcdBig(lcm, n)) * n;
    if (lcm > LCM_MAX) throw err('above_max', 'numbers');
  }
  const list = (base) => Array.from({ length: count }, (_, i) => group(String(base * BigInt(i + 1)))).join(', ');
  const rows = xs.map((v) => ({ number: v, multiples: list(BigInt(v)) }));
  return {
    values: {
      list: list(lcm), lcm: Number(lcm), nth: Number(lcm * BigInt(count)), count: xs.length, rows,
    },
    assumptions: ['Multiples of n are n x 1, n x 2, n x 3 and so on; the common multiples of several numbers are the multiples of their least common multiple.'],
  };
}

// ---- 6. Square numbers -----------------------------------------------------------

export function nuSquareNumber({ n }) {
  need(n, 'n', { min: -1000000, max: 1000000 });
  const q = maFromNum(n);
  if (q.d > 1000000n) throw err('too_long', 'n');
  const sq = qmul(q, q);
  const rows = [{ step: 'Square', working: `${par(nuNum(n, 15))}² = ${par(nuNum(n, 15))} x ${par(nuNum(n, 15))} = ${qdec(sq)}` }];
  if (n < 0) rows.push({ step: 'Sign', working: `a negative number times itself is positive; note that -${nuNum(-n, 15)}² without brackets means -(${nuNum(-n, 15)}²) = -${qdec(sq)}` });
  let perfect; let root = null; let lower = null; let upper = null; let nearest = null;
  const table = [];
  if (n < 0) perfect = 'negative';
  else {
    root = qty(Math.sqrt(n));
    const r = maIsqrt(q.n / q.d);
    lower = Number(r * r); upper = Number((r + 1n) * (r + 1n));
    const isWhole = q.d === 1n;
    perfect = !isWhole ? 'notWhole' : r * r === q.n ? 'yes' : 'no';
    nearest = n - lower <= upper - n ? lower : upper;
    rows.push({ step: 'Perfect square?', working: perfect === 'yes' ? `${group(q.n)} = ${r}², a perfect square` : perfect === 'no' ? `${r}² = ${group(lower)} < ${group(q.n)} < ${group(upper)} = ${r + 1n}², so not a perfect square` : 'only whole numbers can be perfect squares' });
    rows.push({ step: 'Nearest squares', working: `${group(lower)} (${r}²) and ${group(upper)} (${r + 1n}²); the nearest is ${group(nearest)}` });
    const from = r > 3n ? r - 3n : 0n;
    for (let k = from; k <= r + 4n; k += 1n) table.push({ k: Number(k), square: Number(k * k) });
  }
  return {
    values: { square: qty(qnum(sq)), exact: qdec(sq), perfect, root, lower, upper, nearest, rows, table },
    assumptions: ['n² = n x n. A perfect square is the square of a whole number: 0, 1, 4, 9, 16 and so on.'],
  };
}

// ---- 7. Sum of a list ------------------------------------------------------------

const SUM_ROWS = 100;
export function nuSum({ numbers }) {
  const xs = gsParseNumbers(numbers, 'numbers', 1);
  let sum = Q(0n); let pos = Q(0n); let neg = Q(0n);
  for (const v of xs) {
    const q = maFromNum(v);
    sum = qadd(sum, q);
    if (v > 0) pos = qadd(pos, q); else neg = qadd(neg, q);
  }
  const mean = Q(sum.n, sum.d * BigInt(xs.length));
  const rows = xs.slice(0, SUM_ROWS).map((v, i) => ({ n: i + 1, value: qty(v) }));
  return {
    values: {
      sum: qty(qnum(sum)), exact: qdec(sum), count: xs.length, mean: qty(qnum(mean)),
      positive: qty(qnum(pos)), negative: qty(qnum(neg)), rows,
    },
    assumptions: ['Every number is added exactly as typed (decimal arithmetic without rounding); the table lists the first 100 numbers read.'],
  };
}

// ---- 8. Comparing two numbers ---------------------------------------------------

export function nuCompare({ a, b }) {
  const x0 = maParseFraction(a, 'a'); const y0 = maParseFraction(b, 'b');
  const x = Q(x0.n, x0.d); const y = Q(y0.n, y0.d);
  const c = qcmp(x, y);
  const relation = c > 0 ? 'gt' : c < 0 ? 'lt' : 'eq';
  const sym = c > 0 ? '>' : c < 0 ? '<' : '=';
  const lcd = (x.d / maGcdBig(x.d, y.d)) * y.d;
  const xn = x.n * (lcd / x.d); const yn = y.n * (lcd / y.d);
  const diff = qsub(x, y);
  const rows = [
    { step: 'As fractions', working: `${a} = ${qfrac(x)} and ${b} = ${qfrac(y)}` },
    { step: 'Cross multiply', working: `${par(String(x.n))} x ${y.d} = ${x.n * y.d} and ${par(String(y.n))} x ${x.d} = ${y.n * x.d}, so ${x.n * y.d} ${sym} ${y.n * x.d}` },
    { step: 'Common denominator', working: `${xn}/${lcd} ${sym} ${yn}/${lcd}` },
    { step: 'Difference', working: `${qfrac(x)} - ${par(qfrac(y))} = ${qmixed(diff)} = ${qdec(diff)}` },
  ];
  return {
    values: {
      statement: `${a} ${sym} ${b}`, relation, aValue: qty(qnum(x)), bValue: qty(qnum(y)),
      difference: qty(qnum(diff)), exactDifference: qmixed(diff), common: `${xn}/${lcd} and ${yn}/${lcd}`, rows,
    },
    assumptions: ['Fractions, mixed numbers and decimals are compared exactly, by cross multiplication.'],
  };
}

// ---- 9. 0 to 60 mph (0 to 100 km/h) ---------------------------------------------

// 1 mph = 0.44704 m/s exactly; standard gravity g = 9.80665 m/s²; mechanical
// horsepower 745.69987158227022 W and metric horsepower 735.49875 W (NIST SP 811).
export const NU_TARGETS = { mph60: { v: 60 * 0.44704, other: 'kmh100', step: 10, unit: 'mph', perUnit: 0.44704, top: 60 }, kmh100: { v: 100 / 3.6, other: 'mph60', step: 20, unit: 'km/h', perUnit: 1 / 3.6, top: 100 } };
export const NU_G = 9.80665;
export const NU_POWER = { kw: 1000, hp: 745.69987158227022, ps: 735.49875 };
export const NU_MASS = { kg: 1, lb: 0.45359237 };

export function nuZeroToSixty({ mode = 'accel', target = 'mph60', accel, accelUnit = 'ms2', power, powerUnit = 'kw', mass, massUnit = 'kg' }) {
  pick(mode, ['accel', 'power'], 'mode');
  pick(target, Object.keys(NU_TARGETS), 'target');
  const T = NU_TARGETS[target];
  const time = {};
  let a = null; let P = null; let m = null;
  const rows = [];
  if (mode === 'accel') {
    pick(accelUnit, ['ms2', 'g'], 'accelUnit');
    need(accel, 'accel', { exclusiveMin: 0, max: 100 });
    a = accelUnit === 'g' ? accel * NU_G : accel;
    if (accelUnit === 'g') rows.push({ step: 'Acceleration', working: `${nuNum(accel)} g x 9.80665 = ${nuNum(a)} m/s²` });
    time.of = (v) => v / a;
    time.dist = (v) => (v * v) / (2 * a);
    rows.push({ step: 'Time', working: `t = v / a = ${nuNum(T.v)} m/s / ${nuNum(a)} m/s² = ${nuNum(T.v / a)} s` });
  } else {
    pick(powerUnit, Object.keys(NU_POWER), 'powerUnit');
    pick(massUnit, Object.keys(NU_MASS), 'massUnit');
    need(power, 'power', { exclusiveMin: 0, max: 100000 });
    need(mass, 'mass', { exclusiveMin: 0, max: 100000 });
    P = power * NU_POWER[powerUnit]; m = mass * NU_MASS[massUnit];
    rows.push({ step: 'In SI units', working: `P = ${nuNum(P)} W, m = ${nuNum(m)} kg` });
    time.of = (v) => (m * v * v) / (2 * P);
    // Constant power from rest: v(t) = √(2Pt/m), distance = (2/3) v t.
    time.dist = (v) => (2 / 3) * v * time.of(v);
    rows.push({ step: 'Energy', working: `kinetic energy at ${T.top} ${T.unit}: m v² / 2 = ${nuNum((m * T.v * T.v) / 2)} J` });
    rows.push({ step: 'Time', working: `t = m v² / 2P = ${nuNum((m * T.v * T.v) / 2)} J / ${nuNum(P)} W = ${nuNum(time.of(T.v))} s` });
  }
  const t = time.of(T.v);
  const O = NU_TARGETS[T.other];
  rows.push({ step: 'Distance', working: `${nuNum(time.dist(T.v))} m from standstill to ${T.top} ${T.unit}` });
  const table = Array.from({ length: T.top / T.step }, (_, i) => {
    const s = (i + 1) * T.step; const v = s * T.perUnit;
    return { speed: qty(s, T.unit), time: qty(time.of(v), 's'), distance: qty(time.dist(v), 'm') };
  });
  return {
    values: {
      time: qty(t, 's'), other: qty(time.of(O.v), 's'), avgAccel: qty(T.v / t, 'm/s²'), g: qty(T.v / t / NU_G, 'g'),
      distance: qty(time.dist(T.v), 'm'), distanceFt: qty(time.dist(T.v) / 0.3048, 'ft'),
      ptw: P === null ? null : qty(P / m, 'W/kg'), energy: P === null ? null : qty((m * T.v * T.v) / 2000, 'kJ'),
      rows, table,
    },
    assumptions: [mode === 'accel' ? 'Constant acceleration from standstill.' : 'All of the power goes into speed from the first instant: no wheelspin, gear changes, drag, rolling resistance or drivetrain losses, so this is a lower limit.'],
  };
}

// ---- 10. Adding machine ----------------------------------------------------------

export function nuAddingMachine({ entries }) {
  if (!Array.isArray(entries) || entries.length < 1) throw err('too_few_items', 'entries');
  let total = Q(0n); let plus = Q(0n); let minus = Q(0n);
  const rows = entries.map((e, i) => {
    pick(e.op, ['add', 'subtract'], `entries.${i}.op`);
    need(e.amount, `entries.${i}.amount`, { min: 0, max: 1e12 });
    const q = maFromNum(e.amount);
    if (e.op === 'add') { total = qadd(total, q); plus = qadd(plus, q); } else { total = qsub(total, q); minus = qadd(minus, q); }
    return { line: i + 1, op: e.op === 'add' ? '+' : '-', amount: qty(e.amount), subtotal: qty(qnum(total)), note: e.note || '' };
  });
  return {
    values: {
      total: qty(qnum(total)), exact: qdec(total), lines: entries.length, added: qty(qnum(plus)), subtracted: qty(qnum(minus)), rows,
    },
    assumptions: ['Each line is added or subtracted exactly as typed, in order; the subtotal column is the running total after that line.'],
  };
}

export const ENGINES = {
  EVERYDAY: {
    nuPixelsToInches, nuLawOfCosines, nuInchFraction, nuInteger, nuMultiples, nuSquareNumber, nuSum, nuCompare, nuZeroToSixty, nuAddingMachine,
  },
};
