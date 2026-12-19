// Footer of the LIVDAR Tools pages, as in the approved design: one quiet row
// of links. App and legal links go to the public site, also from a preview.

import AppLink from './AppLink.jsx';
import { appUrl } from './catalog.js';
import { routes } from '../../lib/routes.js';
import { TOOLKIT_BASE, TOOLKIT_LOCALE } from '../../lib/toolkit/registry.js';
import { chrome } from '../../lib/tools-engine/i18n/chrome.js';
import { getLocale } from '../../lib/i18n.js';
import { consentStrings } from '../../lib/content/ui.js';
import { CONSENT_OPEN_HASH } from '../../lib/analytics.js';

export default function ToolkitFooter({ slug = 'hub', lang = 'en', pagePath }) {
  const c = chrome(lang);
  // Legal pages exist in the live site languages only; elsewhere the English ones.
  const legal = getLocale(lang)?.live ? lang : TOOLKIT_LOCALE;
  const hub = lang === 'en' ? TOOLKIT_BASE : `/${lang}/toolkit/`;
  return (
    <footer className="tk-footer">
      <nav aria-label={c.footer}>
        <AppLink slug={slug} pagePath={pagePath} path="/walking-tour" label="Walking Tour">{c.quick.walkingTour[0]}</AppLink>
        <AppLink slug={slug} pagePath={pagePath} path="/discover" label="Explore">{c.footerExplore}</AppLink>
        <a href={hub}>{c.allTools}</a>
        <a href={appUrl(routes.privacy(legal))}>{c.privacy}</a>
        <a href={appUrl(routes.cookies(legal))}>{c.cookies}</a>
        {/* Reopens the consent choice (ConsentBanner listens for #cookie-settings). */}
        <a href={CONSENT_OPEN_HASH} data-consent-open="">{consentStrings(lang).consentTitle}</a>
      </nav>
    </footer>
  );
}
