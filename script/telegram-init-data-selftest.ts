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

// With Ed25519 `signature` present (Bot API 7.0+): HMAC must include the signature line (only `hash` is omitted).
const pairsWithSig: Record<string, string> = {
  auth_date: String(authDate),
  query_id: queryId + "x",
  signature: "AA",
  user: JSON.stringify(userObj),
};
const lines = Object.keys(pairsWithSig)
  .map((k) => `${k}=${pairsWithSig[k]}`)
  .sort();
const dcs2 = lines.join("\n");
const hash2 = crypto
  .createHmac("sha256", secretKey)
  .update(dcs2, "utf8")
  .digest("hex");
const params2 = new URLSearchParams();
for (const k of Object.keys(pairsWithSig)) params2.set(k, pairsWithSig[k]);
params2.set("hash", hash2);
const v2 = verifyTelegramWebAppInitData(params2.toString(), botToken, { maxAgeSeconds: 3600 });
if (v2.user.id !== userObj.id) throw new Error("with-signature: user id mismatch");

// Legacy: hash computed only over fields except hash AND signature (signature still present in query).
const sigVal = "legacy_sig_payload";
const pairsLegacy: Record<string, string> = {
  auth_date: String(authDate),
  query_id: queryId + "leg",
  signature: sigVal,
  user: JSON.stringify(userObj),
};
const legacyLines = ["auth_date", "query_id", "user"]
  .map((k) => `${k}=${pairsLegacy[k]}`)
  .sort();
const hashLeg = crypto
  .createHmac("sha256", secretKey)
  .update(legacyLines.join("\n"), "utf8")
  .digest("hex");
const paramsLeg = new URLSearchParams();
for (const k of Object.keys(pairsLegacy)) paramsLeg.set(k, pairsLegacy[k]);
paramsLeg.set("hash", hashLeg);
const vLeg = verifyTelegramWebAppInitData(paramsLeg.toString(), botToken, { maxAgeSeconds: 3600 });
if (vLeg.user.id !== userObj.id) throw new Error("legacy dual-hash: user id mismatch");

console.log("telegram-init-data selftest: OK");
