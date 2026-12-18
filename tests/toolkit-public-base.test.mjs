import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// The Cloudflare Worker serves only /en/toolkit/*, /toolkit-assets/* and the toolkit sitemap.
// Browser asset URLs therefore go through lib/toolkit/public-base.js, never a hard-coded
// /toolkit/art/ or /toolkit/data/ path that only the Next app on Vercel answers.
test('toolkit public base: default path and no hard-coded browser asset URLs', async () => {
  const { TOOLKIT_PUBLIC_BASE, toolkitPublic } = await import('../lib/toolkit/public-base.js');
  if (!process.env.NEXT_PUBLIC_TOOLKIT_PUBLIC_BASE) assert.equal(TOOLKIT_PUBLIC_BASE, '/toolkit');
  assert.equal(toolkitPublic('art/hero.webp'), `${TOOLKIT_PUBLIC_BASE}/art/hero.webp`);
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.(js|jsx)$/.test(e.name) ? [join(d, e.name)] : []));
  const hard = walk('components/toolkit').filter((f) => /['"`]\/toolkit\/(art|data)\//.test(readFileSync(f, 'utf8')));
  assert.deepEqual(hard, []);
  assert.match(readFileSync('scripts/finops/export-toolkit.mjs', 'utf8'), /NEXT_PUBLIC_TOOLKIT_PUBLIC_BASE: '\/toolkit-assets\/toolkit'/);
});
