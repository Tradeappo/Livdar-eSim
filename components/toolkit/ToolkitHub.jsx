// The /en/toolkit/ hub, laid out as an app home screen: compact header with
// Walking Tour, title, search, one row into the LIVDAR app, then the tools as
// illustrated tiles by category. Every tile is a plain crawlable link; the
// search only hides tiles in the browser.
import JsonLd from '../JsonLd.jsx';
import LivdarLinks from './LivdarLinks.jsx';
import ToolCard from './ToolCard.jsx';
import ToolkitSearch from './ToolkitSearch.jsx';
import ToolkitHeader from './ToolkitHeader.jsx';
import ToolkitFooter from './ToolkitFooter.jsx';
import { TOOLKIT_BASE, TOOLS, CATEGORIES } from '../../lib/toolkit/registry.js';
import { hubJsonLd } from '../../lib/toolkit/schema.js';

export const HUB = {
  title: 'Free Travel, Relocation and Remote Work Tools | LIVDAR',
  description: 'Free calculators and planners from LIVDAR: Schengen days, long weekends, time zone overlap, packing lists, fuel costs, rent splits and more. No account.',
  h1: 'Free tools for travel, moving and remote work',
};

export default function ToolkitHub() {
  const crumbs = [{ name: 'LIVDAR', path: '/' }, { name: 'Tools', path: TOOLKIT_BASE }];
  return (
    <>
      <ToolkitHeader slug="hub" />
      <main className="tk tk-hub" id="main">
        <div className="wrap">
          <div className="tk-hub-head">
            <h1>{HUB.h1}</h1>
            <ToolkitSearch />
          </div>
          <LivdarLinks slug="hub" variant="quick" />
          {Object.entries(CATEGORIES).map(([key, label]) => {
            const tools = TOOLS.filter((t) => t.category === key);
            if (!tools.length) return null;
            return (
              <section className="tk-hub-group" data-tk-group={key} key={key} aria-labelledby={'tk-cat-' + key}>
                <h2 id={'tk-cat-' + key}>{label}</h2>
                <ul className="tk-tiles">
                  {tools.map((t) => <ToolCard key={t.slug} tool={t} />)}
                </ul>
              </section>
            );
          })}
        </div>
      </main>
      <ToolkitFooter slug="hub" />
      <JsonLd data={hubJsonLd(HUB, crumbs)} />
    </>
  );
}
