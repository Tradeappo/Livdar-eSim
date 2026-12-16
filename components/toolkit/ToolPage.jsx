// Server-rendered page for one LIVDAR tool, app first: a compact title with
// the tool's illustration and one sentence, then the tool itself, then the
// way into LIVDAR. Everything a search engine or answer engine needs (the
// direct answer, worked examples computed by the same code as the tool, the
// method, the limits, the FAQ and the sources) follows in accordions, closed
// by default but in the HTML for readers and crawlers alike.

import JsonLd from '../JsonLd.jsx';
import LivdarLinks from './LivdarLinks.jsx';
import ToolIsland from './ToolIsland.jsx';
import ToolCard from './ToolCard.jsx';
import ToolkitHeader from './ToolkitHeader.jsx';
import ToolkitFooter from './ToolkitFooter.jsx';
import Illustration from './illustrations.jsx';
import { TOOL_UI, APP_LINKS } from './catalog.js';
import { TOOLKIT_BASE, toolPath, getTool, REVIEWED } from '../../lib/toolkit/registry.js';
import { examplesFor } from '../../lib/toolkit/examples.js';
import { toolPageJsonLd } from '../../lib/toolkit/schema.js';
import { formatDate } from '../../lib/toolkit/dates.js';

function Fold({ id, title, children }) {
  return (
    <details className="tk-fold">
      <summary><h2 id={id}>{title}</h2></summary>
      <div className="tk-fold-body">{children}</div>
    </details>
  );
}

// Walking Tour leads every tool's app links; the tool's own picks follow.
function appKeysFor(tool) {
  const own = tool.livdar.filter((k) => APP_LINKS[k]);
  const keys = ['walkingTour', ...own.filter((k) => k !== 'walkingTour')];
  for (const k of ['discover', 'neighbourhoods', 'move']) if (keys.length < 4 && !keys.includes(k)) keys.push(k);
  return keys.slice(0, 4);
}

export default function ToolPage({ slug }) {
  const tool = getTool(slug);
  const ui = TOOL_UI[slug] || {};
  const examples = examplesFor(tool);
  const path = toolPath(slug);
  const crumbs = [
    { name: 'LIVDAR', path: '/' },
    { name: 'Tools', path: TOOLKIT_BASE },
    { name: tool.name, path },
  ];
  const related = tool.related.map(getTool).filter(Boolean);

  return (
    <>
      <ToolkitHeader slug={slug} />
      <main className="tk tk-page" id="main" style={{ '--tc': ui.color }}>
        <div className="wrap">
          <a className="tk-back" href={TOOLKIT_BASE}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            All tools
          </a>
          <header className="tk-hero">
            <span className="tk-hero-art"><Illustration name={slug} size={68} uid={'h' + slug} /></span>
            <div>
              <h1>{tool.h1}</h1>
              <p className="tk-intro">{ui.intro || tool.answer}</p>
            </div>
          </header>

          <section className="tk-app" aria-label={tool.name}>
            <ToolIsland slug={slug} />
          </section>

          <LivdarLinks slug={slug} keys={appKeysFor(tool)} />

          <div className="tk-folds">
            <Fold id="tk-answer" title="The short answer">
              <p>{tool.answer}</p>
              <p>{tool.lead}</p>
            </Fold>
            {examples.length ? (
              <Fold id="tk-examples" title="Worked examples">
                <div className="tk-examples">
                  {examples.map((ex) => (
                    <article key={ex.id} className="tk-example">
                      <h3>{ex.title}</h3>
                      <p><strong>Input.</strong> {ex.input}</p>
                      <p><strong>Result.</strong> {ex.result}</p>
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
            </Fold>
            <Fold id="tk-faq" title="Questions">
              <div className="tk-faq">
                {tool.faq.map((f, i) => (
                  <details key={i}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </Fold>
            <Fold id="tk-sources" title="Sources and review">
              {tool.sources.length ? (
                <ul className="tk-sources">
                  {tool.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener" target="_blank">{s.name}</a></li>)}
                </ul>
              ) : (
                <p>This tool uses no outside data: it is arithmetic on the values you enter, done as described under How it works.</p>
              )}
              <p>{tool.data}</p>
              <p className="tk-reviewed">Rules and sources checked on <time dateTime={REVIEWED}>{formatDate(REVIEWED)}</time>.</p>
            </Fold>
          </div>

          {related.length ? (
            <section className="tk-related" aria-labelledby="tk-related">
              <h2 id="tk-related">Related tools</h2>
              <ul className="tk-tiles">
                {related.map((r) => <ToolCard key={r.slug} tool={r} uid={'r' + r.slug} />)}
              </ul>
            </section>
          ) : null}
        </div>
      </main>
      <ToolkitFooter slug={slug} />
      <JsonLd data={toolPageJsonLd(tool, crumbs)} />
    </>
  );
}
