# Portfolio guardrails for agents and people (mandatory)

Source of truth: `Tradeappo/Livdar-eSim` `docs/finops/AGENT-GUARDRAILS.md`. Each application
repository carries a copy in its `AGENTS.md`, followed by facts that only apply to that
repository. These rules apply to Claude Code, Codex, ChatGPT agents, CI and people. When a rule
here and a task conflict, stop the billable or risky part, do the rest offline and ask the owner.

## 1. Infrastructure costs

- No paid plan activation, upgrade, add-on, new billable resource or operation with an
  unconfirmed incremental cost without the owner's explicit approval in the conversation.
  "It is probably free" is not confirmation: check the plan, the included quota and the usage
  so far, and write down the expected incremental cost before acting.
- Approved strategy: Cloudflare Workers Paid (5 USD a month base) for the portfolio, target
  5 to 8 USD a month in total. Anything outside the included Workers Paid quotas (KV, R2 writes,
  Durable Objects, Images, Browser Rendering, Logpush, Builds, Queues, D1 beyond the free tier)
  needs explicit approval with a usage estimate.
- Never keep two paid hosting subscriptions longer than the verified cutover requires.
  Vercel is cancelled only after every application and its databases run without it.
- Never create Vercel Sandboxes, premium runners or larger build machines.
- Do not change repository visibility, and never make a repository public to get free CI minutes.

## 2. Database transfer and compute limits

- Neon Free projects have a monthly limit of 5 GB public network transfer and 100 CU-hours per
  project. Passing either suspends the project's compute until the next billing period.
  Raising the limit by upgrading, or creating a new project to get fresh quota, is not allowed
  without approval: that is bypassing the quota.
- Production databases are read by the application only. Agents and tests never connect to a
  production or preview Neon database: no dumps, scans, schema pulls, `prisma db pull/push`,
  migrations, ad hoc `SELECT`s or load tests. Use a local Postgres, PGlite, fixtures and mocks.
- A production read is allowed only when it is the only way to answer a question the owner
  asked (for example "did invoices fail"), and then: one read-only statement, aggregates or ids
  only, no personal data columns, a small date window, and record it in the report.
- Large, shared, non-transactional data (snapshots, upstream API responses, media maps,
  reference tables) must not be re-read from Postgres on every cold start: use static files,
  CDN caching with `s-maxage` and ETag/304, a per-instance memo with a cheap version check, or
  an included key-value store. Postgres keeps customers, orders, bookings, payments and
  everything transactional.
- Every query that can return more than a few rows has a `LIMIT` or pagination. No `SELECT *`
  on tables with large columns. No polling a database faster than the business needs.
- The Neon transfer monitor (`scripts/finops/neon-transfer-monitor.mjs`, run from the private
  repository) alerts at 80 % of a project's monthly transfer. An alert stops all non-essential
  database traffic until the cause is found.

## 3. Build frequency

- Batch related changes and push once per reviewed batch. Never push to trigger a build, never
  push empty commits, never redeploy to "check".
- Preview deployments are off for automatic branch pushes. Where a project allows them, a
  preview is built only for a commit whose message contains `[preview]`, and only when a person
  needs it. Never write that tag to get CI or a build for an agent branch.
- A new branch that must never build on Vercel gets, in its first commit,
  `"git": {"deploymentEnabled": {"<branch>": false}}` in `vercel.json`.
- Never assume GitHub Actions or Cloudflare builds are free. Workflows use path filters,
  concurrency with cancel-in-progress, timeouts and short artifact retention.

## 4. Secret management

- Secrets live only in the provider's secret store (Vercel sensitive variables, Cloudflare
  Worker secrets, GitHub environment secrets) or the owner's password manager. Never in git,
  build logs, artifacts, reports, chat, issues or PR text, even redacted or encrypted.
- Never extract secrets from a platform through build logs, debug endpoints or by decrypting
  variables. Migrate secrets with supported export/import from their original provider, or ask
  the owner for the specific value through a secure form. Never regenerate a secret that signs
  existing data (session, document or IP-hash keys): copy the existing value.
- Private keys and certificates committed to any repository are treated as compromised: rotate
  them with the provider before removing them, and never revoke an active payment credential
  before its replacement is live and verified.
- Never print environment variable values. Listing names is allowed.

## 5. Production testing restrictions

- No real payments, refunds, orders (ONRC or otherwise), invoices, SMS or emails as part of
  testing. Use provider test modes, signed local test events and mocks.
- Production checks are limited to a few anonymous `GET` requests to public pages and health
  endpoints. No crawling, load tests or parity runs against routes that read the database while
  a database quota is under pressure.
- Staging and previews are always `noindex` and never receive production traffic, webhooks or
  DNS.
- Never pause, delete or disconnect a production project, origin, database or webhook until the
  replacement is verified in production and rollback is documented.

## 6. Caching and storage optimisation

- Static first: anything identical for all users is built once and served as a static asset or
  from the CDN with `Cache-Control: public, s-maxage=..., stale-while-revalidate=...`.
- Dynamic endpoints that are not personal send cache headers and an ETag; personal endpoints
  send `private, no-store`.
- Object storage: reuse the existing stores (Atlas R2 bucket, Contabo, the app's current Blob
  store) instead of creating new ones. R2 writes, new buckets and new KV namespaces need
  approval with a usage estimate inside the included quota.

## 7. API consumption limits

- Every third-party API call has a timeout, a retry limit with backoff and a daily budget
  where the provider charges per call (AI models, SMS, maps, hotel and event APIs).
- Responses that do not change per user are cached and shared between instances.
- Scheduled jobs run no more often than the data changes. A job that fails is fixed, not
  retried in a tight loop.

## 8. Deployment verification and rollback

- Before a deploy: local tests pass, the build passes, the plan and remaining quota are known,
  no other job of the same kind is running, and the expected incremental cost is written down.
- After a deploy: verify the live URL serves the new version (version or commit marker), run
  the parity and health checks, and record the commit, deployment id, tests and cost delta.
  API acceptance alone is not completion.
- Keep the previous production version available for instant rollback (previous Vercel
  deployment, previous Worker version) and write the rollback command in the report before
  switching traffic.
- Never change DNS, routes, payment webhooks or secrets in production before staging parity
  passed and rollback is documented.

## 9. Public repositories

- `Tradeappo/Livdar-eSim` is public, and so are its Actions logs and artifacts. Never put
  billing figures, other projects' data, Search Console data, customer data or security
  findings there; use `reports/private/` (gitignored) or the private `Tradeappo/seo-data`.
