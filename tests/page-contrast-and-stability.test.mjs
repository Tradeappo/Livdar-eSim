import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { V41_INLINE_SCRIPTS, V41_STYLES, enhanceV41RuntimeSource } from '../lib/v41-source.js';

const css = (name) => readFileSync(new URL('../app/' + name, import.meta.url), 'utf8');
const globals = css('globals.css');

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('text tokens reach 4.5:1 on every surface, in the light and in both dark themes', () => {
  const themes = [...globals.matchAll(/\{([^{}]*--ground:[^{}]*)\}/g)].map((m) =>
    Object.fromEntries([...m[1].matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6});/g)].map((t) => [t[1], t[2]])));
  assert.equal(themes.length, 3);
  for (const t of themes) {
    for (const text of ['ink', 'muted', 'faint']) {
      for (const surface of ['ground', 'surface', 'surface-2']) {
        assert.ok(contrast(t[text], t[surface]) >= 4.5, `--${text} ${t[text]} on --${surface} ${t[surface]}`);
      }
    }
    assert.ok(contrast(t.nav, t.ground) >= 4.5, 'navigation ' + t.nav);
  }
});

test('the header and the Atlas boxes follow the theme, so dark mode never puts light text on white', () => {
  assert.match(globals, /\.site-header \{[^}]*background: var\(--header\)/);
  assert.equal((globals.match(/--header:/g) || []).length, 3);
  assert.doesNotMatch(css('atlas.css'), /background: #fff;/);
});

test('the home page holds space for the plan grid until the runtime draws it', () => {
  assert.ok(V41_STYLES.includes('#grid:empty:not([data-drawn]){min-height:100vh}'));
  const runtime = V41_INLINE_SCRIPTS.map(enhanceV41RuntimeSource).join('\n');
  assert.equal((runtime.match(/grid\.innerHTML=(?:""|'');/g) || []).length, (runtime.match(/grid\.dataset\.drawn=/g) || []).length);
});
