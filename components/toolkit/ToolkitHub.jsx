// The /en/toolkit/ hub, as in the approved design: top bar, title with the
// hero illustration, the two cards into the LIVDAR app, "Find a tool", then
// the tools as illustrated cards by group, the footer and the app's own
// bottom navigation. Every card is a plain crawlable link; the search only
// hides cards in the browser.
import JsonLd from '../JsonLd.jsx';
import ToolCard from './ToolCard.jsx';
import LanguageLinks from './LanguageLinks.jsx';
import ToolkitSearch from './ToolkitSearch.jsx';
import ToolkitHeader from './ToolkitHeader.jsx';
import ToolkitFooter from './ToolkitFooter.jsx';
import QuickLinks from './QuickLinks.jsx';
import AppDock from './AppDock.jsx';
import { HUB_GROUPS, ART } from './catalog.js';
import { TOOLKIT_BASE } from '../../lib/toolkit/registry.js';
import { hubTool } from '../../lib/tools-engine/hub.js';
import { hubVersionLinks } from '../../lib/tools-engine/i18n/index.js';
import { hubJsonLd } from '../../lib/toolkit/schema.js';

export const HUB = {
  title: 'Free Travel, Relocation and Remote Work Tools | LIVDAR',
  description: 'Free calculators and planners from LIVDAR: Schengen days, long weekends, time zone overlap, packing lists, fuel costs, rent splits and more. No account.',
  h1: 'Free tools for travel, moving and remote work',
};

const toolsOf = (slugs) => slugs.map((slug) => hubTool(slug)).filter(Boolean);

// A subgroup: a small heading and its cards, three across (two on a phone).
function Sub({ sub }) {
  const tools = toolsOf(sub.tools);
  if (!tools.length) return null;
  return (
    <div className="tk-sub tk-group-three" data-tk-sub>
      <h3>{sub.label}</h3>
      <ul className="tk-cards">{tools.map((t) => <ToolCard key={t.slug} tool={t} />)}</ul>
    </div>
  );
}

// A group with no tool routed in this build (a group of tools still held)
// is left out whole, heading included.
function Group({ g, withSubs = true }) {
  const tools = toolsOf(g.tools);
  const subs = withSubs ? (g.subgroups || []).filter((sub) => toolsOf(sub.tools).length) : [];
  if (!tools.length && !subs.length) return null;
  return (
    <section className={'tk-group tk-group-' + g.layout} data-tk-group={g.key} aria-labelledby={'tk-cat-' + g.key}>
      <h2 id={'tk-cat-' + g.key}>{g.label}</h2>
      {tools.length ? (
        <ul className="tk-cards">
          {tools.map((t) => <ToolCard key={t.slug} tool={t} />)}
        </ul>
      ) : null}
      {subs.map((sub) => <Sub key={sub.key} sub={sub} />)}
    </section>
  );
}

// The subgroups of the paired lower groups (transport, remote work) follow
// the pair, so the approved two-column pair keeps its shape.
function PairSubs({ g }) {
  const subs = (g.subgroups || []).filter((sub) => toolsOf(sub.tools).length);
  if (!subs.length) return null;
  return (
    <section className="tk-group tk-group-subs" data-tk-group={g.key + '-more'} aria-labelledby={'tk-cat-' + g.key + '-more'}>
      <h2 id={'tk-cat-' + g.key + '-more'}>{g.label}: more tools</h2>
      {subs.map((sub) => <Sub key={sub.key} sub={sub} />)}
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
          {HUB_GROUPS.filter((g) => g.layout !== 'lower' && !g.tail).map((g) => <Group key={g.key} g={g} />)}
          <div className="tk-lower" data-tk-pair>
            {lower.map((g) => <Group key={g.key} g={g} withSubs={false} />)}
          </div>
          {lower.map((g) => <PairSubs key={g.key} g={g} />)}
          {HUB_GROUPS.filter((g) => g.tail).map((g) => <Group key={g.key} g={g} />)}
        </div>
        <LanguageLinks label="Languages" links={hubVersionLinks(TOOLKIT_BASE)} />
        <ToolkitFooter slug="hub" />
      </main>
      <AppDock slug="hub" />
      <JsonLd data={hubJsonLd(HUB, crumbs)} />
    </>
  );
}
