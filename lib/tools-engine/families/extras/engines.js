// Family extras: engine functions (owned by its builder).
//
// Everyday extras: a cash counter by denomination, class attendance, test
// grades, the Javanese weton and the selamatan memorial days, phone keypad
// text, the western sun sign, today's date in other calendars, plywood sheets
// and board and batten layouts. Pure functions; every input is checked here.
// Nothing reads the clock: '@today' defaults are resolved by the page.

import { EngineInputError, isIsoDate, round } from '../../core.js';
import { isoWeek } from '../../engines/everyday.js';
import { lunarParts } from '../../engines/lunisolar.js';

const DAY = 86400000;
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
const ceilSafe = (x) => Math.ceil(x - 1e-9);

// ---- Dates (UTC day numbers, days since 1970-01-01) -------------------------------

const dayNum = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY; };
const isoOf = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const weekdayOf = (n) => new Date(n * DAY).getUTCDay(); // 0 Sunday
const mod = (a, b) => ((a % b) + b) % b;
function needDate(s, field, minYear = 1583, maxYear = 9999) {
  if (!isIsoDate(s)) throw err('invalid_date', field);
  const y = Number(s.slice(0, 4));
  if (y < minYear) throw err('below_min', field);
  if (y > maxYear) throw err('above_max', field);
  return dayNum(s);
}
const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const addYearsIso = (s, k) => {
  const [y, m, d] = s.split('-').map(Number);
  const last = new Date(Date.UTC(y + k, m, 0)).getUTCDate();
  return `${String(y + k).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
};

// ---- 1. Money counter -------------------------------------------------------------

// Banknotes and coins in circulation, as listed by each central bank or mint
// (checked 2026-12). Values in the currency's main unit.
export const EX_CASH = {
  EUR: { notes: [5, 10, 20, 50, 100, 200, 500], coins: [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2] },
  USD: { notes: [1, 2, 5, 10, 20, 50, 100], coins: [0.01, 0.05, 0.1, 0.25, 0.5, 1] },
  GBP: { notes: [5, 10, 20, 50], coins: [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2] },
  CHF: { notes: [10, 20, 50, 100, 200, 1000], coins: [0.05, 0.1, 0.2, 0.5, 1, 2, 5] },
  PLN: { notes: [10, 20, 50, 100, 200, 500], coins: [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5] },
  BRL: { notes: [2, 5, 10, 20, 50, 100, 200], coins: [0.05, 0.1, 0.25, 0.5, 1] },
  JPY: { notes: [1000, 2000, 5000, 10000], coins: [1, 5, 10, 50, 100, 500] },
  IDR: { notes: [1000, 2000, 5000, 10000, 20000, 50000, 75000, 100000], coins: [100, 200, 500, 1000] },
  KRW: { notes: [1000, 5000, 10000, 50000], coins: [10, 50, 100, 500] },
  CAD: { notes: [5, 10, 20, 50, 100], coins: [0.05, 0.1, 0.25, 0.5, 1, 2] },
  AUD: { notes: [5, 10, 20, 50, 100], coins: [0.05, 0.1, 0.2, 0.5, 1, 2] },
  INR: { notes: [10, 20, 50, 100, 200, 500], coins: [0.5, 1, 2, 5, 10, 20] },
};
const MILLI = 1000; // sums in thousandths of the main unit, so 0.1 x 3 is exactly 0.3

export function exMoneyCount({ items, currency }) {
  if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) throw err('invalid_option', 'currency');
  if (!Array.isArray(items) || !items.length) throw err('invalid_list', 'items');
  if (items.length > 40) throw err('too_many_items', 'items');
  const set = EX_CASH[currency] || null;
  const merged = new Map();
  items.forEach((row, i) => {
    const value = need(row.value, `items.${i}.value`, { exclusiveMin: 0, max: 1e6 });
    const count = need(row.count, `items.${i}.count`, { min: 0, max: 1e5, int: true });
    const kindIn = pickOpt(row.kind ?? 'auto', ['auto', 'note', 'coin'], `items.${i}.kind`);
    const v = Math.round(value * MILLI) / MILLI;
    if (v <= 0) throw err('below_min', `items.${i}.value`);
    let kind = kindIn;
    if (kind === 'auto') kind = set ? (set.notes.includes(v) ? 'note' : set.coins.includes(v) ? 'coin' : 'unknown') : 'unknown';
    const key = `${kind}:${v}`;
    const prev = merged.get(key);
    merged.set(key, { value: v, kind, count: (prev ? prev.count : 0) + count });
  });
  if (set) {
    for (const v of set.notes) if (!merged.has(`note:${v}`)) merged.set(`note:${v}`, { value: v, kind: 'note', count: 0 });
    for (const v of set.coins) if (!merged.has(`coin:${v}`)) merged.set(`coin:${v}`, { value: v, kind: 'coin', count: 0 });
  }
  const order = { note: 0, coin: 1, unknown: 2 };
  const rows = [...merged.values()].sort((a, b) => order[a.kind] - order[b.kind] || b.value - a.value);
  let total = 0; let notes = 0; let coins = 0; let other = 0; let noteCount = 0; let coinCount = 0; let otherCount = 0;
  const table = rows.map((r) => {
    const sub = Math.round(r.value * MILLI) * r.count;
    total += sub;
    if (r.kind === 'note') { notes += sub; noteCount += r.count; } else if (r.kind === 'coin') { coins += sub; coinCount += r.count; } else { other += sub; otherCount += r.count; }
    const listed = set ? (r.kind === 'note' ? set.notes.includes(r.value) : r.kind === 'coin' ? set.coins.includes(r.value) : false) : null;
    return { value: r.value, kind: r.kind, count: r.count, subtotal: sub / MILLI, status: set === null ? 'noList' : listed ? 'current' : 'notListed' };
  });
  const list = (a) => a.map((x) => String(x)).join(', ');
  return {
    values: {
      total: total / MILLI,
      notesTotal: notes / MILLI,
      coinsTotal: coins / MILLI,
      otherTotal: other ? other / MILLI : null,
      noteCount, coinCount,
      otherCount: otherCount || null,
      pieces: noteCount + coinCount + otherCount,
      denominations: set ? `Notes: ${list(set.notes)}. Coins: ${list(set.coins)}.` : null,
      rows: table,
    },
    assumptions: [
      'Each row is the face value times the number of pieces; rows with the same value and kind are added together.',
      'Totals are exact to a thousandth of the main unit and shown with the decimals of the chosen currency.',
      set ? 'The denomination list of this currency comes from its central bank or mint (checked 2026-12).' : 'There is no built in denomination list for this currency: every row is counted as typed.',
    ],
  };
}

// ---- 2. Attendance ------------------------------------------------------------------

const TARGETS = [50, 60, 65, 70, 75, 80, 85, 90, 95];
// Target in hundredths of a percent (7500 = 75%), so every step is exact integer arithmetic.
function attendanceAt(a, t, P) {
  const ok = 10000 * a >= P * t;
  const need = ok ? 0 : P >= 10000 ? null : Math.ceil((P * t - 10000 * a) / (10000 - P));
  const miss = !ok ? 0 : P === 0 ? null : Math.floor((10000 * a - P * t) / P);
  return { ok, need, miss };
}

export function exAttendance({ attended, total, target, remaining = 0 }) {
  need(total, 'total', { min: 1, max: 100000, int: true });
  need(attended, 'attended', { min: 0, max: 100000, int: true });
  if (attended > total) throw err('above_max', 'attended');
  need(target, 'target', { min: 1, max: 100 });
  need(remaining, 'remaining', { min: 0, max: 100000, int: true });
  const P = Math.round(target * 100);
  const { ok, need: needRun, miss } = attendanceAt(attended, total, P);
  const pct = round((attended * 100) / total, 2);
  let mustAttend = null; let canSkip = null; let finalIfAll = null; let planStatus = null;
  if (remaining > 0) {
    const req = Math.max(0, Math.ceil((P * (total + remaining) - 10000 * attended) / 10000));
    finalIfAll = round(((attended + remaining) * 100) / (total + remaining), 2);
    if (req > remaining) planStatus = 'outOfReach';
    else { mustAttend = req; canSkip = remaining - req; planStatus = 'reachable'; }
  }
  const table = [...new Set([...TARGETS, round(P / 100, 2)])].sort((x, y) => x - y).map((tp) => {
    const r = attendanceAt(attended, total, Math.round(tp * 100));
    return { target: tp, status: r.ok ? 'meets' : 'below', need: r.need, miss: r.miss };
  });
  return {
    values: {
      percent: pct,
      status: ok ? 'meets' : needRun === null ? 'never' : 'below',
      needInARow: ok ? 0 : needRun,
      canMiss: ok ? miss : 0,
      missed: total - attended,
      mustAttend, canSkip, finalIfAll, planStatus,
      rows: table,
    },
    assumptions: [
      'Attendance is the sessions attended divided by the sessions held so far.',
      'Sessions needed in a row assumes you attend every session from now on; sessions you can miss assumes you attend none of them.',
      'Counts are rounded so the target is met, never just missed.',
    ],
  };
}

// ---- 3. Test grade --------------------------------------------------------------------

// Common US letter grade scales (school and teacher conventions; check yours).
export const EX_SCALES = {
  ten: [[90, 'A'], [80, 'B'], [70, 'C'], [60, 'D'], [0, 'F']],
  plusminus: [[97, 'A+'], [93, 'A'], [90, 'A-'], [87, 'B+'], [83, 'B'], [80, 'B-'], [77, 'C+'], [73, 'C'], [70, 'C-'], [67, 'D+'], [63, 'D'], [60, 'D-'], [0, 'F']],
  seven: [[93, 'A'], [85, 'B'], [77, 'C'], [70, 'D'], [0, 'F']],
};
const EPS = 1e-9;
export const exLetter = (pct, scale) => EX_SCALES[scale].find(([min]) => pct + EPS >= min)[1];

export function exTestGrade({ mode = 'wrong', total, wrong = 0, earned = 0, scale = 'ten' }) {
  pickOpt(mode, ['wrong', 'points'], 'mode');
  pickOpt(scale, Object.keys(EX_SCALES), 'scale');
  need(total, 'total', { exclusiveMin: 0, max: 1000 });
  let correct; let lost;
  if (mode === 'wrong') {
    if (!Number.isInteger(total)) throw err('not_an_integer', 'total');
    need(wrong, 'wrong', { min: 0, max: 1000, int: true });
    if (wrong > total) throw err('above_max', 'wrong');
    correct = total - wrong; lost = wrong;
  } else {
    need(earned, 'earned', { min: 0, max: 1000 });
    if (earned > total) throw err('above_max', 'earned');
    correct = earned; lost = round(total - earned, 6);
  }
  const exact = (correct * 100) / total;
  const pct = round(exact, 2);
  const letter = exLetter(exact, scale);
  const bands = EX_SCALES[scale];
  const idx = bands.findIndex(([, l]) => l === letter);
  let toNext = null; let nextLetter = null;
  if (idx > 0) {
    const [min, l] = bands[idx - 1];
    nextLetter = l;
    const needed = (min * total) / 100;
    toNext = mode === 'wrong' ? ceilSafe(needed) - correct : round(needed - correct, 2);
  }
  let rows = null;
  if (Number.isInteger(total) && total <= 100) {
    rows = Array.from({ length: total + 1 }, (_, k) => {
      const p = ((total - k) * 100) / total;
      return { lost: k, score: total - k, pct: round(p, 2), letter: exLetter(p, scale) };
    });
  }
  return {
    values: {
      percent: pct, letter, correct: round(correct, 6), lost, perItem: round(100 / total, 4),
      nextLetter, toNext, rows,
    },
    assumptions: [
      'Score = points earned (or questions right) divided by the total, times 100.',
      'The letter is read from the unrounded percentage: 89.99% is not an A on a 90% cutoff.',
      'Letter grade scales are conventions that differ between schools and teachers.',
    ],
  };
}

// ---- 4. Weton (Javanese weekday and pasaran) -----------------------------------------

export const EX_PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];
export const EX_PASARAN_NEPTU = [5, 9, 7, 4, 8];
export const EX_DAY_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const EX_DAY_JV = ['Ngahad', 'Senen', 'Selasa', 'Rebo', 'Kemis', 'Jemuwah', 'Setu'];
export const EX_DAY_NEPTU = [5, 4, 3, 7, 8, 6, 9];
// Anchor: 17 August 1945 (day -8903) was Jumat Legi; so was 8 July 1633 (day
// -122898), the epoch of the Javanese calendar. Both give (day - 2) mod 5 = 0.
export const exPasaranIndex = (n) => mod(n - 2, 5);
export function exWetonOf(n) {
  const w = weekdayOf(n); const p = exPasaranIndex(n);
  return { weekday: w, pasaran: p, name: `${EX_DAY_ID[w]} ${EX_PASARAN[p]}`, neptu: EX_DAY_NEPTU[w] + EX_PASARAN_NEPTU[p] };
}

export function exWeton({ date }) {
  const n = needDate(date, 'date');
  const wt = exWetonOf(n);
  const rows = Array.from({ length: 10 }, (_, k) => ({ n: k + 1, date: isoOf(n + 35 * (k + 1)), days: 35 * (k + 1) }));
  const prev = isoOf(n - 35);
  return {
    values: {
      weton: wt.name,
      javanese: `${EX_DAY_JV[wt.weekday]} ${EX_PASARAN[wt.pasaran]}`,
      weekday: WEEKDAY_KEYS[wt.weekday],
      dayNeptu: EX_DAY_NEPTU[wt.weekday],
      pasaran: EX_PASARAN[wt.pasaran],
      pasaranNeptu: EX_PASARAN_NEPTU[wt.pasaran],
      neptu: wt.neptu,
      next: rows[0].date,
      previous: prev,
      rows,
    },
    assumptions: [
      'The five day pasaran cycle (Legi, Pahing, Pon, Wage, Kliwon) runs without a break, so a weton repeats every 35 days.',
      'Anchored on 17 August 1945, a Jumat Legi, and checked against 8 July 1633, the epoch of the Javanese calendar, also Jumat Legi.',
      'A Javanese day traditionally starts at sunset: a birth after sunset is often counted with the next weton.',
    ],
  };
}

// ---- 5. Selamatan memorial days ---------------------------------------------------------

// Day numbers in the traditional count (the day of death is day 1) and the
// matching rules of thumb (weekday and pasaran counted from the day of death).
const SELAMATAN = [
  { key: 'nelung', day: 3, rule: 'lusarlu' },
  { key: 'mitung', day: 7, rule: 'tusaro' },
  { key: 'matang', day: 40, rule: 'masarma' },
  { key: 'nyatus', day: 100, rule: 'rosarma' },
  { key: 'mendak1', day: 354, rule: 'patsarpat', years: 1 },
  { key: 'mendak2', day: 708, rule: 'jisarlu', years: 2 },
  { key: 'nyewu', day: 1000, rule: 'nemsarma' },
];

export function exSelamatan({ death, convention = 'traditional', mendak = 'javanese', from }) {
  const d0 = needDate(death, 'death');
  pickOpt(convention, ['traditional', 'elapsed'], 'convention');
  pickOpt(mendak, ['javanese', 'gregorian'], 'mendak');
  const today = needDate(from, 'from');
  const shift = convention === 'traditional' ? -1 : 0;
  const rows = SELAMATAN.map((s) => {
    const n = s.years && mendak === 'gregorian' ? dayNum(addYearsIso(death, s.years)) : d0 + s.day + shift;
    const wt = exWetonOf(n);
    return {
      event: s.key, day: n - d0 + 1, after: n - d0, date: isoOf(n), weton: wt.name,
      rule: convention === 'traditional' && !(s.years && mendak === 'gregorian') ? s.rule : null,
      status: n < today ? 'past' : n === today ? 'today' : 'upcoming',
    };
  });
  const next = rows.find((r) => r.status !== 'past');
  return {
    values: {
      nextDate: next ? next.date : rows[rows.length - 1].date,
      nextEvent: next ? next.event : 'allPassed',
      daysUntil: next ? dayNum(next.date) - today : null,
      deathWeton: exWetonOf(d0).name,
      nyewu: rows[rows.length - 1].date,
      rows,
    },
    assumptions: [
      convention === 'traditional'
        ? 'Traditional count: the day of death is day 1, so the 7th day falls 6 days after it.'
        : 'Elapsed count: day 1 is the day after the death, so the 7th day falls 7 days after it.',
      mendak === 'javanese'
        ? 'Mendak pisan and mendak pindo use the Javanese lunar year of 354 days, as in the patsarpat and jisarlu rules.'
        : 'Mendak pisan and mendak pindo fall on the Gregorian anniversary of the death.',
      'A Javanese day starts at sunset: a death after sunset is often counted from the next day.',
    ],
  };
}

// ---- 6. T9 and multi-tap keypad text ---------------------------------------------------

const KEYS = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
const LETTER_KEY = {};
for (const [k, s] of Object.entries(KEYS)) [...s].forEach((ch, i) => { LETTER_KEY[ch] = [k, i + 1]; });
const PUNCT = '.,?!1';
const strip = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd');

function keyFor(ch) {
  if (ch === ' ') return { key: '0', presses: 1 };
  if (LETTER_KEY[ch]) return { key: LETTER_KEY[ch][0], presses: LETTER_KEY[ch][1] };
  if (/[2-9]/.test(ch)) return { key: ch, presses: KEYS[ch].length + 1 };
  if (ch === '0') return { key: '0', presses: 2 };
  if (PUNCT.includes(ch)) return { key: '1', presses: PUNCT.indexOf(ch) + 1 };
  return null;
}

export function exT9({ mode = 'encode', text = '', digits = '', keypad = 'multitap' }) {
  pickOpt(mode, ['encode', 'decode'], 'mode');
  pickOpt(keypad, ['multitap', 't9'], 'keypad');
  if (mode === 'encode') {
    if (typeof text !== 'string' || !text.trim()) throw err('required', 'text');
    if (text.length > 160) throw err('too_long', 'text');
    const skipped = new Set();
    const kept = [...strip(text.toLowerCase()).replace(/\s/g, ' ')].filter((ch) => (keyFor(ch) ? true : (skipped.add(ch), false)));
    const chars = [...kept.join('').replace(/ +/g, ' ').trim()];
    const rows = []; let t9 = ''; const taps = []; let presses = 0;
    for (const ch of chars) {
      const k = keyFor(ch);
      t9 += k.key; presses += k.presses;
      taps.push(k.key.repeat(k.presses));
      rows.push({ char: ch === ' ' ? 'space' : ch, key: k.key, presses: k.presses, taps: k.key.repeat(k.presses) });
    }
    if (!rows.length) throw err('invalid_text', 'text');
    return {
      values: {
        result: t9, reading: null, multitap: taps.join(' '), presses, keys: t9.length,
        words: t9.split('0').filter(Boolean).join(' ') || null,
        skipped: skipped.size ? [...skipped].join(' ') : null,
        options: null, combinations: null, rows,
      },
      assumptions: [
        'Standard phone keypad (ITU E.161): 2 abc, 3 def, 4 ghi, 5 jkl, 6 mno, 7 pqrs, 8 tuv, 9 wxyz, 0 space.',
        'T9 needs one press per letter and the phone picks the word; multi-tap presses a key once per letter position, with a pause between letters on the same key.',
        'Accents are dropped (é is typed as e); punctuation on key 1 follows a common order that varies by phone.',
      ],
    };
  }
  if (typeof digits !== 'string' || !digits.trim()) throw err('required', 'digits');
  if (digits.length > 160) throw err('too_long', 'digits');
  const clean = digits.trim().replace(/\s+/g, ' ');
  if (!/^[0-9 ]+$/.test(clean)) throw err('invalid_text', 'digits');
  // Multi-tap reading: runs of the same key, a space or a new key ends a letter.
  const runs = clean.match(/(\d)\1*/g) || [];
  const cycle = (k) => (k === '0' ? ' 0' : k === '1' ? PUNCT : KEYS[k] + k);
  const reading = runs.map((r) => { const c = cycle(r[0]); return c[(r.length - 1) % c.length]; }).join('');
  const onlyDigits = clean.replace(/ /g, '');
  let combos = 1n;
  const opts = [...onlyDigits].map((d) => {
    const letters = d === '0' ? 'space' : d === '1' ? 'punctuation' : KEYS[d];
    if (KEYS[d]) combos *= BigInt(KEYS[d].length);
    return letters;
  });
  const rows = [...onlyDigits].map((d, i) => ({ char: String(i + 1), key: d, presses: null, taps: opts[i] }));
  const options = [...onlyDigits].map((d) => (KEYS[d] ? `[${KEYS[d]}]` : d === '0' ? '[ ]' : '[1]')).join('');
  return {
    values: {
      result: keypad === 'multitap' ? reading.toUpperCase() : options,
      reading: keypad === 'multitap' ? null : reading.toUpperCase(),
      multitap: null, presses: onlyDigits.length, keys: onlyDigits.length,
      words: null, skipped: null,
      options: keypad === 'multitap' ? options : null,
      combinations: combos > 10n ** 15n ? `${combos.toString().length} digit number` : combos.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','),
      rows,
    },
    assumptions: [
      'Multi-tap reading: a run of presses of one key gives one letter; type a space between two letters on the same key (44 444 is hi).',
      'Each T9 digit stands for 3 or 4 letters; the phone picks the word from its dictionary, so the letter options show every possibility.',
    ],
  };
}

// ---- 7. Western zodiac (sun sign) ------------------------------------------------------

// Common tropical date ranges [month, first day]; sources differ by a day at the cusps.
export const EX_SIGNS = [
  { key: 'capricorn', start: [12, 22], end: [1, 19], element: 'earth', modality: 'cardinal' },
  { key: 'aquarius', start: [1, 20], end: [2, 18], element: 'air', modality: 'fixed' },
  { key: 'pisces', start: [2, 19], end: [3, 20], element: 'water', modality: 'mutable' },
  { key: 'aries', start: [3, 21], end: [4, 19], element: 'fire', modality: 'cardinal' },
  { key: 'taurus', start: [4, 20], end: [5, 20], element: 'earth', modality: 'fixed' },
  { key: 'gemini', start: [5, 21], end: [6, 20], element: 'air', modality: 'mutable' },
  { key: 'cancer', start: [6, 21], end: [7, 22], element: 'water', modality: 'cardinal' },
  { key: 'leo', start: [7, 23], end: [8, 22], element: 'fire', modality: 'fixed' },
  { key: 'virgo', start: [8, 23], end: [9, 22], element: 'earth', modality: 'mutable' },
  { key: 'libra', start: [9, 23], end: [10, 22], element: 'air', modality: 'cardinal' },
  { key: 'scorpio', start: [10, 23], end: [11, 21], element: 'water', modality: 'fixed' },
  { key: 'sagittarius', start: [11, 22], end: [12, 21], element: 'fire', modality: 'mutable' },
];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const md = ([m, d]) => `${d} ${MON[m - 1]}`;
const signIndex = (m, d) => {
  const v = m * 100 + d;
  for (let i = 1; i < 12; i++) { const s = EX_SIGNS[i]; const e = s.end; if (v >= s.start[0] * 100 + s.start[1] && v <= e[0] * 100 + e[1]) return i; }
  return 0;
};

export function exZodiac({ birth }) {
  needDate(birth, 'birth');
  const [, m, d] = birth.split('-').map(Number);
  const i = signIndex(m, d);
  const s = EX_SIGNS[i];
  const v = m * 100 + d;
  let cusp = null;
  if (v === s.start[0] * 100 + s.start[1] || (m === 12 && d === 22 && i === 0)) cusp = EX_SIGNS[(i + 11) % 12].key;
  else if (v === s.end[0] * 100 + s.end[1]) cusp = EX_SIGNS[(i + 1) % 12].key;
  return {
    values: {
      sign: s.key, element: s.element, modality: s.modality,
      range: `${md(s.start)} to ${md(s.end)}`,
      opposite: EX_SIGNS[(i + 6) % 12].key,
      cusp,
      rows: [3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2].map((k) => ({ sign: EX_SIGNS[k].key, range: `${md(EX_SIGNS[k].start)} to ${md(EX_SIGNS[k].end)}`, element: EX_SIGNS[k].element, modality: EX_SIGNS[k].modality, yours: k === i ? 'yours' : null })),
    },
    assumptions: [
      'Tropical zodiac with the common date ranges; the Sun changes sign on a slightly different day and hour each year.',
      'For entertainment only: no prediction or personality claim is made.',
    ],
  };
}

// ---- 8. Today's date in other calendars ----------------------------------------------

const ISLAMIC = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
const PERSIAN = ['Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const BRANCHES = ['zi', 'chou', 'yin', 'mao', 'chen', 'si', 'wu', 'wei', 'shen', 'you', 'xu', 'hai'];
const ERA_NAMES = { reiwa: 'Reiwa', heisei: 'Heisei', showa: 'Showa', taisho: 'Taisho', meiji: 'Meiji' };

function parts(cal, t, opts) {
  const out = {};
  for (const p of new Intl.DateTimeFormat(`en-u-ca-${cal}`, { timeZone: 'UTC', ...opts }).formatToParts(t)) out[p.type] = p.value;
  return out;
}

export function exCalendars(dateIso) {
  const n = dayNum(dateIso);
  const t = n * DAY + DAY / 2;
  const rows = [];
  const isl = (cal) => { const p = parts(cal, t, { year: 'numeric', month: 'numeric', day: 'numeric' }); return `${Number(p.day)} ${ISLAMIC[Number(p.month) - 1]} ${p.year} AH`; };
  rows.push({ calendar: 'islamicCivil', date: isl('islamic-civil') });
  rows.push({ calendar: 'islamicUmalqura', date: isl('islamic-umalqura') });
  { const p = parts('hebrew', t, { year: 'numeric', month: 'long', day: 'numeric' }); rows.push({ calendar: 'hebrew', date: `${Number(p.day)} ${p.month} ${p.year} AM` }); }
  { const p = parts('persian', t, { year: 'numeric', month: 'numeric', day: 'numeric' }); rows.push({ calendar: 'persian', date: `${Number(p.day)} ${PERSIAN[Number(p.month) - 1]} ${p.year} AP` }); }
  {
    // Corrected where ICU puts a New Moon or a solar term on the wrong day
    // (engines/lunisolar.js); the cyclic year name is read on 1 July of the
    // lunar year, a day always inside it.
    const p = lunarParts('chinese', t);
    const yn = parts('chinese', Date.UTC(p.year, 6, 1), { year: 'numeric', month: 'long', day: 'numeric' }).yearName || '';
    const branch = BRANCHES.indexOf(yn.split('-')[1]);
    const animal = branch >= 0 ? `, year of the ${ANIMALS[branch]}` : '';
    rows.push({ calendar: 'chinese', date: `Day ${p.day} of ${p.leap ? 'leap ' : ''}month ${p.month}, ${yn} year${animal}` });
  }
  {
    const p = parts('japanese', t, { year: 'numeric', month: 'numeric', day: 'numeric', era: 'long' });
    const era = ERA_NAMES[String(p.era || '').toLowerCase()] || p.era;
    rows.push({ calendar: 'japanese', date: `${era} ${p.year}, ${Number(p.day)} ${MONTHS_EN[Number(p.month) - 1]}` });
  }
  { const p = parts('buddhist', t, { year: 'numeric', month: 'numeric', day: 'numeric' }); rows.push({ calendar: 'buddhist', date: `${Number(p.day)} ${MONTHS_EN[Number(p.month) - 1]} ${p.year} BE` }); }
  { const p = parts('roc', t, { year: 'numeric', month: 'numeric', day: 'numeric' }); rows.push({ calendar: 'roc', date: `Minguo ${p.year}, ${Number(p.day)} ${MONTHS_EN[Number(p.month) - 1]}` }); }
  { const p = parts('indian', t, { year: 'numeric', month: 'long', day: 'numeric' }); rows.push({ calendar: 'indian', date: `${Number(p.day)} ${p.month} ${p.year} Saka` }); }
  rows.push({ calendar: 'weton', date: exWetonOf(n).name });
  return rows;
}

export function exTodaysDate({ date }) {
  const n = needDate(date, 'date', 1900, 2100);
  const [y, m] = date.split('-').map(Number);
  const jan1 = dayNum(`${date.slice(0, 4)}-01-01`);
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const doy = n - jan1 + 1;
  const [wy, w] = isoWeek(n * DAY);
  const q = Math.ceil(m / 3);
  return {
    values: {
      date,
      iso: date,
      weekday: WEEKDAY_KEYS[weekdayOf(n)],
      dayOfYear: doy,
      daysLeft: (leap ? 366 : 365) - doy,
      isoWeek: `${wy}-W${String(w).padStart(2, '0')}`,
      quarter: `Q${q} ${y}`,
      daysInYear: leap ? 366 : 365,
      unixDay: n,
      rows: exCalendars(date),
    },
    assumptions: [
      'Other calendars come from the Unicode CLDR and ICU calendar rules built into your browser, so a given date always gives the same result.',
      'Islamic and Hebrew religious dates can differ by a day where months start with the sighting of the moon or a local authority decision.',
      'A day is taken from midnight to midnight; Islamic, Hebrew and Javanese days traditionally begin at sunset.',
    ],
  };
}

// ---- 9. Plywood and OSB sheets ------------------------------------------------------------

const FT2_M2 = 0.09290304;
export const EX_SHEETS = {
  '4x8': { w: 1219.2, l: 2438.4, label: '4 x 8 ft' },
  '1220x2440': { w: 1220, l: 2440, label: '1220 x 2440 mm' },
  '1250x2500': { w: 1250, l: 2500, label: '1250 x 2500 mm' },
  '600x2400': { w: 600, l: 2400, label: '600 x 2400 mm' },
};
const fmtN = (x, d = 2) => String(round(x, d));

export function exPlywood({ unit = 'us', surface = 'floor', length, width, slope = 0, openings = 0, sheet = '4x8', wastePct = 10, price = 0 }) {
  pickOpt(unit, ['us', 'metric'], 'unit');
  pickOpt(surface, ['floor', 'wall', 'roof'], 'surface');
  pickOpt(sheet, Object.keys(EX_SHEETS), 'sheet');
  need(length, 'length', { exclusiveMin: 0, max: 1000 });
  need(width, 'width', { exclusiveMin: 0, max: 1000 });
  need(slope, 'slope', { min: 0, max: 60 });
  need(openings, 'openings', { min: 0, max: 1e6 });
  need(wastePct, 'wastePct', { min: 0, max: 50 });
  need(price, 'price', { min: 0, max: 1e6 });
  const au = unit === 'us' ? 'ft²' : 'm²';
  const lu = unit === 'us' ? 'ft' : 'm';
  const factor = surface === 'roof' && slope > 0 ? 1 / Math.cos((slope * Math.PI) / 180) : 1;
  const gross = length * width * factor;
  if (openings >= gross) throw err('above_max', 'openings');
  const net = gross - openings;
  const toM2 = unit === 'us' ? FT2_M2 : 1;
  const netM2 = net * toM2;
  const sh = EX_SHEETS[sheet];
  const sheetM2 = (sh.w * sh.l) / 1e6;
  const sheetArea = sheetM2 / toM2;
  const noWaste = ceilSafe(netM2 / sheetM2);
  const withWaste = ceilSafe((netM2 * (1 + wastePct / 100)) / sheetM2);
  // Grid layout of whole sheets over the plain rectangle, best of both orientations.
  const lenM = length * (unit === 'us' ? 0.3048 : 1); const widM = width * factor * (unit === 'us' ? 0.3048 : 1);
  const a = ceilSafe((lenM * 1000) / sh.l) * ceilSafe((widM * 1000) / sh.w);
  const b = ceilSafe((lenM * 1000) / sh.w) * ceilSafe((widM * 1000) / sh.l);
  const grid = Math.min(a, b);
  const rows = [
    { step: 'Surface area', working: `${fmtN(length)} x ${fmtN(width)} ${lu}${factor !== 1 ? ` / cos ${fmtN(slope)}°` : ''} = ${fmtN(gross)} ${au}` },
    { step: 'Less openings', working: `${fmtN(gross)} - ${fmtN(openings)} = ${fmtN(net)} ${au}` },
    { step: 'Sheet area', working: `${sh.label} = ${fmtN(sheetArea, 3)} ${au}` },
    { step: 'Sheets, no extra', working: `${fmtN(net)} / ${fmtN(sheetArea, 3)} = ${fmtN(net / sheetArea, 2)}, rounded up to ${noWaste}` },
    { step: `With ${fmtN(wastePct)}% extra`, working: `${fmtN(net)} x ${fmtN(1 + wastePct / 100, 4)} / ${fmtN(sheetArea, 3)} = ${fmtN((net * (1 + wastePct / 100)) / sheetArea, 2)}, rounded up to ${withWaste}` },
  ];
  return {
    values: {
      sheets: withWaste, noWaste, extra: withWaste - noWaste, grid,
      gross: { n: round(gross, 2), u: au }, openingsArea: { n: round(openings, 2), u: au },
      net: { n: round(net, 2), u: au },
      netAlt: unit === 'us' ? { n: round(netM2, 2), u: 'm²' } : { n: round(netM2 / FT2_M2, 1), u: 'ft²' },
      sheetArea: { n: round(sheetArea, 3), u: au },
      cost: price > 0 ? round(withWaste * price, 2) : null,
      rows,
    },
    assumptions: [
      'Sheets = net area times (1 + extra percent) divided by the area of one sheet, rounded up.',
      'The extra for cuts and offcuts is a convention (often 10%); use more for many cuts, angles or a small area.',
      surface === 'roof' && slope > 0 ? 'Roof: the length and width are measured flat (on plan) and divided by the cosine of the slope.' : 'The length and width are measured on the surface itself.',
    ],
  };
}

// ---- 10. Board and batten ---------------------------------------------------------------

export function exBoardBatten({ unit = 'us', mode = 'accent', wallWidth, wallHeight, batten, gap, board, boardGap = 0, ends = true, rails = 0, stock }) {
  pickOpt(unit, ['us', 'metric'], 'unit');
  pickOpt(mode, ['accent', 'siding'], 'mode');
  need(wallWidth, 'wallWidth', { min: 1, max: 1000 });
  need(wallHeight, 'wallHeight', { min: 0.5, max: 100 });
  need(batten, 'batten', { exclusiveMin: 0, max: 1000 });
  need(gap, 'gap', { exclusiveMin: 0, max: 10000 });
  need(board, 'board', { exclusiveMin: 0, max: 2000 });
  need(boardGap, 'boardGap', { min: 0, max: 100 });
  need(rails, 'rails', { min: 0, max: 20, int: true });
  need(stock, 'stock', { min: 1, max: 40 });
  const us = unit === 'us';
  const big = us ? 304.8 : 1000; // mm per ft or per m
  const small = us ? 25.4 : 1; // mm per in or per mm
  const su = us ? 'in' : 'mm'; const bu = us ? 'ft' : 'm';
  const W = wallWidth * big; const H = wallHeight * big; const b = batten * small; const S = stock * big;
  const sq = (mm) => ({ n: round(mm / small, us ? 2 : 1), u: su });
  const alt = (mm) => (us ? { n: round(mm / 10, 1), u: 'cm' } : { n: round(mm / 25.4, 2), u: 'in' });
  let count; let actualGap = null; let boards = null; let lastBoard = null; let endGap = null; let pitch; let firstEdge = 0;
  if (mode === 'accent') {
    const g = gap * small;
    if ((ends ? 2 : 1) * b > W) throw err('above_max', 'batten');
    const nf = ends ? (W + g) / (b + g) : (W - g) / (b + g);
    const lo = ends ? 2 : 1; const hi = Math.floor((W + 1e-9) / b);
    const gapFor = (k) => (ends ? (W - k * b) / (k - 1) : (W - k * b) / (k + 1));
    const cands = [Math.floor(nf), Math.ceil(nf)].map((k) => Math.min(hi, Math.max(lo, k)));
    count = cands.reduce((best, k) => (Math.abs(gapFor(k) - g) < Math.abs(gapFor(best) - g) - 1e-9 ? k : best), cands[0]);
    actualGap = gapFor(count);
    pitch = b + actualGap;
    firstEdge = ends ? 0 : actualGap;
  } else {
    const B = board * small; const bg = boardGap * small;
    if (B > W) throw err('above_max', 'board');
    // Each board takes its width plus one gap; the last board is cut to the
    // width left. Where more than a board is left (by one gap at most), the
    // board stays whole and the rest of the wall is left open, and shown:
    // 31 boards of 7.25 in and 30 gaps of 0.5 in leave 0.25 in of 240 in.
    boards = Math.max(1, ceilSafe(W / (B + bg)));
    const left = W - (boards - 1) * (B + bg);
    lastBoard = Math.min(B, left);
    endGap = left - lastBoard > 1e-6 ? left - lastBoard : null;
    count = boards - 1;
    pitch = B + bg;
    firstEdge = B + bg / 2 - b / 2;
  }
  const verticalLen = count * H;
  const railLen = mode === 'accent' ? rails * W : 0;
  const perVertical = ceilSafe(H / S);
  const pieces = count * perVertical + (railLen ? ceilSafe(railLen / S) : 0);
  const boardLen = boards ? boards * H : 0;
  const rows = Array.from({ length: Math.min(count, 200) }, (_, i) => {
    const left = firstEdge + i * pitch;
    return { n: i + 1, left: `${round(left / small, us ? 2 : 1)} ${su}`, center: `${round((left + b / 2) / small, us ? 2 : 1)} ${su}`, leftAlt: us ? `${round(left / 10, 1)} cm` : `${round(left / 25.4, 2)} in` };
  });
  return {
    values: {
      count,
      gap: actualGap === null ? null : sq(actualGap), gapAlt: actualGap === null ? null : alt(actualGap),
      spacing: sq(pitch), spacingAlt: alt(pitch),
      boards, lastBoard: lastBoard === null ? null : sq(lastBoard), endGap: endGap === null ? null : sq(endGap),
      battenLength: { n: round((verticalLen + railLen) / big, 2), u: bu },
      battenLengthAlt: us ? { n: round((verticalLen + railLen) / 1000, 2), u: 'm' } : { n: round((verticalLen + railLen) / 304.8, 1), u: 'ft' },
      boardLength: boards ? { n: round(boardLen / big, 2), u: bu } : null,
      pieces,
      rows,
    },
    assumptions: [
      mode === 'accent'
        ? 'Battens are spaced evenly: the gap is adjusted from your target so every gap across the wall is the same.'
        : 'Board and batten siding: one batten covers each joint between boards; the last board is cut to fit, or stays whole with a strip no wider than one gap left open at the end.',
      'Lengths of batten add the vertical battens and any full width horizontal rails, without extra for cuts.',
      'Stock pieces assume each vertical batten is cut from whole pieces and rails may be joined.',
    ],
  };
}

export const ENGINES = { EVERYDAY: { exMoneyCount, exAttendance, exTestGrade, exWeton, exSelamatan, exT9, exZodiac, exTodaysDate, exPlywood, exBoardBatten } };
