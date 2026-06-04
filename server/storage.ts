import { eq, desc, asc, and, or, sql, ilike, inArray, gte, lt, isNull, lte, ne, sum, notInArray } from "drizzle-orm";
import { randomBytes } from "crypto";
import { db } from "./db";
import {
  users,
  referralRewards,
  referralIndirectRewards,
  deletedRegistrationBlocks,
  siteReviews,
  strategies,
  strategyVersions,
  strategyRuleTables,
  strategyRules,
  adminRuleTables,
  adminRuleTableRules,
  siteSettings,
  wallets,
  unitTopups,
  firstTopupPromoGrants,
  welcomeBonusCodes,
  dvnetMempoolEvents,
  strategyPurchases,
  gameSessions,
  gameSteps,
  normalizeRouletteRecommendedNumbers,
  coerceStrategyRecommendedCount,
  calculatePlayedOutChips,
} from "@shared/schema";
import {
  referralTierPercentForIndex,
  clampTotalReferralPercent,
  indirectPercentForDepth,
  MAX_REFERRAL_UPLINE_DEPTH,
} from "@shared/referral";
import { pickLocalizedStrategyDescription } from "@shared/strategyDescription";
import type { StrategyDescriptionLocale } from "@shared/strategyDescription";
import { translateStrategyDescriptionToAllLanguages } from "./strategyDescriptionTranslate";
import type { StrategyDescriptionTranslationSaveInfo } from "@shared/strategyDescription";
import { replaySessionStateFromSteps } from "./game-session-round";
import type { InferInsertModel } from "drizzle-orm";
import type {
  User,
  InsertUser,
  Strategy,
  StrategyVersion,
  StrategyRule,
  AdminRuleTable,
  AdminRuleTableRule,
  SiteSettings,
  Wallet,
  UnitTopup,
  SiteReview,
  InsertSiteReview,
  DvnetMempoolEvent,
  StrategyPurchase,
  GameSession,
  GameStep,
} from "@shared/schema";

const REFERRAL_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function recommendedNumbersRawLength(v: unknown): number {
  if (Array.isArray(v)) return v.length;
  if (typeof v === "string" && v.trim()) {
    try {
      const p = JSON.parse(v) as unknown;
      return Array.isArray(p) ? p.length : 0;
    } catch {
      return 0;
    }
  }
  return 0;
}

function maskReviewAuthor(email: string | null, phone: string | null): string {
  if (email) {
    const trimmed = email.trim();
    const at = trimmed.indexOf("@");
    if (at > 1) {
      return `${trimmed[0]}***${trimmed.slice(at - 1)}`;
    }
    return "User";
  }
  if (phone) {
    const digits = phone.replace(/[^\d]/g, "");
    if (digits.length >= 4) return `+***${digits.slice(-4)}`;
  }
  return "User";
}

/** Minimal state loaded for POST /api/sessions/input (no full step history). */
export type GameInputContext = {
  session: Omit<GameSession, "sessionUndoCount">;
  strategyName: string;
  strategyDescription: string;
  recommendedCount: number;
  strategyRuleTableId: number | null;
  purchaseExpiresAt: Date | null;
  recommendedNumbers: number[];
};

/** Active session payload returned by GET /api/sessions/active and built after input. */
export type ActiveGameSession = Omit<GameSession, "sessionUndoCount"> & {
  strategyName: string;
  strategyDescription: string;
  steps: GameStep[];
  recommendedNumbers: number[];
  recommendedCount?: number;
  purchaseExpiresAt?: Date | null;
  /** Rule table locked for this purchase (set at session start). */
  strategyRuleTableId: number | null;
};

/** Strict `===` on lastNumber can miss rows (string/BigInt); duplicate last_number rows → pick fullest / newest. */
function pickStrategyRuleForLastNumber(
  rules: StrategyRule[],
  lastNumber: number,
): StrategyRule | undefined {
  const t = Number(lastNumber);
  const matches = rules.filter((r) => Number(r.lastNumber) === t);
  if (matches.length === 0) return undefined;
  if (matches.length === 1) return matches[0];
  return matches.reduce((a, b) => {
    const la = recommendedNumbersRawLength(a.recommendedNumbers);
    const lb = recommendedNumbersRawLength(b.recommendedNumbers);
    if (lb !== la) return lb > la ? b : a;
    return b.id > a.id ? b : a;
  });
}

/** @deprecated use referralTierPercentForIndex from @shared/referral */
export function referralPercentForIndex(k: number): number {
  return referralTierPercentForIndex(k);
}

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  getUserByTelegramUserId(telegramUserId: string): Promise<User | undefined>;
  getUserByGoogleSub(googleSub: string): Promise<User | undefined>;
  getUserByAppleSub(appleSub: string): Promise<User | undefined>;
  createUser(
    user: InsertUser & {
      referredByUserId?: number | null;
      googleSub?: string | null;
      appleSub?: string | null;
    },
  ): Promise<User>;
  getUserByReferralCode(code: string): Promise<User | undefined>;
  getReferralStatsForUser(userId: number): Promise<{
    referralCode: string;
    invitedCount: number;
    rewardedReferralsCount: number;
    unitsEarnedFromReferrals: number;
    unitsEarnedFromDirectReferrals: number;
    unitsEarnedFromIndirectReferrals: number;
    nextReferralPercent: number;
    nextTierPercent: number;
    nextAdminBonusPercent: number;
  }>;
  getAdminReferralSummaries(search?: string): Promise<
    {
      id: number;
      email: string | null;
      phone: string | null;
      referralCode: string;
      invitedCount: number;
      rewardedDirectCount: number;
      unitsFromDirect: number;
      unitsFromIndirect: number;
      adminBonusPercent: number;
      nextTierPercent: number;
      nextTotalPercent: number;
    }[]
  >;
  getAdminReferralUserDetail(userId: number): Promise<{
    user: {
      id: number;
      email: string | null;
      phone: string | null;
      referralCode: string;
      referredByUserId: number | null;
      referredByEmail: string | null;
      referredByPhone: string | null;
      adminBonusPercent: number;
    };
    invitedCount: number;
    rewardedDirectCount: number;
    unitsFromDirect: number;
    unitsFromIndirect: number;
    nextTierPercent: number;
    nextTotalPercent: number;
    invitees: {
      id: number;
      email: string | null;
      phone: string | null;
      createdAt: Date;
      firstTopupRewarded: boolean;
    }[];
  }>;
  ensureAllUsersHaveReferralCodes(): Promise<void>;
  ensureAllUsersHavePromoTopupCodes(): Promise<void>;
  getPromoTopupStatus(userId: number): Promise<{
    promoTopupCode: string;
    eligible: boolean;
    bonusGranted: boolean;
    bonusPercent: number;
  }>;
  issueWelcomeBonusCode(): Promise<string>;
  redeemWelcomeBonusCode(code: string, userId: number): Promise<boolean>;
  updateUser(id: number, data: Partial<User>): Promise<void>;
  getAllUsers(opts?: {
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{
    users: (Omit<User, "passwordHash"> & { wallet: Wallet | null })[];
    total: number;
    page: number;
    pageSize: number;
  }>;
  deleteUser(id: number, options?: { skipRegistrationBlock?: boolean }): Promise<void>;
  isDeletedRegistrationBlocked(email: string | null | undefined, phone: string | null | undefined): Promise<boolean>;
  getPublicSiteReviews(limit?: number): Promise<
    {
      id: number;
      rating: number;
      comment: string;
      createdAt: Date;
      author: string;
      adminReply: string | null;
      repliedAt: Date | null;
    }[]
  >;
  getUserSiteReview(userId: number): Promise<SiteReview | undefined>;
  upsertUserSiteReview(userId: number, input: InsertSiteReview): Promise<SiteReview>;
  getAdminSiteReviews(limit?: number): Promise<
    (SiteReview & {
      userEmail: string | null;
      userPhone: string | null;
      userCreatedAt: Date;
    })[]
  >;
  adminUpdateSiteReview(
    reviewId: number,
    patch: { isPublic?: boolean; adminReply?: string | null },
  ): Promise<SiteReview | undefined>;
  adminDeleteSiteReview(reviewId: number): Promise<boolean>;

  getSettings(): Promise<SiteSettings>;
  updateSettings(data: Partial<SiteSettings>): Promise<SiteSettings>;

  createStrategy(data: {
    name: string;
    description: string;
    priceUnits: number;
    recommendedCount: number;
    winLimit: number;
    maxWins: number;
    repurchaseCooldownHours: number;
    tables: { name: string; sortOrder: number; rules: { lastNumber: number; recommendedNumbers: number[] }[] }[];
    selectedTableIds?: number[];
  }): Promise<{ strategy: Strategy; descriptionTranslation: StrategyDescriptionTranslationSaveInfo }>;

  updateStrategy(id: number, data: {
    name: string;
    description: string;
    priceUnits: number;
    recommendedCount: number;
    winLimit: number;
    maxWins: number;
    repurchaseCooldownHours: number;
    tables: { name: string; sortOrder: number; rules: { lastNumber: number; recommendedNumbers: number[] }[] }[];
    selectedTableIds?: number[];
  }): Promise<{ strategy: Strategy; descriptionTranslation: StrategyDescriptionTranslationSaveInfo }>;

  deleteStrategy(id: number): Promise<void>;
  setStrategyActive(id: number, isActive: boolean): Promise<void>;
  getAllStrategies(): Promise<any[]>;
  /** Aggregates game_sessions by parent strategy (all versions). */
  getAdminStrategyPlayStats(): Promise<{ strategyId: number; sessionCount: number }[]>;
  getActiveStrategies(): Promise<any[]>;
  getStrategyVersion(versionId: number): Promise<StrategyVersion | undefined>;
  getStrategyRules(versionId: number): Promise<StrategyRule[]>;
  getStrategyRuleTables(versionId: number): Promise<{ id: number; name: string; sortOrder: number; sourceAdminTableId: number | null }[]>;
  getStrategyRulesByTableId(tableId: number): Promise<StrategyRule[]>;
  getRandomRecommendedNumbers(versionId: number, lastNumber: number): Promise<number[]>;
  getLatestVersionForStrategy(strategyId: number): Promise<StrategyVersion | undefined>;
  getAdminRuleTables(): Promise<(AdminRuleTable & { rules: AdminRuleTableRule[] })[]>;
  createAdminRuleTable(data: { name: string; sortOrder?: number; rules: { lastNumber: number; recommendedNumbers: number[] }[] }): Promise<AdminRuleTable>;
  updateAdminRuleTable(id: number, data: { name: string; sortOrder?: number; rules: { lastNumber: number; recommendedNumbers: number[] }[] }): Promise<AdminRuleTable>;
  deleteAdminRuleTable(id: number): Promise<void>;

  getWallet(userId: number): Promise<Wallet>;
  updateWalletBalance(userId: number, amount: number): Promise<void>;

  createTopup(
    userId: number,
    amount: number,
    opts?: string | { note?: string; paymentMethod?: UnitTopup["paymentMethod"]; createdByAdminId?: number | null }
  ): Promise<UnitTopup>;
  createPendingTopup(
    userId: number,
    amount: number,
    opts?: { note?: string; paymentMethod?: UnitTopup["paymentMethod"] }
  ): Promise<UnitTopup>;
  /** Records a negative ADMIN top-up and debits the wallet; does not trigger referral bonuses. */
  createAdminDeduction(userId: number, amount: number, createdByAdminId: number): Promise<UnitTopup>;
  getTopupById(topupId: number): Promise<UnitTopup | undefined>;
  updateTopupNoteById(topupId: number, note: string): Promise<UnitTopup | undefined>;
  confirmTopupById(topupId: number, opts?: { note?: string }): Promise<UnitTopup | undefined>;
  expireTopupById(topupId: number, opts?: { note?: string }): Promise<UnitTopup | undefined>;
  getTopupByNoteToken(token: string): Promise<UnitTopup | undefined>;
  getTopups(userId: number): Promise<UnitTopup[]>;
  getAdminTopups(
    filters?: {
      search?: string;
      paymentMethod?: UnitTopup["paymentMethod"];
      status?: UnitTopup["status"];
      from?: Date;
      to?: Date; // exclusive
    },
    pagination?: { limit: number; offset: number },
  ): Promise<(UnitTopup & { userEmail: string })[]>;
  getAdminTopupsCount(filters?: {
    search?: string;
    paymentMethod?: UnitTopup["paymentMethod"];
    status?: UnitTopup["status"];
    from?: Date;
    to?: Date;
  }): Promise<number>;
  getAdminTopupsSummary(filters?: {
    search?: string;
    paymentMethod?: UnitTopup["paymentMethod"];
    status?: UnitTopup["status"];
    from?: Date;
    to?: Date; // exclusive
  }): Promise<{
    totalAll: number;
    totalConfirmed: number;
    totalPending: number;
    totalExpired: number;
    countAll: number;
    countConfirmed: number;
    countPending: number;
    countExpired: number;
  }>;
  upsertDvnetMempoolEvent(data: {
    txRef: string;
    userId?: number | null;
    storeExternalId?: string | null;
    amountUsd?: number | null;
    blockchain?: string | null;
    currency?: string | null;
    payload?: unknown;
  }): Promise<DvnetMempoolEvent>;
  markDvnetMempoolConfirmedByTxRef(txRef: string, topupId?: number): Promise<void>;
  getAdminDvnetMempoolEvents(filters?: {
    search?: string;
    from?: Date;
    to?: Date;
    status?: "PENDING_CONFIRMATION" | "CONFIRMED";
  }): Promise<DvnetMempoolEvent[]>;

  purchaseStrategy(userId: number, strategyVersionId: number, priceUnits: number): Promise<StrategyPurchase>;
  getPurchaseByUserAndVersion(userId: number, strategyVersionId: number): Promise<StrategyPurchase | undefined>;
  getPurchaseByIdForUser(userId: number, purchaseId: number): Promise<StrategyPurchase | undefined>;
  getRecommendedNumbersForPurchase(
    userId: number,
    strategyVersionId: number,
    lastNumber: number,
    strategyPurchaseId?: number | null,
  ): Promise<number[]>;
  getUserPurchases(userId: number): Promise<(StrategyPurchase & { strategyName: string })[]>;
  hasUserPurchasedStrategy(userId: number, strategyId: number): Promise<boolean>;
  hasUnconsumedPurchaseForStrategy(userId: number, strategyId: number): Promise<boolean>;
  getUserPlayableStrategies(userId: number): Promise<any[]>;
  /** Admin-only cleanup: remove one unconsumed purchase row and related ACTIVE/STOPPED sessions for that strategy version. */
  adminDiscardOwnPlayablePurchase(userId: number, purchaseId: number): Promise<boolean>;
  consumePurchaseForSessionComplete(userId: number, strategyVersionId: number, sessionStartedAt: Date): Promise<void>;
  consumePurchaseById(userId: number, purchaseId: number): Promise<void>;
  getLastValidPurchaseExpiryForStrategy(userId: number, strategyId: number): Promise<Date | null>;
  getLastPurchaseForStrategy(userId: number, strategyId: number): Promise<{ strategyVersionId: number; purchasedAt: Date; expiresAt: Date } | null>;
  getLastValidPurchaseForStrategy(userId: number, strategyId: number): Promise<{ strategyVersionId: number; purchasedAt: Date; expiresAt: Date } | null>;
  invalidateUserStrategyPurchase(userId: number, strategyVersionId: number): Promise<void>;
  invalidateUserStrategyPurchasesByStrategy(userId: number, strategyId: number): Promise<void>;

  /** All purchase rows for admin statistics (newest first). */
  getAdminUserPurchaseHistory(userId: number): Promise<
    {
      id: number;
      purchasedAt: Date;
      priceUnits: number;
      consumedAt: Date | null;
      strategyName: string;
      strategyId: number;
      versionNumber: number;
      /** Net chips for finished (consumed) runs; null if not finished or session data missing. */
      chipsWon: number | null;
    }[]
  >;
  /** On-demand: last session + steps for a purchase (admin). */
  getAdminPurchasePlayDetails(
    userId: number,
    purchaseId: number,
  ): Promise<{
    strategyName: string;
    recommendedCount: number;
    session: { id: number; status: string; startedAt: Date; endedAt: Date | null } | null;
    steps: {
      order: number;
      inputNumber: number;
      recommendedNumbers: number[];
      isWin: boolean;
      betSize: number;
    }[];
    chipsWon: number | null;
  } | null>;
  /** Active catalog strategies + which strategy IDs the user has an unconsumed purchase for. */
  getAdminUserStrategyManagement(userId: number): Promise<{
    strategies: { id: number; name: string; priceUnits: number; latestVersionId: number }[];
    ownedStrategyIds: number[];
  }>;
  adminGrantActiveStrategyToUser(userId: number, strategyId: number): Promise<StrategyPurchase>;
  /** Removes all unconsumed purchases for this strategy (and related ACTIVE/STOPPED sessions). */
  adminRevokeUserStrategyPlayable(userId: number, strategyId: number): Promise<number>;

  createGameSession(
    userId: number,
    strategyVersionId: number,
    winLimit: number,
    maxWins: number,
    strategyPurchaseId: number,
  ): Promise<GameSession>;
  getActiveSession(
    userId: number,
    descriptionLocale?: StrategyDescriptionLocale,
  ): Promise<ActiveGameSession | null>;
  /** Light load for input: session + last step only (not full history). */
  getGameInputContext(
    userId: number,
    descriptionLocale?: StrategyDescriptionLocale,
  ): Promise<GameInputContext | null>;
  toActiveGameSessionFromInput(ctx: GameInputContext, steps: GameStep[]): ActiveGameSession;
  /** Fast path for POST /api/sessions/input (indexed lookup, no full rule table scan). */
  lookupRecommendedNumbersForInput(
    lastNumber: number,
    opts: {
      strategyVersionId: number;
      strategyRuleTableId: number | null;
      recommendedCount?: number;
    },
  ): Promise<number[]>;
  /** Build session JSON after a step without re-querying all game_steps. */
  composeActiveSessionAfterStep(
    prior: ActiveGameSession,
    patch: {
      step: GameStep;
      recommendedNumbers: number[];
      balanceChips: number;
      stepIndex: number;
      winsCount: number;
      lastWinningNumber: number;
      fifteenLadderStep: number;
      fifteenBetMultiplier: number;
      fifteenConsecutiveMisses: number;
      fifteenAwaitingFirstWin: boolean;
    },
  ): ActiveGameSession;
  updateGameSession(id: number, data: Partial<GameSession>): Promise<void>;
  addGameStep(data: {
    sessionId: number;
    inputNumber: number;
    previousRecommendedNumbers: number[];
    recommendedNumbers: number[];
    betSize: number;
    isWin: boolean;
    balanceAfter: number;
  }): Promise<GameStep>;
  undoLastGameInput(userId: number): Promise<void>;
  getSessionSteps(sessionId: number): Promise<GameStep[]>;
  /** Удаляет все шаги активной сессии и сбрасывает баланс/шаг/победы к началу сессии */
  clearActiveSessionRoundHistory(userId: number): Promise<void>;
  clearPlayedStrategyHistory(userId: number): Promise<void>;
  getUserSessions(userId: number): Promise<(GameSession & { strategyName: string })[]>;
  getLastSessionForStrategyVersion(userId: number, strategyVersionId: number): Promise<GameSession | undefined>;
  getLastSessionForPurchase(userId: number, strategyPurchaseId: number): Promise<GameSession | undefined>;
  resumeGameSession(sessionId: number, userId: number): Promise<GameSession | null>;
}

class DatabaseStorage implements IStorage {
  private siteSettingsColumnsEnsured = false;

  /**
   * Backward-compatible guard:
   * some deployments may run new app code before SQL migration 012.
   * Ensure columns exist so /api/admin/settings doesn't fail on SELECT.
   */
  private async ensureSiteSettingsColumns(): Promise<void> {
    if (this.siteSettingsColumnsEnsured) return;
    await db.execute(
      sql`ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS min_units_purchase_card integer NOT NULL DEFAULT 10`,
    );
    await db.execute(
      sql`ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS min_units_purchase_crypto integer NOT NULL DEFAULT 10`,
    );
    await db.execute(sql`
      UPDATE site_settings
      SET
        min_units_purchase_card = COALESCE(min_units_purchase_card, min_units_purchase),
        min_units_purchase_crypto = COALESCE(min_units_purchase_crypto, min_units_purchase)
    `);
    await db.execute(
      sql`ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS promo_popup_enabled boolean NOT NULL DEFAULT true`,
    );
    await db.execute(
      sql`ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS promo_popup_delay_seconds integer NOT NULL DEFAULT 3`,
    );
    await db.execute(
      sql`ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS first_topup_bonus_percent integer NOT NULL DEFAULT 100`,
    );
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS promo_topup_code varchar(8)`);
    this.siteSettingsColumnsEnsured = true;
  }

  async getUser(id: number): Promise<User | undefined> {
    await this.ensureSiteSettingsColumns();
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user;
  }

  async getUserByTelegramUserId(telegramUserId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.telegramUserId, telegramUserId));
    return user;
  }

  async getUserByGoogleSub(googleSub: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.googleSub, googleSub));
    return user;
  }

  async getUserByAppleSub(appleSub: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.appleSub, appleSub));
    return user;
  }

  private randomReferralCode(): string {
    let s = "";
    const bytes = randomBytes(10);
    for (let i = 0; i < 10; i++) {
      s += REFERRAL_ALPHABET[bytes[i]! % REFERRAL_ALPHABET.length];
    }
    return s;
  }

  private async generateUniqueReferralCode(): Promise<string> {
    for (let attempt = 0; attempt < 80; attempt++) {
      const code = this.randomReferralCode();
      const hit = await db.select({ id: users.id }).from(users).where(eq(users.referralCode, code)).limit(1);
      if (hit.length === 0) return code;
    }
    throw new Error("Could not generate unique referral code");
  }

  private randomPromoTopupCode(): string {
    let s = "";
    const bytes = randomBytes(8);
    for (let i = 0; i < 8; i++) {
      s += REFERRAL_ALPHABET[bytes[i]! % REFERRAL_ALPHABET.length];
    }
    return s;
  }

  private randomWelcomeBonusCode(): string {
    let s = "";
    const bytes = randomBytes(9);
    for (let i = 0; i < 9; i++) {
      s += REFERRAL_ALPHABET[bytes[i]! % REFERRAL_ALPHABET.length];
    }
    return s;
  }

  async issueWelcomeBonusCode(): Promise<string> {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    for (let attempt = 0; attempt < 80; attempt++) {
      const code = this.randomWelcomeBonusCode();
      const hit = await db
        .select({ code: welcomeBonusCodes.code })
        .from(welcomeBonusCodes)
        .where(eq(welcomeBonusCodes.code, code))
        .limit(1);
      if (hit.length > 0) continue;
      await db.insert(welcomeBonusCodes).values({ code, expiresAt });
      return code;
    }
    throw new Error("Could not generate welcome bonus code");
  }

  async redeemWelcomeBonusCode(code: string, userId: number): Promise<boolean> {
    const normalized = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (normalized.length !== 9) return false;

    return db.transaction(async (tx) => {
      const [row] = await tx
        .select()
        .from(welcomeBonusCodes)
        .where(eq(welcomeBonusCodes.code, normalized))
        .limit(1);
      if (!row) return false;
      if (row.userId != null) return false;
      if (row.expiresAt.getTime() < Date.now()) return false;

      await tx
        .update(welcomeBonusCodes)
        .set({ userId })
        .where(and(eq(welcomeBonusCodes.code, normalized), isNull(welcomeBonusCodes.userId)));
      await tx
        .update(users)
        .set({ registrationBonusCode: normalized })
        .where(eq(users.id, userId));
      return true;
    });
  }

  private async generateUniquePromoTopupCode(): Promise<string> {
    for (let attempt = 0; attempt < 80; attempt++) {
      const code = this.randomPromoTopupCode();
      const hit = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.promoTopupCode, code))
        .limit(1);
      if (hit.length === 0) return code;
    }
    throw new Error("Could not generate unique promo top-up code");
  }

  async ensureAllUsersHavePromoTopupCodes(): Promise<void> {
    const rows = await db
      .select({ id: users.id })
      .from(users)
      .where(or(isNull(users.promoTopupCode), eq(users.promoTopupCode, "")));
    for (const row of rows) {
      const code = await this.generateUniquePromoTopupCode();
      await db.update(users).set({ promoTopupCode: code }).where(eq(users.id, row.id));
    }
  }

  private async ensureUserPromoTopupCode(userId: number): Promise<string> {
    const user = await this.getUser(userId);
    if (!user) throw new Error("User not found");
    const existing = user.promoTopupCode?.trim();
    if (existing && existing.length === 8) return existing;
    const code = await this.generateUniquePromoTopupCode();
    await db.update(users).set({ promoTopupCode: code }).where(eq(users.id, userId));
    return code;
  }

  async getPromoTopupStatus(userId: number): Promise<{
    promoTopupCode: string;
    eligible: boolean;
    bonusGranted: boolean;
    bonusPercent: number;
  }> {
    const settings = await this.getSettings();
    const percent = Math.max(0, Math.min(200, settings.firstTopupBonusPercent ?? 100));
    const user = await this.getUser(userId);
    const hasWelcomeCode = Boolean(user?.registrationBonusCode?.trim());
    const code = await this.ensureUserPromoTopupCode(userId);
    const [grant] = await db
      .select()
      .from(firstTopupPromoGrants)
      .where(eq(firstTopupPromoGrants.userId, userId))
      .limit(1);
    if (grant) {
      return { promoTopupCode: code, eligible: false, bonusGranted: true, bonusPercent: percent };
    }
    const [paid] = await db
      .select({ id: unitTopups.id })
      .from(unitTopups)
      .where(
        and(
          eq(unitTopups.userId, userId),
          eq(unitTopups.status, "CONFIRMED"),
          inArray(unitTopups.paymentMethod, ["CARD", "CRYPTO"]),
          gte(unitTopups.unitsAmount, 1),
        ),
      )
      .limit(1);
    return {
      promoTopupCode: code,
      eligible: !paid && percent > 0 && hasWelcomeCode,
      bonusGranted: false,
      bonusPercent: percent,
    };
  }

  private async processFirstTopupPromoBonus(topupId: number): Promise<void> {
    const topup = await this.getTopupById(topupId);
    if (!topup || topup.status !== "CONFIRMED") return;
    if (topup.paymentMethod === "ADMIN" || topup.unitsAmount < 1) return;

    const user = await this.getUser(topup.userId);
    if (!user?.registrationBonusCode?.trim()) return;

    const settings = await this.getSettings();
    const percent = Math.max(0, Math.min(200, settings.firstTopupBonusPercent ?? 100));
    if (percent <= 0) return;

    const [existingGrant] = await db
      .select({ id: firstTopupPromoGrants.id })
      .from(firstTopupPromoGrants)
      .where(eq(firstTopupPromoGrants.userId, topup.userId))
      .limit(1);
    if (existingGrant) return;

    const [firstPaid] = await db
      .select()
      .from(unitTopups)
      .where(
        and(
          eq(unitTopups.userId, topup.userId),
          eq(unitTopups.status, "CONFIRMED"),
          inArray(unitTopups.paymentMethod, ["CARD", "CRYPTO"]),
          gte(unitTopups.unitsAmount, 1),
        ),
      )
      .orderBy(asc(unitTopups.confirmedAt), asc(unitTopups.id))
      .limit(1);
    if (!firstPaid || firstPaid.id !== topup.id) return;

    const promoTopupCode = await this.ensureUserPromoTopupCode(topup.userId);
    const welcomeCode = user.registrationBonusCode!.trim();
    const bonusUnits = Math.max(1, Math.floor((topup.unitsAmount * percent) / 100));

    await db.transaction(async (tx) => {
      await tx.insert(firstTopupPromoGrants).values({
        userId: topup.userId,
        topupId: topup.id,
        sourceUnits: topup.unitsAmount,
        bonusUnits,
        promoTopupCode,
      });
      const [wallet] = await tx.select().from(wallets).where(eq(wallets.userId, topup.userId)).limit(1);
      const balance = wallet?.balanceUnits ?? 0;
      await tx
        .update(wallets)
        .set({ balanceUnits: balance + bonusUnits })
        .where(eq(wallets.userId, topup.userId));
    });

    const noteSuffix = `promo_first_topup_bonus:+${bonusUnits} welcome:${welcomeCode}`;
    const merged = topup.note?.trim() ? `${topup.note.trim()} ${noteSuffix}` : noteSuffix;
    await this.updateTopupNoteById(topup.id, merged);
    console.log("[promo] first top-up bonus granted", {
      userId: topup.userId,
      topupId: topup.id,
      sourceUnits: topup.unitsAmount,
      bonusUnits,
      promoTopupCode,
    });
  }

  async getUserByReferralCode(code: string): Promise<User | undefined> {
    const normalized = code.trim().toUpperCase();
    if (normalized.length !== 10) return undefined;
    const [user] = await db.select().from(users).where(eq(users.referralCode, normalized));
    return user;
  }

  async ensureAllUsersHaveReferralCodes(): Promise<void> {
    const rows = await db
      .select({ id: users.id })
      .from(users)
      .where(or(isNull(users.referralCode), eq(users.referralCode, "")));
    for (const row of rows) {
      const code = await this.generateUniqueReferralCode();
      await db.update(users).set({ referralCode: code }).where(eq(users.id, row.id));
    }
  }

  async getReferralStatsForUser(userId: number): Promise<{
    referralCode: string;
    invitedCount: number;
    rewardedReferralsCount: number;
    unitsEarnedFromReferrals: number;
    unitsEarnedFromDirectReferrals: number;
    unitsEarnedFromIndirectReferrals: number;
    nextReferralPercent: number;
    nextTierPercent: number;
    nextAdminBonusPercent: number;
  }> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }
    const [invitedRow] = await db
      .select({ c: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.referredByUserId, userId));
    const invitedCount = Number(invitedRow?.c ?? 0);

    const rewards = await db.select().from(referralRewards).where(eq(referralRewards.referrerUserId, userId));
    const rewardedReferralsCount = rewards.length;
    const unitsFromDirect = rewards.reduce((acc, r) => acc + r.unitsGranted, 0);
    const [indirectRow] = await db
      .select({ s: sum(referralIndirectRewards.unitsGranted) })
      .from(referralIndirectRewards)
      .where(eq(referralIndirectRewards.beneficiaryUserId, userId));
    const unitsFromIndirect = Number(indirectRow?.s ?? 0);
    const unitsEarnedFromReferrals = unitsFromDirect + unitsFromIndirect;
    const adminBonus = user.referralAdminBonusPercent ?? 0;
    const nextTierPercent = referralTierPercentForIndex(rewardedReferralsCount + 1);
    const nextReferralPercent = clampTotalReferralPercent(nextTierPercent, adminBonus);

    return {
      referralCode: user.referralCode,
      invitedCount,
      rewardedReferralsCount,
      unitsEarnedFromReferrals,
      unitsEarnedFromDirectReferrals: unitsFromDirect,
      unitsEarnedFromIndirectReferrals: unitsFromIndirect,
      nextReferralPercent,
      nextTierPercent,
      nextAdminBonusPercent: adminBonus,
    };
  }

  async getAdminReferralSummaries(search?: string) {
    const raw = search?.trim() ?? "";
    const pattern = raw ? `%${raw}%` : null;
    const phoneDigits = raw.replace(/[^\d]/g, "");
    const searchCond =
      pattern && phoneDigits.length >= 3
        ? or(
            ilike(users.email, pattern),
            ilike(users.phone, `%${phoneDigits}%`),
            ilike(users.telegramUsername, pattern),
            ilike(users.telegramUserId, pattern),
          )!
        : pattern
          ? or(
              ilike(users.email, pattern),
              ilike(users.phone, pattern),
              ilike(users.telegramUsername, pattern),
              ilike(users.telegramUserId, pattern),
            )!
          : undefined;
    const base = db
      .select({
        id: users.id,
        email: users.email,
        phone: users.phone,
        telegramUsername: users.telegramUsername,
        telegramUserId: users.telegramUserId,
        referralCode: users.referralCode,
        adminBonusPercent: users.referralAdminBonusPercent,
      })
      .from(users)
      .orderBy(desc(users.id));
    const rows = searchCond ? await base.where(searchCond) : await base;

    const result: {
      id: number;
      email: string | null;
      phone: string | null;
      telegramUsername: string | null;
      telegramUserId: string | null;
      referralCode: string;
      invitedCount: number;
      rewardedDirectCount: number;
      unitsFromDirect: number;
      unitsFromIndirect: number;
      adminBonusPercent: number;
      nextTierPercent: number;
      nextTotalPercent: number;
    }[] = [];
    for (const u of rows) {
      const [invitedRow] = await db
        .select({ c: sql<number>`count(*)::int` })
        .from(users)
        .where(eq(users.referredByUserId, u.id));
      const invitedCount = Number(invitedRow?.c ?? 0);
      const rewards = await db.select().from(referralRewards).where(eq(referralRewards.referrerUserId, u.id));
      const rewardedDirectCount = rewards.length;
      const unitsFromDirect = rewards.reduce((s, r) => s + r.unitsGranted, 0);
      const [indirectRow] = await db
        .select({ s: sum(referralIndirectRewards.unitsGranted) })
        .from(referralIndirectRewards)
        .where(eq(referralIndirectRewards.beneficiaryUserId, u.id));
      const unitsFromIndirect = Number(indirectRow?.s ?? 0);
      const adminBonus = u.adminBonusPercent ?? 0;
      const nextTierPercent = referralTierPercentForIndex(rewardedDirectCount + 1);
      result.push({
        id: u.id,
        email: u.email,
        phone: u.phone,
        telegramUsername: u.telegramUsername,
        telegramUserId: u.telegramUserId,
        referralCode: u.referralCode,
        invitedCount,
        rewardedDirectCount,
        unitsFromDirect,
        unitsFromIndirect,
        adminBonusPercent: adminBonus,
        nextTierPercent,
        nextTotalPercent: clampTotalReferralPercent(nextTierPercent, adminBonus),
      });
    }
    return result;
  }

  async getAdminReferralUserDetail(userId: number) {
    const user = await this.getUser(userId);
    if (!user) throw new Error("User not found");
    const [invitedRow] = await db
      .select({ c: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.referredByUserId, userId));
    const invitedCount = Number(invitedRow?.c ?? 0);
    const rewards = await db.select().from(referralRewards).where(eq(referralRewards.referrerUserId, userId));
    const rewardedDirectCount = rewards.length;
    const unitsFromDirect = rewards.reduce((s, r) => s + r.unitsGranted, 0);
    const [indirectRow] = await db
      .select({ s: sum(referralIndirectRewards.unitsGranted) })
      .from(referralIndirectRewards)
      .where(eq(referralIndirectRewards.beneficiaryUserId, userId));
    const unitsFromIndirect = Number(indirectRow?.s ?? 0);
    const adminBonus = user.referralAdminBonusPercent ?? 0;
    const nextTierPercent = referralTierPercentForIndex(rewardedDirectCount + 1);
    const inviteeRows = await db
      .select({
        id: users.id,
        email: users.email,
        phone: users.phone,
        telegramUsername: users.telegramUsername,
        telegramUserId: users.telegramUserId,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.referredByUserId, userId))
      .orderBy(desc(users.createdAt));
    const invitees = await Promise.all(
      inviteeRows.map(async (row) => {
        const [rw] = await db
          .select({ id: referralRewards.id })
          .from(referralRewards)
          .where(eq(referralRewards.inviteeUserId, row.id))
          .limit(1);
        return {
          id: row.id,
          email: row.email,
          phone: row.phone,
          telegramUsername: row.telegramUsername,
          telegramUserId: row.telegramUserId,
          createdAt: row.createdAt,
          firstTopupRewarded: !!rw,
        };
      }),
    );
    let referredByEmail: string | null = null;
    let referredByPhone: string | null = null;
    let referredByTelegramUsername: string | null = null;
    let referredByTelegramUserId: string | null = null;
    if (user.referredByUserId != null) {
      const refUser = await this.getUser(user.referredByUserId);
      if (refUser) {
        referredByEmail = refUser.email ?? null;
        referredByPhone = refUser.phone ?? null;
        referredByTelegramUsername = refUser.telegramUsername ?? null;
        referredByTelegramUserId = refUser.telegramUserId ?? null;
      }
    }
    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        telegramUsername: user.telegramUsername,
        telegramUserId: user.telegramUserId,
        referralCode: user.referralCode,
        referredByUserId: user.referredByUserId ?? null,
        referredByEmail,
        referredByPhone,
        referredByTelegramUsername,
        referredByTelegramUserId,
        adminBonusPercent: adminBonus,
      },
      invitedCount,
      rewardedDirectCount,
      unitsFromDirect,
      unitsFromIndirect,
      nextTierPercent,
      nextTotalPercent: clampTotalReferralPercent(nextTierPercent, adminBonus),
      invitees,
    };
  }

  /**
   * Multi-level: first top-up of `inviteeId` pays small % to referrers above the direct parent (depth 2+).
   * Idempotent per (invitee, depth).
   */
  private async processIndirectReferralBonuses(
    inviteeId: number,
    topupId: number,
    unitsAmount: number,
  ): Promise<void> {
    if (unitsAmount <= 0) return;
    const invitee = await this.getUser(inviteeId);
    if (!invitee?.referredByUserId) return;

    const directReferrer = await this.getUser(invitee.referredByUserId);
    if (!directReferrer) return;

    let uplineId: number | null = directReferrer.referredByUserId;
    let depth = 2;

    while (uplineId != null && depth <= MAX_REFERRAL_UPLINE_DEPTH) {
      if (uplineId === inviteeId) break;
      const pct = indirectPercentForDepth(depth);
      if (pct > 0) {
        const [existing] = await db
          .select({ id: referralIndirectRewards.id })
          .from(referralIndirectRewards)
          .where(
            and(
              eq(referralIndirectRewards.sourceInviteeUserId, inviteeId),
              eq(referralIndirectRewards.depth, depth),
            ),
          )
          .limit(1);
        if (!existing) {
          const unitsGranted = Math.floor((unitsAmount * pct) / 100);
          await db.transaction(async (tx) => {
            await tx.insert(referralIndirectRewards).values({
              beneficiaryUserId: uplineId!,
              sourceInviteeUserId: inviteeId,
              depth,
              topupId,
              percentUsed: pct,
              unitsGranted,
            });
            if (unitsGranted > 0) {
              const [w] = await tx.select().from(wallets).where(eq(wallets.userId, uplineId!)).limit(1);
              if (w) {
                await tx
                  .update(wallets)
                  .set({ balanceUnits: w.balanceUnits + unitsGranted })
                  .where(eq(wallets.userId, uplineId!));
              } else {
                await tx.insert(wallets).values({ userId: uplineId!, balanceUnits: unitsGranted });
              }
            }
          });
        }
      }

      const next = await this.getUser(uplineId);
      uplineId = next?.referredByUserId ?? null;
      depth++;
    }
  }

  /** After invitee's first confirmed top-up: credit direct referrer + uplines (idempotent). */
  private async processReferralBonusAfterTopup(topupId: number): Promise<void> {
    const topup = await this.getTopupById(topupId);
    if (!topup || topup.status !== "CONFIRMED") return;
    if (topup.unitsAmount <= 0) return;

    const invitee = await this.getUser(topup.userId);
    if (!invitee?.referredByUserId) return;

    const [firstConfirmed] = await db
      .select({ id: unitTopups.id })
      .from(unitTopups)
      .where(and(eq(unitTopups.userId, invitee.id), eq(unitTopups.status, "CONFIRMED")))
      .orderBy(asc(unitTopups.confirmedAt), asc(unitTopups.id))
      .limit(1);
    if (!firstConfirmed || firstConfirmed.id !== topupId) return;

    const [existingReward] = await db
      .select()
      .from(referralRewards)
      .where(eq(referralRewards.inviteeUserId, invitee.id))
      .limit(1);

    if (!existingReward) {
      const referrerId = invitee.referredByUserId;
      if (referrerId === invitee.id) return;

      const referrer = await this.getUser(referrerId);
      if (!referrer) return;

      const prior = await db
        .select({ id: referralRewards.id })
        .from(referralRewards)
        .where(eq(referralRewards.referrerUserId, referrerId));
      const k = prior.length + 1;
      const tierPercent = referralTierPercentForIndex(k);
      const adminBonus = referrer.referralAdminBonusPercent ?? 0;
      const totalPercent = clampTotalReferralPercent(tierPercent, adminBonus);
      const unitsGranted = Math.floor((topup.unitsAmount * totalPercent) / 100);

      await db.transaction(async (tx) => {
        await tx.insert(referralRewards).values({
          referrerUserId: referrerId,
          inviteeUserId: invitee.id,
          topupId: topup.id,
          unitsGranted,
          percentUsed: tierPercent,
          adminBonusPercent: adminBonus,
          totalPercentApplied: totalPercent,
          sourceUnitsAmount: topup.unitsAmount,
        });
        if (unitsGranted > 0) {
          const [w] = await tx.select().from(wallets).where(eq(wallets.userId, referrerId)).limit(1);
          if (w) {
            await tx
              .update(wallets)
              .set({ balanceUnits: w.balanceUnits + unitsGranted })
              .where(eq(wallets.userId, referrerId));
          } else {
            await tx.insert(wallets).values({ userId: referrerId, balanceUnits: unitsGranted });
          }
        }
      });
    }

    await this.processIndirectReferralBonuses(invitee.id, topup.id, topup.unitsAmount);
  }

  async createUser(
    data: InsertUser & {
      referredByUserId?: number | null;
      googleSub?: string | null;
      appleSub?: string | null;
    },
  ): Promise<User> {
    const { referredByUserId, googleSub, appleSub, ...rest } = data;
    const referralCode = await this.generateUniqueReferralCode();
    const promoTopupCode = await this.generateUniquePromoTopupCode();
    const row: InferInsertModel<typeof users> = {
      ...rest,
      referralCode,
      promoTopupCode,
      referredByUserId: referredByUserId ?? null,
      googleSub: googleSub ?? null,
      appleSub: appleSub ?? null,
    };
    const inserted = await db.insert(users).values(row).returning();
    const user = inserted[0];
    if (!user) throw new Error("Failed to create user");
    await db.insert(wallets).values({ userId: user.id, balanceUnits: 0 });
    return user;
  }

  async updateUser(id: number, data: Partial<User>): Promise<void> {
    await db.update(users).set(data).where(eq(users.id, id));
  }

  async getAllUsers(opts?: { search?: string; page?: number; pageSize?: number }) {
    const page = Math.max(1, Math.floor(opts?.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Math.floor(opts?.pageSize ?? 20)));
    const rawSearch = opts?.search?.trim();
    const phoneSearch = rawSearch ? rawSearch.replace(/[^\d]/g, "") : "";
    const searchCondition = rawSearch
      ? phoneSearch.length > 0
        ? or(
            ilike(users.email, `%${rawSearch}%`),
            ilike(users.phone, `%${phoneSearch}%`),
            ilike(users.telegramUsername, `%${rawSearch}%`),
            ilike(users.telegramUserId, `%${rawSearch}%`),
          )
        : or(
            ilike(users.email, `%${rawSearch}%`),
            ilike(users.phone, `%${rawSearch}%`),
            ilike(users.telegramUsername, `%${rawSearch}%`),
            ilike(users.telegramUserId, `%${rawSearch}%`),
          )
      : undefined;

    const countBase = db
      .select({ c: sql<number>`count(*)::int` })
      .from(users)
      .leftJoin(wallets, eq(users.id, wallets.userId));
    const [countRow] = searchCondition ? await countBase.where(searchCondition) : await countBase;
    const total = Number(countRow?.c ?? 0);

    const selectBase = db
      .select({
        id: users.id,
        email: users.email,
        phone: users.phone,
        role: users.role,
        referralCode: users.referralCode,
        promoTopupCode: users.promoTopupCode,
        registrationBonusCode: users.registrationBonusCode,
        referredByUserId: users.referredByUserId,
        referralAdminBonusPercent: users.referralAdminBonusPercent,
        preferredPaymentMethod: users.preferredPaymentMethod,
        cardBrand: users.cardBrand,
        cardLast4: users.cardLast4,
        isEmailVerified: users.isEmailVerified,
        createdAt: users.createdAt,
        lastLoginAt: users.lastLoginAt,
        failedLoginCount: users.failedLoginCount,
        blockedUntil: users.blockedUntil,
        telegramUserId: users.telegramUserId,
        telegramUsername: users.telegramUsername,
        googleSub: users.googleSub,
        appleSub: users.appleSub,
        walletId: wallets.id,
        walletUserId: wallets.userId,
        walletBalance: wallets.balanceUnits,
      })
      .from(users)
      .leftJoin(wallets, eq(users.id, wallets.userId))
      .orderBy(desc(users.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    const results = searchCondition ? await selectBase.where(searchCondition) : await selectBase;

    const mapped = results.map((r) => ({
      id: r.id,
      email: r.email,
      phone: r.phone,
      role: r.role,
      referralCode: r.referralCode,
      promoTopupCode: r.promoTopupCode,
      registrationBonusCode: r.registrationBonusCode,
      referredByUserId: r.referredByUserId,
      referralAdminBonusPercent: r.referralAdminBonusPercent ?? 0,
      preferredPaymentMethod: r.preferredPaymentMethod,
      cardBrand: r.cardBrand,
      cardLast4: r.cardLast4,
      isEmailVerified: r.isEmailVerified,
      createdAt: r.createdAt,
      lastLoginAt: r.lastLoginAt,
      failedLoginCount: r.failedLoginCount,
      blockedUntil: r.blockedUntil,
      telegramUserId: r.telegramUserId,
      telegramUsername: r.telegramUsername,
      googleSub: r.googleSub,
      appleSub: r.appleSub,
      wallet: r.walletId
        ? { id: r.walletId, userId: r.walletUserId!, balanceUnits: r.walletBalance! }
        : null,
    }));

    return { users: mapped, total, page, pageSize };
  }

  async isDeletedRegistrationBlocked(
    email: string | null | undefined,
    phone: string | null | undefined,
  ): Promise<boolean> {
    const emailNorm = typeof email === "string" && email.trim() ? email.trim().toLowerCase() : null;
    const phoneNorm =
      typeof phone === "string" && phone.trim() ? phone.trim().replace(/[^\d]/g, "") : null;
    if (!emailNorm && !phoneNorm) return false;
    const condition =
      emailNorm && phoneNorm
        ? or(
            eq(deletedRegistrationBlocks.emailNorm, emailNorm),
            eq(deletedRegistrationBlocks.phoneNorm, phoneNorm),
          )
        : emailNorm
          ? eq(deletedRegistrationBlocks.emailNorm, emailNorm)
          : eq(deletedRegistrationBlocks.phoneNorm, phoneNorm!);
    const [row] = await db
      .select({ id: deletedRegistrationBlocks.id })
      .from(deletedRegistrationBlocks)
      .where(condition)
      .limit(1);
    return !!row;
  }

  async getPublicSiteReviews(limit = 12): Promise<
    {
      id: number;
      rating: number;
      comment: string;
      createdAt: Date;
      author: string;
      adminReply: string | null;
      repliedAt: Date | null;
    }[]
  > {
    const safeLimit = Math.min(30, Math.max(1, Math.floor(limit)));
    const rows = await db
      .select({
        id: siteReviews.id,
        rating: siteReviews.rating,
        comment: siteReviews.comment,
        createdAt: siteReviews.createdAt,
        adminReply: siteReviews.adminReply,
        repliedAt: siteReviews.repliedAt,
        email: users.email,
        phone: users.phone,
      })
      .from(siteReviews)
      .innerJoin(users, eq(users.id, siteReviews.userId))
      .where(eq(siteReviews.isPublic, true))
      .orderBy(desc(siteReviews.updatedAt), desc(siteReviews.id))
      .limit(safeLimit);
    return rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      author: maskReviewAuthor(r.email, r.phone),
      adminReply: r.adminReply ?? null,
      repliedAt: r.repliedAt ?? null,
    }));
  }

  async getUserSiteReview(userId: number): Promise<SiteReview | undefined> {
    const [row] = await db.select().from(siteReviews).where(eq(siteReviews.userId, userId)).limit(1);
    return row;
  }

  async upsertUserSiteReview(userId: number, input: InsertSiteReview): Promise<SiteReview> {
    const existing = await this.getUserSiteReview(userId);
    if (existing) {
      const [updated] = await db
        .update(siteReviews)
        .set({
          rating: input.rating,
          comment: input.comment,
          // Re-moderate when user edits their review.
          isPublic: false,
          adminReply: null,
          repliedAt: null,
          updatedAt: new Date(),
        })
        .where(eq(siteReviews.id, existing.id))
        .returning();
      return updated!;
    }
    const [created] = await db
      .insert(siteReviews)
      .values({
        userId,
        rating: input.rating,
        comment: input.comment,
        isPublic: false,
        updatedAt: new Date(),
      })
      .returning();
    return created!;
  }

  async getAdminSiteReviews(limit = 200): Promise<
    (SiteReview & { userEmail: string | null; userPhone: string | null; userCreatedAt: Date })[]
  > {
    const safeLimit = Math.min(1000, Math.max(1, Math.floor(limit)));
    return db
      .select({
        id: siteReviews.id,
        userId: siteReviews.userId,
        rating: siteReviews.rating,
        comment: siteReviews.comment,
        isPublic: siteReviews.isPublic,
        adminReply: siteReviews.adminReply,
        repliedAt: siteReviews.repliedAt,
        createdAt: siteReviews.createdAt,
        updatedAt: siteReviews.updatedAt,
        userEmail: users.email,
        userPhone: users.phone,
        userCreatedAt: users.createdAt,
      })
      .from(siteReviews)
      .innerJoin(users, eq(users.id, siteReviews.userId))
      .orderBy(desc(siteReviews.updatedAt), desc(siteReviews.id))
      .limit(safeLimit);
  }

  async adminUpdateSiteReview(
    reviewId: number,
    patch: { isPublic?: boolean; adminReply?: string | null },
  ): Promise<SiteReview | undefined> {
    const toSet: Partial<SiteReview> = { updatedAt: new Date() };
    if (typeof patch.isPublic === "boolean") toSet.isPublic = patch.isPublic;
    if (patch.adminReply !== undefined) {
      const trimmed = patch.adminReply?.trim() ?? "";
      toSet.adminReply = trimmed ? trimmed : null;
      toSet.repliedAt = trimmed ? new Date() : null;
    }
    const [updated] = await db.update(siteReviews).set(toSet).where(eq(siteReviews.id, reviewId)).returning();
    return updated;
  }

  async adminDeleteSiteReview(reviewId: number): Promise<boolean> {
    const deleted = await db.delete(siteReviews).where(eq(siteReviews.id, reviewId)).returning({ id: siteReviews.id });
    return deleted.length > 0;
  }

  async deleteUser(id: number, options?: { skipRegistrationBlock?: boolean }): Promise<void> {
    if (!options?.skipRegistrationBlock) {
      const user = await this.getUser(id);
      if (user) {
        const emailNorm = user.email?.trim().toLowerCase() || null;
        const phoneNorm = user.phone?.trim() ? user.phone.replace(/[^\d]/g, "") : null;
        if (emailNorm || phoneNorm) {
          try {
            await db.insert(deletedRegistrationBlocks).values({
              emailNorm: emailNorm || null,
              phoneNorm: phoneNorm || null,
            });
          } catch (e) {
            console.error("[deleteUser] deleted_registration_blocks insert:", e);
          }
        }
      }
    }
    await db.delete(referralIndirectRewards).where(
      or(
        eq(referralIndirectRewards.beneficiaryUserId, id),
        eq(referralIndirectRewards.sourceInviteeUserId, id),
      ),
    );
    await db.delete(referralRewards).where(
      or(eq(referralRewards.inviteeUserId, id), eq(referralRewards.referrerUserId, id)),
    );
    const sessionIds = await db.select({ id: gameSessions.id }).from(gameSessions).where(eq(gameSessions.userId, id));
    for (const s of sessionIds) {
      await db.delete(gameSteps).where(eq(gameSteps.sessionId, s.id));
    }
    await db.delete(gameSessions).where(eq(gameSessions.userId, id));
    await db.delete(strategyPurchases).where(eq(strategyPurchases.userId, id));
    await db.delete(siteReviews).where(eq(siteReviews.userId, id));
    await db.delete(unitTopups).where(eq(unitTopups.userId, id));
    await db.delete(wallets).where(eq(wallets.userId, id));
    await db.delete(users).where(eq(users.id, id));
  }

  async getSettings(): Promise<SiteSettings> {
    await this.ensureSiteSettingsColumns();
    const [settings] = await db.select().from(siteSettings);
    if (!settings) {
      const [created] = await db.insert(siteSettings).values({}).returning();
      return created;
    }
    return settings;
  }

  async updateSettings(data: Partial<SiteSettings>): Promise<SiteSettings> {
    const current = await this.getSettings();
    const payload: Partial<SiteSettings> = { ...data };
    if (payload.minUnitsPurchaseCard !== undefined || payload.minUnitsPurchaseCrypto !== undefined) {
      const card = payload.minUnitsPurchaseCard ?? current.minUnitsPurchaseCard;
      const crypto = payload.minUnitsPurchaseCrypto ?? current.minUnitsPurchaseCrypto;
      payload.minUnitsPurchase = Math.min(Math.max(1, card), Math.max(1, crypto));
    }
    const [updated] = await db
      .update(siteSettings)
      .set(payload)
      .where(eq(siteSettings.id, current.id))
      .returning();
    return updated;
  }

  async getAdminRuleTables(): Promise<(AdminRuleTable & { rules: AdminRuleTableRule[] })[]> {
    const tables = await db
      .select()
      .from(adminRuleTables)
      .orderBy(asc(adminRuleTables.sortOrder), asc(adminRuleTables.id));

    const result: (AdminRuleTable & { rules: AdminRuleTableRule[] })[] = [];
    for (const tbl of tables) {
      const rules = await db
        .select()
        .from(adminRuleTableRules)
        .where(eq(adminRuleTableRules.adminRuleTableId, tbl.id))
        .orderBy(asc(adminRuleTableRules.lastNumber));
      result.push({ ...tbl, rules });
    }
    return result;
  }

  async createAdminRuleTable(data: {
    name: string;
    sortOrder?: number;
    rules: { lastNumber: number; recommendedNumbers: number[] }[];
  }): Promise<AdminRuleTable> {
    const [created] = await db
      .insert(adminRuleTables)
      .values({
        name: data.name,
        sortOrder: data.sortOrder ?? 0,
        updatedAt: new Date(),
      })
      .returning();

    if (data.rules.length > 0) {
      await db.insert(adminRuleTableRules).values(
        data.rules.map((r) => ({
          adminRuleTableId: created.id,
          lastNumber: r.lastNumber,
          recommendedNumbers: r.recommendedNumbers,
        }))
      );
    }
    return created;
  }

  async updateAdminRuleTable(id: number, data: {
    name: string;
    sortOrder?: number;
    rules: { lastNumber: number; recommendedNumbers: number[] }[];
  }): Promise<AdminRuleTable> {
    const [updated] = await db
      .update(adminRuleTables)
      .set({
        name: data.name,
        sortOrder: data.sortOrder ?? 0,
        updatedAt: new Date(),
      })
      .where(eq(adminRuleTables.id, id))
      .returning();

    await db.delete(adminRuleTableRules).where(eq(adminRuleTableRules.adminRuleTableId, id));
    if (data.rules.length > 0) {
      await db.insert(adminRuleTableRules).values(
        data.rules.map((r) => ({
          adminRuleTableId: id,
          lastNumber: r.lastNumber,
          recommendedNumbers: r.recommendedNumbers,
        }))
      );
    }
    return updated;
  }

  async deleteAdminRuleTable(id: number): Promise<void> {
    await db.delete(adminRuleTables).where(eq(adminRuleTables.id, id));
  }

  private async resolveStrategyTables(data: {
    tables: { name: string; sortOrder: number; rules: { lastNumber: number; recommendedNumbers: number[] }[] }[];
    selectedTableIds?: number[];
  }): Promise<{ sourceAdminTableId: number | null; name: string; sortOrder: number; rules: { lastNumber: number; recommendedNumbers: number[] }[] }[]> {
    if (Array.isArray(data.selectedTableIds) && data.selectedTableIds.length > 0) {
      const selectedIds = data.selectedTableIds.filter((id, idx, arr) => arr.indexOf(id) === idx);
      const tables = await db
        .select()
        .from(adminRuleTables)
        .where(inArray(adminRuleTables.id, selectedIds));
      const rules = await db
        .select()
        .from(adminRuleTableRules)
        .where(inArray(adminRuleTableRules.adminRuleTableId, selectedIds));

      const byId = new Map<number, AdminRuleTable>(tables.map((t) => [t.id, t]));
      return selectedIds
        .filter((id) => byId.has(id))
        .map((id, idx) => {
          const tbl = byId.get(id)!;
          return {
            sourceAdminTableId: id,
            name: tbl.name,
            sortOrder: idx,
            rules: rules
              .filter((r) => r.adminRuleTableId === id)
              .map((r) => ({ lastNumber: r.lastNumber, recommendedNumbers: r.recommendedNumbers as number[] })),
          };
        });
    }

    return data.tables.map((t) => ({ ...t, sourceAdminTableId: null }));
  }

  async createStrategy(data: {
    name: string;
    description: string;
    priceUnits: number;
    recommendedCount: number;
    winLimit: number;
    maxWins: number;
    repurchaseCooldownHours: number;
    tables: { name: string; sortOrder: number; rules: { lastNumber: number; recommendedNumbers: number[] }[] }[];
    selectedTableIds?: number[];
  }): Promise<{ strategy: Strategy; descriptionTranslation: StrategyDescriptionTranslationSaveInfo }> {
    const strategyTables = await this.resolveStrategyTables(data);
    if (strategyTables.length === 0) {
      throw new Error("Select at least one rule table for this strategy.");
    }
    const rulesToSave = strategyTables[0]?.rules ?? [];

    const descTrim = data.description.trim();
    const { translations: descriptionTranslations, meta: descriptionTranslation } = descTrim
      ? await translateStrategyDescriptionToAllLanguages(descTrim)
      : { translations: null as Record<string, string> | null, meta: { saved: false, reason: "empty_description" } as const };

    const [strategy] = await db
      .insert(strategies)
      .values({
        name: data.name,
        priceUnits: data.priceUnits,
        recommendedCountDefault: data.recommendedCount,
        winLimitDefault: data.winLimit,
        repurchaseCooldownHours: data.repurchaseCooldownHours,
      })
      .returning();

    const [version] = await db
      .insert(strategyVersions)
      .values({
        strategyId: strategy.id,
        versionNumber: 1,
        nameSnapshot: data.name,
        descriptionSnapshot: data.description,
        descriptionTranslations,
        priceUnitsSnapshot: data.priceUnits,
        recommendedCount: data.recommendedCount,
        winLimit: data.winLimit,
        maxWins: data.maxWins,
      })
      .returning();

    try {
      for (const tbl of strategyTables) {
        const [ruleTable] = await db
          .insert(strategyRuleTables)
          .values({
            strategyVersionId: version.id,
            sourceAdminTableId: tbl.sourceAdminTableId,
            name: tbl.name,
            sortOrder: tbl.sortOrder,
          })
          .returning();
        if (ruleTable && tbl.rules.length > 0) {
          await db.insert(strategyRules).values(
            tbl.rules.map((r) => ({
              strategyRuleTableId: ruleTable.id,
              lastNumber: r.lastNumber,
              recommendedNumbers: r.recommendedNumbers,
            }))
          );
        }
      }
    } catch {
      // strategy_rule_tables may not exist (migration not run): save as legacy rules
      if (rulesToSave.length > 0) {
        await db.insert(strategyRules).values(
          rulesToSave.map((r) => ({
            strategyVersionId: version.id,
            lastNumber: r.lastNumber,
            recommendedNumbers: r.recommendedNumbers,
          }))
        );
      }
    }

    return { strategy, descriptionTranslation };
  }

  async updateStrategy(id: number, data: {
    name: string;
    description: string;
    priceUnits: number;
    recommendedCount: number;
    winLimit: number;
    maxWins: number;
    repurchaseCooldownHours: number;
    tables: { name: string; sortOrder: number; rules: { lastNumber: number; recommendedNumbers: number[] }[] }[];
    selectedTableIds?: number[];
  }): Promise<{ strategy: Strategy; descriptionTranslation: StrategyDescriptionTranslationSaveInfo }> {
    const latestVersion = await this.getLatestVersionForStrategy(id);
    const newVersionNumber = (latestVersion?.versionNumber ?? 0) + 1;

    const strategyTables = await this.resolveStrategyTables(data);
    if (strategyTables.length === 0) {
      throw new Error("Select at least one rule table for this strategy.");
    }
    const rulesToSave = strategyTables[0]?.rules ?? [];

    const descTrim = data.description.trim();
    const { translations: descriptionTranslations, meta: descriptionTranslation } = descTrim
      ? await translateStrategyDescriptionToAllLanguages(descTrim)
      : { translations: null as Record<string, string> | null, meta: { saved: false, reason: "empty_description" } as const };

    const [strategy] = await db
      .update(strategies)
      .set({
        name: data.name,
        priceUnits: data.priceUnits,
        recommendedCountDefault: data.recommendedCount,
        winLimitDefault: data.winLimit,
        repurchaseCooldownHours: data.repurchaseCooldownHours,
      })
      .where(eq(strategies.id, id))
      .returning();

    const [version] = await db
      .insert(strategyVersions)
      .values({
        strategyId: id,
        versionNumber: newVersionNumber,
        nameSnapshot: data.name,
        descriptionSnapshot: data.description,
        descriptionTranslations,
        priceUnitsSnapshot: data.priceUnits,
        recommendedCount: data.recommendedCount,
        winLimit: data.winLimit,
        maxWins: data.maxWins,
      })
      .returning();

    try {
      for (const tbl of strategyTables) {
        const [ruleTable] = await db
          .insert(strategyRuleTables)
          .values({
            strategyVersionId: version.id,
            sourceAdminTableId: tbl.sourceAdminTableId,
            name: tbl.name,
            sortOrder: tbl.sortOrder,
          })
          .returning();
        if (ruleTable && tbl.rules.length > 0) {
          await db.insert(strategyRules).values(
            tbl.rules.map((r) => ({
              strategyRuleTableId: ruleTable.id,
              lastNumber: r.lastNumber,
              recommendedNumbers: r.recommendedNumbers,
            }))
          );
        }
      }
    } catch {
      // strategy_rule_tables may not exist (migration not run): save as legacy rules
      if (rulesToSave.length > 0) {
        await db.insert(strategyRules).values(
          rulesToSave.map((r) => ({
            strategyVersionId: version.id,
            lastNumber: r.lastNumber,
            recommendedNumbers: r.recommendedNumbers,
          }))
        );
      }
    }

    return { strategy, descriptionTranslation };
  }

  async deleteStrategy(id: number): Promise<void> {
    const versionRows = await db
      .select({ id: strategyVersions.id })
      .from(strategyVersions)
      .where(eq(strategyVersions.strategyId, id));
    const versionIds = versionRows.map((r) => r.id);
    if (versionIds.length > 0) {
      const sessionRows = await db
        .select({ id: gameSessions.id })
        .from(gameSessions)
        .where(inArray(gameSessions.strategyVersionId, versionIds));
      const sessionIds = sessionRows.map((s) => s.id);
      if (sessionIds.length > 0) {
        await db.delete(gameSteps).where(inArray(gameSteps.sessionId, sessionIds));
      }
      await db.delete(gameSessions).where(inArray(gameSessions.strategyVersionId, versionIds));
      const tableRows = await db
        .select({ id: strategyRuleTables.id })
        .from(strategyRuleTables)
        .where(inArray(strategyRuleTables.strategyVersionId, versionIds));
      const tableIds = tableRows.map((t) => t.id);
      if (tableIds.length > 0) {
        await db.delete(strategyRules).where(inArray(strategyRules.strategyRuleTableId, tableIds));
      }
      await db.delete(strategyRules).where(inArray(strategyRules.strategyVersionId, versionIds));
      await db.delete(strategyRuleTables).where(inArray(strategyRuleTables.strategyVersionId, versionIds));
      await db.delete(strategyPurchases).where(inArray(strategyPurchases.strategyVersionId, versionIds));
      await db.delete(strategyVersions).where(eq(strategyVersions.strategyId, id));
    }
    await db.delete(strategies).where(eq(strategies.id, id));
  }

  async setStrategyActive(id: number, isActive: boolean): Promise<void> {
    await db.update(strategies).set({ isActive }).where(eq(strategies.id, id));
  }

  async getAllStrategies(): Promise<any[]> {
    const strats = await db.select().from(strategies).orderBy(desc(strategies.createdAt));
    const result = [];
    for (const s of strats) {
      const latestVersion = await this.getLatestVersionForStrategy(s.id);
      if (latestVersion) {
        let tables: { id: number; name: string; sortOrder: number; sourceAdminTableId: number | null }[] = [];
        try {
          tables = await this.getStrategyRuleTables(latestVersion.id);
        } catch {
          // strategy_rule_tables may not exist yet (migration not run)
        }
        if (tables.length > 0) {
          const tablesWithRules = await Promise.all(
            tables.map(async (t) => {
              const rules = await this.getStrategyRulesByTableId(t.id);
              return {
                id: t.id,
                name: t.name,
                sortOrder: t.sortOrder,
                sourceAdminTableId: t.sourceAdminTableId,
                rules,
              };
            })
          );
          result.push({ ...s, latestVersion: { ...latestVersion, tables: tablesWithRules } });
        } else {
          const rules = await this.getStrategyRules(latestVersion.id);
          result.push({
            ...s,
            latestVersion: {
              ...latestVersion,
              tables: [{ id: 0, name: "Table 1", sortOrder: 0, rules }],
            },
          });
        }
      } else {
        result.push({ ...s, latestVersion: null });
      }
    }
    return result;
  }

  async getAdminStrategyPlayStats(): Promise<{ strategyId: number; sessionCount: number }[]> {
    const rows = await db
      .select({
        strategyId: strategyVersions.strategyId,
        sessionCount: sql<number>`count(*)::int`,
      })
      .from(gameSessions)
      .innerJoin(strategyVersions, eq(gameSessions.strategyVersionId, strategyVersions.id))
      .groupBy(strategyVersions.strategyId);
    return rows.map((r) => ({
      strategyId: r.strategyId,
      sessionCount: Number(r.sessionCount ?? 0),
    }));
  }

  async getActiveStrategies(): Promise<any[]> {
    const strats = await db
      .select()
      .from(strategies)
      .where(eq(strategies.isActive, true))
      .orderBy(desc(strategies.createdAt));

    const result = [];
    for (const s of strats) {
      const latestVersion = await this.getLatestVersionForStrategy(s.id);
      if (latestVersion) {
        result.push({ ...s, latestVersion });
      }
    }
    return result;
  }

  async getStrategyVersion(versionId: number): Promise<StrategyVersion | undefined> {
    const [v] = await db.select().from(strategyVersions).where(eq(strategyVersions.id, versionId));
    return v;
  }

  async getStrategyRules(versionId: number): Promise<StrategyRule[]> {
    return db
      .select()
      .from(strategyRules)
      .where(eq(strategyRules.strategyVersionId, versionId))
      .orderBy(asc(strategyRules.lastNumber), asc(strategyRules.id));
  }

  async getStrategyRuleTables(versionId: number): Promise<{ id: number; name: string; sortOrder: number; sourceAdminTableId: number | null }[]> {
    const rows = await db
      .select({
        id: strategyRuleTables.id,
        name: strategyRuleTables.name,
        sortOrder: strategyRuleTables.sortOrder,
        sourceAdminTableId: strategyRuleTables.sourceAdminTableId,
      })
      .from(strategyRuleTables)
      .where(eq(strategyRuleTables.strategyVersionId, versionId))
      .orderBy(asc(strategyRuleTables.sortOrder), asc(strategyRuleTables.id));
    return rows;
  }

  async getStrategyRulesByTableId(tableId: number): Promise<StrategyRule[]> {
    return db
      .select()
      .from(strategyRules)
      .where(eq(strategyRules.strategyRuleTableId, tableId))
      .orderBy(asc(strategyRules.lastNumber), asc(strategyRules.id));
  }

  private async findStrategyRuleForTableAndLastNumber(
    tableId: number,
    lastNumber: number,
  ): Promise<StrategyRule | undefined> {
    const rows: StrategyRule[] = await db
      .select()
      .from(strategyRules)
      .where(
        and(eq(strategyRules.strategyRuleTableId, tableId), eq(strategyRules.lastNumber, lastNumber)),
      )
      .orderBy(desc(strategyRules.id));
    return pickStrategyRuleForLastNumber(rows, lastNumber);
  }

  private async findStrategyRuleForVersionAndLastNumber(
    versionId: number,
    lastNumber: number,
  ): Promise<StrategyRule | undefined> {
    const rows: StrategyRule[] = await db
      .select()
      .from(strategyRules)
      .where(
        and(eq(strategyRules.strategyVersionId, versionId), eq(strategyRules.lastNumber, lastNumber)),
      )
      .orderBy(desc(strategyRules.id));
    return pickStrategyRuleForLastNumber(rows, lastNumber);
  }

  async lookupRecommendedNumbersForInput(
    lastNumber: number,
    opts: {
      strategyVersionId: number;
      strategyRuleTableId: number | null;
      recommendedCount?: number;
    },
  ): Promise<number[]> {
    const cap = coerceStrategyRecommendedCount(opts.recommendedCount);
    if (opts.strategyRuleTableId != null) {
      const rule = await this.findStrategyRuleForTableAndLastNumber(opts.strategyRuleTableId, lastNumber);
      return normalizeRouletteRecommendedNumbers(rule?.recommendedNumbers ?? [], cap);
    }
    const rule = await this.findStrategyRuleForVersionAndLastNumber(opts.strategyVersionId, lastNumber);
    return normalizeRouletteRecommendedNumbers(rule?.recommendedNumbers ?? [], cap);
  }

  composeActiveSessionAfterStep(prior: ActiveGameSession, patch: {
    step: GameStep;
    recommendedNumbers: number[];
    balanceChips: number;
    stepIndex: number;
    winsCount: number;
    lastWinningNumber: number;
    fifteenLadderStep: number;
    fifteenBetMultiplier: number;
    fifteenConsecutiveMisses: number;
    fifteenAwaitingFirstWin: boolean;
  }): ActiveGameSession {
    const cap = coerceStrategyRecommendedCount(prior.recommendedCount);
    return {
      ...prior,
      balanceChips: patch.balanceChips,
      stepIndex: patch.stepIndex,
      winsCount: patch.winsCount,
      lastWinningNumber: patch.lastWinningNumber,
      fifteenLadderStep: patch.fifteenLadderStep,
      fifteenBetMultiplier: patch.fifteenBetMultiplier,
      fifteenConsecutiveMisses: patch.fifteenConsecutiveMisses,
      fifteenAwaitingFirstWin: patch.fifteenAwaitingFirstWin,
      steps:
        prior.steps.at(-1)?.id === patch.step.id
          ? prior.steps
          : [...prior.steps, patch.step],
      recommendedNumbers: normalizeRouletteRecommendedNumbers(patch.recommendedNumbers, cap),
    };
  }

  async getRandomRecommendedNumbers(versionId: number, lastNumber: number): Promise<number[]> {
    const version = await this.getStrategyVersion(versionId);
    const cap = coerceStrategyRecommendedCount(version?.recommendedCount);
    let tables: { id: number; name: string; sortOrder: number }[] = [];
    try {
      tables = await this.getStrategyRuleTables(versionId);
    } catch {
      // strategy_rule_tables may not exist (migration not run)
    }
    let raw: unknown = [];
    if (tables.length > 0) {
      const randomTable = tables[Math.floor(Math.random() * tables.length)];
      const rules = await this.getStrategyRulesByTableId(randomTable.id);
      const rule = pickStrategyRuleForLastNumber(rules, lastNumber);
      raw = rule?.recommendedNumbers ?? [];
    } else {
      const rules = await this.getStrategyRules(versionId);
      const rule = pickStrategyRuleForLastNumber(rules, lastNumber);
      raw = rule?.recommendedNumbers ?? [];
    }
    return normalizeRouletteRecommendedNumbers(raw, cap);
  }

  async getLatestVersionForStrategy(strategyId: number): Promise<StrategyVersion | undefined> {
    const [v] = await db
      .select()
      .from(strategyVersions)
      .where(eq(strategyVersions.strategyId, strategyId))
      .orderBy(desc(strategyVersions.versionNumber))
      .limit(1);
    return v;
  }

  async getWallet(userId: number): Promise<Wallet> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.userId, userId));
    if (!wallet) {
      const [created] = await db
        .insert(wallets)
        .values({ userId, balanceUnits: 0 })
        .returning();
      return created;
    }
    return wallet;
  }

  async updateWalletBalance(userId: number, amount: number): Promise<void> {
    const wallet = await this.getWallet(userId);
    await db
      .update(wallets)
      .set({ balanceUnits: wallet.balanceUnits + amount })
      .where(eq(wallets.userId, userId));
  }

  async createTopup(
    userId: number,
    amount: number,
    opts?: string | { note?: string; paymentMethod?: UnitTopup["paymentMethod"]; createdByAdminId?: number | null }
  ): Promise<UnitTopup> {
    const options =
      typeof opts === "string"
        ? ({ note: opts } as { note?: string; paymentMethod?: UnitTopup["paymentMethod"]; createdByAdminId?: number | null })
        : (opts ?? {});
    const [topup] = await db
      .insert(unitTopups)
      .values({
        userId,
        unitsAmount: amount,
        status: "CONFIRMED",
        paymentMethod: options.paymentMethod ?? "CARD",
        createdByAdminId: options.createdByAdminId ?? null,
        confirmedAt: new Date(),
        note: options.note || "Manual top-up",
      })
      .returning();

    await this.updateWalletBalance(userId, amount);
    await this.processReferralBonusAfterTopup(topup.id);
    await this.processFirstTopupPromoBonus(topup.id);
    return topup;
  }

  async createPendingTopup(
    userId: number,
    amount: number,
    opts?: { note?: string; paymentMethod?: UnitTopup["paymentMethod"] },
  ): Promise<UnitTopup> {
    const [topup] = await db
      .insert(unitTopups)
      .values({
        userId,
        unitsAmount: amount,
        status: "PENDING",
        paymentMethod: opts?.paymentMethod ?? "CARD",
        note: opts?.note?.trim() || "Pending top-up",
      })
      .returning();
    return topup;
  }

  async createAdminDeduction(
    userId: number,
    amount: number,
    createdByAdminId: number,
  ): Promise<UnitTopup> {
    if (!Number.isInteger(amount) || amount < 1) {
      throw new Error("Invalid amount");
    }
    return db.transaction(async (tx) => {
      const [wallet] = await tx.select().from(wallets).where(eq(wallets.userId, userId)).limit(1);
      const balance = wallet?.balanceUnits ?? 0;
      if (balance < amount) {
        throw new Error("Insufficient balance");
      }
      const [topup] = await tx
        .insert(unitTopups)
        .values({
          userId,
          unitsAmount: -amount,
          status: "CONFIRMED",
          paymentMethod: "ADMIN",
          createdByAdminId,
          confirmedAt: new Date(),
          note: "Admin deduction",
        })
        .returning();
      if (!topup) throw new Error("Failed to record deduction");
      await tx
        .update(wallets)
        .set({ balanceUnits: balance - amount })
        .where(eq(wallets.userId, userId));
      return topup;
    });
  }

  async getTopupById(topupId: number): Promise<UnitTopup | undefined> {
    const [row] = await db.select().from(unitTopups).where(eq(unitTopups.id, topupId));
    return row;
  }

  async updateTopupNoteById(topupId: number, note: string): Promise<UnitTopup | undefined> {
    const [updated] = await db
      .update(unitTopups)
      .set({ note: note.trim() || null })
      .where(eq(unitTopups.id, topupId))
      .returning();
    return updated;
  }

  async confirmTopupById(
    topupId: number,
    opts?: { note?: string },
  ): Promise<UnitTopup | undefined> {
    const existing = await this.getTopupById(topupId);
    if (!existing) return undefined;

    // Idempotent confirm to avoid double-credit on repeated webhook calls.
    if (existing.status === "CONFIRMED") return existing;

    const [updated] = await db
      .update(unitTopups)
      .set({
        status: "CONFIRMED",
        confirmedAt: new Date(),
        note: opts?.note?.trim() || existing.note,
      })
      .where(eq(unitTopups.id, topupId))
      .returning();

    if (updated) {
      await this.updateWalletBalance(existing.userId, existing.unitsAmount);
      await this.processReferralBonusAfterTopup(topupId);
      await this.processFirstTopupPromoBonus(topupId);
    }

    return updated;
  }

  async expireTopupById(
    topupId: number,
    opts?: { note?: string },
  ): Promise<UnitTopup | undefined> {
    const existing = await this.getTopupById(topupId);
    if (!existing) return undefined;
    if (existing.status !== "PENDING") return existing;

    const [updated] = await db
      .update(unitTopups)
      .set({
        status: "EXPIRED",
        note: opts?.note?.trim() || existing.note,
      })
      .where(eq(unitTopups.id, topupId))
      .returning();
    return updated;
  }

  async getTopupByNoteToken(token: string): Promise<UnitTopup | undefined> {
    const t = token.trim();
    if (!t) return undefined;
    const [row] = await db
      .select()
      .from(unitTopups)
      .where(ilike(unitTopups.note, `%${t}%`))
      .orderBy(desc(unitTopups.createdAt))
      .limit(1);
    return row;
  }

  async getTopups(userId: number): Promise<UnitTopup[]> {
    return db
      .select()
      .from(unitTopups)
      .where(eq(unitTopups.userId, userId))
      .orderBy(desc(unitTopups.createdAt));
  }

  private buildAdminTopupsWhereClause(filters?: {
    search?: string;
    paymentMethod?: UnitTopup["paymentMethod"];
    status?: UnitTopup["status"];
    from?: Date;
    to?: Date;
  }) {
    const search = filters?.search?.trim();
    const method = filters?.paymentMethod;
    const status = filters?.status;
    const from = filters?.from;
    const to = filters?.to;

    const whereParts = [];
    if (search) {
      const pattern = `%${search}%`;
      whereParts.push(or(ilike(users.email, pattern), ilike(users.phone, pattern))!);
    }
    if (method) whereParts.push(eq(unitTopups.paymentMethod, method as any));
    if (status) whereParts.push(eq(unitTopups.status, status));
    if (from) whereParts.push(gte(unitTopups.createdAt, from));
    if (to) whereParts.push(lt(unitTopups.createdAt, to));

    return whereParts.length ? and(...(whereParts as any)) : undefined;
  }

  async getAdminTopups(
    filters?: {
      search?: string;
      paymentMethod?: UnitTopup["paymentMethod"];
      status?: UnitTopup["status"];
      from?: Date;
      to?: Date; // exclusive
    },
    pagination?: { limit: number; offset: number },
  ) {
    const whereClause = this.buildAdminTopupsWhereClause(filters);

    const base = db
      .select({
        id: unitTopups.id,
        userId: unitTopups.userId,
        unitsAmount: unitTopups.unitsAmount,
        status: unitTopups.status,
        paymentMethod: unitTopups.paymentMethod,
        createdByAdminId: unitTopups.createdByAdminId,
        createdAt: unitTopups.createdAt,
        confirmedAt: unitTopups.confirmedAt,
        note: unitTopups.note,
        userEmail: sql<string>`coalesce(${users.email}, ${users.phone}, '')`,
      })
      .from(unitTopups)
      .innerJoin(users, eq(users.id, unitTopups.userId))
      .where(whereClause)
      .orderBy(desc(unitTopups.createdAt));

    if (pagination) {
      return base.limit(pagination.limit).offset(pagination.offset);
    }
    return base;
  }

  async getAdminTopupsCount(filters?: {
    search?: string;
    paymentMethod?: UnitTopup["paymentMethod"];
    status?: UnitTopup["status"];
    from?: Date;
    to?: Date;
  }): Promise<number> {
    const whereClause = this.buildAdminTopupsWhereClause(filters);
    const [row] = await db
      .select({ n: sql<number>`cast(count(*) as int)` })
      .from(unitTopups)
      .innerJoin(users, eq(users.id, unitTopups.userId))
      .where(whereClause);
    return Number(row?.n ?? 0);
  }

  async getAdminTopupsSummary(filters?: {
    search?: string;
    paymentMethod?: UnitTopup["paymentMethod"];
    status?: UnitTopup["status"];
    from?: Date;
    to?: Date; // exclusive
  }) {
    const whereClause = this.buildAdminTopupsWhereClause(filters);

    const [row] = await db
      .select({
        totalAll: sql<number>`coalesce(sum(${unitTopups.unitsAmount}), 0)`,
        totalConfirmed: sql<number>`coalesce(sum(case when ${unitTopups.status} = 'CONFIRMED' then ${unitTopups.unitsAmount} else 0 end), 0)`,
        totalPending: sql<number>`coalesce(sum(case when ${unitTopups.status} = 'PENDING' then ${unitTopups.unitsAmount} else 0 end), 0)`,
        totalExpired: sql<number>`coalesce(sum(case when ${unitTopups.status} = 'EXPIRED' then ${unitTopups.unitsAmount} else 0 end), 0)`,
        countAll: sql<number>`count(*)`,
        countConfirmed: sql<number>`sum(case when ${unitTopups.status} = 'CONFIRMED' then 1 else 0 end)`,
        countPending: sql<number>`sum(case when ${unitTopups.status} = 'PENDING' then 1 else 0 end)`,
        countExpired: sql<number>`sum(case when ${unitTopups.status} = 'EXPIRED' then 1 else 0 end)`,
      })
      .from(unitTopups)
      .innerJoin(users, eq(users.id, unitTopups.userId))
      .where(whereClause);

    return (
      row ?? {
        totalAll: 0,
        totalConfirmed: 0,
        totalPending: 0,
        totalExpired: 0,
        countAll: 0,
        countConfirmed: 0,
        countPending: 0,
        countExpired: 0,
      }
    );
  }

  async upsertDvnetMempoolEvent(data: {
    txRef: string;
    userId?: number | null;
    storeExternalId?: string | null;
    amountUsd?: number | null;
    blockchain?: string | null;
    currency?: string | null;
    payload?: unknown;
  }): Promise<DvnetMempoolEvent> {
    const txRef = data.txRef.trim();
    const [existing] = await db.select().from(dvnetMempoolEvents).where(eq(dvnetMempoolEvents.txRef, txRef));

    if (existing) {
      const [updated] = await db
        .update(dvnetMempoolEvents)
        .set({
          userId: data.userId ?? existing.userId,
          storeExternalId: data.storeExternalId ?? existing.storeExternalId,
          amountUsd: data.amountUsd ?? existing.amountUsd,
          blockchain: data.blockchain ?? existing.blockchain,
          currency: data.currency ?? existing.currency,
          payload: (data.payload as any) ?? existing.payload,
        })
        .where(eq(dvnetMempoolEvents.id, existing.id))
        .returning();
      return updated;
    }

    const [inserted] = await db
      .insert(dvnetMempoolEvents)
      .values({
        txRef,
        userId: data.userId ?? null,
        storeExternalId: data.storeExternalId ?? null,
        amountUsd: data.amountUsd ?? null,
        blockchain: data.blockchain ?? null,
        currency: data.currency ?? null,
        payload: (data.payload as any) ?? null,
      })
      .returning();
    return inserted;
  }

  async markDvnetMempoolConfirmedByTxRef(txRef: string, topupId?: number): Promise<void> {
    await db
      .update(dvnetMempoolEvents)
      .set({
        status: "CONFIRMED",
        confirmedAt: new Date(),
        topupId: topupId ?? null,
      })
      .where(eq(dvnetMempoolEvents.txRef, txRef.trim()));
  }

  async getAdminDvnetMempoolEvents(filters?: {
    search?: string;
    from?: Date;
    to?: Date;
    status?: "PENDING_CONFIRMATION" | "CONFIRMED";
  }): Promise<DvnetMempoolEvent[]> {
    const search = filters?.search?.trim();
    const from = filters?.from;
    const to = filters?.to;
    const status = filters?.status;
    const whereParts = [];
    if (search) {
      const pattern = `%${search}%`;
      whereParts.push(or(ilike(dvnetMempoolEvents.txRef, pattern), ilike(dvnetMempoolEvents.storeExternalId, pattern))!);
    }
    if (from) whereParts.push(gte(dvnetMempoolEvents.createdAt, from));
    if (to) whereParts.push(lt(dvnetMempoolEvents.createdAt, to));
    if (status) whereParts.push(eq(dvnetMempoolEvents.status, status));

    return db
      .select()
      .from(dvnetMempoolEvents)
      .where(whereParts.length ? and(...(whereParts as any)) : undefined)
      .orderBy(desc(dvnetMempoolEvents.createdAt));
  }

  async purchaseStrategy(userId: number, strategyVersionId: number, priceUnits: number): Promise<StrategyPurchase> {
    const [ver] = await db
      .select({ strategyId: strategyVersions.strategyId })
      .from(strategyVersions)
      .where(eq(strategyVersions.id, strategyVersionId))
      .limit(1);
    let cooldownHours = 24;
    if (ver?.strategyId != null) {
      const [st] = await db
        .select({ h: strategies.repurchaseCooldownHours })
        .from(strategies)
        .where(eq(strategies.id, ver.strategyId))
        .limit(1);
      if (st && Number.isFinite(st.h)) cooldownHours = Math.min(8760, Math.max(0, Math.floor(Number(st.h))));
    }
    const expiresAt = new Date(Date.now() + cooldownHours * 60 * 60 * 1000);

    return db.transaction(async (tx) => {
      const [wallet] = await tx.select().from(wallets).where(eq(wallets.userId, userId)).limit(1);
      const balance = wallet?.balanceUnits ?? 0;
      if (balance < priceUnits) {
        throw new Error("Insufficient balance");
      }

      const [purchase] = await tx
        .insert(strategyPurchases)
        .values({ userId, strategyVersionId, priceUnits, expiresAt })
        .returning();
      if (!purchase) throw new Error("Failed to create purchase");

      await tx
        .update(wallets)
        .set({ balanceUnits: balance - priceUnits })
        .where(eq(wallets.userId, userId));

      if (priceUnits > 0) {
        await tx.insert(unitTopups).values({
          userId,
          unitsAmount: -priceUnits,
          status: "CONFIRMED",
          paymentMethod: "STRATEGY",
          confirmedAt: new Date(),
          note: `Strategy purchase #${purchase.id}`,
        });
      }

      return purchase;
    });
  }

  // A purchase is valid until it's consumed by a completed run.
  // expiresAt is used as a "next purchase allowed at" cooldown marker, not as validity.
  private purchaseStillValid(p: { consumedAt?: Date | null }): boolean {
    return !p.consumedAt;
  }

  private getPurchaseExpiryDate(p: { expiresAt: Date | null; purchasedAt: Date }): Date {
    if (p.expiresAt) return new Date(p.expiresAt);
    return new Date(new Date(p.purchasedAt).getTime() + 24 * 60 * 60 * 1000);
  }

  async getPurchaseByUserAndVersion(userId: number, strategyVersionId: number): Promise<StrategyPurchase | undefined> {
    const rows = await db
      .select()
      .from(strategyPurchases)
      .where(
        and(
          eq(strategyPurchases.userId, userId),
          eq(strategyPurchases.strategyVersionId, strategyVersionId)
        )
      )
      .orderBy(desc(strategyPurchases.purchasedAt));
    return rows.find((p) => this.purchaseStillValid(p));
  }

  async getPurchaseByIdForUser(userId: number, purchaseId: number): Promise<StrategyPurchase | undefined> {
    const [row] = await db
      .select()
      .from(strategyPurchases)
      .where(and(eq(strategyPurchases.id, purchaseId), eq(strategyPurchases.userId, userId)))
      .limit(1);
    return row;
  }

  async getLastValidPurchaseExpiryForStrategy(userId: number, strategyId: number): Promise<Date | null> {
    const versionRows = await db
      .select({ id: strategyVersions.id })
      .from(strategyVersions)
      .where(eq(strategyVersions.strategyId, strategyId));

    if (versionRows.length === 0) return null;

    const versionIds = versionRows.map((v) => v.id);
    const purchases = await db
      .select()
      .from(strategyPurchases)
      .where(
        and(
          eq(strategyPurchases.userId, userId),
          inArray(strategyPurchases.strategyVersionId, versionIds)
        )
      )
      .orderBy(desc(strategyPurchases.purchasedAt))
      .limit(10);

    const valid = purchases.find((p) => this.purchaseStillValid(p));
    return valid ? this.getPurchaseExpiryDate(valid) : null;
  }

  async getLastValidPurchaseForStrategy(
    userId: number,
    strategyId: number,
  ): Promise<{ strategyVersionId: number; purchasedAt: Date; expiresAt: Date } | null> {
    const versionRows = await db
      .select({ id: strategyVersions.id })
      .from(strategyVersions)
      .where(eq(strategyVersions.strategyId, strategyId));

    if (versionRows.length === 0) return null;

    const versionIds = versionRows.map((v) => v.id);
    const purchases = await db
      .select()
      .from(strategyPurchases)
      .where(
        and(
          eq(strategyPurchases.userId, userId),
          inArray(strategyPurchases.strategyVersionId, versionIds),
        )
      )
      .orderBy(desc(strategyPurchases.purchasedAt))
      .limit(10);

    const valid = purchases.find((p) => this.purchaseStillValid(p));
    if (!valid) return null;

    return {
      strategyVersionId: valid.strategyVersionId,
      purchasedAt: valid.purchasedAt,
      expiresAt: this.getPurchaseExpiryDate(valid),
    };
  }

  async getLastPurchaseForStrategy(
    userId: number,
    strategyId: number,
  ): Promise<{ strategyVersionId: number; purchasedAt: Date; expiresAt: Date } | null> {
    const versionRows = await db
      .select({ id: strategyVersions.id })
      .from(strategyVersions)
      .where(eq(strategyVersions.strategyId, strategyId));

    if (versionRows.length === 0) return null;

    const versionIds = versionRows.map((v) => v.id);
    const [purchase] = await db
      .select()
      .from(strategyPurchases)
      .where(
        and(
          eq(strategyPurchases.userId, userId),
          inArray(strategyPurchases.strategyVersionId, versionIds),
        ),
      )
      .orderBy(desc(strategyPurchases.purchasedAt))
      .limit(1);

    if (!purchase) return null;

    return {
      strategyVersionId: purchase.strategyVersionId,
      purchasedAt: purchase.purchasedAt,
      expiresAt: this.getPurchaseExpiryDate(purchase),
    };
  }

  async invalidateUserStrategyPurchase(userId: number, strategyVersionId: number): Promise<void> {
    // Make purchase invalid immediately by pushing expiresAt to the past.
    const expiredAt = new Date(Date.now() - 1000);
    await db
      .update(strategyPurchases)
      .set({ expiresAt: expiredAt })
      .where(and(eq(strategyPurchases.userId, userId), eq(strategyPurchases.strategyVersionId, strategyVersionId)));
  }

  async invalidateUserStrategyPurchasesByStrategy(userId: number, strategyId: number): Promise<void> {
    const versionRows = await db
      .select({ id: strategyVersions.id })
      .from(strategyVersions)
      .where(eq(strategyVersions.strategyId, strategyId));
    if (versionRows.length === 0) return;

    const expiredAt = new Date(Date.now() - 1000);
    await db
      .update(strategyPurchases)
      .set({ expiresAt: expiredAt })
      .where(
        and(
          eq(strategyPurchases.userId, userId),
          inArray(
            strategyPurchases.strategyVersionId,
            versionRows.map((v) => v.id),
          ),
        ),
      );
  }

  async getAdminUserPurchaseHistory(userId: number) {
    const rows = await db
      .select({
        id: strategyPurchases.id,
        purchasedAt: strategyPurchases.purchasedAt,
        priceUnits: strategyPurchases.priceUnits,
        consumedAt: strategyPurchases.consumedAt,
        strategyName: strategyVersions.nameSnapshot,
        strategyId: strategyVersions.strategyId,
        versionNumber: strategyVersions.versionNumber,
        recommendedCount: strategyVersions.recommendedCount,
      })
      .from(strategyPurchases)
      .innerJoin(strategyVersions, eq(strategyPurchases.strategyVersionId, strategyVersions.id))
      .where(eq(strategyPurchases.userId, userId))
      .orderBy(desc(strategyPurchases.purchasedAt));

    const chipsByPurchaseId = new Map<number, number | null>();
    for (const row of rows) {
      if (!row.consumedAt) continue;
      try {
        const session = await this.getLastSessionForPurchase(userId, row.id);
        if (!session) {
          chipsByPurchaseId.set(row.id, null);
          continue;
        }
        const steps = await this.getSessionSteps(session.id);
        chipsByPurchaseId.set(
          row.id,
          calculatePlayedOutChips(session.status, steps, row.recommendedCount),
        );
      } catch (e) {
        console.error("[getAdminUserPurchaseHistory] chips for purchase", row.id, e);
        chipsByPurchaseId.set(row.id, null);
      }
    }

    return rows.map(({ recommendedCount: _rc, ...rest }) => ({
      ...rest,
      chipsWon: rest.consumedAt != null ? (chipsByPurchaseId.get(rest.id) ?? null) : null,
    }));
  }

  async getAdminPurchasePlayDetails(userId: number, purchaseId: number) {
    const [row] = await db
      .select({
        purchase: strategyPurchases,
        recommendedCount: strategyVersions.recommendedCount,
        strategyName: strategyVersions.nameSnapshot,
      })
      .from(strategyPurchases)
      .innerJoin(strategyVersions, eq(strategyPurchases.strategyVersionId, strategyVersions.id))
      .where(and(eq(strategyPurchases.id, purchaseId), eq(strategyPurchases.userId, userId)))
      .limit(1);
    if (!row) return null;

    const session = await this.getLastSessionForPurchase(userId, purchaseId);
    if (!session) {
      return {
        strategyName: row.strategyName,
        recommendedCount: row.recommendedCount,
        session: null,
        steps: [] as {
          order: number;
          inputNumber: number;
          recommendedNumbers: number[];
          isWin: boolean;
          betSize: number;
        }[],
        chipsWon: null,
      };
    }
    const stepsRaw = await this.getSessionSteps(session.id);
    const steps = stepsRaw.map((s, i) => ({
      order: i + 1,
      inputNumber: s.inputNumber,
      recommendedNumbers: Array.isArray(s.recommendedNumbers) ? s.recommendedNumbers : [],
      isWin: s.isWin,
      betSize: s.betSize,
    }));
    const chipsWon = row.purchase.consumedAt
      ? calculatePlayedOutChips(session.status, stepsRaw, row.recommendedCount)
      : null;
    return {
      strategyName: row.strategyName,
      recommendedCount: row.recommendedCount,
      session: {
        id: session.id,
        status: session.status,
        startedAt: session.startedAt,
        endedAt: session.endedAt,
      },
      steps,
      chipsWon,
    };
  }

  async getAdminUserStrategyManagement(userId: number) {
    const strats = await this.getActiveStrategies();
    const strategies: { id: number; name: string; priceUnits: number; latestVersionId: number }[] = [];
    for (const s of strats) {
      const v = s.latestVersion as StrategyVersion | undefined;
      if (!v?.id) continue;
      strategies.push({
        id: s.id,
        name: s.name,
        priceUnits: s.priceUnits,
        latestVersionId: v.id,
      });
    }
    const ownedStrategyIds: number[] = [];
    for (const row of strategies) {
      if (await this.hasUnconsumedPurchaseForStrategy(userId, row.id)) {
        ownedStrategyIds.push(row.id);
      }
    }
    return { strategies, ownedStrategyIds };
  }

  async adminGrantActiveStrategyToUser(userId: number, strategyId: number): Promise<StrategyPurchase> {
    const [st] = await db
      .select()
      .from(strategies)
      .where(and(eq(strategies.id, strategyId), eq(strategies.isActive, true)))
      .limit(1);
    if (!st) {
      throw new Error("Strategy not found or inactive");
    }
    if (await this.hasUnconsumedPurchaseForStrategy(userId, strategyId)) {
      throw new Error("User already has this strategy");
    }
    const ver = await this.getLatestVersionForStrategy(strategyId);
    if (!ver) {
      throw new Error("No strategy version");
    }
    return this.purchaseStrategy(userId, ver.id, 0);
  }

  async adminRevokeUserStrategyPlayable(userId: number, strategyId: number): Promise<number> {
    const versionRows = await db
      .select({ id: strategyVersions.id })
      .from(strategyVersions)
      .where(eq(strategyVersions.strategyId, strategyId));
    if (versionRows.length === 0) return 0;
    const versionIds = versionRows.map((v) => v.id);
    const purchases = await db
      .select({ id: strategyPurchases.id })
      .from(strategyPurchases)
      .where(
        and(
          eq(strategyPurchases.userId, userId),
          inArray(strategyPurchases.strategyVersionId, versionIds),
          isNull(strategyPurchases.consumedAt),
        ),
      );
    let removed = 0;
    for (const p of purchases) {
      const ok = await this.adminDiscardOwnPlayablePurchase(userId, p.id);
      if (ok) removed += 1;
    }
    return removed;
  }

  async getRecommendedNumbersForPurchase(
    userId: number,
    strategyVersionId: number,
    lastNumber: number,
    strategyPurchaseId?: number | null,
  ): Promise<number[]> {
    const version = await this.getStrategyVersion(strategyVersionId);
    const cap = coerceStrategyRecommendedCount(version?.recommendedCount);
    let tableId: number | null = null;
    if (strategyPurchaseId != null) {
      const purchase = await this.getPurchaseByIdForUser(userId, strategyPurchaseId);
      if (purchase && purchase.strategyVersionId === strategyVersionId) {
        tableId = purchase.strategyRuleTableId ?? null;
      }
    } else {
      const purchase = await this.getPurchaseByUserAndVersion(userId, strategyVersionId);
      tableId = purchase?.strategyRuleTableId ?? null;
    }
    if (tableId == null) {
      let tables: { id: number; name: string; sortOrder: number }[] = [];
      try {
        tables = await this.getStrategyRuleTables(strategyVersionId);
      } catch {
        /* strategy_rule_tables may not exist */
      }
      if (tables.length > 0) {
        const randomTable = tables[Math.floor(Math.random() * tables.length)]!;
        tableId = randomTable.id;
      }
    }
    return this.lookupRecommendedNumbersForInput(lastNumber, {
      strategyVersionId,
      strategyRuleTableId: tableId,
      recommendedCount: cap,
    });
  }

  async getUserPurchases(userId: number): Promise<(StrategyPurchase & { strategyName: string })[]> {
    const purchases = await db
      .select()
      .from(strategyPurchases)
      .where(eq(strategyPurchases.userId, userId))
      .orderBy(desc(strategyPurchases.purchasedAt));

    const result = [];
    for (const p of purchases) {
      if (!this.purchaseStillValid(p)) continue;
      const version = await this.getStrategyVersion(p.strategyVersionId);
      result.push({ ...p, strategyName: version?.nameSnapshot ?? "Unknown" });
    }
    return result;
  }

  async hasUserPurchasedStrategy(userId: number, strategyId: number): Promise<boolean> {
    const versions = await db
      .select({ id: strategyVersions.id })
      .from(strategyVersions)
      .where(eq(strategyVersions.strategyId, strategyId));

    if (versions.length === 0) return false;

    const versionIds = versions.map((v) => v.id);
    const purchases = await db
      .select()
      .from(strategyPurchases)
      .where(
        and(
          eq(strategyPurchases.userId, userId),
          inArray(strategyPurchases.strategyVersionId, versionIds)
        )
      )
      .orderBy(desc(strategyPurchases.purchasedAt));

    return purchases.some((p) => this.purchaseStillValid(p));
  }

  async getUserPlayableStrategies(userId: number): Promise<any[]> {
    const purchases = await db
      .select()
      .from(strategyPurchases)
      .where(eq(strategyPurchases.userId, userId))
      .orderBy(desc(strategyPurchases.purchasedAt));

    const result = [];
    for (const p of purchases) {
      if (!this.purchaseStillValid(p as any)) continue;
      const version = await this.getStrategyVersion(p.strategyVersionId);
      if (!version) continue;

      let lastSession: { id: number; status: string; winsCount: number; maxWins: number } | null = null;
      const last = await this.getLastSessionForPurchase(userId, p.id);
      if (last?.status === "STOPPED") {
        lastSession = {
          id: last.id,
          status: last.status,
          winsCount: last.winsCount ?? 0,
          maxWins: last.maxWins ?? 1,
        };
      }

      result.push({
        ...p,
        strategyName: version.nameSnapshot,
        strategyVersion: version,
        cooldownUntil: null,
        lastSession,
        purchaseExpiresAt: this.getPurchaseExpiryDate(p).toISOString(),
      });
    }
    return result;
  }

  async adminDiscardOwnPlayablePurchase(userId: number, purchaseId: number): Promise<boolean> {
    const [purchase] = await db
      .select()
      .from(strategyPurchases)
      .where(
        and(
          eq(strategyPurchases.id, purchaseId),
          eq(strategyPurchases.userId, userId),
          isNull(strategyPurchases.consumedAt),
        ),
      )
      .limit(1);
    if (!purchase) return false;

    const staleSessions = await db
      .select({ id: gameSessions.id })
      .from(gameSessions)
      .where(
        and(
          eq(gameSessions.userId, userId),
          eq(gameSessions.strategyPurchaseId, purchaseId),
          or(eq(gameSessions.status, "ACTIVE"), eq(gameSessions.status, "STOPPED")),
        ),
      );

    if (staleSessions.length > 0) {
      const ids = staleSessions.map((s) => s.id);
      await db.delete(gameSteps).where(inArray(gameSteps.sessionId, ids));
      await db.delete(gameSessions).where(inArray(gameSessions.id, ids));
    }

    await db.delete(strategyPurchases).where(eq(strategyPurchases.id, purchaseId));
    return true;
  }

  async hasUnconsumedPurchaseForStrategy(userId: number, strategyId: number): Promise<boolean> {
    const versions = await db
      .select({ id: strategyVersions.id })
      .from(strategyVersions)
      .where(eq(strategyVersions.strategyId, strategyId));
    if (versions.length === 0) return false;
    const versionIds = versions.map((v) => v.id);
    const [row] = await db
      .select({ id: strategyPurchases.id })
      .from(strategyPurchases)
      .where(
        and(
          eq(strategyPurchases.userId, userId),
          inArray(strategyPurchases.strategyVersionId, versionIds),
          isNull(strategyPurchases.consumedAt),
        ),
      )
      .limit(1);
    return !!row;
  }

  async consumePurchaseForSessionComplete(userId: number, strategyVersionId: number, sessionStartedAt: Date): Promise<void> {
    // Consume the most recent unconsumed purchase created before (or at) session start.
    const rows = await db
      .select()
      .from(strategyPurchases)
      .where(
        and(
          eq(strategyPurchases.userId, userId),
          eq(strategyPurchases.strategyVersionId, strategyVersionId),
          isNull(strategyPurchases.consumedAt),
          lte(strategyPurchases.purchasedAt, sessionStartedAt),
        ),
      )
      .orderBy(desc(strategyPurchases.purchasedAt))
      .limit(1);
    const purchase = rows[0];
    if (!purchase) return;
    await db.update(strategyPurchases).set({ consumedAt: new Date() }).where(eq(strategyPurchases.id, purchase.id));
  }

  async consumePurchaseById(userId: number, purchaseId: number): Promise<void> {
    const purchase = await this.getPurchaseByIdForUser(userId, purchaseId);
    if (!purchase || purchase.consumedAt) return;
    await db.update(strategyPurchases).set({ consumedAt: new Date() }).where(eq(strategyPurchases.id, purchaseId));
  }

  async createGameSession(
    userId: number,
    strategyVersionId: number,
    winLimit: number,
    maxWins: number,
    strategyPurchaseId: number,
  ): Promise<GameSession> {
    // Randomly choose one of selected strategy tables for this run.
    // This table selection is applied at session start so each run may use a different table.
    const purchase = await this.getPurchaseByIdForUser(userId, strategyPurchaseId);
    if (!purchase || purchase.strategyVersionId !== strategyVersionId) {
      throw new Error("Invalid purchase for session");
    }
    if (purchase.consumedAt) {
      throw new Error("Purchase already consumed");
    }
    let tables: { id: number; name: string; sortOrder: number; sourceAdminTableId: number | null }[] = [];
    try {
      tables = await this.getStrategyRuleTables(strategyVersionId);
    } catch {
      // strategy_rule_tables may not exist
    }
    if (tables.length > 0) {
      const randomTable = tables[Math.floor(Math.random() * tables.length)];
      await db
        .update(strategyPurchases)
        .set({ strategyRuleTableId: randomTable.id })
        .where(eq(strategyPurchases.id, purchase.id));
    }

    const version = await this.getStrategyVersion(strategyVersionId);
    const cap = coerceStrategyRecommendedCount(version?.recommendedCount);
    const fifteen = cap === 15;

    const [session] = await db
      .insert(gameSessions)
      .values({
        userId,
        strategyVersionId,
        strategyPurchaseId,
        winLimit,
        maxWins,
        winsCount: 0,
        stepIndex: 0,
        fifteenMode: fifteen,
        fifteenAnchorIndex: fifteen ? 3 : 0,
        fifteenBetMultiplier: 1,
        fifteenConsecutiveMisses: 0,
        fifteenLadderStep: 1,
        fifteenAwaitingFirstWin: fifteen,
      })
      .returning();
    return session;
  }

  toActiveGameSessionFromInput(ctx: GameInputContext, steps: GameStep[]): ActiveGameSession {
    return {
      ...ctx.session,
      strategyName: ctx.strategyName,
      strategyDescription: ctx.strategyDescription,
      steps,
      recommendedNumbers: ctx.recommendedNumbers,
      recommendedCount: ctx.recommendedCount,
      purchaseExpiresAt: ctx.purchaseExpiresAt,
      strategyRuleTableId: ctx.strategyRuleTableId,
    };
  }

  async getGameInputContext(
    userId: number,
    descriptionLocale?: StrategyDescriptionLocale,
  ): Promise<GameInputContext | null> {
    const [session] = await db
      .select()
      .from(gameSessions)
      .where(and(eq(gameSessions.userId, userId), eq(gameSessions.status, "ACTIVE")))
      .orderBy(desc(gameSessions.startedAt))
      .limit(1);

    if (!session) return null;

    const { sessionUndoCount: _omit, ...sessionBase } = session;

    const versionPromise = this.getStrategyVersion(sessionBase.strategyVersionId);
    const lastStepPromise = db
      .select()
      .from(gameSteps)
      .where(eq(gameSteps.sessionId, sessionBase.id))
      .orderBy(desc(gameSteps.id))
      .limit(1);
    const purchasePromise =
      sessionBase.strategyPurchaseId != null
        ? this.getPurchaseByIdForUser(userId, sessionBase.strategyPurchaseId)
        : this.getPurchaseByUserAndVersion(userId, sessionBase.strategyVersionId);

    const [version, lastStepRows, purchase] = await Promise.all([
      versionPromise,
      lastStepPromise,
      purchasePromise,
    ]);

    const cap = coerceStrategyRecommendedCount(version?.recommendedCount);
    const strategyRuleTableId = purchase?.strategyRuleTableId ?? null;
    const purchaseExpiresAt = purchase ? this.getPurchaseExpiryDate(purchase) : null;

    let recommendedNumbers: number[] = [];
    const lastStep = lastStepRows[0];
    if (lastStep) {
      recommendedNumbers = normalizeRouletteRecommendedNumbers(lastStep.recommendedNumbers, cap);
    } else if (sessionBase.lastWinningNumber != null) {
      recommendedNumbers = await this.lookupRecommendedNumbersForInput(sessionBase.lastWinningNumber, {
        strategyVersionId: sessionBase.strategyVersionId,
        strategyRuleTableId,
        recommendedCount: cap,
      });
    }

    return {
      session: sessionBase,
      strategyName: version?.nameSnapshot ?? "Unknown",
      strategyDescription: pickLocalizedStrategyDescription(version, descriptionLocale),
      recommendedCount: cap,
      strategyRuleTableId,
      purchaseExpiresAt,
      recommendedNumbers,
    };
  }

  async getActiveSession(userId: number, descriptionLocale?: StrategyDescriptionLocale): Promise<ActiveGameSession | null> {
    const [session] = await db
      .select()
      .from(gameSessions)
      .where(and(eq(gameSessions.userId, userId), eq(gameSessions.status, "ACTIVE")))
      .orderBy(desc(gameSessions.startedAt))
      .limit(1);

    if (!session) return null;

    const { sessionUndoCount: _omitSessionUndoCount, ...sessionBase } = session;

    const version = await this.getStrategyVersion(sessionBase.strategyVersionId);
    const steps = await db
      .select()
      .from(gameSteps)
      .where(eq(gameSteps.sessionId, sessionBase.id))
      .orderBy(asc(gameSteps.createdAt), asc(gameSteps.id));

    const cap = coerceStrategyRecommendedCount(version?.recommendedCount);
    let recommendedNumbers: number[] = [];
    if (steps.length > 0) {
      recommendedNumbers = normalizeRouletteRecommendedNumbers(
        steps[steps.length - 1].recommendedNumbers,
        cap,
      );
    } else if (sessionBase.lastWinningNumber != null) {
      recommendedNumbers = await this.getRecommendedNumbersForPurchase(
        userId,
        sessionBase.strategyVersionId,
        sessionBase.lastWinningNumber,
        sessionBase.strategyPurchaseId,
      );
    }

    const purchase =
      sessionBase.strategyPurchaseId != null
        ? await this.getPurchaseByIdForUser(userId, sessionBase.strategyPurchaseId)
        : await this.getPurchaseByUserAndVersion(userId, sessionBase.strategyVersionId);
    const purchaseExpiresAt = purchase ? this.getPurchaseExpiryDate(purchase) : null;

    return {
      ...sessionBase,
      strategyName: version?.nameSnapshot ?? "Unknown",
      strategyDescription: pickLocalizedStrategyDescription(version, descriptionLocale),
      steps,
      recommendedNumbers,
      recommendedCount: cap,
      purchaseExpiresAt,
      strategyRuleTableId: purchase?.strategyRuleTableId ?? null,
    };
  }

  async updateGameSession(id: number, data: Partial<GameSession>): Promise<void> {
    await db.update(gameSessions).set(data).where(eq(gameSessions.id, id));
  }

  async addGameStep(data: {
    sessionId: number;
    inputNumber: number;
    previousRecommendedNumbers: number[];
    recommendedNumbers: number[];
    betSize: number;
    isWin: boolean;
    balanceAfter: number;
  }): Promise<GameStep> {
    const [step] = await db
      .insert(gameSteps)
      .values({
        sessionId: data.sessionId,
        inputNumber: data.inputNumber,
        previousRecommendedNumbers: data.previousRecommendedNumbers,
        recommendedNumbers: data.recommendedNumbers,
        betSize: data.betSize,
        isWin: data.isWin,
        balanceAfter: data.balanceAfter,
      })
      .returning();
    return step;
  }

  async undoLastGameInput(userId: number): Promise<void> {
    const active = await this.getActiveSession(userId);
    if (!active) throw new Error("No active session");
    const steps = active.steps;
    if (steps.length === 0) throw new Error("Nothing to undo");

    const [row] = await db.select().from(gameSessions).where(eq(gameSessions.id, active.id)).limit(1);
    if (!row) throw new Error("No active session");
    const undoCount = row.sessionUndoCount ?? 0;
    if (undoCount >= 3) throw new Error("UNDO_LIMIT_EXCEEDED");

    const lastStep = steps[steps.length - 1]!;
    await db.delete(gameSteps).where(eq(gameSteps.id, lastStep.id));

    const remaining = steps.slice(0, -1);
    const version = await this.getStrategyVersion(active.strategyVersionId);
    if (!version) throw new Error("Strategy version not found");
    const recCap = coerceStrategyRecommendedCount(version.recommendedCount);

    const state = replaySessionStateFromSteps(remaining, active.fifteenMode, recCap);

    const lastWinningNumber = remaining.length > 0 ? remaining[remaining.length - 1]!.inputNumber : null;

    const patch: Partial<GameSession> = {
      balanceChips: state.balanceChips,
      stepIndex: state.stepIndex,
      winsCount: state.winsCount,
      lastWinningNumber: lastWinningNumber ?? null,
      sessionUndoCount: undoCount + 1,
    };

    if (active.fifteenMode) {
      patch.fifteenLadderStep = state.fifteenLadderStep;
      patch.fifteenBetMultiplier = state.fifteenBetMultiplier;
      patch.fifteenConsecutiveMisses = state.fifteenConsecutiveMisses;
      patch.fifteenAwaitingFirstWin = state.fifteenAwaitingFirstWin;
    }

    await this.updateGameSession(active.id, patch);
  }

  async getSessionSteps(sessionId: number): Promise<GameStep[]> {
    return db
      .select()
      .from(gameSteps)
      .where(eq(gameSteps.sessionId, sessionId))
      .orderBy(asc(gameSteps.createdAt), asc(gameSteps.id));
  }

  async clearActiveSessionRoundHistory(userId: number): Promise<void> {
    const session = await this.getActiveSession(userId);
    if (!session) {
      throw new Error("No active session");
    }
    const lastInput =
      session.steps.length > 0
        ? session.steps[session.steps.length - 1]!.inputNumber
        : null;
    await db.delete(gameSteps).where(eq(gameSteps.sessionId, session.id));
    const patch: Partial<GameSession> = {};
    if (lastInput !== null) {
      patch.lastWinningNumber = lastInput;
    }
    if (session.fifteenMode) {
      patch.fifteenLadderStep = 1;
      patch.fifteenAwaitingFirstWin = true;
      patch.fifteenConsecutiveMisses = 0;
    }
    if (Object.keys(patch).length > 0) {
      await this.updateGameSession(session.id, patch);
    }
  }

  /**
   * Hides completed sessions from the user's "played strategies" list without deleting data
   * (admin purchase history, play details, and global play stats stay intact).
   */
  async clearPlayedStrategyHistory(userId: number): Promise<void> {
    await db
      .update(gameSessions)
      .set({ hiddenFromPlayedListAt: new Date() })
      .where(
        and(
          eq(gameSessions.userId, userId),
          or(eq(gameSessions.status, "WON"), eq(gameSessions.status, "LOST")),
          isNull(gameSessions.hiddenFromPlayedListAt),
        ),
      );
  }

  async getUserSessions(userId: number) {
    const sessions = await db
      .select()
      .from(gameSessions)
      .where(
        and(
          eq(gameSessions.userId, userId),
          or(
            notInArray(gameSessions.status, ["WON", "LOST"]),
            isNull(gameSessions.hiddenFromPlayedListAt),
          ),
        ),
      )
      .orderBy(desc(gameSessions.startedAt));

    const result = [];
    for (const s of sessions) {
      const version = await this.getStrategyVersion(s.strategyVersionId);
      result.push({ ...s, strategyName: version?.nameSnapshot ?? "Unknown" });
    }
    return result;
  }

  async getLastSessionForStrategyVersion(userId: number, strategyVersionId: number): Promise<GameSession | undefined> {
    const [session] = await db
      .select()
      .from(gameSessions)
      .where(
        and(
          eq(gameSessions.userId, userId),
          eq(gameSessions.strategyVersionId, strategyVersionId)
        )
      )
      .orderBy(desc(gameSessions.startedAt))
      .limit(1);
    return session;
  }

  async getLastSessionForPurchase(userId: number, strategyPurchaseId: number): Promise<GameSession | undefined> {
    const [session] = await db
      .select()
      .from(gameSessions)
      .where(and(eq(gameSessions.userId, userId), eq(gameSessions.strategyPurchaseId, strategyPurchaseId)))
      .orderBy(desc(gameSessions.startedAt))
      .limit(1);
    return session;
  }

  async resumeGameSession(sessionId: number, userId: number): Promise<GameSession | null> {
    const [session] = await db
      .select()
      .from(gameSessions)
      .where(and(eq(gameSessions.id, sessionId), eq(gameSessions.userId, userId)))
      .limit(1);
    if (!session || session.status !== "STOPPED") return null;
    await db
      .update(gameSessions)
      .set({ status: "ACTIVE", endedAt: null })
      .where(eq(gameSessions.id, sessionId));
    return { ...session, status: "ACTIVE" as const, endedAt: null };
  }
}

export const storage = new DatabaseStorage();
