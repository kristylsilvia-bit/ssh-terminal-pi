import type { Topic } from "@/lib/types";

export const TOPICS: Topic[] = [
  {
    id: "equations",
    name: "One & Two-Step Equations",
    short: "Equations",
    icon: "🟰",
    color: "text-neon-cyan",
    accent: "#00f0ff",
    blurb: "Isolate the variable with inverse operations.",
  },
  {
    id: "inequalities",
    name: "Inequalities & Number Lines",
    short: "Inequalities",
    icon: "⚖️",
    color: "text-neon-lime",
    accent: "#39ff14",
    blurb: "Solve, flip the sign, and graph the solution set.",
  },
  {
    id: "linear",
    name: "Linear Equations",
    short: "Linear",
    icon: "📈",
    color: "text-neon-pink",
    accent: "#ff2d95",
    blurb: "Slope-intercept, standard form, slope & intercepts.",
  },
  {
    id: "systems",
    name: "Systems of Equations",
    short: "Systems",
    icon: "🔗",
    color: "text-neon-purple",
    accent: "#b026ff",
    blurb: "Substitution and elimination to find the point.",
  },
  {
    id: "polynomials",
    name: "Polynomials & FOIL",
    short: "Polynomials",
    icon: "✖️",
    color: "text-neon-yellow",
    accent: "#ffe600",
    blurb: "Add, subtract, and multiply expressions.",
  },
  {
    id: "factoring",
    name: "Factoring",
    short: "Factoring",
    icon: "🧩",
    color: "text-neon-orange",
    accent: "#ff8a00",
    blurb: "GCF, trinomials, and difference of squares.",
  },
  {
    id: "exponents",
    name: "Exponent Rules",
    short: "Exponents",
    icon: "⚡",
    color: "text-neon-cyan",
    accent: "#00f0ff",
    blurb: "Product, quotient, power, and negative exponents.",
  },
  {
    id: "radicals",
    name: "Radicals & Square Roots",
    short: "Radicals",
    icon: "√",
    color: "text-neon-lime",
    accent: "#39ff14",
    blurb: "Simplify, multiply, and estimate roots.",
  },
  {
    id: "functions",
    name: "Functions & Notation",
    short: "Functions",
    icon: "🎯",
    color: "text-neon-pink",
    accent: "#ff2d95",
    blurb: "Evaluate f(x), domain, range, and mapping.",
  },
  {
    id: "wordproblems",
    name: "Word Problems",
    short: "Word Problems",
    icon: "📝",
    color: "text-neon-purple",
    accent: "#b026ff",
    blurb: "Distance/rate/time, age, and mixture set-ups.",
  },
];

export const TOPIC_MAP: Record<string, Topic> = TOPICS.reduce(
  (acc, t) => {
    acc[t.id] = t;
    return acc;
  },
  {} as Record<string, Topic>
);

export function topicName(id: string): string {
  return TOPIC_MAP[id]?.name ?? id;
}
