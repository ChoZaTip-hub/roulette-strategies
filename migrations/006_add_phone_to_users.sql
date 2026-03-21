-- Add phone auth support (phone + email identity)
-- Run with: psql $DATABASE_URL -f migrations/006_add_phone_to_users.sql
-- Or: npm run db:migrate (if script runs all migrations)

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'phone'
  ) THEN
    ALTER TABLE users ADD COLUMN phone text;
  END IF;
END $$;

-- Allow phone-only registration
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;

-- Ensure phone uniqueness for non-null values
CREATE UNIQUE INDEX IF NOT EXISTS users_phone_unique ON users(phone);

