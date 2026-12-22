// Embeddable tools (lib/toolkit/embeds.js, docs/seo-microtools/EMBEDS.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EMBED_SLUGS, EMBED_BASE, EMBED_HEIGHTS, embedPath, embedSnippet, EMBED_BOOT, isEmbedSlug } from '../lib/toolkit/embeds.js';
import { routedEngineTools } from '../lib/tools-engine/routing.js';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { toolkitSitemapEntries } from '../lib/toolkit/sitemap.js';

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

test('embed paths live under /en/toolkit/embed/ and no tool uses the slug "embed"', () => {
  assert.equal(EMBED_BASE, '/en/toolkit/embed/');
  assert.equal(embedPath('tip-calculator'), '/en/toolkit/embed/tip-calculator/');
  assert.equal(engineToolBySlug('embed'), null);
  assert.ok(isEmbedSlug('tip-calculator'));
  assert.ok(!isEmbedSlug('bmi-calculator'));
});

test('the sitemap never lists an embed page', () => {
  assert.ok(!toolkitSitemapEntries().some((e) => new URL(e.url).pathname.startsWith(EMBED_BASE)));
});

test('the snippet is one lazy iframe and one plain, visible link to the tool page', () => {
  const s = embedSnippet('tip-calculator', 'Tip <Calculator> & "more"');
  assert.match(s, /^<iframe src="https:\/\/livdar\.com\/en\/toolkit\/embed\/tip-calculator\/" title="Tip &lt;Calculator&gt; &amp; &quot;more&quot;" width="100%" height="760" style="border:0;max-width:720px" loading="lazy"><\/iframe>\n/);
  assert.match(s, /<p><a href="https:\/\/livdar\.com\/en\/toolkit\/tip-calculator\/">Tip &lt;Calculator&gt; &amp; &quot;more&quot;<\/a> by LIVDAR<\/p>$/);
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

test('framing is opened only for the embed path in the exported headers', () => {
  const src = readFileSync(new URL('../scripts/finops/export-toolkit.mjs', import.meta.url), 'utf8');
  assert.match(src, /`\$\{TOOLKIT_BASE\}embed\/\*`, '  ! X-Frame-Options', "  Content-Security-Policy: frame-ancestors \*", '  X-Robots-Tag: noindex'/);
  assert.match(src, /'  X-Frame-Options: SAMEORIGIN'/);
});
