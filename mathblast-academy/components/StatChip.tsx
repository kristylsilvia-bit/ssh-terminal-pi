import type { ReactNode } from "react";

export function StatChip({
  icon,
  label,
  value,
  accent = "text-neon-cyan",
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  accent?: string;
}) {
  return (
    <div className="glass flex items-center gap-3 px-4 py-3">
      <span className="text-2xl leading-none">{icon}</span>
      <div className="min-w-0">
        <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-white/50">{label}</div>
        <div className={`truncate text-lg font-extrabold ${accent}`}>{value}</div>
      </div>
    </div>
  );
}
