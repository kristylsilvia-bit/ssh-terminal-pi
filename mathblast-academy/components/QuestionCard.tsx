"use client";

import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Question } from "@/lib/types";
import { TOPIC_MAP } from "@/data/topics";
import { difficultyMeta } from "@/lib/questions";
import { HINT_COST } from "@/lib/game";
import { ParticleBurst } from "@/components/ParticleBurst";

const LETTERS = ["A", "B", "C", "D"];

export function normalizeAnswer(s: string): string {
  return s.trim().replace(/\s+/g, "").toLowerCase();
}

export interface QuestionCardProps {
  question: Question;
  phase: "answering" | "revealed";
  selected: string | null;
  isCorrect: boolean;
  onAnswer: (value: string) => void;
  hintRevealed: boolean;
  onRequestHint: () => void;
  hintAffordable: boolean;
  questionNumber?: number;
}

export function QuestionCard(props: QuestionCardProps) {
  const { question, phase, selected, isCorrect, onAnswer, hintRevealed, onRequestHint, hintAffordable } = props;
  const topic = TOPIC_MAP[question.topic];
  const diff = difficultyMeta(question.difficulty);
  const isFill = question.type === "fill-in";
  const revealed = phase === "revealed";
  const [fill, setFill] = useState("");

  const submitFill = (e: FormEvent) => {
    e.preventDefault();
    if (revealed || fill.trim().length === 0) return;
    onAnswer(fill);
  };

  return (
    <div className="neon-card relative overflow-hidden p-5 sm:p-6">
      {revealed && isCorrect && <ParticleBurst />}

      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-bold text-white/70">
          <span aria-hidden>{topic?.icon}</span>
          {topic?.short ?? question.topic}
        </span>
        <span className={`text-xs font-extrabold uppercase tracking-widest ${diff.color}`}>{diff.label}</span>
      </div>

      <h2 className="mb-5 text-balance text-xl font-bold leading-snug text-white sm:text-2xl">
        {question.question}
      </h2>

      {/* Hint */}
      <div className="mb-4">
        {!hintRevealed ? (
          <button
            onClick={onRequestHint}
            disabled={revealed || !hintAffordable}
            className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-300/30 bg-yellow-300/5 px-3 py-1.5 text-sm font-bold text-neon-yellow transition-colors hover:bg-yellow-300/15 disabled:opacity-40"
          >
            💡 Reveal hint
            <span className="text-xs font-normal text-white/50">({HINT_COST} 🪙)</span>
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="rounded-lg border border-yellow-300/30 bg-yellow-300/5 px-3 py-2 text-sm text-yellow-100"
          >
            💡 <span className="font-semibold">Hint:</span> {question.hint}
          </motion.div>
        )}
      </div>

      {/* Answer area */}
      {isFill ? (
        <form onSubmit={submitFill} className="flex flex-col gap-3 sm:flex-row">
          <input
            value={revealed ? selected ?? "" : fill}
            onChange={(e) => setFill(e.target.value)}
            disabled={revealed}
            inputMode="text"
            placeholder="Type your answer…"
            className={`flex-1 rounded-xl border bg-ink-700/80 px-4 py-3 text-lg font-bold text-white outline-none transition-colors placeholder:text-white/30 ${
              revealed
                ? isCorrect
                  ? "border-neon-lime text-neon-lime"
                  : "border-neon-pink text-neon-pink"
                : "border-white/15 focus:border-neon-cyan focus:shadow-neon-cyan"
            }`}
          />
          {!revealed && (
            <button
              type="submit"
              disabled={fill.trim().length === 0}
              className="btn-neon rounded-xl bg-gradient-to-br from-neon-cyan to-sky-500 text-ink shadow-neon-cyan disabled:opacity-40"
            >
              Submit
            </button>
          )}
        </form>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {question.choices.map((choice, i) => {
            const isAnswer = choice === question.answer;
            const isPicked = choice === selected;
            let cls = "border-white/12 bg-white/5 hover:border-white/30 hover:bg-white/10";
            if (revealed) {
              if (isAnswer) cls = "border-neon-lime bg-neon-lime/15 text-white shadow-neon-lime";
              else if (isPicked) cls = "border-neon-pink bg-neon-pink/15 text-white";
              else cls = "border-white/10 bg-white/[0.02] text-white/40";
            }
            const wrongPicked = revealed && isPicked && !isAnswer;
            return (
              <motion.button
                key={choice}
                onClick={() => !revealed && onAnswer(choice)}
                disabled={revealed}
                whileHover={!revealed ? { scale: 1.02 } : undefined}
                whileTap={!revealed ? { scale: 0.97 } : undefined}
                animate={wrongPicked ? { x: [0, -10, 10, -7, 7, 0] } : undefined}
                transition={wrongPicked ? { duration: 0.45 } : undefined}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-base font-semibold transition-colors ${cls}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/10 text-sm font-extrabold">
                  {LETTERS[i]}
                </span>
                <span className="flex-1">{choice}</span>
                {revealed && isAnswer && <span aria-hidden>✅</span>}
                {wrongPicked && <span aria-hidden>❌</span>}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Explanation */}
      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-5 rounded-xl border p-4 ${
              isCorrect ? "border-neon-lime/40 bg-neon-lime/5" : "border-neon-pink/40 bg-neon-pink/5"
            }`}
          >
            <div className={`mb-1 font-display text-sm ${isCorrect ? "text-neon-lime" : "text-neon-pink"}`}>
              {isCorrect ? "Correct! 🎉" : "Not quite…"}
            </div>
            {isFill && !isCorrect && (
              <div className="mb-1 text-sm text-white/80">
                Answer: <span className="font-bold text-neon-lime">{question.answer}</span>
              </div>
            )}
            <p className="text-sm leading-relaxed text-white/80">{question.explanation}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
