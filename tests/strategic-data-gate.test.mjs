// The strategic data gate runs with npm test, so CI on every push and every
// local test run fail when strategy reaches the public tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { scanStrategy, checkTracked, scanArtifacts, RANKING_FILE, BUILT_KEY } from '../scripts/security/strategic-data-gate.mjs';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';

const rules = (path, text) => scanStrategy(path, text).map((f) => f.rule);

test('strategy patterns are caught', () => {
  assert.deepEqual(rules('lib/x.js', "{ id: 'T1', priority: 'P1' }"), ['priority_label']);
  assert.deepEqual(rules('lib/x.js', 'const demandWeights = { a: 1 };'), ['strategy_weight']);
  assert.deepEqual(rules('lib/x.js', 'const VOLUME_FLOOR = 200;'), ['strategy_weight']);
  assert.deepEqual(rules('lib/x.js', 'export const demandFloor = 200;'), ['strategy_weight']);
  assert.deepEqual(rules('docs/a.md', 'Score: Demand 30%, Ease 20%.'), ['score_formula']);
  assert.deepEqual(rules('lib/x.js', 'Math.log10(volume + 1)'), ['score_formula']);
  assert.deepEqual(rules('data/x.json', '{"seo_score": 71}'), ['strategy_score']);
  assert.deepEqual(rules('docs/a.md', '| Rank | Tool | Score |\n|---|---|---|'), ['ranking_table']);
  assert.ok(RANKING_FILE.test('docs/STRATEGIC_ORDER.csv'));
  assert.deepEqual(rules('docs/p.csv', 'id,slug,priority\nT1,a,P2'), ['priority_label']);
});

test('ordinary product text passes', () => {
  for (const s of ['Volume in litres = length x width x height.', 'The weight limit is 23 kg.', 'priority: 1', 'threshold: 0.5', 'A tip of 15% is common.', '| Check | Passing |']) {
    assert.deepEqual(rules('lib/x.js', s), [], s);
  }
});

test('no strategic data in the tracked public tree (Atlas files under migration are listed apart)', () => {
  const hard = checkTracked().filter((f) => !f.baselined);
  assert.deepEqual(hard.map((f) => `${f.path}:${f.line} ${f.rule}`), []);
});

test('build output carries no research keys, priority labels or public source maps', { skip: !existsSync(new URL('../.next/static', import.meta.url)) && 'run a build first' }, () => {
  const { findings } = scanArtifacts();
  assert.deepEqual(findings.map((f) => `${f.path} ${f.rule}`), []);
});

// The build-output rule looks for research keys (cpc, etv, search_volume, ...) followed by a
// number. A tool input with such a name would ship `name: <number>` in every build and trip
// the gate on legitimate data, so tool inputs and example inputs never use those names
// (the cost per click inputs are named costPerClick).
test('no tool input or example input is named like a research key', () => {
  const hits = [];
  for (const t of PAGE_TOOLS) {
    const names = new Set([...(t.inputs || []).map((f) => f.name), ...(t.examples || []).flatMap((e) => Object.keys(e.input || {}))]);
    for (const n of names) if (BUILT_KEY.test(`${n}: 1`)) hits.push(`${t.slug} ${n}`);
  }
  assert.deepEqual(hits, []);
});
