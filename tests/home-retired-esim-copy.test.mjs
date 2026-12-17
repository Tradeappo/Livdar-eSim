import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { home } from '../lib/content/home.js';
import { ui } from '../lib/content/ui.js';
import { V41_RETIRED_COPY } from '../lib/content/v41-copy.js';
import {
  V41_FOOTER,
  V41_INLINE_SCRIPTS,
  V41_SOURCE,
  V41_VERSION,
  V41_MARKETPLACE_MARKUP,
  V41_RUNTIME_FINAL_PATCH,
  V41_RUNTIME_I18N_PATCH,
  depromoteV41Footer,
  enhanceV41Markup,
  enhanceV41RuntimeSource,
  v41ServedVersion,
} from '../lib/v41-source.js';

// The eSIM product is retired (PR #58): LIVDAR sells no plans. The home page must not
// carry purchase-flow copy (buy / shop / checkout / payment / price-filter promotion),
// neither in its H1 nor in the V41 markup the server renders nor in the runtime tables
// the browser applies on load.

const LOCALES = ['en', 'de', 'ro'];
const BUY = {
  en: /\bbuy\b|\bshop\b|checkout|payment/i,
  de: /\bkauf(en|st|t)?\b|\bshop\b|checkout|\bkasse\b|zahlung/i,
  ro: /cumpăr|cumper|\bmagazin\b|checkout|finalizare|plată/i,
};

const textOf = (html, re) => (html.match(re) || [])[1];

test('home H1 describes LIVDAR as the Urban Life OS, not an eSIM purchase promise', () => {
  for (const l of LOCALES) {
    const h1 = home[l].heroTitle;
    assert.match(h1, /^LIVDAR\b/, l);
    assert.match(h1, /Urban Life OS/, l);
    for (const product of ['Walking Tour', 'Pulse', 'Atlas']) assert.ok(h1.includes(product), l + ' H1 omits ' + product);
    assert.ok(!/esim|connected|conectat|verbunden/i.test(h1), l + ' H1 still sells connectivity: ' + h1);
    assert.ok(!BUY[l].test(h1), l + ' H1 uses purchase language: ' + h1);
  }
});

test('ui strings for the buy-steps and destination sections make no purchase claim', () => {
  for (const l of LOCALES) {
    const t = ui(l);
    const strings = [t.buySteps.title, t.buySteps.sub, ...t.buySteps.steps.flatMap((s) => [s.title, s.body]), t.shopByDestination.title];
    for (const s of strings) assert.ok(!BUY[l].test(s), l + ' purchase language: ' + s);
    assert.ok(!/supplier is connected|Anbieter angebunden|conectăm un furnizor/.test(strings.join(' ')), l + ' implies a launch');
  }
});

test('server-rendered V41 markup replaces every purchase-flow heading and filter label', () => {
  for (const l of LOCALES) {
    // The footer is de-promoted before it is served (lib/v41-source.js depromoteV41Footer),
    // and footerLegacyEsim below is a key that edit introduces, so compose the markup the way
    // components/V41Marketplace.jsx does. Every override key must still match what is served.
    const html = enhanceV41Markup(V41_MARKETPLACE_MARKUP + depromoteV41Footer(V41_FOOTER), l);
    const copy = V41_RETIRED_COPY[l];
    for (const [key, text] of Object.entries(copy.i18n)) {
      const re = new RegExp('\\sdata-i18n="' + key + '"[^>]*>([^<]*)<', 'g');
      const found = [...html.matchAll(re)].map((m) => m[1]);
      assert.ok(found.length > 0, l + ' artifact no longer has data-i18n=' + key);
      for (const f of found) assert.equal(f, text.replace(/&/g, '&amp;'), l + ' ' + key);
    }
    for (const [key, text] of Object.entries(copy.final)) {
      assert.equal(textOf(html, new RegExp('data-final-i18n="' + key + '"[^>]*>([^<]*)<')), text, l + ' ' + key);
    }
    assert.ok(!/>Buy in three steps</.test(html), l + ' still renders Buy in three steps');
    assert.ok(!/>Shop by destination</.test(html), l + ' still renders Shop by destination');
    assert.ok(!/>Under €\d+</.test(html), l + ' still promotes an Under € price filter');
    assert.ok(!/>Continue to checkout</.test(html), l + ' still renders Continue to checkout');
    assert.ok(!/>Buy eSIM</.test(html), l + ' still renders Buy eSIM');
    assert.ok(!/>Quick and secure payment\.</.test(html), l + ' still promises payment');
  }
});

test('served V41 runtime patches its I18N and final-language tables for every switcher language', () => {
  const runtime = V41_INLINE_SCRIPTS.map(enhanceV41RuntimeSource).join('\n');
  // Fail closed if the artifact anchors move: the patch must be present exactly once each.
  assert.equal(runtime.split(V41_RUNTIME_I18N_PATCH).length - 1, 1, 'I18N patch not injected exactly once');
  assert.equal(runtime.split(V41_RUNTIME_FINAL_PATCH).length - 1, 1, 'final-language patch not injected exactly once');
  const i18nAt = runtime.indexOf(V41_RUNTIME_I18N_PATCH);
  assert.ok(runtime.indexOf('const I18N=') < i18nAt, 'I18N patch would run before I18N is declared');
  assert.ok(runtime.lastIndexOf('TOOL_I18N[code]', i18nAt) > 0 && runtime.indexOf('Object.assign(I18N', i18nAt + V41_RUNTIME_I18N_PATCH.length) === -1,
    'a language pack is added to I18N after the patch, so it would escape the override');
  assert.ok(i18nAt < runtime.indexOf('\nsetLanguage(currentLang);'), 'I18N patch would run after the initial setLanguage');
  const finalAt = runtime.indexOf(V41_RUNTIME_FINAL_PATCH);
  assert.ok(runtime.indexOf('const FL={') < finalAt && finalAt < runtime.indexOf('function applyFinalLanguage'), 'FL patch misplaced');

  // Execute the patches against the artifact's own tables, including every language pack
  // the artifact adds to I18N (the in-page switcher offers all of them).
  const src = V41_INLINE_SCRIPTS.join('\n');
  const data = src.slice(src.indexOf('const I18N='), src.indexOf('let currentLang='));
  const I18N = new Function(data + '\n' + V41_RUNTIME_I18N_PATCH + '\nreturn I18N;')();
  const fk = src.match(/const FK=(\[[^\]]*\]);/)[1];
  const fl = src.match(/const FL=(\{[\s\S]*?\n  \});/)[1];
  const { FK, FL } = new Function('return {FK:' + fk + ',FL:' + fl + '};')();
  new Function('FK', 'FL', V41_RUNTIME_FINAL_PATCH)(FK, FL);

  const languages = Object.keys(I18N);
  assert.ok(languages.length >= 30, 'expected the full switcher language set, got ' + languages.length);
  const en = V41_RETIRED_COPY.en;
  for (const l of languages) {
    const copy = V41_RETIRED_COPY[l];
    for (const key of Object.keys(en.i18n)) {
      assert.equal(I18N[l][key], (copy && copy.i18n[key]) || en.i18n[key], l + ' ' + key);
    }
  }
  for (const l of Object.keys(FL)) {
    const copy = V41_RETIRED_COPY[l];
    for (const key of Object.keys(en.final)) {
      assert.equal(FL[l][FK.indexOf(key)], (copy && copy.final[key]) || en.final[key], l + ' ' + key);
    }
  }
  for (const l of LOCALES) {
    for (const key of ['buyThree', 'shopByDestination', 'under10', 'step3Title', 'buyEsim', 'navShop', 'footerShop']) {
      assert.ok(!BUY[l].test(I18N[l][key]), l + ' runtime ' + key + ' uses purchase language: ' + I18N[l][key]);
      assert.ok(!/^(Under|Unter|Sub) €/.test(I18N[l][key]), l + ' runtime ' + key + ' promotes a price filter: ' + I18N[l][key]);
    }
    for (const key of ['getOnlineMinutes', 'quickSecure']) {
      assert.ok(!BUY[l].test(FL[l][FK.indexOf(key)]), l + ' runtime ' + key + ': ' + FL[l][FK.indexOf(key)]);
    }
  }
  // Spot check the languages QA reproduced: nothing of the French purchase copy survives.
  const fr = Object.keys(en.i18n).map((k) => I18N.fr[k]).concat(Object.keys(en.final).map((k) => FL.fr[FK.indexOf(k)]));
  assert.ok(!/Acheter|Boutique|Paiement/.test(fr.join(' ')), 'fr still has purchase copy: ' + fr.join(' | '));
});

test('runtime and stylesheet cache key follows the served runtime, not only the artifact', () => {
  const sourceOnly = createHash('sha256').update(V41_SOURCE).digest('hex').slice(0, 12);
  assert.equal(V41_VERSION, v41ServedVersion(enhanceV41RuntimeSource));
  assert.notEqual(V41_VERSION, sourceOnly, 'version still hashes only the artifact');
  assert.notEqual(v41ServedVersion((s) => s), V41_VERSION, 'version ignores the runtime transform');
  assert.notEqual(v41ServedVersion((s) => enhanceV41RuntimeSource(s) + ' '), V41_VERSION, 'version ignores a changed runtime output');
  const component = readFileSync(new URL('../components/V41Marketplace.jsx', import.meta.url), 'utf8');
  assert.match(component, /\/v41-runtime\.js\?v=\$\{V41_VERSION\}/);
});
