"use client";

import { motion } from "framer-motion";
import { getLevelProgress } from "@/data/levels";
import { AnimatedCounter } from "@/components/AnimatedCounter";

export function XPBar({ xp, showTitle = true }: { xp: number; showTitle?: boolean }) {
  const p = getLevelProgress(xp);

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-xl text-neon-yellow text-glow-yellow">LV {p.level}</span>
          {showTitle && <span className="text-sm font-semibold text-white/70">{p.title}</span>}
        </div>
        <span className="font-mono text-xs text-white/50">
          {p.isMax ? (
            <span className="text-neon-lime">MAX LEVEL</span>
          ) : (
            <>
              <AnimatedCounter value={p.xpIntoLevel} /> / {p.xpForNextLevel} XP
            </>
          )}
        </span>
      </div>
      <div className="relative h-4 w-full overflow-hidden rounded-full border border-white/10 bg-ink-700">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink"
          initial={{ width: 0 }}
          animate={{ width: `${p.pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{ boxShadow: "0 0 14px rgba(176,38,255,0.6)" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent)] bg-[length:40%_100%] animate-gradient-pan" />
      </div>
    </div>
  );
}
