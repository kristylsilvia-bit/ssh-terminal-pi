"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export interface ModeMeta {
  id: string;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  href: string;
  accent: string; // hex
}

export function ModeCard({ mode, index = 0 }: { mode: ModeMeta; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, type: "spring", stiffness: 220, damping: 22 }}
    >
      <Link href={mode.href} className="group block h-full">
        <motion.div
          whileHover={{ scale: 1.03, y: -4 }}
          whileTap={{ scale: 0.98 }}
          className="neon-card relative h-full overflow-hidden p-5"
          style={{ boxShadow: `0 0 0 1px ${mode.accent}22` }}
        >
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-40"
            style={{ background: mode.accent }}
          />
          <div className="mb-3 text-4xl" style={{ filter: `drop-shadow(0 0 10px ${mode.accent})` }}>
            {mode.icon}
          </div>
          <div className="mb-1 flex items-center gap-2">
            <h3 className="font-display text-xl" style={{ color: mode.accent }}>
              {mode.title}
            </h3>
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-white/40">{mode.tagline}</p>
          <p className="mt-2 text-sm text-white/70">{mode.description}</p>
          <div
            className="mt-4 inline-flex items-center gap-1 text-sm font-bold uppercase tracking-wide transition-transform group-hover:translate-x-1"
            style={{ color: mode.accent }}
          >
            Play <span aria-hidden>→</span>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
