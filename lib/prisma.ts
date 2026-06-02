/**
 * lib/prisma.ts
 * Prisma Client singleton.
 *
 * Next.js hot-reload creates new module instances during development,
 * which would exhaust the DB connection pool without this pattern.
 * We attach the client to `globalThis` so it survives across reloads.
 */

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
