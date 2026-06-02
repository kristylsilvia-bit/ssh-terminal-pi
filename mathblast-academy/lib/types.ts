export type Difficulty = "easy" | "medium" | "hard";

export type QuestionType = "multiple-choice" | "fill-in";

export interface Question {
  id: string;
  topic: string; // topic id, see data/topics.ts
  difficulty: Difficulty;
  question: string;
  choices: string[]; // empty for fill-in questions
  answer: string;
  explanation: string;
  hint: string;
  type?: QuestionType; // defaults to "multiple-choice"
}

export type GameMode = "quick" | "blitz" | "boss" | "daily" | "survival";

export interface PlayerProfile {
  username: string;
  level: number;
  xp: number; // cumulative lifetime XP
  coins: number;
  totalCorrect: number;
  totalPlayed: number; // total questions answered
  streakRecord: number; // best in-game streak ever
  gamesPlayed: number;
  bossWins: number;
  dailyCount: number; // total daily challenges completed
  hintsUsed: number;
  createdAt: number;
}

export interface TopicStat {
  topicId: string;
  correct: number;
  attempted: number;
}

export type StatsMap = Record<string, TopicStat>;

export interface UnlockedAchievement {
  id: string;
  unlockedAt: number;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  score: number;
  mode: string;
  level: number;
  date: number;
  ghost?: boolean;
}

export type AchievementTier = "bronze" | "silver" | "gold" | "legendary";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji
  tier: AchievementTier;
}

export interface Topic {
  id: string;
  name: string;
  short: string;
  icon: string;
  color: string; // tailwind text color class
  accent: string; // hex used for glows / charts
  blurb: string;
}

export interface LevelInfo {
  level: number;
  xpRequired: number; // cumulative XP needed to reach this level
  title: string;
}

/** Result returned after recording a single answer. */
export interface AnswerResult {
  xpGained: number;
  coinsGained: number;
  leveledUp: boolean;
  oldLevel: number;
  newLevel: number;
  newTitle: string;
  unlocked: Achievement[];
}

/** Summary passed when a game ends. */
export interface EndGameSummary {
  mode: GameMode;
  score: number;
  correct: number;
  total: number;
  usedHintThisGame: boolean;
  topicId?: string;
  perfectTopic?: boolean;
  bossWin?: boolean;
  flawlessBoss?: boolean;
  survivalAnswered?: number;
}

/** What the daily challenge stores in localStorage. */
export interface DailyRecord {
  date: string;
  score: number;
  correct: number;
  total: number;
  completedAt: number;
}
