// Automatic checks for every tool of every family (lib/tools-engine/families).
// Builders add exact-value tests in their own family test file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familyTools, FAMILY_ART } from '../lib/tools-engine/families/index.js';
import { ENGINE_TOOLS, PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { ENGINE_FUNCTIONS } from '../lib/tools-engine/engines/index.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';

const tools = familyTools((o = {}) => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }], ...o }));
const registered = PAGE_TOOLS.filter((t) => tools.some((x) => x.id === t.id));
const slugs = new Set(PAGE_TOOLS.map((t) => t.slug));
const DASH = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/;
const ctx = { today: '2027-01-15', nowTime: '09:00', localZone: 'Europe/Berlin' };
const empty = (v) => v === undefined || (typeof v === 'number' && !Number.isFinite(v)) || (typeof v === 'string' && /undefined|NaN/.test(v));

test('families: every family tool is registered once, with a unique id and slug', () => {
  assert.equal(registered.length, tools.length);
  const ids = ENGINE_TOOLS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, 'unique ids');
  const all = PAGE_TOOLS.map((t) => t.slug);
  assert.equal(new Set(all).size, all.length, 'unique slugs');
});

for (const t of registered) {
  test(`family tool ${t.slug}: gate, engine, defaults, examples, art, text`, () => {
    assert.equal(t.status, 'HOLD');
    assert.ok(ENGINE_FUNCTIONS[t.engineId]?.[t.fn], `engine function ${t.engineId}.${t.fn}`);
    assert.deepEqual(checkTool(t).checks.filter((c) => !c.pass).map((c) => `${c.id}: ${c.detail}`), []);
    assert.ok(FAMILY_ART[t.slug], 'illustration brief');
    for (const r of t.related || []) assert.ok(slugs.has(r), `related ${r}`);
    assert.ok(!DASH.test(JSON.stringify(t)), 'no dash variants');
    assert.ok((t.examples || []).length >= 1, 'at least one example');
    const d = resolveDefaults(t, ctx);
    const r0 = runTool(t, d);
    assert.equal(r0.ok, true, `defaults: ${r0.errorCode} ${r0.field}`);
    for (const e of t.examples) {
      const r = runTool(t, { ...d, ...e.input });
      assert.equal(r.ok, true, `example ${e.id}: ${r.errorCode} ${r.field}`);
      const shown = [t.output.headline, ...(t.output.stats || [])].filter(Boolean);
      for (const s of shown) assert.ok(!empty(r.values[s.path]), `example ${e.id}: ${s.path}`);
      assert.ok(!DASH.test(JSON.stringify(r)), 'no dash variants in results');
    }
  });
}
