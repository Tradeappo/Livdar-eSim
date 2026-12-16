'use client';

// Where a tool leads inside LIVDAR. Plain links to routes that exist, each
// click pushed as internal_cta_click (an ordinary event, not a key event) with
// the tool and the destination, so a report can tell which tool sends readers
// into the product.

import { pushEvent, EVENTS } from '../../lib/analytics.js';
import ToolIcon from './icons.jsx';

// variant="compact" (the hub) shows the links as small secondary chips;
// the default card list on tool pages is unchanged. Events are the same.
export default function LivdarLinks({ slug, links, heading = 'Continue in LIVDAR', variant }) {
  const compact = variant === 'compact';
  if (!links || !links.length) return null;
  return (
    <section className={compact ? 'tk-livdar tk-livdar-compact' : 'tk-livdar'} aria-labelledby={'tk-livdar-' + slug}>
      <h2 id={'tk-livdar-' + slug}>{heading}</h2>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              onClick={() => pushEvent(EVENTS.internalCtaClick, { tool_id: slug, surface: 'toolkit', cta_target: l.href, cta_label: l.label, page_path: '/en/toolkit/' + slug + '/' })}
            >
              {compact ? <ToolIcon name="atlas" size={16} /> : null}
              <strong>{l.label}</strong>
              {compact ? <ToolIcon name="arrow" size={14} /> : <span>{l.note}</span>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
