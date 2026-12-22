# Embeddable tools

Status: prepared on branch `claude/toolkit-embeds-2026-12-22`, not in any wave.
Publishing needs the owner's approval, because it changes a production response
header (framing) on the new paths.

## What it is

Other sites can show a LIVDAR tool in an iframe:

- `/en/toolkit/embed/<slug>/`: the tool alone (name, the tool, a credit line).
- `/en/toolkit/embed/`: the list of embeddable tools with their code and a copy button.

The goal is earned links. A site that embeds a tool usually keeps the plain link
under the frame, and that link points to the full tool page. The link inside the
frame belongs to livdar.com and does not count as a link from the other site.

## Rules

1. Only published engine tools (APPROVED, routed in production) of low risk.
   No regulated, health, finance or legal tool, and no tool that carries
   `simulation: true`. The first set is in `lib/toolkit/embeds.js` (12 tools:
   time zones, jet lag, flight distance and arrival time, days between dates,
   daylight saving dates, tip, currency exchange cost, shoe and clothing sizes,
   rent increase, fuel range). `tests/toolkit-embeds.test.mjs` checks each one.
2. Every embed page is `noindex, follow`, with its canonical on the tool page.
   No sitemap lists it and no Toolkit page links to it. The export also sends
   `X-Robots-Tag: noindex` on the embed paths.
3. No analytics, no consent banner, no cookie. The inline boot script marks the
   document (`html[data-embed]`): the CSS hides the banner. The layout's tag
   loaders run only with a valid first party consent cookie, which a framed page
   on another site does not see (SameSite=Lax, partitioned storage), so nothing
   loads. Results are computed in the visitor's browser. The only request is the
   static place list of the flight tools, with no visitor input in it.
4. Links inside the frame open in a new tab, never inside the frame.
5. The snippet holds one iframe and one plain, visible link with the tool's name.
   It has no hidden text, no keyword list, and no condition: the site may change
   or remove the link and the frame still works. Google's spam policies count
   "keyword rich, hidden or low quality links embedded in widgets" as link
   schemes. These links are none of those, but Google may still give them little
   weight. Value comes from relevant sites that choose to use the tool.
6. Same approved Toolkit components and styles as the tool pages (EngineTool,
   toolkit.css). No new illustration, icon or design.

## Headers

`scripts/finops/export-toolkit.mjs` adds one rule to `_headers`:

```
/en/toolkit/embed/*
  ! X-Frame-Options
  Content-Security-Policy: frame-ancestors *
  X-Robots-Tag: noindex
```

Workers static assets apply rules in UTF-8 order of the pattern, so `/*` (which
sets `X-Frame-Options: SAMEORIGIN`) runs first and the detach above removes it
for the embed paths only. Every other page keeps SAMEORIGIN.

Before release, check on the preview and again on production:

- `curl -sI <base>/en/toolkit/embed/tip-calculator/` has no `X-Frame-Options`, has
  `frame-ancestors *` and `X-Robots-Tag: noindex`;
- `curl -sI <base>/en/toolkit/tip-calculator/` still has `X-Frame-Options: SAMEORIGIN`;
- a test page on another origin frames the embed: the tool works, no banner,
  no request to googletagmanager.com, clarity.ms or the analytics beacon.

The export refuses to finish if an embed page is missing, is not noindex, has a
wrong canonical, or is in a sitemap.

## Rollback

Remove the embed rule from `_headers` and the embed pages from the artifact,
then deploy the previous Toolkit version (the usual Toolkit rollback). Embeds
already pasted on other sites then show the Toolkit 404 page; their links to the
tool pages keep working.

## Finding sites (no paid links)

No outreach is sent and no link is bought without the owner's approval. The
private list of candidate sites, and what was sent to whom, is kept in the
private seo-data repository.
