// Scaffolds a new engine tool as a HOLD draft. Nothing it writes is imported by
// the site: the draft goes to lib/tools-engine/drafts/<slug>.js, an
// illustration brief to drafts/<slug>.art.md and a test stub to
// tests/drafts/<slug>.test.mjs.txt. To ship it, a person moves the definition
// into a batch file, writes the engine function if it is new, renames the test
// and runs npm test, npm run qa and the approval steps. Nothing is published.
//
// Usage:
//   node scripts/tools-engine/new-tool.mjs --slug water-bill-calculator \
//     --name "Water Bill" --engine BUDGET --fn waterBill --category home --family utilities
//
// The slug must be new, the engine a known group, and the function either an
// existing engine function (reuse) or a new name the draft marks TODO.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { ENGINE_TOOLS } from '../../lib/tools-engine/tools.js';
import { TOOLS as TOOLKIT_TOOLS } from '../../lib/toolkit/registry.js';
import * as engines from '../../lib/tools-engine/engines/index.js';
import { reuseMap } from '../../lib/tools-engine/catalog.js';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']);
  return acc;
}, []));

const fail = (msg) => { console.error(`new-tool: ${msg}`); process.exit(1); };
const { slug, name, engine, fn, category = 'travel', family = 'misc' } = args;
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail('--slug is required, lowercase words joined by hyphens');
if (!name) fail('--name is required');
if (!engine) fail('--engine is required');

const taken = new Set([...ENGINE_TOOLS.map((t) => t.slug), ...TOOLKIT_TOOLS.map((t) => t.slug)].filter(Boolean));
if (taken.has(slug)) fail(`slug ${slug} is already a tool`);

const map = reuseMap();
const knownEngines = new Set([...Object.keys(map), ...Object.keys(engines.ENGINE_FUNCTIONS)]);
if (!knownEngines.has(engine)) fail(`unknown engine ${engine}; known: ${[...knownEngines].sort().join(', ')}`);

const reuse = Boolean(fn && typeof engines.ENGINE_FUNCTIONS[engine]?.[fn] === 'function');
const nextId = `T${String(Math.max(...ENGINE_TOOLS.map((t) => Number(String(t.id).slice(1)) || 0)) + 1).padStart(4, '0')}`;
const peers = ENGINE_TOOLS.filter((t) => t.slug && t.engineId === engine).slice(0, 3).map((t) => t.slug);

const root = new URL('../../', import.meta.url);
const out = (rel, body) => {
  const url = new URL(rel, root);
  if (existsSync(url) && args.force !== 'true') fail(`${rel} exists; pass --force to overwrite`);
  mkdirSync(new URL('.', url), { recursive: true });
  writeFileSync(url, body);
  console.log(`wrote ${rel}`);
};

out(`lib/tools-engine/drafts/${slug}.js`, `// Draft, not imported anywhere. Move into a batch file to use it.
// ${reuse ? `Reuses the engine function ${fn} (${engine}).` : `TODO: write the engine function ${fn || '<name>'} in lib/tools-engine/engines and list it in engines/index.js.`}
// Peers on the same engine, for wording and inputs: ${peers.join(', ') || 'none yet'}.
import { schemaField as f } from '../core.js';

export default {
  id: '${nextId}', slug: '${slug}', status: 'HOLD', priority: 'P3', researchDecision: 'UNVALIDATED_CANDIDATE_IMPLEMENTED',
  category: '${category}', family: '${family}', engineId: '${engine}', fn: '${fn || 'TODO'}', riskClass: 'low',
  name: '${name.replace(/'/g, "\\'")}', line: 'TODO one line',
  title: 'TODO title under 60 characters | LIVDAR',
  description: 'TODO description between 120 and 160 characters.',
  h1: 'TODO h1',
  intro: 'TODO one sentence.',
  inputs: [
    f('amount', 'number', { label: 'TODO', default: 1, min: 0 }),
  ],
  output: { headline: { path: 'TODO', format: 'number', label: 'TODO' }, stats: [] },
  answer: 'TODO a direct answer in two sentences.',
  method: ['TODO formula and constants, with their source.'],
  limits: ['TODO what the result does not cover.'],
  sourceIds: [], sources: [],
  examples: [{ id: 'basic', title: 'TODO', input: { amount: 1 } }],
  cta: 'stay', related: ${JSON.stringify(peers)},
};
`);

out(`lib/tools-engine/drafts/${slug}.art.md`, `# Illustration brief: ${name}

- Reuse first: if a tool in the same family (${family}) has an approved image that reads correctly for this tool, reuse it and record the reuse in docs/seo-microtools/ILLUSTRATION_MANIFEST.csv. Localized and geographic variants always reuse the English tool's image.
- New image only when no existing image fits. Style, size and format: see the STYLE and SIZE constants in scripts/tools-engine/build-illustration-manifest.mjs.
- Concept: TODO
- Objects: TODO
- No text, digits, logos, brands or faces. Generation needs approval: no paid image service without it.
`);

out(`tests/drafts/${slug}.test.mjs.txt`, `// Rename to tests/${slug}.test.mjs once the tool is in a batch file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool } from '../lib/tools-engine/run.js';

test('${slug}: the example computes a finite headline', () => {
  const tool = engineToolBySlug('${slug}');
  assert.ok(tool, 'tool is registered');
  for (const ex of tool.examples) {
    const r = runTool(tool, ex.input, { today: '2026-01-15' });
    assert.ok(r.ok, JSON.stringify(r));
  }
});

test('${slug}: a known case gives the expected value', () => {
  // TODO: one hand-checked case with its source or arithmetic.
});
`);

console.log(`\n${nextId} ${slug}: HOLD draft ready. Engine ${engine}, ${reuse ? `reuses ${fn}` : 'needs a new function'}.`);
