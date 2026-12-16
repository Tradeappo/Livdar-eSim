# Rollback plan

The engine work is on a branch. Nothing is in production, so there is nothing
to roll back today.

If the branch is merged later:

1. **Instant**: Vercel project livdar-site, promote the previous production
   deployment (Instant Rollback). No rebuild.
2. **In code**: revert the merge commit on `main`; the next production build
   removes the engine routes.
3. **Partial**: set a tool back to `HOLD` in `lib/tools-engine/tools.js`; a
   production build stops routing it. `LIVDAR_ENGINE_PREVIEW=0` turns off all
   preview routes on non-production builds.

Production deployments of 2026-12-16 (separate projects, separate rollback):

| Project | Current production | Previous (rollback target) |
|---|---|---|
| city-pulse-app (livdar.com app) | dpl_4ULiAmJ2BtWm6miaiC7FQjGj1YUe | dpl_8gEVBs6Evkwd4mDFdFzx4LMFweiq |
| livdar-site (/en/toolkit/) | dpl_HzqDbFdV4UqQ9BvfKdV7U9wsvRcy | dpl_98nFuSiRJidEz5zduoix1LSnrZhL |
