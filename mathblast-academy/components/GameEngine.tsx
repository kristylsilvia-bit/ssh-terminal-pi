"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { Achievement, DailyRecord, EndGameSummary, GameMode, Question } from "@/lib/types";
import { useGame } from "@/components/GameProvider";
import { QuestionCard, normalizeAnswer } from "@/components/QuestionCard";
import { NeonButton, NeonLink } from "@/components/NeonButton";
import { Lives } from "@/components/Lives";
import { Timer } from "@/components/Timer";
import { Confetti } from "@/components/Confetti";
import { AchievementToaster, type ToastItem } from "@/components/AchievementToast";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { TOPICS } from "@/data/topics";
import { getRandomQuestions, getTopicQuestions, getBossQuestions, getSurvivalQueue } from "@/lib/questions";
import { getDailyQuestions, dateKey } from "@/lib/daily";
import { getDaily } from "@/lib/storage";
import { scoreForAnswer, timeBonus } from "@/lib/game";
import { sound } from "@/lib/sound";

type Phase = "loading" | "topic-select" | "playing" | "answered" | "finished" | "daily-done";

interface ModeConfig {
  planned: number; // Infinity for survival
  hasTimer: boolean;
  startTime: number;
  timerMax: number;
  lives: number; // 0 = no lives system
  label: string;
  icon: string;
}

const MODE_CONFIG: Record<GameMode, ModeConfig> = {
  quick: { planned: 10, hasTimer: true, startTime: 100, timerMax: 100, lives: 0, label: "Quick Play", icon: "⚡" },
  blitz: { planned: 15, hasTimer: true, startTime: 120, timerMax: 120, lives: 0, label: "Topic Blitz", icon: "🎯" },
  boss: { planned: 5, hasTimer: false, startTime: 0, timerMax: 0, lives: 3, label: "Boss Battle", icon: "👹" },
  daily: { planned: 10, hasTimer: false, startTime: 0, timerMax: 0, lives: 0, label: "Daily Challenge", icon: "📅" },
  survival: { planned: Infinity, hasTimer: true, startTime: 30, timerMax: 60, lives: 0, label: "Survival", icon: "♾️" },
};

interface RunTotals {
  score: number;
  correct: number;
  answered: number;
  xp: number;
  coins: number;
  bestStreak: number;
  usedHint: boolean;
  hadWrong: boolean;
  lives: number;
}

function freshTotals(lives: number): RunTotals {
  return { score: 0, correct: 0, answered: 0, xp: 0, coins: 0, bestStreak: 0, usedHint: false, hadWrong: false, lives };
}

export function GameEngine({ mode, initialTopic }: { mode: GameMode; initialTopic?: string }) {
  const cfg = MODE_CONFIG[mode];
  const { recordAnswer, finishGame, spendHint, player } = useGame();

  const [activeTopic, setActiveTopic] = useState<string | undefined>(initialTopic);
  const [runId, setRunId] = useState(0);

  const [phase, setPhase] = useState<Phase>("loading");
  const [queue, setQueue] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hintRevealed, setHintRevealed] = useState(false);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(cfg.lives);
  const [timeLeft, setTimeLeft] = useState(cfg.startTime);

  const [lastXp, setLastXp] = useState(0);
  const [leveledUp, setLeveledUp] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confetti, setConfetti] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [finishInfo, setFinishInfo] = useState<{ isHighScore: boolean; rank: number; unlocked: Achievement[] } | null>(null);
  const [priorDaily, setPriorDaily] = useState<DailyRecord | null>(null);

  const runRef = useRef<RunTotals>(freshTotals(cfg.lives));
  const queueRef = useRef<Question[]>([]);
  const qStartRef = useRef<number>(Date.now());
  const timeLeftRef = useRef<number>(cfg.startTime);
  const finishedRef = useRef(false);

  const current = queue[index];

  const enqueueToasts = useCallback((achs: Achievement[]) => {
    if (!achs.length) return;
    setToasts((prev) => [
      ...prev,
      ...achs.map((a) => ({ ...a, toastId: `${a.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` })),
    ]);
  }, []);

  const fireConfetti = useCallback(() => {
    setConfetti((c) => c + 1);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2600);
  }, []);

  const startGame = useCallback(
    (q: Question[]) => {
      finishedRef.current = false;
      runRef.current = freshTotals(cfg.lives);
      queueRef.current = q;
      setQueue(q);
      setIndex(0);
      setSelected(null);
      setIsCorrect(false);
      setHintRevealed(false);
      setScore(0);
      setStreak(0);
      setLives(cfg.lives);
      setTimeLeft(cfg.startTime);
      timeLeftRef.current = cfg.startTime;
      setLastXp(0);
      setLeveledUp(false);
      setFinishInfo(null);
      qStartRef.current = Date.now();
      setPhase("playing");
    },
    [cfg.lives, cfg.startTime]
  );

  // Initialize / restart the session.
  useEffect(() => {
    if (mode === "daily") {
      const existing = getDaily(dateKey());
      if (existing) {
        setPriorDaily(existing);
        setPhase("daily-done");
        return;
      }
      startGame(getDailyQuestions());
    } else if (mode === "blitz") {
      if (!activeTopic) {
        setPhase("topic-select");
        return;
      }
      startGame(getTopicQuestions(activeTopic, cfg.planned));
    } else if (mode === "quick") {
      startGame(getRandomQuestions(cfg.planned));
    } else if (mode === "boss") {
      startGame(getBossQuestions());
    } else if (mode === "survival") {
      startGame(getSurvivalQueue(150));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, activeTopic, runId]);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const r = runRef.current;

    const bossWin = mode === "boss" && r.lives > 0 && r.answered >= cfg.planned;
    const flawlessBoss = bossWin && r.lives === cfg.lives;
    const perfectTopic = mode === "blitz" && r.answered >= cfg.planned && r.correct === r.answered;

    const summary: EndGameSummary = {
      mode,
      score: r.score,
      correct: r.correct,
      total: r.answered,
      usedHintThisGame: r.usedHint,
      topicId: activeTopic,
      perfectTopic,
      bossWin,
      flawlessBoss,
      survivalAnswered: mode === "survival" ? r.answered : undefined,
    };

    const result = finishGame(summary);
    setFinishInfo(result);
    enqueueToasts(result.unlocked);
    setPhase("finished");

    const win = mode === "boss" ? bossWin : true;
    if (win && (result.isHighScore || mode === "boss" || perfectTopic)) {
      fireConfetti();
      sound.levelUp();
    } else if (mode === "boss" && !bossWin) {
      sound.gameOver();
    } else {
      sound.gameOver();
    }
  }, [mode, cfg.planned, cfg.lives, activeTopic, finishGame, enqueueToasts, fireConfetti]);

  const handleAnswer = useCallback(
    (value: string) => {
      if (phase !== "playing" || !current) return;
      const q = current;
      const correct = q.type === "fill-in" ? normalizeAnswer(value) === normalizeAnswer(q.answer) : value === q.answer;
      const timeMs = Date.now() - qStartRef.current;

      const r = runRef.current;
      const newStreak = correct ? streak + 1 : 0;
      const comeback = correct && r.hadWrong;

      const result = recordAnswer({
        correct,
        difficulty: q.difficulty,
        topicId: q.topic,
        streak: newStreak,
        timeMs,
        comeback,
      });

      r.answered += 1;
      if (correct) {
        r.correct += 1;
        const bonus = cfg.hasTimer ? timeBonus(timeMs) : 0;
        r.score += scoreForAnswer(q.difficulty, newStreak, bonus);
        r.xp += result.xpGained;
        r.coins += result.coinsGained;
        r.bestStreak = Math.max(r.bestStreak, newStreak);
      } else {
        r.hadWrong = true;
        if (cfg.lives > 0) r.lives = Math.max(0, r.lives - 1);
      }

      setScore(r.score);
      setStreak(newStreak);
      setLives(r.lives);
      setSelected(value);
      setIsCorrect(correct);
      setLastXp(result.xpGained);
      setLeveledUp(result.leveledUp);

      if (mode === "survival") {
        setTimeLeft((t) => {
          const nt = correct ? t + 10 : t - 15;
          timeLeftRef.current = nt;
          return nt;
        });
      }

      enqueueToasts(result.unlocked);
      if (correct && result.leveledUp) fireConfetti();

      setPhase("answered");
    },
    [phase, current, streak, recordAnswer, cfg.hasTimer, cfg.lives, mode, enqueueToasts, fireConfetti]
  );

  const goTo = useCallback((i: number) => {
    let q = queueRef.current;
    if (i >= q.length) {
      q = [...q, ...getSurvivalQueue(60)];
      queueRef.current = q;
      setQueue(q);
    }
    setIndex(i);
    setSelected(null);
    setIsCorrect(false);
    setHintRevealed(false);
    qStartRef.current = Date.now();
    setPhase("playing");
  }, []);

  const advance = useCallback(() => {
    const r = runRef.current;
    if (mode === "boss" && r.lives <= 0) return finish();
    if (cfg.hasTimer && timeLeftRef.current <= 0) return finish();
    const next = index + 1;
    if (mode !== "survival" && next >= cfg.planned) return finish();
    if (mode !== "survival" && next >= queueRef.current.length) return finish();
    goTo(next);
  }, [mode, cfg.hasTimer, cfg.planned, index, finish, goTo]);

  const requestHint = useCallback(() => {
    if (hintRevealed) return;
    if (spendHint()) {
      runRef.current.usedHint = true;
      setHintRevealed(true);
      sound.coin();
    }
  }, [hintRevealed, spendHint]);

  // Countdown timer (only while actively answering, for timed modes).
  useEffect(() => {
    if (!cfg.hasTimer || phase !== "playing") return;
    const iv = setInterval(() => {
      setTimeLeft((t) => {
        const nt = t - 1;
        timeLeftRef.current = nt;
        return nt;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [cfg.hasTimer, phase, index]);

  // End the game when the clock runs out.
  useEffect(() => {
    if (cfg.hasTimer && phase === "playing" && timeLeft <= 0) finish();
  }, [timeLeft, phase, cfg.hasTimer, finish]);

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === "answered" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        advance();
      } else if (phase === "playing" && current && current.type !== "fill-in") {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= current.choices.length) handleAnswer(current.choices[n - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, current, advance, handleAnswer]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.toastId !== id));
  }, []);

  const playAgain = useCallback(() => {
    finishedRef.current = false;
    setRunId((r) => r + 1);
  }, []);

  const accuracy = runRef.current.answered > 0 ? Math.round((runRef.current.correct / runRef.current.answered) * 100) : 0;
  const progressLabel = useMemo(() => {
    if (mode === "survival") return `Q ${runRef.current.answered + (phase === "playing" ? 1 : 0)}`;
    return `Q ${Math.min(index + 1, cfg.planned)} / ${cfg.planned}`;
  }, [mode, index, cfg.planned, phase]);

  /* ----------------------------- Renders ----------------------------- */

  if (phase === "loading") {
    return <div className="py-24 text-center font-display text-2xl text-neon-cyan animate-pulse">Loading…</div>;
  }

  if (phase === "topic-select") {
    return (
      <div>
        <h1 className="mb-2 text-center font-display text-3xl text-neon-pink text-glow-pink">🎯 Topic Blitz</h1>
        <p className="mb-6 text-center text-white/60">Pick a topic — 15 rapid-fire questions.</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTopic(t.id)}
              className="neon-card flex items-center gap-3 p-4 text-left transition-transform hover:scale-[1.03]"
              style={{ boxShadow: `0 0 0 1px ${t.accent}22` }}
            >
              <span className="text-3xl" style={{ filter: `drop-shadow(0 0 8px ${t.accent})` }}>
                {t.icon}
              </span>
              <span>
                <span className="block font-display text-base" style={{ color: t.accent }}>
                  {t.short}
                </span>
                <span className="block text-xs text-white/50">{t.blurb}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === "daily-done" && priorDaily) {
    return (
      <div className="neon-card mx-auto max-w-md p-8 text-center">
        <div className="mb-2 text-5xl">📅</div>
        <h1 className="font-display text-2xl text-neon-yellow text-glow-yellow">Daily Complete!</h1>
        <p className="mt-2 text-white/70">You already crushed today&apos;s challenge. Come back tomorrow for a fresh set!</p>
        <div className="my-6 grid grid-cols-2 gap-3">
          <div className="glass p-4">
            <div className="text-xs uppercase tracking-wider text-white/50">Score</div>
            <div className="font-display text-2xl text-neon-cyan">{priorDaily.score}</div>
          </div>
          <div className="glass p-4">
            <div className="text-xs uppercase tracking-wider text-white/50">Correct</div>
            <div className="font-display text-2xl text-neon-lime">
              {priorDaily.correct}/{priorDaily.total}
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <NeonLink href="/" color="cyan">🏠 Home</NeonLink>
          <NeonLink href="/leaderboard" color="purple">🏆 Leaderboard</NeonLink>
        </div>
      </div>
    );
  }

  if (phase === "finished") {
    const r = runRef.current;
    const bossWin = mode === "boss" ? r.lives > 0 && r.answered >= cfg.planned : false;
    const isWin = mode === "boss" ? bossWin : true;
    const title =
      mode === "boss" ? (bossWin ? "Victory! 👑" : "Defeated… 💀") : mode === "survival" ? "Game Over!" : "Round Complete!";
    return (
      <>
        {showConfetti && <Confetti key={confetti} />}
        <AchievementToaster items={toasts} onDismiss={dismissToast} />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="neon-card mx-auto max-w-lg p-6 text-center sm:p-8"
        >
          <div className="mb-1 text-6xl">{cfg.icon}</div>
          <h1 className={`font-display text-3xl ${isWin ? "rainbow-text" : "text-neon-pink text-glow-pink"}`}>{title}</h1>
          {finishInfo?.isHighScore && (
            <div className="mt-2 inline-block rounded-full bg-yellow-300/15 px-3 py-1 text-sm font-bold text-neon-yellow">
              🏅 Top-{finishInfo.rank} Leaderboard Score!
            </div>
          )}

          <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Score" value={<AnimatedCounter value={r.score} />} color="text-neon-cyan" />
            <Stat label="Correct" value={`${r.correct}/${r.answered}`} color="text-neon-lime" />
            <Stat label="Accuracy" value={`${accuracy}%`} color="text-neon-pink" />
            <Stat label="Best Streak" value={`🔥 ${r.bestStreak}`} color="text-neon-yellow" />
          </div>

          <div className="mb-6 flex items-center justify-center gap-4 text-sm">
            <span className="font-bold text-neon-purple">+<AnimatedCounter value={r.xp} /> XP</span>
            <span className="font-bold text-neon-yellow">+<AnimatedCounter value={r.coins} /> 🪙</span>
            {finishInfo && finishInfo.unlocked.length > 0 && (
              <span className="font-bold text-neon-cyan">🏆 {finishInfo.unlocked.length} new</span>
            )}
          </div>

          <div className="flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
            {mode !== "daily" && (
              <NeonButton color="lime" onClick={playAgain}>
                🔄 Play Again
              </NeonButton>
            )}
            <NeonLink href="/" color="cyan">🏠 Home</NeonLink>
            <NeonLink href="/leaderboard" color="purple">🏆 Ranks</NeonLink>
          </div>
        </motion.div>
      </>
    );
  }

  // playing / answered
  if (!current) {
    return <div className="py-24 text-center font-display text-2xl text-neon-cyan animate-pulse">Loading…</div>;
  }

  return (
    <>
      {showConfetti && <Confetti key={confetti} />}
      <AchievementToaster items={toasts} onDismiss={dismissToast} />

      <div className="mx-auto max-w-2xl">
        {/* HUD */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg text-white/80">
              {cfg.icon} {progressLabel}
            </span>
            <AnimatePresence>
              {streak >= 2 && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="rounded-full bg-orange-500/15 px-2.5 py-1 text-sm font-extrabold text-neon-orange"
                >
                  🔥 {streak}x
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-3">
            {cfg.lives > 0 && <Lives total={cfg.lives} remaining={lives} />}
            <div className="text-right">
              <div className="text-[0.6rem] font-bold uppercase tracking-wider text-white/40">Score</div>
              <div className="font-display text-xl text-neon-cyan">
                <AnimatedCounter value={score} duration={0.5} />
              </div>
            </div>
          </div>
        </div>

        {cfg.hasTimer && (
          <div className="mb-4">
            <Timer seconds={timeLeft} max={cfg.timerMax} label={mode === "survival" ? "Survive!" : "Time"} />
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={`${index}-${current.id}`}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25 }}
          >
            <QuestionCard
              question={current}
              phase={phase === "answered" ? "revealed" : "answering"}
              selected={selected}
              isCorrect={isCorrect}
              onAnswer={handleAnswer}
              hintRevealed={hintRevealed}
              onRequestHint={requestHint}
              hintAffordable={(player?.coins ?? 0) >= 5}
            />
          </motion.div>
        </AnimatePresence>

        {/* Footer / next */}
        <AnimatePresence>
          {phase === "answered" && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 flex items-center justify-between gap-3"
            >
              <div className="text-sm">
                {isCorrect ? (
                  <span className="font-bold text-neon-lime">
                    +{lastXp} XP {leveledUp && <span className="text-neon-yellow">· LEVEL UP! 🎉</span>}
                  </span>
                ) : (
                  <span className="font-bold text-neon-pink">No points — keep going!</span>
                )}
              </div>
              <NeonButton color="pink" onClick={advance}>
                {mode !== "survival" && index + 1 >= cfg.planned ? "See Results →" : "Next →"}
              </NeonButton>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs font-semibold uppercase tracking-wider text-white/30 hover:text-white/60">
            ✕ Quit to Home
          </Link>
        </div>
      </div>
    </>
  );
}

function Stat({ label, value, color }: { label: string; value: ReactNode; color: string }) {
  return (
    <div className="glass p-3">
      <div className="text-[0.6rem] font-bold uppercase tracking-wider text-white/50">{label}</div>
      <div className={`font-display text-xl ${color}`}>{value}</div>
    </div>
  );
}
