// LIVDAR Tools: what a tool restores from localStorage is validated, and the
// clear buttons remove exactly the stored key.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  STORAGE_PREFIX, STORAGE_KEYS, loadLocal, saveLocal, clearLocal,
  restoreSchengen, restoreExpenseSplit, restoreTicks, TICKS_MAX,
} from '../lib/toolkit/storage.js';
import { MAX_TRIPS } from '../lib/toolkit/calc/schengen.js';
import { MAX_PEOPLE, MAX_EXPENSES } from '../lib/toolkit/calc/expense-split.js';

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: (k) => { data.delete(k); },
  };
}

function withWindow(storage, fn) {
  const had = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const prev = globalThis.window;
  globalThis.window = { localStorage: storage };
  try { return fn(); } finally { if (had) globalThis.window = prev; else delete globalThis.window; }
}

test('Schengen: a valid saved list is restored as is', () => {
  const trips = [{ entry: '2026-03-01', exit: '2026-03-10' }, { entry: '2026-06-01', exit: '' }];
  assert.deepEqual(restoreSchengen({ trips }), trips);
  // Missing fields of an otherwise valid stay are read as empty.
  assert.deepEqual(restoreSchengen({ trips: [{ entry: '2026-01-05' }] }), [{ entry: '2026-01-05', exit: '' }]);
  // Extra keys are dropped, not carried into state.
  assert.deepEqual(restoreSchengen({ trips: [{ entry: '2026-01-05', exit: '2026-01-06', x: 1 }] }), [{ entry: '2026-01-05', exit: '2026-01-06' }]);
});

test('Schengen: malformed, oversized or impossible state falls back to the default', () => {
  const bad = [
    null, undefined, 'x', 42, [], {}, { trips: null }, { trips: 'a' }, { trips: [] },
    { trips: [null] }, { trips: ['2026-01-01'] }, { trips: [[]] },
    { trips: [{ entry: 20260101, exit: '' }] },
    { trips: [{ entry: '2026-02-30', exit: '' }] },
    { trips: [{ entry: '2026-1-1', exit: '' }] },
    { trips: [{ entry: '2026-01-01', exit: 'NaN' }] },
    { trips: [{ entry: '2026-01-01T00:00:00Z', exit: '' }] },
    { trips: Array.from({ length: MAX_TRIPS + 1 }, () => ({ entry: '2026-01-01', exit: '2026-01-02' })) },
  ];
  for (const b of bad) assert.equal(restoreSchengen(b), null, JSON.stringify(b)?.slice(0, 80));
  assert.equal(restoreSchengen({ trips: Array.from({ length: MAX_TRIPS }, () => ({ entry: '', exit: '' })) }).length, MAX_TRIPS);
});

const VALID_SPLIT = {
  currency: 'EUR',
  people: ['Ana', 'Ben', 'Cy'],
  expenses: [
    { label: 'Hotel', payer: 1, amount: '300', shares: [0, 1, 2] },
    { label: '', payer: 0, amount: '', shares: [2, 0] },
  ],
};

test('Expense split: a valid saved trip is restored, shares sorted, amounts kept as text', () => {
  const r = restoreExpenseSplit(structuredClone(VALID_SPLIT));
  assert.deepEqual(r, { ...VALID_SPLIT, expenses: [VALID_SPLIT.expenses[0], { ...VALID_SPLIT.expenses[1], shares: [0, 2] }] });
  // A finite number from an older save is accepted as its text.
  const n = restoreExpenseSplit({ ...VALID_SPLIT, expenses: [{ label: 'x', payer: 0, amount: 12.5, shares: [0] }] });
  assert.equal(n.expenses[0].amount, '12.5');
});

test('Expense split: malformed, oversized, NaN or out-of-range state falls back to the default', () => {
  const v = () => structuredClone(VALID_SPLIT);
  const mutate = (fn) => { const s = v(); fn(s); return s; };
  const bad = [
    null, 'x', [], {},
    mutate((s) => { s.currency = 'XXX'; }),
    mutate((s) => { s.currency = 1; }),
    mutate((s) => { s.people = 'Ana'; }),
    mutate((s) => { s.people = ['Ana']; }),
    mutate((s) => { s.people = Array.from({ length: MAX_PEOPLE + 1 }, (_, i) => 'P' + i); }),
    mutate((s) => { s.people[1] = 7; }),
    mutate((s) => { s.people[1] = 'x'.repeat(31); }),
    mutate((s) => { s.expenses = []; }),
    mutate((s) => { s.expenses = {}; }),
    mutate((s) => { s.expenses = Array.from({ length: MAX_EXPENSES + 1 }, () => ({ label: '', payer: 0, amount: '', shares: [0] })); }),
    mutate((s) => { s.expenses[0] = null; }),
    mutate((s) => { s.expenses[0].amount = NaN; }),
    mutate((s) => { s.expenses[0].amount = Infinity; }),
    mutate((s) => { s.expenses[0].amount = { v: 1 }; }),
    mutate((s) => { s.expenses[0].amount = '9'.repeat(65); }),
    mutate((s) => { s.expenses[0].label = 'x'.repeat(61); }),
    mutate((s) => { s.expenses[0].payer = 3; }),
    mutate((s) => { s.expenses[0].payer = -1; }),
    mutate((s) => { s.expenses[0].payer = 0.5; }),
    mutate((s) => { s.expenses[0].payer = '1'; }),
    mutate((s) => { s.expenses[0].payer = NaN; }),
    mutate((s) => { s.expenses[0].shares = 'all'; }),
    mutate((s) => { s.expenses[0].shares = [0, 0]; }),
    mutate((s) => { s.expenses[0].shares = [0, 5]; }),
    mutate((s) => { s.expenses[0].shares = [0, 1, 2, 3]; }),
  ];
  for (const b of bad) assert.equal(restoreExpenseSplit(b), null, JSON.stringify(b)?.slice(0, 120));
  // NaN survives JSON as null; the round trip through storage is rejected too.
  assert.equal(restoreExpenseSplit(JSON.parse(JSON.stringify(mutate((s) => { s.expenses[0].payer = NaN; })))), null);
});

test('Checklist ticks: booleans by item restored; anything else falls back', () => {
  assert.deepEqual({ ...restoreTicks({ Passport: true, Charger: false }) }, { Passport: true });
  for (const b of [null, 'x', [], [true], { a: 'yes' }, { a: 1 }, { ['x'.repeat(301)]: true }]) assert.equal(restoreTicks(b), null, JSON.stringify(b)?.slice(0, 60));
  const many = Object.fromEntries(Array.from({ length: TICKS_MAX + 1 }, (_, i) => ['i' + i, true]));
  assert.equal(restoreTicks(many), null);
  const proto = restoreTicks(JSON.parse('{"__proto__": true, "ok": true}'));
  assert.deepEqual(Object.keys(proto), ['ok']);
  assert.equal(Object.getPrototypeOf(proto), null);
});

test('restoreTicks drops Object.prototype member names and never exposes inherited members', () => {
  const r = restoreTicks(JSON.parse('{"toString": true, "constructor": true, "hasOwnProperty": true, "valueOf": true, "__proto__": true, "Passport": true}'));
  assert.deepEqual(Object.keys(r), ['Passport']);
  assert.equal(Object.getPrototypeOf(r), null);
  // A lookup for any name that is not a saved tick is undefined, including prototype names.
  for (const k of ['toString', 'constructor', 'hasOwnProperty', 'valueOf', '__proto__']) assert.equal(r[k], undefined, k);
  assert.equal(r.Passport, true);
  // Malformed input still falls back (null), so the tool starts from its defaults.
  assert.equal(restoreTicks(JSON.parse('{"toString": "yes"}')), null);
  assert.equal(restoreTicks(Object.create(null)), null);
});

test('the packing and moving checklists clear ticks by removing their key, not by writing {}', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (f) => readFileSync(new URL('../components/toolkit/' + f, import.meta.url), 'utf8');
  for (const [f, key] of [['tools/PackingTool.jsx', 'packingTicks'], ['tools/MovingChecklistTool.jsx', 'movingTicks']]) {
    const src = read(f);
    assert.match(src, /<SavedLocally onClear=\{clearSaved\} label="Clear ticks" \/>/, f);
    assert.match(src, new RegExp(`clearSaved = \\(\\) => \\{ clearLocal\\(STORAGE_KEYS\\.${key}\\); setTicked\\(\\{\\}\\); \\}`), f);
    assert.doesNotMatch(src, /saveLocal\([^)]*,\s*\{\}\)/, f);
  }
  // Behaviour: clearing removes the stored key entirely.
  const s = fakeStorage({ [STORAGE_PREFIX + STORAGE_KEYS.packingTicks]: '{"Passport":true}', [STORAGE_PREFIX + STORAGE_KEYS.movingTicks]: '{"Book movers":true}' });
  withWindow(s, () => {
    clearLocal(STORAGE_KEYS.packingTicks);
    clearLocal(STORAGE_KEYS.movingTicks);
  });
  assert.equal(s.data.has(STORAGE_PREFIX + STORAGE_KEYS.packingTicks), false);
  assert.equal(s.data.has(STORAGE_PREFIX + STORAGE_KEYS.movingTicks), false);
});

test('load, save and clear use the livdar-tools prefix; clear removes only that key', () => {
  const s = fakeStorage({ [STORAGE_PREFIX + STORAGE_KEYS.expenseSplit]: '{"keep":1}', other: 'x' });
  withWindow(s, () => {
    saveLocal(STORAGE_KEYS.schengen, { trips: [{ entry: '2026-01-01', exit: '2026-01-02' }] });
    assert.deepEqual(loadLocal(STORAGE_KEYS.schengen, null), { trips: [{ entry: '2026-01-01', exit: '2026-01-02' }] });
    clearLocal(STORAGE_KEYS.schengen);
    assert.equal(s.getItem(STORAGE_PREFIX + STORAGE_KEYS.schengen), null);
    assert.equal(loadLocal(STORAGE_KEYS.schengen, 'fallback'), 'fallback');
    assert.equal(s.getItem(STORAGE_PREFIX + STORAGE_KEYS.expenseSplit), '{"keep":1}');
    assert.equal(s.getItem('other'), 'x');
  });
});

test('storage failures and corrupt JSON are harmless; restore then yields the default', () => {
  const corrupt = fakeStorage({ [STORAGE_PREFIX + STORAGE_KEYS.schengen]: '{not json' });
  withWindow(corrupt, () => {
    assert.equal(loadLocal(STORAGE_KEYS.schengen, null), null);
    assert.equal(restoreSchengen(loadLocal(STORAGE_KEYS.schengen, null)), null);
  });
  const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('quota'); }, removeItem() { throw new Error('denied'); } };
  withWindow(throwing, () => {
    assert.equal(loadLocal(STORAGE_KEYS.schengen, 'fb'), 'fb');
    assert.doesNotThrow(() => saveLocal(STORAGE_KEYS.schengen, {}));
    assert.doesNotThrow(() => clearLocal(STORAGE_KEYS.schengen));
  });
  // No window (server rendering): nothing throws.
  assert.equal(loadLocal(STORAGE_KEYS.schengen, 'fb'), 'fb');
  assert.doesNotThrow(() => clearLocal(STORAGE_KEYS.schengen));
});

test('the Schengen and expense tools show the browser-only notice and wire a clear button to their key', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (f) => readFileSync(new URL('../components/toolkit/' + f, import.meta.url), 'utf8');
  assert.match(read('ui.jsx'), /Saved only in this browser\./);
  const schengen = read('tools/SchengenTool.jsx');
  assert.match(schengen, /<SavedLocally onClear=\{clearSaved\}/);
  assert.match(schengen, /clearSaved = \(\) => \{ clearLocal\(STORAGE_KEYS\.schengen\)/);
  assert.match(schengen, /restoreSchengen\(loadLocal\(STORAGE_KEYS\.schengen/);
  const split = read('tools/ExpenseSplitTool.jsx');
  assert.match(split, /<SavedLocally onClear=\{\(\) => \{ clearLocal\(STORAGE_KEYS\.expenseSplit\); setState\(START\); \}\}/);
  assert.match(split, /restoreExpenseSplit\(loadLocal\(STORAGE_KEYS\.expenseSplit/);
  for (const f of ['tools/PackingTool.jsx', 'tools/MovingChecklistTool.jsx']) assert.match(read(f), /restoreTicks\(loadLocal\(/, f);
});
