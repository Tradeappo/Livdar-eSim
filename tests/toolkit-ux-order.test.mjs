// Tool first, SEO content below: on every tool page template the calculator
// comes right after the title and before the continue cards and the folds
// (answer, examples, method, limits, sources). A browser audit at 390 and
// 1280 px (docs/seo-microtools/UX_AUDIT.md) checks the same on every page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const TEMPLATES = ['components/toolkit/ToolPage.jsx', 'components/toolkit/engine/EngineToolPage.jsx', 'components/toolkit/LocalizedToolPage.jsx'];

test('every tool template renders the tool before the continue cards and the SEO folds', () => {
  for (const f of TEMPLATES) {
    const s = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    const at = (needle) => { const i = s.indexOf(needle); assert.ok(i >= 0, `${f}: ${needle}`); return i; };
    const hero = at('tk-tool-hero'), app = at('className="tk-app"'), cont = at('className="tk-continue"'), folds = at('className="tk-folds"');
    assert.ok(hero < app && app < cont && cont < folds, `${f}: order hero, tool, continue, folds`);
  }
});

test('text buttons keep a tap target of at least 24px without moving the layout', () => {
  const css = readFileSync(new URL('../app/toolkit.css', import.meta.url), 'utf8');
  const rule = css.match(/\.tk-link-btn \{([^}]*)\}/)[1];
  const pad = Number(rule.match(/padding: (\d+)px 0/)[1]);
  assert.ok(17 + 2 * pad >= 24, 'tap target');
  assert.match(rule, new RegExp(`margin: -${pad}px 0`), 'negative margin equal to the padding');
});
