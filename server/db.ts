import { existsSync, readFileSync } from "node:fs";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@shared/schema";

/**
 * Render: переменные из вкладки Environment попадают в process.env.
 * Secret Files лежат в /etc/secrets/<имя> и в process.env НЕ дублируются —
 * подхватываем типичные варианты.
 */
function mergeDatabaseUrlFromRenderSecrets(): void {
  if (process.env.DATABASE_URL?.trim()) return;

  const secretPaths = ["/etc/secrets/DATABASE_URL", "/etc/secrets/database_url"];
  for (const p of secretPaths) {
    try {
      if (existsSync(p)) {
        const v = readFileSync(p, "utf8").trim();
        if (v) {
          process.env.DATABASE_URL = v;
          return;
        }
      }
    } catch {
      /* ignore */
    }
  }

  const dotEnvSecret = "/etc/secrets/.env";
  try {
    if (!existsSync(dotEnvSecret)) return;
    const content = readFileSync(dotEnvSecret, "utf8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      if (key !== "DATABASE_URL") continue;
      let v = trimmed.slice(eq + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      if (v) process.env.DATABASE_URL = v;
      return;
    }
  } catch {
    /* ignore */
  }
}

mergeDatabaseUrlFromRenderSecrets();

const databaseUrl = process.env.DATABASE_URL?.trim();

if (!databaseUrl) {
  console.error(`
[db] FATAL: DATABASE_URL пустой или не задан.

На Render проверьте по шагам:
  1) Откройте именно ваш **Web Service** (сайт), НЕ отдельную карточку Postgres.
  2) Меню слева → **Environment** → **Environment Variables**.
  3) Должна быть строка:
       Key:   DATABASE_URL
       Value: полный URI из Postgres → **Connect** → **Internal Database URL**
     (или External, если сервис не в одной сети с БД.)
  4) Нажмите **Save Changes**, затем **Manual Deploy** → **Deploy latest commit**.

Если строку подключения вы положили только в **Secret Files**:
  - либо продублируйте её в **Environment** как DATABASE_URL,
  - либо создайте Secret File с именем **DATABASE_URL** (тогда приложение прочитает /etc/secrets/DATABASE_URL),
  - либо файл **.env** с строкой DATABASE_URL=...
`);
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
