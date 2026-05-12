ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS session_undo_count integer NOT NULL DEFAULT 0;
