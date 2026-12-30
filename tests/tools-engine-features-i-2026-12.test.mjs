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
import { MESSAGES } from '../lib/tools-engine/format.js';
import { MESSAGES_L10N } from '../lib/tools-engine/i18n/ui.js';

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

test('stem and leaf plot: too many stem lines has its own message, in every language', () => {
  // 1 to 5,000 with a leaf unit of 0.001: stems run from 0 to 500,000, far over
  // the 100 lines a plot can show; Automatic picks a unit that fits.
  const r = run('stem-and-leaf-plot-generator', { numbers: '1, 5000', leafUnit: '0.001' });
  assert.equal(r.ok, false);
  assert.deepEqual([r.errorCode, r.field], ['too_many_stems', 'leafUnit']);
  assert.equal(run('stem-and-leaf-plot-generator', { numbers: '1, 5000', leafUnit: 'auto' }).ok, true);
  // Split stems multiply the lines: 0 to 49 at leaf unit 1 is 5 stems, 25 lines
  // in five; 0 to 990 at leaf unit 1 is 100 stems, over 100 lines once split in two.
  assert.equal(run('stem-and-leaf-plot-generator', { numbers: '0, 49', leafUnit: '1', split: '5' }).ok, true);
  assert.equal(run('stem-and-leaf-plot-generator', { numbers: '0, 990', leafUnit: '1', split: '1' }).ok, true);
  assert.equal(run('stem-and-leaf-plot-generator', { numbers: '0, 990', leafUnit: '1', split: '2' }).errorCode, 'too_many_stems');
  assert.match(MESSAGES.too_many_stems, /leaf unit/);
  assert.notEqual(MESSAGES.too_many_stems, MESSAGES.too_many_items);
  assert.ok(Object.keys(MESSAGES_L10N).length >= 9);
  for (const [lang, m] of Object.entries(MESSAGES_L10N)) {
    assert.ok(m.too_many_stems && m.too_many_stems !== MESSAGES.too_many_stems && m.too_many_stems !== m.too_many_items, `${lang}: too_many_stems`);
    assert.match(m.too_many_stems, /100/, `${lang}: the limit`);
  }
});

test('retaining wall: the block depth is checked against the base trench, counts unchanged', () => {
  const slug = 'retaining-wall-calculator';
  // 12 in blocks in the default 2 ft trench, and in a 1 ft trench: they fit.
  assert.deepEqual(run(slug).warnings, []);
  assert.deepEqual(run(slug, { baseWidth: 1 }).warnings, []);
  // A 9 in trench under 12 in blocks: they overhang; blocks and gravel stay as they were.
  const narrow = run(slug, { baseWidth: 0.75 });
  assert.deepEqual(narrow.warnings, ['trench_narrower_than_block']);
  assert.equal(narrow.values.result, run(slug).values.result);
  // A trench of 0 counts no gravel base, so there is nothing to check.
  assert.deepEqual(run(slug, { baseWidth: 0 }).warnings, []);
  // Metric: 300 mm deep blocks in a 0.2 m trench, and in the 0.6 m of the metric preset.
  const metric = { unit: 'metric', length: 6, height: 0.9, blockL: 400, blockH: 150, blockD: 300, baseDepth: 150, drainWidth: 0.3 };
  assert.deepEqual(run(slug, { ...metric, baseWidth: 0.2 }).warnings, ['trench_narrower_than_block']);
  assert.deepEqual(run(slug, { ...metric, baseWidth: 0.6 }).warnings, []);
  assert.match(MESSAGES.trench_narrower_than_block, /block depth/);
  assert.ok(Object.keys(MESSAGES_L10N).length >= 9);
  for (const [lang, m] of Object.entries(MESSAGES_L10N)) assert.ok(m.trench_narrower_than_block && m.trench_narrower_than_block !== MESSAGES.trench_narrower_than_block, `${lang}: trench_narrower_than_block`);
});
