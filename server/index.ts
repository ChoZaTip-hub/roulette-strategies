import "dotenv/config";
import express, { type Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";

const app = express();
const httpServer = createServer(app);

// Needed when deployed behind a proxy (for secure cookies, etc.)
app.set("trust proxy", 1);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

// Helmet is registered inside start() after social-preview PNG routes (see below).

// Rate limiting for all API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      log(`${req.method} ${path} ${res.statusCode} in ${duration}ms`);
    }
  });

  next();
});

const start = async () => {
  if (process.env.NODE_ENV === "production" && !String(process.env.SESSION_SECRET ?? "").trim()) {
    console.error("[boot] FATAL: SESSION_SECRET is required when NODE_ENV=production (use a long random value).");
    process.exit(1);
  }

  console.log(
    "[boot] cwd=%s PORT=%s DATABASE_URL=%s OPENAI_API_KEY=%s SESSION_SECRET=%s NODE_ENV=%s",
    process.cwd(),
    process.env.PORT || "(default 5000)",
    process.env.DATABASE_URL ? "set" : "MISSING",
    process.env.OPENAI_API_KEY?.trim() ? "set" : "MISSING",
    process.env.SESSION_SECRET?.trim() ? "set" : "MISSING",
    process.env.NODE_ENV || "(unset)",
  );

  const { logSendGridBootStatus } = await import("./sendgrid-mail");
  logSendGridBootStatus();

  const { pool } = await import("./db");
  try {
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS blocked_until TIMESTAMP');
  } catch (e) {
    console.error("Migration blocked_until:", e);
  }
  try {
    await pool.query(`
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS telegram_user_id text,
  ADD COLUMN IF NOT EXISTS telegram_username text;
`);
    await pool.query(`
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_telegram_user_id_key'
  ) THEN
    ALTER TABLE users ADD CONSTRAINT users_telegram_user_id_key UNIQUE (telegram_user_id);
  END IF;
END $$;
`);
  } catch (e) {
    console.error("Migration users telegram:", e);
  }
  try {
    await pool.query(`
DO $$ BEGIN
  CREATE TYPE topup_payment_method AS ENUM ('CARD', 'CRYPTO', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
`);
    await pool.query(`
ALTER TABLE unit_topups
  ADD COLUMN IF NOT EXISTS payment_method topup_payment_method NOT NULL DEFAULT 'CARD',
  ADD COLUMN IF NOT EXISTS created_by_admin_id integer;
`);
  } catch (e) {
    console.error("Migration unit_topups payment_method:", e);
  }
  try {
    await pool.query(`
ALTER TABLE strategy_versions
  ADD COLUMN IF NOT EXISTS description_snapshot text NOT NULL DEFAULT '';
`);
  } catch (e) {
    console.error("Migration strategy_versions description_snapshot:", e);
  }
  try {
    await pool.query(`
ALTER TABLE strategy_versions
  ADD COLUMN IF NOT EXISTS description_translations jsonb;
`);
  } catch (e) {
    console.error("Migration strategy_versions description_translations:", e);
  }
  try {
    await pool.query(`
ALTER TABLE strategy_versions
  ADD COLUMN IF NOT EXISTS max_wins integer NOT NULL DEFAULT 1;
ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS max_wins integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS wins_count integer NOT NULL DEFAULT 0;
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS max_wins_per_strategy integer NOT NULL DEFAULT 1;
`);
  } catch (e) {
    console.error("Migration max_wins fields:", e);
  }
  try {
    await pool.query(`
ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS last_winning_number integer;
`);
  } catch (e) {
    console.error("Migration game_sessions last_winning_number:", e);
  }
  try {
    await pool.query(`
ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS fifteen_mode boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS fifteen_anchor_index integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fifteen_bet_multiplier integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS fifteen_consecutive_misses integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fifteen_ladder_step integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS fifteen_awaiting_first_win boolean NOT NULL DEFAULT true;
`);
  } catch (e) {
    console.error("Migration game_sessions fifteen_mode:", e);
  }
  try {
    await pool.query(`
ALTER TABLE strategy_purchases
  ADD COLUMN IF NOT EXISTS consumed_at TIMESTAMP;
`);
  } catch (e) {
    console.error("Migration strategy_purchases consumed_at:", e);
  }
  try {
    await pool.query(`
ALTER TABLE strategies
  ADD COLUMN IF NOT EXISTS repurchase_cooldown_hours integer NOT NULL DEFAULT 24;
`);
  } catch (e) {
    console.error("Migration strategies repurchase_cooldown_hours:", e);
  }
  try {
    await pool.query(`
ALTER TABLE game_sessions DROP COLUMN IF EXISTS loss_limit;
ALTER TABLE strategy_versions DROP COLUMN IF EXISTS loss_limit;
ALTER TABLE strategies DROP COLUMN IF EXISTS loss_limit_default;
`);
  } catch (e) {
    console.error("Migration drop loss_limit columns:", e);
  }
  try {
    await pool.query(`
ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS strategy_purchase_id integer REFERENCES strategy_purchases(id);
`);
    await pool.query(`
CREATE INDEX IF NOT EXISTS idx_game_sessions_user_strategy_purchase
  ON game_sessions (user_id, strategy_purchase_id);
`);
  } catch (e) {
    console.error("Migration game_sessions strategy_purchase_id:", e);
  }
  try {
    await pool.query(`
ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS session_undo_count integer NOT NULL DEFAULT 0;
`);
  } catch (e) {
    console.error("Migration game_sessions session_undo_count:", e);
  }
  try {
    await pool.query(`
ALTER TABLE game_sessions
  ADD COLUMN IF NOT EXISTS hidden_from_played_list_at TIMESTAMP;
`);
  } catch (e) {
    console.error("Migration game_sessions hidden_from_played_list_at:", e);
  }
  try {
    await pool.query(`
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS google_sub text,
  ADD COLUMN IF NOT EXISTS apple_sub text;
`);
    await pool.query(`
CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub_key ON users (google_sub) WHERE google_sub IS NOT NULL;
`);
    await pool.query(`
CREATE UNIQUE INDEX IF NOT EXISTS users_apple_sub_key ON users (apple_sub) WHERE apple_sub IS NOT NULL;
`);
  } catch (e) {
    console.error("Migration users oauth google/apple:", e);
  }
  try {
    await pool.query(`
CREATE TABLE IF NOT EXISTS dvnet_mempool_events (
  id SERIAL PRIMARY KEY,
  tx_ref TEXT NOT NULL UNIQUE,
  user_id INTEGER,
  store_external_id TEXT,
  amount_usd REAL,
  blockchain TEXT,
  currency TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING_CONFIRMATION',
  topup_id INTEGER,
  payload JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_dvnet_mempool_events_created_at ON dvnet_mempool_events(created_at DESC);
`);
  } catch (e) {
    console.error("Migration dvnet_mempool_events:", e);
  }
  try {
    await pool.query(`
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS promo_popup_enabled boolean NOT NULL DEFAULT true;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS promo_popup_delay_seconds integer NOT NULL DEFAULT 3;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS first_topup_bonus_percent integer NOT NULL DEFAULT 100;
ALTER TABLE users ADD COLUMN IF NOT EXISTS promo_topup_code varchar(8);
CREATE UNIQUE INDEX IF NOT EXISTS users_promo_topup_code_unique
  ON users (promo_topup_code)
  WHERE promo_topup_code IS NOT NULL AND promo_topup_code <> '';
CREATE TABLE IF NOT EXISTS first_topup_promo_grants (
  id serial PRIMARY KEY,
  user_id integer NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  topup_id integer NOT NULL REFERENCES unit_topups(id) ON DELETE RESTRICT,
  source_units integer NOT NULL,
  bonus_units integer NOT NULL,
  promo_topup_code varchar(8) NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);
`);
    const { storage: storagePromo } = await import("./storage");
    await storagePromo.ensureAllUsersHavePromoTopupCodes();
  } catch (e) {
    console.error("Migration promo popup / first top-up bonus:", e);
  }
  try {
    await pool.query(`
ALTER TABLE users ADD COLUMN IF NOT EXISTS registration_bonus_code varchar(9);
CREATE UNIQUE INDEX IF NOT EXISTS users_registration_bonus_code_unique
  ON users (registration_bonus_code)
  WHERE registration_bonus_code IS NOT NULL AND registration_bonus_code <> '';
CREATE TABLE IF NOT EXISTS welcome_bonus_codes (
  code varchar(9) PRIMARY KEY,
  user_id integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  expires_at timestamp NOT NULL
);
CREATE INDEX IF NOT EXISTS welcome_bonus_codes_user_id_idx ON welcome_bonus_codes (user_id);
CREATE INDEX IF NOT EXISTS welcome_bonus_codes_expires_at_idx ON welcome_bonus_codes (expires_at);
`);
  } catch (e) {
    console.error("Migration welcome bonus codes:", e);
  }
  try {
    await pool.query(`
ALTER TABLE game_steps
  ADD COLUMN IF NOT EXISTS previous_recommended_numbers json;
`);
  } catch (e) {
    console.error("Migration game_steps previous_recommended_numbers:", e);
  }
  try {
    await pool.query(`
CREATE INDEX IF NOT EXISTS idx_game_steps_session_id ON game_steps (session_id);
CREATE INDEX IF NOT EXISTS idx_strategy_rules_table_last
  ON strategy_rules (strategy_rule_table_id, last_number);
CREATE INDEX IF NOT EXISTS idx_strategy_rules_version_last
  ON strategy_rules (strategy_version_id, last_number);
`);
  } catch (e) {
    console.error("Migration game input perf indexes:", e);
  }
  try {
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code varchar(10);`);
    await pool.query(`
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS referred_by_user_id integer REFERENCES users(id) ON DELETE SET NULL;
`);
    await pool.query(`
CREATE TABLE IF NOT EXISTS referral_rewards (
  id SERIAL PRIMARY KEY,
  referrer_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invitee_user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  topup_id INTEGER NOT NULL REFERENCES unit_topups(id) ON DELETE RESTRICT,
  units_granted INTEGER NOT NULL,
  percent_used INTEGER NOT NULL,
  source_units_amount INTEGER NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
`);
    const { storage } = await import("./storage");
    await storage.ensureAllUsersHaveReferralCodes();
    await pool.query(`ALTER TABLE users ALTER COLUMN referral_code SET NOT NULL;`);
    await pool.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS users_referral_code_unique ON users (referral_code);`,
    );
  } catch (e) {
    console.error("Migration referral program:", e);
  }
  try {
    await pool.query(
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_admin_bonus_percent double precision NOT NULL DEFAULT 0;`,
    );
    await pool.query(`
ALTER TABLE referral_rewards
  ADD COLUMN IF NOT EXISTS admin_bonus_percent double precision NOT NULL DEFAULT 0;
ALTER TABLE referral_rewards
  ADD COLUMN IF NOT EXISTS total_percent_applied double precision;
UPDATE referral_rewards
  SET total_percent_applied = CAST(percent_used AS double precision)
  WHERE total_percent_applied IS NULL;
ALTER TABLE referral_rewards
  ALTER COLUMN total_percent_applied SET NOT NULL;
ALTER TABLE referral_rewards
  ALTER COLUMN total_percent_applied SET DEFAULT 0;
`);
    await pool.query(`
CREATE TABLE IF NOT EXISTS referral_indirect_rewards (
  id SERIAL PRIMARY KEY,
  beneficiary_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_invitee_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  depth INTEGER NOT NULL,
  topup_id INTEGER NOT NULL REFERENCES unit_topups(id) ON DELETE RESTRICT,
  percent_used double precision NOT NULL,
  units_granted INTEGER NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT referral_indirect_invitee_depth_uidx UNIQUE (source_invitee_user_id, depth)
);
CREATE INDEX IF NOT EXISTS referral_indirect_beneficiary_idx ON referral_indirect_rewards (beneficiary_user_id);
`);
  } catch (e) {
    console.error("Migration referral admin bonus / indirect:", e);
  }
  try {
    await pool.query(`
CREATE TABLE IF NOT EXISTS deleted_registration_blocks (
  id SERIAL PRIMARY KEY,
  email_norm TEXT,
  phone_norm TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_deleted_reg_blocks_email ON deleted_registration_blocks (email_norm) WHERE email_norm IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_deleted_reg_blocks_phone ON deleted_registration_blocks (phone_norm) WHERE phone_norm IS NOT NULL;
`);
  } catch (e) {
    console.error("Migration deleted_registration_blocks:", e);
  }
  try {
    await pool.query(`
CREATE TABLE IF NOT EXISTS site_reviews (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL,
  comment TEXT NOT NULL,
  is_public BOOLEAN NOT NULL DEFAULT true,
  admin_reply TEXT,
  replied_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
`);
    await pool.query(`
ALTER TABLE site_reviews
  ADD COLUMN IF NOT EXISTS admin_reply TEXT,
  ADD COLUMN IF NOT EXISTS replied_at TIMESTAMP;
`);
  } catch (e) {
    console.error("Migration site_reviews:", e);
  }
  try {
    await pool.query(`
DO $$ BEGIN
  ALTER TYPE topup_payment_method ADD VALUE 'STRATEGY';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
`);
  } catch (e) {
    console.error("Migration topup_payment_method STRATEGY:", e);
  }

  // Open Graph / X card images: skip Helmet entirely. Stacking XFO, nosniff, HSTS, etc. on PNG bytes
  // breaks link previews in Safari/X even with CORP; crawlers still get a valid file.
  if (process.env.NODE_ENV === "production") {
    const distPublic = path.resolve(process.cwd(), "dist", "public");
    app.get(/^\/(x-card|og-image)\.png$/i, (req, res, next) => {
      const name = path.basename(req.path).toLowerCase();
      const file = path.join(distPublic, name);
      if (!fs.existsSync(file)) return next();
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      res.sendFile(file, (err) => (err ? next(err) : undefined));
    });
  }

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginOpenerPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  const { seedDatabase } = await import("./seed");
  await registerRoutes(httpServer, app);
  seedDatabase().catch(err => console.error("Seed error:", err));

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error("Internal Server Error:", err);

    if (res.headersSent) {
      return next(err);
    }

    return res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
};

start().catch((err) => {
  console.error("[startup] FATAL — приложение не запустилось:");
  console.error(err);
  if (err instanceof Error && err.stack) console.error(err.stack);
  process.exit(1);
});
