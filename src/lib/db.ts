import { PrismaClient } from "@prisma/client";

// Standard PrismaClient — Neon works perfectly with the regular driver
// The DATABASE_URL (pooled) is used for queries, DIRECT_URL for migrations
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
