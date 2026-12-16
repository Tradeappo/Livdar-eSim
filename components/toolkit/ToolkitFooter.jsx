// Compact footer for LIVDAR Tools pages only (/en/toolkit/...), without the
// legacy eSIM texts of the shared footer, which stays unchanged everywhere
// else. App and legal links go to the public site, also from a preview.

import AppLink from './AppLink.jsx';
import { appUrl } from './catalog.js';
import { routes } from '../../lib/routes.js';
import { TOOLKIT_BASE, TOOLKIT_LOCALE } from '../../lib/toolkit/registry.js';

export default function ToolkitFooter({ slug = 'hub' }) {
  return (
    <footer className="tk-footer">
      <div className="wrap tk-footer-in">
        <a className="tk-brand" href={appUrl('/')} aria-label="LIVDAR home">
          <span className="tk-brand-mark" aria-hidden="true" />
          <span>Livdar</span>
        </a>
        <nav className="tk-footer-nav" aria-label="Footer">
          <AppLink slug={slug} path="/walking-tour" label="Walking Tour">Walking Tour</AppLink>
          <AppLink slug={slug} path="/discover" label="Explore cities">Explore cities</AppLink>
          <a href={TOOLKIT_BASE}>Free tools</a>
          <a href={appUrl(routes.privacy(TOOLKIT_LOCALE))}>Privacy</a>
          <a href={appUrl(routes.cookies(TOOLKIT_LOCALE))}>Cookies</a>
        </nav>
      </div>
    </footer>
  );
}
