import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { V41_FOOTER, addV41FooterToolkitLink, depromoteV41Footer, enhanceV41Markup } from '../lib/v41-source.js';
import { TOOLKIT_BASE, TOOLKIT_LOCALE } from '../lib/toolkit/registry.js';
import { contentLocales } from '../lib/content/index.js';
import { LOCALIZED_TOOLKIT_SLUGS, LOCALIZED_TOOLKIT_TOOL_SLUGS, APPROVED_LOCALIZATIONS } from '../lib/tools-engine/i18n/edge-paths.js';
// A hub is routed for a language with localized engine tools or localized Toolkit tools.
const LOCALIZED_HUB_LANGS = [...new Set([...Object.keys(LOCALIZED_TOOLKIT_SLUGS), ...Object.keys(LOCALIZED_TOOLKIT_TOOL_SLUGS)])];

// The V41 homepage footer links the LIVDAR Tools hub, but only in the one
// locale where the toolkit is published. Every other locale must not get a
// link to a toolkit route, which would be a 404.
const toolkitLinks = (html) => html.match(/href="\/[a-z]{2}\/toolkit\/[^"]*"/g) || [];
// The footer is de-promoted before the toolkit link is appended (lib/v41-source.js
// depromoteV41Footer, components/V41Marketplace.jsx v41Footer), so compose it the same way
// here: the Explore column no longer ends with the eSIM Regions link.
const footerFor = (locale) => enhanceV41Markup(depromoteV41Footer(V41_FOOTER), locale);

test('the toolkit is published in English only, at /en/toolkit/', () => {
  assert.equal(TOOLKIT_LOCALE, 'en');
  assert.equal(TOOLKIT_BASE, '/en/toolkit/');
});

test('the V41 footer gets exactly one toolkit hub link, in the Explore column, in English', () => {
  const footer = addV41FooterToolkitLink(footerFor('en'), 'en');
  assert.deepEqual(toolkitLinks(footer), ['href="/en/toolkit/"']);
  // Last link of the Explore column, right after the Walking Tour (production also inserts
  // the Atlas link between the two, which addV41FooterAtlasLink appends at the same point).
  assert.match(footer, /<a href="\/walking-tour">Walking Tour<\/a><a href="\/en\/toolkit\/">Free tools<\/a><\/div>/);
  assert.match(footer, /<h4[^>]*data-i18n="footerShop"[^>]*>[^<]*<\/h4>(?:(?!<\/div>)[\s\S])*href="\/en\/toolkit\/"/);
});

test('non-English V41 footers get no toolkit link', () => {
  for (const locale of contentLocales().filter((l) => l !== TOOLKIT_LOCALE)) {
    const before = footerFor(locale);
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
    // A localized hub is built only for a language with routed localized pages.
    // It is noindex with a preview note until the language has an approved
    // localization; an indexable hub must belong to one and carry no note.
    const hub = new URL(locale + '/toolkit.html', BUILT);
    if (existsSync(hub)) {
      assert.ok(LOCALIZED_HUB_LANGS.includes(locale), 'a ' + locale + ' toolkit hub was built; revisit this rule');
      const h = readFileSync(hub, 'utf8');
      if (!/<meta name="robots" content="noindex/.test(h)) {
        assert.ok(APPROVED_LOCALIZATIONS.some((k) => k.startsWith(locale + ':')), locale + ' hub is indexable without an approved page');
        assert.doesNotMatch(h, /tk-preview-banner/, locale + ' published hub shows the preview note');
      }
    }
  }
});
