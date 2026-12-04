# Consensusarb

Consensusarb compares prediction-market odds with the probabilities implied by the
prices of related assets, and lists events where the two disagree. The design is in
[docs/plans/2026-01-13-consensusarb-design.md](docs/plans/2026-01-13-consensusarb-design.md).

**Live demo:** [consensusarb.com](https://consensusarb.com). Market data is simulated
(`src/lib/mcp/*` returns sample values until the MCP data sources are connected),
the site is read-only, and nothing places real orders.

## Modes

| | Public preview (default in production) | Local paper trading |
|---|---|---|
| Market data | Simulated sample values | Simulated sample values |
| Database | None | libSQL/SQLite via `DATABASE_URL` |
| Event→asset mappings | Built-in seed mappings | Database (seed with `POST /api/mappings/seed`) |
| Paper trades, mapping edits | Refused with HTTP 403 | Enabled with `CONSENSUSARB_ENABLE_WRITES=true` |

## Local development

```bash
npm ci
npm run dev                      # http://localhost:3000, read-only unless writes are enabled
```

Paper trading locally:

```bash
export DATABASE_URL=file:./prisma/dev.db
npx prisma migrate deploy
CONSENSUSARB_ENABLE_WRITES=true npm run dev
```

## Checks

```bash
npm run lint
npm run typecheck
npm run build
npm test        # starts the production build locally and checks pages, links, API and read-only mode
```

`npm test` only talks to the local server it starts.

## Source and releases

- Source of truth: GitLab `eric/consensusarb` (default branch `master`, protected).
  GitHub `EricGrill/consensusarb` is a one-way copy of GitLab.
- GitLab CI runs the checks on every branch and merge request. A push to `master`
  deploys to Vercel, verifies that https://consensusarb.com serves that commit, and
  records the release in Linear. See [docs/rollout.md](docs/rollout.md).
