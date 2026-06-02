import type { Difficulty } from "@/lib/types";
import { getLevelProgress } from "@/data/levels";

/** Base XP awarded for a correct answer, by difficulty. */
export const XP_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 10,
  medium: 25,
  hard: 50,
};

/** Coins awarded for a correct answer, by difficulty. */
export const COINS_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 2,
  medium: 4,
  hard: 8,
};

/** Cost to reveal a hint, in coins. */
export const HINT_COST = 5;

/**
 * Streak multiplier: 3 in a row → 1.5×, 5 → 2×, 10 → 3×.
 * `streak` is the number of consecutive correct answers INCLUDING the current one.
 */
export function streakMultiplier(streak: number): number {
  if (streak >= 10) return 3;
  if (streak >= 5) return 2;
  if (streak >= 3) return 1.5;
  return 1;
}

export function xpForAnswer(difficulty: Difficulty, streak: number): number {
  return Math.round(XP_BY_DIFFICULTY[difficulty] * streakMultiplier(streak));
}

export function coinsForAnswer(difficulty: Difficulty): number {
  return COINS_BY_DIFFICULTY[difficulty];
}

/** Points used for leaderboard scoring within a game (independent of lifetime XP). */
export function scoreForAnswer(difficulty: Difficulty, streak: number, timeBonus = 0): number {
  return xpForAnswer(difficulty, streak) + timeBonus;
}

/** A small speed bonus for answering quickly (used in timed modes). */
export function timeBonus(msTaken: number): number {
  if (msTaken <= 0) return 0;
  const seconds = msTaken / 1000;
  if (seconds < 2) return 15;
  if (seconds < 4) return 10;
  if (seconds < 7) return 5;
  return 0;
}

export { getLevelProgress };

export function didLevelChange(oldXp: number, newXp: number): { leveledUp: boolean; oldLevel: number; newLevel: number; newTitle: string } {
  const before = getLevelProgress(oldXp);
  const after = getLevelProgress(newXp);
  return {
    leveledUp: after.level > before.level,
    oldLevel: before.level,
    newLevel: after.level,
    newTitle: after.title,
  };
}
