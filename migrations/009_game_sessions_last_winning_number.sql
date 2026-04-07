-- Persist last entered winning number so clearing round history does not lose current recommendations.
ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS last_winning_number integer;
