// Family random: SHA-256 test vectors, the seeded stream (determinism,
// unbiased ranges, domain separation) and exact results for a fixed seed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  sha256, toHex, rdStream, rdSeedBytes, rdCoin, rdNumbers, rdDice, rdPicker, rdLetters, rdCards, rdLottery, rdBingo, rdPassword, rdSplitList,
} from '../lib/tools-engine/families/random/engines.js';
import { EngineInputError } from '../lib/tools-engine/core.js';
import { TOOLS } from '../lib/tools-engine/families/random/tools.js';
import { resolveDefaults } from '../lib/tools-engine/run.js';

const Z = '0'.repeat(64);
const S1 = '0123456789abcdef'.repeat(4);
const enc = (s) => new TextEncoder().encode(s);
const throwsCode = (fn, code, field) => assert.throws(fn, (e) => e instanceof EngineInputError && e.code === code && (!field || e.field === field));

test('sha256: FIPS 180-4 vectors and agreement with node:crypto', () => {
  assert.equal(toHex(sha256(enc('abc'))), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(toHex(sha256(enc(''))), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(toHex(sha256(enc('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'))), '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
  for (const n of [55, 56, 63, 64, 65, 119, 1000]) {
    const s = 'x'.repeat(n);
    assert.equal(toHex(sha256(enc(s))), createHash('sha256').update(s).digest('hex'), `length ${n}`);
  }
});

test('stream: seed format, determinism, domain separation', () => {
  throwsCode(() => rdSeedBytes('abc'), 'invalid_text', 'seed');
  throwsCode(() => rdSeedBytes('g'.repeat(64)), 'invalid_text', 'seed');
  assert.equal(rdSeedBytes(S1.toUpperCase()).length, 32);
  const a = rdStream(S1, 'd'); const b = rdStream(S1, 'd'); const c = rdStream(S1, 'e');
  const xs = Array.from({ length: 20 }, () => a.next32());
  assert.deepEqual(Array.from({ length: 20 }, () => b.next32()), xs);
  assert.notDeepEqual(Array.from({ length: 20 }, () => c.next32()), xs);
  // The first word is the first 4 bytes of SHA-256(seed || domain || counter 0).
  const msg = new Uint8Array([...rdSeedBytes(S1), ...enc('d'), 0, 0, 0, 0]);
  assert.equal(xs[0], parseInt(createHash('sha256').update(msg).digest('hex').slice(0, 8), 16));
});

test('stream: below(n) stays in range and is close to uniform', () => {
  const r = rdStream(Z, 'uniform');
  const counts = new Array(7).fill(0);
  const N = 70000;
  for (let i = 0; i < N; i++) { const v = r.below(7); assert.ok(v >= 0 && v < 7); counts[v]++; }
  // Chi-square with 6 degrees of freedom: 22.46 is the 0.1% critical value.
  const chi = counts.reduce((s, c) => s + (c - N / 7) ** 2 / (N / 7), 0);
  assert.ok(chi < 22.46, `chi square ${chi}`);
  for (let i = 0; i < 200; i++) { const v = r.below(2 ** 40 + 3); assert.ok(Number.isSafeInteger(v) && v >= 0 && v < 2 ** 40 + 3); }
  assert.equal(r.below(1), 0);
  const sh = r.shuffle([1, 2, 3, 4, 5]);
  assert.deepEqual(sh.slice().sort(), [1, 2, 3, 4, 5]);
});

test('coin: counts add up, one flip names the side', () => {
  const one = rdCoin({ seed: Z, flips: 1 }).values;
  assert.ok(['Heads', 'Tails'].includes(one.headline));
  assert.equal(one.streak, null);
  const many = rdCoin({ seed: S1, flips: 1000 }).values;
  assert.equal(many.heads + many.tails, 1000);
  assert.ok(many.heads > 430 && many.heads < 570, String(many.heads));
  assert.equal(many.rows.length, 200);
  assert.deepEqual(rdCoin({ seed: S1, flips: 1000 }).values, many);
  throwsCode(() => rdCoin({ seed: Z, flips: 0 }), 'below_min', 'flips');
  throwsCode(() => rdCoin({ seed: Z, flips: 1001 }), 'above_max', 'flips');
});

test('numbers: range, no repeats, decimals, sorting, errors', () => {
  const v = rdNumbers({ seed: S1, min: 1, max: 10, count: 10, unique: true, sort: true }).values;
  assert.deepEqual(v.rows.map((r) => r.value), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  assert.equal(v.sum, 55);
  assert.equal(v.possible, 10);
  const d = rdNumbers({ seed: Z, min: 0, max: 1, count: 50, decimals: 2 }).values;
  for (const r of d.rows) { assert.match(r.value, /^[01]\.\d\d$/); assert.ok(Number(r.value) <= 1); }
  assert.equal(d.possible, 101);
  const neg = rdNumbers({ seed: Z, min: -5, max: -1, count: 100 }).values;
  for (const r of neg.rows) assert.ok(Number(r.value) >= -5 && Number(r.value) <= -1);
  throwsCode(() => rdNumbers({ seed: Z, min: 1, max: 5, count: 6, unique: true }), 'above_max', 'count');
  throwsCode(() => rdNumbers({ seed: Z, min: 10, max: 1, count: 1 }), 'below_min', 'max');
});

test('dice: totals, notation and range', () => {
  const v = rdDice({ seed: S1, dice: 3, sides: '6', modifier: 2 }).values;
  const rolls = v.rolls.split(', ').map(Number);
  assert.equal(rolls.length, 3);
  for (const x of rolls) assert.ok(x >= 1 && x <= 6);
  assert.equal(v.total, rolls.reduce((a, b) => a + b, 0) + 2);
  assert.equal(v.notation, '3d6+2');
  assert.equal(v.range, '5 to 20');
  assert.equal(v.average, 12.5);
  assert.equal(rdDice({ seed: Z, dice: 1, sides: 'custom', customSides: 3, modifier: -1 }).values.notation, '1d3-1');
  throwsCode(() => rdDice({ seed: Z, dice: 1, sides: 'custom', customSides: 1, modifier: 0 }), 'below_min', 'customSides');
});

test('picker: winners are distinct, order is a permutation, teams balanced', () => {
  const list = 'Ana, Ben, Chloe, David, Emma, Farid, Grace';
  const w = rdPicker({ seed: S1, items: list, mode: 'pick', winners: 3 }).values;
  const names = w.rows.map((r) => r.value);
  assert.equal(new Set(names).size, 3);
  const o = rdPicker({ seed: S1, items: list, mode: 'order' }).values;
  assert.deepEqual(o.rows.map((r) => r.value).sort(), rdSplitList(list).sort());
  const t = rdPicker({ seed: S1, items: list, mode: 'teams', teams: 3 }).values;
  assert.equal(t.headline, '3 teams of 2 or 3');
  assert.deepEqual(t.rows.map((r) => r.value.split(', ').length).sort(), [2, 2, 3]);
  assert.deepEqual(rdSplitList('Smith, J.; Doe, A.'), ['Smith, J.', 'Doe, A.']);
  throwsCode(() => rdPicker({ seed: Z, items: 'Solo', mode: 'pick', winners: 1 }), 'required', 'items');
  throwsCode(() => rdPicker({ seed: Z, items: 'A, B', mode: 'pick', winners: 3 }), 'above_max', 'winners');
});

test('letters, cards: pools and no repeats', () => {
  const l = rdLetters({ seed: S1, alphabet: 'pl', count: 32, unique: true, case: 'upper' }).values;
  assert.equal(new Set(l.rows.map((r) => r.value)).size, 32);
  assert.equal(l.poolSize, 32);
  assert.match(rdLetters({ seed: Z, alphabet: 'vowels', count: 5, unique: false, case: 'lower' }).values.headline, /^[aeiou]( [aeiou]){4}$/);
  throwsCode(() => rdLetters({ seed: Z, alphabet: 'it', count: 22, unique: true, case: 'upper' }), 'above_max', 'count');
  const c = rdCards({ seed: S1, count: 52, jokers: false }).values;
  assert.equal(new Set(c.rows.map((r) => r.name)).size, 52);
  assert.equal(rdCards({ seed: Z, count: 54, jokers: true }).values.deckSize, 54);
  throwsCode(() => rdCards({ seed: Z, count: 53, jokers: false }), 'above_max', 'count');
});

test('lottery: odds are exact and lines valid', () => {
  assert.equal(rdLottery({ seed: Z, pick: 6, pool: 49, bonusPick: 0, lines: 1 }).values.odds, '1 in 13,983,816');
  assert.equal(rdLottery({ seed: Z, pick: 5, pool: 50, bonusPick: 2, bonusPool: 12, lines: 1 }).values.odds, '1 in 139,838,160');
  assert.equal(rdLottery({ seed: Z, pick: 5, pool: 69, bonusPick: 1, bonusPool: 26, lines: 1 }).values.odds, '1 in 292,201,338');
  const v = rdLottery({ seed: S1, pick: 6, pool: 49, bonusPick: 0, lines: 5 }).values;
  for (const r of v.rows) {
    const n = r.value.split(' ').map(Number);
    assert.equal(new Set(n).size, 6);
    assert.deepEqual(n, n.slice().sort((a, b) => a - b));
    for (const x of n) assert.ok(x >= 1 && x <= 49);
  }
  throwsCode(() => rdLottery({ seed: Z, pick: 6, pool: 5, bonusPick: 0, lines: 1 }), 'below_min', 'pool');
});

test('bingo: the same game continues, letters match columns, card is valid', () => {
  const a = rdBingo({ seed: S1, kind: '75', drawn: 5 }).values;
  const b = rdBingo({ seed: S1, kind: '75', drawn: 6 }).values;
  assert.ok(b.called.startsWith(a.called));
  for (const call of b.called.split(', ')) {
    const [L, n] = call.split(' ');
    assert.equal('BINGO'[Math.floor((Number(n) - 1) / 15)], L);
  }
  assert.equal(a.left, 70);
  assert.equal(a.card[2].N, 'FREE');
  for (const row of a.card) for (const [i, L] of ['B', 'I', 'N', 'G', 'O'].entries()) if (row[L] !== 'FREE') assert.ok(row[L] > i * 15 && row[L] <= i * 15 + 15);
  const all = rdBingo({ seed: Z, kind: '90', drawn: 90 }).values;
  assert.equal(new Set(all.rows.map((r) => r.value)).size, 90);
  assert.equal(all.card, null);
  throwsCode(() => rdBingo({ seed: Z, kind: '75', drawn: 76 }), 'above_max', 'drawn');
});

test('password: length, every chosen kind present, entropy, look-alikes left out', () => {
  const v = rdPassword({ seed: S1, length: 16, lower: true, upper: true, digits: true, symbols: true, count: 20 }).values;
  assert.equal(v.poolSize, 90);
  assert.equal(v.bits, 103);
  assert.equal(v.strength, 'Very strong');
  for (const { value: p } of v.rows) {
    assert.equal(p.length, 16);
    assert.match(p, /[a-z]/); assert.match(p, /[A-Z]/); assert.match(p, /[0-9]/); assert.match(p, /[^A-Za-z0-9]/);
  }
  const na = rdPassword({ seed: Z, length: 64, lower: true, upper: true, digits: true, symbols: false, noAmbiguous: true, count: 5 }).values;
  for (const { value: p } of na.rows) assert.doesNotMatch(p, /[Il1O0o|]/);
  assert.equal(rdPassword({ seed: Z, length: 20, lower: true, upper: false, digits: false, symbols: false }).values.bits, 94);
  throwsCode(() => rdPassword({ seed: Z, length: 16, lower: false, upper: false, digits: false, symbols: false }), 'required', 'lower');
  throwsCode(() => rdPassword({ seed: Z, length: 7, lower: true }), 'below_min', 'length');
});

test('tools: every random tool has a hidden @seed field and the random flag', () => {
  for (const t of TOOLS()) {
    const s = t.inputs.find((f) => f.name === 'seed');
    assert.ok(s && s.hidden && s.default === '@seed', t.slug);
    assert.equal(t.random, true, t.slug);
    assert.equal(resolveDefaults(t, { today: '2027-01-15', seed: S1 }).seed, S1);
    assert.equal(resolveDefaults(t, { today: '2027-01-15' }).seed, Z);
  }
});
