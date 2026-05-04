/**
 * Self-check for Mini App initData HMAC validation (no network).
 * Run: npx tsx script/telegram-init-data-selftest.ts
 */
import crypto from "crypto";
import { verifyTelegramWebAppInitData } from "../server/telegram-init-data";

const botToken = "123456789:AAENDUMMY_dummyTOKEN_for_unit_test_only";
const userObj = { id: 42424242, first_name: "Mini", username: "mini_tester" };
const authDate = Math.floor(Date.now() / 1000);
const queryId = "ABCDEFGHIJK";

const pairs: Record<string, string> = {
  auth_date: String(authDate),
  query_id: queryId,
  user: JSON.stringify(userObj),
};
const dataCheckString = Object.keys(pairs)
  .sort()
  .map((k) => `${k}=${pairs[k]}`)
  .join("\n");
const secretKey = crypto.createHmac("sha256", Buffer.from("WebAppData", "utf8")).update(botToken, "utf8").digest();
const hash = crypto.createHmac("sha256", secretKey).update(dataCheckString, "utf8").digest("hex");

const params = new URLSearchParams();
params.set("query_id", queryId);
params.set("user", JSON.stringify(userObj));
params.set("auth_date", String(authDate));
params.set("hash", hash);
const initData = params.toString();

const v = verifyTelegramWebAppInitData(initData, botToken, { maxAgeSeconds: 3600 });
if (v.user.id !== userObj.id) throw new Error("user id mismatch");
if (v.user.username !== userObj.username) throw new Error("username mismatch");

// Tampered hash must fail
let tamperFailed = false;
try {
  verifyTelegramWebAppInitData(initData.replace(/hash=[^&]+/, "hash=deadbeef"), botToken, { maxAgeSeconds: 3600 });
} catch {
  tamperFailed = true;
}
if (!tamperFailed) throw new Error("expected tampered initData to fail");

console.log("telegram-init-data selftest: OK");
