import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as v41 from '../lib/v41-source.js';
import { V41_RETIRED_HUB_COPY } from '../lib/content/v41-copy.js';

// The eSIM product is retired. The destination pages say so; the eSIM hubs
// (/en/esim/, /de/esim/, /ro/esim/) still rendered the V41 marketplace as a plan
// shop: a plan counter, "Search or browse plans instantly", "Choose faster plans
// when possible", 5G / unlimited plan filters and "Compare sample plans" with
// prices, and in English on /de/ and /ro/. The hub marketplace must read as a
// reference index of destination pages, in the page's language.

const LOCALES = ['en', 'de', 'ro'];
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

const hubMarkup = (l) => {
  assert.equal(typeof v41.applyRetiredHubCopy, 'function', 'lib/v41-source.js has no applyRetiredHubCopy for the eSIM hub');
  return v41.applyRetiredHubCopy(v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l), l);
};

const PLAN_SHOPPING = [
  /\d+ plans shown/i,
  /Search or browse plans/i,
  /faster plans/i,
  /Show plans that include 5G/i,
  /Show plans with unlimited data/i,
  /Multi-country plans/i,
  /Compare sample plans/i,
  /Beispieltarife vergleichen/i,
  /Compară planurile de exemplu/i,
  /See data, validity, network and price/i,
  /See data, duration and prices/i,
  /Choose the right plan/i,
  /Narrow plans by/i,
  /Unlimited only|5G only/,
  /<button[^>]*data-cat="(5g|unlimited)"/,
  /id="(filter5G|filterUnlimited)"/,
];

test('eSIM hub marketplace has no plan counter, plan search hint, 5G/unlimited plan filters or compare-plans step', () => {
  for (const l of LOCALES) {
    const html = hubMarkup(l);
    for (const re of PLAN_SHOPPING) assert.ok(!re.test(html), l + ' hub still renders ' + re);
    // The counter element stays (the runtime addresses it by id) but is empty and hidden.
    assert.match(html, /<p id="gridSub" style="margin:0" hidden=""><\/p>/, l + ' hub plan counter is not empty and hidden');
  }
});

test('eSIM hub replacement text is in the page language and leaves no runtime key to overwrite it', () => {
  for (const l of LOCALES) {
    const html = hubMarkup(l);
    const copy = V41_RETIRED_HUB_COPY[l];
    assert.ok(copy, l + ' has no hub copy');
    for (const [attr, table] of Object.entries(copy.keyed)) {
      for (const [key, text] of Object.entries(table)) {
        assert.ok(!html.includes(attr + '="' + key + '"'), l + ' hub keeps runtime key ' + attr + '=' + key);
        assert.ok(html.includes('>' + text + '<'), l + ' hub is missing "' + text + '" (' + key + ')');
      }
    }
    assert.equal(html.split('<small>' + copy.fiveGHint + '</small>').length - 1, 2, l + ' 5G hint not replaced twice');
    if (l !== 'en') {
      const en = V41_RETIRED_HUB_COPY.en;
      for (const [attr, table] of Object.entries(copy.keyed)) {
        for (const [key, text] of Object.entries(table)) {
          assert.notEqual(text, en.keyed[attr][key], l + ' ' + key + ' is the English text');
        }
      }
      assert.notEqual(copy.fiveGHint, en.fiveGHint, l + ' 5G hint is the English text');
    }
  }
  const ro = JSON.stringify(V41_RETIRED_HUB_COPY.ro);
  assert.ok(!/[şţŞŢ]/.test(ro), 'ro hub copy uses cedilla ş/ţ instead of comma-below ș/ț');
  assert.match(ro, /ț/, 'ro hub copy lost its diacritics');
});

test('eSIM hub literal edits each still match the V41 artifact, so a changed artifact fails closed', () => {
  for (const l of LOCALES) {
    const base = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l);
    for (const { from, count } of v41.V41_HUB_LITERAL_EDITS) {
      assert.equal(base.split(from).length - 1, count, l + ' hub literal no longer matches: ' + from.slice(0, 60));
    }
    assert.equal(base.split('<small>Choose faster plans when possible.</small>').length - 1, 2, l + ' 5G hint literal changed');
  }
});

test('eSIM hub keeps every link of the marketplace', () => {
  const hrefs = (s) => [...s.matchAll(/href="([^"]*)"/g)].map((m) => m[1]).sort();
  for (const l of LOCALES) {
    assert.deepEqual(hrefs(hubMarkup(l)), hrefs(v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l)), l + ' hub links changed');
  }
});

test('the served runtime leaves a hidden plan counter empty; the home page counter is unchanged', () => {
  const runtime = v41.V41_INLINE_SCRIPTS.map(v41.enhanceV41RuntimeSource).join('\n');
  const writes = runtime.match(/[^;{}]*gridSub\.textContent=/g) || [];
  assert.equal(writes.length, 2, 'expected two plan counter writes in the runtime');
  for (const w of writes) assert.match(w, /if\(!gridSub\.hidden\)gridSub\.textContent=$/, 'unguarded plan counter write: ' + w);
  // Home renders the marketplace without the hub copy.
  assert.match(v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, 'en'), /<p id="gridSub" style="margin:0">23 plans shown<\/p>/);
});

test('only the eSIM hub renders the marketplace with the hub copy', () => {
  const component = read('../components/V41Marketplace.jsx');
  assert.match(component, /hub \? applyRetiredHubCopy\(marketplace, locale\) : marketplace/);
  const catchAll = read('../app/[lang]/[...slug]/page.jsx');
  const hub = catchAll.match(/function renderEsimHub[\s\S]*?<V41Marketplace([^>]*)>/);
  assert.ok(hub && /\bhub\b/.test(hub[1]), 'renderEsimHub does not pass hub to V41Marketplace');
  assert.equal((catchAll.match(/<V41Marketplace\b/g) || []).length, 1, 'catch-all renders the marketplace more than once');
  const home = read('../app/[lang]/page.jsx');
  assert.ok(!/<V41Marketplace[^>]*\bhub\b/.test(home), 'home page renders the hub copy');
});
