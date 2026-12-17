# UX audit: tool first, SEO content below

Run on 2026-12-17 with Playwright on a local preview build, after the merge of
batch 5: 151 URLs (every engine page including the 7 unit converters, every
Toolkit tool, every localized page and the 9 language hubs) at two viewports,
390 x 844 and 1280 x 800. 302 of 302 page loads answered 200.

| Check | Result |
|---|---|
| Order of blocks: hero, tool, continue cards, then the SEO folds (how it works, method, limits, FAQ, sources) | every tool page (the 9 language hubs list tools and have no tool of their own) |
| First input above the fold on a phone | 142 of 142 tool pages; median 281 px from the top, highest 350 px |
| Input font size at least 16 px (no zoom on focus in iOS Safari) | every input |
| Every input has a label | every input |
| Horizontal overflow | none |
| Console errors | none |
| Tap targets under 40 px | before the fix: only the text buttons `.tk-link-btn` ("clear saved stays", "use my location", 17 px high); after: none under 24 px, `.tk-link-btn` 43 px |

Fix: `.tk-link-btn` gets 13 px of vertical padding offset by a negative margin
of the same size, so the tap target is 43 px high and the layout does not
move: the positions of every element of the three pages with such a button
were compared before and after, and only the button's own box changed.
Checkboxes already had full-width labels (306 px). Inline links inside
text ("Read the official advice") are exempt, as in WCAG 2.5.8.

The other session's audit of the same day (branch
claude/compassionate-einstein-6bmpjj, 304 of 304 checks) added stat values that
never break inside a number; both are merged.

`tests/toolkit-ux-order.test.mjs` keeps the order of blocks in every page
template and the tap-target rule.
