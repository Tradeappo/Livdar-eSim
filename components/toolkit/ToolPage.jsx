// Server-rendered page for one LIVDAR tool. Everything a search engine or an
// answer engine needs is in the HTML: the H1, a direct answer, worked examples
// computed by the same code as the tool, the method, the limits, the sources
// and the FAQ. The interactive part is a client island in the middle.

import Header from '../Header.jsx';
import Footer from '../Footer.jsx';
import JsonLd from '../JsonLd.jsx';
import LivdarLinks from './LivdarLinks.jsx';
import ToolIsland from './ToolIsland.jsx';
import { TOOLKIT_BASE, TOOLKIT_LOCALE, toolPath, getTool, LIVDAR, CATEGORIES, REVIEWED } from '../../lib/toolkit/registry.js';
import { examplesFor } from '../../lib/toolkit/examples.js';
import { breadcrumbSchema, faqSchema, webPageSchema } from '../../lib/seo.js';
import { SITE_URL } from '../../lib/routes.js';
import { formatDate } from '../../lib/toolkit/dates.js';

export function toolSchema(tool) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    description: tool.description,
    url: SITE_URL + toolPath(tool.slug),
    applicationCategory: tool.category === 'work' ? 'BusinessApplication' : tool.category === 'travel' ? 'TravelApplication' : 'UtilitiesApplication',
    operatingSystem: 'Any (runs in the browser)',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    inLanguage: TOOLKIT_LOCALE,
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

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
          <header className="tk-head">
            <p className="tk-kicker">{CATEGORIES[tool.category]} · Free, no account</p>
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
              <ul className="tk-cards">
                {related.map((r) => (
                  <li key={r.slug}><a href={toolPath(r.slug)}><strong>{r.name}</strong><span>{r.description}</span></a></li>
                ))}
              </ul>
              <p><a href={TOOLKIT_BASE}>All LIVDAR tools</a></p>
            </section>
          ) : null}
        </div>
      </main>
      <Footer locale={TOOLKIT_LOCALE} />
      <JsonLd data={[
        toolSchema(tool),
        webPageSchema({ name: tool.title, description: tool.description, path, locale: TOOLKIT_LOCALE, dateModified: REVIEWED }),
        breadcrumbSchema(crumbs),
        faqSchema(tool.faq),
      ]} />
    </>
  );
}
