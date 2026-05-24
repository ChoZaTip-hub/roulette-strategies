import type { QueryClient } from "@tanstack/react-query";
import type { GameSession, GameStep } from "@shared/schema";

/** Same shape as GET /api/sessions/active. */
export type ActiveSessionPayload = GameSession & {
  strategyName: string;
  strategyDescription: string;
  steps: GameStep[];
  recommendedNumbers: number[];
  recommendedCount?: number;
  strategyPurchaseId?: number | null;
};

export type SessionInputResponse = {
  step: GameStep;
  isWin: boolean;
  newBalance: number;
  sessionEnded: boolean;
  status: string;
  endedByChipCap?: boolean;
  recommendedNumbers: number[];
  betSize: number;
  /** Full session after the move; null when the session ended. */
  session?: ActiveSessionPayload | null;
};

/** Apply POST /api/sessions/input payload to React Query (skips extra GET /active). */
export function applySessionInputToCache(
  queryClient: QueryClient,
  language: string,
  data: SessionInputResponse,
): boolean {
  if (data.session !== undefined) {
    queryClient.setQueryData(["/api/sessions/active", language], data.session);
    return true;
  }
  return false;
}
