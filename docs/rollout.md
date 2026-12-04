# Rollout

Production is https://consensusarb.com, served by the Vercel project `consensusarb`.
`www.consensusarb.com` redirects permanently to the apex.

## Pipeline (`.gitlab-ci.yml`)

| Stage | Job | Runs on | What it does |
|---|---|---|---|
| verify | `verify` | every branch and MR | `npm ci`, lint, typecheck, build, `npm test` |
| deploy | `vercel-production` | protected `master` only | `vercel deploy --prod` of the exact commit, with `CI_COMMIT_SHA` as a build env |
| check | `verify-production` | protected `master` only | waits until `/version.json` names the commit, checks every page over HTTPS, that `POST /api/portfolio/trade` is refused, and the www redirect |
| release | `linear-release` | protected `master` only | records the verified release in the Linear pipeline "consensusarb.com production" |

Each stage runs only if the one before it passed. A merge to `master` is the only
way to release.

## CI/CD variables (masked, protected)

| Variable | Source |
|---|---|
| `VERCEL_TOKEN` | Doppler `erics-keys/dev_git` `VERCEL_TOKEN` |
| `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Vercel project `consensusarb` |
| `LINEAR_ACCESS_KEY` | Linear → Settings → Releases → "consensusarb.com production" → Generate access key |

## DNS

Namecheap BasicDNS. The apex `A` record points at Vercel (`76.76.21.21`) and `www`
is a `CNAME` to `cname.vercel-dns.com`. Email forwarding (Namecheap `eforward` MX
records and the SPF `TXT` record) must stay as it is.

## Rollback

Promote the previous production deployment in Vercel, or revert the commit on
`master` and let the pipeline release the revert.
