// One tool tile (hub grid and related tools): short title, a few words, the
// tool's illustration in the corner. A plain crawlable link; the art is
// decorative. data-tk-search feeds the hub search.
import Illustration from './illustrations.jsx';
import { TOOL_UI } from './catalog.js';
import { toolPath } from '../../lib/toolkit/registry.js';

export default function ToolCard({ tool, uid }) {
  const ui = TOOL_UI[tool.slug] || { short: tool.name, line: '', keywords: '' };
  const search = [ui.short, tool.name, ui.line, ui.keywords].join(' ').toLowerCase();
  return (
    <li className="tk-card-li" data-tk-search={search}>
      <a className="tk-tile" href={toolPath(tool.slug)} title={tool.name}>
        <strong>{ui.short}</strong>
        <span className="tk-tile-line">{ui.line}</span>
        <Illustration name={tool.slug} uid={uid} size={84} className="tk-tile-art" />
      </a>
    </li>
  );
}
