"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useGame } from "@/components/GameProvider";
import { UsernamePrompt } from "@/components/UsernamePrompt";
import { ModeCard, type ModeMeta } from "@/components/ModeCard";
import { XPBar } from "@/components/XPBar";
import { StatChip } from "@/components/StatChip";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { getLevelProgress } from "@/data/levels";
import { QUESTIONS } from "@/data/questions";
import { ACHIEVEMENTS } from "@/data/achievements";

const MODES: ModeMeta[] = [
  { id: "quick", title: "Quick Play", tagline: "10 questions · timed", description: "A speedy 10-question mix from every topic. Beat the clock for bonus points.", icon: "⚡", href: "/play/quick", accent: "#00f0ff" },
  { id: "blitz", title: "Topic Blitz", tagline: "15 rapid-fire", description: "Pick one topic and rip through 15 questions to master it.", icon: "🎯", href: "/play/blitz", accent: "#ff2d95" },
  { id: "boss", title: "Boss Battle", tagline: "5 hard · 3 lives", description: "Five escalating challenges. Lose a life per miss — survive them all.", icon: "👹", href: "/play/boss", accent: "#b026ff" },
  { id: "daily", title: "Daily Challenge", tagline: "1 attempt / day", description: "A fresh seeded set of 10. Same puzzle for everyone, once per day.", icon: "📅", href: "/play/daily", accent: "#ffe600" },
  { id: "survival", title: "Survival", tagline: "endless · clock", description: "Endless questions. +10s right, −15s wrong. How long can you last?", icon: "♾️", href: "/play/survival", accent: "#39ff14" },
];

export default function HomePage() {
  const { hydrated, player, leaderboard } = useGame();
  const topScores = [...leaderboard].sort((a, b) => b.score - a.score).slice(0, 5);
  const accuracy = player && player.totalPlayed > 0 ? Math.round((player.totalCorrect / player.totalPlayed) * 100) : 0;

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-800/40 px-5 py-12 text-center sm:py-16">
        <div className="pointer-events-none absolute inset-0 animate-spin-slow opacity-20 [background:conic-gradient(from_0deg,#00f0ff,#b026ff,#ff2d95,#ffe600,#39ff14,#00f0ff)] blur-3xl" />
        <div className="relative">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="mb-3 text-6xl sm:text-7xl"
          >
            🧮
          </motion.div>
          <h1 className="font-display text-4xl leading-tight sm:text-6xl">
            <span className="rainbow-text">MathBlast</span>
          </h1>
          <p className="font-pixel mt-3 text-[0.7rem] leading-relaxed text-neon-cyan text-glow-cyan sm:text-xs">
            ALGEBRA&nbsp;1&nbsp;ACADEMY
          </p>
          <p className="mx-auto mt-5 max-w-xl text-balance text-white/70">
            Master equations, factoring, functions &amp; more across{" "}
            <span className="font-bold text-neon-yellow">{QUESTIONS.length} questions</span>. Earn XP, level up, unlock{" "}
            <span className="font-bold text-neon-pink">{ACHIEVEMENTS.length} achievements</span>, and rule the leaderboard.
          </p>
        </div>
      </section>

      {/* Player panel or sign-up */}
      {hydrated && !player && (
        <section>
          <UsernamePrompt />
        </section>
      )}

      {hydrated && player && (
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="neon-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-white/40">Welcome back</p>
              <h2 className="font-display text-2xl text-neon-cyan">{player.username}</h2>
              <p className="text-sm text-white/60">{getLevelProgress(player.xp).title}</p>
            </div>
            <Link href="/profile" className="text-sm font-bold text-neon-pink hover:underline">
              View profile →
            </Link>
          </div>
          <XPBar xp={player.xp} />
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatChip icon="🪙" label="Coins" value={<AnimatedCounter value={player.coins} />} accent="text-neon-yellow" />
            <StatChip icon="✅" label="Correct" value={<AnimatedCounter value={player.totalCorrect} />} accent="text-neon-lime" />
            <StatChip icon="🎯" label="Accuracy" value={`${accuracy}%`} accent="text-neon-pink" />
            <StatChip icon="🔥" label="Best Streak" value={player.streakRecord} accent="text-neon-orange" />
          </div>
        </motion.section>
      )}

      {/* Game modes */}
      <section>
        <h2 className="mb-4 font-display text-2xl text-white">
          <span className="text-neon-purple text-glow-purple">Game</span> Modes
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODES.map((m, i) => (
            <ModeCard key={m.id} mode={m} index={i} />
          ))}
          {/* Topics shortcut card */}
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: MODES.length * 0.07 }}>
            <Link href="/topics" className="group block h-full">
              <div className="neon-card flex h-full flex-col justify-center p-5 transition-transform hover:scale-[1.03]">
                <div className="mb-3 text-4xl">📚</div>
                <h3 className="font-display text-xl text-white">Browse Topics</h3>
                <p className="mt-2 text-sm text-white/70">See all 10 topics and track your accuracy on each.</p>
                <div className="mt-4 text-sm font-bold uppercase tracking-wide text-white/60 group-hover:translate-x-1">
                  Explore →
                </div>
              </div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Leaderboard preview */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl text-white">
            <span className="text-neon-yellow text-glow-yellow">Top</span> Scores
          </h2>
          <Link href="/leaderboard" className="text-sm font-bold text-neon-cyan hover:underline">
            Full board →
          </Link>
        </div>
        <div className="neon-card divide-y divide-white/5 overflow-hidden">
          {topScores.map((e, i) => {
            const medal = ["🥇", "🥈", "🥉"][i] ?? `#${i + 1}`;
            const mine = player && e.username === player.username && !e.ghost;
            return (
              <div key={e.id} className={`flex items-center gap-3 px-4 py-3 ${mine ? "bg-neon-cyan/10" : ""}`}>
                <span className="w-8 text-center text-lg font-bold">{medal}</span>
                <span className="flex-1 truncate font-semibold text-white/90">
                  {e.username} {mine && <span className="text-xs text-neon-cyan">(you)</span>}
                </span>
                <span className="text-xs uppercase tracking-wide text-white/40">{e.mode}</span>
                <span className="font-display text-lg text-neon-cyan">{e.score}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
