CREATE TABLE IF NOT EXISTS admin_rule_tables (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_rule_table_rules (
  id SERIAL PRIMARY KEY,
  admin_rule_table_id INTEGER NOT NULL REFERENCES admin_rule_tables(id) ON DELETE CASCADE,
  last_number INTEGER NOT NULL,
  recommended_numbers JSON NOT NULL
);

ALTER TABLE strategy_rule_tables
  ADD COLUMN IF NOT EXISTS source_admin_table_id INTEGER REFERENCES admin_rule_tables(id) ON DELETE SET NULL;
