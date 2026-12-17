// The two unit modules (lib/tools-engine/units.js, shared by every tool, and
// lib/tools-engine/engines/units.js, the converter engine of batch 5) must
// agree on every unit they both know. A drift here would give two answers
// to the same question on two LIVDAR pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { convert } from '../lib/tools-engine/units.js';
import { UNIT_TABLES } from '../lib/tools-engine/engines/units.js';

// Codes that differ only in spelling between the two modules.
const ALIAS = { galUs: 'gal-us', galUk: 'gal-uk' };
const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

test('shared units convert the same in both modules', () => {
  let compared = 0;
  for (const [dim, t] of Object.entries(UNIT_TABLES)) {
    const codes = Object.keys(t.units);
    for (const a of codes) for (const b of codes) {
      if (a === b) continue;
      const ka = ALIAS[a] || a; const kb = ALIAS[b] || b;
      let shared;
      try { shared = convert(1, ka, kb); } catch { continue; }
      const engine = t.units[a][2] / t.units[b][2];
      assert.ok(close(shared, engine), `${dim} ${a}->${b}: ${shared} vs ${engine}`);
      compared += 1;
    }
  }
  assert.ok(compared >= 60, `only ${compared} pairs compared`);
});
