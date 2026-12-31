import { englishNotices } from '../lib/content/ui.js';
import { ui, legalContent } from '../lib/content/index.js';
import { routes, WALKING_TOUR_PATH } from '../lib/routes.js';
import { isPublished } from '../lib/markets.js';
import { languagesServed } from '../lib/atlas/serve-pages.js';
import { consentStrings } from '../lib/content/ui.js';
import { CONSENT_OPEN_HASH } from '../lib/analytics.js';
import { toolkitHubLabel, toolkitHubPath } from '../lib/toolkit/registry.js';

// Every link here is conditional on the surface existing in this locale, and that rule was
// learned twice. First from /privacy/ and /cookies/, linked unconditionally, which put two
// links to a 404 on all eighty five pages. Then from the eSIM columns and the Atlas link:
// seven locales publish Atlas pages and no eSIM market, so this footer pointed at /es/,
// /es/esim/, /es/regiones/, /es/guias/, /es/guias/how-esim-works/, /es/guias/esim-vs-roaming/
// and /es/compatibilidad/ from all 328 Atlas pages in those languages, every one a 307; and
// ro publishes the eSIM site and no Atlas pages, so the Atlas link was a 404 on all 32 of
// them. Those are 2,656 link instances a crawler had to follow to learn nothing.
//
// The eSIM product is retired, so the footer no longer promotes it: no "eSIM" brand suffix,
// no destination count, no eSIM product or guide columns. The eSIM pages stay published (no
// delete, noindex or redirect) and are reached from ONE quiet legacy link to the eSIM hub,
// shown only where the eSIM site exists in this language, so they are not orphaned.
export default function Footer({ locale }) {
  const notices = englishNotices(locale);
  const t = ui(locale);
  const esim = isPublished(locale);
  const atlas = languagesServed().includes(locale);
  const root = esim ? routes.home(locale) : atlas ? '/' + locale + '/atlas/' : null;
  const hasLegal = !!(legalContent(locale, 'privacy') || legalContent(locale, 'cookies'));
  const cookieChoice = <a href={CONSENT_OPEN_HASH} data-consent-open="">{consentStrings(locale).consentTitle}</a>;

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-cols">
          <div>
            {root ? (
              <a className="brand" href={root}>
                <span className="brand-mark" aria-hidden="true" />
                <span>Livdar</span>
              </a>
            ) : (
              <span className="brand">
                <span className="brand-mark" aria-hidden="true" />
                <span>Livdar</span>
              </span>
            )}
            {esim ? (
              <p className="footer-note" style={{ marginTop: 12 }}>
                <a href={routes.esimHub(locale)} data-legacy="esim">{t.legacyEsim}</a>
              </p>
            ) : null}
            {!hasLegal ? <p className="footer-note" style={{ marginTop: 12 }}>{cookieChoice}</p> : null}
          </div>
          <div>
            <h2>{t.footerProduct}</h2>
            <ul>
              <li><a href={WALKING_TOUR_PATH}>Walking Tour</a></li>
              {atlas ? <li><a href={'/' + locale + '/atlas/'}>Atlas</a></li> : null}
              {/* The Toolkit hub of this language, where one is published (lib/toolkit/registry.js). */}
              <li><a href={toolkitHubPath(locale)}>{toolkitHubLabel(locale)}</a></li>
            </ul>
          </div>
          {/* A language with Atlas pages and no notices of its own links the English ones. */}
          {notices ? (
            <div>
              <h2>{notices.title}</h2>
              <ul>
                <li><a href={routes.privacy('en')} hrefLang="en">{notices.privacy}</a></li>
                <li><a href={routes.legalNotice('en')} hrefLang="en">{notices.notice}</a></li>
                <li><a href={routes.cookies('en')} hrefLang="en">{notices.cookies}</a></li>
              </ul>
            </div>
          ) : null}
          {/* Linked only where the page exists. The footer used to point at
              /privacy/ and /cookies/ unconditionally, which put two links to a
              404 on all eighty five pages. The cookie choice link is on every page
              (ConsentBanner listens for #cookie-settings), so withdrawing consent is
              as easy as giving it; without a legal column it sits under the brand,
              so a language without legal pages gets no English column heading. */}
          {hasLegal ? (
            <div>
              <h2>{t.footerLegal}</h2>
              <ul>
                {legalContent(locale, 'privacy') ? (
                  <>
                    <li><a href={routes.privacy(locale)}>{t.privacy}</a></li>
                    <li><a href={routes.legalNotice(locale)}>{t.legalNotice}</a></li>
                  </>
                ) : null}
                {legalContent(locale, 'cookies') ? (
                  <li><a href={routes.cookies(locale)}>{t.cookies}</a></li>
                ) : null}
                <li>{cookieChoice}</li>
              </ul>
            </div>
          ) : null}
        </div>
        <p className="footer-note">
          LIVDAR is an Urban Life OS: Atlas, Travel, Relocation, Walking Tour and Pulse. The eSIM
          pages are a retired legacy reference: nothing is on sale and nothing on this site takes
          payment. Coverage notes describe the networks that operate in each country, not the
          coverage of any particular plan.
        </p>
      </div>
    </footer>
  );
}
