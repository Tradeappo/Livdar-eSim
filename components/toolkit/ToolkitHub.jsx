// The /en/toolkit/ hub, as in the approved design: top bar, title with the
// hero illustration, the two cards into the LIVDAR app, "Find a tool", then
// the tools as illustrated cards by group, the footer and the app's own
// bottom navigation. Every card is a plain crawlable link; the search only
// hides cards in the browser.
import JsonLd from '../JsonLd.jsx';
import ToolCard from './ToolCard.jsx';
import ToolkitSearch from './ToolkitSearch.jsx';
import ToolkitHeader from './ToolkitHeader.jsx';
import ToolkitFooter from './ToolkitFooter.jsx';
import QuickLinks from './QuickLinks.jsx';
import AppDock from './AppDock.jsx';
import { HUB_GROUPS, ART } from './catalog.js';
import { TOOLKIT_BASE, getTool } from '../../lib/toolkit/registry.js';
import { hubJsonLd } from '../../lib/toolkit/schema.js';

export const HUB = {
  title: 'Free Travel, Relocation and Remote Work Tools | LIVDAR',
  description: 'Free calculators and planners from LIVDAR: Schengen days, long weekends, time zone overlap, packing lists, fuel costs, rent splits and more. No account.',
  h1: 'Free tools for travel, moving and remote work',
};

function Group({ g }) {
  return (
    <section className={'tk-group tk-group-' + g.layout} data-tk-group={g.key} aria-labelledby={'tk-cat-' + g.key}>
      <h2 id={'tk-cat-' + g.key}>{g.label}</h2>
      <ul className="tk-cards">
        {g.tools.map(getTool).filter(Boolean).map((t) => <ToolCard key={t.slug} tool={t} />)}
      </ul>
    </section>
  );
}

export default function ToolkitHub() {
  const crumbs = [{ name: 'LIVDAR', path: '/' }, { name: 'Tools', path: TOOLKIT_BASE }];
  const lower = HUB_GROUPS.filter((g) => g.layout === 'lower');
  return (
    <>
      <main className="tk tk-hub" id="main">
        <ToolkitHeader slug="hub" />
        <section className="tk-hero">
          <div>
            <h1>{HUB.h1}</h1>
            <p>Travel, relocate and explore with LIVDAR.</p>
          </div>
          <img className="tk-art" src={ART.hero.src} width={ART.hero.w} height={ART.hero.h} alt="" fetchPriority="high" decoding="async" />
        </section>
        <QuickLinks slug="hub" eager />
        <ToolkitSearch />
        <div className="tk-catalog">
          {HUB_GROUPS.filter((g) => g.layout !== 'lower').map((g) => <Group key={g.key} g={g} />)}
          <div className="tk-lower" data-tk-pair>
            {lower.map((g) => <Group key={g.key} g={g} />)}
          </div>
        </div>
        <ToolkitFooter slug="hub" />
      </main>
      <AppDock slug="hub" />
      <JsonLd data={hubJsonLd(HUB, crumbs)} />
    </>
  );
}
