// The tool box shows with the server HTML unless the reader would see a value only the browser
// knows: a date, time or zone shown in the default state, or a random result. A browser value
// hidden in the default state changes nothing there (field visibility), so the server's first
// result is the one the browser shows and the box need not wait.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { staticState, browserDefaults, waitsForBrowser, isShown, STAND_IN } from '../lib/tools-engine/form-state.js';
import { placeIndex } from '../lib/tools-engine/places.js';

const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));
const OTHER = { today: '2027-03-29', nowTime: '23:00', nowExact: '23:41', localZone: 'Pacific/Auckland', seed: '7'.repeat(64) };
const tools = ENGINE_TOOLS.filter((t) => t.slug && Array.isArray(t.inputs));
const fromBrowser = (f) => f.type === 'zone' || (typeof f.default === 'string' && f.default.startsWith('@'));

test('the box waits for the browser only for a browser value shown by default or a random result', () => {
  for (const t of tools) {
    const st = staticState(t, 'en');
    const expected = !!t.random || t.inputs.some((f) => fromBrowser(f) && isShown(f, st));
    assert.equal(waitsForBrowser(t, st), expected, t.slug);
  }
});

test('a tool shown at once has a default result that no hidden browser value changes', () => {
  const shown = tools.filter((t) => browserDefaults(t) && !waitsForBrowser(t, staticState(t, 'en')));
  assert.ok(shown.some((t) => t.slug === 'savings-bond-calculator'), 'savings bond: the valuation month is hidden in the default mode');
  for (const t of shown) {
    const a = runTool(t, resolveDefaults(t, STAND_IN), t.needsPlaces ? { places } : undefined);
    const b = runTool(t, resolveDefaults(t, OTHER), t.needsPlaces ? { places } : undefined);
    assert.equal(a.ok, true, t.slug);
    assert.deepEqual(a.values, b.values, `${t.slug}: the default result must not depend on a hidden browser value`);
  }
});

test('the engine tool box uses waitsForBrowser', () => {
  const src = readFileSync(new URL('../components/toolkit/engine/EngineTool.jsx', import.meta.url), 'utf8');
  assert.match(src, /useState\(\(\) => !waitsForBrowser\(tool, state\)\)/);
  assert.doesNotMatch(src, /!browserDefaults\(tool\)/);
});
