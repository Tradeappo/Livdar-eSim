// The /en/toolkit/ hub: every tool, grouped, as plain crawlable links, with a
// client-side search over the same cards.
import Header from '../Header.jsx';
import JsonLd from '../JsonLd.jsx';
import LivdarLinks from './LivdarLinks.jsx';
import ToolIcon from './icons.jsx';
import ToolCard from './ToolCard.jsx';
import ToolkitSearch from './ToolkitSearch.jsx';
import ToolkitFooter from './ToolkitFooter.jsx';
import { CATEGORY_UI } from './catalog.js';
import { TOOLKIT_BASE, TOOLKIT_LOCALE, TOOLS, CATEGORIES, LIVDAR } from '../../lib/toolkit/registry.js';
import { hubJsonLd } from '../../lib/toolkit/schema.js';

export const HUB = {
  title: 'Free Travel, Relocation and Remote Work Tools | LIVDAR',
  description: 'Free calculators and planners from LIVDAR: Schengen days, long weekends, time zone overlap, packing lists, fuel costs, rent splits and more. No account.',
  h1: 'Free tools for travel, moving and remote work',
};

export default function ToolkitHub() {
  const crumbs = [{ name: 'LIVDAR', path: '/' }, { name: 'Tools', path: TOOLKIT_BASE }];
  const atlasTools = ['colCompare', 'movingCost', 'rentAfford', 'travelBudget'].map((k) => LIVDAR[k]);
  return (
    <>
      <Header locale={TOOLKIT_LOCALE} />
      <main className="tk tk-hub" id="main">
        <div className="wrap">
          <nav className="tk-crumbs" aria-label="Breadcrumb">
            <ol><li><a href="/">LIVDAR</a></li><li><span aria-current="page">Tools</span></li></ol>
          </nav>
          <header className="tk-hub-head">
            <h1>{HUB.h1}</h1>
            <p className="tk-hub-lead">Quick calculators and planners. Free, no account.</p>
            <ToolkitSearch />
          </header>
          {Object.entries(CATEGORIES).map(([key, label]) => {
            const list = TOOLS.filter((t) => t.category === key);
            if (!list.length) return null;
            return (
              <section className="tk-hub-group" data-tk-group={key} key={key} aria-labelledby={'tk-cat-' + key} style={{ '--tc': CATEGORY_UI[key]?.color }}>
                <div className="tk-hub-group-head">
                  <span className="tk-hub-group-icon"><ToolIcon name={key} size={16} strokeWidth={2} /></span>
                  <h2 id={'tk-cat-' + key}>{label}</h2>
                  <span className="tk-hub-count">{list.length}</span>
                </div>
                <ul className="tk-grid-cards">
                  {list.map((t) => <ToolCard key={t.slug} tool={t} />)}
                </ul>
              </section>
            );
          })}
          <LivdarLinks slug="hub" links={atlasTools} heading="More calculators in the LIVDAR Atlas" variant="compact" />
        </div>
      </main>
      <ToolkitFooter />
      <JsonLd data={hubJsonLd(HUB, crumbs)} />
    </>
  );
}
