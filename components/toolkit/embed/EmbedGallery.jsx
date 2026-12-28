// /en/toolkit/embed/: the tools a site can embed, each with its code and a
// live preview link. In the approved Toolkit layout (header, footer, dock).
import ToolkitHeader from '../ToolkitHeader.jsx';
import ToolkitFooter from '../ToolkitFooter.jsx';
import AppDock from '../AppDock.jsx';
import EmbedSnippet from './EmbedSnippet.jsx';
import { engineToolBySlug } from '../../../lib/tools-engine/tools.js';
import { TOOLKIT_BASE, toolPath } from '../../../lib/toolkit/registry.js';
import { EMBED_SLUGS, EMBED_FIT, embedPath, embedSnippet } from '../../../lib/toolkit/embeds.js';

export default function EmbedGallery() {
  const tools = EMBED_SLUGS.map(engineToolBySlug);
  return (
    <>
      <main className="tk tk-page tk-embed-gallery" id="main">
        <ToolkitHeader />
        <a className="tk-back" href={TOOLKIT_BASE}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          All tools
        </a>
        <h1>Free tools for your website</h1>
        <p className="tk-intro">Add a LIVDAR calculator or converter to your own page, free, with no account and no advertising.</p>
        <section className="tk-embed-howto" aria-labelledby="tk-embed-howto">
          <h2 id="tk-embed-howto">How to add a tool to your site</h2>
          <ol>
            <li>Choose a tool below and press Copy.</li>
            <li>Paste the code where your page accepts HTML, for example an HTML or Custom HTML block in WordPress, an Embed HTML element in Wix, a Code block in Squarespace, or the HTML of any page.</li>
            <li>Check the page. If the tool is cut off or leaves empty space, change the number after height= in the code. Each tool below lists the height for a wide column and for a sidebar.</li>
          </ol>
          <p className="tk-embed-privacy">Privacy: the embedded tools set no cookies and load no analytics or advertising. Results are worked out in the visitor's browser; nothing they enter is sent to LIVDAR.</p>
        </section>
        <ul className="tk-embed-list">
          {tools.map((t) => (
            <li key={t.slug} id={t.slug} className="tk-embed-item">
              <h2><a href={toolPath(t.slug)}>{t.h1}</a></h2>
              <p>{t.line}</p>
              <EmbedSnippet id={'embed-' + t.slug} code={embedSnippet(t.slug, t.h1)} />
              <p className="tk-embed-fit">Height: {EMBED_FIT[t.slug].wide} in a column of 640 px or more, {EMBED_FIT[t.slug].narrow} in a sidebar under 340 px.</p>
              <a className="tk-embed-preview" href={embedPath(t.slug)}>Preview</a>
            </li>
          ))}
        </ul>
        <section className="tk-embed-terms" aria-labelledby="tk-embed-terms">
          <h2 id="tk-embed-terms">Terms</h2>
          <p>Free for any site. Keep the frame unchanged. The line under the frame, with its link to LIVDAR, is welcome but not required; you may change or remove it. The tools are informational: check important results against an official source.</p>
        </section>
        <ToolkitFooter />
      </main>
      <AppDock />
    </>
  );
}
