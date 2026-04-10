-- Special "15 recommended numbers" play mode: anchor, short ladder, session multiplier
ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS fifteen_mode boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS fifteen_anchor_index integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fifteen_bet_multiplier integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS fifteen_consecutive_misses integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fifteen_ladder_step integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS fifteen_awaiting_first_win boolean NOT NULL DEFAULT true;
