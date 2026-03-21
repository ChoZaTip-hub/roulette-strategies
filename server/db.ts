import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@shared/schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error(
    "[db] FATAL: DATABASE_URL is not set. On Render: create Postgres, link it to the Web Service, or add DATABASE_URL in Environment.",
  );
  process.exit(1);
}

/** Render / Neon / most cloud Postgres require SSL; localhost does not */
function poolSslOption(url: string): pg.PoolConfig["ssl"] {
  if (process.env.DATABASE_SSL === "false") return undefined;
  try {
    const normalized = url.replace(/^postgresql:/i, "http:");
    const { hostname } = new URL(normalized);
    if (hostname === "localhost" || hostname === "127.0.0.1") return undefined;
    return { rejectUnauthorized: false };
  } catch {
    return undefined;
  }
}

export const pool = new pg.Pool({
  connectionString: databaseUrl,
  ssl: poolSslOption(databaseUrl),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

export const db = drizzle(pool, { schema });
