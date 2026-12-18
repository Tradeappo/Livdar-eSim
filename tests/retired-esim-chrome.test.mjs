import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { consentStrings, CONSENT_KEYS, ui } from '../lib/content/ui.js';
import { V41_RETIRED_COPY } from '../lib/content/v41-copy.js';
import {
  V41_FOOTER,
  V41_FOOTER_LEGACY_KEY,
  addV41FooterAtlasLink,
  addV41FooterToolkitLink,
  depromoteV41Footer,
  enhanceV41Markup,
} from '../lib/v41-source.js';
import { languagesServed } from '../lib/atlas/serve-pages.js';

// The eSIM product is retired. LIVDAR is an Urban Life OS (Walking Tour, Pulse, Atlas, Travel,
// Relocation) and the site chrome must not promote eSIM: no "eSIM" brand suffix, no
// destination count, no eSIM nav or footer columns, and no eSIM interface strings shipped to
// every page through the consent banner's props. The eSIM pages themselves stay published and
// reachable from exactly one quiet legacy link in the footer.
//
// There are TWO footer shells, and for a while this file only knew about one. Most pages
// render components/Footer.jsx (<footer class="site-footer">), which the first tests below
// read. The locale home pages and the eSIM hubs render the V41 artifact's own footer instead
// (<footer class="footer-card"> inside .v41-marketplace-footer), so every assertion here
// passed while those pages still showed the "Livdar eSIM" brand lockup and a "Plans" link to
// the retired hub, on the two page types with the highest sitemap priority on the site. The
// V41 footer now gets its own source-level test, and the built-page sampling below reads
// whichever shell a page actually renders instead of only the site footer.

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const header = read('components/Header.jsx');
const footer = read('components/Footer.jsx');
const markup = (src) => src.replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');

test('the consent banner receives exactly the keys it reads', () => {
  const banner = read('components/ConsentBanner.jsx');
  const used = [...new Set([...banner.matchAll(/strings\.(\w+)/g)].map((m) => m[1]))].sort();
  assert.deepEqual([...CONSENT_KEYS].sort(), used,
    'CONSENT_KEYS and the strings ConsentBanner.jsx reads have drifted apart');
  for (const locale of ['en', 'de', 'ro', 'es', 'pl', 'ja', 'hu']) {
    const s = consentStrings(locale);
    assert.deepEqual(Object.keys(s).sort(), used);
    for (const k of used) assert.equal(typeof s[k], 'string', locale + ' has no ' + k);
    assert.ok(!('product' in s) && !('backToHub' in s), 'eSIM strings leak into consent props');
    assert.ok(!JSON.stringify(s).includes('eSIM'), locale + ' consent props mention eSIM');
  }
  const layout = read('app/[lang]/layout.jsx');
  // The banner speaks the page's language (htmlLang), which for a toolkit only
  // language such as hu or pl is not a site locale with its own chrome.
  assert.match(layout, /<ConsentBanner strings=\{consentStrings\(htmlLang\)\} \/>/,
    'the layout hands the banner something other than consentStrings(htmlLang)');
});

test('header and footer carry no eSIM brand suffix, count or product promotion', () => {
  for (const [name, src] of [['Header', markup(header)], ['Footer', markup(footer)]]) {
    assert.ok(!/brand-sub/.test(src), name + ' renders the eSIM brand suffix');
    assert.ok(!/DESTINATION_COUNT|destinationsCount|languagesCount/.test(src), name + ' renders the destination count');
    assert.ok(!/routes\.(regionsHub|guidesHub|compatibility|guide)\(/.test(src),
      name + ' links eSIM regions, guides or compatibility from the chrome');
    assert.match(src, /href=\{WALKING_TOUR_PATH\}/, name + ' does not link the Walking Tour');
  }
  assert.ok(!/routes\.esimHub\(/.test(markup(header)), 'the header links the eSIM hub');
  assert.equal((markup(footer).match(/routes\.esimHub\(/g) || []).length, 1,
    'the footer must keep exactly one legacy link to the eSIM hub');
  assert.match(footer, /\{esim \? \(\s*<p className="footer-note"[^>]*>\s*<a href=\{routes\.esimHub\(locale\)\} data-legacy="esim">\{t\.legacyEsim\}<\/a>/,
    'the legacy eSIM link is not the single conditional footer note');
  assert.match(header, /alternatePaths\[m\.code\] \|\| routes\.home\(m\.code\)/,
    'the language globe falls back to something other than the locale home');
  for (const l of ['en', 'de', 'ro']) assert.ok(ui(l).legacyEsim, l + ' has no legacy eSIM label');
});

// The second footer shell. The locale home pages and the eSIM hubs render this one, so the
// de-promotion has to hold here too. The hrefs are substituted by components/V41Marketplace
// .jsx (localize), which this test cannot import, so the href-level rule ("exactly one eSIM
// link") is checked on the built pages below; what is checked here is the markup the shell is
// built from, which is where the brand lockup and the Shop column lived.
test('the V41 marketplace footer carries no eSIM brand lockup or product promotion', () => {
  const atlas = languagesServed();
  for (const locale of ['en', 'de', 'ro']) {
    const f = addV41FooterToolkitLink(
      addV41FooterAtlasLink(enhanceV41Markup(depromoteV41Footer(V41_FOOTER), locale), locale, atlas),
      locale
    );
    const where = 'the V41 footer (' + locale + ')';
    assert.ok(!/<div class="brand">Livdar <small>/.test(f), where + ' renders the eSIM brand lockup');
    assert.ok(!/<small>eSIM<\/small>/.test(f), where + ' renders the eSIM brand suffix');
    for (const key of ['footerPlans', 'navDestinations', 'navRegions', 'navHow', 'compatibility', 'navGuides']) {
      assert.ok(!new RegExp('data-i18n="' + key + '"').test(f), where + ' still renders the ' + key + ' link');
    }
    assert.ok(!/data-i18n="footerHelp"/.test(f), where + ' keeps the eSIM help column');
    assert.equal((f.match(/data-legacy="esim"/g) || []).length, 1,
      where + ' must keep exactly one quiet legacy link to the eSIM hub');
    assert.match(f, new RegExp('<a data-i18n="' + V41_FOOTER_LEGACY_KEY + '" data-legacy="esim" href="[^"]*">' +
      ui(locale).legacyEsim.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '<\\/a>'),
      where + ' does not carry the site footer\'s legacy eSIM label');
    assert.match(f, /<a href="\/walking-tour">Walking Tour<\/a>/, where + ' does not link the Walking Tour');
  }
  // The V41 runtime rewrites every data-i18n element from its own I18N table on load and on a
  // language change. Without the key in the retired-copy table the runtime would write "Plans"
  // back over the legacy link in the browser, where no HTML assertion would ever see it.
  for (const locale of ['en', 'de', 'ro']) {
    assert.equal(V41_RETIRED_COPY[locale].i18n[V41_FOOTER_LEGACY_KEY], ui(locale).legacyEsim,
      locale + ' has no runtime label for the legacy eSIM link');
  }
  // And the shell must actually render through those functions, or this whole test is theatre.
  const shell = markup(read('components/V41Marketplace.jsx'));
  assert.match(shell, /__html: v41Footer\(locale\)/, 'the V41 shell renders some other footer markup');
  assert.match(shell, /depromoteV41Footer\(V41_FOOTER\)/, 'the V41 shell does not de-promote the artifact footer');
});

// Built HTML, when a build exists (npm run build). Skipped otherwise, so `npm test` stays
// usable without a build.
const BUILT = new URL('../.next/server/app/', import.meta.url);
// Every page type that renders site chrome, both shells. en.html / de.html / ro.html are the
// locale home pages and en/esim.html and its siblings are the eSIM hubs: those six render the
// V41 marketplace footer and have the highest sitemap priority on the site, and sampling only
// guide and Atlas pages is exactly how the brand lockup and the "Plans" link survived every
// de-promotion release. A page type missing from this list is a page type nothing checks.
const SAMPLE = [
  ['en.html', true],
  ['de.html', true],
  ['ro.html', true],
  ['en/esim.html', true],
  ['de/esim.html', true],
  ['ro/esim.html', true],
  ['en/guides/how-esim-works.html', true],
  ['de/ratgeber/how-esim-works.html', true],
  ['ro/ghiduri/how-esim-works.html', true],
  ['en/atlas.html', true],
  ['de/atlas.html', true],
  ['en/regions.html', true],
];
const firstAtlas = (dir) => {
  try {
    const f = readdirSync(new URL(dir, BUILT)).find((x) => x.endsWith('.html'));
    return f ? dir + f : null;
  } catch { return null; }
};

test('built pages render the retired chrome correctly', { skip: !existsSync(new URL('en/guides/how-esim-works.html', BUILT)) && 'no build output' }, () => {
  const pages = [...SAMPLE];
  for (const d of ['en/cost-of-living/', 'de/lebenshaltungskosten/']) {
    const f = firstAtlas(d);
    if (f) pages.push([f, true]);
  }
  for (const [f, esimLocale] of pages) {
    const path = new URL(f, BUILT);
    if (!existsSync(path)) continue;
    const h = readFileSync(path, 'utf8');
    assert.ok(!/brand-sub/.test(h), f + ' renders brand-sub');
    assert.ok(!/126(<!-- -->)? (<!-- -->)?(destinations|Reiseziele|destinatii)|\[126,/.test(h), f + ' renders the destination count');
    assert.ok(!/\\?"product\\?":\\?"eSIM/.test(h), f + ' serialises product:"eSIM" into its props');
    // Read the footer the page actually renders. Pages that render components/Footer.jsx get
    // <footer class="site-footer">; the locale home pages and the eSIM hubs get the V41
    // artifact's footer inside .v41-marketplace-footer. Looking only for the site footer made
    // every assertion below vacuous on exactly the pages that were still promoting eSIM.
    const v41Shell = /class="v41-marketplace v41-marketplace-footer"/.test(h);
    const siteHeader = (h.match(/<header class="site-header"[\s\S]*?<\/header>/) || [''])[0];
    const pageFooter = v41Shell
      ? (h.match(/<footer class="footer-card" id="guides">[\s\S]*?<\/footer>/) || [''])[0]
      : (h.match(/<footer class="site-footer"[\s\S]*?<\/footer>/) || [''])[0];
    assert.ok(pageFooter, f + ' renders neither footer shell');
    assert.ok(v41Shell || siteHeader, f + ' has no site header');
    const chrome = siteHeader + pageFooter;
    const esimLinks = chrome.match(/href="\/[a-z]{2}\/(esim|regions|regionen|regiuni|guides|ratgeber|ghiduri|compatibility|kompatibilitaet|compatibilitate)\/[^"]*"/g) || [];
    assert.equal(esimLinks.length, esimLocale ? 1 : 0, f + ' chrome eSIM links: ' + esimLinks.join(', '));
    // Scoped to the footer on purpose. The V41 artifact's own <header> carries the same
    // "Livdar <small>eSIM</small>" lockup and the same eSIM nav links on the home pages and the
    // eSIM hubs, and nothing here covers it yet: those pages render no <header class="site-header">,
    // so the Header assertions above never see them either. That is a separate, queued defect,
    // not a thing this assertion quietly passes: widening the regex to the whole page would fail
    // on the nav and say nothing about the footer.
    assert.ok(!/<div class="brand">Livdar(<!-- -->)? <small>/.test(pageFooter),
      f + ' footer renders the eSIM brand lockup');
    if (esimLocale) assert.match(chrome, /data-legacy="esim"/, f + ' lost the legacy eSIM link');
    assert.match(chrome, /href="\/walking-tour"/, f + ' does not link the Walking Tour');
  }
});
