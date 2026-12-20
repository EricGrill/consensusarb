# Rollout

Production is https://consensusarb.com, served since 2026-12-20 by the Coolify
service `consensusarb` (project `public-sites` on kamino) on the DigitalOcean
droplet lando (157.245.85.115). Traefik on lando does TLS (Let's Encrypt) and the
redirects: `www.consensusarb.com` and `http://` redirect permanently to
`https://consensusarb.com`. The Vercel project `consensusarb` is kept as a rollback.

## Pipeline (`.gitlab-ci.yml`)

| Stage | Job | Runs on | What it does |
|---|---|---|---|
| verify | `verify` | every branch and MR | `npm ci`, lint, typecheck, build, `npm test` |
| deploy | `build-image` | protected `master` only | builds `deploy/web.Dockerfile` with `CI_COMMIT_SHA` baked in, pushes `$CI_REGISTRY_IMAGE/web:<sha>` |
| deploy | `production` | protected `master` only | SSH to kamino: `coolify-release consensusarb <sha>` copies the image to lando, sets `IMAGE_TAG`, redeploys, smoke-tests, rolls back on failure |
| check | `verify-production` | protected `master` only | waits until `/version.json` names the commit, checks every page over HTTPS, that `POST /api/portfolio/trade` is refused, and the www redirect |
| release | `linear-release` | protected `master` only | records the verified release in the Linear pipeline "consensusarb.com production" |

Each stage runs only if the one before it passed. A merge to `master` is the only
way to release.

The Coolify service is built from `deploy/coolify/docker-compose.yml`. When that
file changes, PATCH it to the service by hand (`docker_compose_raw`, base64). The
only Coolify env var is `IMAGE_TAG`; the site has no runtime secrets.

## CI/CD variables (protected)

| Variable | Source |
|---|---|
| `KAMINO_DEPLOY_KEY` (file) | deploy key that may only run `coolify-release` on kamino |
| `LINEAR_ACCESS_KEY` | Linear → Settings → Releases → "consensusarb.com production" → Generate access key |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | unused since the move; kept for a Vercel rollback |

## DNS

Namecheap BasicDNS: `@` and `www` are A records to `157.245.85.115` (lando).

Keep the domain's mail setting on Namecheap email forwarding (`EmailType=FWD`), which
publishes the `eforward` MX records and the SPF `TXT` record. When editing hosts with
the Namecheap API, always pass `EmailType=FWD`: `setHosts` replaces every record.

## Rollback

Revert the commit on `master` and let the pipeline release the revert
(coolify-release also rolls back by itself when a release fails its smoke test).
To go back to Vercel, point DNS back at Vercel's records (`@` A `216.150.1.1` and
`216.150.16.1`, `www` CNAME `10ac0d2b3ac9f121.vercel-dns-016.com.`); the backup of
the pre-move records is in the homelab repo, `public-sites/dns-backups/`.
