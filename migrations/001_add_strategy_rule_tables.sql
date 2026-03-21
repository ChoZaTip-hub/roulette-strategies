-- Migration: add strategy_rule_tables and strategy_rule_table_id columns
-- Run with: psql $DATABASE_URL -f migrations/001_add_strategy_rule_tables.sql

-- 1. Create strategy_rule_tables if not exists
CREATE TABLE IF NOT EXISTS strategy_rule_tables (
  id serial PRIMARY KEY,
  strategy_version_id integer NOT NULL,
  name text NOT NULL DEFAULT 'Table 1',
  sort_order integer NOT NULL DEFAULT 0
);

-- 2. Add strategy_rule_table_id to strategy_rules (nullable)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'strategy_rules' AND column_name = 'strategy_rule_table_id'
  ) THEN
    ALTER TABLE strategy_rules ADD COLUMN strategy_rule_table_id integer;
  END IF;
END $$;

-- 3. Allow strategy_version_id to be NULL in strategy_rules (for new rows that use strategy_rule_table_id)
ALTER TABLE strategy_rules ALTER COLUMN strategy_version_id DROP NOT NULL;

-- 4. Add strategy_rule_table_id to strategy_purchases (nullable)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'strategy_purchases' AND column_name = 'strategy_rule_table_id'
  ) THEN
    ALTER TABLE strategy_purchases ADD COLUMN strategy_rule_table_id integer;
  END IF;
END $$;
