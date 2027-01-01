# Tool illustrations by slug

One illustration per tool, found by the tool's English slug. Localized pages and
cards reuse the image of their English tool. A tool without an image shows a
text-only card and no image beside its title, as before. The style is the one the
owner approved ("Livdar Soft Realistic 3D"). Masters come from outside the
repository or from the scenes in `scripts/tools-engine/art/` (see Render); both go
through the same import.

## Contract

| | |
| --- | --- |
| Master (delivered) | `<slug>.png`, 1200 x 900 px, at least 800 x 600 (4:3), transparent background, no text, digits, logos, flags or faces |
| Web file (made here) | `public/toolkit/art/<slug>.webp`, 400 x 300 px, WebP with alpha, at most 20 KB |
| Display | tool cards up to 190 x 116 CSS px, tool title 96 x 80 (84 x 70 on phones), hub mini cards 56 x 42; `object-fit: contain`, so the 4:3 image keeps its shape |
| Alt text | empty: the image is decorative, the card and page carry the name |
| Slugs | the 1,000 slugs of the inventory: the ten original tools (`lib/toolkit/registry.js`) and the 990 engine pages (`lib/tools-engine/tools.js`) |

The masters are not committed (about 1 MB each); keep them with the external library.

## Render

`scripts/tools-engine/art/` draws masters from 3D objects with Blender on the CPU:
free, local, nothing is sent anywhere.

```bash
python -m venv /tmp/bv && /tmp/bv/bin/pip install bpy pillow
/tmp/bv/bin/python scripts/tools-engine/art/render.py <folder> [slug ...] [--part 1/2]
```

- `kit.py`: colours, materials, light, camera (it fits the frame by itself).
- `props.py`: the objects (coin, house, calendar, airliner, balance ...), reusable
  in any scene. More objects by theme: `props_travel.py`, `props_measure.py`,
  `props_home.py`, `props_science.py`, `props_things.py` (sport, food, music, devices),
  `props_works.py` (building, machines, crafts).
- Look (chosen by the owner on 27 December 2026): realistic and detailed. One to three
  large objects, seen from a three-quarter view (the camera stands 30 degrees to the
  right), every surface with its own texture and relief: `tex`, `wood`, `leather`,
  `paper`, `plastic`, `stone`, `rubber` in `kit.py`. A plain colour name gets the
  matching texture by itself. Avoid many small thin objects in a row and flat,
  frontal shapes: that look was rejected.
  A tool about a bare shape (a block, a bell curve, a pie) still gets a real material:
  `block` and `painted` (painted wood with bare edges), `stone`, `cardboard`, never one flat colour.
- No detail that reads as a brand (two overlapping circles on a bank card, a swoosh or
  three stripes on a shoe).
- `earth.jpg`: the globe's surface, painted from Natural Earth land data (public domain).
- `scenes.py` and `scenes_*.py`: one composition per tool, from its brief in
  `ILLUSTRATION_MANIFEST.md`. A new file of scenes must be imported in `render.py`.
  Where a brief asks for digits or labels, the scene leaves them out: the contract
  comes first.
- `render.py` skips masters that exist, so an interrupted run continues.
  For a quick look use `--width 320 --samples 4`. Scenes with clear glass (jar, beaker)
  get four times the samples by themselves, or the glass would come out grainy.

`scripts/tools-engine/render-art.py` holds the eight earlier scenes in the first look; they were
redrawn in `scenes_money.py` on 28 December 2026. Do not render from it.

## Import

```bash
node scripts/tools-engine/import-art.mjs <folder of masters> --dry-run
node scripts/tools-engine/import-art.mjs <folder of masters> --missing /tmp/missing-art.txt
```

- Checks each master: known slug, PNG with alpha, 4:3 within 2 %, at least 800 px
  wide, fully transparent corners. A file that fails is not written; the run lists
  every failure and exits non-zero.
- Converts locally with sharp (no network, no paid service): fit into 400 x 300,
  WebP quality from 86 down until the file is at most 20 KB; before it goes below 68,
  the transparency is saved more tightly and the picture is scaled with a softer
  kernel, which keeps detailed images (spokes, railings) clean.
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
