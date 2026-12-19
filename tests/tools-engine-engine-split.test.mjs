// The browser resolves engine functions through lib/tools-engine/engine-client.js
// (core bundled, families loaded on demand); the server, the tests and the
// quality gate through the full registry. Both must give the same function,
// and the generated loader map must match the FAMILIES list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { engineFunction } from '../lib/tools-engine/engines/index.js';
import { engineNow, loadEngine } from '../lib/tools-engine/engine-client.js';
import { resultFor } from '../lib/tools-engine/run.js';
import { staticState } from '../lib/tools-engine/form-state.js';

test('engine loader map is up to date with the FAMILIES list', () => {
  execFileSync(process.execPath, ['scripts/tools-engine/engine-loaders.mjs', '--check'], { stdio: 'pipe' });
});

test('every tool resolves in the browser to the same engine function as on the server', async () => {
  for (const t of PAGE_TOOLS) {
    if (!t.fn) continue;
    const server = engineFunction(t.engineId, t.fn);
    const browser = await loadEngine(t);
    assert.equal(browser, server, `${t.slug}: ${t.engineId}.${t.fn}`);
    assert.equal(engineNow(t), server, `${t.slug}: engineNow after load`);
  }
});

test('the server-rendered first result is plain data the page can pass to the browser', () => {
  const plain = (v, p) => {
    if (v === null || typeof v !== 'object') { assert.ok(typeof v !== 'function' && typeof v !== 'symbol', p); return; }
    const proto = Object.getPrototypeOf(v);
    assert.ok(proto === Object.prototype || proto === Array.prototype || proto === null, p);
    for (const [k, x] of Object.entries(v)) plain(x, `${p}.${k}`);
  };
  for (const t of PAGE_TOOLS) {
    if (!t.fn) continue;
    const r = resultFor(engineFunction(t.engineId, t.fn), t, staticState(t), null);
    if (r) plain(r, t.slug);
  }
});
