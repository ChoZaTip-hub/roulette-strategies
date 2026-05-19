import "dotenv/config";
import pg from "pg";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const migrationsDir = join(__dirname, "..", "migrations");
const migrationFiles = [
  "001_add_strategy_rule_tables.sql",
  "002_add_purchase_expires_at.sql",
  "003_add_topup_payment_method.sql",
  "004_add_strategy_description.sql",
  "005_add_max_wins.sql",
  "006_add_phone_to_users.sql",
  "007_add_payment_prefs_and_card_stub.sql",
  "008_add_admin_tables.sql",
  "009_game_sessions_last_winning_number.sql",
  "010_game_sessions_fifteen_mode.sql",
  "011_referral_admin_bonus_indirect.sql",
  "012_min_units_card_crypto.sql",
  "013_game_sessions_session_undo_count.sql",
  "014_strategy_win_limit_unlimited_default.sql",
  "015_game_sessions_hidden_from_played_list.sql",
  "016_oauth_google_apple.sql",
];

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

try {
  for (const file of migrationFiles) {
    const sqlPath = join(migrationsDir, file);
    const sql = readFileSync(sqlPath, "utf8");
    await pool.query(sql);
    console.log(`Migration ${file} completed successfully.`);
  }
} catch (err) {
  console.error("Migration failed:", err?.message ?? String(err));
  if (err?.stack) console.error(err.stack);
  if (err?.cause) console.error("Cause:", err.cause);
  process.exit(1);
} finally {
  await pool.end();
}
