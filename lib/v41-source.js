import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { V41_RETIRED_COPY } from './content/v41-copy.js';
import { TOOLKIT_BASE, TOOLKIT_LOCALE } from './toolkit/registry.js';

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
export const V41_STYLES = V41_ORPHAN_STYLE_RULES.reduce((out, rule) => out.replace(rule, ''), V41_RAW_STYLES);
export const V41_INLINE_SCRIPTS = [...V41_SOURCE.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
export const V41_MARKUP = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
export const V41_FOOTER = V41_MARKUP.match(/<footer class="footer-card" id="guides">[\s\S]*?<\/footer>/i)?.[0] || '';
export const V41_MARKETPLACE_MARKUP = V41_FOOTER ? V41_MARKUP.replace(V41_FOOTER, '') : V41_MARKUP;

// The V41 footer's Explore column ends with the Regions link. LIVDAR Tools are
// published in one language only (lib/toolkit/registry.js), so the hub link is
// appended to that column only in that locale; every other locale gets the
// footer unchanged and never a link to a toolkit route that does not exist.
// The label matches the site footer (components/Footer.jsx).
const V41_FOOTER_EXPLORE_END = /(<a data-i18n="navRegions" href="[^"]*">[^<]*<\/a>)(<\/div>)/;
export function addV41FooterToolkitLink(footerMarkup, locale) {
  if (locale !== TOOLKIT_LOCALE) return footerMarkup;
  return footerMarkup.replace(V41_FOOTER_EXPLORE_END, `$1<a href="${TOOLKIT_BASE}">Free tools</a>$2`);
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
export const V41_RUNTIME_LITERAL_FIXES = [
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
  JSON.stringify(Object.fromEntries(Object.entries(V41_RETIRED_COPY).map(([l, c]) => [l, c[part] || {}])));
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
