# Deployment checklist (engine tools)

Before merging `feature/livdar-universal-tools-seo`:

- [ ] Owner reviewed the preview tools on the Vercel preview (`/en/toolkit/lab/`).
- [ ] `npm test` passes (engine, gate, manifest, routing, tracker `--check`).
- [ ] `npm run qa`, `npm run regression`, `npm run dashcheck` pass.
- [ ] CI checks on the pull request pass.
- [ ] A production build (`VERCEL_ENV=production`) routes no engine tool unless approved; `/en/toolkit/lab/` answers 404.
- [ ] The Toolkit sitemap still lists 11 URLs (or exactly the approved additions).

After merge (production):

- [ ] `https://livdar.com/en/toolkit/` and the 10 tools answer 200 with unchanged titles and canonicals.
- [ ] An engine URL (for example `/en/toolkit/tip-calculator/`) answers 404 while it is HOLD.
- [ ] Main app regression: Pulse, Areas, Work, Stay, Move unchanged.

To publish one tool later: approval, `status: 'APPROVED'`, gate passes, hub card
and sitemap entry in the same change, then the checks above.
