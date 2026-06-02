"use client";

import { motion, AnimatePresence } from "framer-motion";

export function Lives({ total, remaining }: { total: number; remaining: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`${remaining} of ${total} lives remaining`}>
      {Array.from({ length: total }).map((_, i) => {
        const alive = i < remaining;
        return (
          <AnimatePresence key={i} mode="popLayout">
            <motion.span
              key={alive ? "alive" : "dead"}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.6, opacity: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 18 }}
              className="text-2xl drop-shadow"
            >
              {alive ? "❤️" : "🖤"}
            </motion.span>
          </AnimatePresence>
        );
      })}
    </div>
  );
}
