import crypto from "crypto";

/** Parsed `user` object from Telegram.WebApp.initData (subset). */
export type TelegramInitDataUser = {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
  language_code?: string;
  is_premium?: boolean;
};

export type VerifiedWebAppInitData = {
  authDate: number;
  user: TelegramInitDataUser;
};

function timingSafeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(String(a).trim().toLowerCase(), "hex");
  const bb = Buffer.from(String(b).trim().toLowerCase(), "hex");
  if (ab.length !== bb.length || ab.length === 0) return false;
  return crypto.timingSafeEqual(ab, bb);
}

/**
 * Validates Telegram Mini App `Telegram.WebApp.initData` per
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 * (HMAC-SHA-256 with secret_key = HMAC_SHA256(key="WebAppData", message=bot_token)).
 */
export function verifyTelegramWebAppInitData(
  initDataRaw: string,
  botToken: string,
  options: { maxAgeSeconds: number },
): VerifiedWebAppInitData {
  const token = botToken.trim();
  if (!token) throw new Error("missing_bot_token");

  const normalized = initDataRaw.trim().startsWith("?")
    ? initDataRaw.trim().slice(1)
    : initDataRaw.trim();
  const params = new URLSearchParams(normalized);
  const hash = params.get("hash");
  if (!hash) throw new Error("missing_hash");

  const pairs: [string, string][] = [];
  params.forEach((value, key) => {
    if (key === "hash" || key === "signature") return;
    pairs.push([key, value]);
  });
  pairs.sort((a, b) => a[0].localeCompare(b[0]));
  const dataCheckString = pairs.map(([k, v]) => `${k}=${v}`).join("\n");

  const secretKey = crypto.createHmac("sha256", Buffer.from("WebAppData", "utf8")).update(token, "utf8").digest();
  const calculatedHex = crypto.createHmac("sha256", secretKey).update(dataCheckString, "utf8").digest("hex");
  if (!timingSafeEqualHex(calculatedHex, hash)) {
    throw new Error("invalid_init_data_hash");
  }

  const authDateRaw = params.get("auth_date");
  const authDate = Number(authDateRaw);
  if (!Number.isFinite(authDate)) throw new Error("invalid_auth_date");
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - authDate) > options.maxAgeSeconds) {
    throw new Error("init_data_expired");
  }

  const userJson = params.get("user");
  if (!userJson || !userJson.trim()) throw new Error("missing_user");
  let user: TelegramInitDataUser;
  try {
    user = JSON.parse(userJson) as TelegramInitDataUser;
  } catch {
    throw new Error("invalid_user_json");
  }
  if (!user || typeof user.id !== "number" || !Number.isFinite(user.id) || user.id < 1) {
    throw new Error("invalid_user_id");
  }

  return { authDate, user };
}
