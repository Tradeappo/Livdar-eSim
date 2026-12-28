// One tool card (hub and related tools), as in the approved design: the
// tool's illustration when it has one (lib/toolkit/art.js, by slug), its name
// and a few words. A plain crawlable link; the art is decorative.
// data-tk-search feeds the hub search.
import { TOOL_UI, ENGINE_KEYWORDS } from './catalog.js';
import { toolPath } from '../../lib/toolkit/registry.js';
import { toolArt } from '../../lib/toolkit/art.js';

export default function ToolCard({ tool }) {
  const ui = TOOL_UI[tool.slug] || { short: tool.name, line: tool.line || '', keywords: ENGINE_KEYWORDS[tool.slug] || '' };
  const search = [ui.short, tool.name, ui.line, ui.keywords].join(' ');
  return (
    <li className="tk-card-li" data-tk-search={search}>
      <a className="tk-tool-card" href={toolPath(tool.slug)}>
        <ToolArt slug={tool.slug} />
        <span className="tk-copy"><strong>{ui.short}</strong><small>{ui.line}</small></span>
      </a>
    </li>
  );
}

// The illustration of a tool, or nothing while it has none. Decorative: the name
// next to it says what it is. `eager` for the one image at the top of a page.
export function ToolArt({ slug, eager = false }) {
  const art = toolArt(slug);
  if (!art) return null;
  return eager
    ? <img className="tk-art" src={art.src} width={art.w} height={art.h} alt="" fetchPriority="high" decoding="async" />
    : <img className="tk-art" src={art.src} width={art.w} height={art.h} alt="" loading="lazy" decoding="async" />;
}
