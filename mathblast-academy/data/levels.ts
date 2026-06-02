import type { LevelInfo } from "@/lib/types";

const MAX_LEVEL = 50;

/**
 * Title tiers by level range. The level→title mapping gives players a sense
 * of progression from a fresh "Math Rookie" all the way to "MathBlast Legend".
 */
function titleForLevel(level: number): string {
  if (level >= 50) return "MathBlast Legend";
  if (level >= 46) return "MathBlast Master";
  if (level >= 41) return "Function Phenom";
  if (level >= 36) return "Algebra Ace";
  if (level >= 31) return "Factoring Fiend";
  if (level >= 26) return "Polynomial Pro";
  if (level >= 21) return "Slope Specialist";
  if (level >= 16) return "Variable Voyager";
  if (level >= 11) return "Equation Explorer";
  if (level >= 6) return "Number Ninja";
  return "Math Rookie";
}

/**
 * Cumulative XP required to *reach* each level. Level 1 starts at 0 XP and the
 * gap between levels grows so the climb to 50 feels earned.
 */
function buildLevels(): LevelInfo[] {
  const levels: LevelInfo[] = [];
  let cumulative = 0;
  for (let level = 1; level <= MAX_LEVEL; level++) {
    levels.push({
      level,
      xpRequired: Math.round(cumulative),
      title: titleForLevel(level),
    });
    // XP needed to advance to the next level.
    const delta = Math.round(70 + Math.pow(level, 1.55) * 22);
    cumulative += delta;
  }
  return levels;
}

export const LEVELS: LevelInfo[] = buildLevels();

export interface LevelProgress {
  level: number;
  title: string;
  xpIntoLevel: number;
  xpForNextLevel: number; // amount needed to clear the current level (0 if maxed)
  xpToNext: number; // remaining to next level
  pct: number; // 0–100 progress through the current level
  isMax: boolean;
}

/** Convert a cumulative lifetime XP total into rich level/progress info. */
export function getLevelProgress(totalXp: number): LevelProgress {
  let current = LEVELS[0];
  for (const info of LEVELS) {
    if (totalXp >= info.xpRequired) current = info;
    else break;
  }

  const isMax = current.level >= MAX_LEVEL;
  const next = LEVELS[current.level]; // LEVELS is 0-indexed → element at current.level is next level
  const xpForNextLevel = isMax || !next ? 0 : next.xpRequired - current.xpRequired;
  const xpIntoLevel = totalXp - current.xpRequired;
  const xpToNext = isMax || !next ? 0 : Math.max(0, next.xpRequired - totalXp);
  const pct = isMax || xpForNextLevel === 0 ? 100 : Math.min(100, (xpIntoLevel / xpForNextLevel) * 100);

  return {
    level: current.level,
    title: current.title,
    xpIntoLevel,
    xpForNextLevel,
    xpToNext,
    pct,
    isMax,
  };
}

export function levelForXp(totalXp: number): number {
  return getLevelProgress(totalXp).level;
}

export function titleForXp(totalXp: number): string {
  return getLevelProgress(totalXp).title;
}

export { MAX_LEVEL };
