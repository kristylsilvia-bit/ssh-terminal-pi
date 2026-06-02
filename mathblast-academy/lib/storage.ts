import type {
  PlayerProfile,
  StatsMap,
  UnlockedAchievement,
  LeaderboardEntry,
  DailyRecord,
} from "@/lib/types";

export const STORAGE_KEYS = {
  player: "mathblast_player",
  achievements: "mathblast_achievements",
  stats: "mathblast_stats",
  leaderboard: "mathblast_leaderboard",
  sound: "mathblast_sound",
  daily: (date: string) => `mathblast_daily_${date}`,
} as const;

const isBrowser = (): boolean => typeof window !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable — fail silently */
  }
}

function remove(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/* ----------------------------- Player ----------------------------- */

export function getPlayer(): PlayerProfile | null {
  return read<PlayerProfile | null>(STORAGE_KEYS.player, null);
}

export function savePlayer(player: PlayerProfile): void {
  write(STORAGE_KEYS.player, player);
}

export function createNewPlayer(username: string): PlayerProfile {
  return {
    username: username.trim().slice(0, 18) || "Player",
    level: 1,
    xp: 0,
    coins: 25,
    totalCorrect: 0,
    totalPlayed: 0,
    streakRecord: 0,
    gamesPlayed: 0,
    bossWins: 0,
    dailyCount: 0,
    hintsUsed: 0,
    createdAt: Date.now(),
  };
}

/* ----------------------------- Stats ----------------------------- */

export function getStats(): StatsMap {
  return read<StatsMap>(STORAGE_KEYS.stats, {});
}

export function saveStats(stats: StatsMap): void {
  write(STORAGE_KEYS.stats, stats);
}

/* -------------------------- Achievements -------------------------- */

export function getAchievements(): UnlockedAchievement[] {
  return read<UnlockedAchievement[]>(STORAGE_KEYS.achievements, []);
}

export function saveAchievements(list: UnlockedAchievement[]): void {
  write(STORAGE_KEYS.achievements, list);
}

/* -------------------------- Leaderboard --------------------------- */

export function getLeaderboard(): LeaderboardEntry[] {
  return read<LeaderboardEntry[]>(STORAGE_KEYS.leaderboard, []);
}

export function saveLeaderboard(entries: LeaderboardEntry[]): void {
  write(STORAGE_KEYS.leaderboard, entries);
}

/* ----------------------------- Daily ------------------------------ */

export function getDaily(date: string): DailyRecord | null {
  return read<DailyRecord | null>(STORAGE_KEYS.daily(date), null);
}

export function saveDaily(date: string, record: DailyRecord): void {
  write(STORAGE_KEYS.daily(date), record);
}

/* ----------------------------- Sound ------------------------------ */

export function getSoundPref(): boolean {
  return read<boolean>(STORAGE_KEYS.sound, true);
}

export function saveSoundPref(enabled: boolean): void {
  write(STORAGE_KEYS.sound, enabled);
}

/* ----------------------------- Reset ------------------------------ */

export function resetAllProgress(): void {
  remove(STORAGE_KEYS.player);
  remove(STORAGE_KEYS.achievements);
  remove(STORAGE_KEYS.stats);
  remove(STORAGE_KEYS.leaderboard);
  // Daily keys are intentionally left so re-creating a profile cannot farm dailies.
}
