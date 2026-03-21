import bcrypt from "bcryptjs";
import { db } from "./db";
import { pool } from "./db";
import { users, strategies, siteSettings, wallets, unitTopups } from "@shared/schema";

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

async function seedStrategiesViaSQL() {
  const strategyDefs = [
    { name: "Conservative Classic", price: 15, recCount: 5, winLimit: 50, lossLimit: 700 },
    { name: "Aggressive Spread", price: 25, recCount: 8, winLimit: 100, lossLimit: 500 },
    { name: "Balanced Sectors", price: 20, recCount: 6, winLimit: 75, lossLimit: 600 },
    { name: "Neighbor Tracker", price: 30, recCount: 5, winLimit: 80, lossLimit: 650 },
    { name: "Prime Focus", price: 18, recCount: 4, winLimit: 60, lossLimit: 800 },
  ];

  for (const def of strategyDefs) {
    const { rows: sRows } = await pool.query(
      "INSERT INTO strategies (name, price_units, recommended_count_default, win_limit_default, loss_limit_default) VALUES ($1, $2, $3, $4, $5) RETURNING id",
      [def.name, def.price, def.recCount, def.winLimit, def.lossLimit]
    );
    const stratId = sRows[0].id;

    const { rows: vRows } = await pool.query(
      "INSERT INTO strategy_versions (strategy_id, version_number, name_snapshot, price_units_snapshot, recommended_count, win_limit, loss_limit) VALUES ($1, 1, $2, $3, $4, $5, $6) RETURNING id",
      [stratId, def.name, def.price, def.recCount, def.winLimit, def.lossLimit]
    );
    const versionId = vRows[0].id;

    const valueStrings: string[] = [];
    const valueParams: any[] = [];
    let paramIdx = 1;
    for (let i = 0; i < 37; i++) {
      const nums = generateNumbers(i, def.recCount, stratId);
      valueStrings.push(`($${paramIdx}, $${paramIdx + 1}, $${paramIdx + 2})`);
      valueParams.push(versionId, i, JSON.stringify(nums));
      paramIdx += 3;
    }
    await pool.query(
      `INSERT INTO strategy_rules (strategy_version_id, last_number, recommended_numbers) VALUES ${valueStrings.join(",")}`,
      valueParams
    );
    log(`Created strategy: ${def.name}`);
  }
}

export async function seedDatabase() {
  try {
    const existingStrategies = await db.select().from(strategies).limit(1);
    if (existingStrategies.length > 0) {
      log("Seed data already exists, skipping");
      return;
    }

    log("Seeding database...");

    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length === 0) {
      const adminHash = await bcrypt.hash("Admin123", 10);
      const [admin] = await db.insert(users).values({
        email: "admin@roulette.com",
        passwordHash: adminHash,
        role: "ADMIN",
      }).returning();
      await db.insert(wallets).values({ userId: admin.id, balanceUnits: 0 });

      const demoHash = await bcrypt.hash("Demo123", 10);
      const [demoUser] = await db.insert(users).values({
        email: "demo@roulette.com",
        passwordHash: demoHash,
        role: "CLIENT",
      }).returning();
      await db.insert(wallets).values({ userId: demoUser.id, balanceUnits: 500 });
      await db.insert(unitTopups).values({
        userId: demoUser.id,
        unitsAmount: 500,
        status: "CONFIRMED",
        paymentMethod: "ADMIN",
        createdByAdminId: admin.id,
        confirmedAt: new Date(),
        note: "Welcome bonus",
      });
      log("Created default users");
    }

    const existingSettings = await db.select().from(siteSettings).limit(1);
    if (existingSettings.length === 0) {
      await db.insert(siteSettings).values({});
    }

    await seedStrategiesViaSQL();
    log("Database seeding complete!");
  } catch (err) {
    console.error("Seed error:", err);
  }
}
