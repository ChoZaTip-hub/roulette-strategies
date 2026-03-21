ALTER TABLE strategy_versions
  ADD COLUMN IF NOT EXISTS max_wins integer NOT NULL DEFAULT 1;

ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS max_wins integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS wins_count integer NOT NULL DEFAULT 0;

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS max_wins_per_strategy integer NOT NULL DEFAULT 1;
