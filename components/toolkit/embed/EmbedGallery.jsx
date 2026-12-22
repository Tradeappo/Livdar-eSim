// /en/toolkit/embed/: the tools a site can embed, each with its code and a
// live preview link. In the approved Toolkit layout (header, footer, dock).
import ToolkitHeader from '../ToolkitHeader.jsx';
import ToolkitFooter from '../ToolkitFooter.jsx';
import AppDock from '../AppDock.jsx';
import EmbedSnippet from './EmbedSnippet.jsx';
import { engineToolBySlug } from '../../../lib/tools-engine/tools.js';
import { TOOLKIT_BASE, toolPath } from '../../../lib/toolkit/registry.js';
import { EMBED_SLUGS, embedPath, embedSnippet } from '../../../lib/toolkit/embeds.js';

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
        <p className="tk-intro">Copy the code of a tool into any page that accepts HTML. The tool runs in a frame, free, with no account, no advertising, no cookies and no tracking. Results are worked out in the visitor's browser; nothing they enter is sent to LIVDAR.</p>
        <ul className="tk-embed-list">
          {tools.map((t) => (
            <li key={t.slug} className="tk-embed-item">
              <h2><a href={toolPath(t.slug)}>{t.h1}</a></h2>
              <p>{t.line}</p>
              <EmbedSnippet id={'embed-' + t.slug} code={embedSnippet(t.slug, t.h1)} />
              <a className="tk-embed-preview" href={embedPath(t.slug)}>Preview</a>
            </li>
          ))}
        </ul>
        <section className="tk-embed-terms" aria-labelledby="tk-embed-terms">
          <h2 id="tk-embed-terms">Terms</h2>
          <p>Free for any site. Keep the frame unchanged. The link under the frame is welcome but not required, and you may change its text. The tools are informational: check important results against an official source.</p>
        </section>
        <ToolkitFooter />
      </main>
      <AppDock />
    </>
  );
}
