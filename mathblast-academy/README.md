# 🧮 MathBlast Academy

A vibrant, arcade-style **Algebra 1 review game** built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**. Pick a username, answer your way through **200+ questions** across 10 topics, earn XP, level up from _Math Rookie_ to _MathBlast Legend_, unlock 25 achievements, and climb a local leaderboard.

No backend, no login — all progress is saved in the browser via `localStorage`. Deploys to Vercel in one click.

![Made with Next.js](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8)

## ✨ Features

- **5 game modes**
  - ⚡ **Quick Play** — 10 random questions against the clock
  - 🎯 **Topic Blitz** — pick a topic, 15 rapid-fire questions
  - 👹 **Boss Battle** — 5 escalating questions, 3 lives
  - 📅 **Daily Challenge** — a seeded set of 10, one attempt per day (same for everyone)
  - ♾️ **Survival** — endless; +10s for right, −15s for wrong
- **200+ questions** across 10 topics (one-/two-step equations, inequalities, linear equations, systems, polynomials/FOIL, factoring, exponents, radicals, functions, word problems), with multiple-choice **and** fill-in-the-blank questions, hints, and full solution explanations.
- **Progression** — XP scaled by difficulty (easy 10 / medium 25 / hard 50), streak multipliers (3→1.5×, 5→2×, 10→3×), 50 levels with tiered titles, coins to spend on hints.
- **25 achievements** — First Blood, Hot Streak, Speed Demon, Comeback Kid, No Hints Needed, Topic Master, Boss Slayer, Daily Devotion, and more.
- **Arcade UI** — neon-on-dark maximalist theme, animated XP bars & counters, confetti and particle bursts on correct answers, shake on wrong, smooth page transitions, fully mobile-responsive.
- **Web Audio** sound effects (no audio files): ascending chime for correct, descending buzz for wrong, level-up fanfare, coin blips — all toggleable.
- **Leaderboard** seeded with 5 ghost players on first load.

## 🚀 Getting started

```bash
npm install
npm run dev
# open http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run start        # serve the production build
npm run lint         # lint
npx tsx scripts/validate.ts   # validate the question bank (counts + answers)
```

## 🗂️ Project structure

```
app/                     # Next.js App Router pages
  layout.tsx             # root layout, fonts, providers, nav
  page.tsx               # home / landing
  play/[mode]/page.tsx   # active game for each mode
  profile/page.tsx       # stats, achievements, history
  leaderboard/page.tsx   # top scores
  topics/page.tsx        # browse topics + per-topic accuracy
components/              # UI + the GameProvider context and GameEngine
data/
  questions.ts           # 200+ hard-coded questions
  achievements.ts        # 25 achievement definitions
  levels.ts              # level thresholds + titles
  topics.ts              # topic metadata
lib/                     # game math, storage, sound, daily seeding, selection
```

## 💾 Persistence (localStorage keys)

| Key | Contents |
| --- | --- |
| `mathblast_player` | username, level, XP, coins, totals, streak record |
| `mathblast_achievements` | unlocked achievement IDs + timestamps |
| `mathblast_stats` | per-topic correct/attempted breakdown |
| `mathblast_leaderboard` | score entries (incl. seeded ghosts) |
| `mathblast_sound` | sound on/off preference |
| `mathblast_daily_YYYY-MM-DD` | daily challenge completion record |

## ☁️ Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Import the repo at [vercel.com/new](https://vercel.com/new).
3. Framework preset: **Next.js** (auto-detected). No environment variables needed.
4. Deploy. That's it — it's a static-friendly client app.

> If this project lives in a subdirectory of a larger repo, set Vercel's **Root Directory** to `mathblast-academy`.

## 📜 License

MIT — have fun and learn some algebra.
