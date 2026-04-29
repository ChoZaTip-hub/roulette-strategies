ALTER TABLE "strategy_versions"
  ADD COLUMN IF NOT EXISTS "recommended_chip_reserve" integer NOT NULL DEFAULT 980;
