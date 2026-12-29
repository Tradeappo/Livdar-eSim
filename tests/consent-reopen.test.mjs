// The privacy settings link: one click in any footer opens the consent choice again on the
// current settings, and taking a permission back loads the page again without the script.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CONSENT_OPEN_HASH } from '../lib/analytics.js';
import { consentStrings } from '../lib/content/ui.js';
import { legalContent } from '../lib/content/index.js';

const ROOT = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');

// Server-renders repository components when the dev dependencies are installed. Only the JSX
// is bundled: lib/ and the packages stay on disk, because lib/ reads files next to itself.
const require = createRequire(import.meta.url);
let esbuild = null;
try {
  esbuild = require('esbuild');
  require.resolve('react-dom/server');
} catch {
  esbuild = null;
}
const skip = !esbuild && 'dev dependencies not installed';
async function render(source) {
  const onDisk = {
    name: 'on-disk',
    setup(b) {
      b.onResolve({ filter: /^next\/script$/ }, () => ({ path: 'script', namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export default () => null;' }));
      b.onResolve({ filter: /^\.{1,2}\/.*\.js$/ }, (a) => ({ path: pathToFileURL(resolve(a.resolveDir, a.path)).href, external: true }));
      b.onResolve({ filter: /^react/ }, (a) => ({ path: pathToFileURL(require.resolve(a.path)).href, external: true }));
    },
  };
  const out = await esbuild.build({
    stdin: { contents: source, resolveDir: fileURLToPath(ROOT), loader: 'jsx' },
    bundle: true, write: false, format: 'esm', platform: 'node', jsx: 'automatic', logLevel: 'silent', plugins: [onDisk],
  });
  return (await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'))).default;
}

test('taking back statistics or marketing is a withdrawal; granting or repeating is not', { skip }, async () => {
  const isWithdrawal = await render(`export { isWithdrawal as default } from './components/ConsentBanner.jsx';`);
  const c = (statistics, marketing) => ({ statistics, marketing });
  assert.equal(isWithdrawal(c(true, true), c(false, false)), true);
  assert.equal(isWithdrawal(c(true, true), c(true, false)), true);
  assert.equal(isWithdrawal(c(true, false), c(false, true)), true);
  assert.equal(isWithdrawal(c(false, false), c(true, true)), false);
  assert.equal(isWithdrawal(c(true, true), c(true, true)), false);
  assert.equal(isWithdrawal(null, c(false, false)), false);
  // A stored value that never counted as consent cannot be withdrawn.
  assert.equal(isWithdrawal(c('true', 1), c(false, false)), false);
});

test('the banner reloads the page on a withdrawal, after the choice is stored and applied', () => {
  const src = read('components/ConsentBanner.jsx');
  const decide = src.slice(src.indexOf('const decide ='), src.indexOf("if (state === 'hidden')"));
  const at = (s) => {
    const i = decide.indexOf(s);
    assert.ok(i >= 0, 'decide() has no ' + s);
    return i;
  };
  assert.ok(at('readConsent()') < at('writeConsent(choice)'), 'the previous choice is read too late');
  assert.ok(at('writeConsent(choice)') < at('applyConsent(choice)'));
  assert.ok(at('applyConsent(choice)') < at('window.location.reload()'));
  assert.ok(at('replaceState') < at('window.location.reload()'), 'the reload would open the preferences again');
});

test('Accept and Reject look the same', { skip }, async () => {
  const html = await render(`
    import { renderToStaticMarkup } from 'react-dom/server';
    import ConsentBanner from './components/ConsentBanner.jsx';
    import { consentStrings } from './lib/content/ui.js';
    export default Object.fromEntries(['en', 'de', 'ro'].map((l) => [l, renderToStaticMarkup(<ConsentBanner strings={consentStrings(l)} />)]));`);
  for (const [locale, markup] of Object.entries(html)) {
    const t = consentStrings(locale);
    const cls = (label) => markup.match(new RegExp('<button type="button" class="([^"]*)">' + label + '</button>'))?.[1];
    assert.ok(cls(t.consentAccept), locale);
    assert.equal(cls(t.consentAccept), cls(t.consentReject), locale);
  }
});

test('the site footer and the V41 footer carry the link in the page language', { skip }, async () => {
  const html = await render(`
    import { renderToStaticMarkup } from 'react-dom/server';
    import Footer from './components/Footer.jsx';
    import { v41Footer } from './components/V41Marketplace.jsx';
    export default Object.fromEntries(['en', 'de', 'ro', 'es', 'fr', 'it', 'ja', 'nl', 'pl', 'pt'].map((l) => [l, [
      renderToStaticMarkup(<Footer locale={l} />), ['en', 'de', 'ro'].includes(l) ? v41Footer(l) : null]]));`);
  for (const [locale, [footer, v41]] of Object.entries(html)) {
    const label = consentStrings(locale).consentTitle;
    if (locale !== 'en') assert.notEqual(label, consentStrings('en').consentTitle, locale + ' label is English');
    for (const markup of [footer, v41].filter(Boolean)) {
      const links = [...markup.matchAll(/<a href="([^"]*)" data-consent-open="[^"]*">([^<]*)<\/a>/g)];
      assert.deepEqual(links.map((m) => [m[1], m[2]]), [[CONSENT_OPEN_HASH, label]], locale);
    }
  }
});

test('the policies name the link and no longer send people to their browser settings first', () => {
  const OLD = {
    en: [/by clearing the livdar_consent cookie/, /next time a page loads/, /next page load/],
    de: [/beim nächsten Laden einer Seite/, /ab dem nächsten Laden/],
    ro: [/ștergând cookie-ul livdar_consent/, /următoarea încărcare/],
  };
  const SAYS_RELOAD = { en: /the page reloads at once/, de: /lädt die Seite sofort neu/, ro: /pagina se reîncarcă imediat/ };
  for (const locale of Object.keys(OLD)) {
    const label = consentStrings(locale).consentTitle;
    const privacy = JSON.stringify(legalContent(locale, 'privacy'));
    const cookies = JSON.stringify(legalContent(locale, 'cookies'));
    for (const text of [privacy, cookies]) {
      assert.ok(text.includes(label), locale + ' does not name the link');
      for (const re of OLD[locale]) assert.doesNotMatch(text, re, locale);
    }
    assert.match(privacy, SAYS_RELOAD[locale]);
    for (const name of ['Neon', 'Resend', 'Formspree', 'Microsoft', 'Travelpayouts', 'livdar_media', 'livdar_session']) {
      assert.ok((privacy + cookies).includes(name), locale + ' no longer names ' + name);
    }
  }
});

const BUILT = new URL('.next/server/app/', ROOT);
test('built pages: exactly one link per page', { skip: !existsSync(new URL('en.html', BUILT)) && 'no build output' }, () => {
  const pages = ['en', 'de', 'ro', 'en/esim', 'en/esim/japan', 'en/guides', 'en/guides/how-esim-works', 'en/regions/asia',
    'en/privacy', 'en/cookies', 'de/datenschutz', 'ro/cookie-uri', 'en/atlas/brazil'];
  for (const p of pages) {
    const html = readFileSync(new URL(p + '.html', BUILT), 'utf8').replace(/<script\b[\s\S]*?<\/script>/g, '');
    assert.equal((html.match(/data-consent-open=/g) || []).length, 1, p);
  }
});
