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
      assert.equal(base.split(from).length - 1, count, l + ' hub literal no longer matches: ' + String(from).slice(0, 60));
    }
    assert.equal(base.split('<small>Choose faster plans when possible.</small>').length - 1, 2, l + ' 5G hint literal changed');
  }
});

test('eSIM hub keeps every link of the marketplace except the tile section\'s "All destinations" link to the hub itself', () => {
  const hrefs = (s) => [...s.matchAll(/href="([^"]*)"/g)].map((m) => m[1]).sort();
  for (const l of LOCALES) {
    const base = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l);
    // That link is "#" here; V41Marketplace localize() points it at the hub, i.e. the page itself.
    const self = base.match(/<a data-i18n="allDestinations" href="([^"]*)">/)[1];
    const expected = hrefs(base);
    expected.splice(expected.indexOf(self), 1);
    assert.deepEqual(hrefs(hubMarkup(l)), expected, l + ' hub links changed');
  }
  const component = read('../components/V41Marketplace.jsx');
  assert.match(component, /'<a data-i18n="allDestinations" href="#">', `<a data-i18n="allDestinations" href="\$\{routes\.esimHub\(locale\)\}">`/);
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

// A-JJ1: the hubs still shipped the plan-shopping controls themselves: the
// sample plan grid (runtime cards with € prices), the "Samples under €10" /
// "10+ GB" / "30 days" chips, the sort pill, the filter sheet's price select
// and its "Unlimited" / "5G" options, and a sample price in the data advisor.
// The travel cost calculator and trip card keep their own budget fields.
// (The trip card's hidden "7 days · €1,240 · 10 GB eSIM" caption is not rendered on the hub: A-JK1.)
const TRAVEL_TOOL_BUDGETS = ['<b id="tripBudgetBadge">€1,240</b>'];
const HUB_PLAN_SHOPPING = [
  /€\s?\d/,
  /<button[^>]*data-cat="(under10|10gb|30days)"/,
  /Samples under|Beispiele unter|Exemple sub/,
  /class="sort-pill"|id="sortSelect"|Sort by Popular|Sort plans|Price: low to high/,
  /id="filterPrice"|data-final-i18n="price"/,
  /<option[^>]*value="5G"/,
  /<option[^>]*value="999"/,
  /class="grid"|class="products-toolbar"|class="products-footer"|class="products-viewall"/,
  /\bView all\b/,
];

test('eSIM hub renders no sample plan grid, price/size/duration chips, sort, price select or 5G/unlimited options', () => {
  for (const l of LOCALES) {
    // Inline <style> blocks of the artifact name these controls in selectors and comments only.
    let html = hubMarkup(l).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
    for (const keep of TRAVEL_TOOL_BUDGETS) html = html.split(keep).join('');
    for (const re of HUB_PLAN_SHOPPING) assert.ok(!re.test(html), l + ' hub still renders ' + re);
    // The runtime's id targets stay, empty, inside a hidden wrapper of the marked section.
    const section = html.match(/<section class="wrap section products-section" data-v41-hub-plans="retired">\n<div hidden="">([\s\S]*?)<\/div>\n<div class="empty"[^>]*id="empty">/);
    assert.ok(section, l + ' hub plan section is not the marked, hidden husk');
    for (const id of ['gridTitle', 'gridSub', 'viewAll', 'grid', 'viewAllBottom']) {
      assert.match(section[1], new RegExp('id="' + id + '"'), l + ' hub lost runtime target #' + id);
    }
    assert.ok(!/<(div|button|a)[^>]*id="(grid|viewAllBottom|viewAll)"[^>]*>[^<]+</.test(section[1]), l + ' hub husk has content');
    // Destination search and browse stay.
    for (const keep of ['id="searchInput"', 'id="searchBtn"', 'id="empty"']) {
      assert.ok(html.includes(keep), l + ' hub lost ' + keep);
    }
  }
  assert.equal(v41.V41_HUB_PLANS_MARKER, 'data-v41-hub-plans');
});

test('the home marketplace keeps its plan grid, chips, sort and filter sheet', () => {
  const home = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, 'en');
  assert.ok(!home.includes('data-v41-hub-plans'));
  for (const keep of ['<div class="grid" id="grid"></div>', 'id="sortSelect"', 'data-cat="under10"', 'data-cat="10gb"', 'data-cat="30days"', 'id="filterPrice"', '<option value="5G">5G</option>', 'value="999">Unlimited</option>']) {
    assert.ok(home.includes(keep), 'home lost ' + keep);
  }
});

test('the served runtime draws no plan cards on the hub, survives the missing sort select and hides the advisor price there', () => {
  const runtime = v41.V41_INLINE_SCRIPTS.map(v41.enhanceV41RuntimeSource).join('\n');
  // Both render functions bail out to the directory filter on the marked hub section.
  assert.equal((runtime.match(/if\(grid\.closest\(["']\[data-v41-hub-plans\]["']\)\)\{v41HubFilter\(query\);return;\}/g) || []).length, 2);
  assert.match(runtime, /function v41HubFilter\(q\)\{/);
  assert.match(runtime, /querySelectorAll\("\.seo-directory-group"\)/);
  // No unguarded write to a sort select the hub does not render.
  assert.ok(!/document\.getElementById\('sortSelect'\)\.value=/.test(runtime), 'runtime writes to #sortSelect without a null check');
  // The inline advisor's sample price cell is dropped on the hub.
  assert.match(runtime, /\$\{document\.querySelector\('\[data-v41-hub-plans\]'\)\?'':`<div><small>\$\{t\('detailPrice'\)/);
  // Every runtime script still parses.
  for (const s of v41.V41_INLINE_SCRIPTS.map(v41.enhanceV41RuntimeSource)) assert.doesNotThrow(() => new Function(s));
});

test('the hub directory filter only shows or hides the server links (never changes them)', () => {
  const runtime = v41.V41_INLINE_SCRIPTS.map(v41.enhanceV41RuntimeSource).join('\n');
  const fn = runtime.match(/function v41HubFilter\(q\)\{[\s\S]*?\}\nfunction render\(\)/)[0];
  assert.ok(!/\.href\s*=|innerHTML|setAttribute\(['"]href|\.remove\(\)/.test(fn), 'hub filter mutates directory links');
});

test('eSIM hub renders no category chip row (its chips would have nothing to filter); home keeps all 9 chips', () => {
  for (const l of LOCALES) {
    const html = hubMarkup(l).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
    assert.ok(!/id="cats"|class="category-shell"|<button[^>]*class="cat[ "]|id="filterFab"/.test(html), l + ' hub still renders the #cats chip row');
    const home = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l);
    const chips = [...home.matchAll(/<button class="cat[^"]*" data-cat="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(chips, ['all', 'under10', '10gb', '30days', 'unlimited', '5g', 'europe', 'asia', 'americas'], l + ' home chips changed');
    assert.ok(home.includes('id="filterFab"'), l + ' home lost the filter button');
  }
  // Runtime code that reaches the removed row only does so through null-safe lookups.
  const runtime = v41.V41_INLINE_SCRIPTS.map(v41.enhanceV41RuntimeSource).join('\n');
  assert.ok(!/getElementById\(['"]cats['"]\)\./.test(runtime));
  assert.ok(!/getElementById\(['"]filterFab['"]\)\.(?!\?)/.test(runtime.replace(/getElementById\(['"]filterFab['"]\)\?\./g, '')), 'unguarded #filterFab access');
});

test('eSIM hub renders no provider carousel; home keeps it; runtime .story access is null-safe; hub drops "View sample plans"', () => {
  const providers = ['all', 'holafly', 'maya', 'airalo', 'saily', 'nomad'];
  for (const l of LOCALES) {
    const html = hubMarkup(l).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
    assert.ok(!/id="stories"|class="story[ "]|data-provider=|provider-carousel/.test(html), l + ' hub still renders the provider carousel');
    assert.ok(!/class="story-(ring|core)"/.test(html), l + ' hub still renders carousel provider tiles');
    const home = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l);
    assert.ok(home.includes('<div class="stories provider-carousel" id="stories">'), l + ' home lost the carousel');
    assert.deepEqual([...home.matchAll(/<div class="story[^"]*" data-provider="([a-z]+)"/g)].map((m) => m[1]), providers, l + ' home carousel changed');
  }
  const runtime = v41.V41_INLINE_SCRIPTS.map(v41.enhanceV41RuntimeSource).join('\n');
  assert.ok(!/getElementById\(["']stories["']\)\.|querySelector\(["'][^"']*\.story\b[^"']*["']\)\./.test(runtime), 'unguarded #stories/.story access');
  assert.match(runtime, /const storiesEl=document\.getElementById\("stories"\);\nif\(storiesEl\)/);
  assert.match(runtime, /if\(hiwGo&&document\.querySelector\('\[data-v41-hub-plans\]'\)\)hiwGo\.remove\(\);else hiwGo\?\.addEventListener/);
  assert.ok(!/sheet\.querySelector\('#hiwGoPlans'\)\.addEventListener/.test(runtime));
  // English tile names (e.g. "Greece") find localized links ("Grecia") by flag.
  assert.match(runtime, /a\.querySelector\("\.seo-link-flag"\)\?\.textContent===f/);
});

test('eSIM hub renders no runtime "Browse by destination" tiles; the server directory carries the heading and anchor; home keeps the tiles', () => {
  for (const l of LOCALES) {
    const html = hubMarkup(l).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
    assert.ok(!/id="destinations"|class="collection-grid"|data-i18n="shopByDestination"|data-i18n="quickEntry"|data-i18n="allDestinations"/.test(html), l + ' hub still renders the tile section');
    assert.equal((html.match(/id="destGrid"/g) || []).length, 1, l + ' hub lost the #destGrid placeholder');
    assert.match(html, /<div hidden="" id="destGrid"><\/div>/, l + ' hub #destGrid is not an empty hidden placeholder');
    const home = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l);
    assert.match(home, /<section class="wrap section" id="destinations">\n<div class="section-head"><div><h2 data-i18n="shopByDestination">/, l + ' home lost the tile section');
    assert.ok(home.includes('<div class="collection-grid" id="destGrid"></div>'), l + ' home lost #destGrid');
  }
  const runtime = v41.V41_INLINE_SCRIPTS.map(v41.enhanceV41RuntimeSource).join('\n');
  assert.match(runtime, /if\(!destGrid\|\|destGrid\.hidden\)return;\n  destGrid\.innerHTML="";/);
  // The directory takes over the #destinations anchor on the hub only.
  const seo = read('../components/V41SeoContent.jsx');
  assert.match(seo, /<section className="wrap section" \{\.\.\.\(directory \? \{ id: 'destinations' \} : \{\}\)\} aria-labelledby="seo-destinations-heading">/);
});

// A-JK1: the data advisor still titled its result "Recommended plan" and showed
// a sample plan's eSIM provider; its button said "Recommend"; the trip card
// labelled its data badge and field "eSIM" ("10 GB eSIM"). A-JK2: the plan
// drawer, the "not sold" modal and the filter sheet (Holafly / Maya / Airalo /
// Saily / Nomad checkboxes) had no opener on the hub but were still rendered.
const PROVIDERS = /Holafly|Airalo|Saily|Nomad|\bMaya\b/i;
const runtimeSource = () => v41.V41_INLINE_SCRIPTS.map(v41.enhanceV41RuntimeSource).join('\n');

test('eSIM hub renders no plan drawer, modal or filter sheet and no provider name; home keeps them', () => {
  const idsOf = (s) => new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  // Exactly these runtime targets are absent on the hub; anything else removed fails the test.
  const REMOVED = [
    'stories', 'cats', 'filterFab', 'sortSelect', 'tripCardMeta', 'destinations',
    'overlay', 'dImg', 'dTitle', 'dProvider', 'dData', 'dDays', 'dNet', 'dPrice', 'modal',
    'filterBackdrop', 'filterSheet', 'filterClose', 'filterProvider', 'filterProviders', 'filterRegion',
    'filterPrice', 'filterData', 'filterDays', 'filterNetwork', 'filterUnlimited', 'filter5G', 'filterReset', 'filterApply',
  ].sort();
  for (const l of LOCALES) {
    const base = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l);
    const html = hubMarkup(l);
    const b = idsOf(base), h = idsOf(html);
    assert.deepEqual([...b].filter((id) => !h.has(id)).sort(), REMOVED, l + ' hub removed a different set of elements');
    assert.deepEqual([...h].filter((id) => !b.has(id)), [], l + ' hub added elements');
    const body = html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
    assert.ok(!PROVIDERS.test(body), l + ' hub markup names an eSIM provider');
    assert.ok(!/class="(overlay|drawer|modal|modalbox|buybar|filter-sheet|filter-backdrop|provider-multi)[" ]/.test(body), l + ' hub keeps drawer/modal/sheet markup');
    // What follows the removed blocks is intact.
    assert.match(body, /<div class="tools-picker-grid">[\s\S]*?<\/div>\n<\/div>\n<\/div>\n\n<div class="scanner-backdrop" id="scannerBackdrop"><\/div>\n<div aria-hidden="true" class="scanner-sheet" id="scannerSheet">/, l + ' hub scanner sheet not right after the tools picker');
    for (const keep of ['<div class="overlay" id="overlay">', '<div class="modal" id="modal">', '<div aria-hidden="true" class="filter-sheet" id="filterSheet">', '<label><input type="checkbox" value="holafly"/><span>Holafly</span></label>']) {
      assert.ok(base.includes(keep), l + ' home lost ' + keep);
    }
  }
});

test('eSIM hub data advisor and trip card do not recommend or advertise an eSIM plan, in the page language', () => {
  for (const l of LOCALES) {
    const html = hubMarkup(l).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
    const copy = V41_RETIRED_HUB_COPY[l];
    assert.ok(!/GB eSIM|Recommend|Empfohlen|recomandat|eSIM data|eSIM-Daten|Date eSIM|<\/b><small>eSIM<\/small>/.test(html.replace(/onclick="recommendEsim\(\)"/g, '')), l + ' hub advisor / trip card still promotes an eSIM plan');
    assert.equal(html.split('>' + copy.keyed['data-i18n'].recommend + '</button>').length - 1, 2, l + ' advisor buttons not relabelled');
    assert.equal(html.split('>' + copy.keyed['data-i18n'].dataLabel + '</').length - 1, 2, l + ' trip card data fields not relabelled');
    assert.ok(html.includes('<input aria-label="' + copy.keyed['data-i18n'].dataLabel + '" id="cardData"'), l + ' dock card data input keeps the eSIM name');
    const { days, budget, data } = copy.tripStats;
    assert.ok(html.includes('<span><b id="tripDaysBadge">7</b><small>' + days + '</small></span>\n<span><b id="tripBudgetBadge">€1,240</b><small>' + budget + '</small></span>\n<span><b id="tripDataBadge">10 GB</b><small>' + data + '</small></span>'), l + ' trip card stat row not relabelled');
    assert.ok(copy.estimateTitle && !/plan|tarif|eSIM/i.test(copy.estimateTitle), l + ' advisor result title');
    if (l !== 'en') {
      assert.notEqual(copy.estimateTitle, V41_RETIRED_HUB_COPY.en.estimateTitle);
      assert.notDeepEqual(copy.tripStats, V41_RETIRED_HUB_COPY.en.tripStats);
    }
  }
  assert.match(V41_RETIRED_HUB_COPY.ro.keyed['data-i18n'].recommend, /ă/, 'ro "Estimează" lost its diacritic');
  // Home keeps the artifact's trip card and advisor wording.
  const home = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, 'en');
  for (const keep of [v41.V41_HUB_TRIP_STATS, '<p id="tripCardMeta">7 days · €1,240 · 10 GB eSIM</p>', 'id="inlineAdvisorBtn" type="button">Recommend</button>', '<input aria-label="eSIM data" id="cardData"']) {
    assert.ok(home.includes(keep), 'home lost ' + keep);
  }
  for (const l of LOCALES) {
    const base = v41.enhanceV41Markup(v41.V41_MARKETPLACE_MARKUP, l);
    assert.equal(base.split(v41.V41_HUB_TRIP_STATS).length - 1, 1, l + ' trip stat row literal changed');
    assert.equal((base.match(new RegExp(v41.V41_HUB_CARD_DATA_LABEL.source, 'g')) || []).length, 1, l + ' card data label literal changed');
  }
});

test('the served runtime titles the hub advisor result neutrally, shows no sample provider/plan there and guards the missing drawer/modal', () => {
  const runtime = runtimeSource();
  const HUB = "document.querySelector('[data-v41-hub-plans]')";
  const title = '(' + JSON.stringify(Object.fromEntries(LOCALES.map((l) => [l, V41_RETIRED_HUB_COPY[l].estimateTitle]))) + '[currentLang]||' + JSON.stringify(V41_RETIRED_HUB_COPY.en.estimateTitle) + ')';
  assert.ok(runtime.includes("box.innerHTML=`<h4>${" + HUB + '?' + title + ":t('recommendationTitle')}</h4>"), 'inline advisor title not neutral on the hub');
  assert.ok(runtime.includes("el.innerHTML=`${" + HUB + '?' + title + ":t('recommendationTitle')}<strong>"), 'dock advisor title not neutral on the hub');
  assert.equal((runtime.match(/t\('recommendationTitle'\)/g) || []).length, 2, 'unexpected recommendationTitle use');
  assert.ok(runtime.includes('${' + HUB + "?'':`<div><small>${t('esimLabel')}</small><strong>${esc(best?.provider||'\u2014')}</strong></div>`}"), 'provider cell not dropped on the hub');
  assert.equal((runtime.match(/best\?\.provider/g) || []).length, 1);
  assert.ok(runtime.includes("<strong>${esc((" + HUB + "?'':best?.name)||dest||'\u2014')}</strong>"));
  assert.ok(runtime.includes("<strong>${esc((" + HUB + "?'':best?.network)||(want5g?'5G':'4G/5G'))}</strong>"));
  assert.ok(runtime.includes('\u00b7  ${data}${' + HUB + "?'':' eSIM'}`,70,640);"), 'dock card canvas still draws eSIM on the hub');
  // Load-time handlers of the drawer and modal skip them when absent; nothing else touches them at load.
  assert.ok(runtime.includes('if(document.getElementById("overlay"))overlay.onclick=e=>{if(e.target===overlay)closePlan()};if(document.getElementById("modal"))modal.onclick=e=>{if(e.target===modal)closeModal()};'));
  assert.ok(!/(^|[;\n{}])\s*(overlay|modal)\.onclick/.test(runtime), 'unguarded drawer/modal handler');
  // Filter sheet access stays null-safe.
  for (const id of ['filterSheet', 'filterBackdrop', 'filterClose', 'filterReset', 'filterApply', 'filterRegion', 'filterData', 'filterDays', 'filterNetwork', 'filterUnlimited', 'filter5G']) {
    assert.ok(!new RegExp("getElementById\\(['\"]" + id + "['\"]\\)\\.(?!\\?)").test(runtime.replace(new RegExp("getElementById\\(['\"]" + id + "['\"]\\)\\?\\.", 'g'), '')), 'unguarded #' + id + ' access');
  }
  for (const s of v41.V41_INLINE_SCRIPTS.map(v41.enhanceV41RuntimeSource)) assert.doesNotThrow(() => new Function(s));
});
