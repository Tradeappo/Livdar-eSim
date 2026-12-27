// Family numbers: engine functions (owned by its builder).
// Number bases, bytes and text, Unix time, IPv4 subnets, leap years, text
// counts, numbers in words, colour codes and aspect ratios. Pure functions:
// no clock, no network, no randomness. Text the reader types is only read
// here, in the page; nothing is stored or sent.

import { EngineInputError, round } from '../../core.js';
import { figure } from '../../figure.js';
import { wallParts, formatOffset } from '../../engines/time.js';

const need = (v, field, { min = -Infinity, max = Infinity, exclusiveMin = false, integer = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (integer && !Number.isInteger(v)) throw new EngineInputError('not_an_integer', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};
const oneOf = (v, list, field) => {
  if (!list.includes(v)) throw new EngineInputError('invalid_option', field);
  return v;
};
const textIn = (v, field) => {
  if (typeof v !== 'string') throw new EngineInputError('invalid_text', field);
  const s = v.trim();
  if (!s) throw new EngineInputError('required', field);
  return s;
};
const pad = (n, k = 2) => String(n).padStart(k, '0');
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; };

// ---- Number bases (2 to 36), exact with BigInt ------------------------------

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';
const BASE_PREFIX = { 2: /^0b/, 8: /^0o/, 16: /^0x/ };
export const NB_MAX_DIGITS = 64;

// A signed whole number written in `base`. Spaces, underscores, commas and
// apostrophes group digits and are ignored; 0b, 0o and 0x are read only in
// their own base (in base 16, "0b1" is the number 0B1).
export function nbParseBase(text, base, field = 'value') {
  let s = textIn(text, field).toLowerCase().replace(/[\s_,']/g, '');
  let neg = false;
  if (s[0] === '-' || s[0] === '+') { neg = s[0] === '-'; s = s.slice(1); }
  if (BASE_PREFIX[base]) s = s.replace(BASE_PREFIX[base], '');
  if (!s) throw new EngineInputError('invalid_number_base', field);
  if (s.length > NB_MAX_DIGITS) throw new EngineInputError('too_long', field);
  const B = BigInt(base);
  let n = 0n;
  for (const ch of s) {
    const d = DIGITS.indexOf(ch);
    if (d < 0 || d >= base) throw new EngineInputError('invalid_number_base', field);
    n = n * B + BigInt(d);
  }
  return { n: neg ? -n : n, digits: s };
}
const inBase = (n, base) => {
  const s = (n < 0n ? -n : n).toString(base);
  return (n < 0n ? '-' : '') + (base > 10 ? s.toUpperCase() : s);
};
// Groups of k digits from the right, separated by a space: 1111 1111.
const grouped = (s, k) => {
  const neg = s.startsWith('-');
  const body = neg ? s.slice(1) : s;
  const out = [];
  for (let i = body.length; i > 0; i -= k) out.unshift(body.slice(Math.max(0, i - k), i));
  return (neg ? '-' : '') + out.join(' ');
};

export function nbNumberBase({ value, from, to }) {
  need(from, 'from', { min: 2, max: 36, integer: true });
  need(to, 'to', { min: 2, max: 36, integer: true });
  const { n, digits } = nbParseBase(value, from);
  const abs = n < 0n ? -n : n;
  const B = BigInt(from);
  const len = digits.length;
  const rows = [...digits].map((ch, i) => {
    const pos = len - 1 - i;
    const d = DIGITS.indexOf(ch);
    const place = B ** BigInt(pos);
    return { position: pos, digit: ch.toUpperCase(), digitValue: d, power: `${from}^${pos}`, placeValue: place.toString(), contribution: (BigInt(d) * place).toString() };
  });
  const bits = Math.max(1, abs.toString(2).length);
  const target = inBase(n, to);
  return {
    values: {
      headline: target,
      decimal: inBase(n, 10),
      binary: grouped(inBase(n, 2), 4),
      octal: inBase(n, 8),
      hex: inBase(n, 16),
      targetDigits: target.replace('-', '').length,
      bits,
      bytes: Math.ceil(bits / 8),
      rows,
    },
    assumptions: ['Whole numbers only, any length up to 64 digits, computed exactly. A minus sign is kept in front; no two\'s complement is applied.'],
  };
}

// ---- Bytes and text (UTF-8) ---------------------------------------------------

const NB_MAX_BYTES = 256;
const CODE_FORMATS = {
  bin: { re: /^[01]{1,8}$/, base: 2, width: 8, chunk: 8 },
  hex: { re: /^[0-9a-f]{1,2}$/, base: 16, width: 2, chunk: 2 },
  dec: { re: /^\d{1,3}$/, base: 10, width: 0, chunk: 0 },
};
const codeOf = (b, format) => {
  const c = CODE_FORMATS[format];
  const s = b.toString(c.base).toUpperCase();
  return c.width ? s.padStart(c.width, '0') : s;
};
const codes = (bytes, format) => Array.from(bytes, (b) => codeOf(b, format)).join(' ');

export function nbParseCodes(text, format, field = 'input') {
  const c = CODE_FORMATS[format];
  let s = textIn(text, field).toLowerCase();
  if (format === 'hex') s = s.replace(/0x|\\x|%/g, ' ');
  if (format === 'bin') s = s.replace(/0b/g, ' ');
  let tokens = s.split(/[\s,;]+/).filter(Boolean);
  // One long run of digits is read in fixed chunks: 0100100001101001.
  if (c.chunk && tokens.length === 1 && tokens[0].length > c.chunk && tokens[0].length % c.chunk === 0) {
    tokens = tokens[0].match(new RegExp(`.{${c.chunk}}`, 'g'));
  }
  if (!tokens.length) throw new EngineInputError('required', field);
  if (tokens.length > NB_MAX_BYTES) throw new EngineInputError('too_long', field);
  return Uint8Array.from(tokens.map((t) => {
    if (!c.re.test(t)) throw new EngineInputError('invalid_number_base', field);
    const v = parseInt(t, c.base);
    if (v > 255) throw new EngineInputError('above_max', field);
    return v;
  }));
}

// UTF-8 sequences one by one (RFC 3629): a code point with its bytes, or an
// invalid byte on its own.
export function nbUtf8Sequences(bytes) {
  const out = [];
  let i = 0;
  while (i < bytes.length) {
    const b = bytes[i];
    const len = b < 0x80 ? 1 : b >= 0xc2 && b <= 0xdf ? 2 : b >= 0xe0 && b <= 0xef ? 3 : b >= 0xf0 && b <= 0xf4 ? 4 : 0;
    let cp = null;
    if (len === 1) cp = b;
    else if (len && i + len <= bytes.length) {
      const tail = Array.from(bytes.slice(i + 1, i + len));
      if (tail.every((x) => (x & 0xc0) === 0x80)) {
        const v = tail.reduce((a, x) => (a << 6) | (x & 0x3f), b & (0xff >> (len + 1)));
        const min = [0, 0, 0x80, 0x800, 0x10000][len];
        if (v >= min && v <= 0x10ffff && !(v >= 0xd800 && v <= 0xdfff)) cp = v;
      }
    }
    const n = cp === null ? 1 : len;
    out.push({ cp, bytes: Array.from(bytes.slice(i, i + n)) });
    i += n;
  }
  return out;
}
const visible = (cp) => (cp === null ? 'invalid' : cp === 0x20 ? 'space' : cp < 0x20 || (cp >= 0x7f && cp <= 0x9f) ? 'control' : String.fromCodePoint(cp));
const NB_TABLE_ROWS = 64;

export function nbBinaryText({ mode, input, format }) {
  oneOf(mode, ['encode', 'decode'], 'mode');
  oneOf(format, ['bin', 'hex', 'dec'], 'format');
  let bytes;
  if (mode === 'encode') {
    const text = textIn(input, 'input');
    bytes = new TextEncoder().encode(text);
    if (bytes.length > NB_MAX_BYTES) throw new EngineInputError('too_long', 'input');
  } else {
    bytes = nbParseCodes(input, format, 'input');
  }
  const seqs = nbUtf8Sequences(bytes);
  const valid = seqs.every((q) => q.cp !== null);
  const text = new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes);
  const all = { binary: codes(bytes, 'bin'), hex: codes(bytes, 'hex'), decimal: codes(bytes, 'dec') };
  const shownKey = { bin: 'binary', hex: 'hex', dec: 'decimal' }[format];
  const rows = seqs.slice(0, NB_TABLE_ROWS).map((q) => ({
    char: visible(q.cp),
    codePoint: q.cp === null ? '' : 'U+' + q.cp.toString(16).toUpperCase().padStart(4, '0'),
    hex: q.bytes.map((b) => codeOf(b, 'hex')).join(' '),
    binary: q.bytes.map((b) => codeOf(b, 'bin')).join(' '),
    decimal: q.bytes.map((b) => codeOf(b, 'dec')).join(' '),
  }));
  const values = {
    headline: mode === 'encode' ? all[shownKey] : text,
    ...all,
    bytes: bytes.length,
    characters: seqs.length,
    utf8: valid ? 'utf8ok' : 'utf8bad',
    rows,
    rowsCut: seqs.length > NB_TABLE_ROWS,
  };
  // The headline already shows the codes in the chosen format.
  if (mode === 'encode') values[shownKey] = null;
  return {
    values,
    assumptions: [
      'Text is encoded as UTF-8, one to four bytes per character, as on the web.',
      mode === 'decode' && !valid ? 'Some bytes are not valid UTF-8: they are shown as the replacement character.' : 'Every byte is a value from 0 to 255.',
    ],
  };
}

// ---- Unix time ----------------------------------------------------------------

const MS_MIN = -62135596800000; // 0001-01-01T00:00:00Z
const MS_MAX = 253402300799999; // 9999-12-31T23:59:59.999Z
const DAY_MS = 86400000;
const EXCEL_EPOCH_DAYS = 25569; // days from 1899-12-30 to 1970-01-01
const EXCEL_FIRST_MS = -2203891200000; // 1900-03-01T00:00:00Z, first day the 1900 system counts right
const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const utcMs = (y, mo, d, h = 0, mi = 0, s = 0) => {
  const t = new Date(0);
  t.setUTCFullYear(y, mo - 1, d);
  t.setUTCHours(h, mi, s, 0);
  return t.getTime();
};
const isoUtc = (ms) => {
  const s = new Date(ms).toISOString();
  return ms % 1000 === 0 ? s.replace('.000Z', 'Z') : s;
};

export function nbUnixTime({ mode, timestamp, unit, date, time, seconds = 0, zone }) {
  oneOf(mode, ['fromTimestamp', 'toTimestamp'], 'mode');
  let ms;
  if (mode === 'fromTimestamp') {
    oneOf(unit, ['s', 'ms'], 'unit');
    need(timestamp, 'timestamp', { integer: true });
    ms = unit === 'ms' ? timestamp : timestamp * 1000;
    if (ms < MS_MIN) throw new EngineInputError('below_min', 'timestamp');
    if (ms > MS_MAX) throw new EngineInputError('above_max', 'timestamp');
  } else {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new EngineInputError('invalid_date', 'date');
    if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new EngineInputError('invalid_time', 'time');
    need(seconds, 'seconds', { min: 0, max: 59, integer: true });
    const [y, mo, d] = date.split('-').map(Number);
    const [h, mi] = time.split(':').map(Number);
    ms = utcMs(y, mo, d, h, mi, seconds);
    const back = new Date(ms);
    if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) throw new EngineInputError('invalid_date', 'date');
  }
  const t = new Date(ms);
  const year = t.getUTCFullYear();
  const secs = Math.floor(ms / 1000);
  const msPart = ((ms % 1000) + 1000) % 1000;
  const iso = isoUtc(ms);
  let local = null;
  if (zone && year >= 100) {
    const w = wallParts(ms, zone);
    const s = Math.floor((((ms % 60000) + 60000) % 60000) / 1000);
    local = `${w.date} ${w.time}:${pad(s)} (${formatOffset(w.offsetMinutes)})`;
  }
  const excel = ms >= EXCEL_FIRST_MS ? round(ms / DAY_MS + EXCEL_EPOCH_DAYS, 6) : null;
  const fromTs = mode === 'fromTimestamp';
  return {
    values: {
      headline: fromTs ? iso : String(secs),
      isoUtc: fromTs ? null : iso,
      seconds: fromTs ? String(secs) : null,
      milliseconds: String(ms),
      weekday: WEEKDAY_KEYS[t.getUTCDay()],
      timeUtc: `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:${pad(t.getUTCSeconds())}${msPart ? '.' + pad(msPart, 3) : ''}`,
      local,
      int32: secs >= -2147483648 && secs <= 2147483647 ? 'fits' : 'overflows',
      formats: [
        { format: 'iso', value: iso },
        { format: 'http', value: t.toUTCString() },
        { format: 'unixS', value: String(secs) + (msPart ? '.' + pad(msPart, 3) : '') },
        { format: 'unixMs', value: String(ms) },
        { format: 'unixUs', value: (BigInt(ms) * 1000n).toString() },
        { format: 'days', value: String(round(ms / DAY_MS, 6)) },
        ...(excel === null ? [] : [{ format: 'excel', value: String(excel) }]),
      ],
    },
    assumptions: [
      'Unix time counts every day as exactly 86,400 seconds: leap seconds are not counted.',
      fromTs ? 'The timestamp is read as an instant; the date and time are shown in UTC.' : 'The date and time you enter are read as UTC, not as your local time.',
    ],
  };
}

// ---- IPv4 subnets ---------------------------------------------------------------

const ipText = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const ipBinary = (n) => [24, 16, 8, 0].map((s) => ((n >>> s) & 255).toString(2).padStart(8, '0')).join('.');
const maskOf = (p) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
export function nbParseIPv4(s, field = 'address') {
  const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) throw new EngineInputError('invalid_ip_address', field);
  const parts = m.slice(1).map(Number);
  if (parts.some((x) => x > 255)) throw new EngineInputError('above_max', field);
  return parts.reduce((a, x) => a * 256 + x, 0) >>> 0;
}
// Prefix of a netmask, or null when its ones are not contiguous.
const prefixOfMask = (m) => {
  const inv = (~m) >>> 0;
  return (inv & (inv + 1)) === 0 ? 32 - (inv ? inv.toString(2).length : 0) : null;
};
// IANA IPv4 special-purpose ranges (RFC 6890 and the RFCs it lists), most
// specific first; anything else is public (global unicast) space.
const SCOPES = [
  ['255.255.255.255', 32, 'broadcast'],
  ['0.0.0.0', 8, 'thisNetwork'],
  ['10.0.0.0', 8, 'private'],
  ['100.64.0.0', 10, 'shared'],
  ['127.0.0.0', 8, 'loopback'],
  ['169.254.0.0', 16, 'linkLocal'],
  ['172.16.0.0', 12, 'private'],
  ['192.0.0.0', 24, 'ietf'],
  ['192.0.2.0', 24, 'documentation'],
  ['192.168.0.0', 16, 'private'],
  ['198.18.0.0', 15, 'benchmarking'],
  ['198.51.100.0', 24, 'documentation'],
  ['203.0.113.0', 24, 'documentation'],
  ['224.0.0.0', 4, 'multicast'],
  ['240.0.0.0', 4, 'reserved'],
].map(([a, p, k]) => [nbParseIPv4(a), p, k]);
export const nbScope = (ip) => (SCOPES.find(([net, p]) => ((ip & maskOf(p)) >>> 0) === net) || [0, 0, 'public'])[2];
const classOf = (ip) => { const o = ip >>> 24; return o < 128 ? 'A' : o < 192 ? 'B' : o < 224 ? 'C' : o < 240 ? 'D' : 'E'; };
const hostRange = (net, p) => {
  const size = 2 ** (32 - p);
  if (p === 32) return { first: net, last: net, broadcast: null, usable: 1 };
  if (p === 31) return { first: net, last: net + 1, broadcast: null, usable: 2 };
  return { first: net + 1, last: net + size - 2, broadcast: net + size - 1, usable: size - 2 };
};

export function nbSubnet({ address, prefix, split }) {
  const raw = textIn(address, 'address');
  let p = Number(prefix);
  need(p, 'prefix', { min: 0, max: 32, integer: true });
  // "10.0.0.1/8" or "10.0.0.1 255.0.0.0" sets the prefix from the address box.
  const m = raw.match(/^([\d.]+)\s*(?:\/\s*([\d.]+)|\s+([\d.]+))$/);
  let ipPart = raw;
  if (m) {
    ipPart = m[1];
    const suffix = m[2] ?? m[3];
    if (/^\d{1,2}$/.test(suffix)) {
      p = Number(suffix);
      if (p > 32) throw new EngineInputError('above_max', 'address');
    } else {
      p = prefixOfMask(nbParseIPv4(suffix, 'address'));
      if (p === null) throw new EngineInputError('invalid_ip_address', 'address');
    }
  }
  const ip = nbParseIPv4(ipPart, 'address');
  const sp = Number(split);
  need(sp, 'split', { min: 0, max: 32, integer: true });
  const mask = maskOf(p);
  const net = (ip & mask) >>> 0;
  const size = 2 ** (32 - p);
  const r = hostRange(net, p);
  const at = Math.max(sp, p);
  const count = 2 ** (at - p);
  const step = 2 ** (32 - at);
  const rows = [];
  for (let i = 0; i < Math.min(count, 64); i++) {
    const sn = net + i * step;
    const h = hostRange(sn, at);
    rows.push({ subnet: `${ipText(sn)}/${at}`, first: ipText(h.first), last: ipText(h.last), broadcast: h.broadcast === null ? null : ipText(h.broadcast), hosts: h.usable });
  }
  const role = p >= 31 ? 'host' : ip === net ? 'network' : ip === r.broadcast ? 'broadcastAddress' : 'host';
  return {
    values: {
      headline: `${ipText(net)}/${p}`,
      netmask: ipText(mask),
      wildcard: ipText((~mask) >>> 0),
      broadcast: r.broadcast === null ? null : ipText(r.broadcast),
      firstHost: ipText(r.first),
      lastHost: ipText(r.last),
      usableHosts: r.usable,
      totalAddresses: size,
      role,
      scope: nbScope(ip),
      ipClass: classOf(ip),
      addressBinary: ipBinary(ip),
      maskBinary: ipBinary(mask),
      splitPrefix: `/${at}`,
      subnets: count,
      rows,
    },
    assumptions: [
      'Usable hosts leave out the network and broadcast addresses; a /31 has two usable addresses (RFC 3021) and a /32 one.',
      sp <= p ? 'The split prefix is not longer than the network prefix, so the table shows the network itself.' : 'The table lists the subnets in order and stops after 64 rows.',
    ],
  };
}

// ---- Leap years --------------------------------------------------------------------

export const nbIsLeap = (y) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
// Weekday (0 = Sunday) of a proleptic Gregorian date (Sakamoto's method).
export function nbWeekday(y, m, d) {
  const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  const yy = m < 3 ? y - 1 : y;
  return (((yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) + t[m - 1] + d) % 7) + 7) % 7;
}

export function nbLeapYear({ year }) {
  need(year, 'year', { min: 1, max: 9999, integer: true });
  const leap = nbIsLeap(year);
  const reason = year % 400 === 0 ? 'div400' : year % 100 === 0 ? 'div100' : year % 4 === 0 ? 'div4' : 'notDiv4';
  let prev = year - 1;
  while (prev >= 1 && !nbIsLeap(prev)) prev--;
  let next = year + 1;
  while (!nbIsLeap(next)) next++;
  const table = [];
  for (let y = leap ? year : next; table.length < 10 && y <= 9999; y++) {
    if (nbIsLeap(y)) table.push({ year: String(y), weekday: WEEKDAY_KEYS[nbWeekday(y, 2, 29)] });
  }
  return {
    values: {
      headline: leap ? 'leap' : 'common',
      reason,
      daysInYear: leap ? 366 : 365,
      febDays: leap ? 29 : 28,
      feb29: leap ? WEEKDAY_KEYS[nbWeekday(year, 2, 29)] : null,
      previous: prev >= 1 ? String(prev) : null,
      next: next <= 9999 ? String(next) : null,
      table,
    },
    assumptions: ['Gregorian calendar rule, applied to every year (also before the calendar was adopted in 1582).'],
  };
}

// ---- Character counter ---------------------------------------------------------------

// GSM 03.38 (3GPP TS 23.038) default alphabet and its extension table; an
// extension character takes two septets (escape + character).
const GSM_BASIC = new Set(Array.from('@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà'));
const GSM_EXT = new Set(Array.from('^{}\\[~]|€\f'));
// Segments of an SMS: units per single message and per part of a long one;
// a character (two septets, or a surrogate pair) never splits across parts.
function smsSegments(costs, single, part) {
  const total = costs.reduce((a, c) => a + c, 0);
  if (total <= single) return { units: total, segments: total ? 1 : 0 };
  let segments = 1; let used = 0;
  for (const c of costs) {
    if (used + c > part) { segments++; used = 0; }
    used += c;
  }
  return { units: total, segments };
}
const graphemes = (s) => {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) return Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s), (x) => x.segment);
  return Array.from(s);
};
const durationText = (secs) => {
  const s = Math.round(secs);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60); const r = s % 60;
  return r ? `${m} min ${r} s` : `${m} min`;
};
export const NB_FIELD_LIMITS = [['titleTag', 60], ['metaDescription', 155]];

export function nbCharCount({ text, wpm }) {
  const s = textIn(text, 'text');
  need(wpm, 'wpm', { min: 50, max: 1000 });
  const g = graphemes(s);
  const cps = Array.from(s);
  const words = s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  // A sentence ends at . ! ? or an ellipsis (also the CJK forms) followed by a
  // space or the end; text after the last end counts as one more sentence.
  const ends = s.match(/[.!?\u2026\u3002\uFF01\uFF1F]+(?=\s|$)/g) || [];
  const tail = s.replace(/^[\s\S]*[.!?\u2026\u3002\uFF01\uFF1F](?=\s|$)/, '');
  const sentences = ends.length + (/[\p{L}\p{N}]/u.test(tail) ? 1 : 0);
  const gsm = cps.every((c) => GSM_BASIC.has(c) || GSM_EXT.has(c));
  const sms = gsm
    ? smsSegments(cps.map((c) => (GSM_EXT.has(c) ? 2 : 1)), 160, 153)
    : smsSegments(cps.map((c) => (c.codePointAt(0) > 0xffff ? 2 : 1)), 70, 67);
  const smsLimit = gsm ? 160 : 70;
  const limits = [
    { field: gsm ? 'smsGsm' : 'smsUcs', limit: smsLimit, used: sms.units, left: smsLimit - sms.units },
    ...NB_FIELD_LIMITS.map(([field, limit]) => ({ field, limit, used: g.length, left: limit - g.length })),
  ];
  return {
    values: {
      headline: g.length,
      noSpaces: g.filter((c) => !/^\s+$/u.test(c)).length,
      words,
      sentences,
      readingTime: durationText((words / wpm) * 60),
      smsEncoding: gsm ? 'gsm7' : 'ucs2',
      smsSegments: sms.segments,
      utf16: s.length,
      utf8: new TextEncoder().encode(s).length,
      limits,
    },
    assumptions: [
      'Characters are counted as a reader sees them: an emoji or an accented letter is one character.',
      'Spaces at the start and end of the text are not counted.',
    ],
  };
}

// ---- Numbers in words --------------------------------------------------------------

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES = ['units', 'thousand', 'million', 'billion', 'trillion', 'quadrillion'];
const MAX_WORDS = 10n ** 15n;

const under100 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
const under1000 = (n, uk) => {
  const h = Math.floor(n / 100); const r = n % 100;
  if (!h) return under100(r);
  return `${ONES[h]} hundred` + (r ? (uk ? ' and ' : ' ') + under100(r) : '');
};
// Groups of three digits, most significant first: [[scaleIndex, value]].
const groupsOf = (n) => {
  const out = [];
  for (let i = 0; n > 0n; i++, n /= 1000n) out.unshift([i, Number(n % 1000n)]);
  return out;
};
export function nbIntegerWords(n, uk = false) {
  if (n === 0n) return 'zero';
  const groups = groupsOf(n).filter(([, v]) => v);
  return groups.map(([i, v], k) => {
    // British usage: "one thousand and five", an "and" before a last group under 100.
    const and = uk && k === groups.length - 1 && k > 0 && i === 0 && v < 100 ? 'and ' : '';
    return and + under1000(v, uk) + (i ? ' ' + SCALES[i] : '');
  }).join(' ');
}
const ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
export function nbOrdinal(words) {
  const m = words.match(/^(.*?)([a-z]+)$/);
  const [, head, last] = m;
  const ord = ORD[last] || (last.endsWith('y') ? last.slice(0, -1) + 'ieth' : last + 'th');
  return head + ord;
}
const DIGIT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const groupDigits = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export function nbNumberWords({ number, style }) {
  oneOf(style, ['us', 'uk'], 'style');
  const s = textIn(number, 'number').replace(/[\s,_]/g, '');
  const m = s.match(/^([+-]?)(\d+)(?:\.(\d*))?$/);
  if (!m) throw new EngineInputError('not_a_number', 'number');
  const [, sign, intDigits, decDigits = ''] = m;
  if (decDigits.length > 6) throw new EngineInputError('too_long', 'number');
  const int = BigInt(intDigits);
  const hasDec = /[1-9]/.test(decDigits);
  if (int > MAX_WORDS || (int === MAX_WORDS && hasDec)) throw new EngineInputError('above_max', 'number');
  const neg = sign === '-' && (int > 0n || hasDec);
  const uk = style === 'uk';
  const intWords = nbIntegerWords(int, uk);
  const dec = decDigits.replace(/0+$/, '');
  const words = (neg ? 'minus ' : '') + intWords + (dec ? ' point ' + Array.from(dec, (d) => DIGIT_WORDS[d]).join(' ') : '');
  // Cheque: the amount rounded to cents, half up; words without "and", which
  // on a cheque comes only before the cents.
  let cheque = null;
  if (!neg) {
    let cents = Number((decDigits + '000').slice(0, 3));
    cents = Math.floor(cents / 10) + (cents % 10 >= 5 ? 1 : 0);
    let whole = int;
    if (cents === 100) { whole += 1n; cents = 0; }
    if (whole <= MAX_WORDS) {
      const w = nbIntegerWords(whole, false);
      cheque = `${w[0].toUpperCase()}${w.slice(1)} and ${pad(cents)}/100`;
    }
  }
  const groups = groupsOf(int).filter(([, v]) => v).map(([i, v]) => ({ scale: SCALES[i], digits: String(v), words: under1000(v, uk) }));
  return {
    values: {
      headline: words,
      cheque,
      ordinal: !neg && !dec ? nbOrdinal(intWords) : null,
      digits: (neg ? '-' : '') + groupDigits(intDigits.replace(/^0+(?=\d)/, '')) + (dec ? '.' + dec : ''),
      groups,
    },
    assumptions: ['Short scale, as in English today: a billion is a thousand million.'],
  };
}

// ---- Colour codes ---------------------------------------------------------------------

const clampByte = (x) => Math.min(255, Math.max(0, Math.round(x)));
const nums = (s, field) => s.split(/[\s,/]+/).filter(Boolean).map((x) => {
  const v = Number(x.replace(/%$/, '').replace(/deg$/, ''));
  if (!Number.isFinite(v)) throw new EngineInputError('not_a_number', field);
  if (v < 0) throw new EngineInputError('below_min', field);
  return v;
});
const hslToRgb = (h, s, l) => {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((x) => x * 255);
};
const hsvToRgb = (h, s, v) => {
  s /= 100; v /= 100;
  const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [f(5), f(3), f(1)].map((x) => x * 255);
};

// A colour from "#1E90FF", "1e90ff", "#fff", "rgb(30, 144, 255)", "30, 144,
// 255", "hsl(210, 100%, 56%)", "hsb(...)" or "cmyk(88%, 44%, 0%, 0%)".
export function nbParseColor(text, field = 'color') {
  const s = textIn(text, field).toLowerCase();
  // A leading # or a single run of letters and digits is a hex code.
  if (s.startsWith('#') || /^[0-9a-z]+$/.test(s)) {
    const hex = s.replace(/^#\s*/, '');
    if (!/^[0-9a-f]+$/.test(hex)) throw new EngineInputError('invalid_color', field);
    if (hex.length !== 3 && hex.length !== 6) throw new EngineInputError('invalid_color', field);
    const full = hex.length === 3 ? Array.from(hex, (c) => c + c).join('') : hex;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  }
  const m = s.match(/^([a-z]*)\s*\(?\s*([^()]*?)\s*\)?$/);
  if (!m) throw new EngineInputError('invalid_color', field);
  const fn = m[1];
  const v = nums(m[2], field);
  const kind = fn || (v.length === 4 ? 'cmyk' : 'rgb');
  const want = { rgb: 3, rgba: 3, hsl: 3, hsla: 3, hsb: 3, hsv: 3, cmyk: 4 }[kind];
  if (!want || v.length !== want) throw new EngineInputError('invalid_color', field);
  if (kind.startsWith('rgb')) {
    if (v.some((x) => x > 255)) throw new EngineInputError('above_max', field);
    return v.map(clampByte);
  }
  if (kind === 'cmyk') {
    if (v.some((x) => x > 100)) throw new EngineInputError('above_max', field);
    const [c, mm, y, k] = v.map((x) => x / 100);
    return [c, mm, y].map((x) => clampByte(255 * (1 - x) * (1 - k)));
  }
  if (v[0] > 360 || v[1] > 100 || v[2] > 100) throw new EngineInputError('above_max', field);
  return (kind.startsWith('hsl') ? hslToRgb(v[0] % 360, v[1], v[2]) : hsvToRgb(v[0] % 360, v[1], v[2])).map(clampByte);
}

export function nbRgbToHsl([r, g, b]) {
  const [R, G, B] = [r, g, b].map((x) => x / 255);
  const max = Math.max(R, G, B); const min = Math.min(R, G, B); const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = max === R ? 60 * (((G - B) / d) % 6) : max === G ? 60 * ((B - R) / d + 2) : 60 * ((R - G) / d + 4);
  if (h < 0) h += 360;
  return [h, s * 100, l * 100];
}
const rgbToHsv = ([r, g, b]) => {
  const max = Math.max(r, g, b) / 255; const min = Math.min(r, g, b) / 255; const d = max - min;
  const [h] = nbRgbToHsl([r, g, b]);
  return [d === 0 ? 0 : h, max === 0 ? 0 : (d / max) * 100, max * 100];
};
const rgbToCmyk = ([r, g, b]) => {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k === 1) return [0, 0, 0, 100];
  return [...[r, g, b].map((x) => ((1 - x / 255 - k) / (1 - k)) * 100), k * 100];
};
// WCAG 2.x relative luminance (sRGB, threshold 0.04045 as in the sRGB standard).
export function nbLuminance([r, g, b]) {
  const lin = (c) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
const WCAG = [['aaNormal', 4.5], ['aaLarge', 3], ['aaaNormal', 7], ['aaaLarge', 4.5], ['nonText', 3]];
const ratioText = (x) => `${(Math.floor(x * 100) / 100).toFixed(2)}:1`;

// The colour as a swatch (output.figure): a rectangle filled with the colour,
// as six hex digits built from the parsed channels (never the text typed), and
// on it a line of white text and a line of black text, so that the verdict can
// be seen; beside each line, in the page's ink so that it can always be read,
// its contrast ratio as worked out below.
function nbSwatch(hex, white, black) {
  const line = (y, word, ratio) => [
    { at: [100, y], dir: 'c', fixed: true, word, style: word === 'whiteText' ? 'white' : 'black', aria: false },
    { at: [200, y], dir: 'e', gap: 8, fixed: true, value: ratioText(ratio), format: 'text', style: 'strong', aria: false },
  ];
  return figure({
    shapes: [{ type: 'rect', at: [0, 0], w: 200, h: 84, style: 'swatch', fill: hex }],
    labels: [...line(56, 'whiteText', white), ...line(28, 'blackText', black)],
    note: 'sample',
    aria: [
      { word: 'colour', value: hex, format: 'text' },
      { word: 'whiteText', value: ratioText(white), format: 'text' }, { word: 'blackText', value: ratioText(black), format: 'text' },
    ],
  });
}

export function nbHexColor({ color }) {
  const rgb = nbParseColor(color, 'color');
  const hex = '#' + rgb.map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join('');
  const [h, s, l] = nbRgbToHsl(rgb).map((x) => Math.round(x));
  const [hh, ss, vv] = rgbToHsv(rgb).map((x) => Math.round(x));
  const cmyk = rgbToCmyk(rgb).map((x) => Math.round(x));
  const L = nbLuminance(rgb);
  const white = 1.05 / (L + 0.05);
  const black = (L + 0.05) / 0.05;
  return {
    values: {
      headline: hex,
      rgb: `rgb(${rgb.join(', ')})`,
      hsl: `hsl(${h % 360}, ${s}%, ${l}%)`,
      hsb: `hsb(${hh % 360}, ${ss}%, ${vv}%)`,
      cmyk: `cmyk(${cmyk.join('%, ')}%)`,
      luminance: round(L, 4),
      contrastWhite: ratioText(white),
      contrastBlack: ratioText(black),
      bestText: white >= black ? 'white' : 'black',
      checks: WCAG.map(([check, need]) => ({ check, required: `${need}:1`, white: white >= need ? 'pass' : 'fail', black: black >= need ? 'pass' : 'fail' })),
      figure: nbSwatch(hex, white, black),
    },
    assumptions: [
      'Contrast uses the WCAG 2.x relative luminance formula; ratios are cut, not rounded up, before the pass or fail check.',
      'CMYK is a plain formula without a printer colour profile.',
    ],
  };
}

// ---- Aspect ratios ------------------------------------------------------------------

// A ratio from "16:9", "16x9", "16/9", "2.39:1" or "1.85", in lowest terms.
export function nbParseRatio(text, field = 'ratio') {
  const s = textIn(text, field).toLowerCase().replace(/\s+/g, '');
  const m = s.match(/^(\d+(?:\.\d+)?)(?:[:x×/](\d+(?:\.\d+)?))?$/);
  if (!m) throw new EngineInputError('invalid_ratio', field);
  const a = Number(m[1]); const b = m[2] === undefined ? 1 : Number(m[2]);
  if (!(a > 0) || !(b > 0)) throw new EngineInputError('below_min', field);
  if (a > 100000 || b > 100000) throw new EngineInputError('above_max', field);
  return nbSimplify(a, b);
}
// Lowest whole-number terms of a : b (decimals up to 4 places).
export function nbSimplify(a, b) {
  const dec = (x) => { const s = String(x); return s.includes('.') ? Math.min(4, s.split('.')[1].length) : 0; };
  const k = 10 ** Math.max(dec(a), dec(b));
  const A = Math.round(a * k); const B = Math.round(b * k);
  const g = gcd(A, B);
  return [A / g, B / g];
}
export const NB_SCREENS = [
  ['vga', 640, 480], ['xga', 1024, 768], ['sxga', 1280, 1024], ['hd', 1280, 720], ['wxga', 1366, 768],
  ['hdPlus', 1600, 900], ['fhd', 1920, 1080], ['wuxga', 1920, 1200], ['qhd', 2560, 1440], ['wqxga', 2560, 1600],
  ['uwfhd', 2560, 1080], ['uwqhd', 3440, 1440], ['uhd4k', 3840, 2160], ['dci4k', 4096, 2160], ['uhd8k', 7680, 4320],
  ['square', 1080, 1080], ['portrait45', 1080, 1350], ['vertical', 1080, 1920],
];
const COMMON_RATIOS = [[1, 1], [5, 4], [4, 3], [3, 2], [16, 10], [16, 9], [1.85, 1], [2, 1], [21, 9], [2.39, 1], [9, 16], [4, 5], [2, 3], [3, 4]];
const ratioLabel = ([a, b]) => `${a}:${b}`;
const num = (x) => round(x, 2);

export function nbAspectRatio({ mode, width, height, ratio }) {
  oneOf(mode, ['simplify', 'findHeight', 'findWidth'], 'mode');
  let w; let h; let r;
  if (mode === 'simplify') {
    w = need(width, 'width', { min: 0.0001, max: 100000 });
    h = need(height, 'height', { min: 0.0001, max: 100000 });
    r = nbSimplify(w, h);
  } else {
    r = nbParseRatio(ratio, 'ratio');
    if (mode === 'findHeight') { w = need(width, 'width', { min: 0.0001, max: 100000 }); h = (w * r[1]) / r[0]; } else { h = need(height, 'height', { min: 0.0001, max: 100000 }); w = (h * r[0]) / r[1]; }
  }
  const value = r[0] / r[1];
  const close = (x) => Math.abs(x / value - 1) <= 0.01;
  const nearest = COMMON_RATIOS.map(([a, b]) => [a, b, Math.abs(a / b / value - 1)]).sort((x, y) => x[2] - y[2])[0];
  const exactCommon = nearest[2] < 1e-9;
  const found = mode === 'findHeight' ? h : mode === 'findWidth' ? w : null;
  const whole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  return {
    values: {
      headline: mode === 'simplify' ? ratioLabel(r) : `${num(w)} x ${num(h)}`,
      ratio: mode === 'simplify' ? null : ratioLabel(r),
      decimal: `${round(value, 3)}:1`,
      width: mode === 'findWidth' ? num(w) : null,
      height: mode === 'findHeight' ? num(h) : null,
      rounded: found === null || whole(found) ? null : `${Math.round(w)} x ${Math.round(h)}`,
      nearest: exactCommon || nearest[2] > 0.05 ? null : `${nearest[0]}:${nearest[1]}`,
      orientation: value > 1 ? 'landscape' : value < 1 ? 'portrait' : 'square',
      megapixels: whole(w) && whole(h) ? round((Math.round(w) * Math.round(h)) / 1e6, 2) : null,
      screens: NB_SCREENS.map(([name, sw, sh]) => {
        const sr = nbSimplify(sw, sh);
        return { name, size: `${sw} x ${sh}`, ratio: ratioLabel(sr), match: sr[0] === r[0] && sr[1] === r[1] ? 'same' : close(sw / sh) ? 'close' : 'other' };
      }),
    },
    assumptions: ['Width and height can be in any unit (pixels, cm, inches); the ratio has no unit.'],
  };
}

export const ENGINES = { EVERYDAY: { nbNumberBase, nbBinaryText, nbUnixTime, nbSubnet, nbLeapYear, nbCharCount, nbNumberWords, nbHexColor, nbAspectRatio } };
