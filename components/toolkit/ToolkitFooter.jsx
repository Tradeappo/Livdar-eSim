// Footer of the LIVDAR Tools pages, as in the approved design: one quiet row
// of links. App and legal links go to the public site, also from a preview.

import AppLink from './AppLink.jsx';
import { appUrl } from './catalog.js';
import { routes } from '../../lib/routes.js';
import { TOOLKIT_BASE, TOOLKIT_LOCALE } from '../../lib/toolkit/registry.js';

export default function ToolkitFooter({ slug = 'hub' }) {
  return (
    <footer className="tk-footer">
      <nav aria-label="Footer">
        <AppLink slug={slug} path="/walking-tour" label="Walking Tour">Walking Tour</AppLink>
        <AppLink slug={slug} path="/discover" label="Explore">Explore</AppLink>
        <a href={TOOLKIT_BASE}>All tools</a>
        <a href={appUrl(routes.privacy(TOOLKIT_LOCALE))}>Privacy</a>
        <a href={appUrl(routes.cookies(TOOLKIT_LOCALE))}>Cookies</a>
      </nav>
    </footer>
  );
}
