import { PrismaClient } from '@prisma/client';

// Reuse a single PrismaClient across hot-reloads in dev so we don't exhaust
// the MySQL connection pool. In production a fresh client per process is fine.
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
