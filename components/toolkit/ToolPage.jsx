// Server-rendered page for one LIVDAR tool, in the approved Toolkit design:
// top bar, a compact title with the tool's illustration and one sentence, the
// tool itself, the two cards into the LIVDAR app, and the app's own bottom
// navigation. Everything a search engine or answer engine needs (the
// direct answer, worked examples computed by the same code as the tool, the
// method, the limits, the FAQ and the sources) follows in accordions, closed
// by default but in the HTML for readers and crawlers alike.

import JsonLd from '../JsonLd.jsx';
import QuickLinks from './QuickLinks.jsx';
import ContinueButtons from './ContinueButtons.jsx';
import { CTA_BY_SLUG } from '../../lib/tools-engine/ctas.js';
import AppDock from './AppDock.jsx';
import ToolIsland from './ToolIsland.jsx';
import ToolCard from './ToolCard.jsx';
import LanguageLinks from './LanguageLinks.jsx';
import ToolkitHeader from './ToolkitHeader.jsx';
import ToolkitFooter from './ToolkitFooter.jsx';
import { TOOL_UI } from './catalog.js';
import { toolArt } from '../../lib/toolkit/art.js';
import { TOOLKIT_BASE, toolPath, getTool, REVIEWED } from '../../lib/toolkit/registry.js';
import { examplesFor } from '../../lib/toolkit/examples.js';
import { toolPageJsonLd, registryToolPage } from '../../lib/toolkit/schema.js';
import { toolVersionLinks } from '../../lib/tools-engine/i18n/index.js';
import { formatDate } from '../../lib/toolkit/dates.js';

function Fold({ id, title, children }) {
  return (
    <details className="tk-fold">
      <summary><h2 id={id}>{title}</h2></summary>
      <div className="tk-fold-body">{children}</div>
    </details>
  );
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
  const art = toolArt(slug);

  return (
    <>
      <main className="tk tk-page" id="main" style={{ '--tc': ui.color }}>
        <ToolkitHeader slug={slug} />
        <div>
          <a className="tk-back" href={TOOLKIT_BASE}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            All tools
          </a>
          <header className="tk-tool-hero">
            {art ? <img className="tk-art" src={art.src} width={art.w} height={art.h} alt="" fetchPriority="high" decoding="async" /> : null}
            <div>
              <h1>{tool.h1}</h1>
              <p className="tk-intro">{ui.intro || tool.answer}</p>
            </div>
          </header>

          <section className="tk-app" data-clarity-mask="true" aria-label={tool.name}>
            <ToolIsland slug={slug} />
          </section>

          <section className="tk-continue" aria-labelledby="tk-continue">
            <h2 id="tk-continue">Continue in LIVDAR</h2>
            <ContinueButtons slug={slug} />
            <QuickLinks slug={slug} exclude={CTA_BY_SLUG[slug]} />
          </section>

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
                    <summary><h3>{f.q}</h3></summary>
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

          <LanguageLinks label="Languages" links={toolVersionLinks(slug, path)} />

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
      <JsonLd data={toolPageJsonLd(registryToolPage(tool), crumbs)} />
    </>
  );
}
