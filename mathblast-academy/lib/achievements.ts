import type { GameMode, PlayerProfile, StatsMap } from "@/lib/types";
import { TOPICS } from "@/data/topics";

export interface AnswerEvent {
  correct: boolean;
  /** Consecutive correct answers including this one (0 if this answer was wrong). */
  streak: number;
  timeMs: number;
  /** True when this correct answer followed an earlier miss in the same game. */
  comeback: boolean;
}

export interface EndGameEvent {
  mode: GameMode;
  correct: number;
  total: number;
  usedHintThisGame: boolean;
  topicId?: string;
  perfectTopic?: boolean;
  bossWin?: boolean;
  flawlessBoss?: boolean;
  survivalAnswered?: number;
}

/**
 * Evaluate achievements that can trigger after a single answer.
 * `player`/`stats` must already reflect this answer.
 */
export function evaluateAnswerAchievements(player: PlayerProfile, stats: StatsMap, ev: AnswerEvent): string[] {
  const unlocked: string[] = [];

  if (ev.correct && player.totalCorrect === 1) unlocked.push("first_blood");
  if (ev.streak >= 3) unlocked.push("triple_threat");
  if (ev.streak >= 5) unlocked.push("on_fire");
  if (ev.streak >= 10) unlocked.push("hot_streak");
  if (ev.correct && ev.timeMs > 0 && ev.timeMs < 3000) unlocked.push("speed_demon");
  if (ev.correct && ev.timeMs > 0 && ev.timeMs < 1500) unlocked.push("lightning");
  if (ev.comeback) unlocked.push("comeback_kid");

  if (player.totalCorrect >= 100) unlocked.push("centurion");
  if (player.totalCorrect >= 500) unlocked.push("scholar");
  if (player.coins >= 200) unlocked.push("coin_collector");
  if (player.xp >= 1000) unlocked.push("xp_machine");
  if (player.level >= 10) unlocked.push("level_10");
  if (player.level >= 25) unlocked.push("level_25");
  if (player.level >= 50) unlocked.push("legend");

  const everyTopicHit = TOPICS.every((t) => (stats[t.id]?.correct ?? 0) >= 1);
  if (everyTopicHit) unlocked.push("well_rounded");

  return unlocked;
}

/** Evaluate achievements that can only be known once a game has ended. */
export function evaluateEndGameAchievements(player: PlayerProfile, _stats: StatsMap, ev: EndGameEvent): string[] {
  const unlocked: string[] = ["getting_started"]; // first finished game (filtered if already owned)

  if (ev.total >= 10 && !ev.usedHintThisGame) unlocked.push("no_hints");
  if (ev.mode === "quick" && ev.total >= 10 && ev.correct === ev.total) unlocked.push("perfectionist");
  if (ev.mode === "blitz" && ev.perfectTopic) unlocked.push("topic_master");
  if (ev.bossWin) unlocked.push("boss_slayer");
  if (ev.flawlessBoss) unlocked.push("flawless_boss");

  if (player.dailyCount >= 1) unlocked.push("daily_starter");
  if (player.dailyCount >= 7) unlocked.push("daily_devotion");

  if (ev.mode === "survival" && (ev.survivalAnswered ?? 0) >= 20) unlocked.push("survivor");
  if (ev.mode === "survival" && (ev.survivalAnswered ?? 0) >= 40) unlocked.push("untouchable");

  return unlocked;
}
