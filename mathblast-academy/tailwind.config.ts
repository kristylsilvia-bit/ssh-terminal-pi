import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0a0418",
          800: "#120829",
          700: "#1b0e3d",
          600: "#271252",
        },
        neon: {
          purple: "#b026ff",
          pink: "#ff2d95",
          cyan: "#00f0ff",
          yellow: "#ffe600",
          lime: "#39ff14",
          orange: "#ff8a00",
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', "monospace"],
        display: ["Bungee", "cursive"],
        body: ["Poppins", "Nunito", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "neon-purple": "0 0 12px rgba(176,38,255,0.7), 0 0 28px rgba(176,38,255,0.45)",
        "neon-pink": "0 0 12px rgba(255,45,149,0.7), 0 0 28px rgba(255,45,149,0.45)",
        "neon-cyan": "0 0 12px rgba(0,240,255,0.7), 0 0 28px rgba(0,240,255,0.45)",
        "neon-lime": "0 0 12px rgba(57,255,20,0.7), 0 0 28px rgba(57,255,20,0.45)",
        "neon-yellow": "0 0 12px rgba(255,230,0,0.7), 0 0 28px rgba(255,230,0,0.45)",
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(rgba(176,38,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.08) 1px, transparent 1px)",
      },
      keyframes: {
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-10px)" },
          "40%": { transform: "translateX(10px)" },
          "60%": { transform: "translateX(-7px)" },
          "80%": { transform: "translateX(7px)" },
        },
        pop: {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "60%": { transform: "scale(1.06)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        glow: {
          "0%, 100%": { filter: "brightness(1)" },
          "50%": { filter: "brightness(1.35)" },
        },
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        shake: "shake 0.45s cubic-bezier(.36,.07,.19,.97) both",
        pop: "pop 0.35s ease-out both",
        float: "float 4s ease-in-out infinite",
        glow: "glow 2s ease-in-out infinite",
        "gradient-pan": "gradient-pan 6s ease infinite",
        "spin-slow": "spin-slow 18s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
