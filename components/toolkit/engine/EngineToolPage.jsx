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
import ToolCard from '../ToolCard.jsx';
import ToolkitHeader from '../ToolkitHeader.jsx';
import ToolkitFooter from '../ToolkitFooter.jsx';
import EngineIsland, { EngineCtaIsland } from './EngineIsland.jsx';
import { TOOLKIT_BASE, getTool, toolPath } from '../../../lib/toolkit/registry.js';
import { ART } from '../catalog.js';
import { engineToolBySlug, ENGINE_TOOLKIT_REVIEWED } from '../../../lib/tools-engine/tools.js';
import { isRoutedEngineSlug } from '../../../lib/tools-engine/routing.js';
import { exampleResults } from '../../../lib/tools-engine/examples.js';
import { resultFor } from '../../../lib/tools-engine/run.js';
import { engineFunction } from '../../../lib/tools-engine/engines/index.js';
import { staticState } from '../../../lib/tools-engine/form-state.js';
import { placeIndex } from '../../../lib/tools-engine/places.js';
import { autonym } from '../../../lib/tools-engine/i18n/locales.js';
import { toolSchema, siteNodes } from '../../../lib/toolkit/schema.js';
import { breadcrumbSchema, webPageSchema, faqSchema } from '../../../lib/seo.js';
import { faqFor } from '../../../lib/tools-engine/faq.js';
import { SITE_URL } from '../../../lib/routes.js';
import { secondaryCta } from '../../../lib/tools-engine/ctas.js';
import { relatedSlugs, RELATED_SHOWN } from '../../../lib/tools-engine/related.js';
import { formatDate } from '../../../lib/toolkit/dates.js';
import { clientL10n, localizeTool, localizedCard, localizedPath, localizedHubPath, localizedVersions, routedLocalizedPages, localizedRobots, localizedPage, memoryFaq, UI, TOOL_LOCALES } from '../../../lib/tools-engine/i18n/index.js';
import { isEmbedSlug, EMBED_BASE } from '../../../lib/toolkit/embeds.js';

const CTA = {
  pulse: { path: '/#pulse', label: 'Open Pulse', line: 'What is happening in your city now.' },
  areas: { path: '/#areas', label: 'Explore areas', line: 'Neighbourhoods and what they are like to live in.' },
  work: { path: '/#work', label: 'Find work', line: 'Live job listings by city.' },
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

// English page words; a localized page reads lib/tools-engine/i18n/ui.js.
const EN = {
  allTools: 'All tools', tools: 'Tools', previewHold: 'Preview: awaiting approval. Not indexed and not listed.', previewBlocked: 'Preview: blocked, not for publication. Not indexed and not listed.',
  continueIn: 'Continue in LIVDAR', shortAnswer: 'The short answer', examples: 'Worked examples', input: 'Input', result: 'Result', howItWorks: 'How it works',
  limits: 'Limits and assumptions', sources: 'Sources and review', noSources: 'This tool uses no outside data: it is arithmetic on the values you enter, done as described under How it works.',
  reviewed: 'Method checked on', related: 'Related tools', faq: 'Questions',
};

// Other tools in the same language: the localized versions of the related
// tools first, then the rest of that language's tools.
function localizedRelated(lang, base) {
  const routed = routedLocalizedPages().filter((p) => p.lang === lang && p.enSlug !== base.slug);
  const first = relatedSlugs(base).map((s) => routed.find((p) => p.enSlug === s)).filter(Boolean);
  const rest = routed.filter((p) => !first.includes(p));
  return [...first, ...rest].slice(0, RELATED_SHOWN).map(localizedCard);
}

export default function EngineToolPage({ slug, lang }) {
  const base = engineToolBySlug(slug);
  const local = Boolean(lang && lang !== 'en');
  const tool = local ? localizeTool(base, lang) : base;
  const L = local ? { ...EN, ...UI[lang] } : EN;
  // A localized page: its hand-written questions, else those of the translation memory.
  const own = faqFor(slug, local ? lang : 'en');
  const faq = !own.length && local ? memoryFaq(lang, slug) : own;
  // The first result, rendered by the server: the browser shows it until the
  // engines of the tool's family have loaded (lib/tools-engine/engine-client.js).
  const initial = resultFor(engineFunction(tool.engineId, tool.fn), tool, staticState(tool, local ? lang : undefined), null);
  const examples = exampleResults(tool, tool.needsPlaces ? places() : null).filter((e) => e.ok);
  const pagePath = local ? localizedPath(lang, tool.slug) : toolPath(slug);
  const crumbs = [{ name: 'LIVDAR', path: '/' }, { name: L.tools, path: local ? localizedHubPath(lang) : TOOLKIT_BASE }, { name: tool.name, path: pagePath }];
  const related = local ? [] : relatedSlugs(base).map((s) => getTool(s) || (isRoutedEngineSlug(s) ? engineToolBySlug(s) : null)).filter(Boolean).slice(0, RELATED_SHOWN);
  const relatedLocal = local ? localizedRelated(lang, base) : [];
  const versions = local ? [{ lang: 'en', href: toolPath(slug), name: 'English' }, ...localizedVersions(slug).filter((p) => p.lang !== lang && routedLocalizedPages().some((r) => r.lang === p.lang && r.slug === p.slug)).map((p) => ({ lang: p.lang, href: localizedPath(p.lang, p.slug) }))] : [];
  const ctaBase = CTA[tool.cta];
  const cta = ctaBase && local && UI[lang].cta[tool.cta] ? { ...ctaBase, label: UI[lang].cta[tool.cta][0], line: UI[lang].cta[tool.cta][1] } : ctaBase;
  const second = secondaryCta(base);
  const cta2 = CTA[second] ? (local && UI[lang].cta[second] ? { ...CTA[second], label: UI[lang].cta[second][0], line: UI[lang].cta[second][1] } : CTA[second]) : null;
  // A localized page is a preview until its localization is approved and this is the production build.
  const preview = local ? !localizedRobots(localizedPage(lang, tool.slug)).index : tool.status !== 'APPROVED';
  const art = ART[base.slug];
  const reviewedOn = base.reviewed || ENGINE_TOOLKIT_REVIEWED; // a tool added later carries its own date
  const reviewedText = local ? new Intl.DateTimeFormat(TOOL_LOCALES[lang].intl, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(reviewedOn + 'T00:00:00Z')) : formatDate(reviewedOn);

  return (
    <>
      <main className="tk tk-page tk-engine-page" id="main">
        <ToolkitHeader slug={slug} {...(local ? { lang, pagePath } : {})} />
        <div>
          <a className="tk-back" href={local ? localizedHubPath(lang) : TOOLKIT_BASE}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {L.allTools}
          </a>
          {preview ? (
            local ? (
              <p className="tk-preview-banner" role="note">{tool.status === 'BLOCKED' ? L.previewBlocked : L.previewHold}</p>
            ) : (
              <p className="tk-preview-banner" role="note">
                Preview: {tool.status === 'BLOCKED' ? 'blocked, not for publication' : 'awaiting approval'}. Not indexed and not listed.
              </p>
            )
          ) : null}
          <header className="tk-tool-hero">
            {art ? <img className="tk-art" src={art.src} width={art.w} height={art.h} alt="" fetchPriority="high" decoding="async" /> : null}
            <div>
              <h1>{tool.h1}</h1>
              <p className="tk-intro">{tool.intro}</p>
            </div>
          </header>

          <section className="tk-app" aria-label={tool.name}>
            <EngineIsland slug={slug} def={tool} lang={local ? lang : undefined} l10n={local ? clientL10n(lang, slug) : null} initial={initial} />
          </section>
          {!local && !preview && isEmbedSlug(slug) ? (
            <p className="tk-embed-offer" style={{ margin: '12px 0 28px', fontSize: '0.85rem', textAlign: 'right' }}><a href={EMBED_BASE + '#' + slug} style={{ color: 'var(--muted)', textDecoration: 'underline' }}>Embed this tool on your site</a></p>
          ) : null}

          <section className="tk-continue" aria-labelledby="tk-continue">
            <h2 id="tk-continue">{L.continueIn}</h2>
            {cta ? <EngineCtaIsland slug={slug} path={cta.path} label={cta.label} line={cta.line} {...(local ? { pagePath, inCity: UI[lang].inCity } : {})} /> : null}
            {cta2 ? <EngineCtaIsland slug={slug} path={cta2.path} label={cta2.label} line={cta2.line} secondary {...(local ? { pagePath, inCity: UI[lang].inCity } : {})} /> : null}
            <QuickLinks slug={slug} exclude={[tool.cta, second]} {...(local ? { lang, pagePath } : {})} />
          </section>

          <div className="tk-folds">
            <Fold id="tk-answer" title={L.shortAnswer}>
              <p>{tool.answer}</p>
            </Fold>
            {examples.length ? (
              <Fold id="tk-examples" title={L.examples}>
                <div className="tk-examples">
                  {examples.map((ex) => (
                    <article key={ex.id} className="tk-example">
                      <h3>{ex.title}</h3>
                      <p><strong>{L.input}{lang === 'ja' && local ? '。' : '.'}</strong> {ex.inputText}</p>
                      <p><strong>{L.result}{lang === 'ja' && local ? '。' : '.'}</strong> {ex.resultText}</p>
                    </article>
                  ))}
                </div>
              </Fold>
            ) : null}
            <Fold id="tk-method" title={L.howItWorks}>
              <ol className="tk-prose-list">{tool.method.map((m, i) => <li key={i}>{m}</li>)}</ol>
            </Fold>
            <Fold id="tk-limits" title={L.limits}>
              <ul className="tk-prose-list">{tool.limits.map((m, i) => <li key={i}>{m}</li>)}</ul>
              {tool.blocked && !local ? <p><strong>Why this is not published.</strong> {tool.blocked}</p> : null}
            </Fold>
            {faq.length ? (
              <Fold id="tk-faq" title={L.faq}>
                <div className="tk-faq">
                  {faq.map((f, i) => (
                    <details key={i}>
                      <summary>{f.q}</summary>
                      <p>{f.a}</p>
                    </details>
                  ))}
                </div>
              </Fold>
            ) : null}
            <Fold id="tk-sources" title={L.sources}>
              {tool.sources.length ? (
                <ul className="tk-sources">
                  {tool.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener" target="_blank">{s.name}</a></li>)}
                </ul>
              ) : (
                <p>{L.noSources}</p>
              )}
              <p className="tk-reviewed">{L.reviewed} <time dateTime={reviewedOn}>{reviewedText}</time>.</p>
            </Fold>
          </div>

          {relatedLocal.length ? (
            <section className="tk-related" aria-labelledby="tk-related">
              <h2 id="tk-related">{L.related}</h2>
              <ul className="tk-cards">
                {relatedLocal.map((r) => (
                  <li key={r.slug} className="tk-card-li">
                    <a className="tk-tool-card" href={r.href}><span className="tk-copy"><strong>{r.name}</strong><small>{r.line}</small></span></a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {versions.length ? (
            <nav className="tk-related tk-versions" aria-label={L.languages}>
              <h2>{L.languages}</h2>
              <p>{versions.map((v, i) => <span key={v.lang}>{i ? ' · ' : ''}<a href={v.href} hrefLang={v.lang} lang={v.lang}>{autonym(v.lang)}</a></span>)}</p>
            </nav>
          ) : null}
          {related.length ? (
            <section className="tk-related" aria-labelledby="tk-related">
              <h2 id="tk-related">Related tools</h2>
              <ul className="tk-cards">
                {related.map((r) => <ToolCard key={r.slug} tool={r} />)}
              </ul>
            </section>
          ) : null}
        </div>
        <ToolkitFooter slug={slug} {...(local ? { lang, pagePath } : {})} />
      </main>
      <AppDock slug={slug} {...(local ? { lang, pagePath } : {})} />
      <JsonLd data={[local ? { ...toolSchema(base), name: tool.name, description: tool.description, url: SITE_URL + pagePath, inLanguage: lang } : toolSchema(tool), webPageSchema({ name: tool.title, description: tool.description, path: pagePath, locale: local ? TOOL_LOCALES[lang].intl : 'en', dateModified: reviewedOn }), breadcrumbSchema(crumbs), ...(faq.length ? [faqSchema(faq)] : []), ...siteNodes()]} />
    </>
  );
}
