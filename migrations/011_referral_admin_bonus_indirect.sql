-- Referral admin promotion % on users + snapshot columns on referral_rewards + multi-level payouts table
-- Idempotent; requires referral_rewards (created on first app boot or prior migration).

ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_admin_bonus_percent double precision NOT NULL DEFAULT 0;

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
