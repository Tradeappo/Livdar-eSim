// The illustration of a tool, by its English slug: one transparent WebP per tool under
// public/toolkit/art/<slug>.webp, listed in art-manifest.json (written by
// scripts/tools-engine/build-art-manifest.mjs, never by hand). Localized pages and
// cards reuse the image of their English tool. A tool without an image shows none.
// The `v` query is the file's content hash, so a replaced image is fetched again.
// Server components only: the client bundles never carry the manifest.
import MANIFEST from './art-manifest.json' with { type: 'json' };
import { toolkitPublic } from './public-base.js';

export function toolArt(slug) {
  const m = slug ? MANIFEST[slug] : null;
  return m ? { src: toolkitPublic(`art/${slug}.webp?v=${m.v}`), w: m.w, h: m.h } : null;
}

export const ART_SLUGS = Object.keys(MANIFEST);
