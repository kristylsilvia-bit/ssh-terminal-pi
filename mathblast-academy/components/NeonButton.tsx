"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

type NeonColor = "purple" | "pink" | "cyan" | "lime" | "yellow";

const COLOR_CLASSES: Record<NeonColor, string> = {
  purple: "from-neon-purple to-fuchsia-600 text-white shadow-neon-purple",
  pink: "from-neon-pink to-rose-500 text-white shadow-neon-pink",
  cyan: "from-neon-cyan to-sky-500 text-ink shadow-neon-cyan",
  lime: "from-neon-lime to-green-500 text-ink shadow-neon-lime",
  yellow: "from-neon-yellow to-amber-500 text-ink shadow-neon-yellow",
};

interface BaseProps {
  children: ReactNode;
  color?: NeonColor;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZES: Record<NonNullable<BaseProps["size"]>, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-3 text-base",
  lg: "px-7 py-4 text-lg",
};

function classes(color: NeonColor, size: NonNullable<BaseProps["size"]>, extra?: string) {
  return [
    "btn-neon rounded-xl bg-gradient-to-br font-extrabold uppercase tracking-wide",
    COLOR_CLASSES[color],
    SIZES[size],
    extra ?? "",
  ].join(" ");
}

export function NeonButton({
  children,
  color = "purple",
  className,
  size = "md",
  onClick,
  type = "button",
  disabled,
}: BaseProps & {
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}) {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes(color, size, className)}
    >
      {children}
    </motion.button>
  );
}

export function NeonLink({
  children,
  color = "purple",
  className,
  size = "md",
  href,
}: BaseProps & { href: string }) {
  return (
    <Link href={href} className="inline-flex">
      <motion.span
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={classes(color, size, className)}
      >
        {children}
      </motion.span>
    </Link>
  );
}
