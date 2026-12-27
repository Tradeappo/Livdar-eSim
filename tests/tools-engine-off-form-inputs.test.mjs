// An input off the form in a state (its showWhen does not hold) cannot be seen
// or corrected by the reader, so it must not stop the result: an emptied or
// invalid value it kept from another mode is read as its default, and a valid
// value is left as it is (integrator finding on 64e65a83: hidden inputs were
// still validated and blocked the result).
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_TOOLS, ENGINE_TOOLKIT_REVIEWED, engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults, resultFor } from '../lib/tools-engine/run.js';
import { engineFunction } from '../lib/tools-engine/engines/index.js';
import { isShown, toState } from '../lib/tools-engine/form-state.js';
import { clearedField } from '../lib/tools-engine/cleared.js';

const sig = (r) => JSON.stringify([r.values, r.warnings, r.assumptions]);
// Values no input of the type accepts.
const BAD = { number: ['', 'abc', -1e12, 1e12], integer: ['', 'abc', 1.5, -1e12, 1e12], select: ['', 'no-such-option'], date: ['', 'not-a-date'], text: ['x'.repeat(5000)], time: ['', '25:99'], zone: ['', 'Nowhere/Nowhere'], 'datetime-local': ['', 'not-a-time'] };
// The values a control can take, as text (the conditions compare text).
const valuesOf = (c) => (c.type === 'boolean' ? [true, false] : (c.options || []).map((o) => o.value));
const controlsOf = (w) => [...new Set([].concat(w || []).flatMap((x) => (x.any ? x.any.flatMap((g) => controlsOf(g)) : [x.field])))];

// A state, from the defaults, where the input is off the form: each control of
// its condition tried with each of its values, then pairs of them.
function offFormState(tool, f, base) {
  const controls = controlsOf(f.showWhen).map((n) => tool.inputs.find((i) => i.name === n)).filter(Boolean);
  const singles = controls.flatMap((c) => valuesOf(c).map((v) => ({ ...base, [c.name]: v, ...(c.presets?.[v] || {}) })));
  const pairs = controls.length > 1 ? singles.flatMap((s) => controls.flatMap((c) => valuesOf(c).map((v) => ({ ...s, [c.name]: v })))) : [];
  return [...singles, ...pairs].find((st) => !isShown(f, st)) || null;
}

test('an emptied or invalid value in an input off the form gives the result of its default', () => {
  let checked = 0;
  for (const tool of PAGE_TOOLS) {
    if (!tool.fn || !tool.inputs.some((f) => f.showWhen)) continue;
    const base = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
    for (const f of tool.inputs) {
      if (!f.showWhen || f.hidden || f.default === undefined || !BAD[f.type]) continue;
      const st = offFormState(tool, f, base);
      if (!st) continue;
      const r0 = runTool(tool, st);
      if (!r0.ok) continue;
      for (const bad of BAD[f.type]) {
        const r = runTool(tool, { ...st, [f.name]: bad });
        assert.equal(r.ok, true, `${tool.slug}: ${f.name}=${JSON.stringify(bad).slice(0, 20)} off the form stops the result (${r.errorCode} on ${r.field})`);
        // A browser default (@today) is pinned to a stand-in day; the input is off the form, so it changes nothing.
        assert.equal(sig(r), sig(r0), `${tool.slug}: ${f.name}=${JSON.stringify(bad).slice(0, 20)} off the form changes the result`);
      }
      // The form asks for an emptied input only while it is on the form.
      const form = toState(tool, { ...st, [f.name]: '' });
      assert.notEqual(clearedField(tool, form), f.name, `${tool.slug}: ${f.name} is asked for off the form`);
      const shown = toState(tool, { ...base, [f.name]: '' });
      if (isShown(f, base) && f.type !== 'boolean' && f.required !== false && !f.optional && f.default !== '') assert.equal(clearedField(tool, shown), f.name, `${tool.slug}: ${f.name} emptied on the form is asked for`);
      checked += 1;
    }
  }
  assert.ok(checked > 150, `only ${checked} inputs off the form checked`);
});

test('the form result: a date emptied and then taken off the form no longer blocks the flight compensation', () => {
  const tool = engineToolBySlug('flight-delay-compensation-calculator');
  const fn = engineFunction(tool.engineId, tool.fn);
  const base = toState(tool, resolveDefaults(tool, { today: '2027-03-01', localZone: 'UTC' }));
  // UK261: the flight date is off the form (it decides only the EU text from 23 October 2027).
  // The default airports carry their coordinates; an empty index stands for the loaded one.
  const places = new Map();
  const uk = { ...base, regime: 'uk', flightDate: '' };
  const r = resultFor(fn, tool, uk, places);
  assert.equal(r && r.ok, true, JSON.stringify(r && { code: r.errorCode, field: r.field }));
  assert.equal(r.values.dueText, resultFor(fn, tool, { ...base, regime: 'uk' }, places).values.dueText);
  // On the form (EU261) the emptied date is still asked for.
  const eu = resultFor(fn, tool, { ...base, flightDate: '' }, places);
  assert.equal(eu.ok, false);
  assert.equal(eu.field, 'flightDate');
});
