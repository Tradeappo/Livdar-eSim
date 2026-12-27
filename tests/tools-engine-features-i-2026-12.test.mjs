// December 2026 (batch i): a form never shows a field that changes nothing,
// and an error names what to change. Visibility rules leave every result as
// it was: they only take fields off the form in the states where the engine
// does not read them (tests/tools-engine-field-visibility.test.mjs proves it
// for every rule).
import test from 'node:test';
import assert from 'node:assert/strict';
import { visibilityConditions } from '../lib/tools-engine/field-visibility.js';
import { isShown } from '../lib/tools-engine/form-state.js';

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
