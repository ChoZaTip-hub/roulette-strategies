import type { User } from "@shared/schema";

type AuthUser = Omit<User, "passwordHash">;

/** Second line under email/phone in sidebar / next to logout: Telegram @nick instead of raw CLIENT when linked. */
export function userSidebarFootnote(
  user: AuthUser,
  telegramLoginById: (id: string) => string,
): string {
  if (user.role === "ADMIN") return "ADMIN";
  const un = user.telegramUsername?.trim();
  if (un) return `@${un}`;
  const tid = user.telegramUserId?.trim();
  if (tid) return telegramLoginById(tid);
  return user.role;
}
