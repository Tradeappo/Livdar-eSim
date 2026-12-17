# Infrastructure and FinOps guardrails

These instructions apply to all automated and human changes. Preserve existing product, SEO, security and publication requirements.

- No paid plan activation, upgrade, new billable resource or operation with unconfirmed incremental cost without explicit owner approval.
- Before any build/deploy, check account plan, remaining quota, expected incremental cost, and existing running jobs. If unavailable, stop the billable operation; continue offline work.
- Batch related changes; do not deploy per edit. Prefer local tests and existing free resources. Never assume GitHub Actions or Cloudflare builds are free.
- Keep production deployment and preview deployment separate. Verify Vercel ignore-build rules and do not bypass them for agent-generated branches.
- Measure project-level cost, distinguish full billing totals from sampled attribution, and preserve rollback.
- Never alter DNS, payment webhooks, secrets, or production routing until staging parity is tested and rollback is documented. Never expose secrets.
- Preserve APPROVED/HOLD/BLOCKED gates, canonicals, hreflang, URLs, sitemap and robots directives.
- Record actual commit, deployment, tests, and cost delta. Do not claim completion from API acceptance alone.
- Reuse existing Atlas Workers and R2; do not duplicate them. Do not delete the Vercel origin until production parity and rollback are confirmed.
