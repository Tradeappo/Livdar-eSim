// The form state of an engine tool before the browser has run: the same on
// the server render and the browser's first render, so the server can render
// the first result and the browser hydrates without a difference.

import { resolveDefaults } from './run-core.js';
import { languageOf } from './i18n/locales.js';

// Inputs are kept as the reader typed them (strings for numbers); validate()
// reads them.
export function toState(tool, values) {
  const out = {};
  for (const f of tool.inputs) {
    const v = values[f.name];
    if (f.type === 'number' || f.type === 'integer') out[f.name] = v === undefined || v === null ? '' : String(v);
    else if (f.type === 'list') out[f.name] = (v || []).map((row) => Object.fromEntries(f.item.map((i) => [i.name, row[i.name] === undefined ? '' : (i.type === 'number' || i.type === 'integer' ? String(row[i.name]) : row[i.name])])));
    else out[f.name] = v;
  }
  return out;
}

// The server renders the form and the default result, so nothing moves when
// the script runs (layout shift). Tools whose defaults are the browser's own
// (today, now, the reader's zone) are rendered with a fixed stand-in date and
// zone, hidden until the browser has set its own: the box keeps its size and
// the reader never sees a stale date.
export const STAND_IN = { today: '2026-01-01', nowTime: '09:00', nowExact: '09:00', localZone: 'UTC', seed: '0'.repeat(64) };
export const browserDefaults = (tool) => tool.inputs.some((f) => f.type === 'zone' || (typeof f.default === 'string' && f.default.startsWith('@')));
export function staticState(tool, lang) {
  const d = resolveDefaults(tool, browserDefaults(tool) ? STAND_IN : {});
  const money = tool.inputs.find((f) => f.picker === 'currency');
  if (money) {
    const L = lang && lang !== 'en' ? languageOf(lang) : null;
    const pick = tool.productCurrency || (L && L.market ? L.currency : null);
    if (pick && money.options.some((o) => o.value === pick)) d[money.name] = pick;
  }
  return toState(tool, d);
}

// Whether an input is on the form in this state. `showWhen` is a condition
// `{ field, in: [...] }` (the input named holds one of the values, compared as
// text), a group `{ any: [alternative, ...] }` that holds when one of its
// alternatives does (an alternative is a condition or a list of conditions
// that must all hold), or a list of these that must all hold.
const holds = (w, state) => (w.any ? w.any.some((g) => [].concat(g).every((x) => holds(x, state))) : w.in.includes(String(state[w.field])));
export const isShown = (f, state) => !f.hidden && (!f.showWhen || [].concat(f.showWhen).every((w) => holds(w, state)));

// Whether the box waits, hidden, for the browser's own values: only when the
// reader would see one, a date, time or zone on the form in this state, or a
// random result. A browser value hidden in this state changes nothing the
// reader sees (a savings bond projected from today has no valuation month), so
// the box shows with the server's first result.
export const waitsForBrowser = (tool, state) => !!tool.random || tool.inputs.some((f) => (f.type === 'zone' || (typeof f.default === 'string' && f.default.startsWith('@'))) && isShown(f, state));
