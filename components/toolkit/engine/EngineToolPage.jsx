// Page for one engine tool, in the approved Toolkit layout: top bar, title
// and one sentence, the tool, the two cards into LIVDAR, the folds with the
// answer, worked examples, method, limits and sources, related tools, the
// footer and the app's bottom navigation.
//
// No illustration: the approved 3D set covers the ten published tools only,
// and the identity is not to be extended without an approved asset. A tool
// that is not approved shows a small preview banner and is noindex.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import JsonLd from '../../JsonLd.jsx';
import QuickLinks from '../QuickLinks.jsx';
import AppDock from '../AppDock.jsx';
import AppLink from '../AppLink.jsx';
import ToolCard from '../ToolCard.jsx';
import ToolkitHeader from '../ToolkitHeader.jsx';
import ToolkitFooter from '../ToolkitFooter.jsx';
import EngineIsland from './EngineIsland.jsx';
import { TOOLKIT_BASE, getTool, toolPath } from '../../../lib/toolkit/registry.js';
import { engineToolBySlug, ENGINE_TOOLKIT_REVIEWED } from '../../../lib/tools-engine/tools.js';
import { isRoutedEngineSlug } from '../../../lib/tools-engine/routing.js';
import { exampleResults } from '../../../lib/tools-engine/examples.js';
import { placeIndex } from '../../../lib/tools-engine/places.js';
import { toolSchema, siteNodes } from '../../../lib/toolkit/schema.js';
import { breadcrumbSchema } from '../../../lib/seo.js';
import { formatDate } from '../../../lib/toolkit/dates.js';

const CTA = {
  pulse: { path: '/#pulse', label: 'Open Pulse', line: 'What is happening in your city now.' },
  areas: { path: '/#areas', label: 'Explore Areas', line: 'Neighbourhoods and what they are like to live in.' },
  work: { path: '/#work', label: 'Find work in LIVDAR', line: 'Live job listings by city.' },
  stay: { path: '/#stay', label: 'Find a stay', line: 'Places to stay, by neighbourhood.' },
  move: { path: '/#move', label: 'Plan getting around', line: 'Airports, rail and metro, with line status.' },
  walkingTour: { path: '/walking-tour', label: 'Watch walking tours', line: 'Street-level video of the cities in LIVDAR.' },
};

let placesCache = null;
function places() {
  if (!placesCache) placesCache = placeIndex(JSON.parse(readFileSync(path.join(process.cwd(), 'public/toolkit/data/places.json'), 'utf8')));
  return placesCache;
}

function Fold({ id, title, children }) {
  return (
    <details className="tk-fold">
      <summary><h2 id={id}>{title}</h2></summary>
      <div className="tk-fold-body">{children}</div>
    </details>
  );
}

export default function EngineToolPage({ slug }) {
  const tool = engineToolBySlug(slug);
  const examples = exampleResults(tool, tool.needsPlaces ? places() : null).filter((e) => e.ok);
  const pagePath = toolPath(slug);
  const crumbs = [{ name: 'LIVDAR', path: '/' }, { name: 'Tools', path: TOOLKIT_BASE }, { name: tool.name, path: pagePath }];
  const related = (tool.related || []).map((s) => getTool(s) || (isRoutedEngineSlug(s) ? engineToolBySlug(s) : null)).filter(Boolean);
  const cta = CTA[tool.cta];
  const preview = tool.status !== 'APPROVED';

  return (
    <>
      <main className="tk tk-page tk-engine-page" id="main">
        <ToolkitHeader slug={slug} />
        <div>
          <a className="tk-back" href={TOOLKIT_BASE}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            All tools
          </a>
          {preview ? (
            <p className="tk-preview-banner" role="note">
              Preview: {tool.status === 'BLOCKED' ? 'blocked, not for publication' : 'awaiting approval'}. Not indexed and not listed.
            </p>
          ) : null}
          <header className="tk-tool-hero">
            <div>
              <h1>{tool.h1}</h1>
              <p className="tk-intro">{tool.intro}</p>
            </div>
          </header>

          <section className="tk-app" aria-label={tool.name}>
            <EngineIsland slug={slug} />
          </section>

          <section className="tk-continue" aria-labelledby="tk-continue">
            <h2 id="tk-continue">Continue in LIVDAR</h2>
            {cta ? (
              <p className="tk-engine-cta">
                <AppLink slug={slug} path={cta.path} label={cta.label} className="tk-btn">{cta.label}</AppLink>
                <span className="tk-hint">{cta.line}</span>
              </p>
            ) : null}
            <QuickLinks slug={slug} />
          </section>

          <div className="tk-folds">
            <Fold id="tk-answer" title="The short answer">
              <p>{tool.answer}</p>
            </Fold>
            {examples.length ? (
              <Fold id="tk-examples" title="Worked examples">
                <div className="tk-examples">
                  {examples.map((ex) => (
                    <article key={ex.id} className="tk-example">
                      <h3>{ex.title}</h3>
                      <p><strong>Input.</strong> {ex.inputText}</p>
                      <p><strong>Result.</strong> {ex.resultText}</p>
                    </article>
                  ))}
                </div>
              </Fold>
            ) : null}
            <Fold id="tk-method" title="How it works">
              <ol className="tk-prose-list">{tool.method.map((m, i) => <li key={i}>{m}</li>)}</ol>
            </Fold>
            <Fold id="tk-limits" title="Limits and assumptions">
              <ul className="tk-prose-list">{tool.limits.map((m, i) => <li key={i}>{m}</li>)}</ul>
              {tool.blocked ? <p><strong>Why this is not published.</strong> {tool.blocked}</p> : null}
            </Fold>
            <Fold id="tk-sources" title="Sources and review">
              {tool.sources.length ? (
                <ul className="tk-sources">
                  {tool.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener" target="_blank">{s.name}</a></li>)}
                </ul>
              ) : (
                <p>This tool uses no outside data: it is arithmetic on the values you enter, done as described under How it works.</p>
              )}
              <p className="tk-reviewed">Method checked on <time dateTime={ENGINE_TOOLKIT_REVIEWED}>{formatDate(ENGINE_TOOLKIT_REVIEWED)}</time>.</p>
            </Fold>
          </div>

          {related.length ? (
            <section className="tk-related" aria-labelledby="tk-related">
              <h2 id="tk-related">Related tools</h2>
              <ul className="tk-cards">
                {related.map((r) => <ToolCard key={r.slug} tool={r} />)}
              </ul>
            </section>
          ) : null}
        </div>
        <ToolkitFooter slug={slug} />
      </main>
      <AppDock slug={slug} />
      <JsonLd data={[toolSchema(tool), breadcrumbSchema(crumbs), ...siteNodes()]} />
    </>
  );
}
