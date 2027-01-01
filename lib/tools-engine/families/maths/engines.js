// Family maths: engine functions (owned by its builder).
//
// School and everyday maths that shows its working: fractions, quadratics,
// right triangles, scientific notation, Roman numerals, GCF and LCM, prime
// factors, roots, long division, ratios, percent error, completing the
// square, decimals to fractions and exponents. Pure functions; every input is
// checked here. Exact arithmetic uses BigInt rationals where a fraction or a
// factor is shown, so the working never carries a floating point error.

import { EngineInputError, round } from '../../core.js';
import { toRoman } from '../../engines/everyday.js';

const err = (code, field) => new EngineInputError(code, field);
const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin, int = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw err('required', field);
  if (int && !Number.isInteger(v)) throw err('not_an_integer', field);
  if (exclusiveMin !== undefined ? v <= exclusiveMin : v < min) throw err('below_min', field);
  if (v > max) throw err('above_max', field);
  return v;
};
const pickOpt = (v, options, field) => {
  if (!options.includes(v)) throw err('invalid_option', field);
  return v;
};

// ---- Number text ----------------------------------------------------------------

const NF = {};
const nf = (d) => (NF[d] ||= new Intl.NumberFormat('en-GB', { maximumFractionDigits: d }));
const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
export const maSup = (n) => String(n).split('').map((ch) => SUP[Number(ch)]).join('');
const group = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// "3.45 x 10^-4", with up to `sig` significant digits and no trailing zeros.
export function maSci(x, sig = 7) {
  if (x === 0) return '0';
  const [m, e] = x.toExponential(sig - 1).split('e');
  const mm = m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m;
  return `${mm} x 10^${Number(e)}`;
}

// A number for the working: up to `dp` decimals, scientific when very large or small.
export function maFmt(x, dp = 6) {
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) return maSci(x, 7);
  const r = round(x, dp);
  return r === 0 ? maSci(x, 7) : nf(dp).format(r);
}

// Up to `s` significant digits (numbers from 1e-6 to 1e15), else scientific.
export function maSig(x, s = 10) {
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) return maSci(x, Math.min(s, 10));
  return nf(20).format(Number(x.toPrecision(s)));
}
const par = (s) => (String(s).startsWith('-') ? `(${s})` : String(s));

// ---- Exact rationals (BigInt) ---------------------------------------------------

const babs = (x) => (x < 0n ? -x : x);
export function maGcdBig(a, b) {
  a = babs(a); b = babs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
const lcmBig = (a, b) => (a === 0n || b === 0n ? 0n : babs(a / maGcdBig(a, b) * b));
const Q = (n, d = 1n) => {
  if (d < 0n) { n = -n; d = -d; }
  const g = maGcdBig(n, d) || 1n;
  return { n: n / g, d: d / g };
};
const qadd = (x, y) => Q(x.n * y.d + y.n * x.d, x.d * y.d);
const qsub = (x, y) => Q(x.n * y.d - y.n * x.d, x.d * y.d);
const qmul = (x, y) => Q(x.n * y.n, x.d * y.d);
const qdiv = (x, y) => Q(x.n * y.d, x.d * y.n);
const qneg = (x) => ({ n: -x.n, d: x.d });
const qnum = (x) => Number(x.n) / Number(x.d);
const qfrac = (x) => (x.d === 1n ? String(x.n) : `${x.n}/${x.d}`);
const qabs = (x) => ({ n: babs(x.n), d: x.d });
const terminating = (d) => { while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; return d === 1n; };
// Decimal when it terminates within 6 places, a fraction when its denominator
// is small, else a rounded decimal.
export function maShowQ(x) {
  if (x.d === 1n) return String(x.n);
  if (terminating(x.d) && x.d <= 1000000n) {
    const v = qnum(x);
    if (round(v, 6) === v) return nf(6).format(v).replace(/,/g, '');
  }
  if (x.d <= 1000n) return qfrac(x);
  return maFmt(qnum(x));
}

// The exact decimal value of a typed number (the shortest round trip string).
export function maFromNum(x) {
  const m = String(x).match(/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/);
  const digits = BigInt(m[2] + (m[3] || ''));
  const exp = Number(m[4] || 0) - (m[3] || '').length;
  const n = m[1] ? -digits : digits;
  return exp >= 0 ? Q(n * 10n ** BigInt(exp)) : Q(n, 10n ** BigInt(-exp));
}

// Integer square root of a non negative BigInt.
export function maIsqrt(n) {
  if (n < 2n) return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n) x -= 1n;
  while ((x + 1n) * (x + 1n) <= n) x += 1n;
  return x;
}

// Decimal expansion of n/d: exact digits, with the repeating block in brackets.
export function maDecimal(n, d, maxDigits = 60) {
  const neg = (n < 0n) !== (d < 0n) && n !== 0n;
  n = babs(n); d = babs(d);
  const whole = n / d;
  let r = n % d;
  const seen = new Map();
  let digits = '';
  while (r !== 0n && !seen.has(r) && digits.length < maxDigits) {
    seen.set(r, digits.length);
    r *= 10n;
    digits += String(r / d);
    r %= d;
  }
  const sign = neg ? '-' : '';
  const wholeText = group(whole);
  if (r === 0n) return { exact: true, repeating: null, text: digits ? `${sign}${wholeText}.${digits}` : `${sign}${wholeText}` };
  if (seen.has(r)) {
    const at = seen.get(r);
    return { exact: true, repeating: `${sign}${wholeText}.${digits.slice(0, at)}(${digits.slice(at)})`, text: null };
  }
  return { exact: false, repeating: null, text: null };
}
// The decimal shown for n/d: exact when short, else rounded to 10 places.
const decimalOf = (q) => {
  const e = maDecimal(q.n, q.d, 40);
  if (e.text && e.text.length <= 30) return e.text;
  return maFmt(qnum(q), 10);
};

// ---- Factors --------------------------------------------------------------------

// Prime factors of a safe integer >= 1 by trial division: [[p, e], ...].
export function maFactorize(n) {
  const out = [];
  let m = n;
  for (const p of [2, 3]) {
    let e = 0;
    while (m % p === 0) { m /= p; e += 1; }
    if (e) out.push([p, e]);
  }
  for (let p = 5; p * p <= m; p += 6) {
    for (const q of [p, p + 2]) {
      let e = 0;
      while (m % q === 0) { m /= q; e += 1; }
      if (e) out.push([q, e]);
    }
  }
  if (m > 1) out.push([m, 1]);
  return out;
}
const powText = (factors) => (factors.length ? factors.map(([p, e]) => (e > 1 ? `${group(p)}${maSup(e)}` : group(p))).join(' x ') : '1');

// N = s² x t with t square free, for a safe integer N >= 1. Trial division to
// one million, then the cofactor has at most two prime factors.
export function maSqrtSimplify(N) {
  let m = N; let s = 1; let t = 1;
  for (let p = 2; p <= 1e6 && p * p <= m; p += p === 2 ? 1 : 2) {
    let e = 0;
    while (m % p === 0) { m /= p; e += 1; }
    s *= p ** Math.floor(e / 2);
    t *= p ** (e % 2);
  }
  if (m > 1) {
    const r = Math.round(Math.sqrt(m));
    if (r * r === m) s *= r; else t *= m;
  }
  return [s, t];
}

// ---- 1. Fraction calculator --------------------------------------------------

const FRAC_LIM = 1000000000n;
// "3/4", "1 1/2", "-2/3", "5", "0.75". Returns the fraction as written
// (not reduced) and reduced.
export function maParseFraction(text, field) {
  if (typeof text === 'number') text = String(text);
  if (typeof text !== 'string') throw err('invalid_fraction', field);
  const s = text.trim().replace(/\s+/g, ' ');
  if (!s) throw err('required', field);
  const lim = (...xs) => { for (const x of xs) if (x > FRAC_LIM) throw err('above_max', field); };
  let m;
  if ((m = s.match(/^([+-]?)(\d+) (\d+) ?\/ ?(\d+)$/))) {
    const [w, n, d] = [BigInt(m[2]), BigInt(m[3]), BigInt(m[4])];
    lim(w, n, d);
    if (d === 0n) throw err('division_by_zero', field);
    const num = w * d + n;
    return { n: m[1] === '-' ? -num : num, d };
  }
  if ((m = s.match(/^([+-]?)(\d+) ?\/ ?([+-]?)(\d+)$/))) {
    const [n, d] = [BigInt(m[2]), BigInt(m[4])];
    lim(n, d);
    if (d === 0n) throw err('division_by_zero', field);
    const neg = (m[1] === '-') !== (m[3] === '-');
    return { n: neg ? -n : n, d };
  }
  if ((m = s.match(/^([+-]?)(\d*)(?:\.(\d+))?$/)) && (m[2] || m[3])) {
    if ((m[3] || '').length > 9) throw err('too_long', field);
    const w = BigInt(m[2] || '0');
    lim(w);
    const q = Q(BigInt((m[2] || '0') + (m[3] || '')), 10n ** BigInt((m[3] || '').length));
    return { n: m[1] === '-' ? -q.n : q.n, d: q.d };
  }
  throw err('invalid_fraction', field);
}
const rawText = (x) => (x.d === 1n ? String(x.n) : `${x.n}/${x.d}`);
export function maMixed(q) {
  if (q.d === 1n || babs(q.n) < q.d) return qfrac(q);
  const w = q.n / q.d;
  const r = babs(q.n % q.d);
  return `${w} ${r}/${q.d}`;
}

export const MA_FRACTION_OPS = ['add', 'subtract', 'multiply', 'divide'];
export function maFraction({ a, op = 'add', b }) {
  pickOpt(op, MA_FRACTION_OPS, 'op');
  const x = maParseFraction(a, 'a');
  const y = maParseFraction(b, 'b');
  const sym = { add: '+', subtract: '-', multiply: 'x', divide: '÷' }[op];
  const rows = [{ step: 'Write both as fractions', working: `${rawText(x)} ${sym} ${par(rawText(y))}` }];
  let un; // the result before simplifying
  if (op === 'add' || op === 'subtract') {
    const lcd = lcmBig(x.d, y.d);
    const xn = x.n * (lcd / x.d); const yn = y.n * (lcd / y.d);
    rows.push({ step: 'Common denominator (LCD)', working: `LCD of ${x.d} and ${y.d} is ${lcd}: ${xn}/${lcd} ${sym} ${par(`${yn}/${lcd}`)}` });
    const top = op === 'add' ? xn + yn : xn - yn;
    rows.push({ step: op === 'add' ? 'Add the numerators' : 'Subtract the numerators', working: `(${xn} ${sym} ${par(String(yn))}) / ${lcd} = ${top}/${lcd}` });
    un = { n: top, d: lcd };
  } else if (op === 'multiply') {
    un = { n: x.n * y.n, d: x.d * y.d };
    rows.push({ step: 'Multiply the numerators and the denominators', working: `(${x.n} x ${par(String(y.n))}) / (${x.d} x ${y.d}) = ${un.n}/${un.d}` });
  } else {
    if (y.n === 0n) throw err('division_by_zero', 'b');
    const rec = y.n < 0n ? { n: -y.d, d: -y.n } : { n: y.d, d: y.n };
    rows.push({ step: 'Multiply by the reciprocal of the second fraction', working: `${rawText(x)} x ${par(rawText(rec))}` });
    un = { n: x.n * rec.n, d: x.d * rec.d };
    rows.push({ step: 'Multiply the numerators and the denominators', working: `(${x.n} x ${par(String(rec.n))}) / (${x.d} x ${rec.d}) = ${un.n}/${un.d}` });
  }
  const g = maGcdBig(un.n, un.d) || 1n;
  const s = Q(un.n, un.d);
  rows.push({ step: g > 1n ? `Simplify: divide both by the GCF ${g}` : 'Simplify', working: g > 1n ? `${un.n}/${un.d} = ${qfrac(s)}` : `${qfrac(s)} is already in lowest terms` });
  const mixed = maMixed(s);
  if (mixed !== qfrac(s)) rows.push({ step: 'As a mixed number', working: mixed });
  const dec = maDecimal(s.n, s.d, 40);
  const decimal = decimalOf(s);
  rows.push({ step: 'As a decimal', working: dec.repeating ? `${decimal} (${dec.repeating}, the digits in brackets repeat)` : decimal });
  return {
    values: {
      result: qfrac(s),
      mixed: mixed !== qfrac(s) ? mixed : null,
      decimal,
      repeating: dec.repeating,
      percent: `${maFmt(qnum(s) * 100, 4)}%`,
      unsimplified: g > 1n ? `${un.n}/${un.d}` : null,
      expression: `${qfrac(Q(x.n, x.d))} ${sym} ${par(qfrac(Q(y.n, y.d)))}`,
      rows,
    },
    assumptions: [
      'Mixed numbers are read as a whole number plus a fraction; a minus sign in front applies to the whole mixed number.',
      'Decimals are turned into exact fractions over a power of ten before the calculation.',
    ],
  };
}

// ---- 2. Quadratic equation solver ----------------------------------------------

const COEF = { min: -1e6, max: 1e6 };
const term = (coef, power, first) => {
  // coef: a Number as typed; power: 2, 1 or 0.
  if (coef === 0) return '';
  const sign = coef < 0 ? (first ? '-' : ' - ') : (first ? '' : ' + ');
  const a = Math.abs(coef);
  const num = maFmt(a);
  const body = power === 0 ? num : `${a === 1 ? '' : num}${power === 2 ? 'x²' : 'x'}`;
  return sign + body;
};
export function maPoly(a, b, c) {
  let s = '';
  for (const [k, p] of [[a, 2], [b, 1], [c, 0]]) s += term(k, p, s === '');
  return s || '0';
}

// x = (P ± S√t [i]) / Den in lowest terms, from integer coefficients.
function exactRoots(A, B, C) {
  const L = lcmBig(lcmBig(A.d, B.d), C.d);
  let [a, b, c] = [A.n * (L / A.d), B.n * (L / B.d), C.n * (L / C.d)];
  const g0 = maGcdBig(maGcdBig(a, b), c) || 1n;
  [a, b, c] = [a / g0, b / g0, c / g0];
  const D = b * b - 4n * a * c;
  const absD = babs(D);
  if (absD > 9000000000000000n) return null;
  const [s0, t] = maSqrtSimplify(Number(absD));
  if (t === 1 && D >= 0n) return null; // rational roots are shown as fractions
  let P = -b; let S = BigInt(s0); let Den = 2n * a;
  const g = maGcdBig(maGcdBig(P, S), Den) || 1n;
  P /= g; S /= g; Den /= g;
  if (Den < 0n) { P = -P; Den = -Den; }
  const rad = t === 1 ? '' : `√${t}`;
  const im = D < 0n ? 'i' : '';
  const sPart = D < 0n ? `${S === 1n ? '' : S}i${rad}` : `${S === 1n ? '' : S}${rad}`;
  const top = P === 0n ? `±${sPart}` : `${P} ± ${sPart}`;
  if (Den === 1n) return top;
  return P === 0n ? `${top}/${Den}` : `(${top})/${Den}`;
}

const isSquareQ = (q) => {
  if (q.n < 0n) return null;
  const sn = maIsqrt(q.n); const sd = maIsqrt(q.d);
  return sn * sn === q.n && sd * sd === q.d ? Q(sn, sd) : null;
};
const linFactor = (r) => {
  // (q x - p) for the root p/q.
  const p = r.n; const q = r.d;
  const x = q === 1n ? 'x' : `${q}x`;
  if (p === 0n) return x;
  return `(${x} ${p > 0n ? '-' : '+'} ${babs(p)})`;
};
function factoredForm(A, r1, r2) {
  const m = qdiv(A, Q(r1.d * r2.d));
  let f1 = linFactor(r1); let f2 = linFactor(r2);
  let body;
  if (r1.n === r2.n && r1.d === r2.d) body = f1.startsWith('(') ? `${f1}²` : `${f1}²`;
  else {
    if (!f2.startsWith('(')) [f1, f2] = [f2, f1];
    body = `${f1}${f2}`;
  }
  let lead = '';
  if (m.d === 1n && m.n === -1n) lead = '-';
  else if (!(m.d === 1n && m.n === 1n)) lead = m.d === 1n ? String(m.n) : `(${qfrac(m)})`;
  return lead + body;
}

export function maQuadratic({ a, b, c }) {
  need(a, 'a', COEF); need(b, 'b', COEF); need(c, 'c', COEF);
  const [A, B, C] = [maFromNum(a), maFromNum(b), maFromNum(c)];
  const poly = `${maPoly(a, b, c)} = 0`;
  const rows = [{ step: 'The equation', working: `${poly}, so a = ${maFmt(a)}, b = ${maFmt(b)}, c = ${maFmt(c)}` }];
  if (a === 0) {
    if (b === 0) throw err('division_by_zero', 'b');
    const x = qdiv(qneg(C), B);
    rows.push({ step: 'a = 0: a linear equation bx + c = 0', working: `x = -c / b = ${maShowQ(qneg(C))} / ${par(maShowQ(B))} = ${maShowQ(x)}` });
    return {
      values: {
        roots: `x = ${maShowQ(x)}`, nature: 'Linear equation (a = 0): one root', discriminant: null, x1: maShowQ(x), x2: null,
        exact: x.d === 1n ? null : `x = ${qfrac(x)}`, factored: null, vertex: null, axis: null, sum: null, product: null, opens: null, rows,
      },
      assumptions: ['With a = 0 there is no x² term, so the equation is solved as a linear one.'],
    };
  }
  const D = qsub(qmul(B, B), qmul(Q(4n), qmul(A, C)));
  const Dn = qnum(D);
  rows.push({ step: 'Discriminant D = b² - 4ac', working: `${par(maShowQ(B))}² - 4 x ${par(maShowQ(A))} x ${par(maShowQ(C))} = ${maShowQ(D)}` });
  const twoA = qmul(Q(2n), A);
  const h = qdiv(qneg(B), twoA);
  const k = qsub(C, qdiv(qmul(B, B), qmul(Q(4n), A)));
  const sq = isSquareQ(D);
  let roots; let nature; let x1; let x2; let factored = null;
  if (D.n > 0n) nature = 'Two different real roots (D > 0)';
  else if (D.n === 0n) nature = 'One repeated real root (D = 0)';
  else nature = 'Two complex roots, no real roots (D < 0)';
  rows.push({ step: 'Quadratic formula x = (-b ± √D) / 2a', working: `(${maShowQ(qneg(B))} ± √${par(maShowQ(D))}) / ${par(maShowQ(twoA))}` });
  if (sq) {
    const r1 = qdiv(qadd(qneg(B), sq), twoA);
    const r2 = qdiv(qsub(qneg(B), sq), twoA);
    x1 = maShowQ(r1); x2 = maShowQ(r2);
    rows.push({ step: '√D', working: `√${maShowQ(D)} = ${maShowQ(sq)}` });
    roots = D.n === 0n ? `x = ${x1} (a double root)` : `x = ${x1} or x = ${x2}`;
    factored = factoredForm(A, r1, r2);
  } else if (Dn > 0) {
    const sd = Math.sqrt(Dn);
    // Numerically stable form: q = -(b + sign(b)√D) / 2, x = q / a and c / q.
    const qv = -0.5 * (b + (b >= 0 ? 1 : -1) * sd);
    let v1 = qv / a; let v2 = qv !== 0 ? c / qv : -v1;
    if (v1 < v2) [v1, v2] = [v2, v1];
    x1 = maFmt(v1); x2 = maFmt(v2);
    rows.push({ step: '√D', working: `√${maShowQ(D)} ≈ ${maFmt(sd)}` });
    roots = `x ≈ ${x1} or x ≈ ${x2}`;
  } else {
    const re = qdiv(qneg(B), twoA);
    const imQ = isSquareQ(qneg(D));
    const im = imQ ? maShowQ(qabs(qdiv(imQ, twoA))) : maFmt(Math.sqrt(-Dn) / Math.abs(2 * a));
    const reT = re.n === 0n ? '' : `${maShowQ(re)} `;
    const imT = im === '1' ? '' : im;
    x1 = re.n === 0n ? `${imT}i` : `${reT}+ ${imT}i`;
    x2 = re.n === 0n ? `-${imT}i` : `${reT}- ${imT}i`;
    rows.push({ step: '√D of a negative number', working: `√${par(maShowQ(D))} = i√${maShowQ(qneg(D))} ${imQ ? '=' : '≈'} ${imQ ? maShowQ(imQ) : maFmt(Math.sqrt(-Dn))}i` });
    roots = `x ${imQ ? '=' : '≈'} ${x1} or x ${imQ ? '=' : '≈'} ${x2}`;
  }
  rows.push({ step: 'Roots', working: roots });
  rows.push({ step: 'Vertex h = -b / 2a, k = c - b² / 4a', working: `h = ${maShowQ(h)}, k = ${maShowQ(k)}` });
  if (factored) rows.push({ step: 'Factored form', working: `${factored} = 0` });
  return {
    values: {
      roots, nature, discriminant: maShowQ(D), x1, x2: D.n === 0n ? null : x2,
      exact: exactRoots(A, B, C) ? `x = ${exactRoots(A, B, C)}` : null,
      factored, vertex: `(${maShowQ(h)}, ${maShowQ(k)})`, axis: `x = ${maShowQ(h)}`,
      sum: maShowQ(qdiv(qneg(B), A)), product: maShowQ(qdiv(C, A)),
      opens: a > 0 ? 'Upwards (a > 0): the vertex is the minimum' : 'Downwards (a < 0): the vertex is the maximum',
      rows,
    },
    assumptions: [
      'Coefficients are read exactly as typed, so the discriminant and rational roots are exact.',
      'Irrational roots are rounded to 6 decimal places; the exact form is shown separately.',
    ],
  };
}

// ---- 3. Pythagorean theorem ------------------------------------------------------

export const MA_LENGTHS = { units: ['', 'square units'], mm: ['mm', 'mm²'], cm: ['cm', 'cm²'], m: ['m', 'm²'], km: ['km', 'km²'], in: ['in', 'in²'], ft: ['ft', 'ft²'], yd: ['yd', 'yd²'], mi: ['mi', 'mi²'] };
const SIDE = { exclusiveMin: 0, max: 1e6 };
const withUnit = (x, u) => (u ? `${maFmt(x)} ${u}` : maFmt(x));
export function maPythagoras({ find = 'c', a, b, c, unit = 'cm' }) {
  pickOpt(find, ['a', 'b', 'c'], 'find');
  if (!MA_LENGTHS[unit]) throw err('invalid_option', 'unit');
  const [u, u2] = MA_LENGTHS[unit];
  const rows = [];
  let sq; let x;
  if (find === 'c') {
    need(a, 'a', SIDE); need(b, 'b', SIDE);
    sq = a * a + b * b; c = Math.sqrt(sq); x = c;
    rows.push({ step: 'Pythagorean theorem', working: 'a² + b² = c²' });
    rows.push({ step: 'Square the two legs and add', working: `${maFmt(a)}² + ${maFmt(b)}² = ${maFmt(a * a)} + ${maFmt(b * b)} = ${maFmt(sq)}` });
    rows.push({ step: 'Take the square root', working: `c = √${maFmt(sq)} = ${maFmt(c)}` });
  } else {
    const leg = find === 'a' ? 'b' : 'a';
    const known = find === 'a' ? b : a;
    need(known, leg, SIDE); need(c, 'c', SIDE);
    if (c <= known) throw err('below_min', 'c');
    sq = c * c - known * known; x = Math.sqrt(sq);
    if (find === 'a') a = x; else b = x;
    rows.push({ step: 'Rearrange the theorem', working: `${find}² = c² - ${leg}²` });
    rows.push({ step: 'Square and subtract', working: `${maFmt(c)}² - ${maFmt(known)}² = ${maFmt(c * c)} - ${maFmt(known * known)} = ${maFmt(sq)}` });
    rows.push({ step: 'Take the square root', working: `${find} = √${maFmt(sq)} = ${maFmt(x)}` });
  }
  const angleA = (Math.atan2(a, b) * 180) / Math.PI;
  rows.push({ step: 'Angle A = arctan(a / b), angle B = 90° - A', working: `A = ${maFmt(angleA, 2)}°, B = ${maFmt(90 - angleA, 2)}°` });
  // Exact radical form when every side given is a whole number.
  let exact = null; let triple = null;
  const given = find === 'c' ? [a, b] : [find === 'a' ? b : a, c];
  if (given.every(Number.isInteger) && Number.isSafeInteger(sq)) {
    const [s, t] = maSqrtSimplify(sq);
    if (t === 1) {
      const sides = [a, b, c].map((v) => Math.round(v)).sort((p, q) => p - q);
      triple = `Yes: ${sides.join(', ')} is a Pythagorean triple`;
    } else exact = `${find} = ${s === 1 ? '' : s}√${t}`;
  }
  return {
    values: {
      missing: withUnit(x, u), a: withUnit(a, u), b: withUnit(b, u), c: withUnit(c, u),
      exact, triple,
      area: `${maFmt((a * b) / 2)} ${u2}`, perimeter: withUnit(a + b + c, u),
      angleA: `${maFmt(angleA, 2)}°`, angleB: `${maFmt(90 - angleA, 2)}°`,
      rows,
    },
    assumptions: ['The triangle has a right angle between sides a and b; c is the hypotenuse, the side opposite the right angle.'],
  };
}

// ---- 4. Scientific notation ----------------------------------------------------

const SI = { '-30': 'q (quecto)', '-27': 'r (ronto)', '-24': 'y (yocto)', '-21': 'z (zepto)', '-18': 'a (atto)', '-15': 'f (femto)', '-12': 'p (pico)', '-9': 'n (nano)', '-6': 'µ (micro)', '-3': 'm (milli)', 3: 'k (kilo)', 6: 'M (mega)', 9: 'G (giga)', 12: 'T (tera)', 15: 'P (peta)', 18: 'E (exa)', 21: 'Z (zetta)', 24: 'Y (yotta)', 27: 'R (ronna)', 30: 'Q (quetta)' };
export const MA_SIGFIGS = ['keep', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '12', '15'];

// Parse "0.000345", "1,234,000", "3.45e-4", "3.45 x 10^-4".
export function maParseSci(text, field = 'value') {
  if (typeof text === 'number') text = String(text);
  if (typeof text !== 'string') throw err('not_a_number', field);
  let s = text.trim().replace(/[\s_]/g, '').replace(/[×*·]/g, 'x').replace(/X/g, 'x');
  if (!s) throw err('required', field);
  if (s.length > 60) throw err('too_long', field);
  s = s.replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1');
  const m = s.match(/^([+-]?)(\d*)(?:(\.)(\d*))?(?:(?:e|E|x10\^)([+-]?\d{1,5}))?$/);
  if (!m || !(m[2] || m[4])) throw err('not_a_number', field);
  const sign = m[1] === '-' ? '-' : '';
  const all = (m[2] || '') + (m[4] || '');
  const exp10 = Number(m[5] || 0) - (m[4] || '').length;
  const digits = all.replace(/^0+/, '');
  return { sign, digits, exp10, hasPoint: !!m[3], hasExp: m[5] !== undefined };
}
function roundDigits(D, n) {
  if (n >= D.length) return { D: D + '0'.repeat(n - D.length), carry: 0 };
  let head = D.slice(0, n);
  if (Number(D[n]) >= 5) {
    const up = (BigInt(head) + 1n).toString();
    if (up.length > n) return { D: up.slice(0, n), carry: 1 };
    head = up;
  }
  return { D: head, carry: 0 };
}
const mant = (D) => (D.length > 1 ? `${D[0]}.${D.slice(1)}` : D);
function plainDecimal(D, E) {
  if (Math.abs(E) > 30) return null;
  if (E >= 0) {
    const intPart = (D + '0'.repeat(Math.max(0, E + 1 - D.length))).slice(0, E + 1);
    const frac = D.slice(E + 1);
    return group(intPart) + (frac ? `.${frac}` : '');
  }
  return `0.${'0'.repeat(-E - 1)}${D}`;
}
export function maSciNotation({ value, sigfigs = 'keep', show = 'scientific' }) {
  pickOpt(sigfigs, MA_SIGFIGS, 'sigfigs');
  pickOpt(show, ['scientific', 'decimal'], 'show');
  const p = maParseSci(value);
  const rows = [];
  if (!p.digits) {
    return {
      values: { headline: '0', scientific: '0 x 10^0', eNotation: '0e0', engineering: '0', decimal: '0', sigFigs: null, exponent: 0, siPrefix: null, rows: [{ step: 'Zero', working: 'Zero is written 0 or 0 x 10^0; it has no leading significant digit.' }] },
      assumptions: [],
    };
  }
  let E = p.exp10 + p.digits.length - 1;
  if (Math.abs(E) > 1000) throw err('above_max', 'value');
  // Trailing zeros of a whole number without a decimal point are not counted.
  const ambiguous = !p.hasPoint && /0$/.test(p.digits);
  let D = p.hasPoint ? p.digits : p.digits.replace(/0+$/, '');
  rows.push({ step: 'Significant figures', working: `${D.length} (${D})${ambiguous ? '; trailing zeros of a whole number are not counted' : ''}` });
  if (sigfigs !== 'keep') {
    const r = roundDigits(D, Number(sigfigs));
    E += r.carry; D = r.D;
    rows.push({ step: `Round to ${sigfigs} significant ${sigfigs === '1' ? 'figure' : 'figures'}`, working: D });
  }
  const M = mant(D);
  const sci = `${p.sign}${M} x 10^${E}`;
  rows.push({ step: 'Put the decimal point after the first significant digit', working: `${p.sign}${M}` });
  rows.push({ step: 'Count how far the point moved', working: E === 0 ? 'It does not move: the exponent is 0' : `${Math.abs(E)} place${Math.abs(E) === 1 ? '' : 's'} to the ${E < 0 ? 'right' : 'left'}, so the exponent is ${E}` });
  rows.push({ step: 'Scientific notation', working: sci });
  const engE = Math.floor(E / 3) * 3;
  const shift = E - engE;
  const padded = D + '0'.repeat(Math.max(0, shift + 1 - D.length));
  const engM = padded.slice(0, shift + 1) + (padded.length > shift + 1 ? `.${padded.slice(shift + 1)}` : '');
  const engineering = `${p.sign}${engM} x 10^${engE}`;
  rows.push({ step: 'Engineering notation (exponent a multiple of 3)', working: engineering });
  const plain = plainDecimal(D, E);
  if (plain) rows.push({ step: 'Decimal', working: `${p.sign}${plain}` });
  return {
    values: {
      headline: show === 'decimal' && plain ? `${p.sign}${plain}` : sci,
      scientific: sci, eNotation: `${p.sign}${M}e${E}`, engineering,
      decimal: plain ? `${p.sign}${plain}` : null,
      sigFigs: D.length, exponent: E,
      siPrefix: SI[engE] ? `${p.sign}${engM} ${SI[engE]}` : null,
      rows,
    },
    assumptions: [
      'Zeros at the end of a whole number written without a decimal point are treated as not significant; write 1200. or 1.200e3 to count them.',
      'Rounding is half up on the decimal digits as typed, so no floating point error enters.',
    ],
  };
}

// ---- 5. Roman numerals -----------------------------------------------------------

const ROMAN_RE = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
// The numerals people look up: 1 to 20, the tens, the hundreds, the thousands.
const ROMAN_CHART = [
  ...Array.from({ length: 20 }, (_, i) => i + 1),
  30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000,
];
const PLACES = [['Thousands', 1000], ['Hundreds', 100], ['Tens', 10], ['Units', 1]];
export function maRoman({ mode = 'toRoman', number, roman }) {
  pickOpt(mode, ['toRoman', 'fromRoman'], 'mode');
  let n;
  if (mode === 'toRoman') n = need(number, 'number', { min: 1, max: 3999, int: true });
  else {
    if (typeof roman !== 'string' || !roman.trim()) throw err('required', 'roman');
    const s = roman.toUpperCase().replace(/\s+/g, '');
    if (!/^[MDCLXVI]+$/.test(s) || !ROMAN_RE.test(s)) throw err('invalid_roman', 'roman');
    const V = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
    n = 0;
    for (let i = 0; i < s.length; i += 1) n += V[s[i]] < (V[s[i + 1]] || 0) ? -V[s[i]] : V[s[i]];
  }
  const r = toRoman(n);
  const rows = [];
  let rest = n;
  for (const [place, v] of PLACES) {
    const part = Math.floor(rest / v) * v;
    rest -= part;
    if (part) rows.push({ place, value: part, roman: toRoman(part) });
  }
  return {
    values: {
      headline: mode === 'toRoman' ? r : String(n), roman: r, number: n,
      expanded: rows.map((x) => `${x.roman} (${x.value})`).join(' + '),
      letters: r.length,
      rows,
      chart: ROMAN_CHART.map((x) => ({ number: x, roman: toRoman(x) })),
    },
    assumptions: ['Standard subtractive Roman numerals from I (1) to MMMCMXCIX (3999); forms such as IIII or IC are not standard and are rejected.'],
  };
}

// ---- 6. GCF and LCM -------------------------------------------------------------

export function maParseIntegers(text, field, { min = 2, max = 6, limit = 1e12 } = {}) {
  if (typeof text !== 'string') throw err('invalid_text', field);
  const tokens = text.split(/[\s,;]+/).filter(Boolean);
  if (tokens.length < min) throw err('too_few_items', field);
  if (tokens.length > max) throw err('too_many_items', field);
  return tokens.map((t) => {
    if (/^-\d/.test(t)) throw err('below_min', field);
    if (/^\d*\.\d+$/.test(t)) throw err('not_an_integer', field);
    if (!/^\+?\d+$/.test(t)) throw err('not_a_number', field);
    const n = Number(t);
    if (n < 1) throw err('below_min', field);
    if (n > limit) throw err('above_max', field);
    return n;
  });
}
export function maGcfLcm({ numbers }) {
  const ns = maParseIntegers(numbers, 'numbers');
  const fs = ns.map(maFactorize);
  const primes = [...new Set(fs.flatMap((f) => f.map(([p]) => p)))].sort((x, y) => x - y);
  const expOf = (f, p) => (f.find(([q]) => q === p) || [p, 0])[1];
  const gcfF = primes.map((p) => [p, Math.min(...fs.map((f) => expOf(f, p)))]).filter(([, e]) => e > 0);
  const lcmF = primes.map((p) => [p, Math.max(...fs.map((f) => expOf(f, p)))]);
  const gcf = gcfF.reduce((acc, [p, e]) => acc * p ** e, 1);
  const lcm = lcmF.reduce((acc, [p, e]) => acc * BigInt(p) ** BigInt(e), 1n);
  const rows = ns.map((n, i) => ({ number: group(n), factors: n === 1 ? '1 (no prime factors)' : powText(fs[i]) }));
  const gcfWorking = gcfF.length ? `${powText(gcfF)} = ${group(gcf)}` : 'No prime factor is shared, so the GCF is 1';
  const lcmWorking = lcmF.length ? `${powText(lcmF)} = ${group(lcm)}` : '1';
  rows.push({ number: 'GCF (each shared prime at its lowest power)', factors: gcfWorking });
  rows.push({ number: 'LCM (each prime at its highest power)', factors: lcmWorking });
  let euclid = null;
  if (ns.length === 2) {
    let [x, y] = ns[0] >= ns[1] ? ns : [ns[1], ns[0]];
    const steps = [];
    while (y > 0 && steps.length < 60) {
      steps.push(`${group(x)} = ${Math.floor(x / y)} x ${group(y)} + ${group(x % y)}`);
      [x, y] = [y, x % y];
    }
    euclid = steps.join('; ');
  }
  return {
    values: {
      gcf, lcm: group(lcm), coprime: gcf === 1 ? 'Yes: the GCF is 1' : `No: all share the factor ${group(gcf)}`,
      gcfWorking, lcmWorking, euclid, rows,
    },
    assumptions: ['Positive whole numbers; the GCF is also called the greatest common divisor (GCD) or highest common factor (HCF).'],
  };
}

// ---- 7. Prime factorization -----------------------------------------------------

export function maPrimeFactors({ n }) {
  need(n, 'n', { min: 2, max: 1e12, int: true });
  const fs = maFactorize(n);
  const rows = [];
  let m = n;
  for (const [p, e] of fs) for (let i = 0; i < e; i += 1) { rows.push({ number: group(m), prime: group(p), quotient: group(m / p) }); m /= p; }
  const prime = fs.length === 1 && fs[0][1] === 1;
  const divisors = fs.reduce((acc, [, e]) => acc * (e + 1), 1);
  const sigma = fs.reduce((acc, [p, e]) => { let t = 1; let pw = 1; for (let i = 0; i < e; i += 1) { pw *= p; t += pw; } return acc * t; }, 1);
  let list = null;
  if (divisors <= 64) {
    let ds = [1];
    for (const [p, e] of fs) ds = ds.flatMap((d) => Array.from({ length: e + 1 }, (_, i) => d * p ** i));
    list = ds.sort((x, y) => x - y).map(group).join(', ');
  }
  return {
    values: {
      exponentForm: powText(fs),
      productForm: fs.flatMap(([p, e]) => Array(e).fill(group(p))).join(' x '),
      isPrime: prime ? `Yes: ${group(n)} is a prime number` : `No: ${group(n)} is composite`,
      divisors, sumDivisors: sigma, distinct: fs.length,
      smallest: fs[0][0], largest: fs[fs.length - 1][0],
      divisorList: list, rows,
    },
    assumptions: ['Trial division by every candidate up to the square root, so the factorization is exact for whole numbers up to one trillion.'],
  };
}

// ---- 8. Square root, cube root and n-th root ----------------------------------

const radSign = (n) => (n === 2 ? '√' : n === 3 ? '∛' : n === 4 ? '∜' : `${maSup(n)}√`);
function nthRoot(x, n) {
  const a = Math.abs(x);
  let r = n === 2 ? Math.sqrt(a) : n === 3 ? Math.cbrt(a) : a ** (1 / n);
  const rr = Math.round(r);
  if (rr ** n === a) r = rr;
  return r;
}
export function maRoot({ x, n = 2 }) {
  need(x, 'x', { min: -1e12, max: 1e12 });
  need(n, 'n', { min: 2, max: 20, int: true });
  const neg = x < 0;
  if (neg && n % 2 === 0 && n !== 2) throw err('below_min', 'x');
  const r = nthRoot(x, n);
  const imag = neg && n === 2;
  const signed = neg && !imag ? -r : r;
  const show = (v) => maSig(v, 10);
  const headline = imag ? `${show(r)}i` : show(signed);
  const rows = [];
  let simplified = null; let perfect = null; let between = null;
  if (Number.isInteger(x) && x !== 0) {
    const a = Math.abs(x);
    const fs = maFactorize(a);
    let out = 1; let inside = 1;
    for (const [p, e] of fs) { out *= p ** Math.floor(e / n); inside *= p ** (e % n); }
    rows.push({ step: `Prime factors of ${group(a)}`, working: a === 1 ? '1' : powText(fs) });
    rows.push({ step: `Take each group of ${n} equal factors out of the root`, working: `${group(out)} comes out, ${group(inside)} stays under the root` });
    const sgn = neg && !imag ? '-' : '';
    const o = out === 1 && inside !== 1 ? '' : group(out);
    simplified = inside === 1 ? `${sgn}${group(out)}${imag ? 'i' : ''}` : `${sgn}${o}${imag ? 'i' : ''}${radSign(n)}${group(inside)}`;
    rows.push({ step: 'Simplified radical form', working: simplified });
    if (!neg) {
      const lo = Math.floor(r + 1e-9);
      perfect = inside === 1 ? `Yes: ${group(a)} = ${group(out)}${maSup(n)}` : 'No';
      if (inside !== 1) between = `Between ${group(lo)}${maSup(n)} = ${group(lo ** n)} and ${group(lo + 1)}${maSup(n)} = ${group((lo + 1) ** n)}`;
    }
  }
  rows.push({ step: 'Decimal value', working: headline });
  if (!imag) rows.push({ step: 'Check', working: `${par(show(signed))}${maSup(n)} ≈ ${maSig(signed ** n, 10)}` });
  return {
    values: {
      root: headline, simplified, perfect, between,
      sqrt: neg ? `${show(Math.sqrt(-x))}i` : show(Math.sqrt(x)),
      cbrt: show(Math.sign(x) * Math.cbrt(Math.abs(x))),
      asPower: `${par(maFmt(x))}^(1/${n})`,
      rows,
    },
    assumptions: [
      'The principal root: the positive root of a positive number, and the negative real root of a negative number for an odd index.',
      'The square root of a negative number is shown as an imaginary number; even roots of negative numbers with an index above 2 are not real.',
    ],
  };
}

// ---- 9. Long division ----------------------------------------------------------

export function maLongDivision({ dividend, divisor, places = 0 }) {
  need(dividend, 'dividend', { min: 0, max: 1e12, int: true });
  need(divisor, 'divisor', { min: 1, max: 1e9, int: true });
  need(places, 'places', { min: 0, max: 10, int: true });
  const digits = String(dividend).split('').map(Number);
  const rows = [];
  let rem = 0; let started = false;
  const stepRow = (cur, q) => {
    rows.push({ step: rows.length + 1, number: cur, fits: q, subtract: `${q} x ${group(divisor)} = ${group(q * divisor)}`, remainder: cur - q * divisor });
  };
  digits.forEach((d, i) => {
    const cur = rem * 10 + d;
    const q = Math.floor(cur / divisor);
    if (q > 0) started = true;
    if (started || i === digits.length - 1) stepRow(cur, q);
    rem = cur - q * divisor;
  });
  const quotient = Math.floor(dividend / divisor);
  const remainder = dividend % divisor;
  let decimals = '';
  for (let i = 0; i < places; i += 1) {
    const cur = rem * 10;
    const q = Math.floor(cur / divisor);
    stepRow(cur, q);
    decimals += String(q);
    rem = cur - q * divisor;
  }
  const f = Q(BigInt(remainder), BigInt(divisor));
  const exp = maDecimal(BigInt(dividend), BigInt(divisor), 60);
  return {
    values: {
      headline: places ? `${group(quotient)}.${decimals}` : remainder ? `${group(quotient)} R ${group(remainder)}` : group(quotient),
      quotient, remainder,
      mixed: !remainder ? group(quotient) : quotient ? `${group(quotient)} ${qfrac(f)}` : qfrac(f),
      decimal: exp.repeating || exp.text || maFmt(dividend / divisor, 10),
      check: `${group(quotient)} x ${group(divisor)} + ${group(remainder)} = ${group(dividend)}`,
      rows,
    },
    assumptions: [
      'Whole numbers only; with decimal places the division goes on with zeros brought down and the digits are not rounded.',
      'A decimal in brackets repeats for ever.',
    ],
  };
}

// ---- 10. Ratio ---------------------------------------------------------------------

const POS = { exclusiveMin: 0, max: 1e9 };
export function maRatio({ mode = 'simplify', a, b, c, total }) {
  pickOpt(mode, ['simplify', 'solve', 'scale'], 'mode');
  need(a, 'a', POS); need(b, 'b', POS);
  const [A, B] = [maFromNum(a), maFromNum(b)];
  const L = lcmBig(A.d, B.d);
  let [ia, ib] = [A.n * (L / A.d), B.n * (L / B.d)];
  const rows = [];
  if (L > 1n) rows.push({ step: `Multiply both by ${L} to clear the decimals`, working: `${ia} : ${ib}` });
  const g = maGcdBig(ia, ib);
  [ia, ib] = [ia / g, ib / g];
  rows.push({ step: g > 1n ? `Divide both by their GCF ${g}` : 'Simplest form (the GCF is 1)', working: `${ia} : ${ib}` });
  const simplified = `${ia} : ${ib}`;
  const unit = a <= b ? `1 : ${maFmt(b / a, 4)}` : `${maFmt(a / b, 4)} : 1`;
  const shares = `${maFmt((a / (a + b)) * 100, 2)}% : ${maFmt((b / (a + b)) * 100, 2)}%`;
  let headline = simplified; let x = null; let partA = null; let partB = null; let onePart = null;
  if (mode === 'solve') {
    need(c, 'c', POS);
    const xv = (b * c) / a;
    rows.push({ step: 'Set up the proportion', working: `${maFmt(a)} : ${maFmt(b)} = ${maFmt(c)} : x` });
    rows.push({ step: 'Cross multiply', working: `${maFmt(a)} x x = ${maFmt(b)} x ${maFmt(c)}` });
    rows.push({ step: 'Divide by the first term', working: `x = ${maFmt(b * c)} / ${maFmt(a)} = ${maFmt(xv)}` });
    x = maFmt(xv); headline = `x = ${x}`;
  } else if (mode === 'scale') {
    need(total, 'total', POS);
    const one = total / (a + b);
    rows.push({ step: 'Add the parts', working: `${maFmt(a)} + ${maFmt(b)} = ${maFmt(a + b)} ${maFmt(a + b) === '1' ? 'part' : 'parts'}` });
    rows.push({ step: 'Value of one part', working: `${maFmt(total)} / ${maFmt(a + b)} = ${maFmt(one)}` });
    rows.push({ step: 'Multiply each part', working: `${maFmt(a)} x ${maFmt(one)} = ${maFmt(a * one)} and ${maFmt(b)} x ${maFmt(one)} = ${maFmt(b * one)}` });
    partA = maFmt(a * one); partB = maFmt(b * one); onePart = maFmt(one);
    headline = `${partA} and ${partB}`;
  }
  return {
    values: { headline, simplified, unit, shares, x, partA, partB, onePart, rows },
    assumptions: ['A ratio of two positive quantities in the same unit; decimals are cleared by a power of ten before simplifying.'],
  };
}

// ---- 11. Percent error --------------------------------------------------------------

const BIG = { min: -1e12, max: 1e12 };
export function maPercentError({ measured, actual }) {
  need(measured, 'measured', BIG); need(actual, 'actual', BIG);
  if (actual === 0) throw err('division_by_zero', 'actual');
  const diff = measured - actual;
  const rel = Math.abs(diff) / Math.abs(actual);
  const pct = round(rel * 100, 4);
  const signed = (diff / Math.abs(actual)) * 100;
  return {
    values: {
      percentError: pct,
      absolute: maFmt(Math.abs(diff)),
      relative: maFmt(rel, 6),
      signed: `${signed > 0 ? '+' : ''}${maFmt(signed, 4)}%`,
      direction: diff > 0 ? 'Above the true value' : diff < 0 ? 'Below the true value' : 'Equal to the true value',
      rows: [
        { step: 'Difference: measured minus true value', working: `${maFmt(measured)} - ${par(maFmt(actual))} = ${maFmt(diff)}` },
        { step: 'Absolute error |difference|', working: maFmt(Math.abs(diff)) },
        { step: 'Relative error: absolute error / |true value|', working: `${maFmt(Math.abs(diff))} / ${maFmt(Math.abs(actual))} = ${maFmt(rel, 6)}` },
        { step: 'Percent error: relative error x 100', working: `${maFmt(rel, 6)} x 100 = ${maFmt(pct, 4)}%` },
      ],
    },
    assumptions: ['The true (accepted or theoretical) value is the reference; the error is taken as an absolute value.'],
  };
}

// ---- 12. Completing the square ---------------------------------------------------

const vertexForm = (A, h, k, show) => {
  const lead = A.d === 1n && A.n === 1n ? '' : A.d === 1n && A.n === -1n ? '-' : show(A);
  const sq = h.n === 0n ? 'x²' : `(x ${h.n > 0n ? '-' : '+'} ${show(qabs(h))})²`;
  const tail = k.n === 0n ? '' : ` ${k.n > 0n ? '+' : '-'} ${show(qabs(k))}`;
  return `${lead.includes('/') ? `(${lead})` : lead}${sq}${tail}`;
};
const signed = (q, show) => (q.n < 0n ? ` - ${show(qabs(q))}` : ` + ${show(q)}`);
export function maCompleteSquare({ a, b, c }) {
  need(a, 'a', COEF); need(b, 'b', COEF); need(c, 'c', COEF);
  if (a === 0) throw err('division_by_zero', 'a');
  const [A, B, C] = [maFromNum(a), maFromNum(b), maFromNum(c)];
  const S = maShowQ;
  const ba = qdiv(B, A);
  const half = qdiv(ba, Q(2n));
  const halfSq = qmul(half, half);
  const h = qneg(half);
  const k = qsub(C, qmul(A, halfSq));
  const isOne = A.d === 1n && A.n === 1n;
  const lead0 = isOne ? '' : A.d === 1n && A.n === -1n ? '-' : S(A);
  const lead = lead0.includes('/') ? `(${lead0})` : lead0;
  const cTail = C.n === 0n ? '' : signed(C, S);
  const xTerm = B.n === 0n ? '' : `${signed(ba, S)}x`.replace(/ 1x$/, ' x');
  const rows = [{ step: 'Start', working: maPoly(a, b, c) }];
  if (!isOne) rows.push({ step: 'Factor a out of the x terms', working: `${lead}(x²${xTerm})${cTail}` });
  rows.push({ step: 'Half the x coefficient, squared', working: `(${S(ba)} / 2)² = ${par(S(half))}² = ${S(halfSq)}` });
  rows.push({ step: 'Add and subtract it inside the bracket', working: `${lead}(x²${xTerm} + ${S(halfSq)} - ${S(halfSq)})${cTail}` });
  const sq = h.n === 0n ? 'x²' : `(x ${h.n > 0n ? '-' : '+'} ${S(qabs(h))})²`;
  rows.push({ step: 'Write the perfect square', working: `${lead}${sq} - ${isOne ? '' : `${par(S(A))} x `}${S(halfSq)}${cTail}` });
  const form = vertexForm(A, h, k, S);
  rows.push({ step: 'Collect the constant', working: form });
  const fracForm = vertexForm(A, h, k, qfrac);
  // Roots from the vertex form: (x - h)² = -k / a.
  const rhs = qdiv(qneg(k), A);
  let roots;
  if (rhs.n < 0n) roots = 'No real roots: (x - h)² would have to be negative';
  else if (rhs.n === 0n) roots = `x = ${S(h)} (a double root)`;
  else {
    const r = Math.sqrt(qnum(rhs));
    roots = `x = ${S(h)} ± √${S(rhs)}, so x ≈ ${maFmt(qnum(h) + r)} or x ≈ ${maFmt(qnum(h) - r)}`;
  }
  rows.push({ step: 'Solve (x - h)² = -k / a', working: roots });
  return {
    values: {
      vertexForm: form, fractionForm: fracForm !== form ? fracForm : null,
      h: S(h), k: S(k), vertex: `(${S(h)}, ${S(k)})`, axis: `x = ${S(h)}`,
      extreme: `${a > 0 ? 'Minimum' : 'Maximum'} value ${S(k)} at x = ${S(h)}`,
      roots, rows,
    },
    assumptions: ['Coefficients are read exactly as typed; h = -b / 2a and k = c - b² / 4a are exact fractions.'],
  };
}

// ---- 13. Decimal to fraction -------------------------------------------------------

export function maDecimalToFraction({ decimal, repeat }) {
  if (typeof decimal === 'number') decimal = String(decimal);
  if (typeof decimal !== 'string' || !decimal.trim()) throw err('required', 'decimal');
  const s = decimal.trim().replace(/\s+/g, '');
  const m = s.match(/^([+-]?)(\d*)(?:\.(\d*)(?:\((\d+)\))?)?$/);
  if (!m || !(m[2] || m[3] || m[4])) throw err('not_a_number', 'decimal');
  let R = m[4] || '';
  if (!R && typeof repeat === 'string' && repeat.trim()) {
    R = repeat.trim();
    if (!/^\d+$/.test(R)) throw err('not_a_number', 'repeat');
  }
  const I = m[2] || '0'; const F = m[3] || '';
  if (I.length > 12 || F.length > 12) throw err('too_long', 'decimal');
  if (R.length > 9) throw err('too_long', 'repeat');
  const neg = m[1] === '-';
  const f = F.length; const r = R.length;
  let N; let Dn;
  const rows = [];
  if (r && /[1-9]/.test(R)) {
    const big = BigInt(I + F + R); const small = BigInt(I + F);
    N = big - small; Dn = 10n ** BigInt(f) * (10n ** BigInt(r) - 1n);
    const shown = `${I}.${F}${R}${R}...`;
    rows.push({ step: neg ? 'Call the number without its sign x' : 'Call the number x', working: `x = ${shown}` });
    const hi = 10n ** BigInt(f + r); const lo = 10n ** BigInt(f);
    const after = (k) => { const all = `${I}${F}${R}${R}${R}`; const cut = I.length + k; return `${group(BigInt(all.slice(0, cut)))}.${all.slice(cut, cut + r * 2)}...`; };
    rows.push({ step: `Multiply by ${hi} to move one repeating block left of the point`, working: `${hi}x = ${after(f + r)}` });
    if (f) rows.push({ step: `Multiply by ${lo} to move the non repeating digits left of the point`, working: `${lo}x = ${after(f)}` });
    rows.push({ step: 'Subtract to cancel the repeating part', working: `${hi - lo}x = ${group(big)} - ${group(small)} = ${group(N)}` });
    rows.push({ step: 'Divide', working: `x = ${N}/${Dn}` });
  } else {
    N = BigInt(I + F); Dn = 10n ** BigInt(f);
    rows.push({ step: f ? `Write over ${Dn} (${f} decimal place${f === 1 ? '' : 's'})` : 'A whole number', working: `${N}/${Dn}` });
  }
  if (neg) {
    rows.push({ step: 'Put the minus sign back', working: `-${N}/${Dn}` });
    N = -N;
  }
  const q = Q(N, Dn);
  const g = maGcdBig(N, Dn) || 1n;
  if (g > 1n) rows.push({ step: `Divide both by the GCF ${g}`, working: `${N}/${Dn} = ${qfrac(q)}` });
  const mixed = maMixed(q);
  if (mixed !== qfrac(q)) rows.push({ step: 'As a mixed number', working: mixed });
  const dec = maDecimal(q.n, q.d, 40);
  return {
    values: {
      fraction: qfrac(q), mixed: mixed !== qfrac(q) ? mixed : null,
      unsimplified: g > 1n ? `${N}/${Dn}` : null, gcf: g > 1n ? Number(g) : null,
      decimal: dec.repeating || dec.text || maFmt(qnum(q), 10),
      percent: `${maFmt(qnum(q) * 100, 6)}%`,
      rows,
    },
    assumptions: ['The decimal is converted exactly; a repeating block repeats for ever (0.(9) is exactly 1).'],
  };
}

// ---- 14. Exponents --------------------------------------------------------------------

export function maExponent({ base, exponent }) {
  need(base, 'base', { min: -1e6, max: 1e6 });
  const e = maParseFraction(exponent, 'exponent');
  const E = Q(e.n, e.d);
  if (babs(E.n) > 10000n * E.d) throw err('above_max', 'exponent');
  if (E.d > 1000n) throw err('too_long', 'exponent');
  const p = Number(E.n); const q = Number(E.d); const ev = p / q;
  const bT = par(maFmt(base));
  const eT = q === 1 ? String(p) : `(${p}/${q})`;
  const expr = `${bT}^${eT}`;
  const rows = [];
  const notReal = base < 0 && q % 2 === 0;
  if (base === 0 && p < 0) throw err('division_by_zero', 'base');
  if (notReal) {
    rows.push({ step: 'A negative base with an even root', working: `${expr} needs an even root of a negative number, which is not a real number` });
    return {
      values: { result: 'Not a real number', scientific: null, exact: null, digits: null, expanded: null, rows },
      assumptions: ['Real numbers only: an even root of a negative number has no real value.'],
    };
  }
  // log10 of the absolute result, for results too large for a double.
  const sign = base < 0 && Math.abs(p) % 2 === 1 ? -1 : 1;
  let value; let sci; let resText;
  if (base === 0) { value = p === 0 ? 1 : 0; sci = maSci(value); resText = String(value); }
  else {
    const lg = ev * Math.log10(Math.abs(base));
    if (Math.abs(lg) < 300) {
      value = sign * Math.abs(base) ** ev;
      // Whole results of whole bases: exact.
      if (Number.isInteger(base) && q === 1 && p >= 0 && Math.abs(value) < 1e15) value = Math.round(value);
      sci = maSci(value, 10); resText = maSig(value, 10);
    } else {
      const ex = Math.floor(lg);
      const mm = 10 ** (lg - ex);
      sci = `${sign < 0 ? '-' : ''}${maSci(mm, 10).replace(/ x 10\^0$/, '')} x 10^${ex}`;
      value = null; resText = sci;
    }
  }
  let exact = null; let digits = null; let expanded = null;
  const intBase = Number.isInteger(base);
  if (intBase && q === 1 && p >= 0) {
    const big = BigInt(base) ** BigInt(p);
    const s = babs(big).toString();
    digits = s.length;
    if (s.length <= 120) exact = (big < 0n ? '-' : '') + group(s);
  }
  if (q === 1 && p >= 2 && p <= 12 && Math.abs(base) <= 1e6) expanded = Array(p).fill(bT).join(' x ');
  if (p === 0) rows.push({ step: 'Exponent 0', working: base === 0 ? '0^0 is taken as 1 by convention' : `Any non zero number to the power 0 is 1: ${expr} = 1` });
  else if (q === 1 && p > 0) {
    rows.push({ step: `Multiply ${bT} by itself ${p} ${p === 1 ? 'time' : 'times'}`, working: expanded || `${expr}` });
    rows.push({ step: 'Result', working: exact || resText });
  } else if (q === 1 && p < 0) {
    rows.push({ step: 'A negative exponent means the reciprocal', working: `${expr} = 1 / ${bT}^${-p}` });
    if (intBase) {
      const den = BigInt(base) ** BigInt(-p);
      const s = babs(den).toString();
      rows.push({ step: `${bT}^${-p}`, working: s.length <= 40 ? group(den) : maSci(Number(base) ** -p, 10) });
      if (s.length <= 40) exact = `${den < 0n ? '-' : ''}1/${group(babs(den))}`;
    }
    rows.push({ step: 'Result', working: resText });
  } else {
    const rootW = `${q === 2 ? '√' : q === 3 ? '∛' : q === 4 ? '∜' : `${maSup(q)}√`}${bT}`;
    rows.push({ step: `A fractional exponent p/q: the q-th root, then the power p`, working: `${expr} = (${rootW})^${p}` });
    const root = sign < 0 || base < 0 ? -(Math.abs(base) ** (1 / q)) : Math.abs(base) ** (1 / q);
    const rr = Math.round(root);
    const rootV = Math.abs(rr ** q - base) < 1e-9 * Math.max(1, Math.abs(base)) ? rr : root;
    rows.push({ step: `${rootW}`, working: maSig(rootV, 10) });
    if (p !== 1) rows.push({ step: `Raise to the power ${p}`, working: `${par(maSig(rootV, 10))}^${p} = ${resText}` });
    if (Number.isInteger(rootV) && p > 0 && Math.abs(rootV) ** p < 1e15) exact = p === 1 ? `${expr} = ${rootW} = ${group(rootV)}` : `${expr} = (${rootW})^${p} = ${group(rootV ** p)}`;
  }
  rows.push({ step: 'Scientific notation', working: sci });
  return {
    values: { result: exact && q === 1 && p >= 0 ? exact : resText, scientific: sci, exact, digits, expanded, rows },
    assumptions: [
      'Real results only; 0^0 is taken as 1 by convention.',
      'Decimal results are rounded to 10 significant digits; whole results of whole bases are exact up to 120 digits.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: {
    maFraction, maQuadratic, maPythagoras, maSciNotation, maRoman, maGcfLcm, maPrimeFactors,
    maRoot, maLongDivision, maRatio, maPercentError, maCompleteSquare, maDecimalToFraction, maExponent,
  },
};
