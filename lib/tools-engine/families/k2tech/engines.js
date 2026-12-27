// Family k2tech: engine functions (owned by its builder).
//
// Computing, media, quality and number tools: journal impact factor, numbers
// in millions, billions, lakhs and crores, RAM true latency, audio file size,
// DPMO and sigma level, IPv4 address forms, Morse code, render resolution
// scale, camera field of view and PWM duty cycle. Pure functions; every input
// is checked here. Constants are SI definitions or cited standards.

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
const textIn = (v, field, max) => {
  if (typeof v !== 'string' || !v.trim()) throw err('required', field);
  if (v.length > max) throw err('above_max', field);
  return v;
};
const qty = (n, u) => (u ? { n: Object.is(n, -0) ? 0 : n, u } : { n: Object.is(n, -0) ? 0 : n });

// ---- 1. Journal impact factor ------------------------------------------------------

export function ktImpactFactor({ cites1, cites2, items1, items2, cites5 = 0, items5 = 0 }) {
  need(cites1, 'cites1', { min: 0, max: 1e8, int: true });
  need(cites2, 'cites2', { min: 0, max: 1e8, int: true });
  need(items1, 'items1', { min: 0, max: 1e7, int: true });
  need(items2, 'items2', { min: 0, max: 1e7, int: true });
  if (items1 + items2 < 1) throw err('below_min', 'items1');
  need(cites5, 'cites5', { min: 0, max: 1e9, int: true });
  need(items5, 'items5', { min: 0, max: 1e8, int: true });
  const cites = cites1 + cites2; const items = items1 + items2;
  return {
    values: {
      jif: qty(cites / items), cites, items, perItem1: items1 > 0 ? qty(cites1 / items1) : null, perItem2: items2 > 0 ? qty(cites2 / items2) : null,
      five: items5 > 0 ? qty(cites5 / items5) : null,
    },
    assumptions: ['Citations counted in the census year to items published in the two years before, divided by the citable items (articles and reviews) of those two years.'],
  };
}

// ---- 2. Million, billion, lakh and crore ---------------------------------------------------

export const K2T_SCALE = { one: 1, thousand: 1e3, lakh: 1e5, million: 1e6, crore: 1e7, billion: 1e9, trillion: 1e12 };
const groupIntl = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const groupIndian = (s) => {
  if (s.length <= 3) return s;
  const last = s.slice(-3); const rest = s.slice(0, -3);
  return `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last}`;
};
const fmtWhole = (x, grouping) => {
  const neg = x < 0; const a = Math.abs(x);
  const [i, d] = (Number.isInteger(a) ? a.toFixed(0) : a.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')).split('.');
  const g = grouping === 'indian' ? groupIndian(i) : groupIntl(i);
  return `${neg ? '-' : ''}${g}${d ? `.${d}` : ''}`;
};

export function ktMillion({ value, from = 'one' }) {
  need(value, 'value', { min: -1e15, max: 1e15 });
  pick(from, Object.keys(K2T_SCALE), 'from');
  const n = value * K2T_SCALE[from];
  if (Math.abs(n) > 1e18) throw err('above_max', 'value');
  const v = (k) => qty(n / K2T_SCALE[k]);
  return {
    values: {
      million: v('million'), billion: v('billion'), thousand: v('thousand'), lakh: v('lakh'), crore: v('crore'), trillion: v('trillion'),
      intl: fmtWhole(n, 'intl'), indian: fmtWhole(n, 'indian'), digits: Math.abs(n) >= 1 ? Math.floor(Math.log10(Math.abs(n)) + 1e-12) + 1 : 0,
    },
    assumptions: ['Short scale: a billion is 1,000 million (10⁹) and a trillion 10¹². A lakh is 100,000 and a crore 10 million.'],
  };
}

// ---- 3. RAM latency ----------------------------------------------------------------------

// DDR memory transfers twice per clock: true latency (ns) = CL x 2000 / data rate (MT/s).
const ns = (cycles, rate) => (cycles * 2000) / rate;
export function ktRamLatency({ rate, cl, trcd, trp, rate2, cl2 }) {
  need(rate, 'rate', { min: 100, max: 20000 });
  need(cl, 'cl', { min: 1, max: 200 });
  need(trcd, 'trcd', { min: 0, max: 200 });
  need(trp, 'trp', { min: 0, max: 200 });
  need(rate2, 'rate2', { min: 100, max: 20000 });
  need(cl2, 'cl2', { min: 1, max: 200 });
  const a = ns(cl, rate); const b = ns(cl2, rate2);
  return {
    values: {
      latency: qty(a, 'ns'), clock: qty(rate / 2, 'MHz'), cycle: qty(2000 / rate, 'ns'), trcdNs: qty(ns(trcd, rate), 'ns'), trpNs: qty(ns(trp, rate), 'ns'),
      firstWord: qty(a + ns(trcd, rate), 'ns'), latency2: qty(b, 'ns'), diff: qty(b - a, 'ns'), bandwidth: qty((rate * 8) / 1000, 'GB/s'),
    },
    assumptions: ['Timings are in memory clock cycles and DDR moves data twice per clock. Bandwidth is per 64 bit channel.'],
  };
}

// ---- 4. Audio file size -----------------------------------------------------------------

export function ktAudioSize({ mode = 'pcm', sampleRate, bitDepth, channels, bitrate, hours = 0, minutes = 0, seconds = 0 }) {
  pick(mode, ['pcm', 'bitrate'], 'mode');
  need(hours, 'hours', { min: 0, max: 1000 });
  need(minutes, 'minutes', { min: 0, max: 59 });
  need(seconds, 'seconds', { min: 0, max: 59.999 });
  const t = hours * 3600 + minutes * 60 + seconds;
  if (t <= 0) throw err('below_min', 'minutes');
  let bps;
  if (mode === 'pcm') {
    need(sampleRate, 'sampleRate', { min: 1000, max: 768000 });
    pick(Number(bitDepth), [8, 16, 24, 32], 'bitDepth');
    need(channels, 'channels', { min: 1, max: 64, int: true });
    bps = sampleRate * Number(bitDepth) * channels;
  } else {
    need(bitrate, 'bitrate', { exclusiveMin: 0, max: 100000 });
    bps = bitrate * 1000;
  }
  const bytes = (bps / 8) * t;
  return {
    values: {
      mb: qty(bytes / 1e6, 'MB'), mib: qty(bytes / 2 ** 20, 'MiB'), gb: qty(bytes / 1e9, 'GB'), kbps: qty(bps / 1000, 'kbit/s'),
      perMinute: qty((bps / 8) * 60 / 1e6, 'MB'), perHour: qty((bps / 8) * 3600 / 1e6, 'MB'), duration: qty(t, 's'),
    },
    assumptions: ['Uncompressed PCM or a constant bit rate; file headers and metadata add a little, and lossless compression typically shrinks PCM by a third to a half.'],
  };
}

// ---- 5. DPMO and sigma level ---------------------------------------------------------------

// Inverse of the standard normal CDF (P. J. Acklam's rational approximation,
// relative error below 1.15 x 10⁻⁹).
const A = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
const B = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
const C = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
const D = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
export function k2tNormInv(p) {
  if (p <= 0 || p >= 1) throw new RangeError('p');
  const lo = 0.02425; const hi = 1 - lo;
  if (p < lo) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1);
  }
  if (p > hi) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1);
  }
  const q = p - 0.5; const r = q * q;
  return (((((A[0] * r + A[1]) * r + A[2]) * r + A[3]) * r + A[4]) * r + A[5]) * q / (((((B[0] * r + B[1]) * r + B[2]) * r + B[3]) * r + B[4]) * r + 1);
}

export function ktDpmo({ defects, units, opportunities, shift = 1.5 }) {
  need(defects, 'defects', { min: 0, max: 1e12, int: true });
  need(units, 'units', { min: 1, max: 1e12, int: true });
  need(opportunities, 'opportunities', { min: 1, max: 1e6, int: true });
  need(shift, 'shift', { min: 0, max: 3 });
  const opps = units * opportunities;
  if (defects > opps) throw err('above_max', 'defects');
  const dpo = defects / opps;
  const dpmo = dpo * 1e6;
  // A process with no defects has no finite sigma level; report it at the limit of the tables (DPO of 1 in a billion).
  const p = Math.min(Math.max(1 - dpo, 1e-12), 1 - 1e-9);
  const z = k2tNormInv(p);
  return {
    values: {
      dpmo: qty(dpmo), sigma: qty(z + shift), dpu: qty(defects / units), dpo: qty(dpo), yieldPct: qty((1 - dpo) * 100, '%'),
      z: qty(z), ppm: qty(dpmo), opportunitiesTotal: opps,
    },
    assumptions: ['Sigma level = the standard normal quantile of the yield plus the conventional 1.5 sigma long term shift (set the shift to 0 for the short term value).'],
  };
}

// ---- 6. IPv4 address converter ---------------------------------------------------------------

export function k2tParseIp(raw) {
  const s = String(raw).trim().replace(/\s+/g, '');
  let n = null;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(s)) {
    const parts = s.split('.').map(Number);
    if (parts.some((p) => p > 255)) return null;
    n = ((parts[0] * 256 + parts[1]) * 256 + parts[2]) * 256 + parts[3];
  } else if (/^0x[0-9a-f]{1,8}$/i.test(s)) n = parseInt(s.slice(2), 16);
  else if (/^[01]{8}(\.[01]{8}){3}$/.test(s) || /^[01]{32}$/.test(s)) n = parseInt(s.replace(/\./g, ''), 2);
  else if (/^\d{1,10}$/.test(s)) n = Number(s);
  if (n === null || !Number.isSafeInteger(n) || n > 4294967295) return null;
  return n;
}

export function ktIpConvert({ address }) {
  textIn(address, 'address', 64);
  const n = k2tParseIp(address);
  if (n === null) throw err('invalid_ip_address', 'address');
  const oct = [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255];
  const hex = n.toString(16).toUpperCase().padStart(8, '0');
  const first = oct[0];
  const scope = first === 10 || (first === 172 && oct[1] >= 16 && oct[1] <= 31) || (first === 192 && oct[1] === 168) ? 'private'
    : first === 127 ? 'loopback' : (first === 169 && oct[1] === 254) ? 'linkLocal' : (first === 100 && oct[1] >= 64 && oct[1] <= 127) ? 'shared'
      : first >= 224 && first <= 239 ? 'multicast' : first >= 240 ? 'reserved' : first === 0 ? 'thisNetwork' : 'public';
  return {
    values: {
      dotted: oct.join('.'), decimal: String(n), hex: `0x${hex}`, hexDotted: oct.map((o) => o.toString(16).toUpperCase().padStart(2, '0')).join('.'),
      binary: oct.map((o) => o.toString(2).padStart(8, '0')).join('.'), octal: oct.map((o) => o.toString(8).padStart(4, '0')).join('.'),
      mapped: `::ffff:${oct.join('.')}`, mappedHex: `::ffff:${hex.slice(0, 4).toLowerCase()}:${hex.slice(4).toLowerCase()}`,
      reverse: `${[...oct].reverse().join('.')}.in-addr.arpa`, scope,
    },
    assumptions: ['IPv4 only. A dotted address, a 32 bit decimal number, a hex number starting 0x or 32 binary digits are all read as the same address.'],
  };
}

// ---- 7. Morse code (ITU-R M.1677-1) -----------------------------------------------------------

export const K2T_MORSE = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
  N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', 0: '-----',
  '.': '.-.-.-', ',': '--..--', ':': '---...', '?': '..--..', "'": '.----.', '-': '-....-', '/': '-..-.', '(': '-.--.', ')': '-.--.-',
  '"': '.-..-.', '=': '-...-', '+': '.-.-.', '@': '.--.-.',
};
const DECODE = Object.fromEntries(Object.entries(K2T_MORSE).map(([k, v]) => [v, k]));

// PARIS timing: dot 1 unit, dash 3, gap inside a letter 1, between letters 3, between words 7.
// The code as tones (output.tones, ../../tones.js): a dot 1 unit, a dash 3,
// with silences of 1 unit inside a letter, 3 between letters and 7 between words.
const toneSeq = (words) => {
  const seq = [];
  words.forEach((w, wi) => {
    if (wi) seq.push(-7);
    w.forEach((code, ci) => {
      if (ci) seq.push(-3);
      [...code].forEach((sym, i) => { if (i) seq.push(-1); seq.push(sym === '.' ? 1 : 3); });
    });
  });
  return seq;
};
const units = (words) => {
  let u = 0;
  words.forEach((w, wi) => {
    w.forEach((code, ci) => {
      for (let i = 0; i < code.length; i += 1) u += (code[i] === '.' ? 1 : 3) + (i < code.length - 1 ? 1 : 0);
      if (ci < w.length - 1) u += 3;
    });
    if (wi < words.length - 1) u += 7;
  });
  return u;
};

export function ktMorse({ mode = 'encode', text, wpm = 20 }) {
  pick(mode, ['encode', 'decode'], 'mode');
  textIn(text, 'text', 2000);
  need(wpm, 'wpm', { min: 1, max: 100 });
  let result; let words; let unknown = 0; let chars = 0;
  if (mode === 'encode') {
    const ws = text.toUpperCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').split(/\s+/).filter(Boolean);
    words = ws.map((w) => [...w].map((ch) => K2T_MORSE[ch]).filter((c) => { if (!c) unknown += 1; return !!c; })).filter((w) => w.length);
    for (const w of ws) for (const ch of w) if (K2T_MORSE[ch]) chars += 1;
    result = words.map((w) => w.join(' ')).join(' / ');
  } else {
    const norm = text.replace(/[•·∙]/g, '.').replace(/[_\u2212\u2013\u2014]/g, '-');
    const ws = norm.trim().split(/\s*[/|]\s*|\s{3,}/).filter(Boolean);
    words = [];
    const out = [];
    for (const w of ws) {
      const codes = w.trim().split(/\s+/).filter(Boolean);
      const keep = [];
      out.push(codes.map((c) => { const ch = DECODE[c]; if (ch) { keep.push(c); chars += 1; return ch; } unknown += 1; return '?'; }).join(''));
      if (keep.length) words.push(keep);
    }
    result = out.join(' ');
  }
  if (!words.length) throw err('invalid_text', 'text');
  const u = units(words);
  const dot = 1200 / wpm; // ms, PARIS standard (50 units per word)
  return {
    values: { result, characters: chars, unknown, units: u, dotMs: qty(dot, 'ms'), duration: qty((u * dot) / 1000, 's'), tones: { unitMs: dot, seq: toneSeq(words) } },
    assumptions: ['International Morse code (ITU-R M.1677-1). Letters are separated by a space and words by a slash; characters outside the code are skipped when encoding and shown as ? when decoding.'],
  };
}

// ---- 8. Resolution scale ------------------------------------------------------------------------

export function ktResScale({ mode = 'scale', width, height, scale, target }) {
  pick(mode, ['scale', 'target'], 'mode');
  need(width, 'width', { min: 1, max: 100000, int: true });
  need(height, 'height', { min: 1, max: 100000, int: true });
  let s;
  if (mode === 'scale') { need(scale, 'scale', { min: 1, max: 400 }); s = scale / 100; }
  else { need(target, 'target', { min: 1, max: 100000, int: true }); s = target / width; }
  const w = Math.round(width * s); const h = Math.round(height * s);
  const px = w * h; const full = width * height;
  return {
    values: {
      resolution: `${w} x ${h}`, renderWidth: w, renderHeight: h, scale: qty(s * 100, '%'), pixels: px, pixelShare: qty((px / full) * 100, '%'),
      megapixels: qty(px / 1e6, 'MP'), fullPixels: full, saving: qty((1 - px / full) * 100, '%'),
    },
    assumptions: ['The scale applies to each axis, so the pixel count changes with its square. Rendered sizes are rounded to whole pixels.'],
  };
}

// ---- 9. Camera field of view --------------------------------------------------------------------

export const K2T_SENSORS = { ff: [36, 24], apsc: [23.5, 15.6], apscCanon: [22.3, 14.9], m43: [17.3, 13], one: [13.2, 8.8] };
export function ktFov({ sensor = 'ff', sw, sh, focal, unit = 'm', distance }) {
  pick(sensor, [...Object.keys(K2T_SENSORS), 'custom'], 'sensor');
  let w; let h;
  if (sensor === 'custom') { need(sw, 'sw', { exclusiveMin: 0, max: 100 }); need(sh, 'sh', { exclusiveMin: 0, max: 100 }); [w, h] = [sw, sh]; }
  else [w, h] = K2T_SENSORS[sensor];
  need(focal, 'focal', { min: 1, max: 2000 });
  pick(unit, ['m', 'ft'], 'unit');
  need(distance, 'distance', { exclusiveMin: 0, max: 100000 });
  const d = Math.hypot(w, h);
  const ang = (s) => ((2 * Math.atan(s / (2 * focal))) * 180) / Math.PI;
  return {
    values: {
      horizontal: qty(ang(w), '°'), vertical: qty(ang(h), '°'), diagonal: qty(ang(d), '°'),
      fieldWidth: qty((w * distance) / focal, unit), fieldHeight: qty((h * distance) / focal, unit), fieldDiagonal: qty((d * distance) / focal, unit),
      crop: qty(Math.hypot(36, 24) / d), equivalent: qty((focal * Math.hypot(36, 24)) / d, 'mm'),
    },
    assumptions: ['Rectilinear lens focused far away (thin lens); at close focus the field is a little narrower. Fisheye lenses follow other formulas.'],
  };
}

// ---- 10. Duty cycle ---------------------------------------------------------------------------

const TU = { us: 1e-6, ms: 1e-3, s: 1 };
export function ktDutyCycle({ mode = 'period', tUnit = 'ms', on, off, period, frequency, vHigh, vLow = 0 }) {
  pick(mode, ['period', 'onoff', 'frequency'], 'mode');
  pick(tUnit, Object.keys(TU), 'tUnit');
  need(on, 'on', { min: 0, max: 1e9 });
  need(vHigh, 'vHigh', { min: -1e6, max: 1e6 });
  need(vLow, 'vLow', { min: -1e6, max: 1e6 });
  const tOn = on * TU[tUnit];
  let T;
  if (mode === 'period') { need(period, 'period', { exclusiveMin: 0, max: 1e9 }); T = period * TU[tUnit]; }
  else if (mode === 'onoff') { need(off, 'off', { min: 0, max: 1e9 }); T = tOn + off * TU[tUnit]; if (T <= 0) throw err('below_min', 'on'); }
  else { need(frequency, 'frequency', { exclusiveMin: 0, max: 1e12 }); T = 1 / frequency; }
  if (tOn > T * (1 + 1e-12)) throw err('above_max', 'on');
  const D = Math.min(1, tOn / T);
  const fromS = (s) => qty(s / TU[tUnit], tUnit === 'us' ? 'µs' : tUnit);
  return {
    values: {
      duty: qty(D * 100, '%'), frequency: qty(1 / T, 'Hz'), period: fromS(T), onTime: fromS(tOn), offTime: fromS(T - tOn),
      vAvg: qty(vLow + D * (vHigh - vLow), 'V'), vRms: qty(Math.sqrt(D * vHigh ** 2 + (1 - D) * vLow ** 2), 'V'),
    },
    assumptions: ['An ideal rectangular pulse train switching between the low and high voltage; real edges take some time.'],
  };
}

export const ENGINES = {
  EVERYDAY: { ktImpactFactor, ktMillion, ktRamLatency, ktAudioSize, ktDpmo, ktIpConvert, ktMorse, ktResScale, ktFov, ktDutyCycle },
};
