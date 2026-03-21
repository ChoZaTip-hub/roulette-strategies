ALTER TABLE strategy_versions
  ADD COLUMN IF NOT EXISTS description_snapshot text NOT NULL DEFAULT '';
