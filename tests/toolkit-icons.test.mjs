// Every engine tool page has its own icon tile, the tiles are up to date with the maps,
// no two tools share an identity, and the vendored glyphs keep their licence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { PAGE_TOOLS } from '../lib/tools-engine/tools.js';
import { toolIconSrc } from '../lib/toolkit/icons/index.js';

test('tool icons are up to date and distinct', () => {
  execFileSync(process.execPath, ['scripts/tools-engine/build-icons.mjs', '--check'], { stdio: 'pipe' });
});

test('every engine tool page has one icon and no other icon is shipped', () => {
  const files = new Set(readdirSync('public/toolkit/icons'));
  for (const t of PAGE_TOOLS) assert.ok(files.has(`${t.slug}.svg`), `${t.slug} has no icon`);
  assert.equal(files.size, PAGE_TOOLS.length);
  assert.match(toolIconSrc('tip-calculator'), /\/icons\/tip-calculator\.svg$/);
});

test('icons are small, self-contained SVG without text the dash check forbids', () => {
  for (const f of readdirSync('public/toolkit/icons')) {
    const svg = readFileSync(`public/toolkit/icons/${f}`, 'utf8');
    assert.ok(svg.length < 6000, `${f} is ${svg.length} bytes`);
    assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), f);
    assert.doesNotMatch(svg, /<script|href=|url\((?!#)/, f);
    assert.doesNotMatch(svg, /[\u2012-\u2015\u2212]/, f);
  }
});

test('vendored Phosphor glyphs keep their MIT licence', () => {
  assert.ok(existsSync('lib/toolkit/icons/LICENSE-phosphor.txt'));
  assert.match(readFileSync('lib/toolkit/icons/LICENSE-phosphor.txt', 'utf8'), /MIT License[\s\S]*Phosphor Icons/);
});
