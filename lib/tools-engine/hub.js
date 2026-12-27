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
// number of tool cards and the groups they are in, named as their headings
// name them. `groups` is the hub's catalogue (HUB_GROUPS); a group with no
// card shown is left out, as the hub leaves it out.
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const asInSentence = (label) => (/^[A-Z][a-z]/.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label);

export function hubSummary(groups, env = process.env) {
  const shown = (slugs) => (slugs || []).filter((slug) => hubTool(slug, env));
  const cardsOf = (g) => [...shown(g.tools), ...(g.subgroups || []).flatMap((sub) => shown(sub.tools))];
  const listed = groups.filter((g) => cardsOf(g).length);
  if (!listed.length) return '';
  const count = new Set(listed.flatMap(cardsOf)).size;
  const names = listed.map((g) => asInSentence(g.label));
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  const tools = `${new Intl.NumberFormat('en').format(count)} free ${count === 1 ? 'tool' : 'tools'}`;
  const n = listed.length;
  return `${tools} in ${NUMBER_WORDS[n] ?? n} ${n === 1 ? 'group' : 'groups'}: ${list}.`;
}
