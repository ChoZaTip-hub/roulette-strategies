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
  welcomeBonusCode?: string;
  invalidReferralMessage: string;
  invalidWelcomeBonusMessage: string;
  legalRequiredMessage: string;
};

type LoginUserFn = (req: Request, user: Express.User) => Promise<void>;

function providerSubField(
  provider: SocialProvider,
): "googleSub" | "appleSub" {
  return provider === "google" ? "googleSub" : "appleSub";
}

function conflictingProviderSub(user: User, identity: SocialAuthIdentity): boolean {
  const field = providerSubField(identity.provider);
  const existing = user[field];
  return Boolean(existing && existing !== identity.subject);
}

async function loginExistingUser(
  req: Request,
  res: Response,
  next: NextFunction,
  storage: IStorage,
  loginUser: LoginUserFn,
  userId: number,
  patch: Partial<User>,
  isNewRegistration = false,
): Promise<void> {
  await storage.updateUser(userId, patch);
  const fresh = await storage.getUser(userId);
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
  res.json(isNewRegistration ? { ...safeUser, isNewRegistration: true } : safeUser);
}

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
    await loginExistingUser(req, res, next, storage, loginUser, existing.id, patch);
    return;
  }

  if (identity.emailVerified && identity.email) {
    const byEmail = await storage.getUserByEmail(identity.email);
    if (byEmail) {
      if (byEmail.blockedUntil && new Date(byEmail.blockedUntil) > new Date()) {
        res.status(403).json({ message: "Account blocked" });
        return;
      }
      if (conflictingProviderSub(byEmail, identity)) {
        res.status(409).json({
          message:
            "This email is already linked to a different sign-in method. Sign in with email/password or the original provider.",
        });
        return;
      }
      const subField = providerSubField(identity.provider);
      const linkPatch: Partial<User> = {
        lastLoginAt: new Date(),
        failedLoginCount: 0,
        [subField]: identity.subject,
      };
      if (!byEmail.isEmailVerified) {
        linkPatch.isEmailVerified = true;
      }
      await loginExistingUser(req, res, next, storage, loginUser, byEmail.id, linkPatch);
      return;
    }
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

  try {
    const user = await storage.createUser({
      email: identity.emailVerified && identity.email ? identity.email : null,
      phone: null,
      passwordHash,
      role: "CLIENT",
      referredByUserId,
      googleSub: identity.provider === "google" ? identity.subject : null,
      appleSub: identity.provider === "apple" ? identity.subject : null,
    });

    if (ctx.welcomeBonusCode) {
      const redeemed = await storage.redeemWelcomeBonusCode(ctx.welcomeBonusCode, user.id);
      if (!redeemed) {
        try {
          await storage.deleteUser(user.id, { skipRegistrationBlock: true });
        } catch {
          /* ignore */
        }
        res.status(400).json({ message: ctx.invalidWelcomeBonusMessage });
        return;
      }
    }

    await loginExistingUser(
      req,
      res,
      next,
      storage,
      loginUser,
      user.id,
      {
        lastLoginAt: new Date(),
        failedLoginCount: 0,
        ...(identity.emailVerified && identity.email
          ? { email: identity.email, isEmailVerified: true }
          : {}),
      },
      true,
    );
  } catch (err: unknown) {
    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as { code: unknown }).code)
        : "";
    if (code === "23505" && identity.email) {
      const byEmail = await storage.getUserByEmail(identity.email);
      if (byEmail && !conflictingProviderSub(byEmail, identity)) {
        const subField = providerSubField(identity.provider);
        await loginExistingUser(req, res, next, storage, loginUser, byEmail.id, {
          lastLoginAt: new Date(),
          failedLoginCount: 0,
          [subField]: identity.subject,
          isEmailVerified: true,
        });
        return;
      }
      res.status(409).json({
        message:
          "An account with this email already exists. Sign in with email and password, then link Google from account settings (coming soon).",
      });
      return;
    }
    throw err;
  }
}
