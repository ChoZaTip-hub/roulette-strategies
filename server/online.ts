const ONLINE_WINDOW_MS = 60_000;

// Tracks last activity for authenticated users (in-memory).
// Note: This is per-process. If you run multiple server instances,
// you'd want a shared store (Redis) instead.
const lastSeenByUserId = new Map<number, number>();

export function touchOnlineUser(userId: number) {
  lastSeenByUserId.set(userId, Date.now());
}

export function getOnlineUsersCount(windowMs: number = ONLINE_WINDOW_MS) {
  const now = Date.now();
  let count = 0;
  // Use forEach so we don't need Map iterator / downlevelIteration in tsconfig
  lastSeenByUserId.forEach((lastSeen, userId) => {
    if (now - lastSeen <= windowMs) count += 1;
    else lastSeenByUserId.delete(userId);
  });
  return count;
}

export function getOnlineWindowSeconds() {
  return Math.floor(ONLINE_WINDOW_MS / 1000);
}

