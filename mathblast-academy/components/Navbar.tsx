"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useGame } from "@/components/GameProvider";
import { getLevelProgress } from "@/data/levels";

const LINKS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/topics", label: "Topics", icon: "📚" },
  { href: "/leaderboard", label: "Ranks", icon: "🏆" },
  { href: "/profile", label: "Profile", icon: "👾" },
];

export function Navbar() {
  const { player, soundEnabled, toggleSound, hydrated } = useGame();
  const pathname = usePathname();
  const level = player ? getLevelProgress(player.xp).level : null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/70 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="text-2xl" aria-hidden>
            🧮
          </span>
          <span className="font-display text-base leading-none sm:text-lg">
            <span className="text-neon-cyan text-glow-cyan">Math</span>
            <span className="text-neon-pink text-glow-pink">Blast</span>
          </span>
        </Link>

        <div className="flex items-center gap-0.5 sm:gap-1">
          {LINKS.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-2.5 py-1.5 text-sm font-bold transition-colors sm:px-3 ${
                  active ? "bg-white/10 text-neon-cyan" : "text-white/60 hover:text-white"
                }`}
              >
                <span className="sm:hidden" aria-hidden>
                  {l.icon}
                </span>
                <span className="hidden sm:inline">{l.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {hydrated && player && (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="flex items-center gap-1 rounded-full bg-yellow-400/10 px-2.5 py-1 text-sm font-bold text-neon-yellow">
                🪙 {player.coins}
              </span>
              <span className="rounded-full bg-fuchsia-500/10 px-2.5 py-1 text-sm font-bold text-neon-purple">
                LV {level}
              </span>
            </div>
          )}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute sound" : "Unmute sound"}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-lg leading-none hover:bg-white/10"
          >
            {soundEnabled ? "🔊" : "🔇"}
          </motion.button>
        </div>
      </nav>
    </header>
  );
}
