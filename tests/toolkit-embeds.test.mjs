// Embeddable tools (lib/toolkit/embeds.js, docs/seo-microtools/EMBEDS.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EMBED_SLUGS, EMBED_BASE, EMBED_HEIGHTS, EMBED_FIT, embedPath, embedSnippet, EMBED_BOOT, isEmbedSlug } from '../lib/toolkit/embeds.js';
import { routedEngineTools } from '../lib/tools-engine/routing.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { toolkitSitemapEntries } from '../lib/toolkit/sitemap.js';
import { toolkitHeaderLines, parseHeaders, headersFor, EMBED_CSP, EMBED_PERMISSIONS } from '../scripts/finops/toolkit-headers.mjs';

const PROD = { VERCEL_ENV: 'production' };

test('every embed is a published engine tool of low risk, outside the sensitive categories', () => {
  const published = new Set(routedEngineTools(PROD).map((t) => t.slug));
  assert.equal(new Set(EMBED_SLUGS).size, EMBED_SLUGS.length);
  for (const slug of EMBED_SLUGS) {
    const t = engineToolBySlug(slug);
    assert.ok(t, slug);
    assert.ok(published.has(slug), `${slug} is not published`);
    assert.equal(t.status, 'APPROVED', slug);
    assert.equal(t.riskClass, 'low', slug);
    assert.ok(!['finance', 'health'].includes(t.category), slug);
    assert.ok(!t.simulation, slug);
    assert.ok(EMBED_HEIGHTS[slug] >= 400 && EMBED_HEIGHTS[slug] <= 2000, `${slug} height`);
  }
});

test('the gallery suggests a shorter height for a wide column and a taller one for a sidebar', () => {
  assert.deepEqual(Object.keys(EMBED_FIT).sort(), [...EMBED_SLUGS].sort());
  for (const slug of EMBED_SLUGS) {
    const { wide, narrow } = EMBED_FIT[slug];
    assert.ok(wide >= 400 && wide < EMBED_HEIGHTS[slug] && EMBED_HEIGHTS[slug] < narrow, slug);
  }
  const gallery = readFileSync(new URL('../components/toolkit/embed/EmbedGallery.jsx', import.meta.url), 'utf8');
  assert.match(gallery, /EMBED_FIT\[t\.slug\]\.wide\}.*EMBED_FIT\[t\.slug\]\.narrow\}/);
});

test('embed paths live under /en/toolkit/embed/ and no tool uses the slug "embed"', () => {
  assert.equal(EMBED_BASE, '/en/toolkit/embed/');
  assert.equal(embedPath('tip-calculator'), '/en/toolkit/embed/tip-calculator/');
  assert.equal(engineToolBySlug('embed'), null);
  assert.ok(isEmbedSlug('tip-calculator'));
  assert.ok(!isEmbedSlug('bmi-calculator'));
});

test('the sitemap lists the gallery and never an embed tool page', () => {
  const paths = toolkitSitemapEntries().map((e) => new URL(e.url).pathname);
  assert.ok(paths.includes(EMBED_BASE));
  assert.deepEqual(paths.filter((p) => p.startsWith(EMBED_BASE)), [EMBED_BASE]);
});

test('only the 12 English tool pages link to the gallery, at the tool\'s own entry', () => {
  const src = readFileSync(new URL('../components/toolkit/engine/EngineToolPage.jsx', import.meta.url), 'utf8');
  assert.match(src, /\{!local && !preview && isEmbedSlug\(slug\) \? \(/);
  assert.match(src, /<a href=\{EMBED_BASE \+ '#' \+ slug\} style=\{[^}]*\}\}>Embed this tool on your site<\/a>/);
  const gallery = readFileSync(new URL('../components/toolkit/embed/EmbedGallery.jsx', import.meta.url), 'utf8');
  assert.match(gallery, /<li key=\{t\.slug\} id=\{t\.slug\}/);
});

test('the snippet is one lazy iframe and one visible link to the tool page, with the brand as its text', () => {
  const s = embedSnippet('tip-calculator', 'Tip <Calculator> & "more"');
  assert.match(s, /^<iframe src="https:\/\/livdar\.com\/en\/toolkit\/embed\/tip-calculator\/" title="Tip &lt;Calculator&gt; &amp; &quot;more&quot;" width="100%" height="760" style="border:0;max-width:720px" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"><\/iframe>\n/);
  assert.match(s, /<p>Tip &lt;Calculator&gt; &amp; &quot;more&quot; by <a href="https:\/\/livdar\.com\/en\/toolkit\/tip-calculator\/">LIVDAR<\/a><\/p>$/);
  assert.ok(!/rel=|display:\s*none|font-size:\s*0/.test(s), 'no hidden or marked link');
  assert.equal((s.match(/<a /g) || []).length, 1);
});

test('the boot script marks the embed, clears the consent prompt and opens links outside the frame', () => {
  assert.match(EMBED_BOOT, /setAttribute\("data-embed",""\)/);
  assert.match(EMBED_BOOT, /removeAttribute\("data-consent"\)/);
  assert.match(EMBED_BOOT, /a\.target="_blank"/);
  assert.ok(!/cookie|localStorage|gtag|dataLayer/.test(EMBED_BOOT));
  const css = readFileSync(new URL('../app/toolkit-embed.css', import.meta.url), 'utf8');
  assert.match(css, /html\[data-embed\] \.consent, html\[data-embed\] \.skip \{ display: none !important; \}/);
});

test('only embed pages may be framed; every other Toolkit page keeps SAMEORIGIN', () => {
  const rules = parseHeaders(toolkitHeaderLines({ production: true, toolkitBase: '/en/toolkit/', assetPrefix: '/toolkit-assets' }).join('\n'));
  const pages = [...new Set(['/en/toolkit/', ...toolkitSitemapEntries().map((e) => new URL(e.url).pathname),
    '/de/toolkit/taschenrechner/', '/en/toolkit/embed', '/en/toolkit/embed/tip-calculator/extra/', '/en/toolkit/embedded/', '/en/toolkit/embed-calculator/', '/de/toolkit/embed/tip-calculator/', '/toolkit-assets/toolkit/data/places.json'])];
  for (const p of pages) {
    const h = headersFor(rules, p);
    assert.equal(h['x-frame-options'], 'SAMEORIGIN', p);
    assert.equal(h['content-security-policy'], undefined, p);
    assert.equal(h['x-content-type-options'], 'nosniff', p);
  }
  const gallery = headersFor(rules, EMBED_BASE);
  assert.equal(gallery['x-frame-options'], 'SAMEORIGIN');
  assert.equal(gallery['content-security-policy'], undefined);
  assert.equal(gallery['x-robots-tag'], undefined);
  for (const p of EMBED_SLUGS.map(embedPath)) {
    const h = headersFor(rules, p);
    assert.equal(h['x-frame-options'], undefined, p);
    assert.equal(h['content-security-policy'], EMBED_CSP, p);
    assert.equal(h['permissions-policy'], EMBED_PERMISSIONS, p);
    assert.equal(h['x-robots-tag'], 'noindex', p);
    assert.equal(h['x-content-type-options'], 'nosniff', p);
    assert.equal(h['referrer-policy'], 'strict-origin-when-cross-origin', p);
  }
});

test('the embed policy blocks third party scripts and connections, and no embed tool needs a device feature', () => {
  assert.match(EMBED_CSP, /script-src 'self' 'unsafe-inline'(;|$)/);
  assert.match(EMBED_CSP, /connect-src 'self'(;|$)/);
  for (const d of ["object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-src 'none'", 'frame-ancestors *']) assert.ok(EMBED_CSP.includes(d), d);
  assert.ok(!/googletagmanager|clarity|cloudflareinsights|https:/.test(EMBED_CSP));
  for (const slug of EMBED_SLUGS) assert.ok(!engineToolBySlug(slug).inputs.some((f) => f.geolocate), slug + ' uses geolocation');
});

test('the export writes the shared header lines and checks every page', () => {
  const src = readFileSync(new URL('../scripts/finops/export-toolkit.mjs', import.meta.url), 'utf8');
  assert.match(src, /toolkitHeaderLines\(\{ production: TARGET === 'production'/);
  assert.match(src, /page may be framed: /);
});

test('the artifact check expects embeds to be noindex with the tool page as canonical, and nothing else', () => {
  const dir = mkdtempSync(join(tmpdir(), 'toolkit-artifact-'));
  const page = (path, canonical, robots) => {
    mkdirSync(join(dir, path), { recursive: true });
    writeFileSync(join(dir, path, 'index.html'), `<link rel="canonical" href="https://livdar.com${canonical}"/><meta name="robots" content="${robots}"/>`);
  };
  try {
    const [good, indexable, wrongCanonical, missing] = EMBED_SLUGS;
    page(`/en/toolkit/${good}/`, `/en/toolkit/${good}/`, 'index, follow');
    page(embedPath(good), `/en/toolkit/${good}/`, 'noindex, follow');
    page(embedPath(indexable), `/en/toolkit/${indexable}/`, 'index, follow');
    page(embedPath(wrongCanonical), embedPath(wrongCanonical), 'noindex, follow');
    page(embedPath('not-an-embed'), embedPath('not-an-embed'), 'index, follow');
    page(EMBED_BASE, EMBED_BASE, 'index, follow');
    page('/en/toolkit/tip-calculator/', '/en/toolkit/tip-calculator/', 'noindex, follow');
    const run = () => spawnSync(process.execPath, ['scripts/tools-engine/verify-toolkit-artifact.mjs', dir], { encoding: 'utf8' });
    writeFileSync(join(dir, '_headers'), `/*\n  X-Frame-Options: SAMEORIGIN\n${EMBED_BASE}:slug/\n  X-Robots-Tag: noindex\n`);
    let out = run().stdout.split('\n');
    const about = (path) => out.filter((l) => l.startsWith(`${path}: `));
    assert.deepEqual(about(embedPath(good)), []);
    assert.deepEqual(about(EMBED_BASE), []);
    assert.match(about(embedPath(indexable)).join(), /robots index, follow/);
    assert.match(about(embedPath(wrongCanonical)).join(), /canonical/);
    assert.match(about(embedPath(missing)).join(), /embed page missing/);
    assert.match(about(embedPath('not-an-embed')).join(), /not in EMBED_SLUGS/);
    assert.match(about('/en/toolkit/tip-calculator/').join(), /robots noindex/);
    assert.deepEqual(about('_headers'), []);
    writeFileSync(join(dir, '_headers'), '/*\n  X-Robots-Tag: noindex\n');
    const r = run();
    out = r.stdout.split('\n');
    assert.match(about('_headers').join(), /noindex for \/\*/);
    assert.equal(r.status, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
