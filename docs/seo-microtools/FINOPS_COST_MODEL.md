# Toolkit FinOps cost model (2026-12-17)

Scope: the `/[lang]/toolkit/` pages only. Every engine tool computes in the browser; no toolkit page calls a server API (LIVE tools are BLOCKED, see `BLOCKED_ITEMS.md`). Cost is therefore driven by requests and bytes, not by compute.

## Measured inputs

Production-mode build (`VERCEL_ENV=production next build`, exit 0), served locally with `next start`, Chromium at 390 px, Chrome DevTools Protocol `encodedDataLength` (compressed bytes on the wire):

| Page | First view | Repeat view (cache warm from the hub) |
|---|---|---|
| `/en/toolkit/tip-calculator/` | 19 requests, 338 KB | 158 KB |
| `/en/toolkit/road-trip-fuel-cost-calculator/` | 22 requests, 239 KB | 38 KB |
| `/en/toolkit/` (hub) | 25 requests, 272 KB | 5 KB |

Third-party tags (consent, analytics) loaded only as far as the local server allowed them; the live site may add bytes.

## Assumptions (not measured)

- 1.3 page views per visit. No Livdar toolkit analytics exist yet, because nothing is published.
- Worst case for every view: 25 requests and 338 KB, all first views with no browser cache. This is an upper bound.

## Volumes per month

| Visits | Page views | Requests (upper bound) | Bytes (upper bound) |
|---|---|---|---|
| 10k | 13k | 0.33M | 4.3 GB |
| 100k | 130k | 3.25M | 43 GB |
| 1M | 1.3M | 32.5M | 429 GB |
| 10M | 13M | 325M | 4.3 TB |

## Cloudflare (prices read from developers.cloudflare.com on 2026-12-17)

- Static assets on Workers: "Requests to static assets are free and unlimited", with no charge for storing assets and no egress charge.
- Workers Paid: 5 USD a month, 10M requests and 30M CPU ms included, then 0.30 USD per extra million requests and 0.02 USD per extra million CPU ms.

| Visits | Static export, assets only (`finops/toolkit-static-export`) | Worker runs before each HTML view (1 request per view, about 1 ms CPU) |
|---|---|---|
| 10k | 0 USD | 0 USD on Free (well under 100k a day) |
| 100k | 0 USD | 0 USD on Free |
| 1M | 0 USD | 5 USD (Paid plan, 1.3M requests is inside the 10M included) |
| 10M | 0 USD | about 5.90 USD (13M requests: 3M extra at 0.30 USD) |

Caveat from the same docs: with Workers Caching turned on, cached static asset requests are billed at the Worker request rate. Keep it off for the toolkit, or add 325M requests at 10M visits (about 95 USD) to the model.

## Vercel (current origin)

The Vercel docs search returned no pricing page this session, so no Vercel price is quoted here. Price the volumes above (bytes as Fast Data Transfer, requests as Edge Requests) against the team's current plan in the Vercel dashboard before any traffic decision. The toolkit pages are SSG and static, so they invoke no Functions.

## What this means

- Up to 10M visits, serving the toolkit as static assets on Cloudflare costs 0 USD in hosting under the published rules. Adding a Worker on the HTML path stays under 6 USD a month.
- The real cost risks are not hosting: a LIVE provider (FX, travel advisories, hotels) billed per call, and any build-minute charges from rebuilding per batch. Both remain behind owner approval, per `AGENTS.md`.
- No paid plan, resource or deploy was created for this model.
