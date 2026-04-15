/**
 * Idempotent DDL for referral admin bonus + indirect rewards.
 * Same logic as server/index.ts boot; run anytime (CI, Render shell, local).
 */
import "dotenv/config";
import { pool } from "../server/db";

async function main() {
  try {
    await pool.query(
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_admin_bonus_percent double precision NOT NULL DEFAULT 0;`,
    );
    await pool.query(`
ALTER TABLE referral_rewards
  ADD COLUMN IF NOT EXISTS admin_bonus_percent double precision NOT NULL DEFAULT 0;
ALTER TABLE referral_rewards
  ADD COLUMN IF NOT EXISTS total_percent_applied double precision;
UPDATE referral_rewards
  SET total_percent_applied = CAST(percent_used AS double precision)
  WHERE total_percent_applied IS NULL;
ALTER TABLE referral_rewards
  ALTER COLUMN total_percent_applied SET NOT NULL;
ALTER TABLE referral_rewards
  ALTER COLUMN total_percent_applied SET DEFAULT 0;
`);
    await pool.query(`
CREATE TABLE IF NOT EXISTS referral_indirect_rewards (
  id SERIAL PRIMARY KEY,
  beneficiary_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_invitee_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  depth INTEGER NOT NULL,
  topup_id INTEGER NOT NULL REFERENCES unit_topups(id) ON DELETE RESTRICT,
  percent_used double precision NOT NULL,
  units_granted INTEGER NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT referral_indirect_invitee_depth_uidx UNIQUE (source_invitee_user_id, depth)
);
CREATE INDEX IF NOT EXISTS referral_indirect_beneficiary_idx ON referral_indirect_rewards (beneficiary_user_id);
`);
    console.log("[apply-referral-schema] Done.");
  } finally {
    await pool.end();
  }
}

main().catch((e: unknown) => {
  console.error("[apply-referral-schema] Error:", e);
  if (e instanceof Error && e.stack) console.error(e.stack);
  process.exit(1);
});
