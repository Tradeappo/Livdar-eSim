#!/usr/bin/env node
// Browser bundle budget and production artifact hygiene for the toolkit.
//
// Run after a build (and, with --artifact, after
// `node scripts/finops/export-toolkit.mjs --env production`):
//   node scripts/tools-engine/bundle-budget.mjs            checks .next
//   node scripts/tools-engine/bundle-budget.mjs --artifact also checks artifacts/toolkit-static
//
// 1. No JavaScript chunk is larger than BUDGET_KB. The engine chunk was
//    1,295 KB while it carried every language pack; since the page sends
//    only its own language it is about 350 KB.
// 2. No chunk carries the slug of a localized page: translations reach the
//    browser only through the page of their own language.
// 3. With --artifact, no file of the production export names a localized
//    page: nothing unpublished ships.
import fs from 'node:fs';
import path from 'node:path';
import { LOCALIZED_PAGES } from '../../lib/tools-engine/i18n/index.js';

const BUDGET_KB = 500;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const files = (dir, re) => {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p); else if (re.test(e.name)) out.push(p);
    }
  })(dir);
  return out;
};
// Slugs long and specific enough not to occur by chance in code or English.
const slugs = LOCALIZED_PAGES.filter((p) => p.slug !== p.enSlug && p.slug.length > 8).map((p) => `${p.lang}/${p.slug}`);
const slugHits = (text) => slugs.filter((s) => text.includes(s.split('/')[1]));

const problems = [];
const chunkDir = path.join(root, '.next/static/chunks');
const chunks = files(chunkDir, /\.js$/);
if (!chunks.length) problems.push('no .next/static/chunks: build first');
let largest = { kb: 0, f: '' };
for (const f of chunks) {
  const kb = fs.statSync(f).size / 1024;
  if (kb > largest.kb) largest = { kb, f };
  if (kb > BUDGET_KB) problems.push(`${path.relative(root, f)} is ${kb.toFixed(0)} KB, over the ${BUDGET_KB} KB budget`);
  const hits = slugHits(fs.readFileSync(f, 'utf8'));
  if (hits.length) problems.push(`${path.relative(root, f)} carries localized pages: ${hits.slice(0, 3).join(', ')}${hits.length > 3 ? ` and ${hits.length - 3} more` : ''}`);
}
console.log(`Chunks: ${chunks.length}, largest ${largest.kb.toFixed(0)} KB (${path.relative(root, largest.f)}), budget ${BUDGET_KB} KB.`);

if (process.argv.includes('--artifact')) {
  const art = files(path.join(root, 'artifacts/toolkit-static'), /\.(js|html|txt|json|xml|css)$/);
  if (!art.length) problems.push('no artifacts/toolkit-static: run the production export first');
  let n = 0;
  for (const f of art) {
    const hits = slugHits(fs.readFileSync(f, 'utf8'));
    if (hits.length) { n += hits.length; problems.push(`${path.relative(root, f)} names unpublished localized pages: ${hits.slice(0, 3).join(', ')}`); }
  }
  console.log(`Production artifact: ${art.length} text files, ${n} localized slug(s).`);
}

if (problems.length) {
  for (const p of problems) console.error(`FAIL ${p}`);
  process.exit(1);
}
console.log('Bundle budget and artifact hygiene: ok.');
