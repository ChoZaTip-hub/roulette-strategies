-- Minimum units for card vs crypto top-ups (split from min_units_purchase).
-- Run with: psql $DATABASE_URL -f migrations/012_min_units_card_crypto.sql

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS min_units_purchase_card integer NOT NULL DEFAULT 10;

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS min_units_purchase_crypto integer NOT NULL DEFAULT 10;

UPDATE site_settings
SET
  min_units_purchase_card = min_units_purchase,
  min_units_purchase_crypto = min_units_purchase;
