/**
 * One-off: restore the default strategy catalog when `strategies` is empty
 * (e.g. after a DB incident). Safe to run on deploys — skips if any strategy exists.
 *
 *   DATABASE_URL=... npx tsx script/seed-strategies.ts
 *   npm run db:seed-strategies
 */
import "dotenv/config";
import { seedStrategiesIfEmpty } from "../server/seed";

void (async () => {
  try {
    const created = await seedStrategiesIfEmpty();
    console.log(created ? "Done: default strategies were created." : "Skipped: at least one strategy already exists.");
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
