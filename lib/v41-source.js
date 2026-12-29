import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { V41_RETIRED_COPY, V41_RETIRED_HUB_COPY, V41_SAMPLE_COPY } from './content/v41-copy.js';
import { ui } from './content/ui.js';
import { WALKING_TOUR_PATH } from './routes.js';
import { toolkitHubLabel, toolkitHubPath } from './toolkit/registry.js';
import { darkRules } from './v41-dark.js';

// Parse the supplied artifact once and expose its original parts. The visual
// source remains untouched; CSS and runtime are served as cacheable assets so
// they are not duplicated into every page's HTML and RSC payload.
export const V41_SOURCE = readFileSync(join(process.cwd(), 'source', 'livdar-esim-v41.source'), 'utf8');
// Decorative background photographs in the V41 artifact were inlined as base64
// data URIs: one ~29 KB JPEG repeated 12 times (7 in the stylesheet, 5 in the
// body markup). Inlined, that image is duplicated into /v41.css AND into every
// page's HTML and its RSC payload, ~393 KB on the homepage alone. scripts/
// extract-v41-images.mjs writes each unique image to public/img/v41/<hash>.<ext>
// at build time; here the data URIs are rewritten to point at that cacheable
// asset, so the browser and CDN fetch it once. The visual source file is left
// untouched: this is the same treatment the CSS and runtime already receive.
const V41_IMAGE_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg' };
function deinlineV41Images(s) {
  return s.replace(/data:(image\/[a-z+]+);base64,([A-Za-z0-9+/=]+)/g, (_match, mime, b64) => {
    const hash = createHash('sha256').update(b64).digest('hex').slice(0, 16);
    return '/img/v41/' + hash + '.' + (V41_IMAGE_EXT[mime] || 'bin');
  });
}

const head = deinlineV41Images(V41_SOURCE.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '');
const body = deinlineV41Images(V41_SOURCE.split(/<body[^>]*>/i)[1] || '');

// The retired eSIM plan modal no longer renders its email input (V41_EMAIL_INPUT
// below), so its rule is dropped from the served stylesheet. Each entry must
// match the artifact's styles exactly once; tests/esim-residual-purchase-copy
// .test.mjs fails closed if it stops matching.
export const V41_ORPHAN_STYLE_RULES = ['.mail input{border:1px solid var(--line);padding:11px}'];
const V41_RAW_STYLES = [...head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((match) => match[1]).join('\n');
// The artifact's small grey text is below the 4.5:1 contrast minimum on white. Each grey is served one step darker.
const V41_TEXT_GREYS = { '#8a8d93': '#696c72', '#9299a5': '#646b78', '#8b93a0': '#646b78', '#8d95a2': '#646b78', '#8f97a4': '#646b78' };
// Rules added after the artifact's own:
// - the plan grid is filled by the runtime, so it holds a screen of space until then; otherwise everything below it jumps
//   down once the page has painted. The runtime marks the grid when it draws (V41_RUNTIME_LITERAL_FIXES), so a search
//   without results leaves no gap. The hubs draw no grid;
// - the artifact is a light design with its own tokens. The consent box takes the site's light ones, so its button reaches
//   4.5:1 (white on the artifact's coral is 2.7:1) and its title stays visible when the visitor's system is dark.
const V41_ADDED_STYLES =
  '\n@media (scripting:enabled){.products-section:not([data-v41-hub-plans]) #grid:empty:not([data-drawn]){min-height:100vh}}' +
  '\n.consent{--surface:#fff;--surface-2:#f3f1ec;--ink:#14161a;--muted:#5a6068;--line:#e4e2dd;--line-strong:#cfccc4;--accent:#c2491a;--accent-ink:#fff}\n' +
  // The label on a sample card is a sentence, not a two word badge: normal case, so it fits a phone card.
  '#grid .card-badge{text-transform:none!important;letter-spacing:0!important;font-size:10.5px!important;white-space:nowrap!important}' +
  '.samples-note{margin:0 0 12px;padding:0 10px;font-size:14px;line-height:1.45}\n';
export const V41_STYLES =
  V41_ORPHAN_STYLE_RULES.reduce((out, rule) => out.replace(rule, ''), V41_RAW_STYLES)
    .replace(/([;{]color:)(#[0-9a-f]{6})\b/gi, (match, before, hex) => (V41_TEXT_GREYS[hex.toLowerCase()] ? before + V41_TEXT_GREYS[hex.toLowerCase()] : match)) +
  V41_ADDED_STYLES;
export const V41_INLINE_SCRIPTS = [...V41_SOURCE.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
// Two leftovers of a tag cut in half, a lone "<" line and a "/body>" line between style blocks, are
// text to a browser: it prints "< /body>" under the regional cards. They are dropped with the scripts.
export const V41_MARKUP = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/\n<\n(?=<style\b)/, '\n').replace(/\n\/body>\n/, '\n');

// The dark theme (lib/v41-dark.js), derived from the artifact's rules and followed by what a
// colour-by-colour rule cannot know. Served as /v41-dark.css to dark systems only; V41_STYLES
// is not changed by it.
const V41_DARK_ADDED_STYLES = `
:root .mainnav a.active:after{background:var(--ink)}
:root .buy,:root .mail button{color:var(--accent-ink)}
:root .cat:before{background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,0))}
:root .card-view,:root #grid .card-view,:root .card-bottom-row .card-view{border-color:rgba(255,255,255,.72)!important}
:root #travelToolsShowcase .travel-showcase-shell::before{filter:brightness(.62)}
:root .switch i:after,:root .switch i::after,:root .v26-toggle i:after{background:#eceae5}
:root .switch i,:root .v26-toggle i{background:#3a3f46}
:root .switch input:checked+i,:root .v26-toggle input:checked+i{background:#2f8f6b}
:root body{background:var(--ground);color:var(--ink)}
:root .consent{--surface:#17191c;--surface-2:#1f2226;--ink:#eceae5;--muted:#a3a8ae;--line:#2a2e33;--line-strong:#3a3f46;--accent:#f0764a;--accent-ink:#1a0d06}
:root .v41-seo-content{background:var(--ground);color:var(--ink)}
:root .seo-copy-card,:root .seo-link-card{border-color:var(--line);background:var(--surface)}
:root .seo-link-card:hover{border-color:var(--line-strong)}
:root .seo-copy-card p,:root .seo-link-card small,:root .seo-link-arrow{color:var(--muted)}
:root .seo-step-number{background:var(--surface-2);color:var(--ink)}
`;
// The artifact also carries <style> blocks in its body; they paint most of the page.
const V41_BODY_STYLES = [...V41_MARKUP.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((match) => match[1]).join('\n');
export const V41_DARK_STYLES = darkRules(V41_STYLES.replace(V41_ADDED_STYLES, '') + '\n' + V41_BODY_STYLES) + V41_DARK_ADDED_STYLES;
export const V41_DARK_VERSION = createHash('sha256').update(V41_DARK_STYLES).digest('hex').slice(0, 12);

export const V41_FOOTER = V41_MARKUP.match(/<footer class="footer-card" id="guides">[\s\S]*?<\/footer>/i)?.[0] || '';
export const V41_MARKETPLACE_MARKUP = V41_FOOTER ? V41_MARKUP.replace(V41_FOOTER, '') : V41_MARKUP;

// The eSIM product is retired, and components/Footer.jsx carries that decision for the site:
// the plain "Livdar" brand and exactly ONE quiet legacy link to the eSIM hub, marked
// data-legacy="esim". The locale home pages and the eSIM hubs do not render that component.
// They render the V41 artifact's own footer, and so the de-promotion never reached the two
// page types with the highest sitemap priority on the site: their footer still showed the
// "Livdar eSIM" brand lockup and a Shop column whose first link was "Plans", pointing at the
// retired hub. A sitemap entry is a URL; this was anchor text a reader and a crawler both see.
//
// The columns below are rewritten to say what the site footer says:
// - the brand loses its "eSIM" suffix and gains the one quiet legacy link, under the brand,
//   exactly where components/Footer.jsx puts it;
// - "Plans", "Destinations" and "Regions" give way to the Walking Tour, which is the product
//   the site footer leads with;
// - the Help column held nothing but eSIM-product links (the how-eSIM-works guide, the
//   compatibility page, the guides hub), so the whole column goes rather than leaving a
//   heading over an empty column.
// The eSIM pages stay published and reachable from that one legacy link: nothing here
// deletes, noindexes, redirects or de-lists them, and their sitemap rows are untouched.
//
// The label comes from the same lib/content/ui.js string the site footer uses, so both
// footers say the same thing. The anchor keeps a data-i18n key because the V41 runtime
// rewrites every data-i18n element from its own I18N table on load and on a language
// change: lib/content/v41-copy.js puts the label into that table for every switcher
// language (see V41_RUNTIME_I18N_PATCH), so the link cannot be rewritten back to "Plans"
// and never shows a raw key.
//
// Each literal must match the artifact's footer exactly once. depromoteV41Footer throws
// otherwise, so a changed artifact stops the build instead of quietly restoring the
// promotion, which is how the rest of this file guards its edits too.
export const V41_FOOTER_LEGACY_KEY = 'footerLegacyEsim';
export const V41_FOOTER_LEGACY_LINK =
  '<a data-i18n="' + V41_FOOTER_LEGACY_KEY + '" data-legacy="esim" href="#">' + ui('en').legacyEsim + '</a>';
export const V41_FOOTER_DEPROMOTE_EDITS = [
  {
    from: '<div><div class="brand">Livdar <small>eSIM</small></div></div>',
    to: '<div><div class="brand">Livdar</div>' + V41_FOOTER_LEGACY_LINK + '</div>',
  },
  {
    from:
      '<a data-i18n="footerPlans" href="#">Plans</a>' +
      '<a data-i18n="navDestinations" href="#">Destinations</a>' +
      '<a data-i18n="navRegions" href="#">Regions</a>',
    to: `<a href="${WALKING_TOUR_PATH}">Walking Tour</a>`,
  },
  {
    from:
      '<div><h4 data-i18n="footerHelp">Help</h4><a data-i18n="navHow" href="#">How it works</a>' +
      '<a data-i18n="compatibility" href="#">Compatibility</a>' +
      '<a data-i18n="navGuides" href="#">Guides</a></div>\n',
    to: '',
  },
];

export function depromoteV41Footer(footerMarkup) {
  return V41_FOOTER_DEPROMOTE_EDITS.reduce((out, { from, to }) => {
    const found = out.split(from).length - 1;
    if (found !== 1) {
      throw new Error(
        'V41 footer de-promotion: expected exactly one occurrence of ' +
          JSON.stringify(from.slice(0, 72)) + ', found ' + found
      );
    }
    return out.replace(from, () => to);
  }, footerMarkup);
}

// The de-promoted Explore column ends with the Walking Tour link, or with the Atlas link
// where the Atlas publishes in this language. Atlas and LIVDAR Tools are both conditional
// on the surface existing in this locale, the rule components/Footer.jsx states at length:
// ro publishes the eSIM site and no Atlas pages, and the toolkit is published in one
// language only (lib/toolkit/registry.js), so neither link is ever rendered into a locale
// where it would be a 404. The labels match the site footer.
const V41_FOOTER_EXPLORE_END = /(<a href="(?:\/walking-tour|\/[^"]*\/atlas\/)">[^<]*<\/a>)(<\/div>)/;
export function addV41FooterAtlasLink(footerMarkup, locale, atlasLocales) {
  if (!atlasLocales.includes(locale)) return footerMarkup;
  return footerMarkup.replace(V41_FOOTER_EXPLORE_END, `$1<a href="/${locale}/atlas/">Atlas</a>$2`);
}
// The cookie choice link, after Cookies in the footer's Legal column, as on every other
// page (components/Footer.jsx): ConsentBanner reopens the preferences for any link to
// #cookie-settings, so consent can be withdrawn as easily as it was given (GDPR art. 7(3)).
// Text only, no new style: it takes the look of the two links before it.
const V41_FOOTER_COOKIES_LINK = /(<a data-i18n="cookies" href="[^"]*">[^<]*<\/a>)(<\/div>)/;
const escHtml = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function addV41FooterConsentLink(footerMarkup, label, hash = '#cookie-settings') {
  return footerMarkup.replace(V41_FOOTER_COOKIES_LINK, (m, a, end) => `${a}<a href="${escHtml(hash)}" data-consent-open="">${escHtml(label)}</a>${end}`);
}

export function addV41FooterToolkitLink(footerMarkup, locale) {
  return footerMarkup.replace(V41_FOOTER_EXPLORE_END, `$1<a href="${toolkitHubPath(locale)}">${toolkitHubLabel(locale)}</a>$2`);
}

// Non-visual delivery and accessibility attributes are applied at render time
// instead of changing the supplied V41 artifact. This keeps the artifact as an
// auditable visual source of truth while fixing semantics that do not affect its
// CSS cascade, layout or runtime behaviour.
const V41_CONTROL_LABEL_KEYS = {
  costDestination: 'destination',
  costDays: 'days',
  costStay: 'accommodation',
  costFood: 'food',
  costTransport: 'transport',
  costEsim: 'esimTotal',
  costCurrency: 'currency',
  advisorCountry: 'destination',
  advisorDays: 'days',
  advisorUsage: 'usage',
  adviceDestination: 'destination',
  cardDestination: 'destination',
  cardDays: 'days',
  cardBudget: 'budget',
  cardData: 'esimData',
};

const V41_CONTROL_LABELS = {
  en: {
    destination: 'Destination', days: 'Days', accommodation: 'Accommodation per day',
    food: 'Food per day', transport: 'Transport per day', esimTotal: 'eSIM total',
    currency: 'Currency', usage: 'Estimated usage', budget: 'Budget', esimData: 'eSIM data',
  },
  de: {
    destination: 'Reiseziel', days: 'Tage', accommodation: 'Unterkunft pro Tag',
    food: 'Verpflegung pro Tag', transport: 'Transport pro Tag', esimTotal: 'eSIM gesamt',
    currency: 'Währung', usage: 'Geschätzte Nutzung', budget: 'Budget', esimData: 'eSIM Daten',
  },
  ro: {
    destination: 'Destinație', days: 'Zile', accommodation: 'Cazare pe zi',
    food: 'Mâncare pe zi', transport: 'Transport pe zi', esimTotal: 'Total eSIM',
    currency: 'Monedă', usage: 'Utilizare estimată', budget: 'Buget', esimData: 'Date eSIM',
  },
};

export function enhanceV41Markup(markup, locale = 'en') {
  let delivered = markup
    // The React shell owns the single main landmark so the hidden H1, V41
    // marketplace and authored SEO sections all belong to the same landmark.
    .replace('<main>', '<div data-v41-main="true">')
    .replace('</main>', '</div>')
    // Region photography is supplementary to the adjacent visible region name.
    // Empty alt text avoids announcing the same label twice to screen readers.
    .replace(
      /(<article class="region-card"><img)(\s)/g,
      '$1 alt="" aria-hidden="true" decoding="async" loading="lazy" fetchpriority="low" width="700" height="467"$2'
    )
    // This row scrolls sideways: it can be reached and scrolled with the keyboard.
    .replace('<div class="regional-track">', '<div class="regional-track" tabindex="0">')
    // The drawer title names the selected destination, so its hero is decorative.
    .replace(
      '<img id="dImg"/>',
      '<img id="dImg" alt="" aria-hidden="true" decoding="async" width="1000" height="750"/>'
    )
    .replace('<div aria-label="Travel tools" class="tool-dock">', '<div aria-label="Travel tools" class="tool-dock" role="group">')
    .replace('<div aria-label="Travel calculator views" class="tool-tabs">', '<div aria-label="Travel calculator views" class="tool-tabs" role="group">')
    // Preserve the styled native elements and correct only their semantic
    // outline. ARIA levels do not alter V41 selectors or typography.
    .replaceAll('<h3 data-i18n="costTitle">', '<h3 role="heading" aria-level="2" data-i18n="costTitle">')
    .replaceAll('<h3 data-i18n="advisorTitle">', '<h3 role="heading" aria-level="2" data-i18n="advisorTitle">')
    .replaceAll('<h3 data-i18n="adviceTitle">', '<h3 role="heading" aria-level="2" data-i18n="adviceTitle">')
    .replaceAll('<h3 data-i18n="cardTitle">', '<h3 role="heading" aria-level="2" data-i18n="cardTitle">')
    .replaceAll('<h4 data-i18n="step', '<h4 role="heading" aria-level="3" data-i18n="step')
    .replaceAll('<h4 data-i18n="footer', '<h4 role="heading" aria-level="2" data-i18n="footer')
    .replace('<h4 id="tripCardTitle">', '<h4 id="tripCardTitle" role="heading" aria-level="3">');

  const labels = V41_CONTROL_LABELS[locale] || V41_CONTROL_LABELS.en;
  for (const [controlId, labelKey] of Object.entries(V41_CONTROL_LABEL_KEYS)) {
    delivered = delivered.replace(
      new RegExp('(<(?:input|select))([^>]*\\bid="' + controlId + '")'),
      `$1 aria-label="${labels[labelKey]}"$2`
    );
  }

  // No email field in the retired plan modal, for every locale (see V41_NOTIFY_CONFIRM).
  return applyRetiredCopy(delivered.replace(V41_EMAIL_INPUT, ''), locale);
}

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The eSIM product is retired, so the artifact's purchase-flow wording is
// replaced in the server markup (see lib/content/v41-copy.js). The runtime gets
// the same strings through enhanceV41RuntimeSource.
function applyRetiredCopy(markup, locale) {
  const copy = V41_RETIRED_COPY[locale];
  if (!copy) return markup;
  let out = markup;
  const groups = [['data-i18n', copy.i18n], ['data-final-i18n', copy.final]];
  for (const [attr, table] of groups) {
    for (const [key, text] of Object.entries(table || {})) {
      out = out.replace(
        new RegExp('(<([a-z0-9]+)\\s[^>]*\\b' + attr + '="' + key + '"[^>]*>)[^<]*(</\\2>)', 'g'),
        (_m, open, _tag, close) => open + escapeHtml(text) + close
      );
    }
  }
  if (copy.priceOption) {
    out = out.replace(/(<option value="(\d+)">)Under €\d+(<\/option>)/g,
      (_m, open, n, close) => open + escapeHtml(copy.priceOption.replace('{n}', n)) + close);
  }
  return out;
}

// eSIM hub only: the hubs list destination pages, they do not shop for plans.
// Each literal must match the marketplace markup exactly `count` times
// (tests/esim-hub-depromote.test.mjs fails closed if one stops matching).
// - The plan counter ("23 plans shown") keeps its element, because the runtime
//   addresses it by id, but is emptied and hidden; the runtime skips a hidden
//   counter (V41_RUNTIME_LITERAL_FIXES).
// - The "Unlimited" and "5G" plan filter chips and the filter sheet's
//   "Unlimited only" / "5G only" toggles are removed. The runtime reaches the
//   chips through a class query and the toggles through optional chaining, so
//   nothing it calls is missing.
// - The sample plan grid and its toolbar (sort pill, "View all") are not
//   rendered. Only the elements the runtime addresses by id stay, empty, inside
//   a hidden wrapper; the section is marked V41_HUB_PLANS_MARKER so the runtime
//   draws no plan cards and filters the hub's destination directory instead
//   (V41_RUNTIME_LITERAL_FIXES). The "no match" note stays visible.
// - The category chip row (#cats) is not rendered: with no plan grid its
//   "Popular" / region chips and the filter button it holds would do nothing.
//   Every runtime query of #cats, .cat and #filterFab is a null-safe
//   querySelectorAll / getElementById check. The chip edits after it no
//   longer match on the hub; they stay so the artifact check still covers them.
// - The provider carousel (#stories: All / Holafly / Maya / Airalo / Saily /
//   Nomad) is not rendered: it named eSIM sellers and only filtered the plan
//   grid. Runtime access to #stories / .story is null-safe (querySelectorAll,
//   `if(storiesEl)`).
// - The "Browse by destination" tile section (#destinations / #destGrid) is
//   not rendered: the runtime filled it with every sample plan country, most
//   of which have no destination page on the hub. The hub's server directory
//   (components/V41SeoContent.jsx, directory) carries the same heading and the
//   #destinations anchor instead. Only an empty hidden #destGrid stays, which
//   the runtime then leaves empty (V41_RUNTIME_LITERAL_FIXES).
// - The filter sheet's price select and its "Unlimited" / "5G" options are
//   removed; the sheet itself (no opener on the hub) is then not rendered
//   either, nor the plan drawer and modal (A-JK2, below).
export const V41_HUB_PLANS_MARKER = 'data-v41-hub-plans';
export const V41_HUB_LITERAL_EDITS = [
  {
    from:
      '<section class="wrap section products-section">\n<div class="products-toolbar">\n<div class="products-meta"><div aria-hidden="true" id="gridTitle" style="display:none"></div><p id="gridSub" style="margin:0">23 plans shown</p></div>\n<div class="products-actions">\n<a class="products-viewall" data-i18n="viewAll" href="#" id="viewAll">View all</a>\n<label aria-label="Sort plans" class="sort-pill">\n<span class="sort-ico">\u21c5</span>\n<select id="sortSelect">\n<option data-final-i18n="sortPopular" value="popular">Sort by Popular</option>\n<option data-final-i18n="sortPriceAsc" value="priceAsc">Price: low to high</option>\n<option data-final-i18n="sortPriceDesc" value="priceDesc">Price: high to low</option>\n<option data-final-i18n="sortDataDesc" value="dataDesc">Data: high to low</option>\n<option data-final-i18n="sortValidityDesc" value="validityDesc">Validity: longest first</option>\n</select>\n<span class="field-chevron">\u2304</span>\n</label>\n</div>\n</div>\n<div class="grid" id="grid"></div>\n<div class="products-footer"><button class="view-all-bottom" data-i18n="viewAll" id="viewAllBottom" type="button">View all</button></div>\n',
    to:
      '<section class="wrap section products-section" data-v41-hub-plans="retired">\n<div hidden=""><div aria-hidden="true" id="gridTitle" style="display:none"></div><p id="gridSub" style="margin:0" hidden=""></p><a href="#" id="viewAll" tabindex="-1"></a><div id="grid"></div><button id="viewAllBottom" tabindex="-1" type="button"></button></div>\n',
    count: 1,
  },
  {
    from: /<div class="stories provider-carousel" id="stories">\n(?:<div class="story[^"]*" data-provider="[a-z]+"><div class="story-ring"><div class="story-core">[^<]*<\/div><\/div><span>[^<]*<\/span><\/div>\n)+<\/div>\n/,
    to: '',
    count: 1,
  },
  {
    from: /<section class="wrap section" id="destinations">\n<div class="section-head"><div><h2 data-i18n="shopByDestination">[^<]*<\/h2><p data-i18n="quickEntry">[^<]*<\/p><\/div><a data-i18n="allDestinations" href="[^"]*">[^<]*<\/a><\/div>\n<div class="collection-grid" id="destGrid"><\/div>\n<\/section>\n/,
    to: '<div hidden="" id="destGrid"></div>\n',
    count: 1,
  },
  // `from` is a RegExp where a label is localized by applyRetiredCopy.
  {
    from: /<div class="category-shell">\n<div class="wrap categories" id="cats">\n(?:<button [^>]*>(?:[^<]|<span><\/span>)*<\/button>\n?)+<\/div>\n<\/div>\n/,
    to: '',
    count: 1,
  },
  { from: /<button class="cat" data-cat="under10" data-i18n="under10">[^<]*<\/button>\n/, to: '', count: 1 },
  { from: '<button class="cat" data-cat="10gb" data-i18n="tenGb">10+ GB</button>\n', to: '', count: 1 },
  { from: '<button class="cat" data-cat="30days" data-i18n="thirtyDays">30 days</button>\n', to: '', count: 1 },
  {
    from:
      /<label class="sheet-field"><span data-final-i18n="price">[^<]*<\/span><select id="filterPrice">(?:<option[^>]*>[^<]*<\/option>)*<\/select><\/label>\n/,
    to: '',
    count: 1,
  },
  { from: '<option data-i18n="unlimited" value="999">Unlimited</option>', to: '', count: 1 },
  { from: '<option value="5G">5G</option>', to: '', count: 1 },
  // Superseded on the hub by the products edit above (the counter is already
  // empty and hidden there); kept so the artifact check still covers it.
  { from: '<p id="gridSub" style="margin:0">23 plans shown</p>', to: '<p id="gridSub" style="margin:0" hidden=""></p>', count: 1 },
  { from: '<button class="cat" data-cat="unlimited" data-i18n="unlimited">Unlimited</button>\n', to: '', count: 1 },
  { from: '<button class="cat" data-cat="5g">5G</button>', to: '', count: 1 },
  {
    from:
      '<div class="filter-toggle-grid">\n<label class="filter-toggle"><span><strong data-final-i18n="unlimitedOnly">Unlimited only</strong><small data-final-i18n="unlimitedOnlySub">Show plans with unlimited data.</small></span><span class="switch"><input id="filterUnlimited" type="checkbox"/><i></i></span></label>\n<label class="filter-toggle"><span><strong data-final-i18n="fiveGOnly">5G only</strong><small data-final-i18n="fiveGOnlySub">Show plans that include 5G.</small></span><span class="switch"><input id="filter5G" type="checkbox"/><i></i></span></label>\n</div>',
    to: '',
    count: 1,
  },
  // A-JK2: the plan drawer (#overlay) and the "not sold" modal (#modal) open
  // only from a sample plan card, and the filter sheet (#filterSheet, with its
  // Holafly / Maya / Airalo / Saily / Nomad provider checkboxes) only from the
  // #filterFab button; the hub renders neither (edits above), so this markup was
  // unreachable there. It is not rendered on the hub. Every runtime access to
  // the sheet is null-safe (getElementById(...)?. / querySelectorAll), the
  // drawer and modal are only touched from openPlan/buyNow (no card to call
  // them) and their load-time click handlers are guarded
  // (V41_RUNTIME_LITERAL_FIXES). These run after the sheet edits above, so the
  // sheet is matched by its delimiters; the lookaheads pin the exact end.
  {
    from: /<div class="overlay" id="overlay">\n<div class="drawer">\n[\s\S]*?<\/div>\n<\/div>\n<\/div>\n<div class="modal" id="modal">\n<div class="modalbox">\n[\s\S]*?\n<\/div>\n<\/div>\n(?=\n<div class="filter-backdrop" id="filterBackdrop"><\/div>\n)/,
    to: '',
    count: 1,
  },
  {
    from: /<div class="filter-backdrop" id="filterBackdrop"><\/div>\n<div aria-hidden="true" class="filter-sheet" id="filterSheet">\n[\s\S]*?\n<\/div>\n(?=<div class="scanner-backdrop" id="scannerBackdrop"><\/div>\n)/,
    to: '',
    count: 1,
  },
  // A-JK1: the trip card's hidden, never-updated caption advertised "10 GB eSIM".
  { from: '<p id="tripCardMeta">7 days \u00b7 \u20ac1,240 \u00b7 10 GB eSIM</p>\n', to: '', count: 1 },
];
const V41_HUB_FIVEG_HINT = '<small>Choose faster plans when possible.</small>';
// A-JK1: the trip card's stat row labels its data badge "eSIM" (a plan); on the
// hub it reads "mobile data" and the row is in the page's language
// (V41_RETIRED_HUB_COPY tripStats). The runtime only writes the <b> values.
export const V41_HUB_TRIP_STATS =
  '<span><b id="tripDaysBadge">7</b><small>days</small></span>\n<span><b id="tripBudgetBadge">\u20ac1,240</b><small>budget</small></span>\n<span><b id="tripDataBadge">10 GB</b><small>eSIM</small></span>';
// enhanceV41Markup names the dock card's data input "eSIM data" (V41_CONTROL_LABELS).
export const V41_HUB_CARD_DATA_LABEL = /(<input aria-label=")[^"]*(" id="cardData")/;
const hubTripStats = ({ days, budget, data }) =>
  V41_HUB_TRIP_STATS.replace('<small>days</small>', '<small>' + escapeHtml(days) + '</small>')
    .replace('<small>budget</small>', '<small>' + escapeHtml(budget) + '</small>')
    .replace('<small>eSIM</small>', '<small>' + escapeHtml(data) + '</small>');

// Applied after enhanceV41Markup, to the eSIM hub marketplace only. Keyed
// elements get the hub text in the page's language and lose their data-i18n /
// data-final-i18n attribute, so the runtime's translation pass leaves them alone.
export function applyRetiredHubCopy(markup, locale) {
  const copy = V41_RETIRED_HUB_COPY[locale] || V41_RETIRED_HUB_COPY.en;
  let out = V41_HUB_LITERAL_EDITS.reduce((acc, { from, to }) => acc.split(from).join(to), markup);
  out = out.split(V41_HUB_FIVEG_HINT).join('<small>' + escapeHtml(copy.fiveGHint) + '</small>');
  out = out.split(V41_HUB_TRIP_STATS).join(hubTripStats(copy.tripStats));
  // The dock card's data field keeps its accessible name in step with its label.
  out = out.replace(V41_HUB_CARD_DATA_LABEL, (_m, open, close) => open + escapeHtml(copy.keyed['data-i18n'].dataLabel) + close);
  for (const [attr, table] of Object.entries(copy.keyed)) {
    for (const [key, text] of Object.entries(table)) {
      const keyAttr = ' ' + attr + '="' + key + '"';
      out = out.replace(
        new RegExp('(<([a-z0-9]+)\\s[^>]*\\b' + attr + '="' + key + '"[^>]*>)[^<]*(</\\2>)', 'g'),
        (_m, open, _tag, close) => open.replace(keyAttr, '') + escapeHtml(text) + close
      );
    }
  }
  return out;
}

// The home page's sample cards (lib/content/v41-copy.js V41_SAMPLE_COPY). The provider
// carousel, the filter sheet's provider and price fields, the price chip, the price sort
// options and the drawer's price cell are not rendered; the counter is empty and hidden, as
// on the hub; one sentence above the grid says what the cards are. Applied after
// enhanceV41Markup to the home page only. The runtime's access to all of these is null-safe.
export const V41_HOME_SAMPLE_EDITS = [
  {
    from: /<div class="stories provider-carousel" id="stories">\n(?:<div class="story[^"]*" data-provider="[a-z]+"><div class="story-ring"><div class="story-core">[^<]*<\/div><\/div><span>[^<]*<\/span><\/div>\n)+<\/div>\n/,
    to: () => '',
  },
  { from: /<div class="provider-multi-block">\n[\s\S]*?<\/div>\n<\/div>\n(?=<div class="sheet-grid">)/, to: () => '' },
  { from: /<button class="cat" data-cat="under10"[^>]*>[^<]*<\/button>\n/, to: () => '' },
  { from: /<label class="sheet-field"><span data-final-i18n="price">[^<]*<\/span><select id="filterPrice">[\s\S]*?<\/select><\/label>\n/, to: () => '' },
  { from: /<option data-final-i18n="sortPriceAsc"[^>]*>[^<]*<\/option>\n<option data-final-i18n="sortPriceDesc"[^>]*>[^<]*<\/option>\n/, to: () => '' },
  { from: /<div class="detail"><span data-i18n="detailPrice">[^<]*<\/span><b id="dPrice"><\/b><\/div>\n/, to: () => '' },
  { from: /<p id="gridSub" style="margin:0">23 plans shown<\/p>/, to: () => '<p id="gridSub" style="margin:0" hidden=""></p>' },
  { from: /<div class="grid" id="grid"><\/div>/, to: (c) => '<p class="samples-note" data-i18n="samplesIntro">' + escapeHtml(c.i18n.samplesIntro) + '</p>\n<div class="grid" id="grid"></div>' },
];
export function applySampleCopy(markup, locale) {
  const copy = V41_SAMPLE_COPY[locale] || V41_SAMPLE_COPY.en;
  let out = V41_HOME_SAMPLE_EDITS.reduce((acc, { from, to }) => acc.replace(from, () => to(copy)), markup);
  for (const [attr, table] of [['data-i18n', copy.i18n], ['data-final-i18n', copy.final]]) {
    for (const [key, text] of Object.entries(table)) {
      out = out.replace(new RegExp('(<[a-z0-9]+[^>]* ' + attr + '="' + key + '"[^>]*>)[^<]*', 'g'), (_m, open) => open + escapeHtml(text));
    }
  }
  return out;
}

// Literal runtime fixes for the retired eSIM product, applied to the served
// runtime only. Each [from, to] pair must match the artifact exactly once
// (tests/esim-residual-purchase-copy.test.mjs fails closed if it stops matching).
// - buyNow() pushed the GA4 ecommerce events begin_checkout and checkout_intent.
//   Nothing is sold, so it pushes one neutral dataLayer event instead (see
//   lib/analytics.js EVENTS.esimArchiveInterest); select_plan is unchanged.
// - notifyMe() required an email and confirmed "You're on the list", a waiting
//   list for a launch, though nothing was stored. It no longer reads an email.
// - The "How it works" sheet is English in every language and promised a
//   secure checkout and an eSIM "delivered digitally in minutes"; step 2 told
//   visitors to pick the best option by price.
// The plan modal used to collect an email ("Enter an email address first.") and
// confirm a waiting list, while nothing was stored or sent. The email field is
// removed (server markup, below) and the confirmation says so plainly. Other
// switcher languages fall back to English, as for the copy overrides.
export const V41_NOTIFY_CONFIRM = {
  en: 'Thanks. No email is collected and nobody will contact you. No eSIM plans are sold.',
  de: 'Danke. Es wird keine E-Mail erfasst und niemand wird dich kontaktieren. Es werden keine eSIM-Tarife verkauft.',
  ro: 'Mulțumim. Nu colectăm niciun email și nimeni nu te va contacta. Nu se vând planuri eSIM.',
};
export const V41_EMAIL_INPUT = '<input id="email" placeholder="you@example.com"/>';
// Runtime test for the eSIM hub (V41_HUB_PLANS_MARKER), evaluated when called.
const V41_HUB_TEST = "document.querySelector('[data-v41-hub-plans]')";
// The hub's advisor result title in the switcher language (en otherwise), as
// for V41_NOTIFY_CONFIRM. Plain text from lib/content/v41-copy.js.
const V41_HUB_ESTIMATE_TITLE = Object.fromEntries(Object.entries(V41_RETIRED_HUB_COPY).map(([l, c]) => [l, c.estimateTitle]));
const V41_HUB_ESTIMATE_TITLE_EXPR =
  '(' + JSON.stringify(V41_HUB_ESTIMATE_TITLE) + '[currentLang]||' + JSON.stringify(V41_HUB_ESTIMATE_TITLE.en) + ')';
export const V41_RUNTIME_LITERAL_FIXES = [
  // The sample cards name no provider, show no price and rank nothing: the badge and the
  // drawer's subtitle say what the card is. enhanceV41RuntimeSource drops the matching
  // fields from the rows.
  ['function badge(i){return [t("bestValue"),t("popular"),t("largeData"),t("travellerPick"),t("premium"),t("topPick")][i%6]}', 'function badge(){return t("sampleLabel")}'],
  ['    <div class="provline"><span class="pdot" style="background:linear-gradient(145deg,${p.c1},${p.c2});--glow:${p.c1}66">${p.provider[0]}</span>${p.provider}</div>\n', ''],
  ['        <div class="price">${p.price}</div>\n', ''],
  ['<div class="card-provider">${p.provider}</div>', ''],
  ['<div class="card-price">${p.price}</div>', ''],
  ['dProvider.textContent=p.provider;', 'dProvider.textContent=t("sampleLabel");'],
  ['dPrice.textContent=p.price;', ''],
  ['provider:p.provider,', ''],
  ['provider:selected.provider,', ''],
  [',plan_price:p.price', ''],
  [',plan_price:selected.price', ''],
  ['function pnum(p){return parseFloat(p.price.replace("\u20ac",""))}', 'function pnum(){return 0}'],
  ['const popProvider={holafly:5,airalo:4,saily:3,nomad:2,maya:1};', 'const popProvider={};'],
  // The first draw used to start on one provider; it starts on all samples, as many as the
  // final render shows.
  ['providerFilter="holafly"', 'providerFilter="all"'],
  [' grid.innerHTML="";\n arr.forEach((p,i)=>{', ' grid.innerHTML="";\n arr.slice(0,8).forEach((p,i)=>{'],
  // The grid gives up its reserved space once it has been drawn (V41_ADDED_STYLES).
  ['grid.innerHTML="";', 'grid.innerHTML="";grid.dataset.drawn="1";'],
  ["grid.innerHTML='';", "grid.innerHTML='';grid.dataset.drawn='1';"],
  ['track("begin_checkout",x);track("checkout_intent",x);', 'track("esim_archive_interest",x);'],
  [
    'function notifyMe(){const e=email.value.trim();track("notify_signup",{destination:selected?selected.name.toLowerCase().replace(/\\s+/g,"-"):"",has_email:!!e});alert(e?"Thanks. You\'re on the list.":"Enter an email address first.")}',
    'function notifyMe(){track("notify_signup",{destination:selected?selected.name.toLowerCase().replace(/\\s+/g,"-"):"",has_email:false});alert(' + JSON.stringify(V41_NOTIFY_CONFIRM) + '[currentLang]||' + JSON.stringify(V41_NOTIFY_CONFIRM.en) + ')}',
  ],
  [
    '<p>Check data, validity, network type and price. Use filters, sorting and travel tools to pick the best option.</p>',
    '<p>See the sample data, validity and network type. Filters, sorting and travel tools narrow the list.</p>',
  ],
  ['<p>Buy your eSIM in three simple steps.</p>', '<p>The retired eSIM reference in three steps. No plans are sold.</p>'],
  [
    '<h4>Continue to checkout</h4><p>Tap View, review the package and continue to secure checkout. Your eSIM is delivered digitally in minutes.</p>',
    '<h4>Read the coverage notes</h4><p>Tap View to see a sample plan and its notes. No plans are sold and nothing is paid here.</p>',
  ],
  ['id="hiwGoPlans" type="button">View eSIM plans</button>', 'id="hiwGoPlans" type="button">View sample plans</button>'],
  // The eSIM hubs hide the plan counter (V41_HUB_LITERAL_EDITS); the runtime
  // leaves a hidden counter empty. The home page's counter is not hidden, so it
  // behaves as before.
  ['gridSub.textContent=`${arr.length} ${t("plansShown")}`;', 'if(!gridSub.hidden)gridSub.textContent=`${arr.length} ${t("plansShown")}`;'],
  // eSIM hub: the server renders no plan grid (V41_HUB_LITERAL_EDITS, section
  // marked data-v41-hub-plans). Both render functions then draw no plan cards;
  // the search box and the "Browse by destination" tiles filter the hub's
  // server-rendered destination directory by name instead (an exact English
  // plan name, as the tiles use, also matches the localized link by its flag;
  // the links themselves are never changed, only shown or hidden). The home page has no marker and
  // renders its plan grid as before.
  [
    'function render(){\n let arr=plans.filter(',
    'function v41HubFilter(q){const s=String(q||"").trim().toLowerCase();const f=s&&(plans.find(p=>p.name.toLowerCase()===s)||{}).flag;let n=0;document.querySelectorAll(".seo-directory-group").forEach(g=>{let k=0;g.querySelectorAll(".seo-link-card").forEach(a=>{const ok=!s||(a.querySelector("strong")||a).textContent.toLowerCase().includes(s)||(!!f&&a.querySelector(".seo-link-flag")?.textContent===f);a.style.display=ok?"":"none";if(ok)k++;});g.style.display=k?"":"none";n+=k;});empty.style.display=n?"none":"block";if(s){const to=n?document.querySelector(".seo-directory-group:not([style*=none])"):empty;if(to)to.scrollIntoView({behavior:"smooth",block:"start"});}}\nfunction render(){if(grid.closest("[data-v41-hub-plans]")){v41HubFilter(query);return;}\n let arr=plans.filter(',
  ],
  [
    'window.render=function(){\n    let arr=plans.map(',
    'window.render=function(){if(grid.closest(\'[data-v41-hub-plans]\')){v41HubFilter(query);return;}\n    let arr=plans.map(',
  ],
  // The how-it-works sheet's "View sample plans" button scrolled to the plan
  // grid; the hub has none, so the button is removed there (home unchanged).
  [
    "sheet.querySelector('#hiwGoPlans').addEventListener('click',function(){closeSheet(); document.getElementById('grid')?.scrollIntoView({behavior:'smooth', block:'start'});});",
    "const hiwGo=sheet.querySelector('#hiwGoPlans');if(hiwGo&&document.querySelector('[data-v41-hub-plans]'))hiwGo.remove();else hiwGo?.addEventListener('click',function(){closeSheet(); document.getElementById('grid')?.scrollIntoView({behavior:'smooth', block:'start'});});",
  ],
  // The hub's #destGrid is an empty hidden placeholder; no tiles are drawn there.
  ['if(!destGrid)return;', 'if(!destGrid||destGrid.hidden)return;'],
  // The hub has no sort select; Reset and the sort chip no longer assume one.
  [
    "else if(k==='sort'){window.sortMode='popular';document.getElementById('sortSelect').value='popular';}",
    "else if(k==='sort'){window.sortMode='popular';const ss=document.getElementById('sortSelect');if(ss)ss.value='popular';}",
  ],
  [
    "window.sortMode='popular';document.getElementById('sortSelect').value='popular';syncFilterForm();",
    "window.sortMode='popular';const ss=document.getElementById('sortSelect');if(ss)ss.value='popular';syncFilterForm();",
  ],
  // The data advisor estimates mobile data use from the visitor's own input. It reads no
  // sample plan and shows no provider or price.
  [
    "let cand=plans.filter(p=>!dest||p.name.toLowerCase()===dest.toLowerCase());if(!cand.length)cand=plans.slice();cand=cand.filter(p=>dataScore(p.data)>=gb && (!want5g||String(p.network).includes('5G'))).sort((a,b)=>parseFloat(a.price.replace('\u20ac',''))-parseFloat(b.price.replace('\u20ac','')));const best=cand[0];",
    '',
  ],
  ["<div><small>${t('detailPrice')||'Price'}</small><strong>${esc(best?.price||'\u2014')}</strong></div>", ''],
  ["gridSub.textContent=`${totalMatches} ${t('plansShown')}`;", "if(!gridSub.hidden)gridSub.textContent=`${totalMatches} ${t('plansShown')}`;"],
  ["box.innerHTML=`<h4>${t('recommendationTitle')}</h4>", 'box.innerHTML=`<h4>${' + V41_HUB_ESTIMATE_TITLE_EXPR + '}</h4>'],
  ["<strong>${esc(best?.name||dest||'\u2014')}</strong>", "<strong>${esc(dest||'\u2014')}</strong>"],
  ["<strong>${esc(best?.network||(want5g?'5G':'4G/5G'))}</strong>", "<strong>${esc(want5g?'5G':'4G/5G')}</strong>"],
  ["<div><small>${t('esimLabel')}</small><strong>${esc(best?.provider||'\u2014')}</strong></div>", ''],
  // The travel-tools dock (hidden by the artifact's CSS) has the same advisor title.
  ["el.innerHTML=`${t('recommendationTitle')}<strong>", 'el.innerHTML=`${' + V41_HUB_ESTIMATE_TITLE_EXPR + '}<strong>'],
  // On the hub its card canvas draws the data amount without "eSIM".
  ['\u00b7  ${data} eSIM`,70,640);', '\u00b7  ${data}${' + V41_HUB_TEST + "?'':' eSIM'}`,70,640);"],
  // A-JK2: the hub renders no plan drawer / modal; their load-time backdrop
  // click handlers skip a missing element (home unchanged).
  [
    'overlay.onclick=e=>{if(e.target===overlay)closePlan()};modal.onclick=e=>{if(e.target===modal)closeModal()};',
    'if(document.getElementById("overlay"))overlay.onclick=e=>{if(e.target===overlay)closePlan()};if(document.getElementById("modal"))modal.onclick=e=>{if(e.target===modal)closeModal()};',
  ],
];

// Runtime side of the same overrides. The V41 runtime rewrites every
// data-i18n element from its I18N table and every data-final-i18n element from
// FL on load and on language change, so both tables are patched in place. The
// in-page switcher offers every language in those tables, not only the served
// en/de/ro, so every language gets the override: its own translation where
// lib/content/v41-copy.js has one, the English wording otherwise. The I18N patch
// sits after the last script that adds languages to I18N.
const RUNTIME_I18N_ANCHOR = '\nfunction setLanguage(code){';
const RUNTIME_FINAL_ANCHOR = '\n  const F=(k)=>';
const runtimeTable = (part) =>
  JSON.stringify(Object.fromEntries(Object.entries(V41_RETIRED_COPY).map(([l, c]) => [l, { ...c[part], ...V41_SAMPLE_COPY[l][part] }])));
export const V41_RUNTIME_I18N_PATCH =
  '\n/* retired eSIM: no purchase-flow copy (lib/content/v41-copy.js) */\n' +
  ';(function(o){for(const l in I18N){Object.assign(I18N[l],o.en,o[l]||{});}})(' + runtimeTable('i18n') + ');';
export const V41_RUNTIME_FINAL_PATCH =
  '\n  /* retired eSIM: no purchase-flow copy (lib/content/v41-copy.js) */\n' +
  '  ;(function(o){for(const l in FL){for(const k in o.en){const i=FK.indexOf(k);if(i>=0)FL[l][i]=(o[l]&&o[l][k])||o.en[k];}}})(' + runtimeTable('final') + ');';

// The plan cards are generated by the original V41 runtime. Add browser loading
// hints to those generated images without rewriting the cards or their styling.
export function enhanceV41RuntimeSource(source) {
  return V41_RUNTIME_LITERAL_FIXES.reduce((out, [from, to]) => out.replace(from, () => to), source)
    // The sample rows are placeholders: no provider, no price.
    .replace(/"provider": "[^"]*", "providerKey": "[^"]*", /g, '')
    .replace(/, "price": "[^"]*"\}/g, '}')
    .replaceAll(
      '<img src="${p.img}" alt="${p.name}">',
      '<img src="${p.img}" alt="${p.name}" width="700" height="972" decoding="async" loading="${i === 0 ? \'eager\' : \'lazy\'}" fetchpriority="${i === 0 ? \'high\' : \'low\'}">'
    )
    .replace(
      'b.type="button";\n    b.dataset.lang=code;',
      'b.type="button";\n    b.setAttribute("role","menuitem");\n    b.dataset.lang=code;'
    )
    .replace(RUNTIME_I18N_ANCHOR, () => V41_RUNTIME_I18N_PATCH + RUNTIME_I18N_ANCHOR)
    .replace(RUNTIME_FINAL_ANCHOR, () => V41_RUNTIME_FINAL_PATCH + RUNTIME_FINAL_ANCHOR);
}

// Cache key for /v41.css and /v41-runtime.js. Both are served immutable for a
// year, so the key must change whenever the served bytes change, not only when
// the artifact does: it hashes the artifact, the stylesheet and the runtime exactly as served
// (after enhanceV41RuntimeSource). Hashing the artifact alone left the old
// runtime, with its purchase-flow tables, cached after the copy changed.
export function v41ServedVersion(transform = enhanceV41RuntimeSource) {
  return createHash('sha256')
    .update(V41_SOURCE)
    .update('\0')
    .update(V41_STYLES)
    .update('\0')
    .update(JSON.stringify(V41_INLINE_SCRIPTS.map(transform)))
    .digest('hex')
    .slice(0, 12);
}
export const V41_VERSION = v41ServedVersion();
