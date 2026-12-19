// QR codes and 1D barcodes, as plain module data the page draws as SVG.
// QR: qrcode-generator 1.4.4 (MIT, vendored in lib/tools-engine/vendor),
// byte mode in UTF-8. Barcodes: EAN-13, UPC-A, EAN-8 and Code 128 (set B),
// written here from the GS1 General Specifications and ISO/IEC 15417.
import { EngineInputError } from '../../core.js';
import qrcode from '../../vendor/qrcode-generator.js';

const utf8 = (s) => Array.from(new TextEncoder().encode(s));
// The library's byte mode reads stringToBytes; UTF-8 bytes are passed as a
// Latin-1 string so every byte goes through unchanged.
const asBytes = (s) => String.fromCharCode(...utf8(s));

const escWifi = (s) => String(s).replace(/([\\;,:"])/g, '\\$1');

export function cdPayload(input) {
  const t = (v, field, max = 1000) => {
    const s = String(v ?? '').trim();
    if (!s) throw new EngineInputError('required', field);
    if (s.length > max) throw new EngineInputError('too_long', field);
    return s;
  };
  switch (input.kind) {
    case 'text': return t(input.text, 'text', 1500);
    case 'url': {
      let u = t(input.text, 'text', 1500);
      if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
      return u;
    }
    case 'wifi': {
      const auth = input.security;
      if (!['WPA', 'WEP', 'nopass'].includes(auth)) throw new EngineInputError('invalid_option', 'security');
      const ssid = t(input.ssid, 'ssid', 32);
      const pass = auth === 'nopass' ? '' : t(input.password, 'password', 63);
      return `WIFI:T:${auth};S:${escWifi(ssid)};${auth === 'nopass' ? '' : `P:${escWifi(pass)};`}${input.hidden ? 'H:true;' : ''};`;
    }
    case 'email': return `mailto:${t(input.text, 'text', 254)}`;
    case 'phone': {
      const p = t(input.text, 'text', 32).replace(/[\s().-]/g, '');
      if (!/^\+?\d{3,20}$/.test(p)) throw new EngineInputError('not_a_number', 'text');
      return `tel:${p}`;
    }
    default: throw new EngineInputError('invalid_option', 'kind');
  }
}

export function cdQr(input) {
  const level = input.level;
  if (!['L', 'M', 'Q', 'H'].includes(level)) throw new EngineInputError('invalid_option', 'level');
  const payload = cdPayload(input);
  const bytes = utf8(payload);
  // Version 40 at level L holds 2,953 bytes; refuse what cannot fit.
  const q = qrcode(0, level);
  q.addData(asBytes(payload), 'Byte');
  try { q.make(); } catch { throw new EngineInputError('too_long', input.kind === 'wifi' ? 'ssid' : 'text'); }
  const n = q.getModuleCount();
  const matrix = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => (q.isDark(r, c) ? '1' : '0')).join(''));
  const version = (n - 17) / 4;
  const recover = { L: 7, M: 15, Q: 25, H: 30 }[level];
  return {
    values: {
      headline: `Version ${version}, ${n} x ${n} modules`,
      code: { matrix, quiet: 4 }, version, modules: n, bytes: bytes.length, recover,
      content: input.kind === 'wifi' ? `WIFI:T:${input.security};S:${input.ssid};...` : payload,
    },
    assumptions: ['The QR code is made in your browser; nothing you type is sent anywhere.', 'Byte mode with UTF-8 text, the smallest version that fits, and the mask chosen by the standard penalty rules.'],
  };
}

// ---- EAN / UPC -------------------------------------------------------------
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const G = L.map((p) => [...p].reverse().map((b) => (b === '1' ? '0' : '1')).join(''));
const R = L.map((p) => [...p].map((b) => (b === '1' ? '0' : '1')).join(''));
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

// GS1 check digit: weights 3 and 1 from the right of the data digits.
export function gs1Check(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) sum += Number(digits[digits.length - 1 - i]) * (i % 2 === 0 ? 3 : 1);
  return (10 - (sum % 10)) % 10;
}

function eanDigits(raw, len, field) {
  const s = String(raw ?? '').replace(/[\s-]/g, '');
  if (!/^\d+$/.test(s)) throw new EngineInputError('not_a_number', field);
  if (s.length === len - 1) return { full: s + gs1Check(s), added: true };
  if (s.length !== len) throw new EngineInputError(s.length < len - 1 ? 'below_min' : 'above_max', field);
  const check = gs1Check(s.slice(0, -1));
  if (Number(s.at(-1)) !== check) throw new EngineInputError('invalid_text', field);
  return { full: s, added: false };
}

export function encodeEan13(d) {
  const par = PARITY[Number(d[0])];
  let bars = '101';
  for (let i = 1; i <= 6; i++) bars += (par[i - 1] === 'L' ? L : G)[Number(d[i])];
  bars += '01010';
  for (let i = 7; i <= 12; i++) bars += R[Number(d[i])];
  return bars + '101';
}
export function encodeEan8(d) {
  let bars = '101';
  for (let i = 0; i < 4; i++) bars += L[Number(d[i])];
  bars += '01010';
  for (let i = 4; i < 8; i++) bars += R[Number(d[i])];
  return bars + '101';
}

// ---- Code 128 set B --------------------------------------------------------
// Patterns 0 to 106 as bar and space widths (ISO/IEC 15417 Table 1).
const C128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112').split(' ');
const widthsToBits = (w) => [...w].map((n, i) => (i % 2 === 0 ? '1' : '0').repeat(Number(n))).join('');
export function encodeCode128B(text) {
  const codes = [104];
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    if (c < 32 || c > 126) throw new EngineInputError('invalid_text', 'value');
    codes.push(c - 32);
  }
  let sum = 104;
  for (let i = 1; i < codes.length; i++) sum += codes[i] * i;
  codes.push(sum % 103, 106);
  return { bars: codes.map((c) => widthsToBits(C128[c])).join(''), check: sum % 103 };
}

export function cdBarcode(input) {
  const type = input.type;
  if (type === 'ean13' || type === 'upca') {
    const len = type === 'ean13' ? 13 : 12;
    const { full, added } = eanDigits(input.value, len, 'value');
    const ean = type === 'upca' ? '0' + full : full;
    return {
      values: {
        headline: full, code: { bars: encodeEan13(ean), quiet: 11, height: 60, text: full }, check: Number(full.at(-1)),
        checkNote: added ? 'Check digit added' : 'Check digit verified', modules: 95,
      },
      assumptions: ['Check digit by the GS1 modulo 10 rule (weights 3 and 1 from the right).', 'A UPC-A code is drawn as the EAN-13 code with a leading 0, which is the same symbol.'],
    };
  }
  if (type === 'ean8') {
    const { full, added } = eanDigits(input.value, 8, 'value');
    return {
      values: { headline: full, code: { bars: encodeEan8(full), quiet: 7, height: 60, text: full }, check: Number(full.at(-1)), checkNote: added ? 'Check digit added' : 'Check digit verified', modules: 67 },
      assumptions: ['Check digit by the GS1 modulo 10 rule (weights 3 and 1 from the right).'],
    };
  }
  if (type === 'code128') {
    const s = String(input.value ?? '');
    if (!s.trim()) throw new EngineInputError('required', 'value');
    if (s.length > 80) throw new EngineInputError('too_long', 'value');
    const { bars, check } = encodeCode128B(s);
    return {
      values: { headline: s, code: { bars, quiet: 10, height: 60, text: s }, check, checkNote: 'Check symbol computed (modulo 103)', modules: bars.length },
      assumptions: ['Code 128 with code set B: printable ASCII characters 32 to 126.'],
    };
  }
  throw new EngineInputError('invalid_option', 'type');
}

export const ENGINES = { EVERYDAY: { cdQr, cdBarcode } };
