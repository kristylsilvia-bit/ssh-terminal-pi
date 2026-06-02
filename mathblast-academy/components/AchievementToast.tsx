"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import type { Achievement } from "@/lib/types";
import { TIER_STYLES } from "@/data/achievements";

export interface ToastItem extends Achievement {
  toastId: string;
}

function Toast({ item, onDone }: { item: ToastItem; onDone: (id: string) => void }) {
  useEffect(() => {
    const t = setTimeout(() => onDone(item.toastId), 4200);
    return () => clearTimeout(t);
  }, [item.toastId, onDone]);

  const style = TIER_STYLES[item.tier];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -24, scale: 0.85 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.85 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className={`glass pointer-events-auto flex items-center gap-3 border ${style.ring} ${style.glow} px-4 py-3`}
      role="status"
    >
      <span className="text-3xl">{item.icon}</span>
      <div>
        <div className="text-[0.6rem] font-bold uppercase tracking-widest text-white/50">
          Achievement Unlocked
        </div>
        <div className={`font-display text-base ${style.text}`}>{item.name}</div>
        <div className="text-xs text-white/70">{item.description}</div>
      </div>
    </motion.div>
  );
}

export function AchievementToaster({
  items,
  onDismiss,
}: {
  items: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div className="pointer-events-none fixed right-3 top-3 z-[70] flex w-[min(92vw,22rem)] flex-col gap-2">
      <AnimatePresence>
        {items.map((item) => (
          <Toast key={item.toastId} item={item} onDone={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}
