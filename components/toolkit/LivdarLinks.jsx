// Where the tools lead inside LIVDAR. Every app link goes to the public site
// and pushes internal_cta_click (see AppLink.jsx).
//
// variant="quick": one scrollable row of app sections, Walking Tour first
// (hub, under the search). Default: illustrated tiles under a tool.

import AppLink from './AppLink.jsx';
import Illustration from './illustrations.jsx';
import { APP_LINKS, APP_ORDER } from './catalog.js';

export default function LivdarLinks({ slug, keys = APP_ORDER, heading = 'Continue in LIVDAR', variant }) {
  const items = keys.map((k) => APP_LINKS[k]).filter(Boolean);
  if (!items.length) return null;
  if (variant === 'quick') {
    return (
      <nav className="tk-quick" aria-label="LIVDAR app">
        <ul>
          {items.map((l, i) => (
            <li key={l.path}>
              <AppLink slug={slug} path={l.path} label={l.label} className={i === 0 ? 'tk-chip tk-chip-main' : 'tk-chip'}>
                <Illustration name={l.art} size={26} uid={'q' + l.art} />
                <span>{l.label}</span>
              </AppLink>
            </li>
          ))}
        </ul>
      </nav>
    );
  }
  return (
    <section className="tk-livdar" aria-labelledby={'tk-livdar-' + slug}>
      <h2 id={'tk-livdar-' + slug}>{heading}</h2>
      <ul className="tk-app-tiles">
        {items.map((l) => (
          <li key={l.path}>
            <AppLink slug={slug} path={l.path} label={l.label} className="tk-app-tile">
              <Illustration name={l.art} size={44} uid={'t' + l.art} />
              <span><strong>{l.label}</strong><small>{l.line}</small></span>
            </AppLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
