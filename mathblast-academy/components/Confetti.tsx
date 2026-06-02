"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

const COLORS = ["#00f0ff", "#b026ff", "#ff2d95", "#ffe600", "#39ff14", "#ff8a00"];

/**
 * Full-screen confetti burst. Mount it (e.g. via a changing `key`) to fire a
 * one-shot celebration; it cleans itself up visually as the pieces fall.
 */
export function Confetti({ count = 80 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.25,
        duration: 1.4 + Math.random() * 1.2,
        rotate: Math.random() * 720 - 360,
        size: 6 + Math.random() * 10,
        color: COLORS[i % COLORS.length],
        drift: Math.random() * 120 - 60,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -40, x: 0, opacity: 1, rotate: 0 }}
          animate={{ y: "110vh", x: p.drift, rotate: p.rotate, opacity: [1, 1, 0.9, 0] }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
          style={{
            position: "absolute",
            top: 0,
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.45,
            background: p.color,
            borderRadius: 2,
            boxShadow: `0 0 8px ${p.color}`,
          }}
        />
      ))}
    </div>
  );
}
