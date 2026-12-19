# Consent audit and strict enforcement (2026-12-19)

Scope: every page livdar.com serves from this repository (Next.js on Vercel, the
LIVDAR Toolkit static export, the Atlas Worker). The audit was made on the live site
after the Wave 0 release and on the code at the integration head; the changes below are
on a working branch only and are not deployed.

## What was found

| # | Finding | Before a choice | Risk under GDPR and ePrivacy | Status |
|---|---------|-----------------|------------------------------|--------|
| 1 | Google Tag Manager (and through it GA4) loaded for every visitor in Consent Mode v2 *advanced* mode | GTM requested; GA4 sent cookieless pings (`gcs=G100`) | IP address and page data reach Google without consent; several EU regulators treat this as needing consent | Fixed: GTM loads only after statistics consent |
| 2 | `url_passthrough` set to true | Ad click ids carried in internal URLs | Unneeded once nothing measures a visitor without consent | Fixed: removed |
| 3 | Google Fonts loaded from fonts.googleapis.com and fonts.gstatic.com on every page | IP address sent to Google | LG München I, 20 January 2022 (3 O 17493/20): no legitimate interest for this transfer | Fixed: fonts self-hosted, same files and unicode ranges |
| 4 | No way to withdraw consent in the page; the policies said "delete the cookie" | n/a | Art. 7(3): withdrawing must be as easy as giving consent | Fixed: "cookie choice" link in every footer reopens the banner |
| 5 | Cloudflare Web Analytics beacon (static.cloudflareinsights.com) injected by the zone configuration on every page | Beacon requested, cookieless | Not described in the privacy policy | Open: owner decision (see below) |
| 6 | The V41 eSIM home loads images.unsplash.com and cdn.jsdelivr.net | IP address sent to those hosts | Third party requests before consent | Open: V41 design is frozen; reported only |
| 7 | Clarity | Not loaded before statistics consent; stopped and purged on withdrawal | Compliant already | No change |
| 8 | Affiliate script (marketing) | Injected by the front Worker only with marketing consent | Compliant already | No change |

## What changed (working branch)

- `lib/gtm-consent.js`: one consent-gated GTM loader, printed by `app/[lang]/layout.jsx`
  and by the Atlas Worker (`cloudflare/src/render.jsx`). The container is requested only
  when the consent cookie at the current version holds `statistics: true` (the boolean
  exactly), or when the banner grants it through `window.__livdarGtm`. Withdrawal deletes
  the `_ga`, `_ga_*`, `_gid` and `_gat` cookies, now and again after 1 and 3 seconds.
- Consent Mode v2 defaults stay (all denied, written first) as a second safeguard for a
  container that is already running when consent is withdrawn. `ads_data_redaction` stays.
- `components/ConsentBanner.jsx`: any link to `#cookie-settings` or any element with
  `data-consent-open` reopens the banner on the preferences view, pre-filled with the
  stored choice, and moves focus into it. The link is in `components/Footer.jsx`,
  `components/toolkit/ToolkitFooter.jsx` and the V41 footer (text only, after Cookies).
- Fonts: `app/fonts/` holds the ten woff2 files Google served for the same request, with
  their SIL Open Font License texts. `app/globals.css` declares them; Next.js bundles them
  into `/_next/static/media/`; the Atlas Worker build embeds them as content-addressed
  assets under `/_atlas/assets/fonts/`. The Toolkit export copies `app/fonts`.
- Policies (`lib/content/{en,de,ro}/legal.js`, `lib/content/legal.js`): rewritten to the
  strict model: no measurement before consent, the footer link for withdrawal, deletion
  of the Google Analytics cookies on withdrawal, fonts served from the site.
- Tests: `tests/gtm-consent-strict.test.mjs`, and the policy wording tests updated.

## Verification (local production build, Chromium)

- Before any choice, on /en/toolkit/, /en/, /en/privacy/: 0 requests to
  googletagmanager.com, google-analytics.com, fonts.googleapis.com, fonts.gstatic.com,
  clarity.ms; fonts load from the site.
- Reject: only the `livdar_consent` cookie, no third party request.
- The footer link reopens the banner on the preferences view, pre-filled, focused.
- Statistics granted: GTM and Clarity load once. Withdrawal: `_ga` deleted.
- Return visit with statistics consent: GTM loads at once, no banner.
- Atlas Worker (simulated production): the gated loader is printed, no Google font link,
  the fonts are served as `font/woff2` and are byte-identical to `app/fonts/`.
- Text metrics with a Chrome user agent: live (Google Fonts) and local (self-hosted)
  paragraphs and headings have identical widths, so the change is not visible.
- `npm test` 1392 pass, 0 fail; production build, dash check, i18n audit and edge
  paths pass.

## Effect on measurement

Strict loading means GA4 sees only visitors who accept statistics. Consent Mode
modelling of non-consenting visitors (which needs the cookieless pings) is no longer
possible, so reported sessions will fall to the consenting share. This is the accepted
cost of strict enforcement. Search Console, Bing Webmaster Tools and server side counts
are unaffected and remain the baseline for SEO monitoring.

## Open items for the owner

1. **Cloudflare Web Analytics**: either turn off the automatic injection for the zone
   (Cloudflare dashboard, Web Analytics, site settings) or keep it and add it to the
   privacy policy. It is cookieless, but it is a request to a third party before any
   choice. Changing it is a production configuration change and needs approval.
2. **V41 eSIM home third party assets** (Unsplash images, jsDelivr): the design is frozen;
   self-hosting them would be a visual-source change.
3. **Legal review**: the policy texts were updated to match the code exactly, but technical
   QA is not legal approval.
4. **GA4 admin**: confirm `tool_complete` is marked as a key event and that data
   retention is 14 months, as the policy states.

## Release

Nothing here is deployed. It reaches production only with the next approved release,
through the integration branch and the release procedure, after the full checks and a
browser check that no request to googletagmanager.com, google-analytics.com,
fonts.googleapis.com, fonts.gstatic.com or clarity.ms happens before consent.
