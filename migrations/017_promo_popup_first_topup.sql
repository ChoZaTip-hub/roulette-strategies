ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS promo_popup_enabled boolean NOT NULL DEFAULT true;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS promo_popup_delay_seconds integer NOT NULL DEFAULT 3;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS first_topup_bonus_percent integer NOT NULL DEFAULT 100;

ALTER TABLE users ADD COLUMN IF NOT EXISTS promo_topup_code varchar(8);

CREATE UNIQUE INDEX IF NOT EXISTS users_promo_topup_code_unique
  ON users (promo_topup_code)
  WHERE promo_topup_code IS NOT NULL AND promo_topup_code <> '';

CREATE TABLE IF NOT EXISTS first_topup_promo_grants (
  id serial PRIMARY KEY,
  user_id integer NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  topup_id integer NOT NULL REFERENCES unit_topups(id) ON DELETE RESTRICT,
  source_units integer NOT NULL,
  bonus_units integer NOT NULL,
  promo_topup_code varchar(8) NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);
