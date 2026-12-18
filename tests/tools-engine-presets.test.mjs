import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyPresets } from '../lib/tools-engine/presets.js';

const tool = { inputs: [
  { name: 'unit', type: 'select', presets: { ft: { depth: 3, len: 10 }, m: { depth: 0.075, len: 3 } } },
  { name: 'depth', type: 'number' }, { name: 'len', type: 'number' }, { name: 'note', type: 'text' },
] };

test('presets: untouched defaults follow the unit, typed values stay', () => {
  const s = { unit: 'ft', depth: '3', len: '12', note: 'x' };
  assert.deepEqual(applyPresets(tool, s, 'unit', 'm'), { unit: 'm', depth: '0.075', len: '12', note: 'x' });
  assert.deepEqual(applyPresets(tool, { unit: 'm', depth: '', len: '3' }, 'unit', 'ft'), { unit: 'ft', depth: '3', len: '10' });
});

test('presets: other fields and fields without presets just set the value', () => {
  assert.deepEqual(applyPresets(tool, { unit: 'ft', depth: '3' }, 'depth', '4'), { unit: 'ft', depth: '4' });
  assert.deepEqual(applyPresets(tool, { unit: 'ft' }, 'unit', 'yd'), { unit: 'yd' });
});

test('presets: list fields switch only when the rows are the untouched preset', () => {
  const lt = { inputs: [
    { name: 'unit', type: 'select', presets: { cm: { rows: [{ l: 60, n: 1 }] }, m: { rows: [{ l: 0.6, n: 1 }] } } },
    { name: 'rows', type: 'list', item: [{ name: 'l', type: 'number' }, { name: 'n', type: 'integer' }] },
  ] };
  assert.deepEqual(applyPresets(lt, { unit: 'cm', rows: [{ l: '60', n: '1' }] }, 'unit', 'm'), { unit: 'm', rows: [{ l: '0.6', n: '1' }] });
  assert.deepEqual(applyPresets(lt, { unit: 'cm', rows: [{ l: '70', n: '1' }] }, 'unit', 'm'), { unit: 'm', rows: [{ l: '70', n: '1' }] });
});
