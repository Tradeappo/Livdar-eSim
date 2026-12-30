#!/usr/bin/env bash
# Vercel "Ignored Build Step" for livdar-site. Exit 0 = SKIP the build, exit 1 = BUILD.
#
# Policy (FinOps, 2026-12-17):
#   - Only production builds run. Previews are disabled on the project and are skipped
#     here as a second line of defence.
#   - A production build is skipped when nothing the site build reads changed since the last
#     successful production deployment (VERCEL_GIT_PREVIOUS_SHA): documentation, reports,
#     tests, CI config, the Cloudflare workers' own sources, prototypes and markdown.
#   - FAIL-SAFE: if the previous SHA is unknown or not in the clone, or git fails for any
#     reason, the build RUNS. This rule can only ever save a build, never block a real change.
#
# The project setting holds the same logic inline (it cannot depend on this file existing
# on the deployed commit); this file is the documented, tested source of truth for it:
#   INLINE (<= 256 chars):
#   [ "$VERCEL_ENV" = production ] || exit 0; git diff --quiet ${VERCEL_GIT_PREVIOUS_SHA:-x} HEAD -- . ':!docs' ':!reports' ':!tests' ':!.github' ':!cloudflare' ':!prototypes' ':!*.md' && exit 0; exit 1
[ "$VERCEL_ENV" = production ] || exit 0
git diff --quiet "${VERCEL_GIT_PREVIOUS_SHA:-x}" HEAD -- . ':!docs' ':!reports' ':!tests' ':!.github' ':!cloudflare' ':!prototypes' ':!*.md' && exit 0
exit 1
