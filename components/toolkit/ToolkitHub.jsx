// The /en/toolkit/ hub: every tool, grouped, as plain crawlable links.
import Header from '../Header.jsx';
import Footer from '../Footer.jsx';
import JsonLd from '../JsonLd.jsx';
import LivdarLinks from './LivdarLinks.jsx';
import ToolIcon from './icons.jsx';
import { TOOLKIT_BASE, TOOLKIT_LOCALE, TOOLS, CATEGORIES, LIVDAR, toolPath } from '../../lib/toolkit/registry.js';
import { hubJsonLd } from '../../lib/toolkit/schema.js';

export const HUB = {
  title: 'Free Travel, Relocation and Remote Work Tools | LIVDAR',
  description: 'Free calculators and planners from LIVDAR: Schengen days, long weekends, time zone overlap, packing lists, fuel costs, rent splits and more. No account.',
  h1: 'Free tools for travel, moving and remote work',
};

// Hub card copy only: one short line per tool so the grid scans fast on a
// phone. Tool pages, metadata and JSON-LD keep the full registry text.
const BLURB = {
  'schengen-calculator': 'Count your 90/180 days and see when you have to leave.',
  'long-weekend-planner': 'Turn a few days of leave into the longest breaks.',
  'time-zone-overlap-calculator': 'Find the working hours your time zones share.',
  'packing-list-generator': 'A checklist from trip length, weather and laundry.',
  'where-to-go-by-weather': 'Cities with the weather you want, in any month.',
  'road-trip-fuel-cost-calculator': 'Trip fuel cost with official EU fuel prices.',
  'trip-expense-splitter': 'Who owes whom, settled in the fewest payments.',
  'rent-split-calculator': 'Fair shares by room size, or an even split.',
  'commute-cost-calculator': 'Compare two commutes by yearly cost and time.',
  'moving-checklist-generator': 'A dated moving plan, built back from moving day.',
};
const CATEGORY_NOTE = {
  travel: 'Plan where, when and for how much.',
  relocation: 'Moving, rent and the daily commute.',
  work: 'Working across borders and time zones.',
};

export default function ToolkitHub() {
  const crumbs = [{ name: 'LIVDAR', path: '/' }, { name: 'Tools', path: TOOLKIT_BASE }];
  const atlasTools = ['colCompare', 'movingCost', 'rentAfford', 'travelBudget'].map((k) => LIVDAR[k]);
  return (
    <>
      <Header locale={TOOLKIT_LOCALE} />
      <main className="tk" id="main">
        <div className="wrap">
          <nav className="tk-crumbs" aria-label="Breadcrumb">
            <ol><li><a href="/">LIVDAR</a></li><li><span aria-current="page">Tools</span></li></ol>
          </nav>
          <header className="tk-head tk-hub-head">
            <p className="tk-hub-badge"><span aria-hidden="true" />{TOOLS.length} free tools · No sign-up · Runs on your device</p>
            <h1>{HUB.h1}</h1>
            <p className="tk-hub-lead">Focused calculators and planners built on published rules and open data. Each tool shows its method and sources.</p>
            <nav className="tk-hub-jump" aria-label="Tool categories">
              {Object.entries(CATEGORIES).map(([key, label]) => {
                const n = TOOLS.filter((t) => t.category === key).length;
                return n ? <a key={key} href={'#tk-cat-' + key} data-cat={key}><ToolIcon name={key} size={16} />{label}<span>{n}</span></a> : null;
              })}
            </nav>
          </header>
          {Object.entries(CATEGORIES).map(([key, label]) => {
            const list = TOOLS.filter((t) => t.category === key);
            if (!list.length) return null;
            return (
              <section className="tk-hub-group" data-cat={key} key={key} aria-labelledby={'tk-cat-' + key}>
                <div className="tk-hub-group-head">
                  <span className="tk-hub-group-icon"><ToolIcon name={key} size={18} /></span>
                  <div>
                    <h2 id={'tk-cat-' + key}>{label}</h2>
                    <p>{CATEGORY_NOTE[key]}</p>
                  </div>
                  <span className="tk-hub-count">{list.length} {list.length === 1 ? 'tool' : 'tools'}</span>
                </div>
                <ul className="tk-hub-grid">
                  {list.map((t) => (
                    <li key={t.slug}>
                      <a className="tk-hub-card" href={toolPath(t.slug)}>
                        <span className="tk-hub-icon"><ToolIcon name={t.slug} /></span>
                        <span className="tk-hub-text">
                          <strong>{t.name}</strong>
                          <span>{BLURB[t.slug] || t.description}</span>
                        </span>
                        <span className="tk-hub-cta" aria-hidden="true">Open tool<ToolIcon name="arrow" size={15} /></span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          <LivdarLinks slug="hub" links={atlasTools} heading="More calculators in the LIVDAR Atlas" variant="compact" />
        </div>
      </main>
      <Footer locale={TOOLKIT_LOCALE} />
      <JsonLd data={hubJsonLd(HUB, crumbs)} />
    </>
  );
}
