import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { V41_DARK_STYLES, V41_DARK_VERSION, V41_FOOTER, V41_MARKETPLACE_MARKUP, V41_STYLES } from '../lib/v41-source.js';
import { DARK_RAISED, contrast, darkRules, scoped } from '../lib/v41-dark.js';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

test('every rule of the dark sheet is scoped, so it beats the light rule it came from', () => {
  const selectors = [...V41_DARK_STYLES.replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{[^{}]*\}/g)].map((m) => m[1].trim());
  assert.ok(selectors.length > 800, 'only ' + selectors.length + ' rules');
  for (const s of selectors) assert.match(s, /^(:root|html:root)/);
  assert.equal(scoped('a:not(.b, .c), :root,html body'), ':root a:not(.b, .c),:root:root,html:root body');
});

test('solid text colours reach 4.5:1 on the raised dark surface', () => {
  const colors = [...V41_DARK_STYLES.matchAll(/[;{]color:(#[0-9a-f]{6})/g)].map((m) => m[1]);
  assert.ok(colors.length > 200);
  for (const c of new Set(colors)) assert.ok(contrast(rgb(c), DARK_RAISED) >= 4.5, c);
});

test('no opaque white surface is left, and white text stays white', () => {
  assert.doesNotMatch(V41_DARK_STYLES, /background(-color)?:(#fff\b|#ffffff|white)/);
  assert.equal(darkRules('.a{color:#fff;padding:4px}'), ':root .a{color:#ffffff}\n');
  assert.equal(darkRules('.a{padding:4px}@keyframes k{from{color:#000}}'), '');
});

test('only painting properties are repeated, never layout', () => {
  const properties = new Set([...darkRules(V41_STYLES).matchAll(/[;{]([a-z-]+):/g)].map((m) => m[1]));
  for (const p of properties) assert.match(p, /^(color|caret-color|fill|stroke|box-shadow|background.*|border.*|outline.*|--.*|-webkit-text-fill-color)$/);
});

test('an image address is copied as it is', () => {
  assert.equal(darkRules('.a{background:url("data:image/svg+xml,%3Cg fill=\'rgba(0,0,0,.1)\' stroke=\'white\'/%3E")}'),
    ':root .a{background:url("data:image/svg+xml,%3Cg fill=\'rgba(0,0,0,.1)\' stroke=\'white\'/%3E")}\n');
});

test('the dark sheet is linked for dark systems only, with its own cache key', () => {
  const component = readFileSync(new URL('../components/V41Marketplace.jsx', import.meta.url), 'utf8');
  assert.match(component, /href=\{`\/v41-dark\.css\?v=\$\{V41_DARK_VERSION\}`\} media="\(prefers-color-scheme: dark\)"/);
  assert.match(V41_DARK_VERSION, /^[0-9a-f]{12}$/);
});

test('the halves of a cut "</body>" tag are not printed on the page', () => {
  const text = (V41_MARKETPLACE_MARKUP + V41_FOOTER).replace(/<style[\s\S]*?<\/style>/g, '');
  assert.doesNotMatch(text, /<(?![a-z!/])/i);
  assert.doesNotMatch(text, /^\/body>/m);
});
