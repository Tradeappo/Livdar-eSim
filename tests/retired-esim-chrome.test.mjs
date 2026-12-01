import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { consentStrings, CONSENT_KEYS, ui } from '../lib/content/ui.js';

// The eSIM product is retired. LIVDAR is an Urban Life OS (Walking Tour, Pulse, Atlas, Travel,
// Relocation) and the site chrome must not promote eSIM: no "eSIM" brand suffix, no
// destination count, no eSIM nav or footer columns, and no eSIM interface strings shipped to
// every page through the consent banner's props. The eSIM pages themselves stay published and
// reachable from exactly one quiet legacy link in the footer.

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const header = read('components/Header.jsx');
const footer = read('components/Footer.jsx');
const markup = (src) => src.replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');

test('the consent banner receives exactly the keys it reads', () => {
  const banner = read('components/ConsentBanner.jsx');
  const used = [...new Set([...banner.matchAll(/strings\.(\w+)/g)].map((m) => m[1]))].sort();
  assert.deepEqual([...CONSENT_KEYS].sort(), used,
    'CONSENT_KEYS and the strings ConsentBanner.jsx reads have drifted apart');
  for (const locale of ['en', 'de', 'ro', 'es']) {
    const s = consentStrings(locale);
    assert.deepEqual(Object.keys(s).sort(), used);
    for (const k of used) assert.equal(typeof s[k], 'string', locale + ' has no ' + k);
    assert.ok(!('product' in s) && !('backToHub' in s), 'eSIM strings leak into consent props');
    assert.ok(!JSON.stringify(s).includes('eSIM'), locale + ' consent props mention eSIM');
  }
  const layout = read('app/[lang]/layout.jsx');
  assert.match(layout, /<ConsentBanner strings=\{consentStrings\(locale\)\} \/>/,
    'the layout hands the banner something other than consentStrings(locale)');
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

// Built HTML, when a build exists (npm run build). Skipped otherwise, so `npm test` stays
// usable without a build.
const BUILT = new URL('../.next/server/app/', import.meta.url);
const SAMPLE = [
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
    const chrome = (h.match(/<header class="site-header"[\s\S]*?<\/header>/) || [''])[0] +
      (h.match(/<footer class="site-footer"[\s\S]*?<\/footer>/) || [''])[0];
    assert.ok(chrome, f + ' has no site header/footer');
    const esimLinks = chrome.match(/href="\/[a-z]{2}\/(esim|regions|regionen|regiuni|guides|ratgeber|ghiduri|compatibility|kompatibilitaet|compatibilitate)\/[^"]*"/g) || [];
    assert.equal(esimLinks.length, esimLocale ? 1 : 0, f + ' chrome eSIM links: ' + esimLinks.join(', '));
    if (esimLocale) assert.match(chrome, /data-legacy="esim"/, f + ' lost the legacy eSIM link');
    assert.match(chrome, /href="\/walking-tour"/, f + ' does not link the Walking Tour');
  }
});
