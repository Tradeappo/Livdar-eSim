#!/usr/bin/env node
// Bundle the data files a Next.js app reads from disk at request time into an
// OpenNext Worker, at the same paths the app already uses.
//
// On Vercel, every function carries the files Next traced for it (plus
// outputFileTracingIncludes), and code reads them with fs relative to
// process.cwd(). A Worker has no such directory. It does have a read-only
// virtual file system: every module uploaded with the Worker is readable at
// /bundle/<module name>, and process.cwd() is /bundle. So if each traced file
// is uploaded as a Data module named by its path from the project root, the
// existing fs reads work unchanged. No application code is rewritten.
//
// Only routes that can render at request time need their files:
//   - a dynamic route whose prerender fallback is false (dynamicParams=false)
//     is fully prebuilt and served from static assets, so it is skipped;
//   - a static route that is in the prerender manifest is skipped;
//   - everything else (fallback null/string, API routes, dynamic rendering)
//     is kept.
// That is what keeps a large prebuilt dataset (for example a 53 MB shard
// behind fully prerendered pages) out of the Worker.
//
// Usage (after `next build` and `opennextjs-cloudflare build`):
//   node scripts/cf-migrate/bundle-runtime-files.mjs [--project .] [--out .open-next]
//        [--max-mb 24] [--exclude <prefix>]... [--wrangler wrangler.jsonc] [--require-var NAME]...
//        [--json report.json] [--dry-run]
// --require-var fails the step when the top level or any named environment of the Wrangler
// config does not set that var (for example LIVDAR_DEPLOY_ENV, read at render time).
//
// The Wrangler config must contain
//   "find_additional_modules": true,
//   "rules": [{ "type": "Data", "globs": ["data/**/*", ...], "fallthrough": false }]
// with globs covering every top-level directory copied; --wrangler checks it.
// Exit codes: 0 ok, 1 budget exceeded or config does not cover the files, 2 usage.

import fs from 'node:fs';
import path from 'node:path';

const MiB = 1024 * 1024;

export function routeKeyFromNft(appDir, nftFile) {
  const rel = path.relative(appDir, nftFile).split(path.sep).join('/');
  const m = rel.match(/^(.*)\/(page|route)\.js\.nft\.json$/);
  if (!m) return null;
  return '/' + m[1];
}

// Decides whether a route can execute at request time on the Worker.
export function rendersAtRuntime(key, manifest) {
  const dyn = manifest.dynamicRoutes || {};
  if (Object.prototype.hasOwnProperty.call(dyn, key)) return dyn[key].fallback !== false;
  const routes = manifest.routes || {};
  // App router keys: "/en/esim" for a page, "/robots.txt" for a metadata route.
  // "/index" is the prerender key of the root page.
  if (Object.prototype.hasOwnProperty.call(routes, key)) return false;
  if (key === '/page' || key === '' || key === '/') return !Object.prototype.hasOwnProperty.call(routes, '/');
  if (key === '/_not-found') return false;
  return true;
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.nft.json')) out.push(p);
  }
  return out;
}

export function projectFilesFromNft(projectRoot, nftFile, excludes = []) {
  const j = JSON.parse(fs.readFileSync(nftFile, 'utf8'));
  const out = [];
  for (const f of j.files || []) {
    const abs = path.resolve(path.dirname(nftFile), f);
    const rel = path.relative(projectRoot, abs).split(path.sep).join('/');
    if (rel.startsWith('..') || path.isAbsolute(rel)) continue;
    if (rel.startsWith('node_modules/') || rel.includes('/node_modules/')) continue;
    if (rel.startsWith('.next/') || rel.startsWith('.open-next/')) continue;
    if (rel === 'package.json') continue;
    if (/\.(m?js|cjs|jsx|ts|tsx)$/.test(rel)) continue; // code is bundled by OpenNext already
    if (excludes.some((x) => rel === x || rel.startsWith(x.replace(/\/?$/, '/')))) continue;
    out.push(rel);
  }
  return out;
}

// Wrangler globs are matched against the module path relative to base_dir.
export function globCovers(globs, rel) {
  return globs.some((g) => {
    const re = new RegExp('^' + g
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*\*\/?/g, '\u0000')
      .replace(/\*/g, '[^/]*')
      .replace(/\u0000/g, '.*') + '$');
    return re.test(rel);
  });
}

// JSONC to JSON: drops comments and trailing commas outside strings. A regex
// is not enough because globs such as "data/**/*" contain comment markers.
export function stripJsonc(text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"') j += text[j] === '\\' ? 2 : 1;
      out += text.slice(i, j + 1);
      i = j;
    } else if (c === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      out += '\n';
    } else if (c === '/' && text[i + 1] === '*') {
      i = text.indexOf('*/', i + 2);
      if (i < 0) break;
      i++;
    } else out += c;
  }
  return out.replace(/,(\s*[}\]])/g, '$1');
}

export function readWranglerRules(file) {
  const cfg = JSON.parse(stripJsonc(fs.readFileSync(file, 'utf8')));
  const globs = (cfg.rules || []).filter((r) => r.type === 'Data' || r.type === 'Text').flatMap((r) => r.globs || []);
  return { findAdditional: cfg.find_additional_modules === true, globs, cfg };
}

// Names of required runtime vars that the top level or a named environment lacks.
export function missingVars(cfg, names) {
  const out = [];
  const scopes = [['(top level)', cfg], ...Object.entries(cfg.env || {})];
  for (const [label, scope] of scopes) {
    for (const n of names) if (!scope.vars || !(n in scope.vars)) out.push(`${label}: ${n}`);
  }
  return out;
}

export function plan({ projectRoot, excludes = [] }) {
  const nextDir = path.join(projectRoot, '.next');
  const manifest = JSON.parse(fs.readFileSync(path.join(nextDir, 'prerender-manifest.json'), 'utf8'));
  const appDir = path.join(nextDir, 'server', 'app');
  const runtime = [];
  const skipped = [];
  const files = new Map();
  for (const nft of walk(appDir)) {
    const key = routeKeyFromNft(appDir, nft);
    if (!key) continue;
    if (!rendersAtRuntime(key, manifest)) { skipped.push(key); continue; }
    runtime.push(key);
    for (const rel of projectFilesFromNft(projectRoot, nft, excludes)) {
      if (!files.has(rel)) files.set(rel, { size: fs.statSync(path.join(projectRoot, rel)).size, routes: [] });
      files.get(rel).routes.push(key);
    }
  }
  const total = [...files.values()].reduce((a, f) => a + f.size, 0);
  return { runtime: runtime.sort(), skipped: skipped.sort(), files, total };
}

function parseArgs(argv) {
  const a = { project: '.', out: null, maxMb: 24, excludes: [], wrangler: null, json: null, dry: false, requireVars: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const v = () => argv[++i];
    if (k === '--project') a.project = v();
    else if (k === '--out') a.out = v();
    else if (k === '--max-mb') a.maxMb = Number(v());
    else if (k === '--exclude') a.excludes.push(v());
    else if (k === '--wrangler') a.wrangler = v();
    else if (k === '--json') a.json = v();
    else if (k === '--dry-run') a.dry = true;
    else if (k === '--require-var') a.requireVars.push(v());
    else if (k === '-h' || k === '--help') return null;
    else throw new Error('unknown argument ' + k);
  }
  return a;
}

async function main() {
  let args;
  try { args = parseArgs(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(2); }
  if (!args) { console.log('see the header of this file for usage'); return; }
  const projectRoot = path.resolve(args.project);
  const out = path.resolve(projectRoot, args.out || '.open-next');
  const p = plan({ projectRoot, excludes: args.excludes });
  console.log(`routes rendering at request time: ${p.runtime.length}`);
  for (const r of p.runtime) console.log('  ' + r);
  console.log(`routes fully prebuilt (skipped): ${p.skipped.length}`);
  console.log(`files: ${p.files.size}, ${(p.total / MiB).toFixed(1)} MiB (budget ${args.maxMb} MiB)`);

  let failed = false;
  if (p.total > args.maxMb * MiB) {
    failed = true;
    console.error('over budget; largest files:');
    for (const [rel, f] of [...p.files].sort((x, y) => y[1].size - x[1].size).slice(0, 10)) {
      console.error(`  ${(f.size / MiB).toFixed(1)} MiB ${rel} (${f.routes.slice(0, 3).join(', ')})`);
    }
  }
  if (args.wrangler) {
    const w = readWranglerRules(path.resolve(projectRoot, args.wrangler));
    const uncovered = [...p.files.keys()].filter((rel) => !globCovers(w.globs, rel));
    if (!w.findAdditional) { failed = true; console.error('wrangler config: find_additional_modules must be true'); }
    const missing = missingVars(w.cfg, args.requireVars);
    if (missing.length) { failed = true; console.error('wrangler config: runtime vars missing: ' + missing.join('; ')); }
    if (uncovered.length) {
      failed = true;
      const tops = [...new Set(uncovered.map((r) => r.split('/')[0]))];
      console.error(`wrangler config: ${uncovered.length} files not covered by a Data rule; add globs: ${tops.map((t) => JSON.stringify(t + '/**/*')).join(', ')}`);
    }
  }
  if (args.json) {
    fs.writeFileSync(args.json, JSON.stringify({
      runtime: p.runtime, skipped: p.skipped.length, totalBytes: p.total,
      files: Object.fromEntries([...p.files].map(([k, v]) => [k, v.size])),
    }, null, 2));
  }
  if (failed) process.exit(1);
  if (args.dry) { console.log('dry run: nothing copied'); return; }
  for (const rel of p.files.keys()) {
    const dest = path.join(out, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(projectRoot, rel), dest);
  }
  console.log(`copied ${p.files.size} files under ${path.relative(projectRoot, out) || '.'}/`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
