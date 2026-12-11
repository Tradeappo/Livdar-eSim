// The title and meta description of the Atlas crawl directory, /{lang}/atlas/.
//
// Both used to be the literal 'Livdar Atlas', written twice: once in app/[lang]/atlas/page.jsx
// (Vercel) and once in scripts/atlas/export-cloudflare.mjs (the R2 model the Worker serves).
// These tests pin the fix and the property that keeps it fixed: one map, read by both.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DIRECTORY_HEAD, directoryHead } from '../lib/atlas/directory-head.js';
import { pages, languagesServed } from '../lib/atlas/serve-pages.js';
import { sectionOf } from '../lib/atlas/sections.js';

const ROOT = new URL('../', import.meta.url);
const served = languagesServed();
const len = (s) => [...s].length;
const CJK = new Set(['ja']);

test('every served language has its own directory head, and nothing else does', () => {
  assert.deepEqual(Object.keys(DIRECTORY_HEAD).sort(), [...served].sort());
});

test('titles and descriptions are within snippet length', () => {
  for (const lang of served) {
    const { title, description } = directoryHead(lang);
    assert.ok(title.includes('Livdar Atlas'), `${lang} title does not name Livdar Atlas`);
    assert.ok(len(title) <= 60, `${lang} title is ${len(title)} characters`);
    const [min, max] = CJK.has(lang) ? [60, 100] : [120, 155];
    assert.ok(len(description) >= min && len(description) <= max,
      `${lang} description is ${len(description)} characters, expected ${min}-${max}`);
  }
});

test('no description is the bare brand, and title and description differ', () => {
  for (const lang of served) {
    const { title, description } = directoryHead(lang);
    assert.notEqual(description.trim(), 'Livdar Atlas', `${lang} description is only the brand`);
    assert.notEqual(title.trim(), 'Livdar Atlas', `${lang} title is only the brand`);
    assert.notEqual(title, description, `${lang} title and description are identical`);
  }
});

test('no string mentions eSIM, weather or a figure', () => {
  for (const lang of served) {
    const { title, description } = directoryHead(lang);
    for (const s of [title, description]) {
      assert.ok(!/esim/i.test(s), `${lang}: ${s}`);
      assert.ok(!/weather|wetter|clima|météo|klimat|weer|天気/i.test(s), `${lang}: ${s}`);
      assert.ok(!/\d/.test(s), `${lang} claims a number: ${s}`);
      assert.ok(![0x2013, 0x2014].some((c) => s.includes(String.fromCharCode(c))), `${lang} uses a forbidden dash`);
    }
  }
});

test('the topics the descriptions name are published in every served language', () => {
  // Every description names cost of living, tools, rankings and public holidays. If one of
  // these sections ever disappears from a language, its description would claim a section
  // its directory does not list.
  const named = ['cost-of-living', 'tools', 'rankings', 'holidays'];
  for (const lang of served) {
    const have = new Set(pages().filter((p) => p.locale === lang).map((p) => sectionOf(p.path)));
    for (const key of named) assert.ok(have.has(key), `${lang} has no ${key} section`);
  }
});

test('an unknown language falls back to English', () => {
  assert.equal(directoryHead('xx'), DIRECTORY_HEAD.en);
});

test('the Vercel page reads the shared map and keeps no literal head', () => {
  const src = readFileSync(new URL('app/[lang]/atlas/page.jsx', ROOT), 'utf8');
  assert.match(src, /from '\.\.\/\.\.\/\.\.\/lib\/atlas\/directory-head\.js'/);
  assert.match(src, /directoryHead\(lang\)/);
  assert.ok(!/description:\s*'Livdar Atlas'/.test(src));
  assert.ok(!/title:\s*'Livdar Atlas'/.test(src));
});

test('the R2 export writes exactly the shared head into every directory model', () => {
  const src = readFileSync(new URL('scripts/atlas/export-cloudflare.mjs', ROOT), 'utf8');
  assert.match(src, /directoryHead\(lang\)/);
  assert.ok(!/description:\s*'Livdar Atlas'/.test(src));

  const out = mkdtempSync(join(tmpdir(), 'atlas-directory-head-'));
  try {
    execFileSync(process.execPath, ['scripts/atlas/export-cloudflare.mjs', '--out', out],
      { cwd: new URL('.', ROOT), stdio: 'ignore' });
    for (const lang of served) {
      const model = JSON.parse(readFileSync(join(out, 'pages', lang, 'atlas', 'model.json'), 'utf8'));
      const { title, description } = directoryHead(lang);
      assert.equal(model.kind, 'directory');
      assert.equal(model.head.title, title, lang);
      assert.equal(model.head.description, description, lang);
      assert.equal(model.head.og.title, title, lang);
      assert.equal(model.head.og.description, description, lang);
      assert.equal(model.head.twitter.title, title, lang);
      assert.equal(model.head.twitter.description, description, lang);
      assert.equal(model.head.canonical, 'https://livdar.com/' + lang + '/atlas/');
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
