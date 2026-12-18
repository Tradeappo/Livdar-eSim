// Checks the tools of one converter spec file on their own, without touching
// any generated file: quality gate, defaults and every example run, factor
// line, title and description length, and that no slug is already taken.
// Usage: node scripts/tools-engine/check-family.mjs lib/tools-engine/families/convert-specs/<file>.js
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { buildConvertTool, pairEngine } from '../../lib/tools-engine/families/convert.js';
import { checkTool } from '../../lib/tools-engine/quality-gate.js';
import { ENGINE_TOOLS } from '../../lib/tools-engine/tools.js';

const mod = await import(pathToFileURL(resolve(process.argv[2])).href);
const specs = Object.values(mod).flat();
const known = new Set(ENGINE_TOOLS.map((t) => t.slug));
let bad = 0;
for (const spec of specs) {
  const tool = buildConvertTool(spec);
  const problems = [];
  const r = checkTool(tool);
  // An unregistered tool fails only the engine.known and slug.unique checks.
  for (const id of r.failed) if (!(['engine.known', 'slug.unique'].includes(id) && !known.has(tool.slug))) problems.push(id);
  if (known.has(tool.slug) && !ENGINE_TOOLS.some((t) => t.slug === tool.slug && t.id === tool.id)) problems.push('slug taken by another tool');
  const run = pairEngine(spec.dim, spec.a, spec.b);
  for (const ex of tool.examples) {
    try { const v = run(ex.input).values; if (!Number.isFinite(v.headline.n)) problems.push(`example ${ex.id} not finite`); } catch (e) { problems.push(`example ${ex.id}: ${e.message}`); }
  }
  if (/[\u2012-\u2015\u2212]/.test(JSON.stringify(spec))) problems.push('dash variant');
  if (problems.length) bad += 1;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${tool.slug} (${tool.title.length}/${tool.description.length}) ${problems.join(', ')}`);
}
console.log(`${specs.length} specs, ${bad} with problems`);
process.exit(bad ? 1 : 0);
