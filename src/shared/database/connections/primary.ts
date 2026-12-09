import { drizzle } from "drizzle-orm/node-postgres";

/**
 * Primary PostgreSQL connection (SPEC-007 / ADR-007).
 *
 * drizzle-orm v1-rc changed its API: drizzle() now accepts a connection string
 * directly instead of a pg.Pool instance. Credentials stay server-side only.
 */
function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL environment variable is not set.");
  }
  return url;
}

/** Drizzle ORM instance backed by the primary PostgreSQL connection pool. */
export const primaryDb = drizzle(getDatabaseUrl());

export type PrimaryDb = typeof primaryDb;
