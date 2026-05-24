CREATE INDEX IF NOT EXISTS idx_game_steps_session_id ON game_steps (session_id);

CREATE INDEX IF NOT EXISTS idx_strategy_rules_table_last
  ON strategy_rules (strategy_rule_table_id, last_number);

CREATE INDEX IF NOT EXISTS idx_strategy_rules_version_last
  ON strategy_rules (strategy_version_id, last_number);
