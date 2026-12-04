import type { PrismaClient } from '@prisma/client'
import { hasDatabase } from '../runtime/mode'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function databaseUrl(): string {
  return process.env.DATABASE_URL || 'file:./prisma/dev.db'
}

/**
 * Returns the Prisma client, created on first use. Callers must check
 * hasDatabase() first: the public preview runs without a database, and the
 * Prisma/libSQL modules are only loaded once a database is actually used.
 */
export async function getPrisma(): Promise<PrismaClient> {
  if (!hasDatabase()) {
    throw new Error('No database is configured for this deployment')
  }
  if (!globalForPrisma.prisma) {
    const [{ PrismaClient }, { PrismaLibSql }] = await Promise.all([
      import('@prisma/client'),
      import('@prisma/adapter-libsql')
    ])
    const adapter = new PrismaLibSql({ url: databaseUrl() })
    globalForPrisma.prisma = new PrismaClient({ adapter })
  }
  return globalForPrisma.prisma
}
