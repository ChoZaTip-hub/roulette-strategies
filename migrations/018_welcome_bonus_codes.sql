-- Welcome bonus codes: issued to guests (e.g. promo banner), redeemed at registration.

ALTER TABLE users ADD COLUMN IF NOT EXISTS registration_bonus_code varchar(9);

CREATE UNIQUE INDEX IF NOT EXISTS users_registration_bonus_code_unique
  ON users (registration_bonus_code)
  WHERE registration_bonus_code IS NOT NULL AND registration_bonus_code <> '';

CREATE TABLE IF NOT EXISTS welcome_bonus_codes (
  code varchar(9) PRIMARY KEY,
  user_id integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  expires_at timestamp NOT NULL
);

CREATE INDEX IF NOT EXISTS welcome_bonus_codes_user_id_idx ON welcome_bonus_codes (user_id);
CREATE INDEX IF NOT EXISTS welcome_bonus_codes_expires_at_idx ON welcome_bonus_codes (expires_at);
