// A field the reader emptied on purpose. validate() fills an empty field with
// its default, which suits links and tests; in the form, the same fallback
// would keep showing a result for a value the reader no longer sees. The form
// asks for the field instead.
import { effectiveState, offForm } from './shown.js';

const blank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
const hasDefault = (f) => f.default !== undefined && f.default !== '';
const asks = (f) => f.required !== false && !f.optional && hasDefault(f) && f.type !== 'boolean';

export function clearedField(tool, state) {
  if (!state) return null;
  const eff = effectiveState(tool.inputs, state);
  for (const f of tool.inputs) {
    // An input off the form in this state is not asked for: the reader cannot
    // see it, and runWith() reads it as its default.
    if (offForm(f, eff)) continue;
    const v = state[f.name];
    if (f.type === 'list') {
      if (!Array.isArray(v) || !f.item) continue;
      for (let i = 0; i < v.length; i++) {
        for (const c of f.item) if (asks(c) && blank(v[i]?.[c.name])) return `${f.name}.${i}.${c.name}`;
      }
      continue;
    }
    if (asks(f) && blank(v)) return f.name;
  }
  return null;
}
