import { toNumber } from './core.js';

// Unit presets: a select field may declare
//   presets: { <option value>: { <field name>: value, ... } }
// When the select changes, every field that still holds the preset value of
// the previous option (so the reader has not typed over it) takes the preset
// value of the new option. Values the reader entered are never replaced.
// Example: a unit select with presets { ft: { depth: 3 }, m: { depth: 0.075 } }.
// Form state keeps numbers as strings, also inside list rows; compare and
// store presets in that shape.
const norm = (v) => (Array.isArray(v) ? v.map((row) => Object.fromEntries(Object.entries(row).map(([k, x]) => [k, typeof x === 'number' ? String(x) : x]))) : v);
const same = (a, b) => a !== undefined && b !== undefined && (Array.isArray(a) || Array.isArray(b) ? JSON.stringify(norm(a)) === JSON.stringify(norm(b)) : String(a) === String(b));

// A switch between two ways of giving one figure (`switchConverts` on the
// select): the field of the new way takes the figure that means the same as
// the one the reader sees now, so the result does not jump to a different
// answer. Kinds:
//   percentOrNew: { base, percent, amount } with the options 'percent' and
//     'amount': a change in percent of `base`, or the new amount itself
//     (5% of 45,000 is a new pay of 47,250). A target that already means the
//     same, to the cent or the hundredth of a percent, is kept, so switching
//     back and forth never drifts. Nothing changes when a figure cannot be
//     read or the base is not above zero.
// Values are read and written in the page's number format (numberFormat,
// toNumber in core.js): "47250", "6,67" on a page that writes a decimal comma.
const round2 = (x) => Math.round(x * 100) / 100;
const CONVERTERS = {
  percentOrNew(spec, from, to, read) {
    const base = read(spec.base);
    if (!(base > 0)) return null;
    if (from === 'percent' && to === 'amount') {
      const p = read(spec.percent);
      if (!Number.isFinite(p)) return null;
      const n = round2(base * (1 + p / 100));
      const kept = read(spec.amount);
      return Number.isFinite(kept) && round2(((kept - base) / base) * 100) === round2(p) ? null : { [spec.amount]: n };
    }
    if (from === 'amount' && to === 'percent') {
      const n = read(spec.amount);
      if (!Number.isFinite(n)) return null;
      const p = round2(((n - base) / base) * 100);
      const kept = read(spec.percent);
      return Number.isFinite(kept) && round2(base * (1 + kept / 100)) === round2(n) ? null : { [spec.percent]: p };
    }
    return null;
  },
};

function convertOnSwitch(tool, field, state, value, numberFormat) {
  const spec = field.switchConverts;
  const fn = spec && CONVERTERS[spec.kind];
  if (!fn || state[field.name] === value) return null;
  // An emptied field reads as its default, as validate() reads it.
  const read = (name) => {
    const f = tool.inputs.find((x) => x.name === name);
    const v = state[name];
    const blank = v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
    return toNumber(blank ? (f ? f.default : undefined) : v, numberFormat);
  };
  const out = fn(spec, state[field.name], value, read);
  if (!out) return null;
  const write = (n) => (numberFormat === 'comma' ? String(n).replace('.', ',') : String(n));
  return Object.fromEntries(Object.entries(out).map(([k, n]) => [k, write(n)]));
}

// `opts.numberFormat`: how the page writes numbers ('point', 'comma' or null,
// numberFormatOf in core.js), for a switch that converts a figure.
export function applyPresets(tool, state, name, value, opts = {}) {
  const field = tool.inputs.find((f) => f.name === name);
  const next = { ...state, [name]: value };
  if (!field) return next;
  const converted = field.switchConverts ? convertOnSwitch(tool, field, state, value, opts.numberFormat || null) : null;
  if (converted) Object.assign(next, converted);
  if (!field.presets) return next;
  const from = field.presets[state[name]] || {};
  const to = field.presets[value] || {};
  for (const [key, v] of Object.entries(to)) {
    const target = tool.inputs.find((f) => f.name === key);
    if (!target) continue;
    const current = state[key];
    const untouched = current === undefined || current === '' || same(current, from[key]);
    if (untouched) next[key] = target.type === 'number' || target.type === 'integer' ? String(v) : target.type === 'list' ? norm(v) : v;
  }
  return next;
}
