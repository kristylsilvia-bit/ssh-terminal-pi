import type { Achievement } from "@/lib/types";

/**
 * 25 achievements. IDs are referenced by the achievement-evaluation logic in
 * lib/achievements.ts — keep them in sync.
 */
export const ACHIEVEMENTS: Achievement[] = [
  { id: "first_blood", name: "First Blood", description: "Answer your very first question correctly.", icon: "🩸", tier: "bronze" },
  { id: "getting_started", name: "Getting Started", description: "Finish your first game in any mode.", icon: "🎮", tier: "bronze" },
  { id: "triple_threat", name: "Triple Threat", description: "Get 3 correct answers in a row.", icon: "🔥", tier: "bronze" },
  { id: "on_fire", name: "On Fire", description: "Get 5 correct answers in a row.", icon: "🔥", tier: "silver" },
  { id: "hot_streak", name: "Hot Streak", description: "Get 10 correct answers in a row.", icon: "🌋", tier: "gold" },
  { id: "speed_demon", name: "Speed Demon", description: "Answer a question correctly in under 3 seconds.", icon: "⚡", tier: "silver" },
  { id: "lightning", name: "Lightning Reflexes", description: "Answer correctly in under 1.5 seconds.", icon: "🏎️", tier: "gold" },
  { id: "comeback_kid", name: "Comeback Kid", description: "Miss a question, then bounce back with a correct one.", icon: "💪", tier: "bronze" },
  { id: "no_hints", name: "No Hints Needed", description: "Finish a 10-question game without using a single hint.", icon: "🧠", tier: "silver" },
  { id: "perfectionist", name: "Perfectionist", description: "Score a perfect 10/10 in Quick Play.", icon: "💯", tier: "gold" },
  { id: "topic_master", name: "Topic Master", description: "Get 100% on a Topic Blitz.", icon: "📚", tier: "gold" },
  { id: "boss_slayer", name: "Boss Slayer", description: "Win a Boss Battle.", icon: "👹", tier: "silver" },
  { id: "flawless_boss", name: "Flawless Victory", description: "Win a Boss Battle without losing a life.", icon: "🛡️", tier: "legendary" },
  { id: "daily_starter", name: "Daily Dabbler", description: "Complete your first Daily Challenge.", icon: "📅", tier: "bronze" },
  { id: "daily_devotion", name: "Daily Devotion", description: "Complete 7 Daily Challenges.", icon: "🗓️", tier: "gold" },
  { id: "survivor", name: "Survivor", description: "Answer 20 questions in a single Survival run.", icon: "🧗", tier: "silver" },
  { id: "untouchable", name: "Untouchable", description: "Answer 40 questions in a single Survival run.", icon: "🦾", tier: "legendary" },
  { id: "centurion", name: "Centurion", description: "Answer 100 questions correctly all-time.", icon: "🏆", tier: "silver" },
  { id: "scholar", name: "Scholar", description: "Answer 500 questions correctly all-time.", icon: "🎓", tier: "legendary" },
  { id: "coin_collector", name: "Coin Collector", description: "Bank 200 coins.", icon: "🪙", tier: "silver" },
  { id: "well_rounded", name: "Well Rounded", description: "Answer at least one question correctly in every topic.", icon: "🌈", tier: "gold" },
  { id: "xp_machine", name: "XP Machine", description: "Earn 1,000 lifetime XP.", icon: "✨", tier: "silver" },
  { id: "level_10", name: "Double Digits", description: "Reach Level 10.", icon: "🔟", tier: "bronze" },
  { id: "level_25", name: "Quarter Century", description: "Reach Level 25.", icon: "🌟", tier: "gold" },
  { id: "legend", name: "MathBlast Legend", description: "Reach the maximum Level 50.", icon: "👑", tier: "legendary" },
];

export const ACHIEVEMENT_MAP: Record<string, Achievement> = ACHIEVEMENTS.reduce(
  (acc, a) => {
    acc[a.id] = a;
    return acc;
  },
  {} as Record<string, Achievement>
);

export const TIER_STYLES: Record<Achievement["tier"], { ring: string; text: string; glow: string }> = {
  bronze: { ring: "border-orange-400/60", text: "text-orange-300", glow: "shadow-[0_0_18px_-4px_rgba(251,146,60,0.7)]" },
  silver: { ring: "border-slate-300/60", text: "text-slate-200", glow: "shadow-[0_0_18px_-4px_rgba(226,232,240,0.7)]" },
  gold: { ring: "border-yellow-300/70", text: "text-yellow-200", glow: "shadow-[0_0_22px_-4px_rgba(253,224,71,0.8)]" },
  legendary: { ring: "border-fuchsia-400/70", text: "text-fuchsia-200", glow: "shadow-[0_0_26px_-3px_rgba(232,121,249,0.9)]" },
};
