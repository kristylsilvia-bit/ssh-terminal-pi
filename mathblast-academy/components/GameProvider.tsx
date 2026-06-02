"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  Achievement,
  AnswerResult,
  DailyRecord,
  Difficulty,
  EndGameSummary,
  LeaderboardEntry,
  PlayerProfile,
  StatsMap,
  UnlockedAchievement,
} from "@/lib/types";
import {
  createNewPlayer,
  getAchievements,
  getLeaderboard,
  getPlayer,
  getSoundPref,
  getStats,
  saveAchievements,
  saveDaily,
  saveLeaderboard,
  savePlayer,
  saveSoundPref,
  saveStats,
  resetAllProgress,
} from "@/lib/storage";
import { coinsForAnswer, didLevelChange, getLevelProgress, HINT_COST, xpForAnswer } from "@/lib/game";
import {
  evaluateAnswerAchievements,
  evaluateEndGameAchievements,
  type AnswerEvent,
} from "@/lib/achievements";
import { ACHIEVEMENT_MAP } from "@/data/achievements";
import { dateKey } from "@/lib/daily";
import { sound } from "@/lib/sound";

interface RecordAnswerInput {
  correct: boolean;
  difficulty: Difficulty;
  topicId: string;
  /** Consecutive correct answers including this one (0 if wrong). */
  streak: number;
  timeMs: number;
  comeback: boolean;
}

interface FinishGameResult {
  unlocked: Achievement[];
  isHighScore: boolean;
  rank: number;
}

interface GameContextValue {
  hydrated: boolean;
  player: PlayerProfile | null;
  stats: StatsMap;
  achievements: UnlockedAchievement[];
  unlockedIds: Set<string>;
  leaderboard: LeaderboardEntry[];
  soundEnabled: boolean;
  createPlayer: (username: string) => void;
  recordAnswer: (input: RecordAnswerInput) => AnswerResult;
  finishGame: (summary: EndGameSummary) => FinishGameResult;
  spendHint: () => boolean;
  toggleSound: () => void;
  resetProgress: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

const GHOST_NAMES: { username: string; score: number; level: number; mode: string }[] = [
  { username: "SlopeSensei", score: 720, level: 22, mode: "survival" },
  { username: "RadicalRay", score: 610, level: 18, mode: "boss" },
  { username: "PixelPythagoras", score: 540, level: 14, mode: "quick" },
  { username: "QuadHatton", score: 455, level: 11, mode: "blitz" },
  { username: "FOIL_Fiona", score: 380, level: 9, mode: "daily" },
];

function buildGhosts(): LeaderboardEntry[] {
  const now = Date.now();
  return GHOST_NAMES.map((g, i) => ({
    id: `ghost-${i}`,
    username: g.username,
    score: g.score,
    mode: g.mode,
    level: g.level,
    date: now - (i + 1) * 86_400_000,
    ghost: true,
  }));
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [stats, setStats] = useState<StatsMap>({});
  const [achievements, setAchievements] = useState<UnlockedAchievement[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Refs mirror state so sequential actions never read stale values.
  const playerRef = useRef<PlayerProfile | null>(null);
  const statsRef = useRef<StatsMap>({});
  const achievementsRef = useRef<UnlockedAchievement[]>([]);
  const leaderboardRef = useRef<LeaderboardEntry[]>([]);

  useEffect(() => {
    const p = getPlayer();
    const s = getStats();
    const a = getAchievements();
    let lb = getLeaderboard();
    const snd = getSoundPref();

    if (lb.length === 0) {
      lb = buildGhosts();
      saveLeaderboard(lb);
    }

    playerRef.current = p;
    statsRef.current = s;
    achievementsRef.current = a;
    leaderboardRef.current = lb;

    setPlayer(p);
    setStats(s);
    setAchievements(a);
    setLeaderboard(lb);
    setSoundEnabled(snd);
    sound.setEnabled(snd);
    setHydrated(true);
  }, []);

  const createPlayer = useCallback((username: string) => {
    const p = createNewPlayer(username);
    playerRef.current = p;
    setPlayer(p);
    savePlayer(p);
    sound.unlock();
  }, []);

  /** Unlock any of `ids` not already owned; returns the freshly-unlocked Achievements. */
  const unlockMany = useCallback((ids: string[]): Achievement[] => {
    if (ids.length === 0) return [];
    const owned = new Set(achievementsRef.current.map((a) => a.id));
    const fresh = Array.from(new Set(ids)).filter((id) => !owned.has(id) && ACHIEVEMENT_MAP[id]);
    if (fresh.length === 0) return [];
    const now = Date.now();
    const next = [...achievementsRef.current, ...fresh.map((id) => ({ id, unlockedAt: now }))];
    achievementsRef.current = next;
    setAchievements(next);
    saveAchievements(next);
    return fresh.map((id) => ACHIEVEMENT_MAP[id]);
  }, []);

  const recordAnswer = useCallback(
    (input: RecordAnswerInput): AnswerResult => {
      const base = playerRef.current ?? createNewPlayer("Player");
      const oldXp = base.xp;

      const xpGained = input.correct ? xpForAnswer(input.difficulty, input.streak) : 0;
      const coinsGained = input.correct ? coinsForAnswer(input.difficulty) : 0;

      const updated: PlayerProfile = {
        ...base,
        xp: base.xp + xpGained,
        coins: base.coins + coinsGained,
        totalPlayed: base.totalPlayed + 1,
        totalCorrect: base.totalCorrect + (input.correct ? 1 : 0),
        streakRecord: Math.max(base.streakRecord, input.streak),
      };
      updated.level = getLevelProgress(updated.xp).level;

      // Per-topic stats.
      const prevTopic = statsRef.current[input.topicId] ?? {
        topicId: input.topicId,
        correct: 0,
        attempted: 0,
      };
      const nextStats: StatsMap = {
        ...statsRef.current,
        [input.topicId]: {
          topicId: input.topicId,
          correct: prevTopic.correct + (input.correct ? 1 : 0),
          attempted: prevTopic.attempted + 1,
        },
      };

      playerRef.current = updated;
      statsRef.current = nextStats;
      setPlayer(updated);
      setStats(nextStats);
      savePlayer(updated);
      saveStats(nextStats);

      const change = didLevelChange(oldXp, updated.xp);

      const ev: AnswerEvent = {
        correct: input.correct,
        streak: input.streak,
        timeMs: input.timeMs,
        comeback: input.comeback,
      };
      const unlocked = unlockMany(evaluateAnswerAchievements(updated, nextStats, ev));

      // Audio feedback.
      if (input.correct) {
        if (change.leveledUp) sound.levelUp();
        else sound.correct();
      } else {
        sound.wrong();
      }

      return {
        xpGained,
        coinsGained,
        leveledUp: change.leveledUp,
        oldLevel: change.oldLevel,
        newLevel: change.newLevel,
        newTitle: change.newTitle,
        unlocked,
      };
    },
    [unlockMany]
  );

  const finishGame = useCallback(
    (summary: EndGameSummary): FinishGameResult => {
      const base = playerRef.current ?? createNewPlayer("Player");
      const isDaily = summary.mode === "daily";

      const updated: PlayerProfile = {
        ...base,
        gamesPlayed: base.gamesPlayed + 1,
        bossWins: base.bossWins + (summary.bossWin ? 1 : 0),
        dailyCount: base.dailyCount + (isDaily ? 1 : 0),
      };
      playerRef.current = updated;
      setPlayer(updated);
      savePlayer(updated);

      // Leaderboard entry.
      const entry: LeaderboardEntry = {
        id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        username: updated.username,
        score: summary.score,
        mode: summary.mode,
        level: updated.level,
        date: Date.now(),
      };
      const nextLb = [...leaderboardRef.current, entry].sort((a, b) => b.score - a.score).slice(0, 50);
      leaderboardRef.current = nextLb;
      setLeaderboard(nextLb);
      saveLeaderboard(nextLb);
      const rank = nextLb.findIndex((e) => e.id === entry.id) + 1;
      const isHighScore = rank > 0 && rank <= 3;

      if (isDaily) {
        const record: DailyRecord = {
          date: dateKey(),
          score: summary.score,
          correct: summary.correct,
          total: summary.total,
          completedAt: Date.now(),
        };
        saveDaily(dateKey(), record);
      }

      const unlocked = unlockMany(evaluateEndGameAchievements(updated, statsRef.current, summary));

      return { unlocked, isHighScore, rank };
    },
    [unlockMany]
  );

  const spendHint = useCallback((): boolean => {
    const base = playerRef.current;
    if (!base || base.coins < HINT_COST) return false;
    const updated: PlayerProfile = {
      ...base,
      coins: base.coins - HINT_COST,
      hintsUsed: base.hintsUsed + 1,
    };
    playerRef.current = updated;
    setPlayer(updated);
    savePlayer(updated);
    return true;
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      sound.setEnabled(next);
      saveSoundPref(next);
      if (next) sound.click();
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    resetAllProgress();
    const ghosts = buildGhosts();
    saveLeaderboard(ghosts);
    playerRef.current = null;
    statsRef.current = {};
    achievementsRef.current = [];
    leaderboardRef.current = ghosts;
    setPlayer(null);
    setStats({});
    setAchievements([]);
    setLeaderboard(ghosts);
  }, []);

  const unlockedIds = useMemo(() => new Set(achievements.map((a) => a.id)), [achievements]);

  const value = useMemo<GameContextValue>(
    () => ({
      hydrated,
      player,
      stats,
      achievements,
      unlockedIds,
      leaderboard,
      soundEnabled,
      createPlayer,
      recordAnswer,
      finishGame,
      spendHint,
      toggleSound,
      resetProgress,
    }),
    [hydrated, player, stats, achievements, unlockedIds, leaderboard, soundEnabled, createPlayer, recordAnswer, finishGame, spendHint, toggleSound, resetProgress]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within a GameProvider");
  return ctx;
}
