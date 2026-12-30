// Structure for readers that split a page at its headings and read tables by
// their captions, with nothing visible changed: each FAQ question is an h3
// that the stylesheet draws exactly as the summary text it replaces, and the
// engine result table names what it shows in a caption that only assistive
// technology and parsers see, in the page's language (the localized tool name).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const TEMPLATES = ['components/toolkit/ToolPage.jsx', 'components/toolkit/engine/EngineToolPage.jsx', 'components/toolkit/LocalizedToolPage.jsx'];

test('every tool template puts each FAQ question in an h3 inside its summary', () => {
  for (const f of TEMPLATES) {
    const s = read(f);
    assert.match(s, /<summary><h3>\{f\.q\}<\/h3><\/summary>/, f);
    assert.doesNotMatch(s, /<summary>\{f\.q\}<\/summary>/, f);
  }
});

test('the FAQ h3 takes the font and spacing of the summary, as the fold h2 does', () => {
  const css = read('app/toolkit.css');
  const rule = css.match(/\.tk-faq summary h3 \{([^}]*)\}/);
  assert.ok(rule, '.tk-faq summary h3 rule');
  assert.match(rule[1], /margin: 0;/);
  assert.match(rule[1], /font: inherit;/);
  // It must come after the general .tk h3 rule it overrides (and it is more specific).
  assert.ok(css.indexOf('.tk-faq summary h3 {') > css.indexOf('.tk h3 {'));
});

test('the engine result table has a visually hidden caption that names it as its region does', () => {
  const s = read('components/toolkit/engine/EngineTool.jsx');
  const region = s.match(/className="tk-engine-table-wrap"[^>]*aria-label=\{([^}]+)\}/);
  assert.ok(region, 'table region');
  const caption = s.match(/<table className="tk-engine-table">\s*<caption className="tk-visually-hidden">\{([^}]+)\}<\/caption>/);
  assert.ok(caption, 'caption first in the table');
  assert.equal(caption[1], region[1]);
  assert.match(read('app/toolkit.css'), /\.tk-visually-hidden \{[^}]*clip: rect\(0 0 0 0\)/);
});
