import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import type { User } from "@shared/schema";
import type { IStorage } from "./storage";

export type SocialProvider = "google" | "apple";

export type SocialAuthIdentity = {
  provider: SocialProvider;
  subject: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
};

export type SocialAuthContext = {
  legalOkForNewUser: boolean;
  referralCode?: string;
  invalidReferralMessage: string;
  legalRequiredMessage: string;
};

type LoginUserFn = (req: Request, user: Express.User) => Promise<void>;

export async function performSocialAuthLogin(
  req: Request,
  res: Response,
  next: NextFunction,
  storage: IStorage,
  loginUser: LoginUserFn,
  identity: SocialAuthIdentity,
  ctx: SocialAuthContext,
): Promise<void> {
  const findExisting = async (): Promise<User | undefined> => {
    if (identity.provider === "google") {
      return storage.getUserByGoogleSub(identity.subject);
    }
    return storage.getUserByAppleSub(identity.subject);
  };

  const existing = await findExisting();
  if (existing) {
    if (existing.blockedUntil && new Date(existing.blockedUntil) > new Date()) {
      res.status(403).json({ message: "Account blocked" });
      return;
    }
    const patch: Partial<User> = {
      lastLoginAt: new Date(),
      failedLoginCount: 0,
    };
    if (identity.email && identity.emailVerified && !existing.email) {
      patch.email = identity.email;
      patch.isEmailVerified = true;
    }
    await storage.updateUser(existing.id, patch);
    const fresh = await storage.getUser(existing.id);
    if (!fresh) {
      res.status(500).json({ message: "User not found" });
      return;
    }
    const { passwordHash: _, ...safeUser } = fresh;
    try {
      await loginUser(req, safeUser as Express.User);
    } catch (e) {
      return next(e);
    }
    res.json(safeUser);
    return;
  }

  if (!ctx.legalOkForNewUser) {
    res.status(400).json({ message: ctx.legalRequiredMessage });
    return;
  }

  let referredByUserId: number | null = null;
  const refNorm = (ctx.referralCode ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
  if (refNorm.length === 10) {
    const refUser = await storage.getUserByReferralCode(refNorm);
    if (!refUser) {
      res.status(400).json({ message: ctx.invalidReferralMessage });
      return;
    }
    referredByUserId = refUser.id;
  }

  const passwordHash = await bcrypt.hash(
    `${identity.provider}:${identity.subject}:${crypto.randomBytes(24).toString("hex")}`,
    10,
  );

  const user = await storage.createUser({
    email: identity.emailVerified && identity.email ? identity.email : null,
    phone: null,
    passwordHash,
    role: "CLIENT",
    referredByUserId,
    googleSub: identity.provider === "google" ? identity.subject : null,
    appleSub: identity.provider === "apple" ? identity.subject : null,
  });

  await storage.updateUser(user.id, {
    lastLoginAt: new Date(),
    failedLoginCount: 0,
    ...(identity.emailVerified && identity.email
      ? { email: identity.email, isEmailVerified: true }
      : {}),
  });
  const fresh = await storage.getUser(user.id);
  if (!fresh) {
    res.status(500).json({ message: "User not found" });
    return;
  }
  const { passwordHash: __, ...safeUser } = fresh;
  try {
    await loginUser(req, safeUser as Express.User);
  } catch (e) {
    return next(e);
  }
  res.json(safeUser);
}
