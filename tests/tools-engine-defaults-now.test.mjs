import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveDefaults } from '../lib/tools-engine/run.js';

const tool = { inputs: [{ name: 'a', default: '@now' }, { name: 'b', default: '@nowExact' }, { name: 'c', default: '@today+1' }] };

test('defaults: @now is the hour, @nowExact keeps the minute and falls back to the hour', () => {
  assert.deepEqual(resolveDefaults(tool, { today: '2026-12-18', nowTime: '13:00', nowExact: '13:47' }), { a: '2026-12-18T13:00', b: '2026-12-18T13:47', c: '2026-12-19' });
  assert.equal(resolveDefaults(tool, { today: '2026-12-18', nowTime: '13:00' }).b, '2026-12-18T13:00');
});
