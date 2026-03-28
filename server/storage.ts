import { eq, desc, asc, and, or, sql, ilike, inArray, gte, lt, isNull, lte } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  strategies,
  strategyVersions,
  strategyRuleTables,
  strategyRules,
  adminRuleTables,
  adminRuleTableRules,
  siteSettings,
  wallets,
  unitTopups,
  dvnetMempoolEvents,
  strategyPurchases,
  gameSessions,
  gameSteps,
} from "@shared/schema";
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
  DvnetMempoolEvent,
  StrategyPurchase,
  GameSession,
  GameStep,
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, data: Partial<User>): Promise<void>;
  getAllUsers(search?: string): Promise<(Omit<User, "passwordHash"> & { wallet: Wallet | null })[]>;
  deleteUser(id: number): Promise<void>;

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
  }): Promise<Strategy>;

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
  }): Promise<Strategy>;

  deleteStrategy(id: number): Promise<void>;
  setStrategyActive(id: number, isActive: boolean): Promise<void>;
  getAllStrategies(): Promise<any[]>;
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
  getTopupById(topupId: number): Promise<UnitTopup | undefined>;
  confirmTopupById(topupId: number, opts?: { note?: string }): Promise<UnitTopup | undefined>;
  getTopups(userId: number): Promise<UnitTopup[]>;
  getAdminTopups(filters?: {
    search?: string;
    paymentMethod?: UnitTopup["paymentMethod"];
    from?: Date;
    to?: Date; // exclusive
  }): Promise<(UnitTopup & { userEmail: string })[]>;
  getAdminTopupsSummary(filters?: {
    search?: string;
    paymentMethod?: UnitTopup["paymentMethod"];
    from?: Date;
    to?: Date; // exclusive
  }): Promise<{ totalAll: number; totalConfirmed: number; countAll: number; countConfirmed: number }>;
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
  getRecommendedNumbersForPurchase(userId: number, strategyVersionId: number, lastNumber: number): Promise<number[]>;
  getUserPurchases(userId: number): Promise<(StrategyPurchase & { strategyName: string })[]>;
  hasUserPurchasedStrategy(userId: number, strategyId: number): Promise<boolean>;
  hasUnconsumedPurchaseForStrategy(userId: number, strategyId: number): Promise<boolean>;
  getUserPlayableStrategies(userId: number): Promise<any[]>;
  consumePurchaseForSessionComplete(userId: number, strategyVersionId: number, sessionStartedAt: Date): Promise<void>;
  getLastValidPurchaseExpiryForStrategy(userId: number, strategyId: number): Promise<Date | null>;
  getLastPurchaseForStrategy(userId: number, strategyId: number): Promise<{ strategyVersionId: number; purchasedAt: Date; expiresAt: Date } | null>;
  getLastValidPurchaseForStrategy(userId: number, strategyId: number): Promise<{ strategyVersionId: number; purchasedAt: Date; expiresAt: Date } | null>;
  invalidateUserStrategyPurchase(userId: number, strategyVersionId: number): Promise<void>;
  invalidateUserStrategyPurchasesByStrategy(userId: number, strategyId: number): Promise<void>;

  createGameSession(userId: number, strategyVersionId: number, winLimit: number, maxWins: number): Promise<GameSession>;
  getActiveSession(userId: number): Promise<(GameSession & { strategyName: string; strategyDescription: string; steps: GameStep[]; recommendedNumbers: number[] }) | null>;
  updateGameSession(id: number, data: Partial<GameSession>): Promise<void>;
  addGameStep(data: { sessionId: number; inputNumber: number; recommendedNumbers: number[]; betSize: number; isWin: boolean; balanceAfter: number }): Promise<GameStep>;
  getSessionSteps(sessionId: number): Promise<GameStep[]>;
  /** Удаляет все шаги активной сессии и сбрасывает баланс/шаг/победы к началу сессии */
  clearActiveSessionRoundHistory(userId: number): Promise<void>;
  clearPlayedStrategyHistory(userId: number): Promise<void>;
  getUserSessions(userId: number): Promise<(GameSession & { strategyName: string })[]>;
  getLastSessionForStrategyVersion(userId: number, strategyVersionId: number): Promise<GameSession | undefined>;
  resumeGameSession(sessionId: number, userId: number): Promise<GameSession | null>;
}

class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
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

  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    await db.insert(wallets).values({ userId: user.id, balanceUnits: 0 });
    return user;
  }

  async updateUser(id: number, data: Partial<User>): Promise<void> {
    await db.update(users).set(data).where(eq(users.id, id));
  }

  async getAllUsers(search?: string) {
    const query = db
      .select({
        id: users.id,
        email: users.email,
        phone: users.phone,
        role: users.role,
        preferredPaymentMethod: users.preferredPaymentMethod,
        cardBrand: users.cardBrand,
        cardLast4: users.cardLast4,
        isEmailVerified: users.isEmailVerified,
        createdAt: users.createdAt,
        lastLoginAt: users.lastLoginAt,
        failedLoginCount: users.failedLoginCount,
        blockedUntil: users.blockedUntil,
        walletId: wallets.id,
        walletUserId: wallets.userId,
        walletBalance: wallets.balanceUnits,
      })
      .from(users)
      .leftJoin(wallets, eq(users.id, wallets.userId));

    const phoneSearch = search ? search.replace(/[^\d]/g, "") : "";
    const results = search
      ? await query.where(
        phoneSearch
          ? or(ilike(users.email, `%${search}%`), ilike(users.phone, `%${phoneSearch}%`))
          : or(ilike(users.email, `%${search}%`), ilike(users.phone, `%${search}%`))
      )
      : await query;

    return results.map((r) => ({
      id: r.id,
      email: r.email,
      phone: r.phone,
      role: r.role,
      preferredPaymentMethod: r.preferredPaymentMethod,
      cardBrand: r.cardBrand,
      cardLast4: r.cardLast4,
      isEmailVerified: r.isEmailVerified,
      createdAt: r.createdAt,
      lastLoginAt: r.lastLoginAt,
      failedLoginCount: r.failedLoginCount,
      blockedUntil: r.blockedUntil,
      wallet: r.walletId
        ? { id: r.walletId, userId: r.walletUserId!, balanceUnits: r.walletBalance! }
        : null,
    }));
  }

  async deleteUser(id: number): Promise<void> {
    const sessionIds = await db.select({ id: gameSessions.id }).from(gameSessions).where(eq(gameSessions.userId, id));
    for (const s of sessionIds) {
      await db.delete(gameSteps).where(eq(gameSteps.sessionId, s.id));
    }
    await db.delete(gameSessions).where(eq(gameSessions.userId, id));
    await db.delete(strategyPurchases).where(eq(strategyPurchases.userId, id));
    await db.delete(unitTopups).where(eq(unitTopups.userId, id));
    await db.delete(wallets).where(eq(wallets.userId, id));
    await db.delete(users).where(eq(users.id, id));
  }

  async getSettings(): Promise<SiteSettings> {
    const [settings] = await db.select().from(siteSettings);
    if (!settings) {
      const [created] = await db.insert(siteSettings).values({}).returning();
      return created;
    }
    return settings;
  }

  async updateSettings(data: Partial<SiteSettings>): Promise<SiteSettings> {
    const current = await this.getSettings();
    const [updated] = await db
      .update(siteSettings)
      .set(data)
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
  }): Promise<Strategy> {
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
        priceUnitsSnapshot: data.priceUnits,
        recommendedCount: data.recommendedCount,
        winLimit: data.winLimit,
        maxWins: data.maxWins,
      })
      .returning();

    const strategyTables = await this.resolveStrategyTables(data);
    const rulesToSave = strategyTables[0]?.rules ?? [];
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

    return strategy;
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
  }): Promise<Strategy> {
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

    const latestVersion = await this.getLatestVersionForStrategy(id);
    const newVersionNumber = (latestVersion?.versionNumber ?? 0) + 1;

    const [version] = await db
      .insert(strategyVersions)
      .values({
        strategyId: id,
        versionNumber: newVersionNumber,
        nameSnapshot: data.name,
        descriptionSnapshot: data.description,
        priceUnitsSnapshot: data.priceUnits,
        recommendedCount: data.recommendedCount,
        winLimit: data.winLimit,
        maxWins: data.maxWins,
      })
      .returning();

    const strategyTables = await this.resolveStrategyTables(data);
    const rulesToSave = strategyTables[0]?.rules ?? [];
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

    return strategy;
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
        let tables: { id: number; name: string; sortOrder: number }[] = [];
        try {
          tables = await this.getStrategyRuleTables(latestVersion.id);
        } catch {
          // strategy_rule_tables may not exist yet (migration not run)
        }
        if (tables.length > 0) {
          const tablesWithRules = await Promise.all(
            tables.map(async (t) => {
              const rules = await this.getStrategyRulesByTableId(t.id);
              return { id: t.id, name: t.name, sortOrder: t.sortOrder, rules };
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
      .orderBy(asc(strategyRules.lastNumber));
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
      .orderBy(asc(strategyRules.lastNumber));
  }

  async getRandomRecommendedNumbers(versionId: number, lastNumber: number): Promise<number[]> {
    const toNumbers = (v: unknown): number[] => {
      if (Array.isArray(v)) return v.filter((x) => typeof x === "number" && x >= 0 && x <= 36);
      return [];
    };
    let tables: { id: number; name: string; sortOrder: number }[] = [];
    try {
      tables = await this.getStrategyRuleTables(versionId);
    } catch {
      // strategy_rule_tables may not exist (migration not run)
    }
    if (tables.length > 0) {
      const randomTable = tables[Math.floor(Math.random() * tables.length)];
      const rules = await this.getStrategyRulesByTableId(randomTable.id);
      const rule = rules.find((r) => r.lastNumber === lastNumber);
      return rule ? toNumbers(rule.recommendedNumbers) : [];
    }
    const rules = await this.getStrategyRules(versionId);
    const rule = rules.find((r) => r.lastNumber === lastNumber);
    return rule ? toNumbers(rule.recommendedNumbers) : [];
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
    return topup;
  }

  async getTopupById(topupId: number): Promise<UnitTopup | undefined> {
    const [row] = await db.select().from(unitTopups).where(eq(unitTopups.id, topupId));
    return row;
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
    }

    return updated;
  }

  async getTopups(userId: number): Promise<UnitTopup[]> {
    return db
      .select()
      .from(unitTopups)
      .where(eq(unitTopups.userId, userId))
      .orderBy(desc(unitTopups.createdAt));
  }

  async getAdminTopups(filters?: {
    search?: string;
    paymentMethod?: UnitTopup["paymentMethod"];
    from?: Date;
    to?: Date; // exclusive
  }) {
    const search = filters?.search?.trim();
    const method = filters?.paymentMethod;
    const from = filters?.from;
    const to = filters?.to;

    const whereParts = [];
    if (search) {
      const pattern = `%${search}%`;
      whereParts.push(or(ilike(users.email, pattern), ilike(users.phone, pattern))!);
    }
    if (method) whereParts.push(eq(unitTopups.paymentMethod, method as any));
    if (from) whereParts.push(gte(unitTopups.createdAt, from));
    if (to) whereParts.push(lt(unitTopups.createdAt, to));

    return db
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
      .where(whereParts.length ? and(...(whereParts as any)) : undefined)
      .orderBy(desc(unitTopups.createdAt));
  }

  async getAdminTopupsSummary(filters?: {
    search?: string;
    paymentMethod?: UnitTopup["paymentMethod"];
    from?: Date;
    to?: Date; // exclusive
  }) {
    const search = filters?.search?.trim();
    const method = filters?.paymentMethod;
    const from = filters?.from;
    const to = filters?.to;

    const whereParts = [];
    if (search) {
      const pattern = `%${search}%`;
      whereParts.push(or(ilike(users.email, pattern), ilike(users.phone, pattern))!);
    }
    if (method) whereParts.push(eq(unitTopups.paymentMethod, method as any));
    if (from) whereParts.push(gte(unitTopups.createdAt, from));
    if (to) whereParts.push(lt(unitTopups.createdAt, to));

    const [row] = await db
      .select({
        totalAll: sql<number>`coalesce(sum(${unitTopups.unitsAmount}), 0)`,
        totalConfirmed: sql<number>`coalesce(sum(case when ${unitTopups.status} = 'CONFIRMED' then ${unitTopups.unitsAmount} else 0 end), 0)`,
        countAll: sql<number>`count(*)`,
        countConfirmed: sql<number>`sum(case when ${unitTopups.status} = 'CONFIRMED' then 1 else 0 end)`,
      })
      .from(unitTopups)
      .innerJoin(users, eq(users.id, unitTopups.userId))
      .where(whereParts.length ? and(...(whereParts as any)) : undefined);

    return (
      row ?? {
        totalAll: 0,
        totalConfirmed: 0,
        countAll: 0,
        countConfirmed: 0,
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
    const [purchase] = await db
      .insert(strategyPurchases)
      .values({ userId, strategyVersionId, priceUnits, expiresAt })
      .returning();

    await this.updateWalletBalance(userId, -priceUnits);
    // Table is selected randomly when the user starts a session, not at purchase time.
    return purchase;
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

  async getRecommendedNumbersForPurchase(userId: number, strategyVersionId: number, lastNumber: number): Promise<number[]> {
    const toNumbers = (v: unknown): number[] => {
      if (Array.isArray(v)) return v.filter((x) => typeof x === "number" && x >= 0 && x <= 36);
      return [];
    };
    const purchase = await this.getPurchaseByUserAndVersion(userId, strategyVersionId);
    if (purchase?.strategyRuleTableId) {
      const rules = await this.getStrategyRulesByTableId(purchase.strategyRuleTableId);
      const rule = rules.find((r) => r.lastNumber === lastNumber);
      return rule ? toNumbers(rule.recommendedNumbers) : [];
    }
    // No table assigned (legacy purchase or old data): use random table if version has tables, else legacy rules
    let tables: { id: number; name: string; sortOrder: number }[] = [];
    try {
      tables = await this.getStrategyRuleTables(strategyVersionId);
    } catch {
      // strategy_rule_tables may not exist
    }
    if (tables.length > 0) {
      const randomTable = tables[Math.floor(Math.random() * tables.length)];
      const rules = await this.getStrategyRulesByTableId(randomTable.id);
      const rule = rules.find((r) => r.lastNumber === lastNumber);
      return rule ? toNumbers(rule.recommendedNumbers) : [];
    }
    const rules = await this.getStrategyRules(strategyVersionId);
    const rule = rules.find((r) => r.lastNumber === lastNumber);
    return rule ? toNumbers(rule.recommendedNumbers) : [];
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
      result.push({
        ...p,
        strategyName: version.nameSnapshot,
        strategyVersion: version,
        cooldownUntil: null,
        lastSession: null,
        purchaseExpiresAt: this.getPurchaseExpiryDate(p).toISOString(),
      });
    }
    return result;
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

  async createGameSession(userId: number, strategyVersionId: number, winLimit: number, maxWins: number): Promise<GameSession> {
    // Randomly choose one of selected strategy tables for this run.
    // This table selection is applied at session start so each run may use a different table.
    const purchase = await this.getPurchaseByUserAndVersion(userId, strategyVersionId);
    if (purchase) {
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
    }

    const [session] = await db
      .insert(gameSessions)
      .values({ userId, strategyVersionId, winLimit, maxWins, winsCount: 0 })
      .returning();
    return session;
  }

  async getActiveSession(userId: number) {
    const [session] = await db
      .select()
      .from(gameSessions)
      .where(and(eq(gameSessions.userId, userId), eq(gameSessions.status, "ACTIVE")))
      .orderBy(desc(gameSessions.startedAt))
      .limit(1);

    if (!session) return null;

    const version = await this.getStrategyVersion(session.strategyVersionId);
    const steps = await db
      .select()
      .from(gameSteps)
      .where(eq(gameSteps.sessionId, session.id))
      .orderBy(gameSteps.createdAt);

    const toNumbers = (v: unknown): number[] => {
      if (Array.isArray(v)) return v.filter((x) => typeof x === "number" && x >= 0 && x <= 36);
      return [];
    };
    let recommendedNumbers: number[] = [];
    if (steps.length > 0) {
      recommendedNumbers = toNumbers(steps[steps.length - 1].recommendedNumbers);
    }

    const purchase = await this.getPurchaseByUserAndVersion(userId, session.strategyVersionId);
    const purchaseExpiresAt = purchase ? this.getPurchaseExpiryDate(purchase) : null;

    return {
      ...session,
      strategyName: version?.nameSnapshot ?? "Unknown",
      strategyDescription: version?.descriptionSnapshot ?? "",
      steps,
      recommendedNumbers,
      purchaseExpiresAt,
    };
  }

  async updateGameSession(id: number, data: Partial<GameSession>): Promise<void> {
    await db.update(gameSessions).set(data).where(eq(gameSessions.id, id));
  }

  async addGameStep(data: {
    sessionId: number;
    inputNumber: number;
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
        recommendedNumbers: data.recommendedNumbers,
        betSize: data.betSize,
        isWin: data.isWin,
        balanceAfter: data.balanceAfter,
      })
      .returning();
    return step;
  }

  async getSessionSteps(sessionId: number): Promise<GameStep[]> {
    return db
      .select()
      .from(gameSteps)
      .where(eq(gameSteps.sessionId, sessionId))
      .orderBy(asc(gameSteps.createdAt));
  }

  async clearActiveSessionRoundHistory(userId: number): Promise<void> {
    const session = await this.getActiveSession(userId);
    if (!session) {
      throw new Error("No active session");
    }
    await db.delete(gameSteps).where(eq(gameSteps.sessionId, session.id));
    await this.updateGameSession(session.id, {
      balanceChips: 0,
      stepIndex: 0,
      winsCount: 0,
    });
  }

  async clearPlayedStrategyHistory(userId: number): Promise<void> {
    const completedSessions = await db
      .select({
        id: gameSessions.id,
        endedAt: gameSessions.endedAt,
        startedAt: gameSessions.startedAt,
        strategyVersionId: gameSessions.strategyVersionId,
      })
      .from(gameSessions)
      .where(
        and(
          eq(gameSessions.userId, userId),
          or(eq(gameSessions.status, "WON"), eq(gameSessions.status, "LOST")),
        ),
      );
    if (completedSessions.length === 0) return;

    const now = Date.now();
    const versionIds = Array.from(new Set(completedSessions.map((s) => s.strategyVersionId)));
    const versions =
      versionIds.length > 0
        ? await db
            .select({ id: strategyVersions.id, strategyId: strategyVersions.strategyId })
            .from(strategyVersions)
            .where(inArray(strategyVersions.id, versionIds))
        : [];
    const stratIds = Array.from(new Set(versions.map((v) => v.strategyId)));
    const stratRows =
      stratIds.length > 0
        ? await db
            .select({ id: strategies.id, repurchaseCooldownHours: strategies.repurchaseCooldownHours })
            .from(strategies)
            .where(inArray(strategies.id, stratIds))
        : [];
    const stratHours = new Map<number, number>();
    for (const r of stratRows) {
      const h = Number.isFinite(r.repurchaseCooldownHours) ? Math.min(8760, Math.max(0, Math.floor(r.repurchaseCooldownHours))) : 24;
      stratHours.set(r.id, h);
    }
    const versionCooldownMs = new Map<number, number>();
    for (const v of versions) {
      const h = stratHours.get(v.strategyId) ?? 24;
      versionCooldownMs.set(v.id, h * 60 * 60 * 1000);
    }

    // Keep recent completed sessions within this strategy's repurchase cooldown window.
    const idsToDelete: number[] = [];
    for (const s of completedSessions) {
      const playedAt = (s.endedAt ?? s.startedAt) as Date | null;
      const playedAtTs = playedAt ? new Date(playedAt).getTime() : 0;
      const ms = versionCooldownMs.get(s.strategyVersionId) ?? 24 * 60 * 60 * 1000;
      const keep = playedAtTs > 0 && playedAtTs + ms > now;
      if (!keep) idsToDelete.push(s.id);
    }

    if (idsToDelete.length === 0) return;

    await db.delete(gameSteps).where(inArray(gameSteps.sessionId, idsToDelete));
    await db.delete(gameSessions).where(inArray(gameSessions.id, idsToDelete));
  }

  async getUserSessions(userId: number) {
    const sessions = await db
      .select()
      .from(gameSessions)
      .where(eq(gameSessions.userId, userId))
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
