// Scale benchmark: what happens to the registry, the quality gate, the
// catalog, page generation, output size, file counts, sitemaps and the edge
// middleware at 500, 1,000, 5,000 and 10,000 tools. Synthetic registries are
// built by cloning the real tool definitions under new slugs, so every check
// and every engine function runs on real shapes.
//
// Run: node scripts/tools-engine/scale-bench.mjs [--json out.json]
// Output sizes are measured on the current .next build (run a build first).

import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { PAGE_TOOLS } from '../../lib/tools-engine/tools.js';
import { TOOL_SLUGS } from '../../lib/toolkit/registry.js';
import { checkTool, registryIndex } from '../../lib/tools-engine/quality-gate.js';
import { createCatalog, catalogEntryOf } from '../../lib/tools-engine/catalog.js';
import { exampleResults } from '../../lib/tools-engine/examples.js';
import { localizeTool, LOCALE_PACKS } from '../../lib/tools-engine/i18n/client.js';
import { loadPlaces } from '../../lib/tools-engine/i18n/audit.js';
import { LOCALIZED_PAGES } from '../../lib/tools-engine/i18n/index.js';
import { TOOLKIT_LANGS } from '../../lib/tools-engine/i18n/edge-paths.js';

const root = new URL('../../', import.meta.url).pathname;
const SIZES = [PAGE_TOOLS.length, 500, 1000, 5000, 10000];
const LANGS = 1 + TOOLKIT_LANGS.length; // English plus every Toolkit language: the upper bound
const SITEMAP_MAX = 50000; // URLs per sitemap file (sitemaps.org)
const CF = { freeFiles: 20000, paidFiles: 100000, maxFileMiB: 25 };
const ms = (f) => { const t = performance.now(); const r = f(); return [performance.now() - t, r]; };

function synthetic(n) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const t = PAGE_TOOLS[i % PAGE_TOOLS.length];
    out.push(i < PAGE_TOOLS.length ? t : { ...t, id: `S${i}`, slug: `${t.slug}-s${i}` });
  }
  return out;
}

// Measured on the build: bytes and files per prerendered engine tool page.
function buildFootprint() {
  const dir = join(root, '.next/server/app/en/toolkit');
  if (!existsSync(dir)) return null;
  const engine = new Set(PAGE_TOOLS.map((t) => t.slug));
  let bytes = 0, pages = 0, files = 0;
  for (const f of readdirSync(dir)) {
    const slug = f.replace(/\.(html|rsc|meta)$/, '');
    if (!engine.has(slug)) continue;
    bytes += statSync(join(dir, f)).size; files += 1;
    if (f.endsWith('.html')) pages += 1;
  }
  const publicFiles = (function count(d) { return readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(join(d, e.name)) : 1), 0); })(join(root, 'public'));
  return { bytesPerPage: Math.round(bytes / pages), filesPerPageNext: files / pages, pagesMeasured: pages, publicFiles };
}

const places = await loadPlaces(root);
const sample = PAGE_TOOLS.slice(0, 60);
const [perPageMs] = ms(() => { for (const t of sample) exampleResults(t, t.needsPlaces ? places : null); });
const localSample = Object.entries(LOCALE_PACKS).flatMap(([lang, p]) => Object.keys(p.tools).map((s) => [lang, PAGE_TOOLS.find((t) => t.slug === s)])).filter(([, t]) => t);
const [perLocalMs] = ms(() => { for (const [lang, t] of localSample) exampleResults(localizeTool(t, lang), t.needsPlaces ? places : null); });
const foot = buildFootprint();
const defBytes = Math.round(JSON.stringify(PAGE_TOOLS).length / PAGE_TOOLS.length);
const avgSlug = Math.round(LOCALIZED_PAGES.reduce((n, p) => n + p.slug.length + 3, 0) / LOCALIZED_PAGES.length);

const rows = [];
for (const n of SIZES) {
  const tools = synthetic(n);
  const [indexMs, index] = ms(() => registryIndex(tools, TOOL_SLUGS));
  const [gateMs, results] = ms(() => tools.map((t) => checkTool(t, { index, places })));
  const failed = results.filter((r) => !r.passed && !['BLOCKED'].includes(r.status)).length;
  // The scan the gate did before registryIndex(): one filter over the registry per tool.
  const probe = tools.slice(0, 200);
  const [scanMs] = ms(() => { for (const t of probe) tools.filter((x) => x.slug === t.slug).length; });
  const [catMs, cat] = ms(() => createCatalog(tools.map((t) => catalogEntryOf(t, 'engine'))));
  const [findMs] = ms(() => { for (let i = 0; i < 100; i += 1) cat.find({ q: 'cost calculator', status: ['APPROVED', 'HOLD'] }); });
  const [lookupMs] = ms(() => { for (let i = 0; i < 100000; i += 1) cat.entryOf(tools[i % n].slug); });
  const pagesAll = n * LANGS;
  rows.push({
    tools: n,
    registryMB: +(n * defBytes / 1e6).toFixed(2),
    gateMs: Math.round(gateMs), gateFailed: failed,
    oldScanMsProjected: Math.round(scanMs / probe.length * n),
    indexMs: +indexMs.toFixed(1),
    catalogBuildMs: +catMs.toFixed(1), searchMsPerQuery: +(findMs / 100).toFixed(2), lookupUsPerCall: +(lookupMs * 10).toFixed(3),
    pageComputeSecEn: +(perPageMs / sample.length * n / 1000).toFixed(1),
    pageComputeSecAllLangs: +((perPageMs / sample.length * n + perLocalMs / localSample.length * n * (LANGS - 1)) / 1000).toFixed(1),
    htmlMBEn: foot ? +(foot.bytesPerPage * n / 1e6).toFixed(1) : null,
    htmlMBAllLangs: foot ? +(foot.bytesPerPage * pagesAll / 1e6).toFixed(1) : null,
    exportFilesEn: n * 2, exportFilesAllLangs: pagesAll * 2,
    cfFreeOkEn: n * 2 + (foot?.publicFiles || 0) <= CF.freeFiles, cfPaidOkAllLangs: pagesAll * 2 + (foot?.publicFiles || 0) <= CF.paidFiles,
    sitemapFilesPerLang: Math.ceil(n / SITEMAP_MAX),
    edgeListKBBefore: +(n * (LANGS - 1) * avgSlug / 1024).toFixed(0), edgeListKBNow: 0,
    clientDefKB: +(defBytes / 1024).toFixed(1),
  });
}

const report = { measuredAt: new Date().toISOString(), langsUpperBound: LANGS, defBytesPerTool: defBytes, perPageComputeMs: +(perPageMs / sample.length).toFixed(2), perLocalizedPageComputeMs: +(perLocalMs / localSample.length).toFixed(2), build: foot, cloudflare: CF, rows };
console.table(rows.map((r) => ({ tools: r.tools, 'gate ms': r.gateMs, 'old scan ms': r.oldScanMsProjected, 'search ms': r.searchMsPerQuery, 'compute s (all langs)': r.pageComputeSecAllLangs, 'HTML MB (all langs)': r.htmlMBAllLangs, 'export files (all langs)': r.exportFilesAllLangs, 'CF paid ok': r.cfPaidOkAllLangs, 'edge KB before': r.edgeListKBBefore })));
console.log(JSON.stringify({ ...report, rows: undefined }, null, 1));
const outAt = process.argv.indexOf('--json');
if (outAt > 0) writeFileSync(process.argv[outAt + 1], JSON.stringify(report, null, 1));
