import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearedField } from '../lib/tools-engine/cleared.js';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { resolveDefaults, runTool } from '../lib/tools-engine/run.js';

const tool = { inputs: [
  { name: 'a', type: 'number', default: 5 },
  { name: 'b', type: 'number', default: 2, required: false },
  { name: 'c', type: 'text' },
  { name: 'rows', type: 'list', item: [{ name: 'x', type: 'number', default: 1 }] },
] };

test('cleared: an emptied field with a default is asked for, optional ones are not', () => {
  assert.equal(clearedField(tool, { a: '5', b: '', c: '', rows: [{ x: '1' }] }), null);
  assert.equal(clearedField(tool, { a: ' ', b: '2', c: 'x', rows: [] }), 'a');
  assert.equal(clearedField(tool, { a: '5', rows: [{ x: '1' }, { x: '' }] }), 'rows.1.x');
});

test('cleared: no tool starts with a field asked for', () => {
  for (const t of PAGE_TOOLS) {
    const d = resolveDefaults(t, { today: '2026-12-18', nowTime: '09:00', localZone: 'Europe/Bucharest' });
    const state = Object.fromEntries(t.inputs.map((f) => [f.name, f.type === 'number' || f.type === 'integer' ? (d[f.name] === undefined || d[f.name] === null ? '' : String(d[f.name])) : d[f.name]]));
    assert.equal(clearedField(t, state), null, t.slug);
  }
});

test('cleared: emptying a default number field would otherwise still give a result', () => {
  const t = PAGE_TOOLS.find((x) => x.inputs.some((f) => f.type === 'number' && f.default !== undefined && f.required !== false && !x.needsPlaces));
  const f = t.inputs.find((x) => x.type === 'number' && x.default !== undefined && x.required !== false);
  const d = resolveDefaults(t, { today: '2026-12-18' });
  assert.equal(runTool(t, { ...d, [f.name]: '' }, {}).ok, true);
  assert.equal(clearedField(t, { ...d, [f.name]: '' }), f.name);
});
