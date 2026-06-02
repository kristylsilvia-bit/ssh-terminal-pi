"use client";

import { motion } from "framer-motion";
import { useGame } from "@/components/GameProvider";
import { UsernamePrompt } from "@/components/UsernamePrompt";
import { XPBar } from "@/components/XPBar";
import { StatChip } from "@/components/StatChip";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { ACHIEVEMENTS, TIER_STYLES } from "@/data/achievements";
import { getLevelProgress } from "@/data/levels";

export default function ProfilePage() {
  const { hydrated, player, achievements, unlockedIds, leaderboard, resetProgress } = useGame();

  if (!hydrated) {
    return <div className="py-24 text-center font-display text-2xl text-neon-cyan animate-pulse">Loading…</div>;
  }

  if (!player) {
    return (
      <div className="py-6">
        <UsernamePrompt title="Create a player first" />
      </div>
    );
  }

  const progress = getLevelProgress(player.xp);
  const accuracy = player.totalPlayed > 0 ? Math.round((player.totalCorrect / player.totalPlayed) * 100) : 0;
  const unlockedCount = achievements.length;
  const history = [...leaderboard]
    .filter((e) => !e.ghost && e.username === player.username)
    .sort((a, b) => b.date - a.date)
    .slice(0, 8);

  const handleReset = () => {
    if (typeof window !== "undefined" && window.confirm("Reset ALL progress? This wipes your level, coins, stats, and achievements.")) {
      resetProgress();
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="neon-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-neon-purple to-neon-pink text-3xl shadow-neon-purple">
              👾
            </div>
            <div>
              <h1 className="font-display text-3xl text-neon-cyan text-glow-cyan">{player.username}</h1>
              <p className="text-sm text-neon-yellow">{progress.title}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-4xl text-neon-pink text-glow-pink">{progress.level}</div>
            <div className="text-xs uppercase tracking-wider text-white/40">Level</div>
          </div>
        </div>
        <XPBar xp={player.xp} showTitle={false} />
      </motion.section>

      {/* Stats */}
      <section>
        <h2 className="mb-3 font-display text-xl text-white">Career Stats</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatChip icon="🪙" label="Coins" value={<AnimatedCounter value={player.coins} />} accent="text-neon-yellow" />
          <StatChip icon="✅" label="Correct" value={<AnimatedCounter value={player.totalCorrect} />} accent="text-neon-lime" />
          <StatChip icon="📊" label="Answered" value={<AnimatedCounter value={player.totalPlayed} />} accent="text-neon-cyan" />
          <StatChip icon="🎯" label="Accuracy" value={`${accuracy}%`} accent="text-neon-pink" />
          <StatChip icon="🔥" label="Best Streak" value={player.streakRecord} accent="text-neon-orange" />
          <StatChip icon="🎮" label="Games" value={player.gamesPlayed} accent="text-neon-purple" />
          <StatChip icon="👹" label="Boss Wins" value={player.bossWins} accent="text-neon-pink" />
          <StatChip icon="📅" label="Dailies" value={player.dailyCount} accent="text-neon-yellow" />
        </div>
      </section>

      {/* Achievements */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl text-white">Achievements</h2>
          <span className="text-sm font-bold text-neon-cyan">
            {unlockedCount} / {ACHIEVEMENTS.length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = unlockedIds.has(a.id);
            const style = TIER_STYLES[a.tier];
            return (
              <div
                key={a.id}
                className={`relative rounded-xl border p-3 transition ${
                  unlocked ? `${style.ring} ${style.glow} bg-white/[0.04]` : "border-white/10 bg-white/[0.015] opacity-55"
                }`}
              >
                <div className={`text-3xl ${unlocked ? "" : "grayscale"}`}>{unlocked ? a.icon : "🔒"}</div>
                <div className={`mt-1 text-sm font-bold ${unlocked ? style.text : "text-white/60"}`}>{a.name}</div>
                <div className="text-xs leading-snug text-white/50">{a.description}</div>
                <span className="absolute right-2 top-2 text-[0.55rem] font-bold uppercase tracking-wider text-white/30">
                  {a.tier}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent games */}
      <section>
        <h2 className="mb-3 font-display text-xl text-white">Recent Runs</h2>
        {history.length === 0 ? (
          <div className="neon-card p-6 text-center text-white/50">No runs yet — go play a mode!</div>
        ) : (
          <div className="neon-card divide-y divide-white/5 overflow-hidden">
            {history.map((e) => (
              <div key={e.id} className="flex items-center gap-3 px-4 py-3">
                <span className="text-xs uppercase tracking-wide text-white/50">{e.mode}</span>
                <span className="flex-1 text-right text-xs text-white/40">
                  {new Date(e.date).toLocaleDateString()}
                </span>
                <span className="font-display text-lg text-neon-cyan">{e.score}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Danger zone */}
      <section className="text-center">
        <button
          onClick={handleReset}
          className="rounded-xl border border-neon-pink/40 px-4 py-2 text-sm font-bold text-neon-pink transition-colors hover:bg-neon-pink/10"
        >
          ⚠ Reset all progress
        </button>
      </section>
    </div>
  );
}
