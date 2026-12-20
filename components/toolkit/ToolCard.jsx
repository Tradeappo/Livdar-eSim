// One tool card (hub and related tools), as in the approved design: the
// tool's illustration (the ten original tools) or its icon tile (the engine
// tools, lib/toolkit/icons), its name and a few words. A plain crawlable link;
// the art and the icon are decorative. data-tk-search feeds the hub search.
import { TOOL_UI, ART, ENGINE_KEYWORDS } from './catalog.js';
import { toolPath } from '../../lib/toolkit/registry.js';
import { toolIconSrc } from '../../lib/toolkit/icons/index.js';

export default function ToolCard({ tool }) {
  const ui = TOOL_UI[tool.slug] || { short: tool.name, line: tool.line || '', keywords: ENGINE_KEYWORDS[tool.slug] || '' };
  const art = ART[tool.slug];
  const search = [ui.short, tool.name, ui.line, ui.keywords].join(' ');
  return (
    <li className="tk-card-li" data-tk-search={search}>
      <a className="tk-tool-card" href={toolPath(tool.slug)}>
        {art ? <img className="tk-art" src={art.src} width={art.w} height={art.h} alt="" loading="lazy" decoding="async" /> : <ToolIcon slug={tool.slug} />}
        <span className="tk-copy"><strong>{ui.short}</strong><small>{ui.line}</small></span>
      </a>
    </li>
  );
}

// The icon tile of an engine tool. Decorative: the name next to it says what it is.
export function ToolIcon({ slug, size = 64, eager = false }) {
  return <img className="tk-icon" src={toolIconSrc(slug)} width={size} height={size} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
