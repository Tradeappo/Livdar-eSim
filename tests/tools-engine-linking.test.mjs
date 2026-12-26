// Internal linking of engine pages: every candidate tool links out and is
// linked from at least one other candidate, and links are symmetric.

import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { after, relatedSlugs, RELATED_SHOWN } from '../lib/tools-engine/related.js';
import { hubUi, hubVersionLinks, localizedHubPath, localizedPath, publishedLocalizedLangs, routedLocalizedPages, toolVersionLinks } from '../lib/tools-engine/i18n/index.js';

const cand = PAGE_TOOLS.filter((t) => t.status !== 'BLOCKED');
const set = new Set(cand.map((t) => t.slug));
const shown = (t) => relatedSlugs(t).filter((s) => set.has(s)).slice(0, RELATED_SHOWN);

test('every candidate tool links to at least one other candidate', () => {
  for (const t of cand) assert.ok(shown(t).length >= 1, t.slug);
});

test('no candidate tool is an orphan when all candidates are published', () => {
  const inbound = new Map(cand.map((t) => [t.slug, 0]));
  for (const t of cand) for (const s of shown(t)) inbound.set(s, inbound.get(s) + 1);
  const orphans = [...inbound].filter(([, n]) => n === 0).map(([s]) => s);
  assert.deepEqual(orphans, []);
});

test('links are symmetric: a tool lists every tool that lists it, after its own choices', () => {
  for (const t of PAGE_TOOLS) for (const s of t.related || []) {
    const target = PAGE_TOOLS.find((x) => x.slug === s);
    if (target) assert.ok(relatedSlugs(target).includes(t.slug), `${s} -> ${t.slug}`);
  }
});

test('a tool never lists itself and lists no duplicate', () => {
  for (const t of PAGE_TOOLS) {
    const r = relatedSlugs(t);
    assert.ok(!r.includes(t.slug), t.slug);
    assert.equal(new Set(r).size, r.length, t.slug);
  }
});

test('publication readiness files are up to date', async () => {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, ['scripts/tools-engine/readiness.mjs', '--check'], { cwd: new URL('..', import.meta.url) });
});

test('quality registry is up to date and every candidate passes the automated checks', async () => {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, ['scripts/tools-engine/quality-registry.mjs', '--check'], { cwd: new URL('..', import.meta.url) });
});

test('a family fill starts after the tool, so no family member is left with a single related link', () => {
  assert.deepEqual(after(['a', 'b', 'c'], 'b'), ['c', 'a', 'b']);
  assert.deepEqual(after(['a', 'b'], 'x'), ['a', 'b']);
});

test('on production every published localization is linked from its English page, and every language hub from the English hub', () => {
  const env = { VERCEL_ENV: 'production' };
  const pages = routedLocalizedPages(env);
  assert.ok(pages.length > 0);
  for (const p of pages) {
    const href = localizedPath(p.lang, p.slug);
    assert.ok(toolVersionLinks(p.enSlug, '/en/', 'en', env).some((v) => v.href === href), href);
    assert.ok(!toolVersionLinks(p.enSlug, '/en/', p.lang, env).some((v) => v.lang === p.lang), 'no link to itself');
  }
  const hubs = hubVersionLinks('/en/toolkit/', 'en', env).map((v) => v.href);
  for (const l of publishedLocalizedLangs(env)) {
    assert.ok(hubs.includes(localizedHubPath(l)), l);
    assert.ok(hubUi(l).languages, `${l}: label for the language links`);
  }
});
