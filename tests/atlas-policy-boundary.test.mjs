// The boundary between the public application and the private Atlas policy.
//
// The editorial priorities, the priors and their weights, the demand floors,
// the scoring and selection formulas and the research evidence behind them
// live in the private seo-data repository. The public tree carries only their
// operational outputs: market gate flags, demand flags and publication state.
// These tests hold that line without needing SEO_DATA_DIR.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { FAMILIES, familyIds, PERSONAS, TIME_WINDOWS, EVENT_TYPES, STAY_TYPES, SPORT_ACTIVITIES, COMMUNITY_TOPICS, JOB_CATEGORIES, CALCULATORS, MATCHERS } from '../lib/atlas/verticals.js';
import { FAMILIES as TAXONOMY } from '../lib/atlas/taxonomy.js';
import { GATE, gateIndividual, POI_CATEGORIES } from '../lib/atlas/poi-gate.js';
import { TOOLS } from '../lib/atlas/tools-queue.js';
import { marketGateOf, hasPolicy, priorityOf, familyPrior } from '../lib/atlas/policy.js';
import { inventory } from '../lib/atlas/inventory.js';
import { publicOutput, POLICY_KEYS } from '../lib/atlas/public-output.js';

const POLICY_FAMILY_FIELDS = ['priority', 'commercial', 'decision', 'monetisation', 'funnel', 'depth', 'opportunity', 'evidence', 'measured', 'atlasCluster', 'surfaceDemand', 'nativeProbe'];
const read = (rel) => JSON.parse(readFileSync(new URL('../' + rel, import.meta.url), 'utf8'));

test('every family has a committed market gate and nothing else is committed for it', () => {
  const gates = read('data/atlas/family-gates.json').families;
  assert.deepEqual(Object.keys(gates).sort(), familyIds().sort());
  for (const [f, g] of Object.entries(gates)) {
    assert.deepEqual(Object.keys(g), ['marketGate'], f);
    assert.ok(['research', 'active'].includes(g.marketGate), f);
    assert.equal(marketGateOf(f), g.marketGate);
  }
});

test('no family, list or tool carries a priority, a prior or research evidence', () => {
  for (const [id, f] of Object.entries(FAMILIES)) {
    for (const k of POLICY_FAMILY_FIELDS) assert.equal(f[k], undefined, id + ' carries ' + k);
  }
  for (const list of [PERSONAS, TIME_WINDOWS, EVENT_TYPES, STAY_TYPES, SPORT_ACTIVITIES, COMMUNITY_TOPICS, JOB_CATEGORIES, CALCULATORS, MATCHERS, POI_CATEGORIES]) {
    for (const e of list) assert.equal(e.evidence, undefined, e.id + ' carries research evidence');
  }
  if (!hasPolicy()) {
    for (const t of TOOLS) {
      assert.equal(t.competitor, undefined, t.id + ' carries competitor intelligence');
      assert.equal(t.note, undefined, t.id + ' carries a research note');
    }
  }
});

test('no demand floor is public', () => {
  for (const [id, f] of Object.entries(TAXONOMY)) assert.equal(f.minimumMonthlyVolume, undefined, id);
  assert.equal(GATE.minNamedVolume, undefined);
  assert.equal(GATE.neighbourhoodVolumeCredit, undefined);
});

test('a place gate without the private floor decides only from the boolean it is given', () => {
  const good = { meetsDemandFloor: true, fieldCompleteness: 0.9, distinctFacts: 9, licence: 'odbl' };
  assert.equal(gateIndividual(good).pass, true);
  assert.equal(gateIndividual({ ...good, meetsDemandFloor: false }).level, 'category-hub');
  const { meetsDemandFloor, ...undecided } = good;
  const r = gateIndividual({ ...undecided, namedVolume: 1e9 });
  assert.equal(r.pass, false, 'a volume alone opened the gate without a floor');
  assert.match(r.reasons[0], /floor is private/);
});

test('without SEO_DATA_DIR the policy refuses rather than guessing, and the inventory still works', { skip: hasPolicy() ? 'SEO_DATA_DIR is set' : false }, () => {
  assert.throws(() => priorityOf(familyIds()[0]), /private/);
  assert.throws(() => familyPrior(familyIds()[0]), /private/);
  const inv = inventory();
  assert.ok(inv.rows.length === familyIds().length);
  for (const r of inv.rows) {
    assert.equal(r.priority, undefined);
    assert.equal(r.prior, undefined);
    assert.ok(r.marketGate);
  }
  assert.equal(inv.byPriority, undefined);
});

test('publicOutput drops every policy key at any depth', () => {
  const nested = { a: 1, priority: 'high', rows: [{ band: 'winnable', keep: true, deep: { prior: 0.9, opportunity: { basis: 'x' } } }] };
  assert.deepEqual(publicOutput(nested), { a: 1, rows: [{ keep: true, deep: {} }] });
  assert.ok(POLICY_KEYS.includes('selection'));
});

test('no committed Atlas data or report carries a policy key', () => {
  const keys = new RegExp('"(' + POLICY_KEYS.join('|') + ')"\\s*:');
  const walk = (dir) => readdirSync(new URL('../' + dir, import.meta.url)).flatMap((n) => {
    const rel = dir + '/' + n;
    return statSync(new URL('../' + rel, import.meta.url)).isDirectory() ? walk(rel) : [rel];
  });
  const files = [...walk('data/atlas'), ...walk('reports/atlas')].filter((f) => f.endsWith('.json'));
  assert.ok(files.length > 100);
  const offenders = files.filter((f) => keys.test(readFileSync(new URL('../' + f, import.meta.url), 'utf8')));
  assert.deepEqual(offenders, []);
});

test('nothing the app serves imports the policy loader', () => {
  const walk = (dir) => readdirSync(new URL('../' + dir, import.meta.url)).flatMap((n) => {
    const rel = dir + '/' + n;
    return statSync(new URL('../' + rel, import.meta.url)).isDirectory() ? walk(rel) : [rel];
  });
  const served = [...walk('app'), ...walk('components')].filter((f) => /\.(m?js|jsx)$/.test(f));
  for (const f of served) {
    const src = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /atlas\/policy\.js|research-store\.js/, f + ' imports the private policy path');
  }
});
