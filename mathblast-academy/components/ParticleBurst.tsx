"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

const COLORS = ["#00f0ff", "#b026ff", "#ff2d95", "#ffe600", "#39ff14"];

/** A radial spark burst, centered on its relative parent. Mount with a key to fire. */
export function ParticleBurst({ count = 16 }: { count?: number }) {
  const sparks = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = 60 + Math.random() * 50;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          color: COLORS[i % COLORS.length],
          size: 6 + Math.random() * 6,
        };
      }),
    [count]
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center" aria-hidden>
      {sparks.map((s) => (
        <motion.span
          key={s.id}
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{ x: s.x, y: s.y, scale: 0, opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          style={{
            position: "absolute",
            width: s.size,
            height: s.size,
            borderRadius: "9999px",
            background: s.color,
            boxShadow: `0 0 10px ${s.color}`,
          }}
        />
      ))}
    </div>
  );
}
