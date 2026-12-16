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
