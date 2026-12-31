import Script from 'next/script';
import { routes } from '../lib/routes.js';
import {
  V41_DARK_VERSION,
  V41_FOOTER,
  V41_FOOTER_LEGACY_KEY,
  V41_MARKETPLACE_MARKUP,
  V41_VERSION,
  addV41FooterAtlasLink,
  addV41FooterConsentLink,
  addV41FooterToolkitLink,
  applyRetiredHubCopy,
  depromoteV41Footer,
  enhanceV41Markup,
} from '../lib/v41-source.js';
import { languagesServed } from '../lib/atlas/serve-pages.js';
import { consentStrings, ui } from '../lib/content/ui.js';
import { CONSENT_OPEN_HASH } from '../lib/analytics.js';

// Exact pinned file and its SRI hash. The hash was computed from dist/jsQR.js in the
// npm tarball jsqr@1.4.0 (registry integrity sha512-dxLob7q6...) and is byte-identical
// to the jsDelivr copy. Changing the version requires recomputing the hash.
export const JSQR_SRC = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
export const JSQR_INTEGRITY = 'sha384-b5Ya4Bq3qCyz39m2ISh+4DxjAIljdeFwK/BsXLuj9gugaNwAcj/ia15fxNZL9Nlx';

const V41_PRIMARY_IMAGE = 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=86';

// The supplied V41 file is the visual source of truth. It is intentionally
// read and rendered directly instead of being translated into another design
// system. That preserves its exact markup, CSS cascade, responsive rules,
// images, section order and browser behaviour.
const atlasLink = (locale) =>
  (languagesServed().includes(locale) ? `<a href="/${locale}/atlas/">Atlas</a>` : '');

function localize(markup, locale) {
  return enhanceV41Markup(markup, locale)
    .replace('<html lang="en">', `<html lang="${locale}">`)
    .replace('<a data-i18n="allDestinations" href="#">', `<a data-i18n="allDestinations" href="${routes.esimHub(locale)}">`)
    .replace('<a data-i18n="footerPlans" href="#">', `<a data-i18n="footerPlans" href="${routes.esimHub(locale)}">`)
    // The footer's one quiet legacy link to the retired eSIM hub (lib/v41-source.js
    // depromoteV41Footer). The marketplace markup has no such anchor, so this is a no-op there.
    .replace(
      `<a data-i18n="${V41_FOOTER_LEGACY_KEY}" data-legacy="esim" href="#">`,
      `<a data-i18n="${V41_FOOTER_LEGACY_KEY}" data-legacy="esim" href="${routes.esimHub(locale)}">`
    )
    // The Atlas link only where the Atlas publishes in this language. ro publishes the eSIM
    // site and no Atlas pages, so this injected a link to a 404 into the V41 nav on /ro/ and
    // /ro/esim/. The Footer component learned the same lesson twice already; this markup is
    // a third place that had to learn it.
    .replace('<a data-i18n="navDestinations" href="#">', `${atlasLink(locale)}<a data-i18n="navDestinations" href="${routes.esimHub(locale)}#destinations">`)

    .replace('<a data-i18n="navRegions" href="#">', `<a data-i18n="navRegions" href="${routes.regionsHub(locale)}">`)
    .replace('<a data-i18n="navHow" href="#">', `<a data-i18n="navHow" href="${routes.guide(locale, 'how-esim-works')}">`)
    .replace('<a data-i18n="compatibility" href="#">', `<a data-i18n="compatibility" href="${routes.compatibility(locale)}">`)
    .replace('<a data-i18n="navGuides" href="#">', `<a data-i18n="navGuides" href="${routes.guidesHub(locale)}">`)
    .replace('<a data-i18n="privacy" href="#">', `<a data-i18n="privacy" href="${routes.privacy(locale)}">`)
    .replace('<a data-i18n="cookies" href="#">', `<a href="${routes.legalNotice(locale)}">${ui(locale).legalNotice}</a><a data-i18n="cookies" href="${routes.cookies(locale)}">`);
}

// The footer the locale home pages and the eSIM hubs actually render. It is the V41
// artifact's own footer, not components/Footer.jsx, which is why the site-wide eSIM
// de-promotion had to be applied to it here as well: depromoteV41Footer takes out the
// "Livdar eSIM" brand lockup and the Shop column, leaves one quiet legacy link to the hub,
// and localize() then gives that link its locale's hub URL. Atlas and the LIVDAR Tools hub
// are appended only where those surfaces exist in this language. The cookie choice link
// is appended everywhere (lib/v41-source.js addV41FooterConsentLink).
export function v41Footer(locale) {
  const footer = localize(depromoteV41Footer(V41_FOOTER), locale);
  const linked = addV41FooterToolkitLink(addV41FooterAtlasLink(footer, locale, languagesServed()), locale);
  return addV41FooterConsentLink(linked, consentStrings(locale).consentTitle, CONSENT_OPEN_HASH);
}

// `hub` is the eSIM hub (/{locale}/esim/): the same marketplace without its
// plan-shopping wording (lib/v41-source.js applyRetiredHubCopy). The home page
// renders without it and is unchanged.
export default function V41Marketplace({ locale, h1, hub = false, children }) {
  const marketplace = localize(V41_MARKETPLACE_MARKUP, locale);
  return (
    <>
      <link rel="stylesheet" href={`/v41.css?v=${V41_VERSION}`} />
      <link rel="stylesheet" href={`/v41-dark.css?v=${V41_DARK_VERSION}`} media="(prefers-color-scheme: dark)" />
      <link rel="preload" as="image" href={V41_PRIMARY_IMAGE} fetchPriority="high" />
      <main id="main">
        <h1 className="sr-only">{h1}</h1>
        <div className="v41-marketplace" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: hub ? applyRetiredHubCopy(marketplace, locale) : marketplace }} />
        {children}
      </main>
      {V41_FOOTER ? <div className="v41-marketplace v41-marketplace-footer" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: v41Footer(locale) }} /> : null}
      {/* jsQR is the V41 scanner's decoding fallback (window.jsQR) where BarcodeDetector
          is unavailable (Safari, Firefox). It is a third-party script on an origin that
          shares storage with the app, so it is pinned with Subresource Integrity: a changed
          or tampered CDN file is refused by the browser instead of executed. */}
      <Script
        src={JSQR_SRC}
        integrity={JSQR_INTEGRITY}
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      <Script id={`v41-runtime-${locale}`} src={`/v41-runtime.js?v=${V41_VERSION}`} data-locale={locale} strategy="afterInteractive" />
    </>
  );
}
