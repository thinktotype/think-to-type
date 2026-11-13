import Link from "next/link";
import { Keyboard } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-[#0B0A08] mt-24">
      <div className="container mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4 group">
              <Keyboard className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
              <span className="font-semibold text-lg tracking-widest uppercase">
                Think <span className="text-primary">to</span> Type
              </span>
            </Link>
            <p className="text-muted text-xs leading-relaxed max-w-sm font-sans mb-4">
              Tactical web typing terminal. Master touch typing through guided mechanical academies, compete in retro arcade games, and track granular telemetry.
            </p>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase text-primary">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span>System Online // Velocity Engine Active</span>
            </div>
          </div>

          {/* Practice & Diagnostics */}
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-xs uppercase tracking-widest text-foreground font-bold mb-1">
              Practice
            </span>
            <Link href="/practice" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Speed Test
            </Link>
            <Link href="/results" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Diagnostic Debrief
            </Link>
            <Link href="/practice?mode=custom" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Custom Timers
            </Link>
          </div>

          {/* Learn Academy */}
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-xs uppercase tracking-widest text-foreground font-bold mb-1">
              Curriculum
            </span>
            <Link href="/learn" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              All Tracks
            </Link>
            <Link href="/learn/home-row-anchors" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Home Row Anchors
            </Link>
            <Link href="/learn/developer-syntax" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Developer Code
            </Link>
            <Link href="/learn/story-enchanted-forest" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Interactive Stories
            </Link>
          </div>

          {/* Arcade Mini-Games */}
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-xs uppercase tracking-widest text-foreground font-bold mb-1">
              Arcade
            </span>
            <Link href="/games" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Arcade Hub
            </Link>
            <Link href="/games/typing-ninja" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Typing Ninja
            </Link>
            <Link href="/games/word-race" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Word Race
            </Link>
            <Link href="/games/asteroid-defense" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Asteroid Defense
            </Link>
            <Link href="/games/word-puzzle" className="font-mono text-xs text-muted hover:text-primary transition-colors">
              Word Puzzle
            </Link>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="pt-8 border-t border-border/80 flex flex-col md:flex-row justify-between items-center gap-4 font-mono text-[11px] text-muted">
          <div>
            &copy; {new Date().getFullYear()} Think to Type. All rights reserved.
          </div>
          <div className="flex items-center gap-6 text-[10px] uppercase tracking-wider">
            <Link href="/leaderboard" className="hover:text-primary transition-colors">Leaderboard</Link>
            <Link href="/profile" className="hover:text-primary transition-colors">Profile</Link>
            <Link href="/login" className="hover:text-primary transition-colors">Auth Terminal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
