-- Add payment method + admin attribution to unit_topups
-- Run with: psql $DATABASE_URL -f migrations/003_add_topup_payment_method.sql
-- Or: npm run db:migrate (if script runs all migrations)

DO $$ BEGIN
  CREATE TYPE topup_payment_method AS ENUM ('CARD', 'CRYPTO', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

ALTER TABLE unit_topups
  ADD COLUMN IF NOT EXISTS payment_method topup_payment_method NOT NULL DEFAULT 'CARD',
  ADD COLUMN IF NOT EXISTS created_by_admin_id integer;

