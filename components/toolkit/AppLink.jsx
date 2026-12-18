'use client';

// A link from LIVDAR Tools into the LIVDAR app. The href is the public site
// (https://livdar.com/...), also on a preview. Each click is pushed as
// internal_cta_click with the same fields as before; cta_target stays the
// route path, so reports keep comparing like with like. `slug` is the page
// the click comes from: 'hub' or the tool's slug.

import { pushEvent, EVENTS } from '../../lib/analytics.js';
import { appUrl } from './catalog.js';

export default function AppLink({ slug, path, label, className, children, ariaLabel, pagePath }) {
  return (
    <a
      className={className}
      href={appUrl(path)}
      aria-label={ariaLabel}
      onClick={() => pushEvent(EVENTS.internalCtaClick, { tool_id: slug, surface: 'toolkit', cta_target: path, cta_label: label, page_path: pagePath || (slug === 'hub' ? '/en/toolkit/' : '/en/toolkit/' + slug + '/') })}
    >
      {children}
    </a>
  );
}
