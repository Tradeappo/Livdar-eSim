// Automatic checks for every tool of every family (lib/tools-engine/families).
// Builders add exact-value tests in their own family test file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familyTools, FAMILY_ART } from '../lib/tools-engine/families/index.js';
import { ENGINE_TOOLS, PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { ENGINE_FUNCTIONS } from '../lib/tools-engine/engines/index.js';
import { checkTool } from '../lib/tools-engine/quality-gate.js';
import { runTool, resolveDefaults } from '../lib/tools-engine/run.js';
import { heldOrRecorded, isRecordedApproval, APPROVED_TOOL_COUNT } from './helpers/approval-state.mjs';
import { readFileSync } from 'node:fs';
import { placeIndex, searchPlaces } from '../lib/tools-engine/places.js';

const tools = familyTools((o = {}) => ({ name: 'currency', type: 'select', label: 'Currency', default: 'USD', options: [{ value: 'USD', label: 'USD' }], ...o }));
const registered = PAGE_TOOLS.filter((t) => tools.some((x) => x.id === t.id));
const slugs = new Set(PAGE_TOOLS.map((t) => t.slug));
const DASH = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/;
const ctx = { today: '2027-01-15', nowTime: '09:00', localZone: 'Europe/Berlin' };
const empty = (v) => v === undefined || (typeof v === 'number' && !Number.isFinite(v)) || (typeof v === 'string' && /undefined|NaN/.test(v));
// A tool with a place picker (needsPlaces) runs on the place index, as on its
// page, and an example names its place as the page does (a code or a city).
let placeIdx;
const placesFor = (t) => (t.needsPlaces ? (placeIdx ??= placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')))) : undefined);
const placed = (t, input, places) => Object.fromEntries(Object.entries(input).map(([k, v]) => [k, places && typeof v === 'string' && t.inputs.find((f) => f.name === k)?.type === 'place' ? places.get(v.toUpperCase()) || searchPlaces(places, v, { limit: 1, kinds: ['city'] })[0] : v]));

test('families: every family tool is registered once, with a unique id and slug', () => {
  assert.equal(registered.length, tools.length);
  const ids = ENGINE_TOOLS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, 'unique ids');
  const all = PAGE_TOOLS.map((t) => t.slug);
  assert.equal(new Set(all).size, all.length, 'unique slugs');
});

for (const t of registered) {
  test(`family tool ${t.slug}: gate, engine, defaults, examples, art, text`, () => {
    assert.ok(heldOrRecorded(t) || (t.status === 'BLOCKED' && t.blocked), `${t.slug} is ${t.status} without a recorded approval`);
    assert.ok(ENGINE_FUNCTIONS[t.engineId]?.[t.fn], `engine function ${t.engineId}.${t.fn}`);
    // risk.reviewed is the publication gate for regulated and health tools: it
    // may stay open only while the tool is HOLD or BLOCKED (approve.mjs refuses it then).
    const places = placesFor(t);
    const open = checkTool(t, places ? { places } : {}).checks.filter((c) => !c.pass && !(c.id === 'risk.reviewed' && ['HOLD', 'BLOCKED'].includes(t.status)));
    assert.deepEqual(open.map((c) => `${c.id}: ${c.detail}`), []);
    if (t.riskClass !== 'low' && t.domainReview !== true) assert.ok(['HOLD', 'BLOCKED'].includes(t.status), `${t.slug}: unreviewed ${t.riskClass} tool must stay HOLD or BLOCKED`);
    assert.ok(FAMILY_ART[t.slug], 'illustration brief');
    for (const r of t.related || []) assert.ok(slugs.has(r), `related ${r}`);
    assert.ok(!DASH.test(JSON.stringify(t)), 'no dash variants');
    assert.ok((t.examples || []).length >= 1, 'at least one example');
    const d = resolveDefaults(t, ctx);
    const r0 = runTool(t, d, { places });
    assert.equal(r0.ok, true, `defaults: ${r0.errorCode} ${r0.field}`);
    for (const e of t.examples) {
      const r = runTool(t, { ...d, ...placed(t, e.input, places) }, { places });
      assert.equal(r.ok, true, `example ${e.id}: ${r.errorCode} ${r.field}`);
      const shown = [t.output.headline, ...(t.output.stats || [])].filter(Boolean);
      for (const s of shown) assert.ok(!empty(r.values[s.path]), `example ${e.id}: ${s.path}`);
      assert.ok(!DASH.test(JSON.stringify(r)), 'no dash variants in results');
    }
  });
}

// Unit presets and form bounds: every unit option works with its preset
// defaults, and every number the form accepts (its min and max) is accepted by
// the engine in every unit option, so the reader never meets an error for a
// value the field allows. A field the engine checks against another field
// (a trade in above the price, a fill above the tank) sets crossCheck: true.
const units = (t) => t.inputs.filter((f) => f.type === 'select' && f.presets);
for (const t of registered) {
  test(`family tool ${t.slug}: unit presets and form bounds`, () => {
    const d = resolveDefaults(t, ctx);
    const variants = [{}];
    for (const u of units(t)) {
      for (const [opt, preset] of Object.entries(u.presets)) {
        assert.ok(u.options.some((o) => o.value === opt), `${u.name} preset ${opt} is an option`);
        for (const k of Object.keys(preset)) assert.ok(t.inputs.some((f) => f.name === k), `${u.name}.${opt}: field ${k}`);
        assert.ok(!u.default || u.default !== opt || Object.entries(preset).every(([k, v]) => JSON.stringify(d[k], (_, x) => (typeof x === 'number' ? String(x) : x)) === JSON.stringify(v, (_, x) => (typeof x === 'number' ? String(x) : x))), `${u.name}: preset of the default option equals the field defaults`);
        variants.push({ [u.name]: opt, ...preset });
      }
    }
    for (const v of variants) {
      const base = { ...d, ...v };
      const r = runTool(t, base);
      assert.equal(r.ok, true, `preset ${JSON.stringify(v)}: ${r.errorCode} ${r.field}`);
      assert.ok(!empty(r.values[t.output.headline.path]) && r.values[t.output.headline.path] !== null, `preset ${JSON.stringify(v)}: headline`);
      for (const f of t.inputs.filter((x) => (x.type === 'number' || x.type === 'integer') && !x.optional && !x.crossCheck)) {
        for (const edge of ['min', 'max']) {
          if (typeof f[edge] !== 'number') continue;
          const r2 = runTool(t, { ...base, [f.name]: f[edge] });
          const own = !r2.ok && r2.field === f.name && (r2.errorCode === 'below_min' || r2.errorCode === 'above_max');
          assert.ok(!own, `${f.name}=${f[edge]} (form ${edge}) rejected by the engine with ${JSON.stringify(v)}`);
        }
      }
    }
  });
}
