// Inputs shown only in some modes (lib/tools-engine/field-visibility.js): a
// field hidden in a mode must change nothing there, and one that is shown must
// matter in at least one of the values that show it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIELD_VISIBILITY } from '../lib/tools-engine/field-visibility.js';
import { engineToolBySlug, ENGINE_TOOLKIT_REVIEWED } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const sig = (r) => JSON.stringify([r.values, r.warnings, r.assumptions]);
const valid = (f, x) => Number.isFinite(x) && (f.max == null || x <= f.max) && (f.min == null || x >= f.min) && (f.exclusiveMin == null || x > f.exclusiveMin) && (f.exclusiveMax == null || x < f.exclusiveMax);
const tries = (f, v) => [...new Set([v * 1.37, v * 0.61, v * 10, v * 0.1, v + 1, v - 1, 1, 2, 5, 50, 0, f.min, f.max].filter((x) => x != null).map((x) => (f.type === 'integer' ? Math.round(x) : x)))].filter((x) => x !== v && valid(f, x));
const withValue = (control, st, value) => ({ ...st, [control.name]: control.type === 'boolean' ? value === 'true' : value, ...(control.presets?.[value] || {}) });

// true: the field changes the result (or its validation); false: it changes nothing.
function matters(tool, field, state) {
  const r0 = runTool(tool, state);
  if (!r0.ok) return null;
  const s0 = sig(r0);
  return tries(field, Number(state[field.name])).some((x) => { const r = runTool(tool, { ...state, [field.name]: x }); return !r.ok || sig(r) !== s0; });
}

test('field visibility rules name real inputs and values, and reach the tools', () => {
  for (const [slug, rules] of Object.entries(FIELD_VISIBILITY)) {
    const tool = engineToolBySlug(slug);
    assert.ok(tool, slug);
    for (const [name, [control, ...values]] of Object.entries(rules)) {
      const f = tool.inputs.find((i) => i.name === name);
      const c = tool.inputs.find((i) => i.name === control);
      assert.ok(f && c, `${slug}.${name} <- ${control}`);
      const allowed = c.type === 'boolean' ? ['true', 'false'] : c.options.map((o) => String(o.value));
      assert.ok(values.length && values.every((v) => allowed.includes(v)) && values.length < allowed.length, `${slug}.${name}: ${values}`);
      assert.ok([].concat(f.showWhen).some((w) => w.field === control && w.in.join() === values.join()), `${slug}.${name} has the rule`);
    }
  }
});

test('a field hidden in a mode changes nothing there; a shown one matters', () => {
  for (const [slug, rules] of Object.entries(FIELD_VISIBILITY)) {
    const tool = engineToolBySlug(slug);
    const base = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
    for (const [name, [control, ...values]] of Object.entries(rules)) {
      const f = tool.inputs.find((i) => i.name === name);
      const c = tool.inputs.find((i) => i.name === control);
      const all = c.type === 'boolean' ? ['true', 'false'] : c.options.map((o) => String(o.value));
      for (const v of all.filter((x) => !values.includes(x))) {
        assert.notEqual(matters(tool, f, withValue(c, base, v)), true, `${slug}: ${name} changes the result with ${control}=${v}, where it is hidden`);
      }
      assert.ok(values.some((v) => matters(tool, f, withValue(c, base, v)) === true), `${slug}: ${name} matters in none of ${control}=${values}`);
    }
  }
});
