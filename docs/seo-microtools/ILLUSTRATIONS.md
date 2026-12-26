# Tool illustrations by slug

One illustration per tool, found by the tool's English slug. Localized pages and
cards reuse the image of their English tool. A tool without an image shows a
text-only card and no image beside its title, as before. No image is generated in
this repository: the library is made outside it, in the style the owner approved
("Livdar Soft Realistic 3D"), and only imported here.

## Contract

| | |
| --- | --- |
| Master (delivered) | `<slug>.png`, 1200 x 900 px (4:3), transparent background, no text, digits, logos, flags or faces |
| Web file (made here) | `public/toolkit/art/<slug>.webp`, 400 x 300 px, WebP with alpha, at most 20 KB |
| Display | tool cards up to 190 x 116 CSS px, tool title 96 x 80 (84 x 70 on phones), hub mini cards 56 x 42; `object-fit: contain`, so the 4:3 image keeps its shape |
| Alt text | empty: the image is decorative, the card and page carry the name |
| Slugs | the 1,000 slugs of the inventory: the ten original tools (`lib/toolkit/registry.js`) and the 990 engine pages (`lib/tools-engine/tools.js`) |

The masters are not committed (about 1 MB each); keep them with the external library.

## Import

```bash
node scripts/tools-engine/import-art.mjs <folder of masters> --dry-run
node scripts/tools-engine/import-art.mjs <folder of masters> --missing /tmp/missing-art.txt
```

- Checks each master: known slug, PNG with alpha, 4:3 within 2 %, at least 800 px
  wide, fully transparent corners. A file that fails is not written; the run lists
  every failure and exits non-zero.
- Converts locally with sharp (no network, no paid service): fit into 400 x 300,
  WebP quality from 86 down to 50 until the file is at most 20 KB.
- The ten original tools keep their approved art unless `--replace-originals` is
  given.
- Rewrites `lib/toolkit/art-manifest.json` (size and content hash per slug) and,
  with `--missing`, lists the slugs that still have no image.

`node scripts/tools-engine/build-art-manifest.mjs --check` (and `tests/toolkit-art.test.mjs`)
fails when the manifest is stale or an image breaks the rules.

## How the pages use it

- `lib/toolkit/art.js`: `toolArt(slug)` returns `{ src, w, h }` or `null`. The
  `src` carries `?v=<content hash>`, so a replaced image is fetched again although
  its file name stays the same. Only server components import it: the manifest
  never reaches a browser bundle (the test checks the client components).
- `components/toolkit/ToolCard.jsx` (`ToolCard`, `ToolArt`): hub cards, related
  tools, localized cards, hub "More tools" mini cards and the title of every
  engine tool page. `ToolPage.jsx` and `LocalizedToolPage.jsx` for the ten
  original tools.
- `components/toolkit/catalog.js` `ART` keeps only the three page images (hub hero,
  Walking Tour, Explore Cities).
- Cloudflare export (`scripts/finops/export-toolkit.mjs`): an image that no
  exported page or script references is removed, so tools on HOLD add nothing to
  the artifact. `toolkit/art/*` is served with `Cache-Control: public, max-age=86400`.

## Release

Images are imported on a working branch and reach production only in the
consolidated design release, after the full validation (UI/UX, SEO, CLS, LCP,
mobile performance, Cloudflare) and the owner's explicit approval.
