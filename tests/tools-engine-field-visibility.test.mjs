// Inputs shown only in some modes (lib/tools-engine/field-visibility.js): a
// field hidden in a mode must change nothing there, and one that is shown must
// matter in at least one of the states that show it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIELD_VISIBILITY, visibilityConditions } from '../lib/tools-engine/field-visibility.js';
import { engineToolBySlug, ENGINE_TOOLKIT_REVIEWED } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { isShown } from '../lib/tools-engine/form-state.js';

const sig = (r) => JSON.stringify([r.values, r.warnings, r.assumptions]);
const valid = (f, x) => Number.isFinite(x) && (f.max == null || x <= f.max) && (f.min == null || x >= f.min) && (f.exclusiveMin == null || x > f.exclusiveMin) && (f.exclusiveMax == null || x < f.exclusiveMax);
const tries = (f, v) => [...new Set([v * 1.37, v * 0.61, v * 10, v * 0.1, v + 1, v - 1, 1, 2, 5, 50, 0, f.min, f.max].filter((x) => x != null).map((x) => (f.type === 'integer' ? Math.round(x) : x)))].filter((x) => x !== v && valid(f, x));
const withValue = (control, st, value) => ({ ...st, [control.name]: control.type === 'boolean' ? value === 'true' : value, ...(control.presets?.[value] || {}) });
const valuesOf = (c) => (c.type === 'boolean' ? ['true', 'false'] : c.options.map((o) => String(o.value)));

// The conditions of a rule, [input, ...values] each, whatever its form.
const conditionsOf = (rule) => (rule.any ? rule.any : [rule]).flatMap((r) => (Array.isArray(r[0]) ? r : [r]));
// The inputs a field's `showWhen` reads (its own conditions and the rule's).
const controlsOf = (showWhen) => [...new Set([].concat(showWhen || []).flatMap((w) => (w.any ? w.any.flatMap(controlsOf) : [w.field])))];

// true: the field changes the result (or its validation); false: it changes
// nothing; null: the state has no result for another reason. An empty field
// that the result needs (no default) matters when a value gives a result.
function matters(tool, field, state) {
  const r0 = runTool(tool, state);
  const xs = tries(field, Number(state[field.name]));
  if (!r0.ok) return r0.field === field.name && xs.some((x) => runTool(tool, { ...state, [field.name]: x }).ok) ? true : null;
  const s0 = sig(r0);
  return xs.some((x) => { const r = runTool(tool, { ...state, [field.name]: x }); return !r.ok || sig(r) !== s0; });
}

// Every combination of the values of the inputs that decide whether a field is
// shown (with the presets a choice brings), from the defaults and from each
// worked example, which fills the fields some choices need.
const statesFor = (bases, controls) => controls.reduce((acc, c) => acc.flatMap((st) => valuesOf(c).map((v) => withValue(c, st, v))), bases);

test('field visibility rules name real inputs and values, and reach the tools', () => {
  for (const [slug, rules] of Object.entries(FIELD_VISIBILITY)) {
    const tool = engineToolBySlug(slug);
    assert.ok(tool, slug);
    for (const [name, rule] of Object.entries(rules)) {
      const f = tool.inputs.find((i) => i.name === name);
      assert.ok(f, `${slug}.${name}`);
      // A list of conditions, or of alternatives, has at least two of them.
      if (rule.any) assert.ok(rule.any.length > 1, `${slug}.${name}: one alternative`);
      if (Array.isArray(rule[0])) assert.ok(rule.length > 1, `${slug}.${name}: one condition in a list`);
      for (const [control, ...values] of conditionsOf(rule)) {
        const c = tool.inputs.find((i) => i.name === control);
        assert.ok(c && c !== f, `${slug}.${name} <- ${control}`);
        const allowed = valuesOf(c);
        assert.ok(values.length && values.every((v) => allowed.includes(v)) && values.length < allowed.length, `${slug}.${name}: ${control} ${values}`);
      }
      const own = [].concat(f.showWhen).map((w) => JSON.stringify(w));
      for (const w of visibilityConditions(rule)) assert.ok(own.includes(JSON.stringify(w)), `${slug}.${name} has the rule`);
    }
  }
});

test('a field hidden in a mode changes nothing there; a shown one matters', () => {
  for (const [slug, rules] of Object.entries(FIELD_VISIBILITY)) {
    const tool = engineToolBySlug(slug);
    const base = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
    const bases = [base, ...(tool.examples || []).map((e) => ({ ...base, ...e.input }))];
    for (const name of Object.keys(rules)) {
      const f = tool.inputs.find((i) => i.name === name);
      const controls = controlsOf(f.showWhen).map((n) => tool.inputs.find((i) => i.name === n));
      let shownMatters = false;
      for (const st of statesFor(bases, controls)) {
        const where = controls.map((c) => `${c.name}=${st[c.name]}`).join(' ');
        if (!isShown(f, st)) assert.notEqual(matters(tool, f, st), true, `${slug}: ${name} changes the result with ${where}, where it is hidden`);
        else if (!shownMatters) shownMatters = matters(tool, f, st) === true;
      }
      assert.ok(shownMatters, `${slug}: ${name} matters in none of the states that show it`);
    }
  }
});
