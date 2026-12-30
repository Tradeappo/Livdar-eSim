// The hub's view of the tools: one lookup over the published Toolkit tools
// and the engine tools routed in this build. Server only.
import { getTool } from '../toolkit/registry.js';
import { engineToolBySlug } from './tools.js';
import { isRoutedEngineSlug } from './routing.js';

export function hubTool(slug, env = process.env) {
  const t = getTool(slug);
  if (t) return t;
  if (!isRoutedEngineSlug(slug, env)) return null;
  const e = engineToolBySlug(slug);
  return e && e.status === 'APPROVED' ? e : null;
}

// The /en/toolkit/ hero sentence, from what the hub lists in this build: the
// number of tool cards, said as the localized hubs say it ("Everything is
// calculated in your browser"), short enough for two lines on a phone, as the
// sentence it replaces. `groups` is the hub's catalogue (HUB_GROUPS); a card is
// counted once, and only when the hub shows it.
export function hubSummary(groups, env = process.env) {
  const shown = (slugs) => (slugs || []).filter((slug) => hubTool(slug, env));
  const count = new Set(groups.flatMap((g) => [...shown(g.tools), ...(g.subgroups || []).flatMap((sub) => shown(sub.tools))])).size;
  if (!count) return '';
  return count === 1 ? '1 tool, running in your browser.' : `${new Intl.NumberFormat('en').format(count)} tools, all running in your browser.`;
}
