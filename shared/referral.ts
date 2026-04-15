/**
 * Referral tier for the k-th paying referral (1-based), in whole percent points (2, 3, 5, 10).
 */
export function referralTierPercentForIndex(k: number): number {
  if (k >= 50) return 10;
  if (k >= 25) return 5;
  if (k >= 10) return 3;
  return 2;
}

/** Admin-adjustable bonus (percentage points) added to tier; can be negative, clamped at payout. */
export function clampTotalReferralPercent(tierPercent: number, adminBonusPercent: number): number {
  return Math.max(0, Math.min(100, tierPercent + adminBonusPercent));
}

/**
 * Multi-level: share of invitee's *first* top-up to ancestors above the direct referrer.
 * depth=2 → parent of direct referrer, depth=3 → one more up, etc. Values are whole "percent" units (0.75 = 0.75%).
 */
export const INDIRECT_REFERRAL_PERCENT_BY_DEPTH: Record<number, number> = {
  2: 0.75,
  3: 0.4,
  4: 0.2,
};

export const MAX_REFERRAL_UPLINE_DEPTH = 4;

export function indirectPercentForDepth(depth: number): number {
  return INDIRECT_REFERRAL_PERCENT_BY_DEPTH[depth] ?? 0;
}
