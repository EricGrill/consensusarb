// Runtime mode for Consensusarb.
//
// The public site (consensusarb.com) runs as a read-only preview: market data is
// simulated, nothing is stored, and every write endpoint (paper trades, mapping
// edits, seeding) refuses requests. Local development keeps the full paper-trading
// workflow by setting DATABASE_URL and CONSENSUSARB_ENABLE_WRITES=true.

/** True when a database is configured, or when running locally (dev.db default). */
export function hasDatabase(): boolean {
  if (process.env.DATABASE_URL) return true
  return process.env.NODE_ENV !== 'production'
}

/** Paper-trading and mapping writes are opt-in and need a database. */
export function writesEnabled(): boolean {
  return process.env.CONSENSUSARB_ENABLE_WRITES === 'true' && hasDatabase()
}

export const READ_ONLY_MESSAGE =
  'This Consensusarb deployment is a read-only preview. Paper trading and mapping edits are disabled.'
