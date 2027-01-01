// Which engine tools get a route.
//
// Production (VERCEL_ENV=production) routes only APPROVED tools; there are
// none today, so the production Toolkit is unchanged byte for byte. Every
// other build (Vercel previews, local) also routes HOLD and BLOCKED tools so
// they can be reviewed, always with noindex and never in the sitemap or the
// hub. LIVDAR_ENGINE_PREVIEW=0 turns the preview routes off anywhere.

import { PAGE_TOOLS } from './tools.js';

export const isProductionBuild = (env = process.env) => env.VERCEL_ENV === 'production';
export const previewRoutesOn = (env = process.env) => !isProductionBuild(env) && env.LIVDAR_ENGINE_PREVIEW !== '0';

export function routedEngineTools(env = process.env) {
  return PAGE_TOOLS.filter((t) => t.status === 'APPROVED' || (previewRoutesOn(env) && (t.status === 'HOLD' || t.status === 'BLOCKED')));
}

export const isRoutedEngineSlug = (slug, env = process.env) => routedEngineTools(env).some((t) => t.slug === slug);

// Approved tools that are published and linked but kept out of the search
// index and the sitemap for now ("noindex, follow"). New pages wait here until
// indexing of new pages is cleared again; remove a slug to make it indexable.
export const INDEX_HOLD = new Set(['late-payment-interest-calculator', 'motorway-vignette-checker']);
export const isIndexHeld = (slug) => INDEX_HOLD.has(slug);

// Indexable only when approved, not index-held and on a production build; the
// quality gate must also pass (checked in the tests and by the manifest).
export const engineRobots = (tool, env = process.env) => (tool.status === 'APPROVED' && !isIndexHeld(tool.slug) && isProductionBuild(env) ? { index: true, follow: true } : { index: false, follow: true });
