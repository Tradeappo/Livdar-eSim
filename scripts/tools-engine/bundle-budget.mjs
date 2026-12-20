#!/usr/bin/env node
// Browser bundle budget and production artifact hygiene for the toolkit.
//
// Run after a build (and, with --artifact, after
// `node scripts/finops/export-toolkit.mjs --env production`):
//   node scripts/tools-engine/bundle-budget.mjs            checks .next
//   node scripts/tools-engine/bundle-budget.mjs --artifact also checks artifacts/toolkit-static/production
//
// 1. No JavaScript chunk is larger than BUDGET_KB. The engine chunk was
//    1,295 KB while it carried every language pack; since the page sends
//    only its own language it is about 350 KB.
// 2. No chunk carries the slug of a localized page: translations reach the
//    browser only through the page of their own language.
// 3. With --artifact, no file of the production export names a localized
//    page that is not approved: nothing unpublished ships.
// 4. With --artifact, Cloudflare Workers static asset limits with margin (agreed
//    with the migration session): fewer than 10,000 files (Free plan limit
//    20,000), no file over 5 MiB (limit 25 MiB). The total size is not a
//    Cloudflare limit (asset storage is free); by the owner's decision of
//    2026-12-20 it is a warning above 500 MiB, not a failure.
// 5. With --artifact, no page or script loads an asset from /toolkit/art/ or
//    /toolkit/data/: the production Worker serves only /en/toolkit/*,
//    /toolkit-assets/* and the toolkit sitemap, so those paths would still hit
//    Vercel. They must go through /toolkit-assets/toolkit/.
import fs from 'node:fs';
import path from 'node:path';
import { LOCALIZED_PAGES, isLocalizationApproved } from '../../lib/tools-engine/i18n/index.js';

const BUDGET_KB = 500;
const MAX_FILES = 10000, MAX_FILE_MIB = 5, WARN_TOTAL_MIB = 500;
const VERCEL_ONLY = /["'(=]\/(toolkit\/art|toolkit\/data)\//;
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
const named = (pages) => pages.filter((p) => p.slug !== p.enSlug && p.slug.length > 8).map((p) => `${p.lang}/${p.slug}`);
const slugs = named(LOCALIZED_PAGES);
// The production export may name approved localizations (their pages and hreflang ship); never the others.
const unpublished = named(LOCALIZED_PAGES.filter((p) => !isLocalizationApproved(p)));
// A slug counts only as a whole path segment: calculadora-de-horas must not match calculadora-de-horas-extras.
const slugHits = (text, list = slugs) => list.filter((s) => new RegExp(`(?<![a-z0-9-])${s.split('/')[1]}(?![a-z0-9-])`).test(text));

const problems = [];
const warnings = [];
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
  const art = files(path.join(root, 'artifacts/toolkit-static/production'), /\.(js|html|txt|json|xml|css)$/);
  if (!art.length) problems.push('no artifacts/toolkit-static/production: run the production export first');
  let n = 0;
  for (const f of art) {
    const hits = slugHits(fs.readFileSync(f, 'utf8'), unpublished);
    if (hits.length) { n += hits.length; problems.push(`${path.relative(root, f)} names unpublished localized pages: ${hits.slice(0, 3).join(', ')}`); }
  }
  const all = files(path.join(root, 'artifacts/toolkit-static/production'), /./);
  let total = 0, vercel = 0;
  for (const f of all) {
    const size = fs.statSync(f).size; total += size;
    if (size > MAX_FILE_MIB * 1048576) problems.push(`${path.relative(root, f)} is ${(size / 1048576).toFixed(1)} MiB, over ${MAX_FILE_MIB} MiB`);
  }
  for (const f of art) if (VERCEL_ONLY.test(fs.readFileSync(f, 'utf8'))) { vercel++; if (vercel <= 5) problems.push(`${path.relative(root, f)} loads /toolkit/art or /toolkit/data, which only Vercel serves`); }
  if (all.length >= MAX_FILES) problems.push(`${all.length} files, limit ${MAX_FILES}`);
  if (total > WARN_TOTAL_MIB * 1048576) warnings.push(`${(total / 1048576).toFixed(1)} MiB in all, above the ${WARN_TOTAL_MIB} MiB warning level (not a Cloudflare limit)`);
  console.log(`Production artifact: ${art.length} text files, ${n} localized slug(s); ${all.length} files, ${(total / 1048576).toFixed(1)} MiB; ${vercel} file(s) loading Vercel-only paths.`);
}

for (const w of warnings) console.warn(`WARN ${w}`);
if (problems.length) {
  for (const p of problems) console.error(`FAIL ${p}`);
  process.exit(1);
}
console.log('Bundle budget and artifact hygiene: ok.');
