// Footer for LIVDAR Tools pages only (/en/toolkit/...). Same classes and the
// same product and legal links as the shared English footer, without the
// legacy eSIM link and note, which do not belong on the tools. The shared
// components/Footer.jsx is unchanged for every other page.
import { routes, WALKING_TOUR_PATH } from '../../lib/routes.js';
import { TOOLKIT_LOCALE } from '../../lib/toolkit/registry.js';

export default function ToolkitFooter() {
  const locale = TOOLKIT_LOCALE;
  return (
    <footer className="site-footer tk-footer">
      <div className="wrap">
        <div className="footer-cols">
          <div>
            <a className="brand" href="/">
              <span className="brand-mark" aria-hidden="true" />
              <span>Livdar</span>
            </a>
            <p className="footer-note tk-footer-tagline">Urban Life OS: Walking Tour, Atlas, travel and relocation.</p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><a href={WALKING_TOUR_PATH}>Walking Tour</a></li>
              <li><a href={'/' + locale + '/atlas/'}>Atlas</a></li>
              <li><a href="/en/toolkit/">Free tools</a></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li><a href={routes.privacy(locale)}>Privacy</a></li>
              <li><a href={routes.cookies(locale)}>Cookies</a></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
