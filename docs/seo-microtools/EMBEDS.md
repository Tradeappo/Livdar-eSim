# Embeddable tools

Status (26 December 2026): approved by the owner and merged into the 1 January 2027
release candidate (`release/toolkit-2027-values`, merge e8e38d7c). Not live yet.

Until that release is deployed, every `/en/toolkit/embed/` URL answers the Toolkit
404 page on livdar.com. This is expected, not a fault:

- the live Toolkit build is Wave 12 (88203bbe), which has no embed pages;
- no live page links to them: on 26.12.2026 the live tool pages had no embed link and
  `/sitemap/en-toolkit.xml` listed no embed URL;
- in the release candidate, the gallery and the 12 pages answer 200 (local Workers
  runtime, 26.12.2026).

The pages become public with the 1 January release, through the migration session,
after the verifier's PASS on the final candidate. See "Routing and languages" and
"Live check after the deploy" below.

## What it is

Other sites can show a LIVDAR tool in an iframe:

- `/en/toolkit/embed/<slug>/`: the tool alone (name, the tool, a credit line).
- `/en/toolkit/embed/`: the list of embeddable tools with their code and a copy button,
  three integration steps (copy, paste into an HTML block of WordPress, Wix,
  Squarespace or any page, adjust the height) and a one line privacy statement.

The goal is earned links. A site that embeds a tool usually keeps the short line
under the frame ("Tip Calculator by LIVDAR"), whose link points to the full tool page. The link inside the
frame belongs to livdar.com and does not count as a link from the other site.

## Rules

1. Only published engine tools (APPROVED, routed in production) of low risk.
   No regulated, health, finance or legal tool, and no tool that carries
   `simulation: true`. The first set is in `lib/toolkit/embeds.js` (12 tools:
   time zones, jet lag, flight distance and arrival time, days between dates,
   daylight saving dates, tip, currency exchange cost, shoe and clothing sizes,
   rent increase, fuel range). `tests/toolkit-embeds.test.mjs` checks each one.
2. Every embed tool page is `noindex, follow`, with its canonical on the tool
   page, and no sitemap lists it. The export also sends `X-Robots-Tag: noindex`
   on those paths. The gallery `/en/toolkit/embed/` is an ordinary page: indexable,
   in the English Toolkit sitemap, not framable, and linked by one small "Embed
   this tool on your site" line on the 12 English tool pages only.
3. No analytics, no consent banner, no cookie. The inline boot script marks the
   document (`html[data-embed]`): the CSS hides the banner. The layout's tag
   loaders run only with a valid first party consent cookie, which a framed page
   on another site does not see (SameSite=Lax, partitioned storage), so nothing
   loads; the embed CSP blocks the tag loaders and the beacon in any case
   (see Headers). Results are computed in the visitor's browser. The only request is the
   static place list of the flight tools, with no visitor input in it.
4. Links inside the frame open in a new tab, never inside the frame.
5. The snippet holds one iframe and one visible line, "<tool name> by LIVDAR",
   in which only the brand is linked (to the tool page): a natural, branded
   anchor, not the keyword of the tool.
   It has no hidden text, no keyword list, and no condition: the site may change
   or remove the link and the frame still works. Google's spam policies count
   "keyword rich, hidden or low quality links embedded in widgets" as link
   schemes. These links are none of those, but Google may still give them little
   weight. Value comes from relevant sites that choose to use the tool.
6. Same approved Toolkit components and styles as the tool pages (EngineTool,
   toolkit.css). No new illustration, icon or design.

## Frame height

An iframe has one fixed height; the content does not. `EMBED_HEIGHTS` fits a 340 px
frame, which is what a phone shows, and stays in the snippet. On 26.12.2026 the 12 embeds were
framed from another origin at 260 to 720 px (local export of 4cce0964): all work, none
overflows sideways, none makes a request to another host. The fixed height leaves up to about 580 px
of blank space in a 640 to 720 px column (jet lag) and scrolls inside a sidebar under
340 px. The gallery therefore lists both heights per tool (`EMBED_FIT`).

What all three heights cover: the opening state, every select option, sizes between two chart
sizes, and amounts up to 25,000,000 in one field or in all of them, in visitor time zones that
change their clocks. What they leave out, so it can scroll inside the frame: an opened "More
options" panel, and amounts above 25,000,000. Frames under 260 px were not measured.

On 28.12.2026 long amounts (they wrap onto more lines) raised three snippet heights: tip 760 to
840, currency exchange cost 760 to 900, rent increase 840 to 900. Suggested heights went up for
jet lag, clothing size, tip, currency exchange cost and rent increase.

The design after 1 January (sliders, segmented choices, headline result) changes the layout, so all
heights were measured again on 28.12.2026 on its local export, with the same states and widths, from
London and New York. The same script gives, on the 1 January export, heights that the published
values cover.

Measure with a visitor time zone that changes its clocks, not UTC. The daylight saving tool opens on
the visitor's zone: 652 px of content in UTC, 1711 px in London, at a 340 px frame. Its height was
680 until 26.12.2026 and is now 1740; jet lag went from 1540 to 1620.

## Headers

The lines come from `scripts/finops/toolkit-headers.mjs`, which the export and the
tests share. One rule is added to `_headers`:

```
/en/toolkit/embed/:slug/
  ! X-Frame-Options
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; frame-ancestors *
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), display-capture=(), publickey-credentials-get=(), publickey-credentials-create=()
  X-Robots-Tag: noindex
```

Workers static assets apply rules in UTF-8 order of the pattern, so `/*` (which
sets `X-Frame-Options: SAMEORIGIN`, `nosniff` and the referrer policy) runs first
and the detach above removes only X-Frame-Options, only for the 12 embed tool pages.
The `:slug` placeholder matches one path segment: the gallery itself does not
match, keeps SAMEORIGIN and gets no CSP, so the consented analytics of an
ordinary Toolkit page still work there.

What this changes, and what it does not:

- Only the 12 pages `/en/toolkit/embed/<slug>/` may be framed. Every other Toolkit
  page keeps `X-Frame-Options: SAMEORIGIN` and gets no CSP. The export computes
  the headers of every exported page and refuses to finish if any other page could
  be framed or an embed page lacks its policy. A unit test does the same for
  every sitemap URL, the gallery and look-alike paths (`/en/toolkit/embed`, `/embedded/`,
  `/embed-calculator/`, `/de/toolkit/embed/...`).
- The embed CSP lets the page run only its own scripts and fetch only from its own
  origin. Google Tag Manager, Clarity and the analytics beacon cannot load in an
  embed even for a visitor who accepted cookies on livdar.com.
- The embed pages have no forms, logins, cookies or personal data. A site that
  frames them cannot read or change anything in them (different origin), so
  allowing framing does not open clickjacking on anything sensitive. The credit
  link opens in a new tab.
- The snippet sites copy carries
  `sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`:
  the frame cannot navigate the host page, submit forms or open dialogs there.

Local check, without a deploy (`node <scratch>/embedsec.mjs` pattern): the
artifact is served with the headers computed from its `_headers`, on another
origin, with the copied snippet and a consent cookie already set. For each of the
12 embeds: tool works, no CSP report and no error on a normal load, no external
request, no cookie; an injected GTM script, a fetch to another host and a
top-level navigation are all blocked; geolocation is off; the credit link opens a
new tab. The tool pages, the hub and `/en/toolkit/embedded/` refuse to render in a
frame on another origin.

Before release, check on the preview and again on production:

- `curl -sI <base>/en/toolkit/embed/tip-calculator/` has no `X-Frame-Options`,
  has the CSP above (ending in `frame-ancestors *`), the Permissions-Policy and
  `X-Robots-Tag: noindex`;
- `curl -sI <base>/en/toolkit/tip-calculator/` and `<base>/en/toolkit/` still have
  `X-Frame-Options: SAMEORIGIN` and no Content-Security-Policy;
- a test page on another origin frames the embed: the tool works, no banner,
  no request to googletagmanager.com, clarity.ms or the analytics beacon.

The export also refuses to finish if an embed page is missing, is not noindex,
has a wrong canonical, or is in a sitemap.

## Measuring adoption

Counts only. Nothing is added to the embed pages, and no IP address, user agent or
personal data is stored.

1. Embed loads per tool: Cloudflare zone analytics (GraphQL, Free plan), dataset
   `httpRequestsAdaptiveGroups`, filter `clientRequestPath_like: "/en/toolkit/embed/_%"` (the `_` leaves the gallery out)
   and `requestSource: "eyeball"`, grouped by `clientRequestPath` and day. It counts
   page loads, not people, and cannot tell which site framed the tool (the referring
   host is not available on this plan).

   ```graphql
   query ($zone: String!, $from: Date!, $to: Date!) {
     viewer { zones(filter: { zoneTag: $zone }) {
       httpRequestsAdaptiveGroups(limit: 1000, filter: {
         date_geq: $from, date_leq: $to, requestSource: "eyeball",
         clientRequestPath_like: "/en/toolkit/embed/_%" }) {
         count
         dimensions { date clientRequestPath }
       }
     } }
   }
   ```

2. Visits from embeds to LIVDAR:
   - the credit inside the frame opens the tool page with the embed page as referrer
     (same origin, full path): Web Analytics (RUM) views of tool pages whose
     `refererPath` contains `/toolkit/embed/`;
   - the line under the frame on the host site sends only the host's origin
     (referrer policy): RUM `refererHost` on the tool page, and the session source
     in GA4 for visitors who consented.

3. Links: the Links report in Search Console lists the sites that link to the tool
   pages; check the hosts found in step 2 against it once a month.

Steps 1 and 2 run as a daily job of `livdar-seo-monitor`, which stores the counts in
its private bucket: `rum/<day>-embeds.json`, and `fromEmbeds` in `rum/<day>.json`. Its
`CF_ANALYTICS_TOKEN` (Account Analytics Read and Zone Analytics Read) has been in
place since 25.12.2026. The job runs at 00:45 UTC and reports the previous day.
Before the release, any count on `/en/toolkit/embed/` is a 404 (see "Status").

## Routing and languages

Read from the live `livdar-origin-fallback` Worker on 26.12.2026:

- Every `/en/toolkit/` path goes to `livdar-toolkit`, and its answer is returned as is,
  a 404 included (`x-livdar-origin: toolkit`). The embed pages need no change in that
  Worker: they answer as soon as the deployed artifact holds them.
- The affiliate wrapper already skips `/en/toolkit/embed` (`LIVDAR_NO_AFFILIATE`). A
  direct visit therefore gets neither the `impact-site-verification` meta nor the
  marketing gate script.
- For the other Toolkit languages, a 404 from `livdar-toolkit` falls back to the site
  Worker. For example, `/de/toolkit/embed/tip-calculator/` answers the site's 404 page.

Embed pages exist only in English, for the 12 slugs in `EMBED_SLUGS`:
`generateStaticParams` returns the language `en` only. Another language or another
slug answers 404 by design, and no page links there. The link check of the candidate's
export on 26.12.2026 found 13 embed URLs (the gallery and the 12 pages), all existing,
none outside English, linked only from the 12 English tool pages.

The export stops if an embed page or the gallery is missing (`missing embed`, `missing
embed gallery` in `scripts/finops/export-toolkit.mjs`), so a deployed artifact cannot
lack one.

A path under `/en/toolkit/embed/` that is not one of the 12 also gets the embed
headers, because the `_headers` rule matches any slug. That path is the Toolkit 404
page: noindex, with nothing on it to act on.

## Live check after the deploy

1. `/en/toolkit/embed/` answers 200 with `X-Frame-Options: SAMEORIGIN`, is indexable,
   and is listed in `/sitemap/en-toolkit.xml`.
2. Each of the 12 `/en/toolkit/embed/<slug>/` pages answers 200 with:
   - `x-livdar-origin: toolkit` and `X-Robots-Tag: noindex`;
   - `frame-ancestors *` in the CSP and no `X-Frame-Options`;
   - no `Set-Cookie` and no `impact-site-verification` meta.
3. `/en/toolkit/tip-calculator/` keeps `X-Frame-Options: SAMEORIGIN` and links
   `/en/toolkit/embed/#tip-calculator`.
4. `/de/toolkit/embed/tip-calculator/` still answers 404.
5. One embed works inside a cross-site iframe: it computes, its credit link opens in a
   new tab, and it makes no third party request.

## Rollback

Remove the embed rule from `_headers` and the embed pages from the artifact,
then deploy the previous Toolkit version (the usual Toolkit rollback). Embeds
already pasted on other sites then show the Toolkit 404 page; their links to the
tool pages keep working.

## Finding sites (no paid links)

No outreach is sent and no link is bought without the owner's approval. The
private list of candidate sites, and what was sent to whom, is kept in the
private seo-data repository.
