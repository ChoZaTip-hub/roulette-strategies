import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  serial,
  real,
  json,
  jsonb,
  pgEnum,
  index,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = pgEnum("user_role", ["ADMIN", "CLIENT"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").unique(),
  phone: text("phone").unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("CLIENT"),
  /** Unique code (A–Z, 0–9) for sharing; generated at registration. */
  referralCode: varchar("referral_code", { length: 10 }).notNull().unique(),
  /** User who referred this account (optional). FK enforced in DB migrations (self-ref avoids TS circular inference). */
  referredByUserId: integer("referred_by_user_id"),
  /**
   * Extra percentage points added by admin to this user's direct-referral tier (can be negative).
   * Effective % = clamp(tier(k) + this, 0..100) on each payout.
   */
  referralAdminBonusPercent: real("referral_admin_bonus_percent").notNull().default(0),
  preferredPaymentMethod: text("preferred_payment_method").notNull().default("CARD"),
  cardBrand: text("card_brand"),
  cardLast4: text("card_last4"),
  isEmailVerified: boolean("is_email_verified").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at"),
  failedLoginCount: integer("failed_login_count").notNull().default(0),
  blockedUntil: timestamp("blocked_until"),
  /** Telegram Login Widget user id (decimal string); unique when set. */
  telegramUserId: text("telegram_user_id").unique(),
  telegramUsername: text("telegram_username"),
  /** Google OAuth `sub` claim; unique when set. */
  googleSub: text("google_sub").unique(),
  /** Sign in with Apple `sub` claim; unique when set. */
  appleSub: text("apple_sub").unique(),
  /** Unique 8-char code for promo top-up tracking (`?pt=` on /payment). */
  promoTopupCode: varchar("promo_topup_code", { length: 8 }).unique(),
  /** 9-char welcome bonus code entered at registration; enables first top-up deposit bonus. */
  registrationBonusCode: varchar("registration_bonus_code", { length: 9 }),
});

/** Issued welcome bonus codes (banner / promo); redeemed once at registration. */
export const welcomeBonusCodes = pgTable("welcome_bonus_codes", {
  code: varchar("code", { length: 9 }).primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

export type WelcomeBonusCode = typeof welcomeBonusCodes.$inferSelect;

/**
 * Express / connect-pg-simple session store (see node_modules/connect-pg-simple/table.sql).
 * Declared here so `drizzle-kit push` does not propose dropping this table as "unknown".
 */
export const expressSession = pgTable(
  "session",
  {
    sid: varchar("sid").primaryKey(),
    sess: json("sess").notNull(),
    expire: timestamp("expire", { precision: 6, mode: "date" }).notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true,
  failedLoginCount: true,
  preferredPaymentMethod: true,
  isEmailVerified: true,
  referralCode: true,
  referredByUserId: true,
});

export const registerSchema = z.object({
  email: z
    .preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      // Important: make the inner string optional.
      // `optional()` outside `preprocess()` does not protect against preprocess()
      // converting "" into undefined.
      z.string().email("Invalid email address").optional(),
    ),
  phone: z
    .preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
      z.string()
        .trim()
        // Accept common formatting: +, spaces, hyphens, parentheses.
        .regex(/^\+?[0-9][0-9\s\-\(\)]{6,24}$/, "Invalid phone number")
        .optional(),
    ),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[a-zA-Z]/, "Password must contain at least one letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  confirmPassword: z.string().min(1, "Confirm your password"),
  acceptedLegal: z.boolean().refine((v) => v, {
    message: "You must accept Privacy Policy, Public Offer, and Disclaimer",
  }),
  referralCode: z
    .preprocess((v) => {
      if (v === undefined || v === null) return undefined;
      if (typeof v !== "string") return undefined;
      const t = v.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      return t === "" ? undefined : t;
    }, z.string().length(10).regex(/^[A-Z0-9]{10}$/).optional()),
  welcomeBonusCode: z
    .preprocess((v) => {
      if (v === undefined || v === null) return undefined;
      if (typeof v !== "string") return undefined;
      const t = v.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      return t === "" ? undefined : t;
    }, z.string().length(9).regex(/^[A-Z0-9]{9}$/).optional()),
})
  .refine((d) => !!d.email || !!d.phone, {
    message: "Email or phone is required",
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  identifier: z.string().min(1, "Email or phone is required"),
  password: z.string().min(1, "Password is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const strategies = pgTable("strategies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  priceUnits: integer("price_units").notNull().default(10),
  recommendedCountDefault: integer("recommended_count_default").notNull().default(5),
  /** 0 = no cap on session chip balance for new versions (see strategy_versions.win_limit). */
  winLimitDefault: integer("win_limit_default").notNull().default(0),
  /** Hours until the user can buy this strategy again after a purchase (next-buy cooldown). */
  repurchaseCooldownHours: integer("repurchase_cooldown_hours").notNull().default(24),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertStrategySchema = createInsertSchema(strategies).omit({
  id: true,
  createdAt: true,
});

export type InsertStrategy = z.infer<typeof insertStrategySchema>;
export type Strategy = typeof strategies.$inferSelect;

export const strategyVersions = pgTable("strategy_versions", {
  id: serial("id").primaryKey(),
  strategyId: integer("strategy_id").notNull(),
  versionNumber: integer("version_number").notNull().default(1),
  nameSnapshot: text("name_snapshot").notNull(),
  descriptionSnapshot: text("description_snapshot").notNull().default(""),
  /** Auto-filled on admin save when OPENAI_API_KEY is set; keyed by site locale codes. */
  descriptionTranslations: jsonb("description_translations").$type<Record<string, string> | null>(),
  priceUnitsSnapshot: integer("price_units_snapshot").notNull(),
  recommendedCount: integer("recommended_count").notNull().default(5),
  /** 0 = unlimited won chips for sessions using this version; >0 ends session as WON when balance reaches this. */
  winLimit: integer("win_limit").notNull().default(0),
  maxWins: integer("max_wins").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type StrategyVersion = typeof strategyVersions.$inferSelect;

export const strategyRuleTables = pgTable("strategy_rule_tables", {
  id: serial("id").primaryKey(),
  strategyVersionId: integer("strategy_version_id").notNull(),
  sourceAdminTableId: integer("source_admin_table_id"),
  name: text("name").notNull().default("Table 1"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type StrategyRuleTable = typeof strategyRuleTables.$inferSelect;

export const strategyRules = pgTable("strategy_rules", {
  id: serial("id").primaryKey(),
  strategyVersionId: integer("strategy_version_id"),
  strategyRuleTableId: integer("strategy_rule_table_id"),
  lastNumber: integer("last_number").notNull(),
  recommendedNumbers: json("recommended_numbers").$type<number[]>().notNull(),
});

export type StrategyRule = typeof strategyRules.$inferSelect;

export const adminRuleTables = pgTable("admin_rule_tables", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const adminRuleTableRules = pgTable("admin_rule_table_rules", {
  id: serial("id").primaryKey(),
  adminRuleTableId: integer("admin_rule_table_id").notNull(),
  lastNumber: integer("last_number").notNull(),
  recommendedNumbers: json("recommended_numbers").$type<number[]>().notNull(),
});

export type AdminRuleTable = typeof adminRuleTables.$inferSelect;
export type AdminRuleTableRule = typeof adminRuleTableRules.$inferSelect;

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  ethPerUnit: real("eth_per_unit").notNull().default(0.001),
  /** @deprecated Use minUnitsPurchaseCard / minUnitsPurchaseCrypto; kept for DB compatibility */
  minUnitsPurchase: integer("min_units_purchase").notNull().default(10),
  minUnitsPurchaseCard: integer("min_units_purchase_card").notNull().default(10),
  minUnitsPurchaseCrypto: integer("min_units_purchase_crypto").notNull().default(10),
  availableStrategiesPercent: integer("available_strategies_percent").notNull().default(50),
  dailyResetTimeUtc: text("daily_reset_time_utc").notNull().default("00:00"),
  freeStrategyWinLimit: integer("free_strategy_win_limit").notNull().default(50),
  maxWinsPerStrategy: integer("max_wins_per_strategy").notNull().default(1),
  treasuryEthAddress: text("treasury_eth_address").notNull().default(""),
  promoPopupEnabled: boolean("promo_popup_enabled").notNull().default(true),
  promoPopupDelaySeconds: integer("promo_popup_delay_seconds").notNull().default(3),
  /** Bonus units on first CARD/CRYPTO top-up = floor(sourceUnits × percent / 100). */
  firstTopupBonusPercent: integer("first_topup_bonus_percent").notNull().default(100),
});

export const insertSiteSettingsSchema = createInsertSchema(siteSettings).omit({
  id: true,
});

export type InsertSiteSettings = z.infer<typeof insertSiteSettingsSchema>;
export type SiteSettings = typeof siteSettings.$inferSelect;

export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  balanceUnits: integer("balance_units").notNull().default(0),
});

export type Wallet = typeof wallets.$inferSelect;

export const topupStatusEnum = pgEnum("topup_status", ["PENDING", "CONFIRMED", "EXPIRED"]);
export const topupPaymentMethodEnum = pgEnum("topup_payment_method", [
  "CARD",
  "CRYPTO",
  "ADMIN",
  "STRATEGY",
]);

export const unitTopups = pgTable("unit_topups", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  unitsAmount: integer("units_amount").notNull(),
  status: topupStatusEnum("status").notNull().default("PENDING"),
  paymentMethod: topupPaymentMethodEnum("payment_method").notNull().default("CARD"),
  createdByAdminId: integer("created_by_admin_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  confirmedAt: timestamp("confirmed_at"),
  note: text("note"),
});

export type UnitTopup = typeof unitTopups.$inferSelect;

/** One-time 100% (configurable) bonus on user's first real top-up. */
export const firstTopupPromoGrants = pgTable("first_topup_promo_grants", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  topupId: integer("topup_id")
    .notNull()
    .references(() => unitTopups.id, { onDelete: "restrict" }),
  sourceUnits: integer("source_units").notNull(),
  bonusUnits: integer("bonus_units").notNull(),
  promoTopupCode: varchar("promo_topup_code", { length: 8 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type FirstTopupPromoGrant = typeof firstTopupPromoGrants.$inferSelect;

/** One row per invitee: bonus to referrer after invitee's first confirmed top-up. */
export const referralRewards = pgTable("referral_rewards", {
  id: serial("id").primaryKey(),
  referrerUserId: integer("referrer_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  inviteeUserId: integer("invitee_user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  topupId: integer("topup_id")
    .notNull()
    .references(() => unitTopups.id, { onDelete: "restrict" }),
  unitsGranted: integer("units_granted").notNull(),
  /** Tier ladder percent (2/3/5/10) at payout time. */
  percentUsed: integer("percent_used").notNull(),
  /** Admin bonus snapshot (percentage points) at payout time. */
  adminBonusPercent: real("admin_bonus_percent").notNull().default(0),
  /** Tier + admin, clamped 0..100 — actual % applied to top-up units. */
  totalPercentApplied: real("total_percent_applied").notNull().default(0),
  sourceUnitsAmount: integer("source_units_amount").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ReferralReward = typeof referralRewards.$inferSelect;

/** First-top-up share for upline (depth ≥ 2): one row per (invitee, depth). */
export const referralIndirectRewards = pgTable(
  "referral_indirect_rewards",
  {
    id: serial("id").primaryKey(),
    beneficiaryUserId: integer("beneficiary_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sourceInviteeUserId: integer("source_invitee_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    depth: integer("depth").notNull(),
    topupId: integer("topup_id")
      .notNull()
      .references(() => unitTopups.id, { onDelete: "restrict" }),
    percentUsed: real("percent_used").notNull(),
    unitsGranted: integer("units_granted").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("referral_indirect_beneficiary_idx").on(t.beneficiaryUserId), unique("referral_indirect_invitee_depth_uidx").on(t.sourceInviteeUserId, t.depth)],
);

export type ReferralIndirectReward = typeof referralIndirectRewards.$inferSelect;

/** Email/phone identifiers of accounts removed by admin; blocks re-registration with the same credentials. */
export const deletedRegistrationBlocks = pgTable("deleted_registration_blocks", {
  id: serial("id").primaryKey(),
  emailNorm: text("email_norm"),
  phoneNorm: text("phone_norm"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type DeletedRegistrationBlock = typeof deletedRegistrationBlocks.$inferSelect;

export const siteReviews = pgTable("site_reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  isPublic: boolean("is_public").notNull().default(true),
  adminReply: text("admin_reply"),
  repliedAt: timestamp("replied_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertSiteReviewSchema = createInsertSchema(siteReviews)
  .pick({ rating: true, comment: true })
  .extend({
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(10).max(1200),
  });

export type SiteReview = typeof siteReviews.$inferSelect;
export type InsertSiteReview = z.infer<typeof insertSiteReviewSchema>;

export const dvnetMempoolEvents = pgTable("dvnet_mempool_events", {
  id: serial("id").primaryKey(),
  txRef: text("tx_ref").notNull().unique(),
  userId: integer("user_id"),
  storeExternalId: text("store_external_id"),
  amountUsd: real("amount_usd"),
  blockchain: text("blockchain"),
  currency: text("currency"),
  status: text("status").notNull().default("PENDING_CONFIRMATION"),
  topupId: integer("topup_id"),
  payload: json("payload"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  confirmedAt: timestamp("confirmed_at"),
});

export type DvnetMempoolEvent = typeof dvnetMempoolEvents.$inferSelect;

export const strategyPurchases = pgTable("strategy_purchases", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  strategyVersionId: integer("strategy_version_id").notNull(),
  strategyRuleTableId: integer("strategy_rule_table_id"),
  priceUnits: integer("price_units").notNull(),
  purchasedAt: timestamp("purchased_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at"),
  consumedAt: timestamp("consumed_at"),
});

export type StrategyPurchase = typeof strategyPurchases.$inferSelect;

export const gameSessionStatusEnum = pgEnum("game_session_status", [
  "ACTIVE",
  "WON",
  "LOST",
  "STOPPED",
]);

export const gameSessions = pgTable("game_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  strategyVersionId: integer("strategy_version_id").notNull(),
  /** Какая покупка привязана к этой сессии (несколько покупок одной версии — независимые игры). */
  strategyPurchaseId: integer("strategy_purchase_id").references(() => strategyPurchases.id),
  status: gameSessionStatusEnum("status").notNull().default("ACTIVE"),
  stepIndex: integer("step_index").notNull().default(0),
  balanceChips: integer("balance_chips").notNull().default(0),
  winLimit: integer("win_limit").notNull(),
  maxWins: integer("max_wins").notNull().default(1),
  winsCount: integer("wins_count").notNull().default(0),
  /** Last winning number entered; used when game_steps are cleared but session state must continue. */
  lastWinningNumber: integer("last_winning_number"),
  /** When strategy version recommendedCount === 15: 15-slot table bets, short ladder, anchor for “main three”. */
  fifteenMode: boolean("fifteen_mode").notNull().default(false),
  /** Index into ordered recommendation list (0..len-1); default 3 at session start. */
  fifteenAnchorIndex: integer("fifteen_anchor_index").notNull().default(0),
  /** Doubles every 10 consecutive full misses (15-number miss). */
  fifteenBetMultiplier: integer("fifteen_bet_multiplier").notNull().default(1),
  fifteenConsecutiveMisses: integer("fifteen_consecutive_misses").notNull().default(0),
  /** Base chips per single number before fifteenBetMultiplier (1–10). */
  fifteenLadderStep: integer("fifteen_ladder_step").notNull().default(1),
  /** Until first win after start or after a full miss ladder reset. */
  fifteenAwaitingFirstWin: boolean("fifteen_awaiting_first_win").notNull().default(true),
  /** Undos of last input per session; capped server-side (not exposed in UI). */
  sessionUndoCount: integer("session_undo_count").notNull().default(0),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  endedAt: timestamp("ended_at"),
  cooldownUntil: timestamp("cooldown_until"),
  /** User cleared "played strategies" list — hidden from UI, kept for admin stats. */
  hiddenFromPlayedListAt: timestamp("hidden_from_played_list_at"),
});

export type GameSession = typeof gameSessions.$inferSelect;

export const gameSteps = pgTable("game_steps", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  inputNumber: integer("input_number").notNull(),
  /** Bet layout active for this spin (before input is applied). */
  previousRecommendedNumbers: json("previous_recommended_numbers").$type<number[]>(),
  recommendedNumbers: json("recommended_numbers").$type<number[]>().notNull(),
  betSize: integer("bet_size").notNull(),
  isWin: boolean("is_win").notNull().default(false),
  balanceAfter: integer("balance_after").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type GameStep = typeof gameSteps.$inferSelect;

function coerceRouletteSlot(x: unknown): number | null {
  if (typeof x === "number") {
    const n = Math.round(x);
    return Number.isFinite(n) && n >= 0 && n <= 36 ? n : null;
  }
  if (typeof x === "string") {
    const n = parseInt(x.trim(), 10);
    return !Number.isNaN(n) && n >= 0 && n <= 36 ? n : null;
  }
  return null;
}

/** If DB/driver returns JSON array as string, unwrap once. */
function unwrapRecommendedNumbersArray(raw: unknown): unknown[] | null {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    const t = raw.trim();
    if (!t) return null;
    try {
      const p = JSON.parse(t) as unknown;
      return Array.isArray(p) ? p : null;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Coerce rule JSON to 0–36, preserve order and repeats (same number = several chips on that slot),
 * cap length at maxCount (strategy "recommended count"). Repeats are not merged — avoids losing a 5th slot when the table lists the same number twice.
 */
export function normalizeRouletteRecommendedNumbers(raw: unknown, maxCount: number): number[] {
  const cap = Math.min(37, Math.max(1, Math.floor(Number(maxCount)) || 5));
  const arr = unwrapRecommendedNumbersArray(raw);
  if (!arr) return [];
  const out: number[] = [];
  for (const x of arr) {
    const n = coerceRouletteSlot(x);
    if (n === null) continue;
    out.push(n);
    if (out.length >= cap) break;
  }
  return out;
}

/** Preset counts for "recommended numbers" in admin strategy editor (UI + API whitelist). */
export const STRATEGY_RECOMMENDED_COUNT_OPTIONS = [2, 3, 5, 6, 9, 10, 12, 15, 18] as const;

export type StrategyRecommendedCountPreset = (typeof STRATEGY_RECOMMENDED_COUNT_OPTIONS)[number];

/** Maps API/admin input to a allowed preset; unknown values → 5 (legacy default). */
export function coerceStrategyRecommendedCount(raw: unknown): number {
  const n = Math.floor(Number(raw));
  if ((STRATEGY_RECOMMENDED_COUNT_OPTIONS as readonly number[]).includes(n)) return n;
  return 5;
}

/**
 * Net chips from session steps (same logic as the strategies catalog “played out” list).
 * Meaningful for terminal sessions WON or LOST; otherwise returns 0.
 */
export function calculatePlayedOutChips(
  status: string | null | undefined,
  steps: { betSize: number; recommendedNumbers: unknown; isWin: boolean }[],
  recommendedCount = 5,
): number {
  if (!steps.length) return 0;

  const cap = coerceStrategyRecommendedCount(recommendedCount);
  let net = 0;
  let prevNormCount = 0;

  for (const step of steps) {
    if (prevNormCount > 0) {
      const stake = step.betSize * prevNormCount;
      if (step.isWin) {
        net += step.betSize * 36 - stake;
      } else {
        net -= stake;
      }
    }
    prevNormCount = normalizeRouletteRecommendedNumbers(step.recommendedNumbers, cap).length;
  }

  if (status === "WON" || status === "LOST") return net;
  return 0;
}

/** Special play mode: exactly 15 recommended numbers in the strategy version preset. */
export function isFifteenRecommendedMode(recommendedCount: unknown): boolean {
  return coerceStrategyRecommendedCount(recommendedCount) === 15;
}

/**
 * The three “main” numbers on the recommendation card: slots immediately before anchor index.
 * If anchor &lt; 3, returns the first three entries (or fewer if list shorter).
 */
export function fifteenModeCardNumbers(fullOrdered: number[], anchorIndex: number): number[] {
  const n = fullOrdered.length;
  if (n === 0) return [];
  const a = Math.max(0, Math.min(Math.floor(anchorIndex), n - 1));
  if (a < 3) {
    return fullOrdered.slice(0, Math.min(3, n));
  }
  return [fullOrdered[a - 3]!, fullOrdered[a - 2]!, fullOrdered[a - 1]!];
}

export type FifteenCellHighlight = "none" | "secondary" | "primary";

export function fifteenModeCellHighlight(
  slotNumber: number,
  fullOrdered: number[],
  anchorIndex: number,
): FifteenCellHighlight {
  if (!fullOrdered.some((x) => x === slotNumber)) return "none";
  const mains = fifteenModeCardNumbers(fullOrdered, anchorIndex);
  if (mains.some((x) => x === slotNumber)) return "primary";
  return "secondary";
}

/**
 * Default bet ladder for presets without a dedicated ladder (10, 15, 18): 24 steps, then last stake repeats.
 * Steps 1–4: 1 chip; 5–8: 2; 9–10: 3; 11–12: 4; then 5,6,7,8,10,12,14,16,18,20,25,30.
 */
const BET_SIZE_SEQUENCE_DEFAULT = [
  1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20, 25, 30,
];

/** Preset with exactly 5 recommended numbers: 24 default steps + 25–28 at 35, 40, 45, 50; after step 28 a miss ends the session. */
const BET_SIZE_SEQUENCE_PRESET_5 = [...BET_SIZE_SEQUENCE_DEFAULT, 35, 40, 45, 50];

/** 2 recommended numbers: 10×1, 9×2, 9×4, 9×8, 9×16, 5×35 (51 steps, then last repeats). */
const BET_SIZE_SEQUENCE_PRESET_2 = [
  ...Array(10).fill(1),
  ...Array(9).fill(2),
  ...Array(9).fill(4),
  ...Array(9).fill(8),
  ...Array(9).fill(16),
  ...Array(5).fill(35),
];

/** 3 recommended numbers — user ladder (33 steps, then last value repeats). */
const BET_SIZE_SEQUENCE_PRESET_3 = [
  1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 8, 8, 8, 8, 8, 8, 16, 16, 16, 16, 16, 16, 32, 32, 32,
];

/** 6 recommended numbers */
const BET_SIZE_SEQUENCE_PRESET_6 = [1, 1, 1, 2, 2, 2, 4, 4, 4, 8, 8, 8, 16, 16, 16, 32, 32];

/** 9 recommended numbers */
const BET_SIZE_SEQUENCE_PRESET_9 = [1, 1, 2, 2, 4, 4, 8, 8, 16, 16, 32, 32];

/** 12 recommended numbers */
const BET_SIZE_SEQUENCE_PRESET_12 = [1, 2, 3, 4, 6, 9, 15, 25, 35, 50];

/**
 * Bet ladder from the strategy version “recommended numbers” preset (admin).
 * Presets 2,3,5,6,9,12 use dedicated ladders; 10,15,18 use the default 24-step ladder.
 */
function betSizeSequenceForRecommendedCount(recommendedCount: number): number[] {
  switch (recommendedCount) {
    case 2:
      return BET_SIZE_SEQUENCE_PRESET_2;
    case 3:
      return BET_SIZE_SEQUENCE_PRESET_3;
    case 5:
      return BET_SIZE_SEQUENCE_PRESET_5;
    case 6:
      return BET_SIZE_SEQUENCE_PRESET_6;
    case 9:
      return BET_SIZE_SEQUENCE_PRESET_9;
    case 12:
      return BET_SIZE_SEQUENCE_PRESET_12;
    default:
      return BET_SIZE_SEQUENCE_DEFAULT;
  }
}

/** Length of the default (non–5-preset) ladder — used for legacy naming. */
export const MAX_BET_STEP = BET_SIZE_SEQUENCE_DEFAULT.length;

export const BET_SIZE_TABLE: Record<number, number> = Object.fromEntries(
  BET_SIZE_SEQUENCE_DEFAULT.map((chips, i) => [i + 1, chips]),
);

export function getMaxBetStepForRecommendedCount(recommendedCount: number): number {
  return betSizeSequenceForRecommendedCount(coerceStrategyRecommendedCount(recommendedCount)).length;
}

export function getBetSize(step: number, recommendedCount?: number): number {
  const seq =
    recommendedCount === undefined
      ? BET_SIZE_SEQUENCE_DEFAULT
      : betSizeSequenceForRecommendedCount(coerceStrategyRecommendedCount(recommendedCount));
  if (step < 1) return 1;
  const index = step - 1;
  return index >= seq.length ? seq[seq.length - 1]! : seq[index]!;
}

export const ROULETTE_NUMBERS = Array.from({ length: 37 }, (_, i) => i);

export const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
export const BLACK_NUMBERS = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];

export function getNumberColor(num: number): "red" | "black" | "green" {
  if (num === 0) return "green";
  if (RED_NUMBERS.includes(num)) return "red";
  return "black";
}

/** Public contact address (footer, default recipient for the contact form). Override with CONTACT_FORM_TO_EMAIL on the server. */
export const SITE_CONTACT_EMAIL = "info@spin-strategy.io";

export const contactFormSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  phone: z.string().max(80).optional(),
  message: z.string().min(1).max(10000),
  /** When set, email subject is tagged for support inbox routing */
  source: z.enum(["contact_page", "support_chat"]).optional(),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
