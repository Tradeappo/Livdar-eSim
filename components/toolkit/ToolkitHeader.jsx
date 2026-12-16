// Compact header for LIVDAR Tools pages only: the LIVDAR mark (to the public
// home page) and Walking Tour, one tap away on every tool. No Atlas link: the
// Atlas index is not part of the toolkit navigation.

import AppLink from './AppLink.jsx';
import { appUrl } from './catalog.js';

export default function ToolkitHeader({ slug = 'hub' }) {
  return (
    <header className="tk-header">
      <div className="wrap tk-header-in">
        <a className="tk-brand" href={appUrl('/')} aria-label="LIVDAR home">
          <span className="tk-brand-mark" aria-hidden="true" />
          <span>Livdar</span>
        </a>
        <AppLink slug={slug} path="/walking-tour" label="Walking Tour" className="tk-header-cta">
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg>
          <span>Walking Tour</span>
        </AppLink>
      </div>
    </header>
  );
}
