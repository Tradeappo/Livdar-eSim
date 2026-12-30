// Whether an input is on the form in a state. `showWhen` is a condition
// `{ field, in: [...] }` (the input named holds one of the values, compared as
// text), a group `{ any: [alternative, ...] }` that holds when one of its
// alternatives does (an alternative is a condition or a list of conditions
// that must all hold), or a list of these that must all hold. Kept apart from
// form-state.js (which re-exports isShown) so that run-core.js can read it
// without an import cycle.
const holds = (w, state) => (w.any ? w.any.some((g) => [].concat(g).every((x) => holds(x, state))) : w.in.includes(String(state[w.field])));
export const whenHolds = (showWhen, state) => [].concat(showWhen).every((w) => holds(w, state));
export const isShown = (f, state) => !f.hidden && (!f.showWhen || whenHolds(f.showWhen, state));

// The values the conditions read: what the reader entered, or the default of
// an input left empty (validate() falls back to it the same way).
const blank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
export function effectiveState(inputs, raw) {
  const out = {};
  for (const f of inputs) out[f.name] = blank(raw?.[f.name]) ? f.default : raw[f.name];
  return out;
}

// An input whose `showWhen` does not hold in this state is off the form: the
// reader can neither see nor correct it. (A `hidden: true` input is set by the
// tool itself, a picker or a preset, and is not off the form in this sense.)
export const offForm = (f, eff) => !!f.showWhen && !whenHolds(f.showWhen, eff);
