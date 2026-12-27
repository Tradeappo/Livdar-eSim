// December 2026 (batch i): a form never shows a field that changes nothing,
// and an error names what to change. Visibility rules leave every result as
// it was: they only take fields off the form in the states where the engine
// does not read them (tests/tools-engine-field-visibility.test.mjs proves it
// for every rule).
import test from 'node:test';
import assert from 'node:assert/strict';
import { visibilityConditions } from '../lib/tools-engine/field-visibility.js';
import { isShown } from '../lib/tools-engine/form-state.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { LOCALE_PACKS, localizeTool } from '../lib/tools-engine/i18n/client.js';

const run = (slug, input = {}) => {
  const t = engineToolBySlug(slug);
  return runTool(t, { ...resolveDefaults(t, { today: '2026-12-27', localZone: 'UTC' }), ...input });
};
const entries = (slug) => Object.entries(LOCALE_PACKS).map(([lang, p]) => [lang, p.tools?.[slug]]).filter(([, e]) => e);
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} vs ${b}`);

test('a visibility rule is one condition, a list that must all hold, or alternatives', () => {
  // One condition: the form of every earlier rule, turned into the same entry as before.
  assert.deepEqual(visibilityConditions(['mode', 'a', 'b']), [{ field: 'mode', in: ['a', 'b'] }]);
  // A list: each condition must hold.
  assert.deepEqual(visibilityConditions([['mode', 'a'], ['find', 'x']]), [{ field: 'mode', in: ['a'] }, { field: 'find', in: ['x'] }]);
  // Alternatives: one of them must hold; each is a condition or a list.
  const any = visibilityConditions({ any: [[['mode', 'a'], ['find', 'x']], ['mode', 'b']] });
  assert.deepEqual(any, [{ any: [[{ field: 'mode', in: ['a'] }, { field: 'find', in: ['x'] }], [{ field: 'mode', in: ['b'] }]] }]);
  const f = { name: 'energy', showWhen: any };
  assert.equal(isShown(f, { mode: 'a', find: 'x' }), true);
  assert.equal(isShown(f, { mode: 'a', find: 'y' }), false);
  assert.equal(isShown(f, { mode: 'b', find: 'y' }), true);
  assert.equal(isShown(f, { mode: 'c', find: 'x' }), false);
  // Next to a condition the tool sets itself both must hold; values compare as text, booleans too.
  const g = { name: 'g', showWhen: [{ field: 'on', in: ['true'] }, ...any] };
  assert.equal(isShown(g, { on: true, mode: 'b' }), true);
  assert.equal(isShown(g, { on: false, mode: 'b' }), false);
  // A single condition object, as tools write it, and a field with no condition.
  assert.equal(isShown({ name: 'h', showWhen: { field: 'mode', in: ['b'] } }, { mode: 'b' }), true);
  assert.equal(isShown({ name: 'h' }, {}), true);
  assert.equal(isShown({ name: 'h', hidden: true }, {}), false);
});

test('potential energy: a quantity is asked for only when it is not the one to find', () => {
  const tool = engineToolBySlug('potential-energy-calculator');
  const field = (n) => tool.inputs.find((f) => f.name === n);
  // E = m g h (gravity, `find` names the unknown) and E = k x² / 2 (spring,
  // `findSpring` names it): a quantity of the mode's formula is entered when
  // the unknown is one of the others.
  const entered = { gravity: { energy: ['mass', 'height', 'gravity'], mass: ['energy', 'height', 'gravity'], height: ['energy', 'mass', 'gravity'] }, elastic: { energy: ['k', 'x'], k: ['energy', 'x'], x: ['energy', 'k'] } };
  for (const mode of ['gravity', 'elastic']) {
    for (const find of ['energy', 'mass', 'height', 'gravity']) {
      for (const findSpring of ['energy', 'k', 'x']) {
        const st = { mode, find, findSpring };
        const unknown = mode === 'gravity' ? find : findSpring;
        for (const n of ['energy', 'mass', 'height', 'k', 'x']) assert.equal(isShown(field(n), st), Boolean(entered[mode][n]?.includes(unknown)), `${n} with ${JSON.stringify(st)}`);
      }
    }
  }
  // Results do not move: 10 kg lifted 5 m on Earth is 10 x 9.80665 x 5 = 490.3325 J,
  // and the spring example, 200 N/m stretched 0.1 m, is 200 x 0.1² / 2 = 1 J.
  near(run('potential-energy-calculator').values.result.n, 490.3325, 1e-4);
  near(run('potential-energy-calculator', { mode: 'elastic', findSpring: 'energy', k: 200, kUnit: 'nm', x: 10, xUnit: 'cm' }).values.result.n, 1);
});

test('electricity cost: the days field says what it counts for, in every language of the tool', () => {
  // With the kWh from a bill, the days count only for the standing charge (0 by
  // default), so the field stays and says so; with an appliance they multiply its use.
  const slug = 'electricity-cost-calculator';
  const tool = engineToolBySlug(slug);
  const hint = tool.inputs.find((f) => f.name === 'days').hint;
  assert.match(hint, /standing charge/);
  assert.equal(run(slug).values.total, run(slug, { days: 7 }).values.total);
  assert.notEqual(run(slug, { fixedFee: 0.4 }).values.total, run(slug, { fixedFee: 0.4, days: 7 }).values.total);
  // 250 kWh x 0.28 = 70.00, the worked answer, unchanged.
  near(run(slug).values.total, 70);
  assert.ok(entries(slug).length >= 3);
  for (const [lang] of entries(slug)) {
    const local = localizeTool(tool, lang).inputs.find((f) => f.name === 'days').hint;
    assert.ok(local && local !== hint, `${lang}: days hint`);
  }
});
