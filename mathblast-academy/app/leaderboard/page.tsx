"use client";

import { motion } from "framer-motion";
import { useGame } from "@/components/GameProvider";
import { getLevelProgress } from "@/data/levels";

export default function LeaderboardPage() {
  const { hydrated, player, leaderboard } = useGame();
  const sorted = [...leaderboard].sort((a, b) => b.score - a.score).slice(0, 30);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="font-display text-4xl">
          <span className="text-neon-yellow text-glow-yellow">🏆 Leaderboard</span>
        </h1>
        <p className="mt-2 text-white/60">Top scores across all modes — saved on your device.</p>
      </div>

      {!hydrated ? (
        <div className="py-16 text-center font-display text-2xl text-neon-cyan animate-pulse">Loading…</div>
      ) : (
        <div className="neon-card overflow-hidden">
          <div className="grid grid-cols-[3rem_1fr_5rem_5rem] items-center gap-2 border-b border-white/10 px-4 py-2 text-[0.65rem] font-bold uppercase tracking-wider text-white/40 sm:grid-cols-[3rem_1fr_7rem_5rem_5rem]">
            <span>Rank</span>
            <span>Player</span>
            <span className="hidden sm:block">Mode</span>
            <span className="text-right">Lvl</span>
            <span className="text-right">Score</span>
          </div>
          {sorted.map((e, i) => {
            const medal = ["🥇", "🥈", "🥉"][i];
            const mine = player && !e.ghost && e.username === player.username;
            const lvl = e.level || getLevelProgress(0).level;
            return (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.025, 0.4) }}
                className={`grid grid-cols-[3rem_1fr_5rem_5rem] items-center gap-2 px-4 py-3 sm:grid-cols-[3rem_1fr_7rem_5rem_5rem] ${
                  mine ? "bg-neon-cyan/10" : i % 2 ? "bg-white/[0.015]" : ""
                }`}
              >
                <span className="text-lg font-bold">{medal ?? <span className="text-white/50">#{i + 1}</span>}</span>
                <span className="flex items-center gap-2 truncate font-semibold text-white/90">
                  <span className="truncate">{e.username}</span>
                  {mine && <span className="shrink-0 text-xs text-neon-cyan">(you)</span>}
                  {e.ghost && <span className="shrink-0 text-[0.6rem] uppercase text-white/30">cpu</span>}
                </span>
                <span className="hidden text-xs uppercase tracking-wide text-white/40 sm:block">{e.mode}</span>
                <span className="text-right text-sm font-bold text-neon-purple">{lvl}</span>
                <span className="text-right font-display text-lg text-neon-cyan">{e.score}</span>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
