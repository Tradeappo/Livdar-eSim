// The /en/toolkit/ hub, as in the approved design: top bar, title with the
// hero illustration, the two cards into the LIVDAR app, "Find a tool", then
// the tools as illustrated cards by group, the footer and the app's own
// bottom navigation. Every card is a plain crawlable link; the search only
// hides cards in the browser. Below the curated groups, "More tools" lists
// every other tool of this build by topic (A to Z, with its illustration), behind a
// row of topic links, so no published tool is reachable only through links
// from other tools.
import JsonLd from '../JsonLd.jsx';
import ToolCard, { ToolArt } from './ToolCard.jsx';
import LanguageLinks from './LanguageLinks.jsx';
import ToolkitSearch from './ToolkitSearch.jsx';
import ToolkitHeader from './ToolkitHeader.jsx';
import ToolkitFooter from './ToolkitFooter.jsx';
import QuickLinks from './QuickLinks.jsx';
import AppDock from './AppDock.jsx';
import { HUB_GROUPS, ART } from './catalog.js';
import { TOOLKIT_BASE } from '../../lib/toolkit/registry.js';
import { hubTool } from '../../lib/tools-engine/hub.js';
import { PAGE_TOOLS } from '../../lib/tools-engine/tools.js';
import { toolTopic } from '../../lib/toolkit/topics.js';
import { toolPath } from '../../lib/toolkit/registry.js';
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

// Topics of "More tools", in reading order (lib/toolkit/topics.js).
const MORE_TOPICS = [
  ['travel', 'Travel'], ['relocation', 'Living & relocation'], ['transport', 'Transport'], ['work', 'Work & pay'],
  ['time', 'Time & dates'], ['finance', 'Money & finance'], ['build', 'Home & DIY'], ['leisure', 'Food, shopping & fun'],
  ['health', 'Health, pets & sport'], ['units', 'Unit converters'], ['math', 'Maths & statistics'],
  ['science', 'Science & engineering'], ['tech', 'Tech & data'],
];

function moreTools() {
  const curated = new Set(HUB_GROUPS.flatMap((g) => [...g.tools, ...(g.subgroups || []).flatMap((sub) => sub.tools)]));
  const tools = PAGE_TOOLS.filter((t) => !curated.has(t.slug)).map((t) => hubTool(t.slug)).filter(Boolean);
  return MORE_TOPICS.map(([key, label]) => ({
    key, label,
    tools: tools.filter((t) => toolTopic(t) === key).sort((a, b) => a.name.localeCompare(b.name, 'en')),
  })).filter((g) => g.tools.length);
}

function MoreTools() {
  const groups = moreTools();
  if (!groups.length) return null;
  return (
    <section className="tk-group tk-more-tools" data-tk-group="more" aria-labelledby="tk-cat-more">
      <h2 id="tk-cat-more">More tools</h2>
      <nav className="tk-topic-chips" aria-label="Tool topics">
        {groups.map((g) => <a key={g.key} href={'#tk-more-' + g.key}>{g.label} <span>{g.tools.length}</span></a>)}
      </nav>
      {groups.map((g) => (
        <div key={g.key} className="tk-sub" data-tk-sub>
          <h3 id={'tk-more-' + g.key}>{g.label}</h3>
          <ul className="tk-mini-cards">
            {g.tools.map((t) => (
              <li key={t.slug} data-tk-search={[t.name, t.line || ''].join(' ')}>
                <a className="tk-mini-card" href={toolPath(t.slug)}>
                  <ToolArt slug={t.slug} />
                  <span><strong>{t.name}</strong><small>{t.line}</small></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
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
          <MoreTools />
        </div>
        <LanguageLinks label="Languages" links={hubVersionLinks(TOOLKIT_BASE)} />
        <ToolkitFooter slug="hub" />
      </main>
      <AppDock slug="hub" />
      <JsonLd data={hubJsonLd(HUB, crumbs)} />
    </>
  );
}
