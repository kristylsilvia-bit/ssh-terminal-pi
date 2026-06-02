"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useGame } from "@/components/GameProvider";
import { NeonButton } from "@/components/NeonButton";

const SUGGESTIONS = ["x", "y", "π", "√", "Σ", "θ", "∞", "Δ"];

export function UsernamePrompt({ onCreated, title = "Create Your Player" }: { onCreated?: () => void; title?: string }) {
  const { createPlayer } = useGame();
  const [name, setName] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 1) return;
    createPlayer(trimmed);
    onCreated?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="neon-card mx-auto w-full max-w-md p-6 text-center"
    >
      <div className="mb-2 text-5xl">👾</div>
      <h2 className="font-display text-2xl text-neon-cyan text-glow-cyan">{title}</h2>
      <p className="mt-1 text-sm text-white/60">
        Pick a name to start earning XP, coins, and achievements. Saved right here on your device.
      </p>
      <form onSubmit={submit} className="mt-5 flex flex-col gap-3">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={18}
          placeholder="Enter your username"
          className="w-full rounded-xl border border-white/15 bg-ink-700/80 px-4 py-3 text-center text-lg font-bold text-white outline-none transition-colors placeholder:text-white/30 focus:border-neon-cyan focus:shadow-neon-cyan"
        />
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setName((n) => (n + s).slice(0, 18))}
              className="h-8 w-8 rounded-lg border border-white/10 bg-white/5 text-sm font-bold text-white/70 hover:bg-white/15"
            >
              {s}
            </button>
          ))}
        </div>
        <NeonButton type="submit" color="pink" size="lg" disabled={name.trim().length < 1}>
          🚀 Start Playing
        </NeonButton>
      </form>
    </motion.div>
  );
}
