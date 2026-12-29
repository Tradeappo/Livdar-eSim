// Every language that publishes Atlas pages links a privacy and a cookie page and the cookie
// choice from its footer: its own pages where they exist, else the English ones, marked so.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { legalContent } from '../lib/content/index.js';
import { consentStrings, englishNotices, CONSENT_KEYS } from '../lib/content/ui.js';
import { routes } from '../lib/routes.js';

const ROOT = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const LOCALES = JSON.parse(read('data/atlas/cohorts/by-group/languages.json')).locales;
const IN_ENGLISH = { es: 'en inglés', fr: 'en anglais', it: 'in inglese', ja: '英語', nl: 'in het Engels', pl: 'po angielsku', pt: 'em inglês' };

test('each Atlas language has its own notices or a labelled link to the English ones', () => {
  assert.ok(LOCALES.length >= 9);
  for (const l of LOCALES) {
    const own = !!(legalContent(l, 'privacy') && legalContent(l, 'cookies'));
    const notices = englishNotices(l);
    assert.equal(!!notices, !own, l);
    if (own) continue;
    for (const k of ['privacy', 'cookies']) assert.ok(notices[k].includes(IN_ENGLISH[l]), l + ' ' + k + ' is not marked as English');
  }
});

test('the cookie banner speaks the language of every Atlas page', () => {
  const en = consentStrings('en');
  for (const l of LOCALES.filter((x) => x !== 'en')) {
    const s = consentStrings(l);
    for (const k of CONSENT_KEYS) assert.ok(s[k], l + ' ' + k);
    for (const k of ['consentTitle', 'consentBody', 'consentAccept', 'consentReject', 'consentSave']) assert.notEqual(s[k], en[k], l + ' ' + k);
  }
});

test('the site routes and the Atlas Worker render the same shared footer', () => {
  for (const f of ['components/atlas/AtlasPage.jsx', 'app/[lang]/atlas/page.jsx', 'app/[lang]/atlas/[country]/page.jsx', 'cloudflare/src/pages/HubPage.jsx', 'cloudflare/src/pages/DirectoryPage.jsx']) {
    assert.match(read(f), /import Footer from '[^']*Footer\.jsx';/, f);
    assert.match(read(f), /<Footer locale=\{/, f);
  }
});

const BUILT = new URL('.next/server/app/', ROOT);
test('built Atlas pages: directory, country and city page of every language', { skip: !existsSync(new URL('fr/atlas.html', BUILT)) && 'no build output' }, () => {
  for (const l of LOCALES) {
    const files = [l + '/atlas.html'];
    const walk = (dir, depth) => {
      if (!existsSync(new URL(dir, BUILT))) return;
      for (const e of readdirSync(new URL(dir, BUILT), { withFileTypes: true })) {
        if (e.isDirectory()) walk(dir + e.name + '/', depth + 1);
        else if (e.name.endsWith('.html')) files.push(dir + e.name);
      }
    };
    walk(l + '/atlas/', 0);
    const own = !englishNotices(l);
    for (const f of files) {
      const footer = readFileSync(new URL(f, BUILT), 'utf8').match(/<footer class="site-footer">[\s\S]*?<\/footer>/)?.[0] || '';
      for (const k of ['privacy', 'cookies']) {
        const href = 'href="' + routes[k](own ? l : 'en') + '"';
        assert.equal(footer.split(href).length - 1, 1, f + ' ' + k);
        if (!own) assert.ok(footer.includes(href + ' hrefLang="en">' + englishNotices(l)[k]) || footer.includes(href + ' hreflang="en">' + englishNotices(l)[k]), f + ' ' + k + ' label');
      }
      assert.equal(footer.split('data-consent-open').length - 1, 1, f + ' cookie choice');
      assert.ok(footer.includes(consentStrings(l).consentTitle), f + ' cookie choice label');
    }
  }
});
