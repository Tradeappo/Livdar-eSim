// Family opendata: decoder of the frost date calculator's packed stations and
// ZIP code areas (frost-data.js, written by scripts/tools-engine/frost-normals.mjs
// with the same model functions; it checks that every value reads back). The
// data travels in tool.snapshot.packed, so only the tool page downloads it.
// Coding: the LZMA adaptive binary range coder (11 bit probabilities moving
// 1/32 of the way to each bit), as text of 85 ASCII characters, 5 for 4 bytes,
// line breaks ignored; numbers as exponential Golomb codes with a probability
// per bit; names letter by letter in the context of the letter before.

// '!' to '~' without the 9 characters that a JavaScript, JSON or HTML string
// would escape or that could read as a "key: value" pair.
export const PACK_ALPHABET = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter((c) => !'"$&\':<>\\`'.includes(c)).join('');

export function textToBytes(text) {
  const value = new Int16Array(128).fill(-1);
  for (let i = 0; i < PACK_ALPHABET.length; i++) value[PACK_ALPHABET.charCodeAt(i)] = i;
  const out = [];
  let n = 0, k = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    const v = c < 128 ? value[c] : -1;
    if (v < 0) continue;
    n = n * 85 + v;
    if (++k === 5) { out.push(Math.floor(n / 16777216), Math.floor(n / 65536) % 256, Math.floor(n / 256) % 256, n % 256); n = 0; k = 0; }
  }
  return Uint8Array.from(out);
}

// bit(probs, i): the next bit, coded with probability probs[i] (of a zero, in
// 1/2048), which then moves.
export function rangeDecoder(bytes) {
  let pos = 0, range = 0xFFFFFFFF, code = 0;
  const next = () => (pos < bytes.length ? bytes[pos++] : 0);
  for (let i = 0; i < 5; i++) code = ((code * 256) % 4294967296) + next();
  return (probs, i) => {
    const p = probs[i];
    const bound = (range >>> 11) * p;
    let b;
    if (code < bound) { range = bound; probs[i] = p + ((2048 - p) >> 5); b = 0; }
    else { code -= bound; range -= bound; probs[i] = p - (p >> 5); b = 1; }
    while (range < 16777216) { range *= 256; code = code * 256 + next(); }
    return b;
  };
}

export const intModel = () => ({ pre: new Uint16Array(32).fill(1024), suf: new Uint16Array(1024).fill(1024), sign: new Uint16Array(1).fill(1024) });

// The model functions code with bit(probs, i, b): the encoder writes b, the
// decoder ignores b and reads; both return the bit. v >= 0 as the exponential
// Golomb code of v + 1: its length n in unary, then its n bits after the first.
export function codeUint(bit, m, v = 0) {
  const w = v + 1, len = 31 - Math.clz32(w);
  let n = 0;
  while (n < 24 && bit(m.pre, n, n < len ? 1 : 0)) n++;
  let x = 1;
  for (let j = n - 1; j >= 0; j--) x = x * 2 + bit(m.suf, n * 32 + (n - 1 - j), (w >>> j) & 1);
  return x - 1;
}
export function codeInt(bit, m, v = 0) {
  const mag = codeUint(bit, m, Math.abs(v));
  return mag && bit(m.sign, 0, v < 0 ? 1 : 0) ? -mag : mag;
}
// A symbol of `bits` bits down a binary tree of probabilities (ctx: which tree).
export function codeSymbol(bit, probs, ctx, bits, v = 0) {
  let node = 1;
  for (let j = bits - 1; j >= 0; j--) node = node * 2 + bit(probs, (ctx << bits) + node, (v >> j) & 1);
  return node - (1 << bits);
}

// ---- Freeze dates -------------------------------------------------------------------------------
// Dates as days of a leap year (31 December = 366); differences go round it.
const LEAP = Date.UTC(2000, 0, 1);
export const dayOfYear = (mmdd) => Math.round((Date.UTC(2000, Number(mmdd.slice(0, 2)) - 1, Number(mmdd.slice(3, 5))) - LEAP) / 86400000) + 1;
export const mmddOf = (day) => new Date(LEAP + (day - 1) * 86400000).toISOString().slice(5, 10);
export const circ = (d) => ((((d + 183) % 366) + 366) % 366) - 183;
export const wrap = (d) => ((((d - 1) % 366) + 366) % 366) + 1;
const half = (x) => Math.floor((7 * x + 5) / 10);
export const FROST_PROBS = ['10', '50', '90'];
// A station's 18 numbers as residuals: the median 32°F dates from the station
// before, the other dates from them, the season lengths from the dates.
export const FROST_RESIDUALS = 18;
const START = { ls3250: 100, ff3250: 290 };

// days: { ls3210, ls3250, ls3290, ff3210, ..., gs2890 } -> 18 residuals.
export function frostResiduals(days, prev = START) {
  const d = days, o = (a, b) => circ(d[a] - d[b]);
  const ol10 = o('ls3210', 'ls3250'), ol90 = o('ls3290', 'ls3250'), of10 = o('ff3210', 'ff3250'), of90 = o('ff3290', 'ff3250');
  const r = [
    circ(d.ls3250 - prev.ls3250), circ(d.ff3250 - prev.ff3250),
    ol10, ol90 + ol10, of10, of90 + of10,
    o('ls2850', 'ls3250'), o('ff2850', 'ff3250'),
    o('ls2810', 'ls2850') - ol10, o('ls2890', 'ls2850') - ol90, o('ff2810', 'ff2850') - of10, o('ff2890', 'ff2850') - of90,
  ];
  for (const t of ['32', '28']) {
    const span = (((d[`ff${t}50`] - d[`ls${t}50`]) % 366) + 366) % 366;
    const g50 = d[`gs${t}50`];
    r.push(g50 - span, d[`gs${t}10`] - g50 - half(o(`ls${t}50`, `ls${t}90`) + o(`ff${t}90`, `ff${t}50`)), d[`gs${t}90`] - g50 + half(o(`ls${t}10`, `ls${t}50`) + o(`ff${t}50`, `ff${t}10`)));
  }
  return r;
}

// The inverse: 18 residuals and the station before -> the days.
export function frostDays(r, prev = START) {
  const d = {};
  d.ls3250 = wrap(prev.ls3250 + r[0]); d.ff3250 = wrap(prev.ff3250 + r[1]);
  const ol10 = r[2], ol90 = r[3] - ol10, of10 = r[4], of90 = r[5] - of10;
  d.ls3210 = wrap(d.ls3250 + ol10); d.ls3290 = wrap(d.ls3250 + ol90);
  d.ff3210 = wrap(d.ff3250 + of10); d.ff3290 = wrap(d.ff3250 + of90);
  d.ls2850 = wrap(d.ls3250 + r[6]); d.ff2850 = wrap(d.ff3250 + r[7]);
  d.ls2810 = wrap(d.ls2850 + r[8] + ol10); d.ls2890 = wrap(d.ls2850 + r[9] + ol90);
  d.ff2810 = wrap(d.ff2850 + r[10] + of10); d.ff2890 = wrap(d.ff2850 + r[11] + of90);
  const o = (a, b) => circ(d[a] - d[b]);
  ['32', '28'].forEach((t, k) => {
    const span = (((d[`ff${t}50`] - d[`ls${t}50`]) % 366) + 366) % 366;
    const g50 = r[12 + 3 * k] + span;
    d[`gs${t}50`] = g50;
    d[`gs${t}10`] = r[13 + 3 * k] + g50 + half(o(`ls${t}50`, `ls${t}90`) + o(`ff${t}90`, `ff${t}50`));
    d[`gs${t}90`] = r[14 + 3 * k] + g50 - half(o(`ls${t}10`, `ls${t}50`) + o(`ff${t}50`, `ff${t}10`));
  });
  return d;
}

export function stationModels(alphabetSize) {
  const bits = Math.max(1, Math.ceil(Math.log2(alphabetSize)));
  return {
    bits, id: intModel(), lat: intModel(), lon: intModel(), elev: intModel(),
    same: new Uint16Array(1).fill(1024), state: new Uint16Array(64).fill(1024),
    name: new Uint16Array(((1 << bits) + 1) << bits).fill(1024),
    r: Array.from({ length: FROST_RESIDUALS }, intModel),
  };
}

// One station's fields in coding order (s: the station to write, or undefined to read).
export function codeStation(bit, M, P, ctx, s) {
  const { alphabet, states, centers, first } = ctx;
  const enc = s !== undefined;
  const num = codeUint(bit, M.id, enc ? (first ? s.num : s.num - P.num) : 0) + (first ? 0 : P.num);
  const same = P.state !== undefined && bit(M.same, 0, enc && s.state === P.state ? 1 : 0);
  const state = same ? P.state : states[codeSymbol(bit, M.state, 0, 6, enc ? states.indexOf(s.state) : 0)];
  let name = '', prevSym = 1 << M.bits;
  for (let i = 0; ; i++) {
    const sym = codeSymbol(bit, M.name, prevSym, M.bits, enc ? (i < s.name.length ? alphabet.indexOf(s.name[i]) + 1 : 0) : 0);
    if (!sym) break;
    name += alphabet[sym - 1];
    prevSym = sym;
  }
  const lat = codeInt(bit, M.lat, enc ? s.lat - P.lat : 0) + P.lat;
  const lon = codeInt(bit, M.lon, enc ? s.lon - P.lon : 0) + P.lon;
  const elev = codeInt(bit, M.elev, enc ? s.elev - P.elev : 0) + P.elev;
  const res = enc ? frostResiduals(s.days, P.days) : null;
  const r = centers.map((c, k) => codeInt(bit, M.r[k], enc ? res[k] - c : 0) + c);
  return { num, state, name, lat, lon, elev, days: frostDays(r, P.days) };
}

const toStation = (prefix, s) => {
  const t = (k) => ({
    lastSpring: Object.fromEntries(FROST_PROBS.map((p) => [p, mmddOf(s.days[`ls${k}${p}`])])),
    firstFall: Object.fromEntries(FROST_PROBS.map((p) => [p, mmddOf(s.days[`ff${k}${p}`])])),
    seasonDays: Object.fromEntries(FROST_PROBS.map((p) => [p, s.days[`gs${k}${p}`]])),
  });
  return { id: `${prefix}${String(s.num).padStart(8, '0')}`, station: `${s.name}, ${s.state} US`, lat: s.lat / 100, lon: s.lon / 100, elevationM: s.elev, t32: t('32'), t28: t('28') };
};

// packed: { groups: [[prefix, count], ...], states, alphabet, centers, text }
// -> stations shaped as in freeze-dates-us.json (to 0.01 degree and 1 metre).
export function decodeStations(packed) {
  const bit = rangeDecoder(textToBytes(packed.text));
  const M = stationModels(packed.alphabet.length + 1);
  const out = [];
  let P = { num: 0, lat: 0, lon: 0, elev: 0, days: START };
  for (const [prefix, count] of packed.groups) {
    for (let i = 0; i < count; i++) {
      const s = codeStation(bit, M, P, { ...packed, first: i === 0 }, undefined);
      out.push(toStation(prefix, s));
      P = s;
    }
  }
  return out;
}

// ZIP code areas in code order: the gap to the code before; at a new 3 digit
// prefix, the move of its mean point; the point from that mean (1/perDegree degree).
export const zipModels = () => ({ gap: intModel(), cLat: intModel(), cLon: intModel(), lat: intModel(), lon: intModel() });
export const ZIP_START = { code: -1, cLat: 0, cLon: 0 };
export function codeZip(bit, M, P, z) {
  const enc = z !== undefined;
  const code = codeUint(bit, M.gap, enc ? z.code - P.code - 1 : 0) + P.code + 1;
  let { cLat, cLon } = P;
  if (Math.floor(code / 100) !== Math.floor(P.code / 100)) {
    cLat = codeInt(bit, M.cLat, enc ? z.cLat - P.cLat : 0) + P.cLat;
    cLon = codeInt(bit, M.cLon, enc ? z.cLon - P.cLon : 0) + P.cLon;
  }
  const lat = codeInt(bit, M.lat, enc ? z.lat - cLat : 0) + cLat;
  const lon = codeInt(bit, M.lon, enc ? z.lon - cLon : 0) + cLon;
  return { code, cLat, cLon, lat, lon };
}
// packed: { count, perDegree, text } -> { codes, lat, lon, perDegree }.
export function decodeZips(packed) {
  const bit = rangeDecoder(textToBytes(packed.text));
  const M = zipModels();
  const codes = new Int32Array(packed.count), lat = new Int16Array(packed.count), lon = new Int16Array(packed.count);
  let P = ZIP_START;
  for (let i = 0; i < packed.count; i++) {
    P = codeZip(bit, M, P, undefined);
    codes[i] = P.code; lat[i] = P.lat; lon[i] = P.lon;
  }
  return { codes, lat, lon, perDegree: packed.perDegree };
}
