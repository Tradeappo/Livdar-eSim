// An input off the form in a state (its showWhen does not hold) cannot be seen
// or corrected by the reader, so it must not stop the result: an emptied or
// invalid value it kept from another mode is read as its default, or as left
// empty when the input has no default and may be left empty (required: false),
// and a valid value is left as it is (integrator finding on 64e65a83: hidden
// inputs were still validated and blocked the result; review of 0133f9fc:
// inputs without a default still blocked it).
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_TOOLS, ENGINE_TOOLKIT_REVIEWED, engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults, resultFor } from '../lib/tools-engine/run.js';
import { engineFunction } from '../lib/tools-engine/engines/index.js';
import { isShown, toState } from '../lib/tools-engine/form-state.js';
import { clearedField } from '../lib/tools-engine/cleared.js';
import { validate } from '../lib/tools-engine/core.js';

const sig = (r) => JSON.stringify([r.values, r.warnings, r.assumptions]);
// Values no input of the type accepts.
const BAD = { number: ['', 'abc', -1e12, 1e12], integer: ['', 'abc', 1.5, -1e12, 1e12], select: ['', 'no-such-option'], date: ['', 'not-a-date'], text: ['x'.repeat(5000)], time: ['', '25:99'], zone: ['', 'Nowhere/Nowhere'], 'datetime-local': ['', 'not-a-time'] };
// A value the input accepts, other than the one it holds where it can be.
const TRIES = { number: [1, 2, 5, 100, 0.5, 0, -1], integer: [1, 2, 5, 100, 0, -1], date: ['2026-06-15', '2027-02-01'], text: ['1, 2, 3', 'a'], time: ['10:30', '07:15'], zone: ['Europe/Paris', 'Asia/Tokyo'], 'datetime-local': ['2026-06-15T10:30', '2027-02-01T07:15'] };
const accepts = (f, x) => { try { validate([f], { [f.name]: x }); return true; } catch { return false; } };
const goodValue = (f, held) => (f.type === 'select' ? f.options.map((o) => o.value) : [...(TRIES[f.type] || []), f.min, f.max]).find((x) => x != null && String(x) !== String(held) && accepts(f, x));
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

test('an emptied or invalid value in an input off the form gives the result of its default, or of the input left empty', () => {
  let checked = 0;
  let withoutDefault = 0;
  for (const tool of PAGE_TOOLS) {
    if (!tool.fn || !tool.inputs.some((f) => f.showWhen)) continue;
    const base = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
    for (const f of tool.inputs) {
      if (!f.showWhen || f.hidden || !BAD[f.type]) continue;
      const off = offFormState(tool, f, base);
      if (!off) continue;
      // The state without the value: the input at its default, or left empty when it has none.
      const st = f.default === undefined ? { ...off, [f.name]: undefined } : off;
      const r0 = runTool(tool, st);
      if (!r0.ok) continue;
      for (const bad of BAD[f.type]) {
        const r = runTool(tool, { ...st, [f.name]: bad });
        assert.equal(r.ok, true, `${tool.slug}: ${f.name}=${JSON.stringify(bad).slice(0, 20)} off the form stops the result (${r.errorCode} on ${r.field})`);
        // A browser default (@today) is pinned to a stand-in day; the input is off the form, so it changes nothing.
        assert.equal(sig(r), sig(r0), `${tool.slug}: ${f.name}=${JSON.stringify(bad).slice(0, 20)} off the form changes the result`);
      }
      // A valid value is passed on as it is.
      const good = goodValue(f, st[f.name]);
      if (good !== undefined) {
        const r = runTool(tool, { ...st, [f.name]: good });
        assert.equal(r.ok, true, `${tool.slug}: ${f.name}=${JSON.stringify(good)} off the form stops the result (${r.errorCode} on ${r.field})`);
        assert.deepEqual(r.input[f.name], validate([f], { [f.name]: good })[f.name], `${tool.slug}: ${f.name}=${JSON.stringify(good)} off the form is not passed on as it is`);
      }
      // The form asks for an emptied input only while it is on the form.
      const form = toState(tool, { ...st, [f.name]: '' });
      assert.notEqual(clearedField(tool, form), f.name, `${tool.slug}: ${f.name} is asked for off the form`);
      const shown = toState(tool, { ...base, [f.name]: '' });
      if (isShown(f, base) && f.type !== 'boolean' && f.required !== false && !f.optional && f.default !== '') assert.equal(clearedField(tool, shown), f.name, `${tool.slug}: ${f.name} emptied on the form is asked for`);
      checked += 1;
      if (f.default === undefined) withoutDefault += 1;
    }
  }
  assert.ok(checked > 150, `only ${checked} inputs off the form checked`);
  assert.ok(withoutDefault > 3, `only ${withoutDefault} inputs off the form without a default checked`);
});

// Nothing can stand in for a value the reader cannot see in an input that has
// neither a default nor required: false, so validate() would ask for it.
test('an input that can be off the form has a default or may be left empty', () => {
  for (const tool of PAGE_TOOLS) {
    for (const f of tool.inputs) {
      if (f.showWhen) assert.ok(f.default !== undefined || f.required === false, `${tool.slug}: ${f.name} can be off the form with neither a default nor required: false`);
    }
  }
});

test('a wave speed of 0, -5 or abc kept from another wave speed no longer stops the result for light', () => {
  const tool = engineToolBySlug('wavelength-frequency-calculator');
  const base = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
  const light = runTool(tool, { ...base, medium: 'light' });
  assert.equal(light.ok, true);
  for (const speed of [0, -5, 'abc', '0', '-5']) {
    // On the form (another wave speed) the value is still refused.
    assert.equal(runTool(tool, { ...base, medium: 'custom', speed }).ok, false, `speed=${speed} accepted on the form`);
    const r = runTool(tool, { ...base, medium: 'light', speed });
    assert.equal(r.ok, true, `speed=${speed} off the form: ${r.errorCode} on ${r.field}`);
    assert.equal(sig(r), sig(light));
    assert.equal(r.input.speed, undefined);
  }
  // A valid speed is kept for when the reader goes back to another wave speed.
  assert.equal(runTool(tool, { ...base, medium: 'light', speed: '340' }).input.speed, 340);
});

// The one engine that checked an input off the form: the weight places an
// alpine skier only, and cross-country skis take it off the form.
test('a weight kept from alpine skis no longer stops the cross-country ski length', () => {
  const tool = engineToolBySlug('ski-size-calculator');
  const base = resolveDefaults(tool, { today: ENGINE_TOOLKIT_REVIEWED, localZone: 'UTC' });
  for (const skiType of ['xcClassic', 'xcSkate']) {
    const xc = runTool(tool, { ...base, skiType });
    assert.equal(xc.ok, true);
    for (const weight of [1, 10, 300, 440]) {
      // On the form (alpine skis, kg) the engine still refuses it.
      assert.equal(runTool(tool, { ...base, weight }).field, 'weight', `weight=${weight} accepted for alpine skis`);
      const r = runTool(tool, { ...base, skiType, weight });
      assert.equal(r.ok, true, `${skiType}, weight=${weight}: ${r.errorCode} on ${r.field}`);
      assert.equal(sig(r), sig(xc));
      assert.equal(r.input.weight, weight);
    }
  }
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
