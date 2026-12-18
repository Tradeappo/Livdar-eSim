# Instructions for work in this repository

This repository is public.

- Read `docs/seo-microtools/PRODUCT_STANDARDS.md` before adding or changing a
  LIVDAR Toolkit tool or page. It covers strategic relevance, currencies and
  the per-tool checks.
- Read `docs/seo-microtools/STRATEGIC_DATA_GATE.md` before adding any data or
  docs. SEO research, scores, weights, rankings and priority labels belong to
  the private seo-data repository.
- Never publish to production, push, or start a paid service without the
  owner's explicit approval, with these standing exceptions granted by the
  owner within the approved Microtools project scope:
  - commits and pushes to a session's own working branch (`claude/...`);
  - commits and pushes to the integration branch `feature/livdar-tools-batch-2`
    by the session responsible for integration, which merges the other
    sessions' work, resolves conflicts, groups changes into consolidated
    pushes and coordinates independent validation;
  - commits and pushes to the private seo-data repository;
  - one Vercel Preview per consolidated batch, only after all checks pass.
  These exceptions never cover production deployments or merges to `main`,
  force-pushes or history rewrites, DNS or routing changes, paid services,
  DataForSEO spending not authorized or any additional Ahrefs spending,
  exposure of proprietary strategic data, or duplicate and unnecessary
  deployments.
- House style: no en dash, em dash or minus sign variants (`npm run dashcheck`).
