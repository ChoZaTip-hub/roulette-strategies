/** Fields used to show email / phone / Telegram in admin lists. */
export type AdminUserContactFields = {
  email?: string | null;
  phone?: string | null;
  telegramUsername?: string | null;
  telegramUserId?: string | null;
};

/** Primary contact line for admin tables (email → phone → @telegram → Telegram id). */
export function formatAdminUserContactPrimary(
  u: AdminUserContactFields,
  telegramLoginById: (id: string) => string,
  fallback = "—",
): string {
  const e = u.email?.trim();
  if (e) return e;
  const p = u.phone?.trim();
  if (p) return p;
  const un = u.telegramUsername?.trim();
  if (un) return un.startsWith("@") ? un : `@${un}`;
  const tid = u.telegramUserId?.trim();
  if (tid) return telegramLoginById(tid);
  return fallback;
}
