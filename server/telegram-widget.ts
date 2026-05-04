import crypto from "crypto";

/** Numeric `bot_id` for oauth.telegram.org (part of the token before `:`). */
export function telegramBotNumericIdFromToken(token: string): string | null {
  const t = token.trim();
  const i = t.indexOf(":");
  if (i < 1) return null;
  const id = t.slice(0, i);
  return /^\d+$/.test(id) ? id : null;
}

/** Fields Telegram may send for the Login Widget (hash excluded from check string). */
export type TelegramWidgetAuthPayload = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
};

/** Minimal identity after verifying widget hash or OIDC `id_token`. */
export type TelegramAuthIdentity = {
  id: number;
  username?: string | null;
};

function timingSafeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(String(a).trim(), "hex");
  const bb = Buffer.from(String(b).trim(), "hex");
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

/**
 * Verifies Telegram Login Widget payload per
 * https://core.telegram.org/widgets/login#checking-authorization
 */
export function verifyTelegramWidgetAuth(payload: TelegramWidgetAuthPayload, botToken: string): boolean {
  const token = botToken.trim();
  if (!token || !payload.hash) return false;

  const authDate = Number(payload.auth_date);
  if (!Number.isFinite(authDate)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - authDate) > 86400) return false;

  const entries: Record<string, string> = {};
  entries.id = String(payload.id);
  if (payload.first_name !== undefined) entries.first_name = String(payload.first_name);
  if (payload.last_name !== undefined) entries.last_name = String(payload.last_name);
  if (payload.username !== undefined) entries.username = String(payload.username);
  if (payload.photo_url !== undefined) entries.photo_url = String(payload.photo_url);
  entries.auth_date = String(payload.auth_date);

  const dataCheckString = Object.keys(entries)
    .sort()
    .map((k) => `${k}=${entries[k]}`)
    .join("\n");

  const secretKey = crypto.createHash("sha256").update(token, "utf8").digest();
  const hmac = crypto.createHmac("sha256", secretKey).update(dataCheckString, "utf8").digest("hex");
  return timingSafeEqualHex(hmac, payload.hash);
}
