# Wave 13c release candidate (prepared 2026-12-27)

Status: release candidate on `release/toolkit-wave13c-2026-12-27`, built on the Wave 13b candidate (cf36a773, which
has an independent PASS of 27 December 2026). It falls under the owner's standing approval of 2026-12-20
(independent validation before publication, live check, rollback) and the owner's instruction of 2026-12-27 to
publish validated independent improvements without waiting for a calendar date. No tool is added or approved here:
the 912 approved engine tools and the 1312 pages are the same as in Wave 13b. Nothing visible changes except the
sentence under the English hub title and the keyboard use of the place picker. The new design is not in this
candidate.

Publication needs an independent PASS on the exact commit. Wave 13c contains all of Wave 13b: if Wave 13b has not
been uploaded when this candidate passes, upload this one instead, so there is one deployment, not two.

## What ships, on top of Wave 13b

Items 3, 4, 6, 7 and 11 of the AEO and GEO audit (structured data and extraction aids), and one accessibility fix:

- One connected JSON-LD graph per tool page (629f7b23, 1289 tool pages). The WebApplication has the @id
  `<canonical>#app` and is named by the page's H1; the card name, where it is another name, is its `alternateName`
  (649 pages). The WebPage names it as `mainEntity`, and names its `publisher` (the Organization) and its
  `breadcrumb` (`<canonical>#breadcrumb`) by @id. On localized pages the WebSite node no longer says
  `inLanguage: en`.
- Citations (f794507a, 712 pages): the WebPage lists the sources the page lists, by the name it shows and the link,
  with no date the page does not show.
- Hubs (bd0052a0, 6d304b64): the 9 localized hubs emit a CollectionPage with an ItemList of the tools they show (367
  items in all) and the site nodes, as the English hub already does. The English hub sentence "Travel, relocate and
  explore with LIVDAR." becomes "922 tools, all running in your browser.": the number of cards the hub shows, from
  the build's catalogue, in the words of the localized hubs ("Everything is calculated in your browser"). It takes
  one line at 390 px, where the old sentence took two.
- IndexNow (c0ea9f03): the script's allowed set now includes the URLs that the Toolkit sitemaps list on production
  (1300), taken from the functions that write the sitemaps, so the two cannot drift. No submission was made; a
  submission still needs explicit paths and stays an owner or ops action.
- Extraction aids with no visible change (1865936d): each FAQ question is an h3 inside its summary (628 questions on
  170 pages), drawn exactly as before; each engine result table has a visually hidden caption with the name its
  region already carries, in the page's language (812 pages).
- The place picker works with the keyboard (9f9fe415, merged at abe69957). In the flight distance, flight time,
  nearest airport, city distance and airport lookup tools and their localized pages, an airport or city could only
  be chosen with a mouse: the arrow keys did nothing and Enter kept the typed text. The arrow keys now move through
  the matches, Enter takes the highlighted one, Escape closes the list, and `aria-activedescendant` names the
  highlighted option, as in the currency picker. Enter while an input method is composing does not pick a place.

## Checks run on abe69957

- `node --test tests/*.test.mjs`: 3826 tests, 3812 pass, 0 fail, 14 skipped (Atlas shards generated first).
- Every generator in sync (`--check`): build-docs, coverage-matrix, edge-paths, engine-loaders, quality-registry,
  readiness; `i18n-tm.mjs --report --check`; dash check 0; strategic data gate 0 findings (2 on baselined Atlas
  paths); i18n audit 0 untranslated strings.
- Production export: 1312 pages (936 English, 376 localized), 2763 files; `verify-toolkit-artifact.mjs
  --expect-localized`: 0 findings, 912 approved engine tools. Semantic digest: pages 1313, other 26,
  39c83c1fa4a5be829f295dabd2b2f718eecad5bfec4c5a523e5518202ba39e8b.
- Against the Wave 13b export (cf36a773): 0 pages added, 0 removed. Title, meta description, canonical, robots,
  hreflang alternates, H1 and html lang are identical on every page, and the 10 sitemaps are byte-identical. Visible
  text is identical on every page except the English hub sentence (the hidden captions not counted). JSON-LD changed
  on 1298 pages; every block parses and no @id reference is left dangling.
- Browser, local Worker with the export:
  - Nine pages at 390 and 1280 px, in their default state and with every details element open: pixel-identical to
    Wave 13b, except the English hub sentence and load-to-load noise in the cookie banner.
  - The English hub sentence takes one line at 390 px, so the search box sits 17 px higher than in Wave 13b; at
    1280 px nothing moves.
  - The 13 pages with a place picker pass a keyboard check: Enter takes the first match and the result follows;
    two presses of the down arrow and Enter take the third; Escape closes the list; `aria-activedescendant` always
    names an option that exists. A mouse still works, and no page logs an error.
  - Functional sweep of the 1312 pages at 390 px (one number, select or date input changed on every tool): every
    page answers 200, 0 console errors, 0 sideways scroll, a result on every tool page. The outcome is the same as on
    Wave 13b, where 1265 tools showed a new result after one changed input. Five did not, as expected: the angle unit
    of a calculation without angles, a time zone without clock changes, and the QR code kind for the same text. The
    36 tools with only text fields or pickers were checked separately; that check found the place picker fault
    fixed here.
  - axe-core 4.14 (WCAG 2.0 and 2.1, A and AA) on the 1312 pages at 390 px: 0 violations, 0 failed loads. On Wave 13b it found 0
    violations at 390 and at 1280 px.

## Deploy and live check

1. This session uploads the export of this exact commit to the livdar-toolkit Worker without traffic (`wrangler
   versions upload`, with the live version's settings: assets only, compatibility date 2026-11-01,
   auto-trailing-slash, 404 page, no bindings, workers.dev and previews off). The owner confirms the permission
   prompt. The release-queue thread switches the traffic. Cost delta: 0 (static assets on the existing Worker; no
   new resource).
2. A sample of pages in every language answers 200 with the expected title and canonical.
3. `/en/toolkit/` shows the new sentence; `/de/toolkit/` has a CollectionPage; the JSON-LD of a tool page has
   `#app`, `mainEntity` and, where the page lists sources, `citation`.
4. On `/en/toolkit/nearest-airport-finder/` a city can be chosen with the arrow keys and Enter.
5. The Wave 13b checks still hold (the week value only in a StandIn attribute, the ETA airside verdicts, the two
   tools held until 1 January answer the Toolkit 404 page).
6. Sitemap resubmission once, through the Search Console workflow.

## Rollback

Redeploy the previous version at 100%: Wave 13b if it was deployed, otherwise Wave 12
(`wrangler versions deploy 96a29d8c-0663-47c6-8bd9-dad14f6ad1c6@100% --name livdar-toolkit`).

## Not in this candidate

- Item 2 of the audit (one true date per page). A modified date that is right needs a per-page record of content
  changes at each release, and whether the label stays "Method checked on" is the owner's call.
- Items 5, 8, 9, 10 and 12 of the audit.
- The stand-in result that is still in the inline React data of 113 pages (script data, not text).
- Captions that say what each table shows, rather than the tool name (new translated strings).
- The 1 January release: the newest release with a PASS, plus the revert of the Wave 13a hold commit.
