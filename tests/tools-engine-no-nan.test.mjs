// Every engine tool, run on its defaults and on each worked example, shows no "NaN" in its
// headline and stats in English (the launch sweep of 2026-12-19 found NaN where an engine
// returned the { n } shape to a plain number format).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { formatValue } from '../lib/tools-engine/format.js';

const at = (obj, path) => String(path).split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

test('no NaN in any tool headline or stat (defaults and worked examples)', () => {
  const bad = [];
  for (const t of ENGINE_TOOLS.filter((x) => Array.isArray(x.inputs))) {
    const fields = [t.output?.headline, ...(t.output?.stats || [])].filter((f) => f && f.path);
    const inputs = [resolveDefaults(t, { today: '2026-12-19' }), ...(t.examples || []).map((e) => e.input)];
    for (const raw of inputs) {
      const out = runTool(t, raw, {});
      if (!out || !out.ok || !out.values) continue;
      for (const f of fields) {
        const v = at(out.values, f.path);
        if (v === null || v === undefined) continue;
        const s = formatValue(f.format, v, { currency: 'EUR' });
        if (typeof s === 'string' && /NaN/.test(s)) bad.push(`${t.slug}: ${f.label}`);
      }
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('no tool outside BLOCKED lists a BLOCKED tool among its related links', () => {
  const blocked = new Set(ENGINE_TOOLS.filter((t) => t.status === 'BLOCKED').map((t) => t.slug));
  const bad = ENGINE_TOOLS.filter((t) => t.status !== 'BLOCKED' && (t.related || []).some((s) => blocked.has(s))).map((t) => t.slug);
  assert.deepEqual(bad, []);
});
