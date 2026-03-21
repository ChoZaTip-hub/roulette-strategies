-- Migration: add expires_at to strategy_purchases (24h access per purchase)
-- Run with: psql $DATABASE_URL -f migrations/002_add_purchase_expires_at.sql
-- Or: npm run db:migrate (if script runs all migrations)

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'strategy_purchases' AND column_name = 'expires_at'
  ) THEN
    ALTER TABLE strategy_purchases ADD COLUMN expires_at timestamp;
  END IF;
END $$;
