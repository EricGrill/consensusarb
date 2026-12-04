// /version.json names the commit this deployment was built from. CI passes
// CI_COMMIT_SHA as a build env, and the production check compares it with the
// commit it released.
export const dynamic = 'force-static'

export function GET() {
  const commit = process.env.CI_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || 'unknown'
  return Response.json({ name: 'consensusarb', commit })
}
