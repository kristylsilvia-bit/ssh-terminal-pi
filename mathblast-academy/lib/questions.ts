import type { Difficulty, Question } from "@/lib/types";
import { QUESTIONS, QUESTIONS_BY_TOPIC } from "@/data/questions";

/** Fisher–Yates shuffle (non-deterministic). */
export function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Shuffle the answer choices of a question (returns a new question). */
export function withShuffledChoices(q: Question): Question {
  if (q.type === "fill-in") return q;
  return { ...q, choices: shuffle(q.choices) };
}

export function getRandomQuestions(count: number): Question[] {
  return shuffle(QUESTIONS).slice(0, count).map(withShuffledChoices);
}

export function getTopicQuestions(topicId: string, count: number): Question[] {
  const pool = QUESTIONS_BY_TOPIC[topicId] ?? [];
  return shuffle(pool).slice(0, count).map(withShuffledChoices);
}

const DIFFICULTY_ORDER: Difficulty[] = ["easy", "easy", "medium", "hard", "hard"];

/**
 * Boss Battle: 5 questions of increasing difficulty. Picks one question at each
 * target difficulty (falling back to any difficulty if a tier runs dry).
 */
export function getBossQuestions(): Question[] {
  const used = new Set<string>();
  const picks: Question[] = [];

  for (const diff of DIFFICULTY_ORDER) {
    const pool = QUESTIONS.filter((q) => q.difficulty === diff && !used.has(q.id));
    const fallback = QUESTIONS.filter((q) => !used.has(q.id));
    const source = pool.length > 0 ? pool : fallback;
    const choice = source[Math.floor(Math.random() * source.length)];
    if (choice) {
      used.add(choice.id);
      picks.push(withShuffledChoices(choice));
    }
  }
  return picks;
}

/** Survival mode: an endless, lazily-extended, shuffled queue. */
export function getSurvivalQueue(size = 60): Question[] {
  // Repeat-shuffle the bank so long runs do not exhaust questions.
  let out: Question[] = [];
  while (out.length < size) out = out.concat(shuffle(QUESTIONS));
  return out.slice(0, size).map(withShuffledChoices);
}

export function difficultyMeta(d: Difficulty): { label: string; color: string } {
  switch (d) {
    case "easy":
      return { label: "Easy", color: "text-neon-lime" };
    case "medium":
      return { label: "Medium", color: "text-neon-yellow" };
    case "hard":
      return { label: "Hard", color: "text-neon-pink" };
  }
}
