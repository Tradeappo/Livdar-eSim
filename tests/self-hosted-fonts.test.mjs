// The two web fonts are part of the site: every file the stylesheet names is in app/fonts/
// with its licence, and no template asks another host for a font.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { legalContent } from '../lib/content/index.js';
import { V41_MARKUP, V41_STYLES } from '../lib/v41-source.js';

const ROOT = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const FONT_HOST = /fonts\.(googleapis|gstatic)\.com/;

test('the stylesheet names exactly the font files that are in the repository', () => {
  const named = [...read('app/globals.css').matchAll(/url\('\.\/fonts\/([a-z0-9-]+\.woff2)'\)/g)].map((m) => m[1]).sort();
  const files = readdirSync(new URL('app/fonts/', ROOT));
  assert.deepEqual(named, files.filter((f) => f.endsWith('.woff2')).sort());
  assert.equal(new Set(named).size, named.length);
  for (const f of named) assert.equal(readFileSync(new URL('app/fonts/' + f, ROOT)).toString('latin1', 0, 4), 'wOF2', f);
  for (const f of ['OFL-PlusJakartaSans.txt', 'OFL-SourceSerif4.txt']) assert.match(read('app/fonts/' + f), /SIL Open Font License, Version 1\.1/);
});

test('no template, stylesheet or V41 markup requests a font from another host', () => {
  for (const f of ['app/[lang]/layout.jsx', 'app/globals.css', 'app/shop.css', 'app/atlas.css', 'cloudflare/src/render.jsx', 'cloudflare/build.mjs']) {
    const code = read(f).split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
    assert.doesNotMatch(code, FONT_HOST, f);
  }
  assert.doesNotMatch(V41_MARKUP + V41_STYLES, FONT_HOST);
});

test('the privacy policies say where the fonts come from', () => {
  const SAYS = {
    en: /The fonts are served from this site, not from Google\./,
    de: /Die Schriften werden von dieser Seite ausgeliefert, nicht von Google\./,
    ro: /Fonturile sunt servite de pe acest site, nu de la Google\./,
  };
  for (const [locale, re] of Object.entries(SAYS)) {
    const text = JSON.stringify(legalContent(locale, 'privacy'));
    assert.match(text, re, locale);
    assert.doesNotMatch(text, /Google Fonts/, locale);
    for (const name of ['Unsplash', 'jsDelivr', 'Neon', 'Resend', 'Formspree']) assert.ok(text.includes(name), locale + ' no longer names ' + name);
  }
});

const BUILT = new URL('.next/server/app/', ROOT);
test('built pages name no font host', { skip: !existsSync(new URL('en.html', BUILT)) && 'no build output' }, () => {
  for (const p of ['en', 'de', 'ro', 'en/esim/japan', 'en/privacy', 'de/datenschutz', 'ro/confidentialitate', 'en/atlas/brazil']) {
    assert.doesNotMatch(readFileSync(new URL(p + '.html', BUILT), 'utf8'), FONT_HOST, p);
  }
});
