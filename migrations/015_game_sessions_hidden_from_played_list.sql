ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS hidden_from_played_list_at TIMESTAMP;
