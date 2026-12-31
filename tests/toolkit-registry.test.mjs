// LIVDAR Tools: registry, page content and SEO metadata. Every tool must have
// a unique, correctly sized title and description, a real FAQ, sources, worked
// examples that compute, and only internal links that exist.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import { TOOLS, TOOL_SLUGS, TOOLKIT_BASE, toolPath, getTool, LIVDAR, CATEGORIES, REVIEWED } from '../lib/toolkit/registry.js';
import { examplesFor } from '../lib/toolkit/examples.js';
import { toolkitSitemapEntries, TOOLKIT_SITEMAP_ID, approvedEngineTools, sitemapEngineTools } from '../lib/toolkit/sitemap.js';
import { INDEX_HOLD, engineRobots } from '../lib/tools-engine/routing.js';
import { decide } from '../lib/routing.js';

const COMPONENTS = readFileSync(new URL('../components/toolkit/ToolIsland.jsx', import.meta.url), 'utf8');

test('ten distinct tools under /en/toolkit/', () => {
  assert.equal(TOOLS.length, 10);
  assert.equal(new Set(TOOL_SLUGS).size, 10);
  assert.equal(TOOLKIT_BASE, '/en/toolkit/');
  for (const slug of TOOL_SLUGS) {
    assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.equal(toolPath(slug), `/en/toolkit/${slug}/`);
    assert.ok(COMPONENTS.includes(`'${slug}':`), `${slug} has a component`);
  }
  assert.equal(getTool('nope'), null);
});

test('titles, descriptions and H1s are unique and sized for search results', () => {
  const seen = { title: new Set(), description: new Set(), h1: new Set(), primary: new Set() };
  for (const t of TOOLS) {
    assert.ok(t.title.length >= 30 && t.title.length <= 62, `${t.slug} title ${t.title.length}`);
    assert.ok(t.title.endsWith('| LIVDAR'), t.slug);
    assert.ok(t.description.length >= 110 && t.description.length <= 160, `${t.slug} description ${t.description.length}`);
    for (const k of ['title', 'description', 'h1']) {
      assert.ok(!seen[k].has(t[k]), `${t.slug} duplicate ${k}`);
      seen[k].add(t[k]);
    }
    assert.ok(!seen.primary.has(t.keywords.primary), `${t.slug} keyword cannibalisation`);
    seen.primary.add(t.keywords.primary);
    assert.ok(CATEGORIES[t.category], t.slug);
  }
});

test('every page has substance: answer, method, limits, sources, FAQ, examples', () => {
  for (const t of TOOLS) {
    assert.ok(t.lead.length > 120, t.slug + ' lead');
    assert.ok(t.answer.length > 120, t.slug + ' answer');
    assert.ok(t.method.length >= 3, t.slug + ' method');
    assert.ok(t.limits.length >= 2, t.slug + ' limits');
    // Tools that rest on a rule or a data set must cite it; pure arithmetic
    // tools say on the page that they use no outside data.
    if (['schengen-calculator', 'long-weekend-planner', 'time-zone-overlap-calculator', 'packing-list-generator', 'where-to-go-by-weather', 'road-trip-fuel-cost-calculator'].includes(t.slug)) assert.ok(t.sources.length >= 1, t.slug + ' sources');
    assert.ok(t.faq.length >= 2, t.slug + ' faq');
    for (const s of t.sources) assert.match(s.url, /^https:\/\//, t.slug + ' source url');
    for (const f of t.faq) assert.ok(f.q.endsWith('?') && f.a.length > 30, t.slug + ' ' + f.q);
    assert.equal(t.cost, 'none', t.slug + ' runs with no paid service');
  }
});

test('worked examples compute with the real calculators and say something', () => {
  for (const t of TOOLS) {
    const ex = examplesFor(t);
    assert.ok(ex.length >= 1, t.slug);
    for (const e of ex) {
      assert.ok(e.title && e.input && e.result, `${t.slug} ${e.id}`);
      assert.ok(!/NaN|undefined|Infinity|null/.test(e.result), `${t.slug} ${e.id}: ${e.result}`);
    }
  }
});

test('internal links: related tools exist, LIVDAR links are known routes, nothing points at disabled flows', () => {
  for (const t of TOOLS) {
    for (const r of t.related) {
      assert.ok(getTool(r), `${t.slug} related ${r}`);
      assert.notEqual(r, t.slug);
    }
    for (const k of t.livdar) assert.ok(LIVDAR[k], `${t.slug} livdar ${k}`);
  }
  for (const l of Object.values(LIVDAR)) {
    assert.match(l.href, /^\/[a-z0-9/-]*$/);
    assert.ok(!/plan|book|checkout|pay|login|signup|compare$/.test(l.href.replace(/\/$/, '')), 'no booking, payment, auth or QA route: ' + l.href);
  }
});

test('middleware passes /en/toolkit/ through to the Next app', () => {
  for (const p of [TOOLKIT_BASE, ...TOOL_SLUGS.map(toolPath)]) {
    const d = decide(p, 'en');
    assert.equal(d.action, 'pass', `${p}: ${JSON.stringify(d)}`);
  }
});

test('sitemap entries are ready: hub, ten tools, the approved engine tools not held out of the index and the embed gallery, absolute, unique', () => {
  const e = toolkitSitemapEntries();
  const n = 11 + sitemapEngineTools().length + 1;
  assert.equal(TOOLKIT_SITEMAP_ID, 'en-toolkit');
  assert.equal(e.length, n);
  assert.equal(new Set(e.map((x) => x.url)).size, n);
  for (const x of e) assert.match(x.url, /^https:\/\/[^/]+\/en\/toolkit\/([a-z0-9-]+\/)?$/);
  for (const x of e.slice(0, 11)) assert.equal(x.lastModified.toISOString().slice(0, 10), REVIEWED);
});

test('no live-data claims, no fake actions', () => {
  const text = JSON.stringify(TOOLS).toLowerCase();
  for (const bad of ['real-time', 'realtime', 'live price', 'book now', 'buy now', 'sign up', 'guaranteed']) assert.ok(!text.includes(bad), bad);
});

// app/sitemap.js reads the Atlas group shards written by `npm run atlas:shard`
// (the pretest and build step). Without them the import throws, so the sitemap
// check is skipped, never weakened: when the shards exist it runs in full.
const SHARD_DIR = new URL('../data/atlas/cohorts/by-group/', import.meta.url);
function shardsReady() {
  const index = new URL('segment-groups.json', SHARD_DIR);
  if (!existsSync(index)) return false;
  const { groups } = JSON.parse(readFileSync(index, 'utf8'));
  return groups.every((g) => existsSync(new URL(g + '-pages.json', SHARD_DIR)));
}
const SHARDS_READY = shardsReady();

test('approved shared-file change: sitemap index lists the toolkit once, with the hub and ten tools', { skip: !SHARDS_READY && 'Atlas group shards absent: run npm run atlas:shard (npm test does it in pretest)' }, async () => {
  const sm = await import('../app/sitemap.js');
  const ids = (await sm.generateSitemaps()).map((x) => x.id);
  assert.ok(ids.includes(TOOLKIT_SITEMAP_ID));
  assert.equal(ids.filter((x) => x === TOOLKIT_SITEMAP_ID).length, 1);
  const entries = await sm.default({ id: TOOLKIT_SITEMAP_ID });
  assert.deepEqual(entries.map((e) => e.url), toolkitSitemapEntries().map((e) => e.url));
});

test('approved shared-file change: footer links the Toolkit hub of each published language, other shared plumbing untouched', () => {
  const footer = readFileSync(new URL('../components/Footer.jsx', import.meta.url), 'utf8');
  assert.match(footer, /<li><a href=\{toolkitHubPath\(locale\)\}>\{toolkitHubLabel\(locale\)\}<\/a><\/li>/);
  // The rest of the shared plumbing is untouched by the toolkit.
  for (const f of ['components/Header.jsx', 'lib/seo.js', 'lib/analytics.js', 'middleware.js']) {
    assert.ok(!readFileSync(new URL('../' + f, import.meta.url), 'utf8').includes('toolkit'), f);
  }
  // lib/routing.js has one toolkit rule: routed localized pages pass the market
  // redirect (lib/tools-engine/i18n/edge-paths.js). Nothing else.
  const routing = readFileSync(new URL('../lib/routing.js', import.meta.url), 'utf8');
  const lines = routing.split('\n').filter((l) => /toolkit/i.test(l));
  assert.deepEqual(lines.filter((l) => !/isLocalizedToolkitPath|edge-paths\.js|localized toolkit page/.test(l)), [], 'lib/routing.js');
});

test('index hold: the held tools are approved and routed, noindex, follow, and left out of the sitemap', () => {
  const urls = new Set(toolkitSitemapEntries().map((x) => x.url));
  const prod = { VERCEL_ENV: 'production' };
  assert.ok(INDEX_HOLD.size >= 1);
  for (const slug of INDEX_HOLD) {
    const t = approvedEngineTools().find((x) => x.slug === slug);
    assert.ok(t, `${slug} is approved`);
    assert.deepEqual(engineRobots(t, prod), { index: false, follow: true });
    assert.ok(![...urls].some((u) => u.endsWith(`/toolkit/${slug}/`)), `${slug} not in the sitemap`);
  }
  const other = approvedEngineTools().find((x) => !INDEX_HOLD.has(x.slug));
  assert.deepEqual(engineRobots(other, prod), { index: true, follow: true });
  assert.equal(sitemapEngineTools().length, approvedEngineTools().length - INDEX_HOLD.size);
});
