// Local persistence for LIVDAR Tools, and validation of what comes back.
//
// A few tools keep the reader's list (ticks, stays, a trip) in this browser's
// localStorage so it survives a reload. Nothing is sent anywhere. What is read
// back is untrusted: another version of the page, an extension or the reader
// may have changed it, so every restore goes through a validator below that
// checks types, lengths, dates and numbers and returns null on anything it
// does not expect. The tool then starts from its default state instead of
// crashing or computing from a half-valid list.
//
// Plain JavaScript (no JSX) so the validators are unit tested under node.

import { isIsoDate } from './dates.js';
import { MAX_TRIPS } from './calc/schengen.js';
import { MAX_PEOPLE, MAX_EXPENSES } from './calc/expense-split.js';
import { CURRENCIES } from './money.js';

export const STORAGE_PREFIX = 'livdar-tools:';

// Every key a tool writes, so a reset clears exactly what the tool stored.
export const STORAGE_KEYS = {
  schengen: 'schengen',
  expenseSplit: 'expense-split',
  packingTicks: 'packing-ticks',
  movingTicks: 'moving-ticks',
};

function store() {
  // typeof guard: no window during server rendering or in node tests.
  return typeof window === 'undefined' ? null : window.localStorage;
}

// A storage failure (private mode, quota, blocked storage) is silent and
// harmless; so is unparseable JSON.
export function loadLocal(key, fallback) {
  try {
    const s = store();
    const raw = s ? s.getItem(STORAGE_PREFIX + key) : null;
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveLocal(key, value) {
  try {
    const s = store();
    if (s) s.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export function clearLocal(key) {
  try {
    const s = store();
    if (s) s.removeItem(STORAGE_PREFIX + key);
  } catch {
    /* storage unavailable */
  }
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
const isIndex = (v, length) => Number.isInteger(v) && v >= 0 && v < length;

// Schengen calculator: { trips: [{ entry, exit }] }, each date '' or a real
// calendar date. Returns the trips array to restore, or null.
export function restoreSchengen(saved) {
  if (!isPlainObject(saved) || !Array.isArray(saved.trips)) return null;
  const { trips } = saved;
  if (!trips.length || trips.length > MAX_TRIPS) return null;
  const out = [];
  for (const t of trips) {
    if (!isPlainObject(t)) return null;
    const entry = t.entry === undefined ? '' : t.entry;
    const exit = t.exit === undefined ? '' : t.exit;
    for (const d of [entry, exit]) if (d !== '' && !isIsoDate(d)) return null;
    out.push({ entry, exit });
  }
  return out;
}

export const NAME_MAX = 30;
export const LABEL_MAX = 60;
export const AMOUNT_TEXT_MAX = 64;
const CURRENCY_CODES = new Set(CURRENCIES.map(([c]) => c));

// Trip expense splitter: { currency, people: [name], expenses: [{ label,
// payer, amount, shares }] }. Amount is the text the reader typed (the tool
// validates it as a number when it computes); a finite number from an older
// save is accepted as its text. Returns a fresh state object, or null.
export function restoreExpenseSplit(saved) {
  if (!isPlainObject(saved)) return null;
  const { currency, people, expenses } = saved;
  if (typeof currency !== 'string' || !CURRENCY_CODES.has(currency)) return null;
  if (!Array.isArray(people) || people.length < 2 || people.length > MAX_PEOPLE) return null;
  if (!people.every((p) => typeof p === 'string' && p.length <= NAME_MAX)) return null;
  if (!Array.isArray(expenses) || !expenses.length || expenses.length > MAX_EXPENSES) return null;
  const out = [];
  for (const e of expenses) {
    if (!isPlainObject(e)) return null;
    const label = e.label === undefined ? '' : e.label;
    if (typeof label !== 'string' || label.length > LABEL_MAX) return null;
    let amount = e.amount === undefined ? '' : e.amount;
    if (typeof amount === 'number') {
      if (!Number.isFinite(amount)) return null;
      amount = String(amount);
    }
    if (typeof amount !== 'string' || amount.length > AMOUNT_TEXT_MAX) return null;
    if (!isIndex(e.payer, people.length)) return null;
    if (!Array.isArray(e.shares) || e.shares.length > people.length) return null;
    if (!e.shares.every((x) => isIndex(x, people.length))) return null;
    if (new Set(e.shares).size !== e.shares.length) return null;
    out.push({ label, payer: e.payer, amount, shares: [...e.shares].sort((a, b) => a - b) });
  }
  return { currency, people: [...people], expenses: out };
}

export const TICKS_MAX = 1000;
export const TICK_KEY_MAX = 300;

// Checklist ticks: { [item text]: boolean }. Returns a fresh object with no
// prototype (so a saved key such as "toString" or "__proto__" can never reach
// or shadow Object.prototype), or null. Keys that name an Object.prototype
// member are dropped: no checklist item uses one, and a lookup on a plain
// object would otherwise read them as already ticked.
export function restoreTicks(saved) {
  if (!isPlainObject(saved)) return null;
  const entries = Object.entries(saved);
  if (entries.length > TICKS_MAX) return null;
  const out = Object.create(null);
  for (const [k, v] of entries) {
    if (k.length > TICK_KEY_MAX || typeof v !== 'boolean') return null;
    if (v && !(k in Object.prototype)) out[k] = true;
  }
  return out;
}
