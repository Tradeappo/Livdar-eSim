'use client';

// Where a tool leads inside LIVDAR. Plain links to routes that exist, each
// click pushed as internal_cta_click (an ordinary event, not a key event) with
// the tool and the destination, so a report can tell which tool sends readers
// into the product.

import { pushEvent, EVENTS } from '../../lib/analytics.js';

export default function LivdarLinks({ slug, links, heading = 'Continue in LIVDAR' }) {
  if (!links || !links.length) return null;
  return (
    <section className="tk-livdar" aria-labelledby={'tk-livdar-' + slug}>
      <h2 id={'tk-livdar-' + slug}>{heading}</h2>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              onClick={() => pushEvent(EVENTS.internalCtaClick, { tool_id: slug, surface: 'toolkit', cta_target: l.href, cta_label: l.label, page_path: '/en/toolkit/' + slug + '/' })}
            >
              <strong>{l.label}</strong>
              <span>{l.note}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
