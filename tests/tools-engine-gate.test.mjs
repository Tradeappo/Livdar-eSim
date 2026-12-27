// Universal Tools Engine: quality gate, URL manifest, routing, formatting,
// worked examples and the generated tracker files.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

import { PAGE_TOOLS, ENGINE_TOOLS } from '../lib/tools-engine/tools.js';
import { runGate, checkTool, checkRegistry } from '../lib/tools-engine/quality-gate.js';
import { buildManifest, productionSlugs } from '../lib/tools-engine/manifest.js';
import { routedEngineTools, engineRobots, isRoutedEngineSlug } from '../lib/tools-engine/routing.js';
import { formatValue, pick, MESSAGES } from '../lib/tools-engine/format.js';
import { exampleResults } from '../lib/tools-engine/examples.js';
import { placeIndex } from '../lib/tools-engine/places.js';
import { TOOL_SLUGS } from '../lib/toolkit/registry.js';
import { toolkitSitemapEntries } from '../lib/toolkit/sitemap.js';
import { heldOrRecorded, isRecordedApproval, APPROVED_TOOL_COUNT } from './helpers/approval-state.mjs';

const places = placeIndex(JSON.parse(readFileSync(new URL('../public/toolkit/data/places.json', import.meta.url), 'utf8')));
const ctx = { places, today: '2026-12-16' };

test('gate: registry is consistent', () => {
  assert.deepEqual(checkRegistry(), []);
});

test('gate: every approved tool passes and is indexable; regulated and health tools wait for review', () => {
  const gate = runGate(ctx);
  assert.equal(gate.filter((g) => g.indexable).length, APPROVED_TOOL_COUNT);
  for (const g of gate) {
    const t = PAGE_TOOLS.find((x) => x.id === g.id);
    if (t.status === 'APPROVED') {
      assert.equal(g.passed, true, `${t.slug}: ${g.failed}`);
      assert.equal(g.indexable, true, t.slug);
      assert.ok(t.riskClass === 'low' || t.domainReview === true, `${t.slug}: only low-risk or domain-reviewed tools are approved`);
      assert.match(t.approvedOn || '', /^\d{4}-\d{2}-\d{2}$/);
    } else {
      assert.equal(g.indexable, false, `${t.slug} must not be indexable without approval`);
    }
    if (t.riskClass !== 'low' && t.domainReview !== true) assert.ok(g.failed.includes('risk.reviewed'), t.slug);
    if (t.domainReview === true) assert.ok(!g.failed.includes('risk.reviewed'), t.slug);
  }
});

test('gate: a broken tool fails the right checks', () => {
  const t = { ...PAGE_TOOLS[0], title: 'x'.repeat(80), cta: 'nowhere', related: ['no-such-tool'], sourceIds: ['made-up'], slug: TOOL_SLUGS[0] };
  const g = checkTool(t, ctx);
  for (const id of ['metadata.title', 'cta.valid', 'links.related', 'sources.registered', 'slug.unique']) assert.ok(g.failed.includes(id), id);
  assert.equal(g.indexable, false);
});

test('gate: approval alone is not enough, the checks must pass too', () => {
  const ok = checkTool({ ...PAGE_TOOLS.find((t) => t.slug === 'tip-calculator'), status: 'APPROVED' }, ctx);
  assert.equal(ok.indexable, true);
  // A regulated tool with no recorded domain review (per-diem-calculator had one recorded on 2026-12-20).
  const bad = checkTool({ ...PAGE_TOOLS.find((t) => t.slug === 'take-home-pay-calculator'), status: 'APPROVED' }, ctx);
  assert.equal(bad.indexable, false);
});

test('manifest: approved tools are indexable and routed; the others are not', () => {
  const rows = buildManifest(ctx);
  const tools = rows.filter((r) => r.kind === 'tool');
  assert.equal(tools.length, PAGE_TOOLS.length);
  for (const r of tools) {
    const approved = r.status === 'APPROVED';
    assert.equal(r.sitemap, approved, r.url);
    assert.equal(r.robots, approved ? 'index,follow' : 'noindex,follow', r.url);
    assert.equal(r.productionRoute, approved, r.url);
    assert.equal(r.state, approved ? 'indexable' : r.state, r.url);
    if (!approved) assert.ok(['generated', 'qa_passed', 'blocked'].includes(r.state), `${r.url} ${r.state}`);
  }
  assert.equal(productionSlugs().length, APPROVED_TOOL_COUNT);
  assert.equal(new Set(tools.map((r) => r.url)).size, tools.length, 'unique URLs');
  for (const t of PAGE_TOOLS.filter((x) => x.status === 'BLOCKED')) assert.equal(rows.find((r) => r.id === t.id).state, 'blocked');
});

test('routing: production routes the approved tools only; previews add the held ones, noindex', () => {
  const prod = routedEngineTools({ VERCEL_ENV: 'production' });
  assert.equal(prod.length, APPROVED_TOOL_COUNT);
  assert.ok(prod.every((t) => t.status === 'APPROVED'));
  // per-diem-calculator (Wave 10), etias-eta-checker (Wave 11) and cash-declaration-checker (Wave 12) were released; stamp-duty-calculator is a regulated tool still on HOLD.
  assert.equal(isRoutedEngineSlug('cash-declaration-checker', { VERCEL_ENV: 'production' }), true);
  assert.equal(isRoutedEngineSlug('stamp-duty-calculator', { VERCEL_ENV: 'production' }), false);
  assert.equal(isRoutedEngineSlug('medical-travel-budget-planner', { VERCEL_ENV: 'production' }), false);
  assert.equal(routedEngineTools({ VERCEL_ENV: 'preview' }).length, PAGE_TOOLS.length);
  assert.equal(routedEngineTools({ VERCEL_ENV: 'preview', LIVDAR_ENGINE_PREVIEW: '0' }).length, APPROVED_TOOL_COUNT);
  for (const t of PAGE_TOOLS) {
    assert.deepEqual(engineRobots(t, { VERCEL_ENV: 'preview' }), { index: false, follow: true });
    assert.deepEqual(engineRobots(t, { VERCEL_ENV: 'production' }), t.status === 'APPROVED' ? { index: true, follow: true } : { index: false, follow: true });
  }
});

test('routing: the Toolkit sitemap lists the hub, the 10 tools, only the approved engine tools and the embed gallery', () => {
  const urls = toolkitSitemapEntries().map((e) => e.url);
  assert.equal(urls.length, 1 + TOOL_SLUGS.length + APPROVED_TOOL_COUNT + 1);
  assert.ok(urls.some((u) => u.endsWith('/en/toolkit/embed/')));
  for (const t of PAGE_TOOLS) assert.equal(urls.some((u) => u.endsWith(`/${t.slug}/`)), t.status === 'APPROVED', t.slug);
});

// The hub's groups are curated ahead of approval: a held tool may have its
// place in a group, but the hub only shows tools routed in the build, so a
// held tool never reaches the page, on production or on a preview.
test('hub: every approved engine tool is in a hub group; a held tool listed there is never shown', async () => {
  const { HUB_GROUPS } = await import('../components/toolkit/catalog.js');
  const { hubTool } = await import('../lib/tools-engine/hub.js');
  const listed = HUB_GROUPS.flatMap((g) => [...g.tools, ...(g.subgroups || []).flatMap((s) => s.tools)]);
  assert.equal(new Set(listed).size, listed.length, 'no tool listed twice');
  const known = new Set([...TOOL_SLUGS, ...PAGE_TOOLS.map((t) => t.slug)]);
  for (const s of listed) assert.ok(known.has(s), 'unknown slug in the hub: ' + s);
  for (const t of PAGE_TOOLS) if (t.status === 'APPROVED') assert.ok(listed.includes(t.slug), t.slug);
  for (const s of TOOL_SLUGS) assert.ok(listed.includes(s), s);
  const envs = [{ VERCEL_ENV: 'production' }, { VERCEL_ENV: 'preview' }, { VERCEL_ENV: 'preview', LIVDAR_ENGINE_PREVIEW: '1' }];
  for (const t of PAGE_TOOLS.filter((x) => x.status !== 'APPROVED' && listed.includes(x.slug))) {
    for (const env of envs) assert.equal(hubTool(t.slug, env), null, t.slug);
  }
});

// The hub's hero sentence is built from what the hub shows, not typed: the
// number of cards and the group headings, in their order on the page.
test('hub: the hero sentence states the number of cards and the groups the hub shows', async () => {
  const { HUB_GROUPS } = await import('../components/toolkit/catalog.js');
  const { hubTool, hubSummary } = await import('../lib/tools-engine/hub.js');
  const env = { VERCEL_ENV: 'production' };
  const cards = HUB_GROUPS.flatMap((g) => [...g.tools, ...(g.subgroups || []).flatMap((s) => s.tools)]).filter((slug) => hubTool(slug, env));
  assert.equal(cards.length, TOOL_SLUGS.length + APPROVED_TOOL_COUNT);
  assert.deepEqual(HUB_GROUPS.map((g) => g.label), ['Travel planning', 'Living & relocation', 'Transport & mobility', 'Remote work', 'Money & finance', 'Home & DIY projects', 'Everyday calculators']);
  assert.equal(hubSummary(HUB_GROUPS, env), `${new Intl.NumberFormat('en').format(cards.length)} free tools in seven groups: travel planning, living & relocation, transport & mobility, remote work, money & finance, home & DIY projects and everyday calculators.`);
  // A group without a card shown is left out, as the hub leaves it out; one card, one group.
  const held = PAGE_TOOLS.find((t) => t.status !== 'APPROVED').slug;
  assert.equal(hubSummary([{ label: 'Travel planning', tools: [TOOL_SLUGS[0]] }, { label: 'Held', tools: [held], subgroups: [{ tools: [held] }] }], env), '1 free tool in one group: travel planning.');
  assert.equal(hubSummary([], env), '');
});

test('format: values the pages print', () => {
  assert.equal(formatValue('km', 5540.4), '5,540 km');
  assert.equal(formatValue('duration', { h: 7, m: 5, minutes: 425 }), '7 h 05 min');
  assert.equal(formatValue('minutesHM', 45), '45 min');
  assert.equal(formatValue('offsetDiff', 330), '+5 h 30 min');
  assert.equal(formatValue('offsetDiff', -480), '-8 h');
  assert.equal(formatValue('dayShift', 1), 'Next day');
  assert.equal(formatValue('money', 1234.5, { currency: 'EUR' }), '€1,234.50');
  assert.equal(formatValue('pctSigned', 4), '+4.0%');
  assert.equal(formatValue('weeksDays', [1, 0]), '1 week, 0 days');
  assert.equal(formatValue('wall', { date: '2027-03-15', time: '22:00', weekday: 1, offset: 'UTC+09:00' }), '22:00 Mon 15 Mar 2027 (UTC+09:00)');
  assert.deepEqual(pick({ a: { b: 2 }, c: 3 }, ['a.b', 'c']), [2, 3]);
});

test('format: every engine error and warning code has a message', () => {
  const fams = readdirSync(new URL('../lib/tools-engine/families/', import.meta.url), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `families/${d.name}/engines.js`).filter((f) => existsSync(new URL(`../lib/tools-engine/${f}`, import.meta.url)));
  const src = ['core.js', 'engines/geo.js', 'engines/time.js', 'engines/money.js', ...fams].map((f) => readFileSync(new URL(`../lib/tools-engine/${f}`, import.meta.url), 'utf8')).join('\n');
  const codes = new Set([...src.matchAll(/EngineInputError\('([a-z_]+)'/g)].map((m) => m[1]));
  for (const m of src.matchAll(/'([a-z_]+)'\]\s*:\s*\[\]/g)) codes.add(m[1]);
  for (const w of ['same_place', 'ambiguous_local_time', 'fees_above_cash_price']) codes.add(w);
  for (const c of codes) assert.ok(MESSAGES[c], `no message for ${c}`);
});

test('examples: every worked example computes, with a result line', () => {
  for (const t of PAGE_TOOLS) {
    const list = exampleResults(t, places);
    if (t.status !== 'BLOCKED') assert.ok(list.length >= 1, `${t.slug} has no worked example`);
    for (const ex of list) {
      assert.equal(ex.ok, true, `${t.slug}/${ex.id}: ${ex.errorCode}`);
      assert.ok(ex.resultText.length > 0, `${t.slug}/${ex.id}`);
    }
  }
  const fd = exampleResults(PAGE_TOOLS.find((t) => t.slug === 'flight-distance-calculator'), places)[0];
  assert.match(fd.resultText, /5,540 km/);
});

test('modes have no URL of their own', () => {
  for (const t of ENGINE_TOOLS.filter((x) => x.status === 'MODE')) assert.equal(t.slug, null);
});

test('generated tracker files and the place index are up to date', () => {
  const root = new URL('../', import.meta.url);
  execFileSync(process.execPath, ['scripts/tools-engine/build-docs.mjs', '--check'], { cwd: root, stdio: 'pipe' });
  execFileSync(process.execPath, ['scripts/tools-engine/build-places.mjs', '--check'], { cwd: root, stdio: 'pipe' });
});

// ---- Geographic variants and the link to the LIVDAR app destination -------

import { generateVariants, VARIANT_FAMILIES } from '../lib/tools-engine/variants.js';
import { appDestinationFor, APP_DESTINATIONS } from '../lib/tools-engine/destinations.js';

test('variants: symmetric pairs fold to one canonical URL; bad seeds are blocked', () => {
  const r = generateVariants('airport-to-airport', [['LHR', 'JFK'], ['JFK', 'LHR'], ['JFK', 'JFK'], ['LGW', 'LHR'], ['XXX', 'JFK']], places);
  const ok = r.filter((x) => x.state === 'candidate');
  assert.equal(ok.length, 1);
  assert.equal(ok[0].url, '/en/toolkit/flight-distance-calculator/jfk-to-lhr/');
  assert.equal(ok[0].canonical, ok[0].url);
  assert.deepEqual(r.filter((x) => x.state === 'blocked').map((x) => x.reason), ['same entity twice', 'under 100 km', 'entity not in the index']);
});

test('variants: directional family keeps both orders; Atlas-owned family is blocked', () => {
  const t = generateVariants('city-to-city-time', [['Tokyo', 'London'], ['London', 'Tokyo']], places);
  assert.equal(t.length, 2);
  assert.notEqual(t[0].url, t[1].url);
  const n = generateVariants('city-to-nearest-airport', [['Barcelona']], places);
  assert.equal(n[0].state, 'blocked');
});

test('variants: the manifest holds no indexable or routed variant', () => {
  const v = buildManifest(ctx).filter((r) => r.kind === 'geo-variant');
  assert.ok(v.length > 0);
  for (const r of v) {
    assert.ok(['candidate', 'blocked'].includes(r.state), r.id);
    assert.equal(r.sitemap, false);
    assert.equal(r.productionRoute, false);
  }
  assert.equal(new Set(v.filter((r) => r.url).map((r) => r.url)).size, v.filter((r) => r.url).length, 'no duplicate variant URL');
  for (const f of Object.values(VARIANT_FAMILIES)) assert.ok(f.eligibility.length && f.canonical && f.quality.length, f.tool);
});

test('app destinations: places map to the 25 LIVDAR destinations, others to none', () => {
  assert.equal(APP_DESTINATIONS.length, 25);
  assert.equal(appDestinationFor(places.get('HND')).name, 'Tokyo');
  assert.equal(appDestinationFor(places.get('LHR')).name, 'London');
  assert.equal(appDestinationFor(searchCity('München')).name, 'Munich');
  assert.equal(appDestinationFor(places.get('SYD')), null);
  assert.equal(appDestinationFor({ kind: 'point', name: 'Your location', lat: 41.39, lon: 2.17 }).name, 'Barcelona');
  assert.equal(appDestinationFor(null), null);
});

function searchCity(q) {
  return places.cities.find((c) => c.name === q) || { kind: 'city', name: q, lat: 48.137, lon: 11.575 };
}
