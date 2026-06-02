"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useGame } from "@/components/GameProvider";
import { GameEngine } from "@/components/GameEngine";
import { UsernamePrompt } from "@/components/UsernamePrompt";
import type { GameMode } from "@/lib/types";

const VALID_MODES: GameMode[] = ["quick", "blitz", "boss", "daily", "survival"];

function Loader() {
  return <div className="py-24 text-center font-display text-2xl text-neon-cyan animate-pulse">Loading…</div>;
}

function PlayInner() {
  const params = useParams();
  const search = useSearchParams();
  const { hydrated, player } = useGame();

  const modeParam = (Array.isArray(params.mode) ? params.mode[0] : params.mode) as string;
  const mode = VALID_MODES.includes(modeParam as GameMode) ? (modeParam as GameMode) : null;

  if (!mode) {
    return (
      <div className="neon-card mx-auto max-w-md p-8 text-center">
        <div className="mb-2 text-5xl">🤔</div>
        <h1 className="font-display text-2xl text-neon-pink">Unknown game mode</h1>
        <p className="mt-2 text-white/60">&quot;{modeParam}&quot; isn&apos;t a real mode.</p>
        <Link href="/" className="mt-5 inline-block font-bold text-neon-cyan hover:underline">
          ← Back to modes
        </Link>
      </div>
    );
  }

  if (!hydrated) return <Loader />;

  if (!player) {
    return (
      <div className="py-6">
        <UsernamePrompt title="Create a player to play" />
      </div>
    );
  }

  const topic = search.get("topic") ?? undefined;
  return <GameEngine mode={mode} initialTopic={topic} />;
}

export default function PlayPage() {
  return (
    <Suspense fallback={<Loader />}>
      <PlayInner />
    </Suspense>
  );
}
