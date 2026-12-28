// Strict consent for Google Tag Manager (lib/gtm-consent.js): the container, and with it
// GA4, is requested only after statistics consent. These tests run the inline loader in a
// minimal fake browser and check what it inserts, for every kind of stored choice, and
// that the layout, the Atlas Worker and the policies agree with it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { gtmConsentLoader } from '../lib/gtm-consent.js';
import { CONSENT_COOKIE, CONSENT_VERSION, CONSENT_OPEN_HASH } from '../lib/analytics.js';

function fakeBrowser(cookie = '') {
  const inserted = [];
  const jar = new Map(cookie ? cookie.split('; ').map((c) => [c.split('=')[0], c.slice(c.indexOf('=') + 1)]) : []);
  const writes = [];
  const document = {
    get cookie() { return [...jar].map(([k, v]) => k + '=' + v).join('; '); },
    set cookie(v) {
      writes.push(v);
      const [pair] = v.split(';');
      const name = pair.split('=')[0];
      if (/Max-Age=0/i.test(v)) jar.delete(name); else jar.set(name, pair.slice(name.length + 1));
    },
    createElement: () => ({}),
    getElementsByTagName: () => [{ parentNode: { insertBefore: (el) => inserted.push(el.src) } }],
  };
  const timers = [];
  const window = { location: { hostname: 'livdar.com' } };
  const ctx = { window, document, location: window.location, setTimeout: (fn) => timers.push(fn), Date };
  ctx.window.document = document;
  vm.createContext(ctx);
  return { ctx, inserted, jar, writes, timers };
}

const consentCookie = (value) => CONSENT_COOKIE + '=' + encodeURIComponent(JSON.stringify(value));

function run(cookie) {
  const b = fakeBrowser(cookie);
  vm.runInContext(gtmConsentLoader('GTM-TEST'), b.ctx);
  return b;
}

test('no choice, a refusal, marketing only, a stale version or a non-boolean: no GTM request', () => {
  const cases = [
    '',
    consentCookie({ v: CONSENT_VERSION, statistics: false, marketing: false }),
    consentCookie({ v: CONSENT_VERSION, statistics: false, marketing: true }),
    consentCookie({ v: CONSENT_VERSION + 1, statistics: true, marketing: true }),
    consentCookie({ v: CONSENT_VERSION, statistics: 'true', marketing: true }),
    consentCookie({ v: CONSENT_VERSION, statistics: 1 }),
    CONSENT_COOKIE + '=%7Bnot-json',
  ];
  for (const c of cases) assert.deepEqual(run(c).inserted, [], 'GTM requested for ' + c);
});

test('statistics consent on an earlier visit loads the container once', () => {
  const b = run(consentCookie({ v: CONSENT_VERSION, statistics: true, marketing: false }));
  assert.deepEqual(b.inserted, ['https://www.googletagmanager.com/gtm.js?id=GTM-TEST']);
  b.ctx.window.__livdarGtm({ statistics: true });
  assert.equal(b.inserted.length, 1, 'a second grant inserted the container again');
});

test('a grant in the banner loads it; withdrawal deletes the _ga cookies and loads nothing', () => {
  const b = run('');
  b.ctx.window.__livdarGtm({ statistics: 'true' });
  assert.deepEqual(b.inserted, [], 'a non-boolean grant loaded GTM');
  b.ctx.window.__livdarGtm({ statistics: true, marketing: false });
  assert.equal(b.inserted.length, 1);

  const w = run('_ga=GA1.1.1; _ga_ABC=GS1; _gid=x; other=keep');
  w.ctx.window.__livdarGtm({ statistics: false, marketing: false });
  assert.deepEqual(w.inserted, []);
  assert.ok(!w.jar.has('_ga') && !w.jar.has('_ga_ABC') && !w.jar.has('_gid'), 'GA cookies survived withdrawal');
  assert.equal(w.jar.get('other'), 'keep', 'an unrelated cookie was deleted');
  assert.ok(w.writes.some((c) => /domain=\.livdar\.com/.test(c)), 'the parent-domain _ga cookie was not targeted');
  assert.equal(w.timers.length, 2, 'the purge is not repeated for a tag still writing');
});

test('a page load without statistics consent deletes old _ga cookies; with consent they stay', () => {
  const old = '_ga=GA1.1.1; _ga_ABC=GS1; other=keep';
  const refused = consentCookie({ v: CONSENT_VERSION, statistics: false, marketing: false });
  const stale = consentCookie({ v: CONSENT_VERSION + 1, statistics: true });
  for (const c of [old, old + '; ' + refused, old + '; ' + stale, old + '; ' + CONSENT_COOKIE + '=%7Bnot-json']) {
    const b = run(c);
    assert.ok(!b.jar.has('_ga') && !b.jar.has('_ga_ABC'), 'GA cookies survived the page load for ' + c);
    assert.equal(b.jar.get('other'), 'keep');
    assert.equal(b.jar.has(CONSENT_COOKIE), c.includes(CONSENT_COOKIE), 'the stored choice was touched');
    assert.deepEqual(b.inserted, []);
  }
  const ok = run(old + '; ' + consentCookie({ v: CONSENT_VERSION, statistics: true, marketing: false }));
  assert.ok(ok.jar.has('_ga') && ok.jar.has('_ga_ABC'), 'a consenting visitor lost the GA cookies');
});

test('the loader escapes its id and prints nothing for an empty id', () => {
  assert.equal(gtmConsentLoader(''), '');
  const src = gtmConsentLoader('x"</script><script>alert(1)//');
  assert.ok(!src.includes('</script>'), 'the id can close the inline script');
  assert.doesNotThrow(() => new vm.Script(src));
});

test('layout and Atlas Worker print the gated loader, never the plain snippet or url_passthrough', () => {
  const layout = readFileSync(new URL('../app/[lang]/layout.jsx', import.meta.url), 'utf8');
  const render = readFileSync(new URL('../cloudflare/src/render.jsx', import.meta.url), 'utf8');
  assert.match(layout, /gtmConsentLoader\(GTM_ID\)/);
  assert.match(render, /gtmConsentLoader\(id\)/);
  for (const [name, src] of [['layout', layout], ['render', render]]) {
    assert.ok(!src.includes("'dataLayer','${GTM_ID}'") && !/googletagmanager\.com\/gtm\.js\?id='\+i\+dl/.test(src), name + ' still has an ungated GTM snippet');
    assert.ok(!/gtag\("set","url_passthrough",true\)/.test(src), name + ' still sets url_passthrough');
    assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(src), name + ' still loads fonts from Google');
  }
  const analytics = readFileSync(new URL('../lib/analytics.js', import.meta.url), 'utf8');
  assert.match(analytics, /window\.__livdarGtm\(choice\)/, 'applyConsent does not drive the GTM loader');
});

test('every footer offers the cookie choice link that reopens the banner', () => {
  assert.equal(CONSENT_OPEN_HASH, '#cookie-settings');
  for (const f of ['components/Footer.jsx', 'components/toolkit/ToolkitFooter.jsx', 'components/V41Marketplace.jsx']) {
    const src = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    assert.match(src, /CONSENT_OPEN_HASH/, f + ' has no cookie choice link');
  }
  const banner = readFileSync(new URL('../components/ConsentBanner.jsx', import.meta.url), 'utf8');
  assert.match(banner, /hashchange/);
  assert.match(banner, /data-consent-open/);
});

test('the self-hosted fonts exist and the stylesheet no longer needs Google', () => {
  const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
  const urls = [...css.matchAll(/url\('\.\/fonts\/([a-z0-9-]+\.woff2)'\)/g)].map((m) => m[1]);
  assert.equal(new Set(urls).size, 10);
  for (const u of urls) assert.ok(readFileSync(new URL('../app/fonts/' + u, import.meta.url)).length > 1000, u);
  for (const lic of ['OFL-PlusJakartaSans.txt', 'OFL-SourceSerif4.txt']) {
    assert.match(readFileSync(new URL('../app/fonts/' + lic, import.meta.url), 'utf8'), /SIL Open Font License, Version 1\.1/);
  }
});
