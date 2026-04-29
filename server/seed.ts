import bcrypt from "bcryptjs";
import { db } from "./db";
import { siteSettings, strategies, strategyRules, strategyVersions, users } from "@shared/schema";
import { storage } from "./storage";

function log(message: string) {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  console.log(`${formattedTime} [seed] ${message}`);
}

function generateNumbers(lastNumber: number, count: number, seed: number): number[] {
  const numbers = new Set<number>();
  let val = (lastNumber * 7 + 3 + seed * 13) % 37;
  while (numbers.size < count) {
    if (val !== lastNumber) numbers.add(val);
    val = (val * 11 + 5 + seed) % 37;
    if (numbers.size >= 36) break;
  }
  return Array.from(numbers).sort((a, b) => a - b);
}

/** Presets must match shared/schema STRATEGY_RECOMMENDED_COUNT_OPTIONS. */
const DEFAULT_STRATEGY_CATALOG: {
  name: string;
  price: number;
  recCount: number;
  winLimit: number;
  maxWins: number;
}[] = [
  { name: "Conservative Classic", price: 15, recCount: 5, winLimit: 50, maxWins: 1 },
  { name: "Aggressive Spread", price: 25, recCount: 9, winLimit: 100, maxWins: 1 },
  { name: "Balanced Sectors", price: 20, recCount: 6, winLimit: 75, maxWins: 1 },
  { name: "Neighbor Tracker", price: 30, recCount: 5, winLimit: 80, maxWins: 1 },
  { name: "Prime Focus", price: 18, recCount: 5, winLimit: 60, maxWins: 1 },
];

/**
 * If the `strategies` table is empty, inserts the default catalog (rules for 0–36 on each).
 * Returns true if rows were created, false if strategies already exist.
 * Does not delete or touch existing data.
 */
export async function seedStrategiesIfEmpty(): Promise<boolean> {
  const existing = await db.select().from(strategies).limit(1);
  if (existing.length > 0) {
    log("Strategies already in database, skipping fill.");
    return false;
  }

  log("Seeding default strategy catalog (empty table)…");

  for (const def of DEFAULT_STRATEGY_CATALOG) {
    const [s] = await db
      .insert(strategies)
      .values({
        name: def.name,
        priceUnits: def.price,
        recommendedCountDefault: def.recCount,
        winLimitDefault: def.winLimit,
      })
      .returning();

    const [v] = await db
      .insert(strategyVersions)
      .values({
        strategyId: s.id,
        versionNumber: 1,
        nameSnapshot: def.name,
        descriptionSnapshot: "",
        priceUnitsSnapshot: def.price,
        recommendedCount: def.recCount,
        winLimit: def.winLimit,
        maxWins: def.maxWins,
        recommendedChipReserve: 980,
      })
      .returning();

    const rulesRows = Array.from({ length: 37 }, (_, i) => ({
      strategyVersionId: v.id,
      lastNumber: i,
      recommendedNumbers: generateNumbers(i, def.recCount, s.id),
    }));
    await db.insert(strategyRules).values(rulesRows);
    log(`Created strategy: ${def.name} (v${v.id})`);
  }

  log("Default strategy catalog created.");
  return true;
}

export async function seedDatabase() {
  try {
    const existingStrategies = await db.select().from(strategies).limit(1);
    if (existingStrategies.length > 0) {
      log("Seed data already exists, skipping");
      return;
    }

    log("Seeding database...");

    const anyUser = await db.select().from(users).limit(1);
    if (anyUser.length === 0) {
      const adminHash = await bcrypt.hash("Admin123", 10);
      const admin = await storage.createUser({
        email: "admin@roulette.com",
        passwordHash: adminHash,
        role: "ADMIN",
      });

      const demoHash = await bcrypt.hash("Demo123", 10);
      const demoUser = await storage.createUser({
        email: "demo@roulette.com",
        passwordHash: demoHash,
        role: "CLIENT",
      });
      await storage.createTopup(demoUser.id, 500, {
        note: "Welcome bonus",
        paymentMethod: "ADMIN",
        createdByAdminId: admin.id,
      });
      log("Created default users");
    }

    const existingSettings = await db.select().from(siteSettings).limit(1);
    if (existingSettings.length === 0) {
      await db.insert(siteSettings).values({});
    }

    await seedStrategiesIfEmpty();
    log("Database seeding complete!");
  } catch (err) {
    console.error("Seed error:", err);
  }
}
