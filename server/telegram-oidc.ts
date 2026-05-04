import { createRemoteJWKSet, jwtVerify } from "jose";

const TELEGRAM_ISSUER = "https://oauth.telegram.org";
const JWKS = createRemoteJWKSet(new URL("https://oauth.telegram.org/.well-known/jwks.json"));

export type TelegramOidcIdentity = {
  telegramUserId: number;
  username: string | null;
};

/**
 * Verifies Telegram Web Login OIDC `id_token` (post_message flow from telegram-login.js).
 * @param expectedAudience — numeric bot id string (matches JWT `aud` from BotFather Web Login).
 */
export async function verifyTelegramOidcIdToken(
  idToken: string,
  expectedAudience: string,
): Promise<TelegramOidcIdentity> {
  const aud = expectedAudience.trim();
  if (!aud) throw new Error("missing audience");

  const { payload } = await jwtVerify(idToken, JWKS, {
    issuer: TELEGRAM_ISSUER,
    audience: aud,
    clockTolerance: 60,
  });

  const rawId = payload.id ?? payload.sub;
  let telegramUserId: number;
  if (typeof rawId === "number" && Number.isFinite(rawId)) {
    telegramUserId = Math.trunc(rawId);
  } else if (typeof rawId === "string" && /^\d+$/.test(rawId.trim())) {
    telegramUserId = parseInt(rawId.trim(), 10);
  } else {
    throw new Error("invalid id in token");
  }
  if (!Number.isFinite(telegramUserId) || telegramUserId < 1) {
    throw new Error("invalid id in token");
  }

  const un =
    typeof payload.preferred_username === "string" && payload.preferred_username.trim()
      ? payload.preferred_username.trim()
      : null;

  return { telegramUserId, username: un };
}
