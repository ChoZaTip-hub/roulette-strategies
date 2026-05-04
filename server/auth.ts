import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import bcrypt from "bcryptjs";
import type { Express, Request } from "express";
import { storage } from "./storage";
import type { User } from "@shared/schema";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./db";
import { touchOnlineUser } from "./online";

declare global {
  namespace Express {
    interface User {
      id: number;
      email: string | null;
      phone: string | null;
      role: "ADMIN" | "CLIENT";
      isEmailVerified: boolean;
      createdAt: Date;
      lastLoginAt: Date | null;
      failedLoginCount: number;
      blockedUntil: Date | null;
      telegramUserId?: string | null;
      telegramUsername?: string | null;
    }
  }
}

function normalizePhone(input: string): string {
  const trimmed = input.trim();
  return trimmed.replace(/[^\d]/g, "");
}

export function setupAuth(app: Express) {
  const PgStore = connectPgSimple(session);

  app.use(
    session({
      store: new PgStore({
        pool,
        createTableIfMissing: true,
      }),
      // Production: SESSION_SECRET is enforced at server boot. Dev-only fallback for local `npm run dev`.
      secret:
        process.env.SESSION_SECRET?.trim() || "roulette-dev-session-insecure-not-for-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
        // HTTPS only: set COOKIE_SECURE=true in production (e.g. Render) so the session cookie is not sent over plain HTTP.
        secure: process.env.COOKIE_SECURE === "true",
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      { usernameField: "identifier" },
      async (identifier, password, done) => {
        try {
          const trimmed = identifier.trim();
          const isEmail = trimmed.includes("@");

          const user = isEmail
            ? await storage.getUserByEmail(trimmed.toLowerCase())
            : await storage.getUserByPhone(normalizePhone(trimmed));

          if (!user) return done(null, false, { message: "Invalid email or password" });
          if (user.blockedUntil && new Date(user.blockedUntil) > new Date()) {
            return done(null, false, { message: "Account blocked" });
          }

          const valid = await bcrypt.compare(password, user.passwordHash);
          if (!valid) {
            await storage.updateUser(user.id, {
              failedLoginCount: user.failedLoginCount + 1,
            });
            return done(null, false, { message: "Invalid email or password" });
          }

          await storage.updateUser(user.id, {
            lastLoginAt: new Date(),
            failedLoginCount: 0,
          });

          const { passwordHash, ...safeUser } = user;
          return done(null, safeUser as Express.User);
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) return done(null, false);
      const { passwordHash, ...safeUser } = user;
      done(null, safeUser as Express.User);
    } catch (err) {
      done(err);
    }
  });
}

export function requireAuth(req: Request, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  if (req.user?.id) touchOnlineUser(req.user.id);
  next();
}

export function requireAdmin(req: Request, res: any, next: any) {
  if (!req.isAuthenticated() || req.user?.role !== "ADMIN") {
    return res.status(403).json({ message: "Admin access required" });
  }
  if (req.user?.id) touchOnlineUser(req.user.id);
  next();
}
