# Embeddable tools

Status: prepared on branch `claude/toolkit-embeds-2026-12-22`, not in any wave.
Publishing needs the owner's approval, because it changes a production response
header (framing) on the new paths.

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

Once the owner adds `CF_ANALYTICS_TOKEN` (Account Analytics Read) to
`livdar-seo-monitor`, steps 1 and 2 run there as a daily job and store the counts in
its private bucket. Until then they can be run by hand with the same token.

## Rollback

Remove the embed rule from `_headers` and the embed pages from the artifact,
then deploy the previous Toolkit version (the usual Toolkit rollback). Embeds
already pasted on other sites then show the Toolkit 404 page; their links to the
tool pages keep working.

## Finding sites (no paid links)

No outreach is sent and no link is bought without the owner's approval. The
private list of candidate sites, and what was sent to whom, is kept in the
private seo-data repository.
