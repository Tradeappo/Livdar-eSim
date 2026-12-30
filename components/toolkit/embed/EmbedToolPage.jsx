// One tool for an iframe on another site (lib/toolkit/embeds.js): the tool
// itself, in the approved Toolkit components and styles, under its name, with
// a visible credit link to the full tool page. No header, menu, app dock,
// LIVDAR cards or analytics.
import EngineIsland from '../engine/EngineIsland.jsx';
import { engineToolBySlug } from '../../../lib/tools-engine/tools.js';
import { resultFor } from '../../../lib/tools-engine/run.js';
import { engineFunction } from '../../../lib/tools-engine/engines/index.js';
import { staticState } from '../../../lib/tools-engine/form-state.js';
import { toolPath } from '../../../lib/toolkit/registry.js';
import { EMBED_BOOT } from '../../../lib/toolkit/embeds.js';
import { absolute } from '../../../lib/routes.js';

export default function EmbedToolPage({ slug }) {
  const tool = engineToolBySlug(slug);
  const initial = resultFor(engineFunction(tool.engineId, tool.fn), tool, staticState(tool), null, 'en');
  const href = absolute(toolPath(slug));
  return (
    <main className="tk tk-embed" id="main">
      <script dangerouslySetInnerHTML={{ __html: EMBED_BOOT }} />
      <h1 className="tk-embed-title">{tool.h1}</h1>
      <section className="tk-app" data-clarity-mask="true" aria-label={tool.name}>
        <EngineIsland slug={slug} def={tool} initial={initial} />
      </section>
      <p className="tk-embed-credit">
        <a href={href} target="_blank" rel="noopener">{tool.h1}</a> by LIVDAR. Method, limits and sources on the <a href={href} target="_blank" rel="noopener">full page</a>.
      </p>
    </main>
  );
}
