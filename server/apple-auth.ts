import { createRemoteJWKSet, jwtVerify } from "jose";

const APPLE_ISSUER = "https://appleid.apple.com";
const APPLE_JWKS = createRemoteJWKSet(new URL("https://appleid.apple.com/auth/keys"));

export type AppleIdentity = {
  sub: string;
  email: string | null;
  emailVerified: boolean;
};

export function getAppleClientId(): string | null {
  const id = process.env.APPLE_CLIENT_ID?.trim();
  return id || null;
}

export async function verifyAppleIdentityToken(identityToken: string): Promise<AppleIdentity> {
  const clientId = getAppleClientId();
  if (!clientId) throw new Error("Apple sign-in is not configured");

  const { payload } = await jwtVerify(identityToken, APPLE_JWKS, {
    issuer: APPLE_ISSUER,
    audience: clientId,
    clockTolerance: 60,
  });

  const sub = typeof payload.sub === "string" ? payload.sub.trim() : "";
  if (!sub) throw new Error("Invalid Apple token");

  const email =
    typeof payload.email === "string" && payload.email.trim()
      ? payload.email.trim().toLowerCase()
      : null;
  const emailVerified =
    payload.email_verified === true ||
    payload.email_verified === "true";

  return { sub, email, emailVerified };
}
