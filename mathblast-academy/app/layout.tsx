import type { Metadata, Viewport } from "next";
import "./globals.css";
import { GameProvider } from "@/components/GameProvider";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "MathBlast Academy — Algebra 1 Arcade",
  description:
    "Blast through Algebra 1! A vibrant arcade-style review game with 200+ questions, XP, levels, achievements, daily challenges, boss battles, and a leaderboard.",
  keywords: ["algebra", "math game", "algebra 1", "review", "education", "XP", "arcade"],
  authors: [{ name: "MathBlast Academy" }],
  openGraph: {
    title: "MathBlast Academy",
    description: "A vibrant arcade-style Algebra 1 review game. Earn XP, level up, and top the leaderboard!",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0418",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bungee&family=Poppins:wght@400;500;600;700;800&family=Press+Start+2P&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <GameProvider>
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-6 sm:px-5 sm:py-8">{children}</main>
            <footer className="border-t border-white/10 py-5 text-center text-xs text-white/30">
              MathBlast Academy · Built with Next.js · Progress saved locally on your device
            </footer>
          </div>
        </GameProvider>
      </body>
    </html>
  );
}
