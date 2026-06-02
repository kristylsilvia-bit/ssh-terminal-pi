"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useGame } from "@/components/GameProvider";
import { TOPICS } from "@/data/topics";
import { QUESTIONS_BY_TOPIC } from "@/data/questions";

export default function TopicsPage() {
  const { hydrated, stats } = useGame();

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="font-display text-4xl">
          <span className="text-neon-purple text-glow-purple">📚 Topics</span>
        </h1>
        <p className="mt-2 text-white/60">All 10 Algebra 1 topics. Track your accuracy and blitz any of them.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {TOPICS.map((t, i) => {
          const total = QUESTIONS_BY_TOPIC[t.id]?.length ?? 0;
          const stat = hydrated ? stats[t.id] : undefined;
          const attempted = stat?.attempted ?? 0;
          const correct = stat?.correct ?? 0;
          const acc = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="neon-card p-5"
              style={{ boxShadow: `0 0 0 1px ${t.accent}22` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl" style={{ filter: `drop-shadow(0 0 8px ${t.accent})` }}>
                    {t.icon}
                  </span>
                  <div>
                    <h3 className="font-display text-lg" style={{ color: t.accent }}>
                      {t.short}
                    </h3>
                    <p className="text-xs text-white/50">{t.blurb}</p>
                  </div>
                </div>
                <Link
                  href={`/play/blitz?topic=${t.id}`}
                  className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-bold text-white transition-colors hover:bg-white/20"
                  style={{ color: t.accent }}
                >
                  Blitz →
                </Link>
              </div>

              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs text-white/50">
                  <span>
                    {attempted > 0 ? `${correct}/${attempted} correct` : "Not attempted yet"}
                  </span>
                  <span>{total} questions</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{ width: `${acc}%`, background: t.accent, boxShadow: `0 0 10px ${t.accent}` }}
                  />
                </div>
                {attempted > 0 && (
                  <div className="mt-1 text-right text-xs font-bold" style={{ color: t.accent }}>
                    {acc}% accuracy
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
