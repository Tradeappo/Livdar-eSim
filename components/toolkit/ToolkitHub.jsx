// The /en/toolkit/ hub: every tool, grouped, as plain crawlable links.
import Header from '../Header.jsx';
import Footer from '../Footer.jsx';
import JsonLd from '../JsonLd.jsx';
import LivdarLinks from './LivdarLinks.jsx';
import { TOOLKIT_BASE, TOOLKIT_LOCALE, TOOLS, CATEGORIES, LIVDAR, toolPath } from '../../lib/toolkit/registry.js';
import { breadcrumbSchema, collectionPageSchema } from '../../lib/seo.js';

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
      <main className="tk" id="main">
        <div className="wrap">
          <nav className="tk-crumbs" aria-label="Breadcrumb">
            <ol><li><a href="/">LIVDAR</a></li><li><span aria-current="page">Tools</span></li></ol>
          </nav>
          <header className="tk-head">
            <p className="tk-kicker">Free, no account, runs in your browser</p>
            <h1>{HUB.h1}</h1>
            <p className="tk-lead">Ten small tools that answer one question each. Every result is worked out on your device from published rules and open data, and every page explains the method, the limits and the sources.</p>
          </header>
          {Object.entries(CATEGORIES).map(([key, label]) => {
            const list = TOOLS.filter((t) => t.category === key);
            if (!list.length) return null;
            return (
              <section className="tk-section" key={key} aria-labelledby={'tk-cat-' + key}>
                <h2 id={'tk-cat-' + key}>{label}</h2>
                <ul className="tk-cards">
                  {list.map((t) => <li key={t.slug}><a href={toolPath(t.slug)}><strong>{t.name}</strong><span>{t.description}</span></a></li>)}
                </ul>
              </section>
            );
          })}
          <LivdarLinks slug="hub" links={atlasTools} heading="More calculators in the LIVDAR Atlas" />
        </div>
      </main>
      <Footer locale={TOOLKIT_LOCALE} />
      <JsonLd data={[
        collectionPageSchema({ name: HUB.title, description: HUB.description, path: TOOLKIT_BASE, locale: TOOLKIT_LOCALE, items: TOOLS.map((t) => ({ name: t.name, path: toolPath(t.slug) })) }),
        breadcrumbSchema(crumbs),
      ]} />
    </>
  );
}
