import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#171510] text-[#F6EDD6] mt-0">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group">
              <span className="w-8 h-8 rounded-lg bg-surface border border-border flex items-center justify-center overflow-hidden group-hover:border-primary/60 transition-colors">
                <BrandLogo className="w-full h-full rounded-md" />
              </span>
              <span className="font-semibold text-base tracking-tight text-foreground">
                Think to Type
              </span>
            </Link>
            <p className="text-muted text-sm leading-relaxed max-w-sm">
              Practice touch typing with structured drills, live visual feedback, and five skill-building mini-games.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-xs uppercase tracking-wider text-foreground font-semibold mb-1">
              Practice
            </span>
            <Link to="/practice" className="text-sm text-muted hover:text-foreground transition-colors">
              Speed Test
            </Link>
            <Link to="/results" className="text-sm text-muted hover:text-foreground transition-colors">
              Last Results
            </Link>
            <Link to="/practice?mode=custom" className="text-sm text-muted hover:text-foreground transition-colors">
              Custom Timers
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-xs uppercase tracking-wider text-foreground font-semibold mb-1">
              Curriculum
            </span>
            <Link to="/learn" className="text-sm text-muted hover:text-foreground transition-colors">
              All Lessons
            </Link>
            <Link to="/learn/home-row-anchors" className="text-sm text-muted hover:text-foreground transition-colors">
              Home Row Anchors
            </Link>
            <Link to="/learn/developer-syntax" className="text-sm text-muted hover:text-foreground transition-colors">
              Developer Code
            </Link>
            <Link to="/learn/story-enchanted-forest" className="text-sm text-muted hover:text-foreground transition-colors">
              Interactive Stories
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-xs uppercase tracking-wider text-foreground font-semibold mb-1">
              Arcade
            </span>
            <Link to="/games" className="text-sm text-muted hover:text-foreground transition-colors">
              All Games
            </Link>
            <Link to="/games/typing-ninja" className="text-sm text-muted hover:text-foreground transition-colors">
              Typing Ninja
            </Link>
            <Link to="/games/word-race" className="text-sm text-muted hover:text-foreground transition-colors">
              Word Race
            </Link>
            <Link to="/games/asteroid-defense" className="text-sm text-muted hover:text-foreground transition-colors">
              Asteroid Defense
            </Link>
            <Link to="/games/word-puzzle" className="text-sm text-muted hover:text-foreground transition-colors">
              Word Puzzle
            </Link>
          </div>
        </div>

        <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted">
          <div>
            &copy; {new Date().getFullYear()} Think to Type
          </div>
          <div className="flex items-center gap-6">
            <Link to="/leaderboard" className="hover:text-foreground transition-colors">Leaderboard</Link>
            <Link to="/profile" className="hover:text-foreground transition-colors">Profile</Link>
            <Link to="/login" className="hover:text-foreground transition-colors">Sign in</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
