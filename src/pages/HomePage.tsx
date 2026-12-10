import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Binary,
  BookOpen,
  Brain,
  Gauge,
  Keyboard,
  Play,
  Rocket,
  Swords,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { HeroKeyboardStage } from "@/components/HeroKeyboardStage";

export function HomePage() {
  const gamesShowcase = [
    {
      title: "Typing Ninja",
      slug: "typing-ninja",
      icon: Swords,
      category: "Reflexes",
      desc: "Clear falling words cleanly before they reach the bottom. Keep streaks alive for score multipliers.",
      tag: "Word Reflexes • Combos",
    },
    {
      title: "Word Race",
      slug: "word-race",
      icon: Gauge,
      category: "Pacing",
      desc: "Race four parallel lanes against steady computer pacers with live speed readouts.",
      tag: "Cadence • WPM Pacing",
    },
    {
      title: "Asteroid Defense",
      slug: "asteroid-defense",
      icon: Rocket,
      category: "Targeting",
      desc: "Lock on to incoming targets and finish each sequence before your shield perimeter drops.",
      tag: "Accuracy • Priority Switching",
    },
    {
      title: "Word Puzzle",
      slug: "word-puzzle",
      icon: Brain,
      category: "Recall",
      desc: "Unscramble shuffled vocabulary tiles with optional hints inside a focused sixty-second round.",
      tag: "Pattern Recognition",
    },
    {
      title: "Number Matrix",
      slug: "number-game",
      icon: Binary,
      category: "Numpad",
      desc: "Build speed across the top number row and right-hand keypad without glancing down.",
      tag: "Top Row • Numpad",
    },
  ];

  const curriculumTracks = [
    {
      icon: Keyboard,
      title: "Foundations & Home Row",
      tag: "Beginner",
      desc: "Anchor index fingers on F and J, cover ASDF and JKL;, and reach adjacent keys cleanly.",
      slug: "home-row-anchors",
    },
    {
      icon: Zap,
      title: "High-Frequency N-Grams",
      tag: "Rhythm",
      desc: "Turn common letter pairs like TH, HE, IN, ER, and AN into automatic two-finger fluid motion.",
      slug: "common-ngrams",
    },
    {
      icon: BookOpen,
      title: "Interactive Stories",
      tag: "Endurance",
      desc: "Type full short chapters to train relaxed pacing and sustain accuracy over longer stretches.",
      slug: "story-enchanted-forest",
    },
    {
      icon: Target,
      title: "Developer Code Syntax",
      tag: "Code",
      desc: "Drill curly braces, arrow functions, boolean operators, and bracket pairs used in real code.",
      slug: "developer-syntax",
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="px-6 md:px-12 pt-10 pb-16 md:pt-16 md:pb-24 border-b border-border">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Copy & Primary Actions */}
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 font-mono text-xs text-primary mb-5 tracking-wide">
              <span className="w-5 h-px bg-primary" />
              Touch typing, structured drills, and live feedback
            </p>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-semibold leading-[1.04] tracking-tight text-foreground mb-6">
              Build steady speed.
              <br />
              <span className="text-muted font-normal">Type without looking down.</span>
            </h1>

            <p className="text-base sm:text-lg text-muted max-w-xl mb-8 leading-relaxed">
              Practice timed tests across prose and code, learn proper finger reach on an interactive visual keyboard, and test your reflexes in five arcade modes.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 mb-10">
              <Link
                to="/practice"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-primary text-[#0E0F12] font-semibold text-sm hover:bg-burn transition-colors"
              >
                <Target className="w-4 h-4" />
                Start Typing Test
              </Link>

              <Link
                to="/learn"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-surface border border-border text-foreground text-sm font-medium hover:bg-surface-2 hover:border-foreground/20 transition-colors"
              >
                <BookOpen className="w-4 h-4 text-primary" />
                Browse Lessons
              </Link>

              <Link
                to="/games"
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl text-sm font-medium text-muted hover:text-foreground transition-colors"
              >
                Play Arcade
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Clean Typographic Pillars (Zero Nested Boxes) */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border max-w-lg">
              <div>
                <div className="font-mono text-lg font-semibold text-foreground">4 Modes</div>
                <div className="text-xs text-muted mt-0.5">English, JS, Python, HTML</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-foreground">5 Games</div>
                <div className="text-xs text-muted mt-0.5">Built-in synth sound FX</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-foreground">No Paywall</div>
                <div className="text-xs text-muted mt-0.5">Practice locally or signed in</div>
              </div>
            </div>
          </div>

          {/* Interactive Animated Keyboard Showcase */}
          <div className="lg:col-span-6">
            <HeroKeyboardStage />
          </div>
        </div>
      </section>

      {/* Guided Curriculum Tracks */}
      <section className="py-18 md:py-24 px-6 md:px-12 border-b border-border bg-background-2">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-mono text-xs text-primary mb-2 tracking-wide">
                Curriculum & Stories
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
                Guided Touch Typing
              </h2>
              <p className="text-muted text-base max-w-xl mt-2.5 leading-relaxed">
                Short progressive lessons pair every keystroke with an on-screen keyboard and F/J tactile anchors so good form comes first.
              </p>
            </div>

            <Link
              to="/learn"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline shrink-0"
            >
              View all lessons <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {curriculumTracks.map((track) => {
              const Icon = track.icon;
              return (
                <Link
                  key={track.slug}
                  to={`/learn/${track.slug}`}
                  className="rounded-2xl bg-surface border border-border p-6 flex flex-col justify-between hover:bg-surface-2 hover:border-primary/40 transition-colors group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <Icon className="w-5 h-5 text-primary" />
                      <span className="font-mono text-[11px] text-muted">{track.tag}</span>
                    </div>

                    <h3 className="text-lg font-semibold tracking-tight mb-2 group-hover:text-primary transition-colors">
                      {track.title}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {track.desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-xs font-medium text-muted group-hover:text-foreground transition-colors">
                    <span>Start lesson</span>
                    <ArrowRight className="w-3.5 h-3.5 text-primary transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Arcade Mini-Games */}
      <section className="py-18 md:py-24 px-6 md:px-12 border-b border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-mono text-xs text-primary mb-2 tracking-wide">
                Skill Games
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
                Five Playable Arcade Modes
              </h2>
              <p className="text-muted text-base max-w-xl mt-2.5 leading-relaxed">
                Train reaction time, key-row transitions, and steady pacing outside standard word drills.
              </p>
            </div>

            <Link
              to="/games"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline shrink-0"
            >
              Open Arcade Hub <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {gamesShowcase.map((game, index) => {
              const Icon = game.icon;
              return (
                <div
                  key={game.slug}
                  className={`rounded-2xl bg-background-2 border border-border p-6 flex flex-col justify-between hover:border-primary/40 hover:bg-surface transition-colors group ${
                    index === 0 ? "md:col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="font-mono text-[11px] text-muted uppercase tracking-wider">
                        {game.category}
                      </span>
                      <Icon className="w-5 h-5 text-primary" />
                    </div>

                    <h3 className="text-xl font-semibold tracking-tight mb-2 group-hover:text-primary transition-colors">
                      {game.title}
                    </h3>

                    <p className="text-muted text-sm leading-relaxed mb-6">
                      {game.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
                    <span className="font-mono text-[11px] text-muted">{game.tag}</span>
                    <Link
                      to={`/games/${game.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-2 text-foreground text-xs font-semibold hover:bg-primary hover:text-[#0E0F12] transition-colors shrink-0"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Play
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Diagnostics & Analytics */}
      <section className="py-18 md:py-24 px-6 md:px-12 border-b border-border bg-background-2">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div>
              <p className="font-mono text-xs text-primary mb-2 tracking-wide">
                Speed Telemetry
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
                Clear Metrics After Every Round
              </h2>
            </div>

            <Link
              to="/practice"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface border border-border text-sm font-medium hover:border-primary/40 hover:bg-surface-2 transition-colors shrink-0"
            >
              Launch Speed Test
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl bg-surface border border-border p-6">
              <Activity className="w-5 h-5 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Second-by-Second WPM</h3>
              <p className="text-muted text-sm leading-relaxed">
                See where your pace spikes, slows down, or slips with an interactive net vs. raw velocity chart.
              </p>
            </div>

            <div className="rounded-2xl bg-surface border border-border p-6">
              <Trophy className="w-5 h-5 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Verified Leaderboard</h3>
              <p className="text-muted text-sm leading-relaxed">
                Sign in with Google or GitHub and claim a handle to record verified scores and unlock milestones.
              </p>
            </div>

            <div className="rounded-2xl bg-surface border border-border p-6">
              <Target className="w-5 h-5 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Key Error Heatmap</h3>
              <p className="text-muted text-sm leading-relaxed">
                Identify which exact characters cause the most misses so you can drill weak reaches directly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-18 md:py-24 px-6 md:px-12">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mb-8">
            Common Questions
          </h2>

          <div className="divide-y divide-border border-t border-b border-border">
            {[
              {
                q: "Do I need an account to practice?",
                a: "No. Practice tests, lessons, stories, and all five mini-games work straight away in your browser with local progress storage.",
              },
              {
                q: "What makes Think to Type different from a plain speed test?",
                a: "Alongside customizable English and code speed tests, it gives you structured finger-placement drills with a live visual keyboard, story chapters for endurance, and arcade games for reflexes.",
              },
              {
                q: "How do verified leaderboard scores work?",
                a: "When signed in with a claimed username, completed practice rounds are checked server-side for timing bounds and content accuracy before updating standings.",
              },
            ].map((faq, i) => (
              <div key={i} className="py-6">
                <h3 className="text-base font-semibold text-foreground mb-2">{faq.q}</h3>
                <p className="text-muted text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>

          {/* Closing Call to Action */}
          <div className="mt-16 rounded-2xl bg-background-2 border border-border p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-semibold tracking-tight mb-2">
                Ready for a sixty-second warm-up?
              </h3>
              <p className="text-muted text-sm">
                Start typing immediately or pick up from Lesson 1 on the home row.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/practice"
                className="px-6 py-3 rounded-xl bg-primary text-[#0E0F12] text-sm font-semibold hover:bg-burn transition-colors"
              >
                Open Practice
              </Link>
              <Link
                to="/learn/home-row-anchors"
                className="px-5 py-3 rounded-xl bg-surface border border-border text-sm font-medium hover:bg-surface-2 transition-colors"
              >
                Lesson 1
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
