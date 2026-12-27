// Family algebra: engine functions (owned by its builder).
//
// Calculators that show their working: a scientific calculator with a safe
// hand-written parser (no eval), logarithms, trigonometry, rounding,
// significant figures, exact big integer arithmetic, long multiplication,
// expanded form, matrices and cubic equations. Pure functions; every input is
// checked here. Exact arithmetic uses BigInt decimals and rationals wherever a
// digit or a fraction is shown, so the working never carries a floating point
// error (2.675 rounds to 2.68, half up).

import { EngineInputError } from '../../core.js';
import { maQuadratic, maFmt, maFromNum, maGcdBig, maShowQ } from '../maths/engines.js';
import { nbIntegerWords } from '../numbers/engines.js';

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
const textIn = (v, field, max = 200) => {
  if (typeof v !== 'string' || !v.trim()) throw err('required', field);
  const t = v.trim();
  if (t.length > max) throw err('too_long', field);
  return t;
};
// Dash variants a reader may paste (figure dash, en dash, em dash, minus sign,
// small and fullwidth hyphen minus) are read as a plain minus.
const DASHES_IN = /[\u2012\u2013\u2014\u2212\uFE63\uFF0D]/g;
const group = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const babs = (x) => (x < 0n ? -x : x);
const pow10 = (k) => 10n ** BigInt(k);
const par = (s) => (String(s).startsWith('-') ? `(${s})` : String(s));
const joinOr = (list) => (list.length <= 1 ? list.join('') : `${list.slice(0, -1).join(', ')} or ${list[list.length - 1]}`);

// ---- Number text ----------------------------------------------------------------

const NFG = new Intl.NumberFormat('en-US', { maximumFractionDigits: 20 });

// "3.45 x 10^-4" with up to `sig` significant digits, trailing zeros dropped.
export function alSci(x, sig = 12) {
  if (x === 0) return '0';
  const [m, e] = x.toExponential(sig - 1).split('e');
  const mm = m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m;
  return `${mm} x 10^${Number(e)}`;
}

// A result rounded to `sig` significant digits (12 by default, like a
// calculator display); scientific when very large or very small.
export function alShow(x, sig = 12) {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) return alSci(x, sig);
  const r = Number(x.toPrecision(sig));
  return r === 0 ? '0' : NFG.format(r);
}

// ---- Exact rationals (BigInt) ---------------------------------------------------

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
const qtext = (x) => (x.d === 1n ? String(x.n) : `${x.n}/${x.d}`);
const qzero = (x) => x.n === 0n;
const qint = (k) => ({ n: BigInt(k), d: 1n });
const lcmBig = (a, b) => (a === 0n || b === 0n ? 0n : babs((a / maGcdBig(a, b)) * b));

// ---- Exact decimals --------------------------------------------------------------

// A typed number read exactly: sign, digits before and after the point, and an
// optional exponent (2.5e3, 2.5 x 10^3). A lone comma between digits is a
// decimal comma (12,5) unless the commas group thousands (1,234,567.5).
export function alParseDec(text, field, { maxDigits = 60 } = {}) {
  let s = String(text ?? '').trim().replace(DASHES_IN, '-');
  if (!s) throw err('required', field);
  s = s.replace(/[\s_']/g, '');
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?($|[eExX×*·])/.test(s)) s = s.replace(/,/g, '');
  else if (!s.includes('.') && (s.match(/,/g) || []).length === 1 && /\d,\d/.test(s)) s = s.replace(',', '.');
  else if (s.includes(',')) throw err('not_a_number', field);
  const m = s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:(?:[eE]|[xX×*·]10\^)([+-]?\d{1,4}))?$/);
  if (!m || (!m[2] && !m[3])) throw err('not_a_number', field);
  const int = m[2]; const frac = m[3] ?? ''; const exp = Number(m[4] || 0);
  if ((int + frac).replace(/^0+/, '').length > maxDigits) throw err('too_long', field);
  if (Math.abs(exp) > 1000) throw err('above_max', field);
  const mag = BigInt((int + frac) || '0');
  return { neg: m[1] === '-' && mag !== 0n, int, frac, point: m[3] !== undefined, exp, sci: m[4] !== undefined, n: m[1] === '-' ? -mag : mag, e: exp - frac.length };
}

// The decimal n x 10^e as text, with at least `decimals` decimal places.
export function alDecText(n, e, { grouping = false, decimals = 0 } = {}) {
  let digits = babs(n).toString();
  if (e > 0) { digits += '0'.repeat(e); e = 0; }
  let dp = -e;
  if (decimals > dp) { digits += '0'.repeat(decimals - dp); dp = decimals; }
  if (dp > 0) digits = digits.padStart(dp + 1, '0');
  let ip = dp > 0 ? digits.slice(0, -dp) : digits;
  const fp = dp > 0 ? digits.slice(-dp) : '';
  if (grouping) ip = group(ip);
  return (n < 0n ? '-' : '') + ip + (fp ? `.${fp}` : '');
}
const decQ = (n, e) => (e >= 0 ? Q(n * pow10(e)) : Q(n, pow10(-e)));
// Shortest exact text: trailing zeros of the decimals dropped.
const decShort = (n, e, grouping = true) => {
  while (e < 0 && n % 10n === 0n && n !== 0n) { n /= 10n; e += 1; }
  return alDecText(n, e, { grouping });
};

// a / m (m > 0) rounded to a whole number with the chosen rule.
export const AL_ROUND_MODES = ['halfUp', 'halfDown', 'halfEven', 'ceiling', 'floor', 'truncate', 'away'];
function roundDiv(a, m, mode) {
  const neg = a < 0n;
  let q = babs(a) / m;
  const r = babs(a) % m;
  let up = false;
  if (r !== 0n) {
    const twice = 2n * r;
    if (mode === 'halfUp') up = twice >= m;
    else if (mode === 'halfDown') up = twice > m;
    else if (mode === 'halfEven') up = twice > m || (twice === m && q % 2n === 1n);
    else if (mode === 'ceiling') up = !neg;
    else if (mode === 'floor') up = neg;
    else if (mode === 'away') up = true;
  }
  if (up) q += 1n;
  const half = r === 0n ? 'none' : 2n * r < m ? 'less' : 2n * r === m ? 'half' : 'more';
  return { q: neg ? -q : q, r, half, up };
}
// n x 10^e rounded to a multiple of 10^t.
function roundAt(n, e, t, mode) {
  if (e >= t) return { n: n * pow10(e - t), e: t, r: 0n, half: 'none', up: false };
  const m = pow10(t - e);
  const { q, r, half, up } = roundDiv(n, m, mode);
  return { n: q, e: t, r, half, up, m };
}

// Place value names.
const PLACE_UP = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions', 'billions', 'ten billions', 'hundred billions', 'trillions', 'ten trillions', 'hundred trillions'];
const PLACE_DOWN = ['tenths', 'hundredths', 'thousandths', 'ten thousandths', 'hundred thousandths', 'millionths', 'ten millionths', 'hundred millionths', 'billionths', 'ten billionths', 'hundred billionths', 'trillionths'];
export const alPlace = (p) => (p >= 0 ? PLACE_UP[p] ?? `10^${p}` : PLACE_DOWN[-p - 1] ?? `10^${p}`);
const singular = (s) => s.replace(/s$/, '');

// ---- 1. Scientific calculator: tokenizer, parser, evaluator -----------------------

const FN_ALIAS = {
  sqrt: 'sqrt', cbrt: 'cbrt', abs: 'abs', ln: 'ln', log: 'log', log10: 'log', log2: 'log2', exp: 'exp',
  sin: 'sin', cos: 'cos', tan: 'tan', asin: 'asin', acos: 'acos', atan: 'atan', arcsin: 'asin', arccos: 'acos', arctan: 'atan',
};
const TRIG = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan']);
const CONSTS = { pi: Math.PI, e: Math.E };
const MAX_TOKENS = 200;

function tokenize(src, field) {
  const s = src.replace(DASHES_IN, '-').replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^')
    .replace(/π/g, ' pi ').replace(/√/g, ' sqrt ').replace(/∛/g, ' cbrt ').replace(/[[{]/g, '(').replace(/[\]}]/g, ')');
  const out = [];
  let i = 0;
  while (i < s.length) {
    if (/\s/.test(s[i])) { i++; continue; }
    const rest = s.slice(i);
    let m = rest.match(/^(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?/);
    if (m) {
      const text = m[0].replace(',', '.');
      const v = Number(text);
      if (!Number.isFinite(v)) throw err('above_max', field);
      out.push({ k: 'num', v, text });
      i += m[0].length;
      continue;
    }
    m = rest.match(/^(?:log10|log2|[a-zA-Z]+)/);
    if (m) {
      const name = m[0].toLowerCase();
      if (name === 'x') out.push({ k: 'op', v: '*' });
      else if (FN_ALIAS[name]) out.push({ k: 'fn', name: FN_ALIAS[name] });
      else if (CONSTS[name] !== undefined) out.push({ k: 'const', name, v: CONSTS[name] });
      else throw err('invalid_expression', field);
      i += m[0].length;
      continue;
    }
    if ('+-*/^()!%'.includes(s[i])) { out.push({ k: 'op', v: s[i] }); i++; continue; }
    throw err('invalid_expression', field);
  }
  if (!out.length) throw err('required', field);
  if (out.length > MAX_TOKENS) throw err('too_long', field);
  return out;
}

function parse(tokens, field) {
  let p = 0;
  const fail = () => { throw err('invalid_expression', field); };
  const isOp = (t, v) => !!t && t.k === 'op' && t.v === v;
  const closing = () => { if (!isOp(tokens[p++], ')')) fail(); };
  function expr() {
    let l = term();
    while (isOp(tokens[p], '+') || isOp(tokens[p], '-')) { const op = tokens[p++].v; l = { t: 'bin', op, l, r: term() }; }
    return l;
  }
  function term() {
    let l = unary();
    for (;;) {
      const t = tokens[p];
      if (isOp(t, '*') || isOp(t, '/')) { p++; l = { t: 'bin', op: t.v, l, r: unary() }; }
      // Implicit multiplication: 2pi, 3(4 + 1), 2 sqrt(9).
      else if (t && (t.k === 'fn' || t.k === 'const' || isOp(t, '('))) l = { t: 'bin', op: '*', l, r: unary() };
      else return l;
    }
  }
  function unary() {
    if (isOp(tokens[p], '-')) { p++; return { t: 'neg', a: unary() }; }
    if (isOp(tokens[p], '+')) { p++; return unary(); }
    return power();
  }
  function power() {
    const b = postfix();
    if (isOp(tokens[p], '^')) { p++; return { t: 'bin', op: '^', l: b, r: unary() }; }
    return b;
  }
  function postfix() {
    let a = primary();
    while (isOp(tokens[p], '!') || isOp(tokens[p], '%')) a = { t: 'post', op: tokens[p++].v, a };
    return a;
  }
  function primary() {
    const t = tokens[p++];
    if (!t) fail();
    if (t.k === 'num') return { t: 'num', v: t.v, text: t.text };
    if (t.k === 'const') return { t: 'const', name: t.name, v: t.v };
    if (t.k === 'fn') {
      if (isOp(tokens[p], '(')) { p++; const a = expr(); closing(); return { t: 'fn', name: t.name, a }; }
      return { t: 'fn', name: t.name, a: postfix() };
    }
    if (isOp(t, '(')) { const a = expr(); closing(); return a; }
    return fail();
  }
  const tree = expr();
  if (p !== tokens.length) fail();
  return tree;
}

// Sine and cosine of an angle in degrees, exact at multiples of 30 and 45
// degrees (sin 30° is 0.5, cos 90° is 0, not 6 x 10^-17).
export function alTrigDeg(deg) {
  let r = ((deg % 360) + 360) % 360;
  if (Math.abs(r - Math.round(r)) < 1e-9) r = Math.round(r) % 360;
  let ref; let ss; let cs;
  if (r <= 90) { ref = r; ss = 1; cs = 1; } else if (r <= 180) { ref = 180 - r; ss = 1; cs = -1; } else if (r <= 270) { ref = r - 180; ss = -1; cs = -1; } else { ref = 360 - r; ss = -1; cs = 1; }
  const S = { 0: 0, 30: 0.5, 45: Math.SQRT1_2, 60: Math.sqrt(3) / 2, 90: 1 };
  const sinRef = (a) => (S[a] !== undefined ? S[a] : Math.sin((a * Math.PI) / 180));
  return { sin: ss * sinRef(ref) + 0, cos: cs * sinRef(90 - ref) + 0, r, ref, ss, cs };
}
const snapDeg = (d) => (Math.abs(d - Math.round(d)) < 1e-9 * Math.max(1, Math.abs(d)) ? Math.round(d) + 0 : d);

const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, neg: 3, '^': 4, post: 5, atom: 6 };
const precOf = (n) => (n.t === 'bin' ? PREC[n.op] : n.t === 'neg' ? 3 : n.t === 'post' ? 5 : 6);
const SYM = { '+': '+', '-': '-', '*': 'x', '/': '/', '^': '^' };
const constText = (name) => (name === 'pi' ? 'π' : 'e');
function infix(n) {
  const wrap = (c, cond) => (cond ? `(${infix(c)})` : infix(c));
  if (n.t === 'num') return n.text;
  if (n.t === 'const') return constText(n.name);
  if (n.t === 'neg') return `-${wrap(n.a, precOf(n.a) < 3)}`;
  if (n.t === 'post') return `${wrap(n.a, precOf(n.a) < 5)}${n.op}`;
  if (n.t === 'fn') return `${n.name}(${infix(n.a)})`;
  const p = PREC[n.op];
  if (n.op === '^') return `${wrap(n.l, precOf(n.l) <= 4)}^${wrap(n.r, precOf(n.r) < 4)}`;
  const right = precOf(n.r) < p || (precOf(n.r) === p && (n.op === '-' || n.op === '/'));
  return `${wrap(n.l, precOf(n.l) < p)} ${SYM[n.op]} ${wrap(n.r, right)}`;
}
function postfixText(n) {
  if (n.t === 'num') return n.text;
  if (n.t === 'const') return constText(n.name);
  if (n.t === 'neg') return `${postfixText(n.a)} neg`;
  if (n.t === 'post') return `${postfixText(n.a)} ${n.op}`;
  if (n.t === 'fn') return `${postfixText(n.a)} ${n.name}`;
  return `${postfixText(n.l)} ${postfixText(n.r)} ${SYM[n.op]}`;
}
const usesTrig = (n) => (n.t === 'fn' && TRIG.has(n.name)) || ['a', 'l', 'r'].some((k) => n[k] && usesTrig(n[k]));

function evaluate(tree, angle, field, rows) {
  const isLeaf = (n) => n.t === 'num' || n.t === 'const';
  const rec = (op, v, suffix = '') => {
    if (!Number.isFinite(v)) throw err('above_max', field);
    rows.push({ step: String(rows.length + 1), op, value: `${alShow(v)}${suffix}` });
    return v;
  };
  const sh = (x) => par(alShow(x));
  // An operand as written: a constant keeps its symbol (e^2, 2 x π).
  const opd = (node, x) => (node.t === 'const' ? constText(node.name) : sh(x));
  const ev = (n) => {
    if (isLeaf(n)) return n.v;
    if (n.t === 'neg') {
      const a = ev(n.a);
      return isLeaf(n.a) ? -a + 0 : rec(`-(${alShow(a)})`, -a + 0);
    }
    if (n.t === 'post') {
      const a = ev(n.a);
      if (n.op === '%') return rec(`${sh(a)}% = ${sh(a)} / 100`, a / 100);
      if (a < 0) throw err('negative_value', field);
      if (!Number.isInteger(a)) throw err('not_an_integer', field);
      if (a > 170) throw err('above_max', field);
      let f = 1;
      for (let k = 2; k <= a; k++) f *= k;
      return rec(`${sh(a)}!`, f);
    }
    if (n.t === 'fn') {
      const a = ev(n.a);
      const deg = angle === 'deg';
      const argText = TRIG.has(n.name) && !n.name.startsWith('a') && deg ? `${alShow(a)}°` : n.a.t === 'const' ? constText(n.a.name) : alShow(a);
      const label = `${n.name}(${argText})`;
      switch (n.name) {
        case 'sqrt': if (a < 0) throw err('negative_value', field); return rec(label, Math.sqrt(a));
        case 'cbrt': return rec(label, Math.cbrt(a));
        case 'abs': return rec(label, Math.abs(a));
        case 'ln': if (a <= 0) throw err('below_min', field); return rec(label, Math.log(a));
        case 'log': if (a <= 0) throw err('below_min', field); return rec(label, Math.log10(a));
        case 'log2': if (a <= 0) throw err('below_min', field); return rec(label, Math.log2(a));
        case 'exp': return rec(label, Math.exp(a));
        case 'sin': case 'cos': case 'tan': {
          const t = alTrigDeg(deg ? a : (a * 180) / Math.PI);
          if (n.name === 'sin') return rec(label, t.sin);
          if (n.name === 'cos') return rec(label, t.cos);
          if (t.cos === 0) throw err('division_by_zero', field);
          return rec(label, t.sin / t.cos);
        }
        default: {
          if ((n.name === 'asin' || n.name === 'acos') && a > 1) throw err('above_max', field);
          if ((n.name === 'asin' || n.name === 'acos') && a < -1) throw err('below_min', field);
          const rad = Math[n.name](a);
          return deg ? rec(label, snapDeg((rad * 180) / Math.PI), '°') : rec(label, rad);
        }
      }
    }
    const l = ev(n.l); const r = ev(n.r);
    const text = n.op === '^' ? `${opd(n.l, l)}^${opd(n.r, r)}` : `${opd(n.l, l)} ${SYM[n.op]} ${opd(n.r, r)}`;
    switch (n.op) {
      case '+': case '-': {
        const v = n.op === '+' ? l + r : l - r;
        // Cancellation to within rounding noise is zero (0.1 + 0.2 - 0.3 = 0).
        return rec(text, Math.abs(v) <= 1e-13 * Math.max(Math.abs(l), Math.abs(r)) ? 0 : v);
      }
      case '*': return rec(text, l * r + 0);
      case '/': if (r === 0) throw err('division_by_zero', field); return rec(text, l / r + 0);
      default: {
        if (l === 0 && r < 0) throw err('division_by_zero', field);
        if (l < 0 && !Number.isInteger(r)) throw err('negative_value', field);
        return rec(text, l ** r);
      }
    }
  };
  return ev(tree);
}

// A short fraction equal to x within rounding (denominator up to 1,000).
function approxFraction(x) {
  if (!Number.isFinite(x) || Number.isInteger(x) || Math.abs(x) >= 1e6) return null;
  const a = Math.abs(x);
  let [h0, h1, k0, k1] = [0, 1, 1, 0];
  let y = a;
  for (let i = 0; i < 25; i++) {
    const ai = Math.floor(y);
    const h2 = ai * h1 + h0; const k2 = ai * k1 + k0;
    if (k2 > 1000) break;
    [h0, h1, k0, k1] = [h1, h2, k1, k2];
    if (Math.abs(a - h1 / k1) <= 1e-12 * Math.max(1, a)) return k1 === 1 ? null : `${x < 0 ? '-' : ''}${h1}/${k1}`;
    const f = y - ai;
    if (f < 1e-15) break;
    y = 1 / f;
  }
  return null;
}

// Evaluate a typed expression; `rows` collects the operations in order.
export function alEvaluate(text, angle, field, rows = []) {
  const tree = parse(tokenize(text, field), field);
  const value = evaluate(tree, angle, field, rows);
  return { value, tree, rows };
}

export function alScientific({ expr, angle = 'deg' }) {
  const src = textIn(expr, 'expr', 200);
  pick(angle, ['deg', 'rad'], 'angle');
  const { value, tree, rows } = alEvaluate(src, angle, 'expr');
  return {
    values: {
      result: alShow(value), scientific: alSci(value), fraction: approxFraction(value),
      readAs: infix(tree), postfix: postfixText(tree),
      angles: usesTrig(tree) ? (angle === 'deg' ? 'Degrees' : 'Radians') : null,
      operations: rows.length, rows,
    },
    assumptions: [
      'Order of operations: brackets, then powers (right to left), then multiplication and division, then addition and subtraction, each from left to right.',
      'A minus sign in front applies after the power, so -2^2 is -4; x% means x / 100.',
      'Results are shown to 12 significant digits.',
    ],
  };
}

// ---- 2. Logarithms ---------------------------------------------------------------

const logName = (b, bText) => (b === 'e' ? 'ln' : `log_${bText}`);
const near = (v) => (Math.abs(v - Math.round(v)) < 1e-12 * Math.max(1, Math.abs(v)) ? Math.round(v) + 0 : v);
// b^y written out, or in scientific notation from its logarithm when it is
// beyond the range of ordinary numbers.
function powerText(ln10b, y, direct) {
  const L = y * ln10b;
  if (Math.abs(L) <= 300 && Number.isFinite(direct)) return alShow(direct);
  let k = Math.floor(L); let m = 10 ** (L - k);
  if (Number(m.toPrecision(12)) >= 10) { m /= 10; k += 1; }
  return `${Number(m.toPrecision(12))} x 10^${k}`;
}

export function alLog({ mode = 'log', base = '10', customBase = 3, x = 1000, y = 3 }) {
  pick(mode, ['log', 'power', 'base'], 'mode');
  pick(base, ['10', 'e', '2', 'custom'], 'base');
  const rows = [];
  if (mode === 'base') {
    need(x, 'x', { max: 1e15 });
    if (x <= 0) throw err('below_min', 'x');
    need(y, 'y', { min: -1000, max: 1000 });
    if (y === 0) throw err('division_by_zero', 'y');
    let b = Math.exp(Math.log(x) / y);
    const rb = Math.round(b);
    if (Math.abs(b - rb) < 1e-9 * Math.max(1, b) && Math.abs(rb ** y - x) <= 1e-12 * x) b = rb;
    const bT = alShow(b);
    rows.push({ step: 'The question', working: `b^${par(alShow(y))} = ${alShow(x)}: which base b?` });
    rows.push({ step: 'Take the root of order y', working: `b = x^(1/y) = ${alShow(x)}^(1/${par(alShow(y))})` });
    rows.push({ step: 'Using logarithms', working: `b = e^(ln(${alShow(x)}) / ${par(alShow(y))}) = e^(${alShow(Math.log(x))} / ${par(alShow(y))}) = ${bT}` });
    rows.push({ step: 'Check', working: `${par(bT)}^${par(alShow(y))} = ${alShow(b ** y)}` });
    return {
      values: {
        headline: `b = ${bT}`, value: bT, exponential: `${par(bT)}^${par(alShow(y))} = ${alShow(x)}`,
        logForm: b === 1 ? null : `log_${bT}(${alShow(x)}) = ${alShow(y)}`, changeOfBase: null, ln: null, log10: null, log2: null, characteristic: null, rows,
      },
      assumptions: ['Real positive bases only.', 'Results are shown to 12 significant digits.'],
    };
  }
  let b;
  if (base === 'custom') {
    need(customBase, 'customBase', { max: 1e6 });
    if (customBase <= 0) throw err('below_min', 'customBase');
    if (customBase === 1) throw err('division_by_zero', 'customBase');
    b = customBase;
  } else b = base === 'e' ? Math.E : Number(base);
  const bText = base === 'e' ? 'e' : alShow(b);
  const name = logName(base, bText);
  const lnb = Math.log(b);
  if (mode === 'power') {
    need(y, 'y', { min: -1000, max: 1000 });
    const direct = base === 'e' ? Math.exp(y) : b ** y;
    const xT = powerText(Math.log10(b), y, direct);
    rows.push({ step: 'The question', working: `x = ${bText}^${par(alShow(y))}` });
    rows.push({ step: 'Logarithm form', working: `${name}(x) = ${alShow(y)}, so x is the antilog` });
    rows.push({ step: 'Compute', working: `${bText}^${par(alShow(y))} = ${xT}` });
    return {
      values: {
        headline: `${bText}^${par(alShow(y))} = ${xT}`, value: xT, exponential: `${bText}^${par(alShow(y))} = ${xT}`,
        logForm: `${name}(${xT}) = ${alShow(y)}`, changeOfBase: null, ln: null, log10: null, log2: null, characteristic: null, rows,
      },
      assumptions: ['Very large or very small results are given in scientific notation, worked out from their logarithm.', 'Results are shown to 12 significant digits.'],
    };
  }
  need(x, 'x', { max: 1e15 });
  if (x <= 0) throw err('below_min', 'x');
  const lnx = Math.log(x);
  const raw = base === '10' ? Math.log10(x) : base === '2' ? Math.log2(x) : base === 'e' ? lnx : lnx / lnb;
  const v = near(raw);
  const vT = alShow(v);
  const xT = alShow(x);
  rows.push({ step: 'The question', working: `${name}(${xT}) = y means ${bText}^y = ${xT}` });
  if (base === 'e') rows.push({ step: 'Natural logarithm', working: `ln(${xT}) = ${vT}` });
  else {
    rows.push({ step: 'Change of base', working: `${name}(x) = ln(x) / ln(${bText})` });
    rows.push({ step: `ln(${xT}) and ln(${bText})`, working: `${alShow(lnx)} and ${alShow(lnb)}` });
    rows.push({ step: 'Divide', working: `${alShow(lnx)} / ${alShow(lnb)} = ${vT}` });
  }
  rows.push({ step: 'Check', working: `${bText}^${par(vT)} = ${alShow(b ** v)}` });
  const l10 = near(Math.log10(x));
  return {
    values: {
      headline: `${name}(${xT}) = ${vT}`, value: vT, exponential: `${bText}^${par(vT)} = ${xT}`, logForm: null,
      changeOfBase: base === 'e' ? null : `${name}(${xT}) = ln(${xT}) / ln(${bText}) = ${alShow(lnx)} / ${alShow(lnb)} = ${vT}`,
      ln: alShow(near(lnx)), log10: alShow(l10), log2: alShow(near(Math.log2(x))),
      characteristic: base === '10' ? `${Math.floor(l10)} and mantissa ${alShow(near(l10 - Math.floor(l10)))}` : null,
      rows,
    },
    assumptions: ['log_b(x) = ln(x) / ln(b) for any positive base b other than 1.', 'Results are shown to 12 significant digits.'],
  };
}

// ---- 3. Trigonometry -------------------------------------------------------------

const EXACT = {
  sin: { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1' },
  cos: { 0: '1', 30: '√3/2', 45: '√2/2', 60: '1/2', 90: '0' },
  tan: { 0: '0', 30: '√3/3', 45: '1', 60: '√3', 90: null },
  csc: { 0: null, 30: '2', 45: '√2', 60: '2√3/3', 90: '1' },
  sec: { 0: '1', 30: '2√3/3', 45: '√2', 60: '2', 90: null },
  cot: { 0: null, 30: '√3', 45: '1', 60: '√3/3', 90: '0' },
};
const FNS = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'];
const INV = { sin: 'arcsin', cos: 'arccos', tan: 'arctan', csc: 'arccsc', sec: 'arcsec', cot: 'arccot' };
const RANGES = {
  sin: 'arcsin gives angles from -90° to 90°', cos: 'arccos gives angles from 0° to 180°', tan: 'arctan gives angles between -90° and 90°',
  csc: 'arccsc gives angles from -90° to 90°, not 0°', sec: 'arcsec gives angles from 0° to 180°, not 90°', cot: 'arccot gives angles between 0° and 180°',
};
// "π/6" when the angle in degrees is a simple multiple of π.
export function alPiForm(deg) {
  const k = deg / 180;
  for (let den = 1; den <= 12; den++) {
    const num = Math.round(k * den);
    if (Math.abs(k * den - num) < 1e-9) {
      if (num === 0) return '0';
      const g = (a, b) => (b ? g(b, a % b) : a);
      const gg = g(Math.abs(num), den);
      const [nn, dd] = [num / gg, den / gg];
      return `${nn === 1 ? '' : nn === -1 ? '-' : nn}π${dd === 1 ? '' : `/${dd}`}`;
    }
  }
  return null;
}
const degText = (d) => `${alShow(d)}°`;
const radText = (d) => {
  const pf = alPiForm(d);
  const r = alShow((d * Math.PI) / 180);
  return pf && pf !== '0' && pf !== r ? `${r} rad = ${pf}` : `${r} rad`;
};
const gradText = (d) => `${alShow(snapDeg(d / 0.9))} grad`;
const quadrant = (r) => (r === 0 ? 'On the positive x axis' : r === 90 ? 'On the positive y axis' : r === 180 ? 'On the negative x axis' : r === 270 ? 'On the negative y axis'
  : r < 90 ? 'Quadrant I' : r < 180 ? 'Quadrant II' : r < 270 ? 'Quadrant III' : 'Quadrant IV');

function sixValues(deg) {
  const t = alTrigDeg(deg);
  const num = {
    sin: t.sin, cos: t.cos, tan: t.cos === 0 ? null : t.sin / t.cos,
    csc: t.sin === 0 ? null : 1 / t.sin, sec: t.cos === 0 ? null : 1 / t.cos, cot: t.sin === 0 ? null : t.cos / t.sin,
  };
  const sign = { sin: t.ss, cos: t.cs, tan: t.ss * t.cs, csc: t.ss, sec: t.cs, cot: t.ss * t.cs };
  const exact = {};
  for (const f of FNS) {
    const e = EXACT[f][t.ref];
    exact[f] = e === undefined || e === null ? null : e === '0' || sign[f] > 0 ? e : `-${e}`;
  }
  return { t, num, exact };
}

export function alTrig({ mode = 'angle', angle = '30', unit = 'deg', fn = 'sin', value = '0.5' }) {
  pick(mode, ['angle', 'inverse'], 'mode');
  pick(unit, ['deg', 'rad', 'grad'], 'unit');
  pick(fn, FNS, 'fn');
  if (mode === 'angle') {
    const a = alEvaluate(textIn(angle, 'angle', 60), 'rad', 'angle').value;
    let deg = unit === 'deg' ? a : unit === 'rad' ? (a * 180) / Math.PI : a * 0.9;
    if (Math.abs(deg) > 1e9) throw err('above_max', 'angle');
    deg = snapDeg(deg);
    const { t, num, exact } = sixValues(deg);
    const label = unit === 'deg' ? degText(a) : unit === 'rad' ? (alPiForm(deg) && alPiForm(deg) !== '0' ? alPiForm(deg) : `${alShow(a)} rad`) : `${alShow(a)} grad`;
    // "√3/2 ≈ 0.866025403784", "1/2 = 0.5", or the decimal alone.
    const show = (f) => {
      if (num[f] === null) return 'Not defined (division by zero)';
      const n = alShow(num[f]);
      if (!exact[f] || exact[f] === n) return n;
      return `${exact[f]} ${exact[f].includes('√') ? '≈' : '='} ${n}`;
    };
    const head = num[fn] === null ? `${fn}(${label}) is not defined (division by zero)` : `${fn}(${label}) = ${show(fn)}`;
    const rows = FNS.map((f) => ({ fn: `${f}(${label})`, value: num[f] === null ? 'Not defined' : alShow(num[f]), exact: num[f] === null ? 'Not defined' : exact[f] || '' }));
    return {
      values: {
        headline: head, degrees: degText(deg), radians: radText(deg), gradians: gradText(deg),
        coterminal: degText(t.r), quadrant: quadrant(t.r), reference: degText(t.ref),
        sin: show('sin'), cos: show('cos'), tan: show('tan'), csc: show('csc'), sec: show('sec'), cot: show('cot'),
        range: null, solutions: null, general: null, rows,
      },
      assumptions: [
        'Exact values are given for multiples of 30° and 45°.',
        'csc, sec and cot are the reciprocals of sin, cos and tan; each has no value where its denominator is zero.',
        'Values are shown to 12 significant digits.',
      ],
    };
  }
  const vSrc = textIn(value, 'value', 60);
  const v = alEvaluate(vSrc, 'rad', 'value').value;
  if (Math.abs(v) > 1e12) throw err('above_max', 'value');
  const inv = (f) => {
    const toDeg = (r) => snapDeg((r * 180) / Math.PI);
    if (f === 'sin' || f === 'cos') return Math.abs(v) > 1 ? null : toDeg(Math[f === 'sin' ? 'asin' : 'acos'](v));
    if (f === 'tan') return toDeg(Math.atan(v));
    if (f === 'csc' || f === 'sec') return Math.abs(v) < 1 ? null : toDeg(Math[f === 'csc' ? 'asin' : 'acos'](1 / v));
    return v === 0 ? 90 : v > 0 ? toDeg(Math.atan(1 / v)) : snapDeg(180 + (Math.atan(1 / v) * 180) / Math.PI);
  };
  const d = inv(fn);
  if (d === null) {
    if (fn === 'sin' || fn === 'cos') throw err(v > 1 ? 'above_max' : 'below_min', 'value');
    throw err(v >= 0 ? 'below_min' : 'above_max', 'value');
  }
  const inUnit = (x) => (unit === 'deg' ? degText(x) : unit === 'rad' ? radText(x) : gradText(x));
  const n360 = (x) => snapDeg(((x % 360) + 360) % 360);
  let sols;
  if (fn === 'sin' || fn === 'csc') sols = [n360(d), n360(180 - d)];
  else if (fn === 'cos' || fn === 'sec') sols = [n360(d), n360(-d)];
  else sols = [n360(d), n360(d + 180)];
  sols = [...new Set(sols)].sort((p, q) => p - q);
  const period = fn === 'tan' || fn === 'cot' ? 180 : 360;
  let general;
  if (period === 180) general = `θ = ${degText(d)} + 180°k`;
  else if (fn === 'sin' || fn === 'csc') general = n360(d) === n360(180 - d) ? `θ = ${degText(d)} + 360°k` : `θ = ${degText(d)} + 360°k or θ = ${degText(snapDeg(180 - d))} + 360°k`;
  else general = n360(d) === n360(-d) ? `θ = ${degText(d)} + 360°k` : `θ = ±${degText(Math.abs(d))} + 360°k`;
  const vT = /^[+-]?[\d.,]+$/.test(vSrc) ? alShow(v) : vSrc.replace(/\s+/g, '');
  const rows = FNS.map((f) => {
    const x = inv(f);
    return { fn: `${INV[f]}(${vT})`, value: x === null ? 'Not defined (outside its domain)' : degText(x), exact: x === null ? '' : alPiForm(x) ? `${alPiForm(x)} rad` : radText(x) };
  });
  return {
    values: {
      headline: `${INV[fn]}(${vT}) = ${inUnit(d)}`, degrees: degText(d), radians: radText(d), gradians: gradText(d),
      coterminal: null, quadrant: null, reference: null, sin: null, cos: null, tan: null, csc: null, sec: null, cot: null,
      range: RANGES[fn], solutions: sols.map(degText).join(' and '), general: `${general}, for any whole number k`, rows,
    },
    assumptions: [
      'Inverse functions return the principal value; every other solution differs by whole turns or by the symmetry of the function.',
      'arccot is taken between 0° and 180°, the most common convention.',
    ],
  };
}

// ---- 4. Rounding -----------------------------------------------------------------

const MODE_LABEL = {
  halfUp: 'Half up (half away from zero)', halfDown: 'Half down (half toward zero)', halfEven: 'Half even (bankers rounding)',
  ceiling: 'Up (ceiling, toward plus infinity)', floor: 'Floor (toward minus infinity)', truncate: 'Down (truncate toward zero)', away: 'Away from zero (always up in size)',
};
const HALF_TEXT = { none: 'nothing is dropped, so the number is already rounded', less: 'less than half a step', half: 'exactly half a step', more: 'more than half a step' };

export function alRound({ number, method = 'dp', places = 2, sigfigs = 3, multiple = '0.05', mode = 'halfUp' }) {
  const x = alParseDec(textIn(number, 'number', 80), 'number');
  pick(method, ['dp', 'sf', 'multiple'], 'method');
  pick(mode, AL_ROUND_MODES, 'mode');
  // Each rule: the step (stepN x 10^stepE) and a function giving the rounded
  // value with the remainder dropped (r x 10^rE).
  let doRound; let rule; let decimals = 0; let stepN = 1n; let stepE = 0; let rE = x.e;
  if (method === 'dp') {
    need(places, 'places', { min: 0, max: 20, int: true });
    rule = `${places} decimal place${places === 1 ? '' : 's'} (${places === 0 ? 'the ones' : `the ${alPlace(-places)}`} place)`;
    decimals = places; stepE = -places;
    doRound = (md) => roundAt(x.n, x.e, -places, md);
  } else if (method === 'sf') {
    need(sigfigs, 'sigfigs', { min: 1, max: 30, int: true });
    rule = `${sigfigs} significant figure${sigfigs === 1 ? '' : 's'}`;
    const t = babs(x.n).toString().length - 1 + x.e - sigfigs + 1;
    stepE = t;
    doRound = (md) => {
      if (x.n === 0n) return { n: 0n, e: 0, r: 0n, half: 'none', up: false };
      const r = roundAt(x.n, x.e, t, md);
      return babs(r.n).toString().length > sigfigs ? { ...r, n: r.n / 10n, e: r.e + 1 } : r;
    };
  } else {
    const m = alParseDec(textIn(multiple, 'multiple', 30), 'multiple', { maxDigits: 20 });
    if (m.n <= 0n) throw err('below_min', 'multiple');
    rule = `the nearest multiple of ${decShort(m.n, m.e)}`;
    decimals = Math.max(0, -m.e); stepN = m.n; stepE = m.e;
    const e = Math.min(x.e, m.e);
    rE = e;
    doRound = (md) => {
      const Xi = x.n * pow10(x.e - e); const Mi = m.n * pow10(m.e - e);
      const { q, r, half, up } = roundDiv(Xi, Mi, md);
      return { n: q * Mi, e, r, half, up };
    };
  }
  const show = (r) => {
    if (method === 'sf') return alDecText(r.n, r.e, { grouping: true });
    // A multiple of m has no more decimals than m, so this shift is exact.
    if (method === 'multiple' && r.e < -decimals) return alDecText(r.n / pow10(-decimals - r.e), -decimals, { grouping: true, decimals });
    return alDecText(r.n, r.e, { grouping: true, decimals });
  };
  const res = doRound(mode);
  const result = show(res);
  const digitsOf = (r) => (method === 'sf' ? babs(r.n).toString() : babs(r.n).toString().replace(/0+$/, ''));
  let scientific = '0';
  if (res.n !== 0n) {
    const ds = digitsOf(res);
    scientific = `${res.n < 0n ? '-' : ''}${ds[0]}${ds.length > 1 ? `.${ds.slice(1)}` : ''} x 10^${babs(res.n).toString().length - 1 + res.e}`;
  }
  // Difference result - original, exact.
  const ce = Math.min(res.e, x.e);
  const dn = res.n * pow10(res.e - ce) - x.n * pow10(x.e - ce);
  const difference = dn === 0n ? '0' : `${dn > 0n ? '+' : ''}${decShort(dn, ce)}`;
  const stepText = decShort(stepN, stepE);
  const name = MODE_LABEL[mode].split(' (')[0].toLowerCase();
  const decision = res.half === 'none'
    ? `The number is already a multiple of the step ${stepText}, so it stays the same.`
    : `The part past the rounding position is ${decShort(res.r, rE)}, ${HALF_TEXT[res.half]} of ${stepText}; ${name} ${res.up ? 'moves to the next step away from zero' : 'keeps the step nearer zero'}.`;
  const rows = AL_ROUND_MODES.map((md) => ({ method: MODE_LABEL[md], result: show(doRound(md)), chosen: md === mode ? 'Selected' : '' }));
  return {
    values: { result, original: decShort(x.n, x.e), rule, scientific, difference, decision, rows },
    assumptions: [
      'The number is rounded from its decimal digits as typed, never through a binary floating point value.',
      'Half up rounds a 5 away from zero (-2.5 becomes -3); half even rounds it to the even neighbour.',
    ],
  };
}

// ---- 5. Significant figures --------------------------------------------------------

const SF_RULE = {
  nonzero: 'Non zero digit: always significant',
  leading: 'Leading zero: only places the decimal point',
  trapped: 'Zero between significant digits (trapped zero)',
  trailingPoint: 'Trailing zero with a decimal point: shows the precision',
  trailingWhole: 'Trailing zero in a whole number without a decimal point: ambiguous, not counted',
  zero: 'The number zero: counted as one significant figure by convention',
};
export const AL_SF_ROUND = ['none', ...Array.from({ length: 15 }, (_, i) => String(i + 1))];

export function alSigFigs({ number, round = 'none' }) {
  const x = alParseDec(textIn(number, 'number', 80), 'number', { maxDigits: 40 });
  pick(round, AL_SF_ROUND, 'round');
  const digits = x.int + x.frac;
  const first = digits.search(/[1-9]/);
  let last = -1;
  for (let i = digits.length - 1; i >= 0; i--) if (digits[i] !== '0') { last = i; break; }
  const rows = [];
  let count = 0; let ambiguous = 0;
  for (let i = 0; i < digits.length; i++) {
    const p = (i < x.int.length ? x.int.length - 1 - i : -(i - x.int.length + 1)) + x.exp;
    let kind;
    if (first < 0) kind = x.point && i >= x.int.length ? 'trailingPoint' : (i === digits.length - 1 && !x.point ? 'zero' : 'leading');
    else if (digits[i] !== '0') kind = 'nonzero';
    else if (i < first) kind = 'leading';
    else if (i < last) kind = 'trapped';
    else kind = x.point ? 'trailingPoint' : 'trailingWhole';
    const sig = kind === 'nonzero' || kind === 'trapped' || kind === 'trailingPoint' || kind === 'zero';
    if (sig) count++;
    if (kind === 'trailingWhole') ambiguous++;
    rows.push({ digit: digits[i], place: alPlace(p), significant: sig ? 'Yes' : kind === 'trailingWhole' ? 'Ambiguous' : 'No', rule: SF_RULE[kind] });
  }
  if (first < 0 && x.point && count === 0) count = 1;
  const sigDigits = first < 0 ? '0' : digits.slice(first, first + count);
  const lead = first < 0 ? 0 : (first < x.int.length ? x.int.length - 1 - first : -(first - x.int.length + 1)) + x.exp;
  const sign = x.neg ? '-' : '';
  const scientific = first < 0 ? '0' : `${sign}${sigDigits[0]}${sigDigits.length > 1 ? `.${sigDigits.slice(1)}` : ''} x 10^${lead}`;
  let rounded = null; let roundedSci = null;
  if (round !== 'none') {
    const n = Number(round);
    if (x.n === 0n) { rounded = '0'; roundedSci = '0'; } else {
      const len = babs(x.n).toString().length;
      let r = roundAt(x.n, x.e, len - 1 + x.e - n + 1, 'halfUp');
      if (babs(r.n).toString().length > n) r = { ...r, n: r.n / 10n, e: r.e + 1 };
      const s = babs(r.n).toString();
      rounded = r.e <= 0 ? alDecText(r.n, r.e, { grouping: true }) : alDecText(r.n * pow10(r.e), 0, { grouping: true });
      if (r.e > 0 && /0$/.test(s + '0'.repeat(r.e))) rounded += ` (write ${r.n < 0n ? '-' : ''}${s[0]}${s.length > 1 ? `.${s.slice(1)}` : ''} x 10^${s.length - 1 + r.e} to show ${n})`;
      roundedSci = `${r.n < 0n ? '-' : ''}${s[0]}${s.length > 1 ? `.${s.slice(1)}` : ''} x 10^${s.length - 1 + r.e}`;
    }
  }
  return {
    values: {
      sigFigs: count, range: ambiguous ? `${count} to ${count + ambiguous}, depending on whether the trailing zeros were measured` : null,
      sigDigits: sigDigits.split('').join(', '), decimals: Math.max(0, x.frac.length - x.exp), scientific,
      rounded, roundedSci, rows,
    },
    assumptions: [
      'Trailing zeros of a whole number without a decimal point are taken as not significant; write 1200. or 1.20 x 10^3 to count them.',
      'In scientific notation every digit of the number in front of the power of ten follows the same rules.',
      'Rounding to significant figures is half up.',
    ],
  };
}

// ---- 6. Big numbers (BigInt) -------------------------------------------------------

const BIG_MAX_DIGITS = 1000;
const POWER_MAX_DIGITS = 5000;
function parseBig(text, field) {
  const s = textIn(text, field, 1300).replace(DASHES_IN, '-').replace(/[\s,_']/g, '');
  if (/^[+-]?\d+\.\d+$/.test(s)) throw err('not_an_integer', field);
  if (!/^[+-]?\d+$/.test(s)) throw err('not_a_number', field);
  if (s.replace(/^[+-]?0*/, '').length > BIG_MAX_DIGITS) throw err('too_long', field);
  return BigInt(s);
}
const ndig = (n) => babs(n).toString().length;
const bigText = (n) => (n < 0n ? '-' : '') + group(babs(n).toString());
// 12 significant digits, rounded half up on the exact digits (9.999...95 carries
// into the next power of ten).
const bigSci = (n) => {
  const s = babs(n).toString();
  if (s.length <= 15) return null;
  let d = (BigInt(s.slice(0, 12)) + (s[12] >= '5' ? 1n : 0n)).toString();
  let e = s.length - 1;
  if (d.length > 12) { d = d.slice(0, 12); e += 1; }
  const m = `${d[0]}.${d.slice(1).replace(/0+$/, '')}`.replace(/\.$/, '');
  return `${n < 0n ? '-' : ''}${m} x 10^${e}`;
};
const euclid = (a, b) => {
  let q = a / b; let r = a % b;
  if (r < 0n) { r += babs(b); q = b > 0n ? q - 1n : q + 1n; }
  return { q, r };
};

export function alBigNumber({ a, op = 'multiply', b }) {
  const A = parseBig(a, 'a');
  pick(op, ['add', 'subtract', 'multiply', 'divide', 'power', 'mod', 'gcd', 'lcm'], 'op');
  const B = parseBig(b, 'b');
  const rows = [
    { step: 'First number a', working: `${ndig(A)} digit${ndig(A) === 1 ? '' : 's'}` },
    { step: 'Second number b', working: `${ndig(B)} digit${ndig(B) === 1 ? '' : 's'}` },
  ];
  let res; let remainder = null; let decimal = null; let check; let other = null; let otherLabel = null;
  switch (op) {
    case 'add': res = A + B; check = 'result - b = a, verified exactly'; rows.push({ step: 'a + b', working: 'Added digit by digit with exact integers' }); break;
    case 'subtract': res = A - B; check = 'result + b = a, verified exactly'; rows.push({ step: 'a - b', working: 'Subtracted with exact integers' }); break;
    case 'multiply': res = A * B; check = B === 0n ? 'Anything times 0 is 0' : 'result / b = a with no remainder, verified exactly'; rows.push({ step: 'a x b', working: `A ${ndig(A)} digit number times a ${ndig(B)} digit number has ${ndig(A) + ndig(B) - 1} or ${ndig(A) + ndig(B)} digits, unless one of them is 0` }); break;
    case 'divide': case 'mod': {
      if (B === 0n) throw err('division_by_zero', 'b');
      const { q, r } = euclid(A, B);
      if (op === 'divide') {
        res = q; remainder = bigText(r);
        const scaled = (babs(A) * pow10(20)) / babs(B);
        const neg = (A < 0n) !== (B < 0n) && A !== 0n;
        const exactDec = (babs(A) * pow10(20)) % babs(B) === 0n;
        const t = alDecText(scaled, -20, { grouping: true }).replace(/\.?0+$/, '');
        decimal = `${neg ? '-' : ''}${t}${exactDec ? '' : '...'}`;
        check = `b x quotient + remainder = a, with 0 ≤ remainder < |b|: verified exactly`;
        rows.push({ step: 'a / b', working: `quotient ${bigText(q)}, remainder ${bigText(r)}` });
      } else {
        res = r; other = bigText(q); otherLabel = 'quotient';
        check = 'a mod b is the remainder r with 0 ≤ r < |b| and a = b x q + r: verified exactly';
        rows.push({ step: 'a mod b', working: `a = b x ${bigText(q)} + ${bigText(r)}` });
      }
      break;
    }
    case 'power': {
      if (B < 0n) throw err('negative_value', 'b');
      if (B > 100000n) throw err('above_max', 'b');
      const absA = babs(A);
      const sa = absA.toString();
      const log10A = Math.log10(Number(sa.slice(0, 15))) + Math.max(0, sa.length - 15);
      if (absA > 1n && Number(B) * log10A > POWER_MAX_DIGITS) throw err('above_max', 'b');
      res = A ** B;
      check = B === 0n ? 'Any number to the power 0 is 1 (0^0 is taken as 1)' : `a multiplied by itself ${bigText(B)} time${B === 1n ? '' : 's'}, exactly`;
      rows.push({ step: 'a^b', working: `${ndig(res)} ${ndig(res) === 1 ? 'digit' : 'digits'}` });
      break;
    }
    default: {
      let x = babs(A); let y = babs(B); let k = 0;
      while (y !== 0n) {
        const q = x / y; const r = x % y;
        if (k < 40) rows.push({ step: `Euclid step ${k + 1}`, working: `${bigText(x)} = ${bigText(q)} x ${bigText(y)} + ${bigText(r)}` });
        k++;
        [x, y] = [y, r];
      }
      if (k > 40) rows.push({ step: 'More steps', working: `${k - 40} further steps of the same kind` });
      const g = x;
      const l = g === 0n ? 0n : babs(A / g * B);
      if (op === 'gcd') { res = g; other = bigText(l); otherLabel = 'lcm'; check = 'The last non zero remainder of the Euclidean algorithm is the greatest common divisor'; } else { res = l; other = bigText(g); otherLabel = 'gcd'; check = 'lcm(a, b) = |a x b| / gcd(a, b)'; }
      break;
    }
  }
  rows.push({ step: 'Result', working: `${ndig(res)} digit${ndig(res) === 1 ? '' : 's'}` });
  const plain = res.toString();
  return {
    values: {
      result: bigText(res), digits: ndig(res), plain: plain.length > 3 ? plain : null, remainder, decimal,
      gcd: otherLabel === 'gcd' ? other : null, lcm: otherLabel === 'lcm' ? other : null, quotient: otherLabel === 'quotient' ? other : null,
      scientific: bigSci(res), digitSum: babs(res).toString().split('').reduce((s, d) => s + Number(d), 0), check, rows,
    },
    assumptions: [
      'Whole numbers only, computed exactly with arbitrary precision integers.',
      'Division and mod use the Euclidean convention: the remainder is never negative.',
    ],
  };
}

// ---- 7. Long multiplication ---------------------------------------------------------

const LM_MAX = 15;
function parseFactor(text, field) {
  const x = alParseDec(textIn(text, field, 40), field, { maxDigits: LM_MAX });
  let { n, e } = x;
  if (e > 0) { n *= pow10(e); e = 0; }
  if (babs(n).toString().length > LM_MAX) throw err('too_long', field);
  return { n, e };
}
const digitalRoot = (n) => { const s = babs(n) % 9n; return s === 0n && n !== 0n ? 9 : Number(s); };

export function alLongMult({ a, b }) {
  const A = parseFactor(a, 'a');
  const B = parseFactor(b, 'b');
  const top = babs(A.n).toString(); const bottom = babs(B.n).toString();
  const topN = BigInt(top);
  const rows = [];
  const partials = [];
  for (let i = 0; i < bottom.length; i++) {
    const d = Number(bottom[bottom.length - 1 - i]);
    const place = alPlace(i);
    const head = `${place[0].toUpperCase()}${place.slice(1)} digit ${d}`;
    const shiftNote = i ? `, then ${i} zero${i === 1 ? '' : 's'} on the right for the ${place} place` : '';
    if (d === 0) {
      rows.push({ step: head, working: `0 x ${top} = 0: a row of zeros${shiftNote}`, carries: '', partial: '0' });
      partials.push(0n);
      continue;
    }
    let carry = 0; const parts = []; const carries = [];
    for (let j = top.length - 1; j >= 0; j--) {
      const t = Number(top[j]);
      const prod = t * d + carry;
      const lastDigit = j === 0;
      parts.push(`${d} x ${t}${carry ? ` + ${carry}` : ''} = ${prod}${lastDigit ? `: write ${prod}` : `: write ${prod % 10}${prod >= 10 ? `, carry ${Math.floor(prod / 10)}` : ''}`}`);
      carry = Math.floor(prod / 10);
      if (!lastDigit && carry) carries.push(carry);
    }
    const shifted = topN * BigInt(d) * pow10(i);
    partials.push(shifted);
    rows.push({ step: head, working: `${parts.join('; ')}${shiftNote}`, carries: carries.length ? carries.join(', ') : 'none', partial: group(shifted) });
  }
  const sum = partials.reduce((s, x) => s + x, 0n);
  if (partials.length > 1) rows.push({ step: 'Add the partial products', working: partials.map((p) => group(p)).join(' + '), carries: '', partial: group(sum) });
  const neg = (A.n < 0n) !== (B.n < 0n) && sum !== 0n;
  const places = -A.e - B.e;
  const product = alDecText(neg ? -sum : sum, -places, { grouping: true });
  if (places > 0) rows.push({ step: 'Place the decimal point', working: `${-A.e} + ${-B.e} = ${places} decimal place${places === 1 ? '' : 's'} in the answer, counted from the right`, carries: '', partial: alDecText(sum, -places, { grouping: true }) });
  if (neg) rows.push({ step: 'Sign', working: 'One factor is negative, so the product is negative', carries: '', partial: product });
  const aT = alDecText(A.n, A.e, { grouping: true }); const bT = alDecText(B.n, B.e, { grouping: true });
  const check = B.n === 0n ? 'Anything times 0 is 0' : `${product} / ${par(bT)} = ${aT}, the first number, so the product is right`;
  const nines = `Digit sums: ${aT} gives ${digitalRoot(A.n)}, ${bT} gives ${digitalRoot(B.n)}; ${digitalRoot(A.n)} x ${digitalRoot(B.n)} gives ${digitalRoot(BigInt(digitalRoot(A.n) * digitalRoot(B.n)))}, the same as ${product} (${digitalRoot(sum)})`;
  const est = (x) => {
    if (x.n === 0n) return { n: 0n, e: 0 };
    const len = babs(x.n).toString().length;
    return roundAt(x.n, x.e, len - 1 + x.e, 'halfUp');
  };
  const ea = est(A); const eb = est(B);
  const estimate = `${decShort(ea.n, ea.e)} x ${par(decShort(eb.n, eb.e))} = ${decShort(ea.n * eb.n, ea.e + eb.e)}, close to ${product}`;
  return {
    values: { product, expression: `${aT} x ${par(bT)}`, decimals: places, partials: partials.length, check, nines, estimate, rows },
    assumptions: [
      'The top number is multiplied by each digit of the bottom number, starting from the ones digit.',
      'With decimals, the digits are multiplied as whole numbers and the point is placed at the end.',
    ],
  };
}

// ---- 8. Expanded form ----------------------------------------------------------------

const DIGIT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

export function alExpanded({ number, style = 'us' }) {
  const x = alParseDec(textIn(number, 'number', 60), 'number', { maxDigits: 24 });
  pick(style, ['us', 'uk'], 'style');
  let { n, e } = x;
  if (e > 0) { n *= pow10(e); e = 0; }
  while (e < 0 && n % 10n === 0n && n !== 0n) { n /= 10n; e += 1; }
  if (n === 0n) e = 0;
  const s = babs(n).toString().padStart(-e + 1, '0');
  const intStr = e < 0 ? s.slice(0, e) : s;
  const fracStr = e < 0 ? s.slice(e) : '';
  if (intStr.replace(/^0+/, '').length > 15) throw err('above_max', 'number');
  if (fracStr.length > 9) throw err('too_long', 'number');
  const uk = style === 'uk';
  const items = [];
  for (let i = 0; i < intStr.length; i++) items.push({ d: Number(intStr[i]), p: intStr.length - 1 - i });
  for (let j = 0; j < fracStr.length; j++) items.push({ d: Number(fracStr[j]), p: -(j + 1) });
  const valueText = (d, p) => (d === 0 ? '0' : p >= 0 ? group(String(d) + '0'.repeat(p)) : `0.${'0'.repeat(-p - 1)}${d}`);
  const unitText = (p) => (p >= 0 ? group(`1${'0'.repeat(p)}`) : `0.${'0'.repeat(-p - 1)}1`);
  const nz = items.filter((it) => it.d !== 0);
  const wrap = (t) => (!x.neg ? t : nz.length > 1 ? `-(${t})` : `-${t}`);
  const zero = !nz.length;
  const expanded = zero ? '0' : wrap(nz.map((it) => valueText(it.d, it.p)).join(' + '));
  const multiplied = zero ? '0' : wrap(nz.map((it) => `${it.d} x ${unitText(it.p)}`).join(' + '));
  const fractions = zero || !fracStr ? null : wrap(nz.map((it) => (it.p >= 0 ? `${it.d} x ${unitText(it.p)}` : `${it.d} x (1/${group(`1${'0'.repeat(-it.p)}`)})`)).join(' + '));
  const powers = zero ? '0' : wrap(nz.map((it) => `${it.d} x 10^${it.p}`).join(' + '));
  const intWords = nbIntegerWords(BigInt(intStr || '0'), uk);
  const fracVal = fracStr ? BigInt(fracStr) : 0n;
  // US school style: "and" stands for the point (five and twenty-seven
  // hundredths); British style reads the decimals digit by digit after "point".
  let words;
  if (uk) words = intWords + (fracStr ? ` point ${Array.from(fracStr, (ch) => DIGIT_WORDS[ch]).join(' ')}` : '');
  else {
    const fracWords = fracVal ? `${nbIntegerWords(fracVal, false)} ${fracVal === 1n ? singular(alPlace(-fracStr.length)) : alPlace(-fracStr.length)}` : '';
    words = intStr.replace(/^0+/, '') ? intWords + (fracWords ? ` and ${fracWords}` : '') : fracWords || 'zero';
  }
  if (x.neg) words = `negative ${words}`;
  const rows = items.map((it) => ({
    digit: String(it.d), place: alPlace(it.p), value: valueText(it.d, it.p),
    words: it.d === 0 ? 'zero' : it.p >= 0 ? nbIntegerWords(BigInt(it.d) * pow10(it.p), uk) : `${DIGIT_WORDS[it.d]} ${it.d === 1 ? singular(alPlace(it.p)) : alPlace(it.p)}`,
  }));
  const standard = (x.neg ? '-' : '') + group(intStr.replace(/^0+(?=\d)/, '') || '0') + (fracStr ? `.${fracStr}` : '');
  return {
    values: { expanded, multiplied, fractions, powers, words, standard, digitCount: items.length, rows },
    assumptions: [
      'Zero digits hold their place but add nothing, so they are left out of the expanded form.',
      'Word form in the US style uses "and" only for the decimal point; the British style puts "and" before the tens and reads decimals after "point".',
    ],
  };
}

// ---- 9. Matrices ---------------------------------------------------------------------

function parseEntry(t, field) {
  const m = t.match(/^([+-]?\d*\.?\d+)(?:\/([+-]?\d*\.?\d+))?$/);
  if (!m) throw err('not_a_number', field);
  if (m[0].replace(/[^0-9]/g, '').length > 24) throw err('too_long', field);
  const num = maFromNum(Number(m[1]));
  if (m[2] === undefined) return num;
  const den = maFromNum(Number(m[2]));
  if (qzero(den)) throw err('division_by_zero', field);
  return qdiv(num, den);
}
export function alParseMatrix(text, field) {
  const s = textIn(text, field, 300).replace(DASHES_IN, '-').replace(/[[\]{}()]/g, ' ').replace(/\|/g, ';');
  const rows = s.split(';').map((r) => r.trim()).filter(Boolean);
  if (!rows.length) throw err('required', field);
  if (rows.length > 4) throw err('too_many_items', field);
  const M = rows.map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => parseEntry(t, field)));
  if (M[0].length > 4) throw err('too_many_items', field);
  if (M.some((r) => r.length !== M[0].length)) throw err('matrix_shape', field);
  return M;
}
const mText = (M) => `[${M.map((r) => r.map(qtext).join(', ')).join('; ')}]`;
const mDec = (M) => `[${M.map((r) => r.map((q) => maFmt(qnum(q))).join(', ')).join('; ')}]`;
const dims = (M) => `${M.length} x ${M[0].length}`;
const qp = (q) => par(qtext(q));
// A factor in a row operation: fractions in brackets, 1 left out.
const qf = (q) => (q.n === 1n && q.d === 1n ? '' : `${q.d === 1n ? qtext(q) : `(${qtext(q)})`} x `);
const I = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => qint(i === j ? 1 : 0)));
function det(M) {
  const n = M.length;
  if (n === 1) return M[0][0];
  if (n === 2) return qsub(qmul(M[0][0], M[1][1]), qmul(M[0][1], M[1][0]));
  let s = qint(0);
  for (let j = 0; j < n; j++) {
    if (qzero(M[0][j])) continue;
    const t = qmul(M[0][j], det(minor(M, 0, j)));
    s = j % 2 ? qsub(s, t) : qadd(s, t);
  }
  return s;
}
const minor = (M, r, c) => M.filter((_, i) => i !== r).map((row) => row.filter((_, j) => j !== c));
// Row reduction with exact fractions: to echelon form (det) or to reduced
// echelon form (rank, inverse on [A | I]). Returns the operations as text.
function reduce(M0, { reduced = false, cols = M0[0].length } = {}) {
  const M = M0.map((r) => r.slice());
  const ops = [];
  let sign = 1; let row = 0; const pivots = [];
  for (let c = 0; c < cols && row < M.length; c++) {
    let pr = row;
    while (pr < M.length && qzero(M[pr][c])) pr++;
    if (pr === M.length) continue;
    if (pr !== row) { [M[pr], M[row]] = [M[row], M[pr]]; sign = -sign; ops.push(`Swap R${row + 1} and R${pr + 1}`); }
    if (reduced && !(M[row][c].n === 1n && M[row][c].d === 1n)) {
      const piv = M[row][c];
      M[row] = M[row].map((v) => qdiv(v, piv));
      ops.push(`R${row + 1} = R${row + 1} / ${piv.d === 1n ? qp(piv) : `(${qtext(piv)})`}`);
    }
    for (let r = reduced ? 0 : row + 1; r < M.length; r++) {
      if (r === row || qzero(M[r][c])) continue;
      const f = qdiv(M[r][c], M[row][c]);
      M[r] = M[r].map((v, j) => qsub(v, qmul(f, M[row][j])));
      ops.push(`R${r + 1} = R${r + 1} ${f.n < 0n ? '+' : '-'} ${qf({ n: babs(f.n), d: f.d })}R${row + 1}`);
    }
    pivots.push(c); row++;
  }
  return { M, ops, sign, pivots };
}

export function alMatrix({ op = 'det', a, b = '', k = 2 }) {
  pick(op, ['det', 'inverse', 'transpose', 'rank', 'add', 'subtract', 'multiply', 'scalar'], 'op');
  const A = alParseMatrix(a, 'a');
  const n = A.length; const square = n === A[0].length;
  const rows = [{ step: 'Matrix A', working: `${mText(A)}, ${dims(A)}` }];
  let R = null; let headline; let check = null; let detA = square ? det(A) : null;
  if ((op === 'det' || op === 'inverse') && !square) throw err('matrix_shape', 'op');
  if (op === 'det') {
    if (n === 1) rows.push({ step: 'A 1 x 1 matrix', working: `det = ${qtext(A[0][0])}` });
    else if (n === 2) rows.push({ step: 'det = ad - bc', working: `${qp(A[0][0])} x ${qp(A[1][1])} - ${qp(A[0][1])} x ${qp(A[1][0])} = ${qtext(detA)}` });
    else if (n === 3) {
      const terms = [];
      for (let j = 0; j < 3; j++) {
        const mi = minor(A, 0, j); const md = det(mi);
        const term = j % 2 ? qneg(qmul(A[0][j], md)) : qmul(A[0][j], md);
        rows.push({ step: `Cofactor of a1${j + 1}`, working: `${j % 2 ? '-' : '+'}${qp(A[0][j])} x det${mText(mi)} = ${j % 2 ? '-' : '+'}${qp(A[0][j])} x ${qp(md)} = ${qtext(term)}` });
        terms.push(`${j % 2 ? '-' : '+'} ${qtext(qmul(A[0][j], md))}`.replace('+ -', '- ').replace('- -', '+ '));
      }
      rows.push({ step: 'Add the cofactor terms', working: `${terms.join(' ').replace(/^\+ /, '').replace(/^- /, '-')} = ${qtext(detA)}` });
    } else {
      const { M, ops, sign } = reduce(A);
      for (const o of ops) rows.push({ step: 'Row operation', working: o });
      rows.push({ step: 'Upper triangular form', working: mText(M) });
      rows.push({ step: 'Product of the diagonal', working: `${sign < 0 ? '-' : ''}${M.map((r, i) => qp(r[i])).join(' x ')} = ${qtext(detA)}${sign < 0 ? ' (an odd number of row swaps flips the sign)' : ''}` });
    }
    headline = `det(A) = ${qtext(detA)}`;
  } else if (op === 'inverse') {
    if (qzero(detA)) throw err('division_by_zero', 'a');
    rows.push({ step: 'Determinant', working: `det(A) = ${qtext(detA)}, not zero, so A has an inverse` });
    if (n === 1) R = [[qdiv(qint(1), A[0][0])]];
    else if (n === 2) {
      const adj = [[A[1][1], qneg(A[0][1])], [qneg(A[1][0]), A[0][0]]];
      rows.push({ step: 'Swap a and d, change the signs of b and c', working: mText(adj) });
      R = adj.map((r) => r.map((v) => qdiv(v, detA)));
      rows.push({ step: `Divide by det(A) = ${qtext(detA)}`, working: mText(R) });
    } else {
      const aug = A.map((r, i) => [...r, ...I(n)[i]]);
      const { M, ops } = reduce(aug, { reduced: true, cols: n });
      rows.push({ step: 'Write [A | I] and row reduce', working: 'Gauss-Jordan elimination with exact fractions' });
      for (const o of ops) rows.push({ step: 'Row operation', working: o });
      R = M.map((r) => r.slice(n));
    }
    const prod = A.map((r) => R[0].map((_, j) => r.reduce((s, v, t) => qadd(s, qmul(v, R[t][j])), qint(0))));
    check = prod.every((r, i) => r.every((v, j) => v.n === (i === j ? 1n : 0n) && v.d === 1n)) ? 'A x A^-1 = I, checked exactly' : 'Check failed';
    headline = mText(R);
  } else if (op === 'transpose') {
    R = A[0].map((_, j) => A.map((r) => r[j]));
    rows.push({ step: 'Rows become columns', working: `row i of A is column i of the transpose, ${dims(R)}` });
    headline = mText(R);
  } else if (op === 'rank') {
    const { M, ops, pivots } = reduce(A, { reduced: true });
    for (const o of ops) rows.push({ step: 'Row operation', working: o });
    rows.push({ step: 'Reduced row echelon form', working: mText(M) });
    rows.push({ step: 'Count the pivots', working: `${pivots.length} non zero row${pivots.length === 1 ? '' : 's'}` });
    R = M;
    headline = `rank(A) = ${pivots.length}`;
  } else if (op === 'scalar') {
    if (typeof k !== 'number' || !Number.isFinite(k)) throw err('required', 'k');
    if (Math.abs(k) > 1e6) throw err(k > 0 ? 'above_max' : 'below_min', 'k');
    const K = maFromNum(k);
    R = A.map((r) => r.map((v) => qmul(K, v)));
    rows.push({ step: `Multiply every entry by ${qtext(K)}`, working: `for example ${qtext(K)} x ${qp(A[0][0])} = ${qtext(R[0][0])}` });
    headline = mText(R);
  } else {
    const B = alParseMatrix(b, 'b');
    rows.push({ step: 'Matrix B', working: `${mText(B)}, ${dims(B)}` });
    if (op === 'multiply') {
      if (A[0].length !== B.length) throw err('matrix_shape', 'b');
      R = A.map((r) => B[0].map((_, j) => r.reduce((s, v, t) => qadd(s, qmul(v, B[t][j])), qint(0))));
      R.forEach((r, i) => r.forEach((v, j) => rows.push({ step: `Entry (${i + 1}, ${j + 1})`, working: `${A[i].map((x, t) => `${qp(x)} x ${qp(B[t][j])}`).join(' + ')} = ${qtext(v)}` })));
    } else {
      if (A.length !== B.length || A[0].length !== B[0].length) throw err('matrix_shape', 'b');
      const f = op === 'add' ? qadd : qsub;
      R = A.map((r, i) => r.map((v, j) => f(v, B[i][j])));
      rows.push({ step: op === 'add' ? 'Add matching entries' : 'Subtract matching entries', working: `for example ${qp(A[0][0])} ${op === 'add' ? '+' : '-'} ${qp(B[0][0])} = ${qtext(R[0][0])}` });
    }
    headline = mText(R);
  }
  const rowStat = (i) => (R && R[i] ? R[i].map(qtext).join(', ') : null);
  const anyFrac = R && R.some((r) => r.some((v) => v.d !== 1n));
  return {
    values: {
      headline, size: R ? dims(R) : dims(A), row1: rowStat(0), row2: rowStat(1), row3: rowStat(2), row4: rowStat(3),
      decimal: anyFrac ? mDec(R) : null, det: detA && op !== 'det' ? qtext(detA) : null,
      trace: square ? qtext(A.reduce((s, r, i) => qadd(s, r[i]), qint(0))) : null, check, rows,
    },
    assumptions: [
      'Entries are read exactly, including fractions such as 1/3, so results are exact fractions.',
      'Matrices up to 4 x 4; rows are separated by semicolons and entries by spaces or commas.',
    ],
  };
}

// ---- 10. Cubic equations ---------------------------------------------------------------

const COEF = { min: -1e6, max: 1e6 };
const sup = { 2: '²', 3: '³' };
function polyText(cs, v = 'x') {
  const deg = cs.length - 1;
  const parts = [];
  cs.forEach((c, i) => {
    if (qzero(c)) return;
    const p = deg - i;
    const abs = qtext({ n: babs(c.n), d: c.d });
    const coef = p > 0 && abs === '1' ? '' : p > 0 && c.d !== 1n ? `(${abs})` : abs;
    const term = `${coef}${p > 0 ? v : ''}${p > 1 ? sup[p] : ''}`;
    parts.push(parts.length ? `${c.n < 0n ? '-' : '+'} ${term}` : `${c.n < 0n ? '-' : ''}${term}`);
  });
  return parts.length ? parts.join(' ') : '0';
}
const factorText = (r, mult = 1) => {
  const base = qzero(r) ? 'x' : `(x ${r.n > 0n ? '-' : '+'} ${maShowQ({ n: babs(r.n), d: r.d })})`;
  return mult === 1 ? base : `${base}${sup[mult]}`;
};
// a(x - p1/q1)(x - p2/q2)... written with whole numbers: c(q1x - p1)(q2x - p2)...
function factoredRational(A, roots) {
  let c = A;
  const parts = roots.map(({ q: r, mult }) => {
    for (let k = 0; k < mult; k++) c = qdiv(c, Q(r.d));
    const qx = r.d === 1n ? 'x' : `${r.d}x`;
    const base = qzero(r) ? 'x' : `(${qx} ${r.n > 0n ? '-' : '+'} ${babs(r.n)})`;
    return mult === 1 ? base : `${base}${sup[mult]}`;
  });
  const lc = qtext(c) === '1' ? '' : qtext(c) === '-1' ? '-' : maShowQ(c);
  return `${lc}${parts.join('')} = 0`;
}
const divisors = (N) => {
  const out = [];
  for (let k = 1n; k * k <= N; k++) if (N % k === 0n) { out.push(k); if (k * k !== N) out.push(N / k); }
  return out.sort((x, y) => (x < y ? -1 : 1));
};

// All three roots of x³ + Bx² + Cx + D as [re, im] pairs, by the
// Durand-Kerner iteration, which stays accurate when the roots differ widely
// in size (where the closed formulas lose digits to cancellation).
const cmul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
const cdiv = (p, q) => { const den = q[0] * q[0] + q[1] * q[1]; return [(p[0] * q[0] + p[1] * q[1]) / den, (p[1] * q[0] - p[0] * q[1]) / den]; };
function cubicRoots(B, C, D) {
  const R = 2 * Math.max(Math.abs(B), Math.sqrt(Math.abs(C)), Math.cbrt(Math.abs(D) / 2), 1e-3);
  let z = [[R, 0], [0.4 * R, 0.9 * R], [-0.65 * R, 0.72 * R]];
  const f = (x) => { let r = [x[0] + B, x[1]]; r = cmul(r, x); r[0] += C; r = cmul(r, x); r[0] += D; return r; };
  for (let it = 0; it < 2000; it++) {
    let delta = 0;
    for (let i = 0; i < 3; i++) {
      let den = [1, 0];
      for (let j = 0; j < 3; j++) if (j !== i) den = cmul(den, [z[i][0] - z[j][0], z[i][1] - z[j][1]]);
      if (den[0] === 0 && den[1] === 0) den = [1e-300, 0];
      const step = cdiv(f(z[i]), den);
      z[i] = [z[i][0] - step[0], z[i][1] - step[1]];
      delta = Math.max(delta, Math.hypot(step[0], step[1]) / Math.max(1e-300, Math.hypot(z[i][0], z[i][1])));
    }
    if (delta < 1e-16) break;
  }
  return z;
}

export function alCubic({ a, b, c, d }) {
  need(a, 'a', COEF); need(b, 'b', COEF); need(c, 'c', COEF); need(d, 'd', COEF);
  if (a === 0) {
    let v;
    try { v = maQuadratic({ a: b, b: c, c: d }).values; } catch (e) {
      throw err(e.code, { a: 'b', b: 'c', c: 'd' }[e.field] || e.field);
    }
    return {
      values: {
        roots: v.roots, nature: `a = 0, so the equation is quadratic. ${v.nature}`, discriminant: v.discriminant ? `${v.discriminant} (b² - 4ac of the quadratic)` : null,
        exact: v.exact, factored: v.factored ? `${v.factored} = 0` : null, rational: null, depressed: null, method: 'Quadratic formula (a = 0)',
        sum: v.sum, product: v.product, rows: [{ step: 'a = 0', working: 'There is no x³ term: the equation is solved as bx² + cx + d = 0' }, ...v.rows],
      },
      assumptions: ['With a = 0 the equation is solved as a quadratic, or as a linear one when b is also 0.'],
    };
  }
  const [A, B, C, D] = [a, b, c, d].map(maFromNum);
  const eq = `${polyText([A, B, C, D])} = 0`;
  const rows = [{ step: 'The equation', working: `${eq}, so a = ${maFmt(a)}, b = ${maFmt(b)}, c = ${maFmt(c)}, d = ${maFmt(d)}` }];
  // Discriminant and depressed cubic, exact.
  const q18 = qint(18); const q4 = qint(4); const q27 = qint(27);
  const Disc = [qmul(q18, qmul(qmul(A, B), qmul(C, D))), qneg(qmul(q4, qmul(qmul(B, qmul(B, B)), D))), qmul(qmul(B, B), qmul(C, C)), qneg(qmul(q4, qmul(A, qmul(C, qmul(C, C))))), qneg(qmul(q27, qmul(qmul(A, A), qmul(D, D))))].reduce(qadd, qint(0));
  const P = qdiv(qsub(qmul(qint(3), qmul(A, C)), qmul(B, B)), qmul(qint(3), qmul(A, A)));
  const Qd = qdiv(qadd(qsub(qmul(qint(2), qmul(B, qmul(B, B))), qmul(qint(9), qmul(A, qmul(B, C)))), qmul(q27, qmul(qmul(A, A), D))), qmul(q27, qmul(A, qmul(A, A))));
  const sgn = Disc.n > 0n ? 1 : Disc.n < 0n ? -1 : 0;
  rows.push({ step: 'Discriminant Δ = 18abcd - 4b³d + b²c² - 4ac³ - 27a²d²', working: `Δ = ${maShowQ(Disc)}: ${sgn > 0 ? 'positive, three different real roots' : sgn < 0 ? 'negative, one real root and two complex roots' : 'zero, a repeated root'}` });
  const shift = qdiv(qneg(B), qmul(qint(3), A));
  const depressed = `${polyText([qint(1), qint(0), P, Qd], 't')} = 0, with x = t${qzero(shift) ? '' : ` ${shift.n < 0n ? '-' : '+'} ${maShowQ({ n: babs(shift.n), d: shift.d })}`}`;
  rows.push({ step: 'Depressed cubic: x = t - b/3a', working: `p = (3ac - b²)/3a² = ${maShowQ(P)}, q = (2b³ - 9abc + 27a²d)/27a³ = ${maShowQ(Qd)}` });
  // Whole number coefficients for the rational root test.
  const L = [A, B, C, D].reduce((m, x) => lcmBig(m, x.d), 1n);
  let Z = [A, B, C, D].map((x) => (x.n * L) / x.d);
  const G = Z.reduce((g, x) => maGcdBig(g, x), 0n) || 1n;
  Z = Z.map((x) => x / G);
  const isRoot = (p, q) => Z[0] * p * p * p + Z[1] * p * p * q + Z[2] * p * q * q + Z[3] * q * q * q === 0n;
  const [an, bn, cn, dn] = [a, b, c, d];
  const f = (x) => ((an * x + bn) * x + cn) * x + dn;
  const fp = (x) => (3 * an * x + 2 * bn) * x + cn;
  const polish = (x) => { for (let i = 0; i < 3; i++) { const dv = fp(x); if (Math.abs(dv) < 1e-300) break; const nx = x - f(x) / dv; if (!Number.isFinite(nx)) break; x = nx; } return x; };
  let real = []; let complex = null; let method;
  const pn = qnum(P); const qn = qnum(Qd); const sn = qnum(shift);
  if (sgn === 0) {
    if (qzero(P)) { real = [{ q: shift, mult: 3 }]; method = 'Triple root x = -b/3a (Δ = 0 and p = 0)'; rows.push({ step: 'Triple root', working: `x = -b/3a = ${maShowQ(shift)}` }); } else {
      const den = qsub(qmul(B, B), qmul(qint(3), qmul(A, C)));
      const dbl = qdiv(qsub(qmul(qint(9), qmul(A, D)), qmul(B, C)), qmul(qint(2), den));
      const sim = qdiv(qsub(qsub(qmul(q4, qmul(A, qmul(B, C))), qmul(qint(9), qmul(qmul(A, A), D))), qmul(B, qmul(B, B))), qmul(A, den));
      real = [{ q: dbl, mult: 2 }, { q: sim, mult: 1 }];
      method = 'Repeated root formulas (Δ = 0)';
      rows.push({ step: 'Double root (9ad - bc) / 2(b² - 3ac)', working: `x = ${maShowQ(dbl)}` });
      rows.push({ step: 'Simple root (4abc - 9a²d - b³) / a(b² - 3ac)', working: `x = ${maShowQ(sim)}` });
    }
  } else if (sgn > 0) {
    const m = 2 * Math.sqrt(-pn / 3);
    const arg = Math.max(-1, Math.min(1, ((3 * qn) / (2 * pn)) * Math.sqrt(-3 / pn)));
    const th = Math.acos(arg) / 3;
    const z = cubicRoots(bn / an, cn / an, dn / an);
    real = z.map((r) => ({ v: polish(r[0]), mult: 1 }));
    method = 'Trigonometric method (three real roots)';
    rows.push({ step: 't = 2√(-p/3) cos(θ - 2πk/3), k = 0, 1, 2', working: `2√(-p/3) = ${maFmt(m)}, θ = (1/3) arccos((3q/2p)√(-3/p)) = ${maFmt(th)} rad` });
  } else {
    const s0 = -qn / 2; const rt = Math.sqrt(Math.max(0, (qn * qn) / 4 + (pn * pn * pn) / 27));
    const u = Math.cbrt(s0 + (s0 >= 0 ? rt : -rt));
    const v = u !== 0 ? -pn / (3 * u) : Math.cbrt(s0 - rt);
    const z = cubicRoots(bn / an, cn / an, dn / an).sort((x, y) => Math.abs(x[1]) - Math.abs(y[1]));
    real = [{ v: polish(z[0][0]), mult: 1 }];
    complex = { re: (z[1][0] + z[2][0]) / 2, im: (Math.abs(z[1][1]) + Math.abs(z[2][1])) / 2 };
    method = "Cardano's formula (one real root)";
    rows.push({ step: 'Cardano: t = ∛(-q/2 + √(q²/4 + p³/27)) + ∛(-q/2 - √(q²/4 + p³/27))', working: `the cube roots are ${maFmt(u)} and ${maFmt(v)}, so t = ${maFmt(u + v)}` });
  }
  // Rational root test on whole number coefficients.
  const lead = babs(Z[0]); const cst = babs(Z[3]);
  const canDivide = lead <= 10n ** 12n;
  for (const r of real) {
    if (r.q || !canDivide) continue;
    if (Math.abs(r.v) < 1e-9 && Z[3] === 0n) { r.q = qint(0); continue; }
    for (const qd of divisors(lead)) {
      const pnum = BigInt(Math.round(r.v * Number(qd)));
      if (pnum !== 0n && Math.abs(Number(pnum) / Number(qd) - r.v) <= 1e-6 * Math.max(1, Math.abs(r.v)) && isRoot(pnum, qd)) { r.q = Q(pnum, qd); break; }
    }
  }
  let candText;
  if (Z[3] === 0n) candText = 'd = 0, so x = 0 is a root';
  else if (cst <= 10n ** 6n && lead <= 10n ** 6n) {
    const ps = divisors(cst); const qs = divisors(lead);
    const set = new Map();
    for (const p of ps) for (const q of qs) { const r = Q(p, q); set.set(qtext(r), r); }
    const list = [...set.values()].sort((x, y) => qnum(x) - qnum(y));
    candText = list.length <= 24 ? `±p/q with p dividing ${cst} and q dividing ${lead}: ${list.map((r) => `±${qtext(r)}`).join(', ')}` : `±p/q with p dividing ${cst} and q dividing ${lead}: ${list.length * 2} candidates`;
  } else candText = 'the whole number coefficients are too large to list every candidate; each real root is tested directly';
  const rat = real.filter((r) => r.q).sort((x, y) => qnum(x.q) - qnum(y.q)).map((r) => maShowQ(r.q));
  rows.push({ step: 'Rational root test', working: `${candText}. ${rat.length ? `Rational root${rat.length > 1 ? 's' : ''} found: ${[...new Set(rat)].join(', ')}` : 'No candidate is a root, so there is no rational root'}` });
  // Exact form through the quadratic left after dividing out a rational root.
  let exact = null; let factored = null;
  const firstRat = real.find((r) => r.q);
  if (firstRat && (sgn !== 0)) {
    const r = firstRat.q;
    const B2 = qadd(B, qmul(A, r)); const C2 = qadd(C, qmul(B2, r));
    const quad = [A, B2, C2];
    rows.push({ step: `Divide by ${factorText(r)}`, working: `${polyText([A, B, C, D])} = ${factorText(r)}(${polyText(quad)})` });
    const Lq = quad.reduce((m, x) => lcmBig(m, x.d), 1n);
    let Zq = quad.map((x) => (x.n * Lq) / x.d);
    const Gq = Zq.reduce((g, x) => maGcdBig(g, x), 0n) || 1n;
    Zq = Zq.map((x) => x / Gq);
    if (Zq.every((z) => babs(z) <= 1000000n)) {
      const qv = maQuadratic({ a: Number(Zq[0]), b: Number(Zq[1]), c: Number(Zq[2]) }).values;
      rows.push({ step: 'Solve the quadratic factor', working: qv.exact || qv.roots });
      if (qv.exact) exact = `x = ${maShowQ(r)} or ${qv.exact}`;
    }
    const allRat = real.length === 3 && real.every((x) => x.q);
    if (allRat) exact = null;
    const lc = qtext(A) === '1' ? '' : qtext(A) === '-1' ? '-' : maShowQ(A);
    factored = allRat ? factoredRational(A, real.slice().sort((x, y) => qnum(x.q) - qnum(y.q))) : `${lc}${factorText(r)}(${polyText(quad.map((x) => qdiv(x, A)))}) = 0`;
    // Complex roots from the quadratic factor: no rounding noise in the real part.
    if (complex) {
      const a2 = qnum(A); const b2 = qnum(B2); const c2 = qnum(C2);
      complex = { re: -b2 / (2 * a2), im: Math.sqrt(4 * a2 * c2 - b2 * b2) / Math.abs(2 * a2) };
    }
  } else if (sgn === 0) factored = factoredRational(A, real);
  // Roots text.
  const sorted = real.slice().sort((x, y) => (x.q ? qnum(x.q) : x.v) - (y.q ? qnum(y.q) : y.v));
  const parts = sorted.map((x) => (x.q ? `x = ${maShowQ(x.q)}${x.mult === 2 ? ' (double root)' : x.mult === 3 ? ' (triple root)' : ''}` : `x ≈ ${maFmt(x.v)}`));
  if (complex) {
    const im = maFmt(complex.im); const re = maFmt(complex.re);
    const reT = re === '0' ? '' : `${re} `;
    parts.push(`x ≈ ${reT}${reT ? '+ ' : ''}${im}i`, `x ≈ ${reT}${reT ? '- ' : '-'}${im}i`);
  }
  const roots = joinOr(parts);
  rows.push({ step: 'Roots', working: roots });
  rows.push({ step: 'Check with Vieta', working: `sum of the roots = -b/a = ${maShowQ(qdiv(qneg(B), A))}, product = -d/a = ${maShowQ(qdiv(qneg(D), A))}` });
  return {
    values: {
      roots, nature: sgn > 0 ? 'Three different real roots (Δ > 0)' : sgn < 0 ? 'One real root and two complex conjugate roots (Δ < 0)' : (qzero(P) ? 'One real root of multiplicity three (Δ = 0)' : 'A double real root and a simple real root (Δ = 0)'),
      discriminant: maShowQ(Disc), exact, factored, rational: rat.length ? [...new Set(rat)].join(', ') : 'None', depressed, method,
      sum: maShowQ(qdiv(qneg(B), A)), product: maShowQ(qdiv(qneg(D), A)), rows,
    },
    assumptions: [
      'Coefficients are read exactly as typed, so the discriminant and any rational roots are exact.',
      'Irrational and complex roots are rounded to 6 decimal places.',
    ],
  };
}

export const ENGINES = {
  EVERYDAY: { alScientific, alLog, alTrig, alRound, alSigFigs, alBigNumber, alLongMult, alExpanded, alMatrix, alCubic },
};
