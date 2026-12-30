// The tools of one language, /{lang}/toolkit/. Lists the localized engine
// tools routed in this build; on production only approved ones are routed, so
// the page exists on production once its language has one (then indexable,
// without the preview note) and on previews (noindex) before that.
import QuickLinks from '../QuickLinks.jsx';
import AppDock from '../AppDock.jsx';
import ToolkitHeader from '../ToolkitHeader.jsx';
import ToolkitFooter from '../ToolkitFooter.jsx';
import LanguageLinks from '../LanguageLinks.jsx';
import JsonLd from '../../JsonLd.jsx';
import { ToolArt } from '../ToolCard.jsx';
import { routedLocalizedPages, localizedCard, localizedHubPath, hubUi, hubVersionLinks, publishedLocalizedLangs } from '../../../lib/tools-engine/i18n/index.js';
import { TOOLKIT_BASE } from '../../../lib/toolkit/registry.js';
import { localizedHubJsonLd } from '../../../lib/toolkit/schema.js';

export default function LocalizedHub({ lang }) {
  const L = hubUi(lang);
  const tools = routedLocalizedPages().filter((p) => p.lang === lang).map(localizedCard);
  // The preview note stays until the language has an approved page on production.
  const published = publishedLocalizedLangs().includes(lang);
  const crumbs = [{ name: 'LIVDAR', path: '/' }, { name: L.tools, path: localizedHubPath(lang) }];
  return (
    <>
      <main className="tk tk-hub" id="main">
        <ToolkitHeader lang={lang} pagePath={localizedHubPath(lang)} />
        <div>
          {published ? null : <p className="tk-preview-banner" role="note">{L.previewHold}</p>}
          <header className="tk-hub-hero">
            <h1>{L.hubH1}</h1>
            <p className="tk-intro">{L.hubIntro}</p>
          </header>
          <section aria-labelledby="tk-all">
            <h2 id="tk-all">{L.allTools}</h2>
            <ul className="tk-cards">
              {tools.map((t) => (
                <li key={t.slug} className="tk-card-li">
                  <a className="tk-tool-card" href={t.href}><ToolArt slug={t.enSlug} /><span className="tk-copy"><strong>{t.name}</strong><small>{t.line}</small></span></a>
                </li>
              ))}
            </ul>
          </section>
          <section className="tk-continue" aria-labelledby="tk-continue">
            <h2 id="tk-continue">{L.continueIn}</h2>
            <QuickLinks lang={lang} pagePath={localizedHubPath(lang)} />
          </section>
          <LanguageLinks label={L.languages} links={hubVersionLinks(TOOLKIT_BASE, lang)} />
        </div>
        <ToolkitFooter lang={lang} pagePath={localizedHubPath(lang)} />
      </main>
      <AppDock lang={lang} pagePath={localizedHubPath(lang)} />
      <JsonLd data={localizedHubJsonLd(lang, crumbs)} />
    </>
  );
}
