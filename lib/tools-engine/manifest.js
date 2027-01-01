// URL manifest for engine tools.
//
// States, in order: candidate -> validated -> generated -> qa_passed ->
// indexable -> published, or blocked. A URL reaches `indexable` only with an
// APPROVED status and a passing gate, and `published` only once it is also in
// the production sitemap, which this code never does by itself.
//
// Geographic variants: none are generated. The research rules out a cartesian
// city x tool set; airport, city and country pages belong to the Atlas entity
// owners, and the tools resolve places inside one URL.

import { PAGE_TOOLS, ENGINE_TOOLS, REUSED_OR_HELD } from './tools.js';
import { ENGINE_GROUPS } from './engines/index.js';
import { runGate } from './quality-gate.js';
import { isIndexHeld } from './routing.js';
import { generateVariants, VARIANT_FAMILIES } from './variants.js';
import SEEDS from '../../data/tools-engine/variant-seeds.json' with { type: 'json' };

export const ENGINE_BASE = '/en/toolkit/';
export const MANIFEST_STATES = ['candidate', 'validated', 'generated', 'qa_passed', 'indexable', 'published', 'blocked'];

export const enginePath = (slug) => `${ENGINE_BASE}${slug}/`;

export function buildManifest(ctx = {}) {
  const gate = new Map(runGate(ctx).map((g) => [g.id, g]));
  const rows = [];
  for (const t of PAGE_TOOLS) {
    const g = gate.get(t.id);
    let state;
    if (t.status === 'BLOCKED' || ENGINE_GROUPS[t.engineId]?.status === 'BLOCKED') state = 'blocked';
    else if (!g.passed) state = 'generated';
    else if (t.status !== 'APPROVED') state = 'qa_passed';
    else state = ctx.publishedSlugs?.includes(t.slug) ? 'published' : 'indexable';
    const held = isIndexHeld(t.slug);
    rows.push({
      id: t.id, url: enginePath(t.slug), slug: t.slug, kind: 'tool', status: t.status, state,
      robots: (state === 'indexable' || state === 'published') && !held ? 'index,follow' : 'noindex,follow',
      sitemap: (state === 'indexable' || state === 'published') && !held,
      productionRoute: t.status === 'APPROVED',
      gateFailed: g.failed.join(' '), blocker: t.blocked || '',
    });
  }
  for (const t of ENGINE_TOOLS.filter((x) => x.status === 'MODE')) {
    rows.push({ id: t.id, url: '', slug: '', kind: 'mode', status: 'MODE', state: 'candidate', robots: '', sitemap: false, productionRoute: false, gateFailed: '', blocker: `mode of ${t.parent}` });
  }
  for (const t of REUSED_OR_HELD) {
    rows.push({ id: t.id, url: t.owner, slug: '', kind: t.status === 'EXISTING' ? 'existing-owner' : 'held', status: t.status, state: t.status === 'EXISTING' ? 'published' : 'blocked', robots: '', sitemap: false, productionRoute: false, gateFailed: '', blocker: t.status === 'EXISTING' ? '' : t.note || '' });
  }
  if (ctx.places) {
    for (const fam of Object.keys(VARIANT_FAMILIES)) {
      for (const v of generateVariants(fam, SEEDS[fam] || [], ctx.places)) {
        rows.push({ id: `${fam}:${v.seed}`, url: v.url, slug: '', kind: 'geo-variant', status: VARIANT_FAMILIES[fam].status, state: v.state, robots: '', sitemap: false, productionRoute: false, gateFailed: '', blocker: v.reason });
      }
    }
  }
  return rows;
}

// The slugs the production build may route and the sitemap may list.
export const productionSlugs = () => PAGE_TOOLS.filter((t) => t.status === 'APPROVED').map((t) => t.slug);
