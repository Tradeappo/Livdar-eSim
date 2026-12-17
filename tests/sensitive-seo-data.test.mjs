// No commercial SEO research in this public repository (scripts/seo/sensitive-data-check.mjs).
// Runs in `npm test`, so the atlas-ci workflow enforces it on every push.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { scanText, check, isBaselined } from '../scripts/seo/sensitive-data-check.mjs';

const rules = (path, text) => scanText(path, text).map((f) => f.rule);

test('figures in prose are caught', () => {
  assert.deepEqual(rules('a.md', 'the demand is 10 and 20 searches a month.'), ['searches_count']);
  assert.deepEqual(rules('a.md', 'a few searches a month'), ['searches_a_month']);
  assert.deepEqual(rules('a.md', 'about 1,220,000 searches in the US'), ['searches_count']);
  assert.deepEqual(rules('a.md', 'search volume: 49,500'), ['search_volume_figure']);
  assert.deepEqual(rules('a.md', 'easy, KD 4'), ['kd_figure']);
  assert.deepEqual(rules('a.md', 'CPC $1.11 in the US'), ['cpc_figure']);
  assert.deepEqual(rules('a.md', 'competitor page ETV 435711'), ['etv_figure']);
  assert.deepEqual(rules('a.md', 'estimated monthly traffic of 2,293'), ['traffic_projection']);
});

test('research tables and exports are caught', () => {
  assert.deepEqual(rules('a.md', '| Tool | Volume / KD |\n|---|---|\n| tip | 450,000 / 18 |'), ['research_md_table']);
  assert.deepEqual(rules('a.csv', 'keyword,search_volume,cpc\nkm to miles,450000,0.5\n'), ['research_table']);
  assert.deepEqual(rules('a.tsv', 'Keyword\tVolume\tKD\nx\t1\t2\n'), ['research_table']);
  assert.deepEqual(rules('a.json', '{"keyword": "kg to lbs", "volume": 1220000}'), ['research_json']);
  assert.deepEqual(rules('a.js', "const K = [{ keyword: 'kg to lbs', volume: 1220000 }];"), ['research_literal']);
});

test('commercial prioritization columns are caught', () => {
  assert.deepEqual(rules('r.csv', 'id,slug,gate,score_general,priority\nT1,tip,pass,86.7,P1\n'), ['commercial_columns']);
  assert.deepEqual(rules('r.json', '[{"id": "T1", "commercial_potential": "HIGH"}]'), ['commercial_keys']);
  assert.deepEqual(rules('r.md', '| Tool | Gate | Commercial potential |\n|---|---|---|\n| tip | pass | high |'), ['commercial_columns']);
  assert.deepEqual(rules('r.csv', 'id,slug,gate,tests,illustration,blocker\nT1,tip,pass,pass,pending,\n'), []);
});

test('ordinary engineering text is not flagged', () => {
  for (const [path, text] of [
    ['units.js', "export function volumeConvert({ value, from, to }) { return convertUnits({ value, from, to }, 'volume'); }"],
    ['tools.js', "inputs: [{ name: 'volume', type: 'number', min: 0, value: 50 }]"],
    ['a.md', 'Evidence: DataForSEO Google Ads volume and Labs keyword difficulty measured on 2026-12-17, stored in seo-data.'],
    ['a.md', 'Moving volume calculator: 3 rooms, 25 m3.'],
    ['a.md', 'The Ahrefs connection had no API units; nothing was bought.'],
    ['a.md', '| # | Idea | Demand | Decision |\n|---|---|---|---|\n| 12 | Tip | measured | Yes |'],
    ['a.json', '{"slug": "kg-to-lbs", "volume": 3}'],
  ]) assert.deepEqual(rules(path, text), [], path + ': ' + text);
});

test('competitor metrics, code prose and the migrated Atlas paths are caught', () => {
  assert.deepEqual(rules('c.json', '{"domain": "example.com", "organicTraffic": 199650}'), ['research_metrics']);
  assert.deepEqual(rules('c.json', '{"cluster": "x", "measured": {"bestVolume": 910}}'), ['research_metrics']);
  assert.deepEqual(rules('c.js', "  // concerts in chicago is 13,000 searches a month"), ['searches_count']);
  assert.deepEqual(rules('c.js', "  evidence: 'hotels near a venue, measured at difficulty 2'"), ['difficulty_figure']);
  assert.deepEqual(rules('c.js', "  // the page takes 23,945 visits"), ['visits_figure']);
  assert.deepEqual(rules('c.js', "  coliving: { cpcAnchorUsd: 0.8 }"), ['research_literal']);
  // Not research: a statistical classification code, a unit, a salary example.
  assert.deepEqual(rules('e.json', '{"coicop": "CPC1", "label": "Food"}'), []);
  assert.deepEqual(rules('e.md', 'Eurostat CPC1 is a product classification.'), []);
  assert.deepEqual(rules('s.js', "question: 'I have 4,000 a month and I work in tech'"), []);
  // The Atlas exceptions of the first audit are gone: those paths are no longer exempt.
  for (const p of ['data/atlas/measurements/x.json', 'reports/atlas/x.md', 'lib/atlas/verticals.js', 'scripts/atlas/x.mjs', 'data/keyword-research.json']) {
    assert.equal(isBaselined(p), false, p + ' is still exempt');
  }
});

test('the baseline lists only existing paths, each with a reason', () => {
  const b = JSON.parse(readFileSync(new URL('../scripts/seo/sensitive-data-baseline.json', import.meta.url), 'utf8'));
  const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n');
  for (const e of b.paths) {
    assert.ok(e.reason && e.reason.length > 10, 'reason missing for ' + (e.path || e.prefix));
    const hit = e.path ? tracked.includes(e.path) : tracked.some((f) => f.startsWith(e.prefix));
    assert.ok(hit, 'baseline entry matches no tracked file: ' + (e.path || e.prefix));
  }
  assert.equal(isBaselined('docs/seo-microtools/LOCALIZATION.md'), false);
  assert.equal(isBaselined('lib/tools-engine/tools.js'), false);
});

test('no tracked file outside the baseline carries SEO research figures', () => {
  const files = execFileSync('git', ['ls-files'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean);
  const findings = check(files);
  assert.deepEqual(findings.map((f) => `${f.path}:${f.line} [${f.rule}] ${f.sample}`), [],
    'move these figures to the private seo-data repository (write "measured, see seo-data")');
});

test('editorial policy (floors, weights, scoring constants, priority labels) is caught', () => {
  const rules = (path, text) => scanText(path, text).map((f) => f.rule);
  assert.ok(rules('lib/x.js', 'export const GATE = { minNamedVolume: 50 };').includes('demand_floor'));
  assert.ok(rules('data/x.json', '{ "minimumMonthlyVolume": 20 }').includes('demand_floor'));
  assert.ok(rules('lib/x.js', 'const FAMILY_PRIOR_WEIGHTS = { a: 1 };').includes('policy_definition'));
  assert.ok(rules('lib/x.js', 'const IMPRESSION_REFERENCE = 100;').includes('policy_definition'));
  assert.ok(rules('lib/x.js', "  'city-guide': { ...v(0.8, 0.4) },").includes('policy_definition'));
  assert.ok(rules('lib/atlas/x.js', "  { id: 'a', priority: 'high' },").includes('policy_definition'));
  assert.ok(rules('data/atlas/cohorts/x.json', '{ "priority": "high", "band": "x" }').includes('atlas_policy_key'));
  assert.ok(rules('reports/atlas/x.json', '{ "opportunity": 3 }').includes('atlas_policy_key'));
  // Outside the Atlas ranking scope a priority label is ordinary engineering.
  assert.deepEqual(rules('lib/tools-engine/x.js', "{ priority: 'high' }"), []);
  assert.deepEqual(rules('data/other/x.json', '{ "priority": "P1" }'), []);
  // A floor passed through a name, not a figure, is fine.
  assert.deepEqual(rules('tests/x.mjs', 'const f = { minimumMonthlyVolume: SYNTHETIC.demand };'), []);
});

test('the policy that moved to seo-data would be caught if it came back', () => {
  const at = '16c3adb';
  let ok = true;
  try { execFileSync('git', ['cat-file', '-e', at], { stdio: 'ignore' }); } catch { ok = false; }
  if (!ok) return; // shallow clone without the pre-migration commit
  const old = (p) => execFileSync('git', ['show', at + ':' + p], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  for (const p of ['lib/atlas/verticals.js', 'lib/atlas/poi-gate.js', 'lib/atlas/scoring.js', 'data/programmatic-taxonomy.json']) {
    assert.ok(scanText(p, old(p)).some((f) => ['demand_floor', 'policy_definition'].includes(f.rule)), p + ' would pass the guard');
  }
});
