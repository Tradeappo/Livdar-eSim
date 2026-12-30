// Random tools: coin, numbers, dice, names, letters, cards, lottery, bingo,
// passwords. Engines stay pure: every draw is a function of a 256-bit seed
// (64 hex characters) that the page takes from crypto.getRandomValues in the
// browser ('@seed' default, see run.js) and replaces on "Generate again".
// The seed is expanded with SHA-256 in counter mode, so a draw is exactly as
// unpredictable as the seed, and the same seed always gives the same result
// (which is what makes the engines testable).
import { EngineInputError } from '../../core.js';
import { figure } from '../../figure.js';

// ---- SHA-256 (FIPS 180-4) ------------------------------------------------
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
export function sha256(bytes) {
  const len = bytes.length;
  const padded = new Uint8Array(((len + 9 + 63) >> 6) << 6);
  padded.set(bytes);
  padded[len] = 0x80;
  const bits = len * 8;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, Math.floor(bits / 2 ** 32));
  dv.setUint32(padded.length - 4, bits >>> 0);
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const W = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  const out = new Uint8Array(32);
  const ov = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) ov.setUint32(i * 4, H[i]);
  return out;
}
export const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

// ---- the random stream ---------------------------------------------------
export function rdSeedBytes(seed) {
  const s = String(seed ?? '').trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(s)) throw new EngineInputError('invalid_text', 'seed');
  return Uint8Array.from(s.match(/../g), (h) => parseInt(h, 16));
}

// Bytes from SHA-256(seed || domain || counter); `domain` separates the
// streams of different tools so one seed never gives related draws.
export function rdStream(seed, domain = '') {
  const key = rdSeedBytes(seed);
  const dom = new TextEncoder().encode(domain);
  let counter = 0;
  let block = new Uint8Array(0);
  let pos = 0;
  const next32 = () => {
    if (pos + 4 > block.length) {
      const msg = new Uint8Array(key.length + dom.length + 4);
      msg.set(key); msg.set(dom, key.length);
      new DataView(msg.buffer).setUint32(key.length + dom.length, counter++);
      block = sha256(msg); pos = 0;
    }
    const v = ((block[pos] << 24) | (block[pos + 1] << 16) | (block[pos + 2] << 8) | block[pos + 3]) >>> 0;
    pos += 4;
    return v;
  };
  // An unbiased integer in [0, n), n up to 2^53, by rejection sampling.
  const below = (n) => {
    if (!(n >= 1) || !Number.isSafeInteger(n)) throw new RangeError('n');
    if (n <= 2 ** 32) {
      const limit = Math.floor(2 ** 32 / n) * n;
      for (;;) { const v = next32(); if (v < limit) return v % n; }
    }
    const hiBits = Math.ceil(Math.log2(n)) - 32;
    for (;;) {
      const v = (next32() % 2 ** hiBits) * 2 ** 32 + next32();
      if (v < n) return v;
    }
  };
  const between = (lo, hi) => lo + below(hi - lo + 1);
  // Fisher-Yates on a copy; with k, only the first k positions are drawn.
  const shuffle = (arr, k = arr.length) => {
    const a = arr.slice();
    for (let i = 0; i < Math.min(k, a.length - 1); i++) {
      const j = i + below(a.length - i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, k);
  };
  return { next32, below, between, shuffle };
}

const int = (v, field, lo, hi) => {
  if (!Number.isInteger(v)) throw new EngineInputError('not_an_integer', field);
  if (v < lo) throw new EngineInputError('below_min', field);
  if (v > hi) throw new EngineInputError('above_max', field);
  return v;
};
const fmtNum = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ---- coin ------------------------------------------------------------------
export function rdCoin(input) {
  const flips = int(input.flips, 'flips', 1, 1000);
  const r = rdStream(input.seed, 'coin');
  const seq = Array.from({ length: flips }, () => (r.below(2) === 0 ? 'H' : 'T'));
  const heads = seq.filter((x) => x === 'H').length;
  let best = 0; let bestSide = seq[0]; let run = 0;
  seq.forEach((x, i) => { run = i && x === seq[i - 1] ? run + 1 : 1; if (run > best) { best = run; bestSide = x; } });
  const rows = seq.slice(0, 200).map((x, i) => ({ n: i + 1, side: x === 'H' ? 'Heads' : 'Tails' }));
  return {
    values: {
      headline: flips === 1 ? (seq[0] === 'H' ? 'Heads' : 'Tails') : `${heads} ${heads === 1 ? 'head' : 'heads'}, ${flips - heads} ${flips - heads === 1 ? 'tail' : 'tails'}`,
      heads, tails: flips - heads, headsPct: Math.round((heads / flips) * 1000) / 10,
      streak: flips > 1 ? `${best} ${bestSide === 'H' ? 'head' : 'tail'}${best === 1 ? '' : 's'} in a row` : null,
      sequence: seq.slice(0, 200).join(' '), rows,
    },
    assumptions: ['Each flip is an independent 50/50 draw from the browser\'s cryptographic random generator.'],
  };
}

// ---- numbers -----------------------------------------------------------
export function rdNumbers(input) {
  const places = int(input.decimals ?? 0, 'decimals', 0, 6);
  const scale = 10 ** places;
  const lo = Math.round(input.min * scale); const hi = Math.round(input.max * scale);
  if (!Number.isSafeInteger(lo) || Math.abs(input.min) > 1e12) throw new EngineInputError('below_min', 'min');
  if (!Number.isSafeInteger(hi) || Math.abs(input.max) > 1e12) throw new EngineInputError('above_max', 'max');
  if (hi < lo) throw new EngineInputError('below_min', 'max');
  const count = int(input.count, 'count', 1, 1000);
  const span = hi - lo + 1;
  if (!Number.isSafeInteger(span)) throw new EngineInputError('above_max', 'max');
  if (input.unique && count > span) throw new EngineInputError('above_max', 'count');
  const r = rdStream(input.seed, 'numbers');
  let picks;
  if (input.unique) {
    const seen = new Set(); picks = [];
    while (picks.length < count) { const v = lo + r.below(span); if (!seen.has(v)) { seen.add(v); picks.push(v); } }
  } else picks = Array.from({ length: count }, () => lo + r.below(span));
  if (input.sort) picks.sort((a, b) => a - b);
  const show = (v) => (places ? (v / scale).toFixed(places) : fmtNum(v));
  const nums = picks.map((v) => v / scale);
  const sum = nums.reduce((a, b) => a + b, 0);
  return {
    values: {
      headline: picks.slice(0, 50).map(show).join(', ') + (picks.length > 50 ? ' ...' : ''),
      count, possible: span, sum: count > 1 ? Math.round(sum * scale) / scale : null,
      mean: count > 1 ? Math.round((sum / count) * 1e6) / 1e6 : null,
      rows: picks.slice(0, 1000).map((v, i) => ({ n: i + 1, value: show(v) })),
    },
    assumptions: ['Every value in the range is equally likely.', 'Without "no repeats", a value can come up more than once.'],
  };
}

// ---- dice ------------------------------------------------------------------
export function rdDice(input) {
  const dice = int(input.dice, 'dice', 1, 100);
  const sides = int(input.sides === 'custom' ? input.customSides : Number(input.sides), input.sides === 'custom' ? 'customSides' : 'sides', 2, 1000);
  const mod = int(input.modifier ?? 0, 'modifier', -1000, 1000);
  const r = rdStream(input.seed, 'dice');
  const rolls = Array.from({ length: dice }, () => 1 + r.below(sides));
  const sum = rolls.reduce((a, b) => a + b, 0);
  const notation = `${dice}d${sides}${mod > 0 ? '+' + mod : mod < 0 ? mod : ''}`;
  return {
    values: {
      headline: String(sum + mod), notation, total: sum + mod, rollSum: sum,
      rolls: rolls.join(', '),
      range: `${dice + mod} to ${dice * sides + mod}`,
      average: Math.round((dice * (sides + 1) / 2 + mod) * 100) / 100,
      rows: rolls.map((v, i) => ({ n: i + 1, value: v })),
    },
    assumptions: ['Every face of every die is equally likely.'],
  };
}

// ---- lists: names, teams -------------------------------------------------
export function rdSplitList(text, field = 'items') {
  const s = String(text ?? '');
  const sep = /[;\n]/.test(s) ? /[;\n]+/ : /,+/;
  const items = s.split(sep).map((x) => x.trim()).filter(Boolean);
  if (items.length < 2) throw new EngineInputError('required', field);
  if (items.length > 500) throw new EngineInputError('above_max', field);
  return items;
}
export function rdPicker(input) {
  const items = rdSplitList(input.items);
  const r = rdStream(input.seed, 'picker');
  if (input.mode === 'teams') {
    const teams = int(input.teams, 'teams', 2, Math.min(50, items.length));
    const order = r.shuffle(items);
    const groups = Array.from({ length: teams }, () => []);
    order.forEach((x, i) => groups[i % teams].push(x));
    return {
      values: {
        headline: `${teams} teams of ${Math.floor(items.length / teams)}${items.length % teams ? ' or ' + Math.ceil(items.length / teams) : ''}`,
        entries: items.length, picked: null,
        rows: groups.map((g, i) => ({ n: `Team ${i + 1}`, value: g.join(', ') })),
      },
      assumptions: ['The list is shuffled, then dealt into the teams in turn, so team sizes differ by at most one.'],
    };
  }
  if (!['pick', 'order'].includes(input.mode)) throw new EngineInputError('invalid_option', 'mode');
  const k = input.mode === 'order' ? items.length : int(input.winners, 'winners', 1, items.length);
  const chosen = r.shuffle(items, k);
  return {
    values: {
      headline: input.mode === 'order' ? `${items.length} names in random order` : chosen.join(', '),
      entries: items.length, picked: input.mode === 'order' ? null : k,
      rows: chosen.map((x, i) => ({ n: i + 1, value: x })),
    },
    assumptions: ['Every entry has the same chance; an entry typed twice counts twice.', 'Nobody is picked twice in one draw.'],
  };
}

// ---- letters ---------------------------------------------------------------
export const ALPHABETS = {
  en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', de: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ', es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',
  fr: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', pl: 'AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ', pt: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  it: 'ABCDEFGHILMNOPQRSTUVZ', vowels: 'AEIOU', consonants: 'BCDFGHJKLMNPQRSTVWXYZ',
};
export function rdLetters(input) {
  const set = ALPHABETS[input.alphabet];
  if (!set) throw new EngineInputError('invalid_option', 'alphabet');
  const letters = [...set];
  const count = int(input.count, 'count', 1, 200);
  if (input.unique && count > letters.length) throw new EngineInputError('above_max', 'count');
  const r = rdStream(input.seed, 'letters');
  let out = input.unique ? r.shuffle(letters, count) : Array.from({ length: count }, () => letters[r.below(letters.length)]);
  if (input.case === 'lower') out = out.map((x) => x.toLowerCase());
  return {
    values: { headline: out.join(' '), count, poolSize: letters.length, rows: out.map((x, i) => ({ n: i + 1, value: x })) },
    assumptions: ['Every letter of the chosen alphabet is equally likely, whatever its frequency in words.'],
  };
}

// ---- cards -----------------------------------------------------------------
const SUITS = [['♠', 'spades'], ['♥', 'hearts'], ['♦', 'diamonds'], ['♣', 'clubs']];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export function rdCards(input) {
  const deck = [];
  for (const [sym, name] of SUITS) for (const rk of RANKS) deck.push({ card: rk + sym, name: `${rk} of ${name}` });
  if (input.jokers) { deck.push({ card: 'Joker', name: 'Joker (red)' }, { card: 'Joker', name: 'Joker (black)' }); }
  const count = int(input.count, 'count', 1, deck.length);
  const r = rdStream(input.seed, 'cards');
  const hand = r.shuffle(deck, count);
  return {
    values: { headline: hand.slice(0, 13).map((c) => c.card).join(' ') + (count > 13 ? ' ...' : ''), count, deckSize: deck.length, rows: hand.map((c, i) => ({ n: i + 1, value: c.card, name: c.name })) },
    assumptions: ['Cards are drawn without replacement from one well shuffled deck.'],
  };
}

// ---- lottery ---------------------------------------------------------------
const binom = (n, k) => { let r = 1n; for (let i = 0n; i < BigInt(k); i++) r = (r * (BigInt(n) - i)) / (i + 1n); return r; };
export function rdLottery(input) {
  const pick = int(input.pick, 'pick', 1, 20);
  const pool = int(input.pool, 'pool', pick, 100);
  const bonusPick = int(input.bonusPick ?? 0, 'bonusPick', 0, 5);
  const bonusPool = bonusPick ? int(input.bonusPool, 'bonusPool', bonusPick, 100) : 0;
  const lines = int(input.lines, 'lines', 1, 50);
  const r = rdStream(input.seed, 'lottery');
  const nums = (n) => Array.from({ length: n }, (_, i) => i + 1);
  const rows = Array.from({ length: lines }, (_, i) => {
    const main = r.shuffle(nums(pool), pick).sort((a, b) => a - b);
    const bonus = bonusPick ? r.shuffle(nums(bonusPool), bonusPick).sort((a, b) => a - b) : [];
    return { n: i + 1, value: main.join(' '), bonus: bonus.length ? bonus.join(' ') : '' };
  });
  const odds = binom(pool, pick) * (bonusPick ? binom(bonusPool, bonusPick) : 1n);
  return {
    values: {
      headline: rows[0].value + (rows[0].bonus ? ' + ' + rows[0].bonus : ''),
      format: `${pick} from ${pool}` + (bonusPick ? ` + ${bonusPick} from ${bonusPool}` : ''),
      odds: `1 in ${fmtNum(odds.toString())}`, lines, rows,
    },
    assumptions: ['Every combination is equally likely, in this generator and in the draw: no pick improves the odds.', 'The odds shown are for matching every number of one line.'],
  };
}

// ---- bingo -----------------------------------------------------------------
const B75 = ['B', 'I', 'N', 'G', 'O'];
export function rdBingo(input) {
  const kind = input.kind;
  if (!['75', '90'].includes(kind)) throw new EngineInputError('invalid_option', 'kind');
  const total = kind === '75' ? 75 : 90;
  const drawn = int(input.drawn, 'drawn', 1, total);
  const r = rdStream(input.seed, 'bingo' + kind);
  const order = r.shuffle(Array.from({ length: total }, (_, i) => i + 1));
  const call = (n) => (kind === '75' ? `${B75[Math.floor((n - 1) / 15)]} ${n}` : String(n));
  const calls = order.slice(0, drawn);
  // A card from the same seed, in its own stream: 75-ball 5x5 with a free
  // centre (each column 15 numbers); 90-ball shows the drawn board instead.
  let card = null;
  if (kind === '75') {
    const c = rdStream(input.seed, 'bingocard');
    const cols = B75.map((_, i) => c.shuffle(Array.from({ length: 15 }, (__, j) => i * 15 + j + 1), 5));
    card = [0, 1, 2, 3, 4].map((row) => ({ n: row + 1, B: cols[0][row], I: cols[1][row], N: row === 2 ? 'FREE' : cols[2][row], G: cols[3][row], O: cols[4][row] }));
  }
  return {
    values: {
      headline: call(calls[calls.length - 1]), last: call(calls[calls.length - 1]), drawn, left: total - drawn,
      called: calls.map(call).join(', '),
      sorted: calls.slice().sort((a, b) => a - b).join(' '),
      rows: calls.map((n, i) => ({ n: i + 1, value: call(n) })), card,
      board: rdBingoBoard(kind, calls),
    },
    assumptions: ['Numbers are drawn without replacement; raising "numbers drawn" with the same game continues the same sequence.'],
  };
}

// The board of the game: every number of the drum in its place, the numbers
// called so far marked and the latest one outlined. 75 ball: a column per
// letter B I N G O, 15 numbers each; 90 ball: rows of ten, 1 to 10 at the top.
function rdBingoBoard(kind, calls) {
  const is75 = kind === '75';
  const dx = is75 ? 34 : 27; const dy = is75 ? 17 : 26;
  const total = is75 ? 75 : 90;
  const at = (n) => (is75 ? [Math.floor((n - 1) / 15), (n - 1) % 15] : [(n - 1) % 10, Math.floor((n - 1) / 10)]);
  const centre = (n) => { const [c, r] = at(n); return [c * dx, -r * dy]; };
  const called = new Set(calls);
  const last = calls[calls.length - 1];
  const cell = (n, style) => { const [x, y] = centre(n); return { type: 'rect', at: [x - (dx - 2) / 2, y - (dy - 2) / 2], w: dx - 2, h: dy - 2, style }; };
  const all = Array.from({ length: total }, (_, i) => i + 1);
  const sorted = calls.slice().sort((a, b) => a - b);
  return figure({
    shapes: [
      ...all.map((n) => cell(n, n === last ? 'highlight' : called.has(n) ? 'fill' : 'muted')),
    ],
    labels: [
      ...(is75 ? B75.map((letter, c) => ({ at: [c * dx, dy], dir: 'c', fixed: true, text: letter, style: 'strong', aria: false })) : []),
      ...all.map((n) => ({ at: centre(n), dir: 'c', fixed: true, style: 'small', aria: false, value: n, format: 'int' })),
    ],
    note: 'marks',
    maxScale: 1.6,
    aria: [
      { word: 'calledCount', value: calls.length, format: 'int' },
      { word: 'left', value: total - calls.length, format: 'int' },
      { word: 'latest', value: last, format: 'int' },
      ...sorted.map((n) => (is75 ? { text: B75[Math.floor((n - 1) / 15)], value: n, format: 'int', join: 'space' } : { value: n, format: 'int' })),
    ],
  });
}

// ---- passwords -------------------------------------------------------------
const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digits: '0123456789',
  symbols: '!#$%&()*+,-./:;<=>?@[]^_{|}~',
};
const AMBIGUOUS = /[Il1O0o|]/g;
export function rdPassword(input) {
  const length = int(input.length, 'length', 8, 128);
  const count = int(input.count ?? 1, 'count', 1, 20);
  const chosen = ['lower', 'upper', 'digits', 'symbols'].filter((k) => input[k]);
  if (!chosen.length) throw new EngineInputError('required', 'lower');
  const sets = chosen.map((k) => (input.noAmbiguous ? SETS[k].replace(AMBIGUOUS, '') : SETS[k]));
  if (length < sets.length) throw new EngineInputError('below_min', 'length');
  const pool = sets.join('');
  const r = rdStream(input.seed, 'password');
  // Draw from the whole pool; redraw the whole password until it holds every
  // chosen kind, so each allowed password stays equally likely.
  const one = () => {
    for (;;) {
      const p = Array.from({ length }, () => pool[r.below(pool.length)]).join('');
      if (sets.every((s) => [...p].some((ch) => s.includes(ch)))) return p;
    }
  };
  const list = Array.from({ length: count }, one);
  const bits = Math.floor(length * Math.log2(pool.length));
  return {
    values: {
      headline: list[0], bits, poolSize: pool.length,
      strength: bits >= 100 ? 'Very strong' : bits >= 80 ? 'Strong' : bits >= 60 ? 'Reasonable' : 'Weak',
      rows: list.map((p, i) => ({ n: i + 1, value: p })),
    },
    assumptions: ['Created in your browser from its cryptographic random generator; it is never sent anywhere.', 'Entropy counts the length and the size of the character pool, the strength of a password nobody can guess.'],
  };
}

export const ENGINES = { EVERYDAY: { rdCoin, rdNumbers, rdDice, rdPicker, rdLetters, rdCards, rdLottery, rdBingo, rdPassword } };
