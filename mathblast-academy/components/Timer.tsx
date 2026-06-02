"use client";

export function Timer({
  seconds,
  max,
  label = "Time",
}: {
  seconds: number;
  max: number;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(100, (seconds / max) * 100));
  const danger = seconds <= 5;
  const warn = seconds <= 10;
  const barColor = danger ? "bg-neon-pink" : warn ? "bg-neon-yellow" : "bg-neon-cyan";
  const textColor = danger ? "text-neon-pink" : warn ? "text-neon-yellow" : "text-neon-cyan";

  return (
    <div className="w-full">
      <div className="mb-1 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/50">
        <span>{label}</span>
        <span className={`${textColor} ${danger ? "animate-pulse" : ""} font-mono text-sm`}>
          {Math.ceil(seconds)}s
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${barColor} transition-[width] duration-300 ease-linear`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
