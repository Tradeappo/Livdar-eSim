// December 2026: what a visitor types into a tool, and the results worked out
// from it, stay out of Microsoft Clarity recordings whatever masking mode the
// Clarity project uses. Clarity masks an element and everything inside it that
// carries data-clarity-mask="true", over the site-wide mode (Microsoft Learn,
// "Mask content", read on 27 December 2026). Clarity loads only after
// statistics consent (app/[lang]/layout.jsx); this covers the sessions that do
// record. The rest of the page stays as it is for heatmaps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ROOTS = [
  'components/toolkit/ToolPage.jsx',
  'components/toolkit/LocalizedToolPage.jsx',
  'components/toolkit/engine/EngineToolPage.jsx',
  'components/toolkit/embed/EmbedToolPage.jsx',
];

test('every tool page masks its tool area in Clarity recordings', () => {
  for (const file of ROOTS) {
    const src = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    const roots = src.match(/<section className="tk-app"[^>]*>/g) || [];
    assert.equal(roots.length, 1, `${file}: one tool area`);
    assert.match(roots[0], /data-clarity-mask="true"/, file);
  }
});
