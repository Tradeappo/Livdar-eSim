// The two pastel cards of the approved design that lead into the LIVDAR app:
// Walking Tour and Explore Cities. Used on the hub and under every tool.
import AppLink from './AppLink.jsx';
import { QUICK_LINKS, ART } from './catalog.js';
import { chrome } from '../../lib/tools-engine/i18n/chrome.js';

export default function QuickLinks({ slug = 'hub', eager = false, lang = 'en', pagePath, exclude = [] }) {
  const c = chrome(lang);
  return (
    <div className="tk-quick">
      {QUICK_LINKS.filter((q) => !exclude.includes(q.key)).map((q) => {
        const art = ART[q.art];
        return (
          <AppLink key={q.key} slug={slug} pagePath={pagePath} path={q.path} label={q.label} className={'tk-quick-card tk-quick-' + q.key}>
            <img className="tk-art" src={art.src} width={art.w} height={art.h} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
            <span className="tk-copy"><strong>{c.quick[q.key][0]}</strong><small>{c.quick[q.key][1]}</small></span>
          </AppLink>
        );
      })}
    </div>
  );
}
