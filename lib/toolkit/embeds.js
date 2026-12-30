// Embeddable Toolkit tools: /en/toolkit/embed/<slug>/, a page that holds only
// the tool, for other sites to show in an iframe.
//
// Rules (docs/seo-microtools/EMBEDS.md):
//   - Only published (APPROVED, routed in production) engine tools of low risk.
//     No regulated, health, finance or legal tool: a third party page cannot
//     carry their limits and review dates.
//   - The embed page is noindex, follow; its canonical is the tool page.
//     It is not in any sitemap and no Toolkit page links to it.
//   - No analytics, no consent banner and no cookie in the embed: the layout's
//     loaders read a first party consent cookie that a framed page on another
//     site does not see, and the embed script below hides the banner.
//   - Every embed shows a visible credit link to the tool page, and the snippet
//     adds one plain link under the iframe. The embedding site may change or
//     remove it; embedding is never conditional on the link (Google spam
//     policies, widget links).
//   - Framing is allowed only on /en/toolkit/embed/*: scripts/finops/export-toolkit.mjs
//     writes the _headers rule. Every other page keeps X-Frame-Options SAMEORIGIN.
import { TOOLKIT_BASE, toolPath } from './registry.js';
import { SITE_URL } from '../routes.js';

export const EMBED_SEGMENT = 'embed';
export const EMBED_BASE = `${TOOLKIT_BASE}${EMBED_SEGMENT}/`;

// First set, chosen for relevance to LIVDAR (travel, moving, work abroad) and
// low risk. Not ranked by any metric; the test checks each one is published.
export const EMBED_SLUGS = [
  'time-zone-converter',
  'jet-lag-calculator',
  'flight-distance-calculator',
  'flight-arrival-time-calculator',
  'days-between-dates-calculator',
  'daylight-saving-time-dates',
  'tip-calculator',
  'currency-exchange-cost-calculator',
  'shoe-size-converter',
  'clothing-size-converter',
  'rent-increase-calculator',
  'fuel-range-calculator',
];

// Frame height of each embed: the page measured at a 340 px wide frame (the
// tallest layout) on 22.12.2026, plus a margin. The page scrolls if it grows.
// Daylight saving dates and jet lag were measured again on 26.12.2026 from London, New York
// and Cairo: the first opens on the visitor's own zone, and a zone that changes its
// clocks lists five years of changes (1711 px at 340); UTC lists none (652 px).
// Tip, currency exchange cost and rent increase were raised on 28.12.2026: long amounts wrap.
// Flight distance and fuel range were raised on 30.12.2026: the consolidated branch's forms made them taller (973 and 665 px at 340).
// What the heights cover and leave out: docs/seo-microtools/EMBEDS.md, "Frame height".
export const EMBED_HEIGHT = 640;
export const EMBED_HEIGHTS = {
  'time-zone-converter': 860,
  'jet-lag-calculator': 1620,
  'flight-distance-calculator': 1000,
  'flight-arrival-time-calculator': 940,
  'days-between-dates-calculator': 600,
  'daylight-saving-time-dates': 1740,
  'tip-calculator': 840,
  'currency-exchange-cost-calculator': 900,
  'shoe-size-converter': 960,
  'clothing-size-converter': 1600,
  'rent-increase-calculator': 900,
  'fuel-range-calculator': 700,
};

// A snippet has one fixed height, but the content is much shorter in a wide text
// column and taller in a sidebar. These are the heights the gallery suggests for the
// two cases, measured on 28.12.2026 (and again on 30.12.2026, after the forms of the
// consolidated branch, which made seven of them taller) on a page of another origin: `wide` at frames of 640 to
// 720 px, `narrow` at 260 to 320 px, the tallest state found over every select
// option and amounts up to 25,000,000, plus a margin. Left out, so they can scroll in the
// frame: an opened "More options" panel and amounts above 25,000,000.
export const EMBED_FIT = {
  'time-zone-converter': { wide: 720, narrow: 960 },
  'jet-lag-calculator': { wide: 1080, narrow: 2080 },
  'flight-distance-calculator': { wide: 940, narrow: 1220 },
  'flight-arrival-time-calculator': { wide: 760, narrow: 1060 },
  'days-between-dates-calculator': { wide: 480, narrow: 740 },
  'daylight-saving-time-dates': { wide: 1040, narrow: 2000 },
  'tip-calculator': { wide: 740, narrow: 940 },
  'currency-exchange-cost-calculator': { wide: 700, narrow: 980 },
  'shoe-size-converter': { wide: 760, narrow: 1160 },
  'clothing-size-converter': { wide: 1300, narrow: 1840 },
  'rent-increase-calculator': { wide: 740, narrow: 960 },
  'fuel-range-calculator': { wide: 520, narrow: 780 },
};

// The frame may run its scripts and open the credit link in a new tab; it cannot
// navigate the host page, submit forms, open dialogs or use device features.
export const EMBED_SANDBOX = 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox';

export const isEmbedSlug = (slug) => EMBED_SLUGS.includes(slug);
export const embedPath = (slug) => `${EMBED_BASE}${slug}/`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The HTML a site owner pastes. One iframe, one plain link to the tool page.
export function embedSnippet(slug, name) {
  const src = SITE_URL + embedPath(slug);
  const href = SITE_URL + toolPath(slug);
  return [
    `<iframe src="${src}" title="${esc(name)}" width="100%" height="${EMBED_HEIGHTS[slug] || EMBED_HEIGHT}" style="border:0;max-width:720px" loading="lazy" sandbox="${EMBED_SANDBOX}"></iframe>`,
    `<p>${esc(name)} by <a href="${href}">LIVDAR</a></p>`,
  ].join('\n');
}

// Runs inline at the top of the embed body, before the consent banner is
// parsed: marks the document as an embed (CSS hides the banner, the app dock
// and the header) and opens every link in a new tab instead of inside the frame.
export const EMBED_BOOT = [
  'var h=document.documentElement;h.setAttribute("data-embed","");h.removeAttribute("data-consent");',
  'document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");',
  'if(a&&a.getAttribute("href").charAt(0)!=="#"){a.target="_blank";a.rel="noopener";}},true);',
].join('');
