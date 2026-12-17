import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { V41_FOOTER, addV41FooterToolkitLink, enhanceV41Markup } from '../lib/v41-source.js';
import { TOOLKIT_BASE, TOOLKIT_LOCALE } from '../lib/toolkit/registry.js';
import { contentLocales } from '../lib/content/index.js';
import { LOCALIZED_TOOLKIT_SLUGS } from '../lib/tools-engine/i18n/edge-paths.js';
const LOCALIZED_HUB_LANGS = Object.keys(LOCALIZED_TOOLKIT_SLUGS);

// The V41 homepage footer links the LIVDAR Tools hub, but only in the one
// locale where the toolkit is published. Every other locale must not get a
// link to a toolkit route, which would be a 404.
const toolkitLinks = (html) => html.match(/href="\/[a-z]{2}\/toolkit\/[^"]*"/g) || [];

test('the toolkit is published in English only, at /en/toolkit/', () => {
  assert.equal(TOOLKIT_LOCALE, 'en');
  assert.equal(TOOLKIT_BASE, '/en/toolkit/');
});

test('the V41 footer gets exactly one toolkit hub link, in the Explore column, in English', () => {
  const footer = addV41FooterToolkitLink(enhanceV41Markup(V41_FOOTER, 'en'), 'en');
  assert.deepEqual(toolkitLinks(footer), ['href="/en/toolkit/"']);
  // Same column as Destinations and Regions, after Regions, plain footer anchor (no new styling).
  assert.match(footer, /<a data-i18n="navRegions" href="[^"]*">[^<]*<\/a><a href="\/en\/toolkit\/">Free tools<\/a><\/div>/);
  assert.match(footer, /<h4[^>]*data-i18n="footerShop"[^>]*>[^<]*<\/h4>(?:(?!<\/div>)[\s\S])*href="\/en\/toolkit\/"/);
});

test('non-English V41 footers get no toolkit link', () => {
  for (const locale of contentLocales().filter((l) => l !== TOOLKIT_LOCALE)) {
    const before = enhanceV41Markup(V41_FOOTER, locale);
    const after = addV41FooterToolkitLink(before, locale);
    assert.equal(after, before, locale + ' footer changed');
    assert.deepEqual(toolkitLinks(after), [], locale + ' footer links a toolkit route');
  }
});

// Built HTML, when a build exists (npm run build). Skipped otherwise, so `npm test`
// stays usable without a build.
const BUILT = new URL('../.next/server/app/', import.meta.url);
const footerOf = (html) => (html.match(/<footer class="footer-card" id="guides">[\s\S]*?<\/footer>/) || [''])[0];

test('built homepages: /en/ footer links /en/toolkit/, /de/ and /ro/ link no toolkit route', { skip: !existsSync(new URL('en.html', BUILT)) && 'no build output' }, () => {
  assert.ok(existsSync(new URL('en/toolkit.html', BUILT)), 'the /en/toolkit/ hub is not built');
  const en = readFileSync(new URL('en.html', BUILT), 'utf8');
  const enFooter = footerOf(en);
  assert.ok(enFooter, '/en/ has no V41 footer');
  assert.deepEqual(toolkitLinks(enFooter), ['href="/en/toolkit/"']);
  for (const locale of contentLocales().filter((l) => l !== TOOLKIT_LOCALE)) {
    const path = new URL(locale + '.html', BUILT);
    if (!existsSync(path)) continue;
    const html = readFileSync(path, 'utf8');
    assert.ok(footerOf(html), '/' + locale + '/ has no V41 footer');
    assert.deepEqual(toolkitLinks(html), [], '/' + locale + '/ links a toolkit route');
    // A localized hub is built only for a language with routed localized pages
    // (previews), and then it is noindex until a localization is approved.
    const hub = new URL(locale + '/toolkit.html', BUILT);
    if (existsSync(hub)) {
      assert.ok(LOCALIZED_HUB_LANGS.includes(locale), 'a ' + locale + ' toolkit hub was built; revisit this rule');
      assert.match(readFileSync(hub, 'utf8'), /<meta name="robots" content="noindex/, locale + ' hub is indexable');
    }
  }
});
