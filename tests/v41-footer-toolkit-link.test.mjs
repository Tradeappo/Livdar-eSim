import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { V41_FOOTER, addV41FooterToolkitLink, depromoteV41Footer, enhanceV41Markup } from '../lib/v41-source.js';
import { TOOLKIT_BASE, TOOLKIT_LOCALE, PUBLISHED_TOOLKIT_HUBS, toolkitHubPath, toolkitHubLabel, EXTERNAL_TOOLKIT_SITEMAP_IDS } from '../lib/toolkit/registry.js';
import { contentLocales } from '../lib/content/index.js';
import { LOCALIZED_TOOLKIT_SLUGS, LOCALIZED_TOOLKIT_TOOL_SLUGS, APPROVED_LOCALIZATIONS } from '../lib/tools-engine/i18n/edge-paths.js';
// A hub is routed for a language with localized engine tools or localized Toolkit tools.
const LOCALIZED_HUB_LANGS = [...new Set([...Object.keys(LOCALIZED_TOOLKIT_SLUGS), ...Object.keys(LOCALIZED_TOOLKIT_TOOL_SLUGS)])];

// The V41 homepage footer links the LIVDAR Tools hub of its own language, wherever that
// hub is published in production (served by the livdar-toolkit Worker). A language with
// no published hub gets no toolkit link, which would be a 404.
const toolkitLinks = (html) => html.match(/href="\/[a-z]{2}\/toolkit\/[^"]*"/g) || [];
// The footer is de-promoted before the toolkit link is appended (lib/v41-source.js
// depromoteV41Footer, components/V41Marketplace.jsx v41Footer), so compose it the same way
// here: the Explore column no longer ends with the eSIM Regions link.
const footerFor = (locale) => enhanceV41Markup(depromoteV41Footer(V41_FOOTER), locale);

test('this build still builds the English hub only, at /en/toolkit/', () => {
  assert.equal(TOOLKIT_LOCALE, 'en');
  assert.equal(TOOLKIT_BASE, '/en/toolkit/');
});

test('published hubs: ten languages, each a /<lang>/toolkit/ path with a label, and one sitemap each', () => {
  assert.deepEqual(Object.keys(PUBLISHED_TOOLKIT_HUBS).sort(), ['de', 'en', 'es', 'fr', 'id', 'it', 'ja', 'ko', 'pl', 'pt']);
  for (const [l, label] of Object.entries(PUBLISHED_TOOLKIT_HUBS)) {
    assert.equal(toolkitHubPath(l), '/' + l + '/toolkit/');
    assert.ok(label && label.length < 30, l);
  }
  assert.equal(toolkitHubPath('ro'), '/en/toolkit/');
  assert.equal(toolkitHubPath('nl'), '/en/toolkit/');
  assert.equal(toolkitHubLabel('nl'), 'Free tools');
  assert.equal(toolkitHubLabel('de'), 'Kostenlose Rechner');
  assert.deepEqual(EXTERNAL_TOOLKIT_SITEMAP_IDS, ['de-toolkit', 'es-toolkit', 'fr-toolkit', 'it-toolkit', 'pl-toolkit', 'pt-toolkit', 'ja-toolkit', 'ko-toolkit', 'id-toolkit']);
});

test('the V41 footer gets exactly one toolkit hub link, in the Explore column, in its own language', () => {
  const footer = addV41FooterToolkitLink(footerFor('en'), 'en');
  assert.deepEqual(toolkitLinks(footer), ['href="/en/toolkit/"']);
  // Last link of the Explore column, right after the Walking Tour (production also inserts
  // the Atlas link between the two, which addV41FooterAtlasLink appends at the same point).
  assert.match(footer, /<a href="\/walking-tour">Walking Tour<\/a><a href="\/en\/toolkit\/">Free tools<\/a><\/div>/);
  assert.match(footer, /<h4[^>]*data-i18n="footerShop"[^>]*>[^<]*<\/h4>(?:(?!<\/div>)[\s\S])*href="\/en\/toolkit\/"/);
  for (const locale of contentLocales()) {
    const f = addV41FooterToolkitLink(footerFor(locale), locale);
    assert.deepEqual(toolkitLinks(f), ['href="' + toolkitHubPath(locale) + '"'], locale);
  }
});

test('V41 footers of a language without a published hub link the English hub', () => {
  for (const locale of contentLocales().filter((l) => !PUBLISHED_TOOLKIT_HUBS[l])) {
    const after = addV41FooterToolkitLink(footerFor(locale), locale);
    assert.deepEqual(toolkitLinks(after), ['href="/en/toolkit/"'], locale);
    assert.match(after, />Free tools<\/a>/, locale);
  }
});

// Built HTML, when a build exists (npm run build). Skipped otherwise, so `npm test`
// stays usable without a build.
const BUILT = new URL('../.next/server/app/', import.meta.url);
const footerOf = (html) => (html.match(/<footer class="footer-card" id="guides">[\s\S]*?<\/footer>/) || [''])[0];

test('built homepages: each footer links its own published hub and no other toolkit route', { skip: !existsSync(new URL('en.html', BUILT)) && 'no build output' }, () => {
  assert.ok(existsSync(new URL('en/toolkit.html', BUILT)), 'the /en/toolkit/ hub is not built');
  for (const locale of contentLocales()) {
    const path = new URL(locale + '.html', BUILT);
    if (!existsSync(path)) continue;
    const html = readFileSync(path, 'utf8');
    const footer = footerOf(html);
    assert.ok(footer, '/' + locale + '/ has no V41 footer');
    assert.deepEqual(toolkitLinks(footer), ['href="' + toolkitHubPath(locale) + '"'], locale);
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
