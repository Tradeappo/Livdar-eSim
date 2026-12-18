// Family data: engine functions (owned by its builder).
// Data size units (decimal SI prefixes and binary IEC prefixes) and download
// time. Pure functions; inputs are validated here. Unit sizes are exact by
// definition: 1 kB = 1000 bytes (SI), 1 KiB = 1024 bytes (IEC 80000-13),
// 1 byte = 8 bits.

import { EngineInputError, round } from '../../core.js';

const need = (v, field, { min = 0, max = Infinity, exclusiveMin = false } = {}) => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new EngineInputError('required', field);
  if (exclusiveMin ? v <= min : v < min) throw new EngineInputError('below_min', field);
  if (v > max) throw new EngineInputError('above_max', field);
  return v;
};

// Bits in one unit, with the unit's system ('bits', 'decimal' or 'binary').
export const DATA_UNITS = {
  bit: [1, 'bits'],
  B: [8, 'decimal'],
  kB: [8e3, 'decimal'],
  MB: [8e6, 'decimal'],
  GB: [8e9, 'decimal'],
  TB: [8e12, 'decimal'],
  KiB: [8 * 1024, 'binary'],
  MiB: [8 * 1024 ** 2, 'binary'],
  GiB: [8 * 1024 ** 3, 'binary'],
  TiB: [8 * 1024 ** 4, 'binary'],
};
const DECIMAL_LADDER = ['TB', 'GB', 'MB', 'kB', 'B'];
const BINARY_LADDER = ['TiB', 'GiB', 'MiB', 'KiB', 'B'];
// Table rows below this value are left out: they would read as zero.
const TABLE_FLOOR = 1e-6;

// Rounded to 12 significant digits: exact byte counts stay exact and binary
// floating point noise is removed. The page shows a readable number of decimals.
const sig = (x) => (x === 0 ? 0 : Number(x.toPrecision(12)));

// The largest unit of a ladder in which the amount is at least 1.
function readable(bits, ladder) {
  for (const u of ladder) {
    const n = bits / DATA_UNITS[u][0];
    if (n >= 1) return { n: sig(n), u };
  }
  return { n: sig(bits), u: 'bit' };
}

// The amount in one unit, or null when it would read as zero.
const inUnit = (bits, u) => {
  const n = sig(bits / DATA_UNITS[u][0]);
  return n >= TABLE_FLOOR ? { n, u } : null;
};

export function dsDataSize({ value, unit = 'GB' }) {
  if (!DATA_UNITS[unit]) throw new EngineInputError('invalid_option', 'unit');
  need(value, 'value', { exclusiveMin: true, max: 1e12 });
  const bits = value * DATA_UNITS[unit][0];
  const decimal = readable(bits, DECIMAL_LADDER);
  const binary = readable(bits, BINARY_LADDER);
  const rows = Object.entries(DATA_UNITS)
    .map(([u, [, system]]) => ({ unit: u, system, value: inUnit(bits, u) }))
    .filter((r) => r.value);
  const isBinary = DATA_UNITS[unit][1] === 'binary';
  const best = isBinary ? binary : decimal;
  // A stat that would repeat the headline is left out (null).
  return {
    values: {
      best,
      decimal,
      binary: isBinary ? null : binary,
      gb: best.u === 'GB' ? null : inUnit(bits, 'GB'),
      gib: best.u === 'GiB' ? null : inUnit(bits, 'GiB'),
      bytes: { n: sig(bits / 8), u: 'B' },
      bits: { n: sig(bits), u: 'bit' },
      rows,
    },
    assumptions: [
      'Decimal units use powers of 1000 (1 GB = 1000 MB), as storage makers usually do.',
      'Binary units use powers of 1024 (1 GiB = 1024 MiB); some operating systems and carriers count this way, sometimes with the decimal names.',
    ],
  };
}

// ---- Download time --------------------------------------------------------

// Bits per second in one unit of connection speed.
export const SPEED_UNITS = { kbps: 1e3, Mbps: 1e6, Gbps: 1e9, MBps: 8e6 };
// Illustrative speeds for the comparison table, in Mbps: round figures, not measurements.
export const TYPICAL_SPEEDS = [['g3', 2], ['g4', 20], ['g5', 100], ['fibre', 300]];
const SIZE_UNITS = ['kB', 'MB', 'GB', 'TB', 'KiB', 'MiB', 'GiB', 'TiB'];

const pad2 = (n) => String(n).padStart(2, '0');
const group = (n) => new Intl.NumberFormat('en-GB').format(n);

// "8.9 s", "7 min 24 s", "6 h 10 min 22 s", "2 d 03 h 15 min".
export function dsClock(seconds) {
  if (seconds < 0.1) return 'Under 0.1 s';
  if (seconds < 10) return `${round(seconds, 1)} s`;
  const t = Math.round(seconds);
  const d = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  if (d) return `${group(d)} d ${pad2(h)} h ${pad2(m)} min`;
  if (h) return `${h} h ${pad2(m)} min ${pad2(s)} s`;
  if (m) return `${m} min ${pad2(s)} s`;
  return `${s} s`;
}

export function dsDownloadTime({ size, sizeUnit = 'GB', speed, speedUnit = 'Mbps', overheadPct = 10 }) {
  if (!SIZE_UNITS.includes(sizeUnit)) throw new EngineInputError('invalid_option', 'sizeUnit');
  if (!SPEED_UNITS[speedUnit]) throw new EngineInputError('invalid_option', 'speedUnit');
  need(size, 'size', { exclusiveMin: true, max: 1e6 });
  need(speed, 'speed', { exclusiveMin: true, max: 1e6 });
  need(overheadPct, 'overheadPct', { max: 50 });
  const bits = size * DATA_UNITS[sizeUnit][0];
  const keep = 1 - overheadPct / 100;
  const bps = speed * SPEED_UNITS[speedUnit] * keep; // file data per second
  const seconds = bits / bps;
  const table = TYPICAL_SPEEDS.map(([key, mbps]) => {
    const s = bits / (mbps * 1e6 * keep);
    return { connection: key, mbps, seconds: round(s, 1), time: dsClock(s) };
  });
  return {
    values: {
      time: dsClock(seconds),
      // Below 0.1 s the seconds would read 0; below a minute the minutes add nothing.
      seconds: seconds < 0.1 ? null : round(seconds, 1),
      minutes: seconds < 60 ? null : round(seconds / 60, 2),
      effectiveMbps: round(bps / 1e6, 3),
      effectiveMBps: round(bps / 8e6, 3),
      megabits: sig(bits / 1e6),
      table,
    },
    assumptions: [
      'The overhead is the share of the connection speed taken by network protocols rather than file data.',
      'The speed is assumed steady for the whole download.',
    ],
  };
}

export const ENGINES = { EVERYDAY: { dsDataSize, dsDownloadTime } };
