-- win_limit / win_limit_default: 0 = no cap on session chip balance (unlimited won chips).
-- Existing rows keep their stored values; new inserts use DEFAULT 0.
ALTER TABLE strategies
  ALTER COLUMN win_limit_default SET DEFAULT 0;

ALTER TABLE strategy_versions
  ALTER COLUMN win_limit SET DEFAULT 0;
