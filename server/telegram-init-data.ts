import crypto from "crypto";

/** Thrown when `initData` fails HMAC or shape checks (see `code` for ops / support). */
export class TelegramInitDataVerifyError extends Error {
  constructor(public readonly code: TelegramInitDataVerifyCode) {
    super(code);
    this.name = "TelegramInitDataVerifyError";
  }
}

/** Works after esbuild minify / duplicate-module edge cases where `instanceof` fails. */
export function isTelegramInitDataVerifyError(e: unknown): e is TelegramInitDataVerifyError {
  if (e instanceof TelegramInitDataVerifyError) return true;
  if (!e || typeof e !== "object") return false;
  const rec = e as Record<string, unknown>;
  return (
    rec.name === "TelegramInitDataVerifyError" &&
    typeof rec.code === "string" &&
    isInitDataVerifyCode(rec.code)
  );
}

export type TelegramInitDataVerifyCode =
  | "missing_bot_token"
  | "missing_hash"
  | "invalid_init_data_hash"
  | "invalid_auth_date"
  | "init_data_expired"
  | "missing_user"
  | "invalid_user_json"
  | "invalid_user_id";

const INIT_DATA_VERIFY_CODES: readonly TelegramInitDataVerifyCode[] = [
  "missing_bot_token",
  "missing_hash",
  "invalid_init_data_hash",
  "invalid_auth_date",
  "init_data_expired",
  "missing_user",
  "invalid_user_json",
  "invalid_user_id",
];

function isInitDataVerifyCode(s: string): s is TelegramInitDataVerifyCode {
  return (INIT_DATA_VERIFY_CODES as readonly string[]).includes(s);
}

/** User-visible (and loggable) hint; keep in English so logs and API stay consistent. */
export function clientMessageForTelegramInitDataError(code: TelegramInitDataVerifyCode): string {
  switch (code) {
    case "invalid_init_data_hash":
      return (
        "Telegram data signature did not match this server. " +
        "Set TELEGRAM_BOT_TOKEN to the API token of the same bot whose Mini App / Main App URL points here (BotFather → API token for that bot only)."
      );
    case "init_data_expired":
      return "Telegram init data is too old. Close the Mini App completely and open it again from the bot.";
    case "missing_hash":
      return "Telegram init data is incomplete (no hash). Open this page only from the bot’s Mini App in Telegram, not in a normal browser tab.";
    case "missing_user":
    case "invalid_user_json":
    case "invalid_user_id":
      return "Telegram init data is malformed. Update Telegram and try again, or open the Mini App from the bot menu.";
    case "invalid_auth_date":
      return "Telegram init data has an invalid auth date. Close and reopen the Mini App.";
    case "missing_bot_token":
      return "Server is missing TELEGRAM_BOT_TOKEN.";
  }
}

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
 *
 * Important: when Telegram sends both `hash` (HMAC for your bot) and `signature` (Ed25519 for
 * third parties), every field except `hash` participates in the bot’s data-check string — including
 * `signature`. See [@tma.js/init-data-node validation](https://github.com/Telegram-Mini-Apps/tma.js/blob/master/packages/init-data-node/src/validation.ts).
 */
export function verifyTelegramWebAppInitData(
  initDataRaw: string,
  botToken: string,
  options: { maxAgeSeconds: number },
): VerifiedWebAppInitData {
  const token = botToken.trim();
  if (!token) throw new TelegramInitDataVerifyError("missing_bot_token");

  const normalized = initDataRaw.trim().startsWith("?")
    ? initDataRaw.trim().slice(1)
    : initDataRaw.trim();
  const params = new URLSearchParams(normalized);
  const hash = params.get("hash");
  if (!hash) throw new TelegramInitDataVerifyError("missing_hash");

  /** Same as Telegram Mini Apps reference impl: all `k=v` lines except `hash`, then sort lines. */
  const lines: string[] = [];
  params.forEach((value, key) => {
    if (key === "hash") return;
    lines.push(`${key}=${value}`);
  });
  lines.sort();
  const dataCheckString = lines.join("\n");

  const secretKey = crypto.createHmac("sha256", Buffer.from("WebAppData", "utf8")).update(token, "utf8").digest();
  const calcHex = (checkString: string) =>
    crypto.createHmac("sha256", secretKey).update(checkString, "utf8").digest("hex");

  let hashOk = timingSafeEqualHex(calcHex(dataCheckString), hash);
  /* Some builds omit `signature` from the HMAC payload; accept that variant if the full string fails. */
  if (!hashOk && lines.some((l) => l.startsWith("signature="))) {
    const legacy = lines.filter((l) => !l.startsWith("signature="));
    legacy.sort();
    hashOk = timingSafeEqualHex(calcHex(legacy.join("\n")), hash);
  }

  if (!hashOk) {
    throw new TelegramInitDataVerifyError("invalid_init_data_hash");
  }

  const authDateRaw = params.get("auth_date");
  const authDate = Number(authDateRaw);
  if (!Number.isFinite(authDate)) throw new TelegramInitDataVerifyError("invalid_auth_date");
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - authDate) > options.maxAgeSeconds) {
    throw new TelegramInitDataVerifyError("init_data_expired");
  }

  const userJson = params.get("user");
  if (!userJson || !userJson.trim()) throw new TelegramInitDataVerifyError("missing_user");
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(userJson) as Record<string, unknown>;
  } catch {
    throw new TelegramInitDataVerifyError("invalid_user_json");
  }
  const rawId = parsed.id;
  let telegramUserId: number;
  if (typeof rawId === "number" && Number.isFinite(rawId)) {
    telegramUserId = rawId;
  } else if (typeof rawId === "string" && /^\d+$/.test(rawId)) {
    telegramUserId = Number(rawId);
  } else {
    throw new TelegramInitDataVerifyError("invalid_user_id");
  }
  if (!Number.isFinite(telegramUserId) || telegramUserId < 1) {
    throw new TelegramInitDataVerifyError("invalid_user_id");
  }

  const user: TelegramInitDataUser = {
    ...(parsed as Omit<TelegramInitDataUser, "id">),
    id: telegramUserId,
  };

  return { authDate, user };
}
