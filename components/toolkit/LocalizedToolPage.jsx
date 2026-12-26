// A published Toolkit tool in another language, /{lang}/toolkit/{localized-slug}/.
// Same structure as ToolPage (hero, the tool, the cards into LIVDAR, the
// accordions with answer, worked examples, method, limits, questions and
// sources), with the text from lib/tools-engine/i18n (TOOLKIT_L10N) and the
// tool component in the page language. Routed on previews only (noindex) until
// the localization is approved.

import JsonLd from '../JsonLd.jsx';
import { autonym } from '../../lib/tools-engine/i18n/locales.js';
import QuickLinks from './QuickLinks.jsx';
import ContinueButtons from './ContinueButtons.jsx';
import { CTA_BY_SLUG } from '../../lib/tools-engine/ctas.js';
import AppDock from './AppDock.jsx';
import ToolIsland from './ToolIsland.jsx';
import { fuelClientL10n, FUEL_EN_SLUG } from '../../lib/tools-engine/i18n/toolkit-fuel.js';
import ToolkitHeader from './ToolkitHeader.jsx';
import ToolkitFooter from './ToolkitFooter.jsx';
import { TOOL_UI, ART } from './catalog.js';
import { getTool, toolPath, REVIEWED } from '../../lib/toolkit/registry.js';
import { TOOLKIT_L10N, localizedPath, localizedHubPath, localizedVersions, routedLocalizedPages, localizedCard, localizedRobots } from '../../lib/tools-engine/i18n/index.js';
import { toolSchema, siteNodes } from '../../lib/toolkit/schema.js';
import { webPageSchema, breadcrumbSchema, faqSchema } from '../../lib/seo.js';
import { SITE_URL } from '../../lib/routes.js';

function Fold({ id, title, children }) {
  return (
    <details className="tk-fold">
      <summary><h2 id={id}>{title}</h2></summary>
      <div className="tk-fold-body">{children}</div>
    </details>
  );
}

export default function LocalizedToolPage({ enSlug, lang }) {
  const base = getTool(enSlug);
  const t = TOOLKIT_L10N[enSlug][lang];
  const U = t.ui;
  // Approved and on production: indexable, so no preview note.
  const page = localizedVersions(enSlug).find((p) => p.lang === lang);
  const published = !!page && localizedRobots(page).index;
  const ui = TOOL_UI[enSlug] || {};
  const art = ART[enSlug];
  const path = localizedPath(lang, t.slug);
  const routed = routedLocalizedPages();
  const crumbs = [{ name: 'LIVDAR', path: '/' }, { name: U.tools, path: localizedHubPath(lang) }, { name: t.name, path }];
  const versions = [{ lang: 'en', href: toolPath(enSlug), name: 'English' }, ...localizedVersions(enSlug).filter((p) => p.lang !== lang && routed.some((r) => r.lang === p.lang && r.slug === p.slug)).map((p) => ({ lang: p.lang, href: localizedPath(p.lang, p.slug) }))];
  const related = routed.filter((p) => p.lang === lang && p.enSlug !== enSlug).slice(0, 6).map(localizedCard);
  const reviewed = new Intl.DateTimeFormat(t.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(REVIEWED + 'T00:00:00Z'));
  const app = { ...toolSchema({ ...base, name: t.name, description: t.description }), url: SITE_URL + path, inLanguage: lang };

  return (
    <>
      <main className="tk tk-page" id="main" style={{ '--tc': ui.color }}>
        <ToolkitHeader slug={enSlug} lang={lang} pagePath={path} />
        <div>
          <a className="tk-back" href={localizedHubPath(lang)}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {U.allTools}
          </a>
          {published ? null : <p className="tk-preview-banner" role="note">{U.previewHold}</p>}
          <header className="tk-tool-hero">
            {art ? <img className="tk-art" src={art.src} width={art.w} height={art.h} alt="" fetchPriority="high" decoding="async" /> : null}
            <div>
              <h1>{t.h1}</h1>
              <p className="tk-intro">{t.intro}</p>
            </div>
          </header>

          <section className="tk-app" aria-label={t.name}>
            <ToolIsland slug={enSlug} lang={lang} l10n={enSlug === FUEL_EN_SLUG ? fuelClientL10n(lang) : null} />
          </section>

          <section className="tk-continue" aria-labelledby="tk-continue">
            <h2 id="tk-continue">{U.continueIn}</h2>
            <ContinueButtons slug={enSlug} lang={lang} pagePath={path} />
            <QuickLinks slug={enSlug} lang={lang} pagePath={path} exclude={CTA_BY_SLUG[enSlug]} />
          </section>

          <div className="tk-folds">
            <Fold id="tk-answer" title={U.shortAnswer}>
              <p>{t.answer}</p>
              <p>{t.lead}</p>
            </Fold>
            <Fold id="tk-examples" title={U.examples}>
              <div className="tk-examples">
                {t.examples.map((ex) => (
                  <article key={ex.id} className="tk-example">
                    <h3>{ex.title}</h3>
                    <p><strong>{U.input}.</strong> {ex.input}</p>
                    <p><strong>{U.result}.</strong> {ex.result}</p>
                  </article>
                ))}
              </div>
            </Fold>
            <Fold id="tk-method" title={U.howItWorks}>
              <ol className="tk-prose-list">{t.method.map((m, i) => <li key={i}>{m}</li>)}</ol>
            </Fold>
            <Fold id="tk-limits" title={U.limits}>
              <ul className="tk-prose-list">{t.limits.map((m, i) => <li key={i}>{m}</li>)}</ul>
            </Fold>
            <Fold id="tk-faq" title={U.faq}>
              <div className="tk-faq">
                {t.faq.map((f, i) => (
                  <details key={i}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </Fold>
            <Fold id="tk-sources" title={U.sources}>
              <ul className="tk-sources">
                {t.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener" target="_blank">{s.name}</a></li>)}
              </ul>
              <p>{t.data}</p>
              <p className="tk-reviewed">{U.reviewed} <time dateTime={REVIEWED}>{reviewed}</time>.</p>
            </Fold>
          </div>

          <nav className="tk-related tk-versions" aria-label={U.languages}>
            <h2>{U.languages}</h2>
            <p>{versions.map((v, i) => <span key={v.lang}>{i ? ' · ' : ''}<a href={v.href} hrefLang={v.lang} lang={v.lang}>{autonym(v.lang)}</a></span>)}</p>
          </nav>

          {related.length ? (
            <section className="tk-related" aria-labelledby="tk-related">
              <h2 id="tk-related">{U.related}</h2>
              <ul className="tk-cards">
                {related.map((r) => (
                  <li key={r.slug} className="tk-card-li">
                    <a className="tk-tool-card" href={r.href}><span className="tk-copy"><strong>{r.name}</strong><small>{r.line}</small></span></a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
        <ToolkitFooter slug={enSlug} lang={lang} pagePath={path} />
      </main>
      <AppDock slug={enSlug} lang={lang} pagePath={path} />
      <JsonLd data={[app, webPageSchema({ name: t.title, description: t.description, path, locale: lang, dateModified: REVIEWED }), breadcrumbSchema(crumbs), faqSchema(t.faq), ...siteNodes()]} />
    </>
  );
}
