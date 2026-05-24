import { getBetSize, normalizeRouletteRecommendedNumbers } from "@shared/schema";

/** In-memory slice of session fields that advance each input round (mirrors POST /api/sessions/input). */
export type MutableRoundState = {
  balanceChips: number;
  stepIndex: number;
  winsCount: number;
  fifteenLadderStep: number;
  fifteenBetMultiplier: number;
  fifteenConsecutiveMisses: number;
  fifteenAwaitingFirstWin: boolean;
};

export function initialMutableRoundState(fifteenMode: boolean): MutableRoundState {
  return {
    balanceChips: 0,
    stepIndex: 0,
    winsCount: 0,
    fifteenLadderStep: 1,
    fifteenBetMultiplier: 1,
    fifteenConsecutiveMisses: 0,
    fifteenAwaitingFirstWin: fifteenMode,
  };
}

/**
 * Applies one roulette result to `state`, same rules as `POST /api/sessions/input`.
 * `previousRecommended` is the bet layout for this spin (from session / prior step).
 */
export function applyOneInputRound(
  state: MutableRoundState,
  fifteenMode: boolean,
  previousRecommended: number[],
  inputNumber: number,
  /** Coerced recommended count for the active strategy version (same as play / input route). */
  recCap: number,
): { next: MutableRoundState; isWin: boolean; betSize: number } {
  const isWin = previousRecommended.length > 0 && previousRecommended.includes(inputNumber);

  let newBalance = state.balanceChips;
  let newStepIndex = state.stepIndex;
  let newWinsCount = state.winsCount;
  let newFifteenLadder = state.fifteenLadderStep ?? 1;
  let newFifteenMult = state.fifteenBetMultiplier ?? 1;
  let newFifteenMisses = state.fifteenConsecutiveMisses ?? 0;
  let newFifteenAwaiting = state.fifteenAwaitingFirstWin ?? true;
  let betSize: number;

  if (fifteenMode) {
    const betPerNumber = Math.max(1, newFifteenLadder) * Math.max(1, newFifteenMult);
    betSize = betPerNumber;

    if (previousRecommended.length > 0) {
      const totalStake = betPerNumber * 15;
      if (isWin) {
        newBalance += betPerNumber * 36 - totalStake;
        newFifteenMisses = 0;
        if (newFifteenAwaiting) {
          newFifteenAwaiting = false;
        } else {
          newFifteenLadder = Math.min(10, newFifteenLadder + 1);
        }
        newWinsCount += 1;
      } else {
        newBalance -= totalStake;
        newFifteenLadder = 1;
        newFifteenAwaiting = true;
        newFifteenMisses += 1;
        if (newFifteenMisses >= 10) {
          newFifteenMult *= 2;
          newFifteenMisses = 0;
        }
      }
    }
    newStepIndex = 0;
  } else {
    betSize = getBetSize(state.stepIndex + 1, recCap);

    if (previousRecommended.length > 0) {
      const totalStake = betSize * previousRecommended.length;
      if (isWin) {
        newBalance += betSize * 36 - totalStake;
        newStepIndex = 0;
        newWinsCount += 1;
      } else {
        newBalance -= totalStake;
        newStepIndex = state.stepIndex + 1;
      }
    }
  }

  return {
    next: {
      balanceChips: newBalance,
      stepIndex: newStepIndex,
      winsCount: newWinsCount,
      fifteenLadderStep: newFifteenLadder,
      fifteenBetMultiplier: newFifteenMult,
      fifteenConsecutiveMisses: newFifteenMisses,
      fifteenAwaitingFirstWin: newFifteenAwaiting,
    },
    isWin,
    betSize,
  };
}

export type StepReplayInput = {
  inputNumber: number;
  recommendedNumbers: number[];
  previousRecommendedNumbers?: number[] | null;
};

/** Rebuild session progression from stored steps (undo / consistency checks). */
export function replaySessionStateFromSteps(
  steps: StepReplayInput[],
  fifteenMode: boolean,
  recCap: number,
): MutableRoundState {
  let state = initialMutableRoundState(fifteenMode);
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i]!;
    const prevRaw =
      st.previousRecommendedNumbers != null
        ? st.previousRecommendedNumbers
        : i === 0
          ? []
          : steps[i - 1]!.recommendedNumbers;
    const prevRec = normalizeRouletteRecommendedNumbers(prevRaw, recCap);
    state = applyOneInputRound(state, fifteenMode, prevRec, st.inputNumber, recCap).next;
  }
  return state;
}
