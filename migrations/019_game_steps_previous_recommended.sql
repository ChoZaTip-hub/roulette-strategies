ALTER TABLE game_steps
  ADD COLUMN IF NOT EXISTS previous_recommended_numbers json;
