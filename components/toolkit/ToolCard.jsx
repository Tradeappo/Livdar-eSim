// One compact tool card (hub grid and related tools on tool pages). A plain
// crawlable link; the icon is decorative. data-tk-search feeds the hub search.
import ToolIcon from './icons.jsx';
import { TOOL_UI } from './catalog.js';
import { toolPath } from '../../lib/toolkit/registry.js';

export default function ToolCard({ tool }) {
  const ui = TOOL_UI[tool.slug] || { short: tool.name, line: '', color: '#475569', keywords: '' };
  const search = [ui.short, tool.name, ui.line, ui.keywords].join(' ').toLowerCase();
  return (
    <li className="tk-card-li" data-tk-search={search}>
      <a className="tk-tcard" href={toolPath(tool.slug)} style={{ '--tc': ui.color }} title={tool.name}>
        <span className="tk-tcard-icon"><ToolIcon name={tool.slug} size={24} /></span>
        <strong>{ui.short}</strong>
        <span className="tk-tcard-line">{ui.line}</span>
        <span className="tk-tcard-go" aria-hidden="true"><ToolIcon name="arrow" size={14} strokeWidth={2} /></span>
      </a>
    </li>
  );
}
