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

export function applyPresets(tool, state, name, value) {
  const field = tool.inputs.find((f) => f.name === name);
  const next = { ...state, [name]: value };
  if (!field || !field.presets) return next;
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
