-- Add payment preference + stub card binding fields
-- Run with: psql $DATABASE_URL -f migrations/007_add_payment_prefs_and_card_stub.sql
-- Or: npm run db:migrate

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS preferred_payment_method text NOT NULL DEFAULT 'CARD',
  ADD COLUMN IF NOT EXISTS card_brand text,
  ADD COLUMN IF NOT EXISTS card_last4 text;

