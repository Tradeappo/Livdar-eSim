// Server-rendered page for one LIVDAR tool. Everything a search engine or an
// answer engine needs is in the HTML: the H1, a direct answer, worked examples
// computed by the same code as the tool, the method, the limits, the sources
// and the FAQ. The interactive part is a client island in the middle.

import Header from '../Header.jsx';
import JsonLd from '../JsonLd.jsx';
import LivdarLinks from './LivdarLinks.jsx';
import ToolIsland from './ToolIsland.jsx';
import ToolIcon from './icons.jsx';
import ToolCard from './ToolCard.jsx';
import ToolkitFooter from './ToolkitFooter.jsx';
import { TOOL_UI } from './catalog.js';
import { TOOLKIT_BASE, TOOLKIT_LOCALE, toolPath, getTool, LIVDAR, CATEGORIES, REVIEWED } from '../../lib/toolkit/registry.js';
import { examplesFor } from '../../lib/toolkit/examples.js';
import { toolPageJsonLd } from '../../lib/toolkit/schema.js';
import { formatDate } from '../../lib/toolkit/dates.js';

export default function ToolPage({ slug }) {
  const tool = getTool(slug);
  const examples = examplesFor(tool);
  const path = toolPath(slug);
  const crumbs = [
    { name: 'LIVDAR', path: '/' },
    { name: 'Tools', path: TOOLKIT_BASE },
    { name: tool.name, path },
  ];
  const related = tool.related.map(getTool).filter(Boolean);
  const links = tool.livdar.map((k) => LIVDAR[k]).filter(Boolean);

  return (
    <>
      <Header locale={TOOLKIT_LOCALE} />
      <main className="tk" id="main">
        <div className="wrap">
          <nav className="tk-crumbs" aria-label="Breadcrumb">
            <ol>
              {crumbs.map((c, i) => (
                <li key={c.path}>{i < crumbs.length - 1 ? <a href={c.path}>{c.name}</a> : <span aria-current="page">{c.name}</span>}</li>
              ))}
            </ol>
          </nav>
          <header className="tk-head" style={{ '--tc': TOOL_UI[slug]?.color }}>
            <div className="tk-head-row">
              <span className="tk-head-icon"><ToolIcon name={slug} size={26} /></span>
              <p className="tk-kicker">{CATEGORIES[tool.category]} · Free, no account</p>
            </div>
            <h1>{tool.h1}</h1>
            <p className="tk-lead">{tool.lead}</p>
          </header>

          <section className="tk-answer" aria-labelledby="tk-answer">
            <h2 id="tk-answer">The short answer</h2>
            <p>{tool.answer}</p>
          </section>

          <section className="tk-app" aria-label={tool.name}>
            <ToolIsland slug={slug} />
            <p className="tk-privacy">{tool.data}</p>
          </section>

          {examples.length ? (
            <section className="tk-section" aria-labelledby="tk-examples">
              <h2 id="tk-examples">Worked examples</h2>
              <div className="tk-examples">
                {examples.map((ex) => (
                  <article key={ex.id} className="tk-example">
                    <h3>{ex.title}</h3>
                    <p><strong>Input.</strong> {ex.input}</p>
                    <p><strong>Result.</strong> {ex.result}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          <section className="tk-section" aria-labelledby="tk-method">
            <h2 id="tk-method">How it works</h2>
            <ol className="tk-prose-list">{tool.method.map((m, i) => <li key={i}>{m}</li>)}</ol>
          </section>

          <section className="tk-section" aria-labelledby="tk-limits">
            <h2 id="tk-limits">Limits and assumptions</h2>
            <ul className="tk-prose-list">{tool.limits.map((m, i) => <li key={i}>{m}</li>)}</ul>
          </section>

          <section className="tk-section" aria-labelledby="tk-faq">
            <h2 id="tk-faq">Questions</h2>
            <div className="tk-faq">
              {tool.faq.map((f, i) => (
                <details key={i} open={i === 0}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="tk-section" aria-labelledby="tk-sources">
            <h2 id="tk-sources">Sources and review</h2>
            {tool.sources.length ? (
              <ul className="tk-sources">
                {tool.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener" target="_blank">{s.name}</a></li>)}
              </ul>
            ) : (
              <p>This tool uses no outside data: it is arithmetic on the values you enter, done as described under How it works.</p>
            )}
            <p className="tk-reviewed">Rules and sources checked on <time dateTime={REVIEWED}>{formatDate(REVIEWED)}</time>.</p>
          </section>

          <LivdarLinks slug={slug} links={links} />

          {related.length ? (
            <section className="tk-section" aria-labelledby="tk-related">
              <h2 id="tk-related">Related tools</h2>
              <ul className="tk-grid-cards">
                {related.map((r) => <ToolCard key={r.slug} tool={r} />)}
              </ul>
              <p className="tk-all"><a href={TOOLKIT_BASE}>All LIVDAR tools<ToolIcon name="arrow" size={14} strokeWidth={2} /></a></p>
            </section>
          ) : null}
        </div>
      </main>
      <ToolkitFooter />
      <JsonLd data={toolPageJsonLd(tool, crumbs)} />
    </>
  );
}
