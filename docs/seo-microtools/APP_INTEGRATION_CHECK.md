# Toolkit to LIVDAR app links: check of 2026-12-17

Read-only comparison of this repository with `Tradeappo/city-pulse-app` at
dd37c49 (frontend). Nothing was changed in the app.

| What the toolkit uses | Where | What the app has | Result |
|---|---|---|---|
| Section CTAs `/#pulse`, `/#areas`, `/#work`, `/#stay`, `/#move` | `components/toolkit/engine/EngineToolPage.jsx`, `components/toolkit/catalog.js` | `pages/LivdarUnifiedPage.jsx` forwards exactly these five hashes to the inner app | match |
| `/walking-tour`, `/discover`, `/live-places`, `/live-move`, `/live-jobs` | `lib/toolkit/registry.js`, header and footer | routes of the same paths in the app router | match |
| Destination handoff: key `livdar:pulse-destination`, written only on livdar.com | `lib/tools-engine/destinations.js`, `EngineCta.jsx` | `lib/destinationSync.js` `SHARED_KEY`, read through `resolveDestination` | match |
| 25 destinations (`APP_DESTINATIONS`) | `lib/tools-engine/destinations.js` | `src/data/destinations.json` (25) | every name and id resolves; none missing on either side; coordinates within 30 km |

If the app adds, renames or removes a destination or a tab hash, update
`APP_DESTINATIONS` or the CTA paths here in the same change. The handoff
silently does nothing for a name the app cannot resolve.
