"use client";

import Link from "next/link";
import { 
  BookOpen, Target, Gamepad2, Activity, Trophy, Zap, Keyboard,
  Swords, Gauge, Rocket, Brain, Binary, ArrowRight, 
  Sparkles, CheckCircle2, ShieldCheck, Flame, Star, Play
} from "lucide-react";

export default function Home() {
  const gamesShowcase = [
    {
      title: "Typing Ninja",
      slug: "typing-ninja",
      icon: Swords,
      category: "Reflex Action",
      badge: "HOT",
      badgeColor: "text-red-400 border-red-500/40 bg-red-500/10",
      desc: "Slice descending words with razor-sharp katana speed. Chain unbroken combos for 5x multiplier frenzy.",
      tag: "Reflexes • Katana Slices • Combos"
    },
    {
      title: "Word Race",
      slug: "word-race",
      icon: Gauge,
      category: "Live Racing",
      badge: "POPULAR",
      badgeColor: "text-blue-400 border-blue-500/40 bg-blue-500/10",
      desc: "Go head-to-head in a 4-lane circuit race against Nova, Cipher, and Apex AI speedsters with live telemetry.",
      tag: "WPM Pacing • AI Opponents • Speed"
    },
    {
      title: "Asteroid Defense",
      slug: "asteroid-defense",
      icon: Rocket,
      category: "Space Defense",
      badge: "ARCADE",
      badgeColor: "text-amber-400 border-amber-500/40 bg-amber-500/10",
      desc: "Lock onto falling meteors and swivel your planetary laser turret to disintegrate threats before shield breach.",
      tag: "Target Acquisition • Laser Turret"
    },
    {
      title: "Word Puzzle",
      slug: "word-puzzle",
      icon: Brain,
      category: "Anagram Deciphering",
      badge: "IQ",
      badgeColor: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
      desc: "Unscramble scrambled cybernetic letter tiles with tactical intelligence hints before the 60s timer expires.",
      tag: "Anagrams • Vocabulary • Speed"
    },
    {
      title: "Number Matrix",
      slug: "number-game",
      icon: Binary,
      category: "Numpad Mastery",
      badge: "TRAINING",
      badgeColor: "text-cyan-400 border-cyan-500/40 bg-cyan-500/10",
      desc: "Descend into numerical matrix streams to master your right-hand numpad and top-row number touch typing.",
      tag: "Numpad Velocity • Numerical Accuracy"
    }
  ];

  const curriculumTracks = [
    {
      icon: Keyboard,
      title: "Foundations & Home Row",
      tag: "Beginner",
      desc: "Tactile anchor bumps on F & J, full home row reach (ASDF JKL;), and index/middle finger extensions.",
      slug: "home-row-anchors"
    },
    {
      icon: Zap,
      title: "High-Velocity N-Grams",
      tag: "Speed Boost",
      desc: "Automate muscle memory for high-frequency English sequences (TH, HE, IN, ER, AN) and dual-hand Shift harmony.",
      slug: "common-ngrams"
    },
    {
      icon: BookOpen,
      title: "Interactive Stories & Lore",
      tag: "Endurance",
      desc: "Type through immersive sci-fi, cyberpunk, and fantasy chapters designed to build relaxed reading cadence.",
      slug: "story-enchanted-forest"
    },
    {
      icon: Target,
      title: "Developer Code Syntax",
      tag: "Syntax Master",
      desc: "Special brackets { }, arrow functions =>, boolean operators && ||, and symbol sequences for programmers.",
      slug: "developer-syntax"
    }
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section 
        className="relative min-h-[92vh] flex flex-col justify-center px-6 md:px-12 py-20 border-b border-border overflow-hidden bg-cover bg-center"
        style={{ 
          backgroundImage: `linear-gradient(to bottom, rgba(18, 17, 14, 0.88), rgba(18, 17, 14, 0.98)), url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80')` 
        }}
      >
        {/* Background Grid Pattern */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.04]" 
          style={{ 
            backgroundImage: 'linear-gradient(rgba(216,255,62,1) 1px, transparent 1px), linear-gradient(90deg, rgba(216,255,62,1) 1px, transparent 1px)', 
            backgroundSize: '40px 40px' 
          }} 
        />
        
        <div className="relative z-10 max-w-5xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-[1px] bg-primary" />
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-primary font-bold">
              SYSTEM ARCHITECTURE // V2.0 ACTIVE
            </span>
          </div>
          
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-medium leading-[0.9] tracking-tight uppercase mb-6">
            Master Your<br />
            <span className="text-primary font-semibold">Typing Velocity</span>
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl text-muted max-w-2xl mb-10 leading-relaxed font-sans">
            The next-generation typing terminal. Master touch typing through guided interactive academies, compete in retro arcade mini-games, and analyze your velocity with granular second-by-second telemetry.
          </p>

          {/* 3 Core Action Gateways */}
          <div className="flex flex-wrap gap-4 items-center mb-12">
            <Link 
              href="/practice" 
              className="flex items-center gap-3 px-7 py-4 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95 shadow-[0_0_25px_rgba(216,255,62,0.25)]"
            >
              <Target className="w-4 h-4" /> Open Practice Mode
            </Link>

            <Link 
              href="/learn" 
              className="flex items-center gap-3 px-6 py-4 border border-border bg-background-2 hover:border-primary text-foreground font-mono text-xs uppercase tracking-widest transition-colors font-bold group"
            >
              <BookOpen className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
              <span>Learn Academy</span>
              <span className="text-[9px] px-1.5 py-0.5 border border-border text-muted">12+ Tracks</span>
            </Link>

            <Link 
              href="/games" 
              className="flex items-center gap-3 px-6 py-4 border border-border bg-background-2 hover:border-primary text-foreground font-mono text-xs uppercase tracking-widest transition-colors font-bold group"
            >
              <Gamepad2 className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
              <span>Arcade Games</span>
              <span className="text-[9px] px-1.5 py-0.5 border border-primary/40 bg-primary/10 text-primary animate-pulse">5 Games</span>
            </Link>
          </div>

          {/* Platform Pillars Quick Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl pt-6 border-t border-border/60">
            <div className="flex items-center gap-2.5 font-mono text-xs text-muted">
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
              <span>Zero-Lag Audio Synthesizer</span>
            </div>
            <div className="flex items-center gap-2.5 font-mono text-xs text-muted">
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
              <span>Visual Mechanical Keyboard</span>
            </div>
            <div className="flex items-center gap-2.5 font-mono text-xs text-muted">
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
              <span>Live AI Bot Racing</span>
            </div>
            <div className="flex items-center gap-2.5 font-mono text-xs text-muted">
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
              <span>Granular Speed Telemetry</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: ARCADE SHOWCASE (Advertise the games!) */}
      <section className="py-20 md:py-28 px-6 md:px-12 border-b border-border bg-[#0C0C09] relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
                Typing Arcade // Play & Train
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-medium tracking-tight uppercase">
              Playable Mini-Games
            </h2>
            <p className="text-muted text-base max-w-xl mt-3 leading-relaxed">
              Tired of traditional typing tests? Build lightning-fast reflexes with retro-synthesized action games. Slash words, race AI drivers, and blast meteors.
            </p>
          </div>

          <Link
            href="/games"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary hover:underline font-bold shrink-0"
          >
            Explore All 5 Arcade Games <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 5 Games Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gamesShowcase.map((game) => {
            const Icon = game.icon;
            return (
              <div 
                key={game.slug}
                className="flex flex-col justify-between p-6 sm:p-7 border border-border bg-background-2 group hover:border-primary transition-all duration-200 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-0.5 bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border border-border bg-background text-muted">
                      {game.category}
                    </span>
                    <span className={`font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 border font-bold ${game.badgeColor}`}>
                      {game.badge}
                    </span>
                  </div>

                  <div className="w-12 h-12 border border-border bg-background flex items-center justify-center mb-5 group-hover:border-primary/60 transition-colors">
                    <Icon className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                  </div>

                  <h3 className="text-2xl font-medium tracking-tight uppercase mb-2 text-foreground group-hover:text-primary transition-colors">
                    {game.title}
                  </h3>

                  <p className="text-muted text-sm leading-relaxed mb-6 line-clamp-2">
                    {game.desc}
                  </p>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase text-muted tracking-wider mb-4 border-t border-border/60 pt-3">
                    {game.tag}
                  </div>

                  <Link
                    href={`/games/${game.slug}`}
                    className="flex items-center justify-center gap-2 w-full font-mono text-xs tracking-widest uppercase px-5 py-3 border border-border bg-background text-foreground hover:bg-primary hover:text-background hover:border-primary transition-all font-bold"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Play Now
                  </Link>
                </div>
              </div>
            );
          })}

          {/* Bonus Arcade Teaser Card */}
          <div className="p-7 border border-dashed border-border bg-background/50 flex flex-col justify-between items-center text-center">
            <div className="my-auto">
              <div className="w-14 h-14 rounded-full border border-primary/30 bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                <Flame className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-medium uppercase tracking-tight mb-2">
                Arcade High Scores
              </h3>
              <p className="text-muted text-xs leading-relaxed max-w-xs mb-6">
                All mini-games track personal records and combo chains. Test your endurance on desktop and rise to the top.
              </p>
            </div>
            <Link
              href="/games"
              className="w-full py-3 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90"
            >
              Enter Arcade Hub
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 2: LEARN ACADEMY SHOWCASE (Advertise the curriculum!) */}
      <section className="py-20 md:py-28 px-6 md:px-12 border-b border-border bg-background relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-[1px] bg-primary" />
              <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
                Academy // Curriculum & Stories
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-medium tracking-tight uppercase">
              Guided Touch Typing
            </h2>
            <p className="text-muted text-base max-w-xl mt-3 leading-relaxed">
              Step-by-step muscle memory building with an interactive on-screen mechanical keyboard. Never look down at your hands again.
            </p>
          </div>

          <Link
            href="/learn"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary hover:underline font-bold shrink-0"
          >
            View All Curriculum Tracks <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4 Curriculum Pathways */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {curriculumTracks.map((track) => {
            const Icon = track.icon;
            return (
              <div 
                key={track.slug} 
                className="p-6 border border-border bg-background-2 flex flex-col justify-between hover:border-primary transition-colors group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 border border-border bg-background flex items-center justify-center group-hover:border-primary transition-colors">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 border border-border text-muted">
                      {track.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-medium tracking-tight uppercase mb-2 group-hover:text-primary transition-colors">
                    {track.title}
                  </h3>

                  <p className="text-muted text-xs leading-relaxed mb-6">
                    {track.desc}
                  </p>
                </div>

                <Link
                  href={`/learn/${track.slug}`}
                  className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-primary hover:text-white pt-4 border-t border-border/60 transition-colors font-bold"
                >
                  <span>Start Module</span>
                  <span>→</span>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Interactive Keyboard Visualizer Teaser */}
        <div className="p-8 border border-border bg-background-2 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <span className="font-mono text-[10px] uppercase tracking-widest text-primary font-bold block mb-2">
              PROPRIETARY ENGINE FEATURE
            </span>
            <h3 className="text-2xl sm:text-3xl font-medium uppercase tracking-tight mb-3">
              Real-Time Visual Mechanical Keyboard
            </h3>
            <p className="text-muted text-sm leading-relaxed mb-4">
              Every lesson features a live virtual mechanical keyboard that highlights upcoming target keys in neon lime and marks finger placement anchors (F & J bumps). As you type on your physical keyboard, visual keys depress in real-time.
            </p>
            <div className="flex items-center gap-4 font-mono text-xs text-muted">
              <span>• Tactile Anchors</span>
              <span>• Reach Trajectories</span>
              <span>• Dual-Shift Technique</span>
            </div>
          </div>

          <Link
            href="/learn/home-row-anchors"
            className="px-8 py-4 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95 shrink-0 whitespace-nowrap"
          >
            Launch Lesson 1: Home Row
          </Link>
        </div>
      </section>

      {/* SECTION 3: PRACTICE & TELEMETRY */}
      <section className="py-20 md:py-28 px-6 md:px-12 border-b border-border bg-[#0C0C09]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold">
                Diagnostics // Telemetry Engine
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-medium tracking-tight uppercase">
              Freeform Practice & Analytics
            </h2>
          </div>

          <Link
            href="/practice"
            className="px-6 py-3 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 shrink-0"
          >
            Launch Speed Test
          </Link>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 border border-border bg-background-2">
            <Activity className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-xl font-medium uppercase tracking-tight mb-2">
              Second-by-Second WPM Curve
            </h3>
            <p className="text-muted text-sm leading-relaxed">
              View your velocity trajectory on an interactive SVG area chart mapping acceleration, flatlines, and typing consistency across the session.
            </p>
          </div>

          <div className="p-6 border border-border bg-background-2">
            <Trophy className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-xl font-medium uppercase tracking-tight mb-2">
              Operative Ranks & Badging
            </h3>
            <p className="text-muted text-sm leading-relaxed">
              Earn rank classifications from Trainee (D) to Operative (A), Cyber Elite (S), and Godspeed (S+ at 120+ WPM).
            </p>
          </div>

          <div className="p-6 border border-border bg-background-2">
            <Target className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-xl font-medium uppercase tracking-tight mb-2">
              Custom Timers & Punctuation
            </h3>
            <p className="text-muted text-sm leading-relaxed">
              Configure 15s bursts, 30s sprints, 60s endurance, or custom times with optional numbers, punctuation, and capital letters.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 4: FAQ */}
      <section className="py-20 md:py-28 px-6 md:px-12">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-8 h-[1px] bg-primary" />
          <h2 className="text-3xl md:text-4xl font-medium tracking-tight uppercase">System Queries</h2>
        </div>

        <div className="max-w-4xl border-t border-border">
          {[
            { 
              q: "How does Think to Type differ from traditional typing tutors?", 
              a: "Think to Type fuses tactical touch-typing academies with an interactive mechanical visualizer, 5 retro arcade games with zero-lag Web Audio synthesis, and advanced second-by-second velocity analytics." 
            },
            { 
              q: "Are the arcade mini-games completely free to play?", 
              a: "Yes! All 5 arcade mini-games (Typing Ninja, Word Race, Asteroid Defense, Word Puzzle, Number Matrix) are 100% free with no paywalls or timers." 
            },
            { 
              q: "Can I save my high scores and curriculum progress?", 
              a: "Yes! All lesson completions, best WPM scores, and diagnostic reports are instantly recorded to your local operative profile, and can be synced globally with OAuth login." 
            },
          ].map((faq, i) => (
            <div key={i} className="border-b border-border py-6 group hover:bg-background-2/40 transition-colors px-4 -mx-4 cursor-pointer">
              <h3 className="text-lg font-medium tracking-tight mb-2 group-hover:text-primary transition-colors flex justify-between items-center">
                {faq.q}
                <span className="font-mono text-primary opacity-0 group-hover:opacity-100 transition-opacity">_</span>
              </h3>
              <p className="text-muted text-sm leading-relaxed max-w-3xl">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final Call to Action Banner */}
      <section className="p-12 border-t border-border bg-gradient-to-b from-background-2 to-background text-center flex flex-col items-center">
        <span className="font-mono text-xs uppercase tracking-widest text-primary font-bold mb-3">
          READY TO ELEVATE YOUR REACTION TIME?
        </span>
        <h2 className="text-3xl sm:text-5xl font-medium uppercase tracking-tight mb-6 max-w-2xl">
          Accelerate Your Keystrokes Today
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/practice"
            className="px-8 py-4 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95"
          >
            Start Typing Diagnostic
          </Link>
          <Link
            href="/games"
            className="px-8 py-4 border border-border bg-background-2 font-mono text-xs uppercase tracking-widest text-foreground hover:border-primary transition-colors font-bold"
          >
            Enter Arcade (5 Games)
          </Link>
        </div>
      </section>
    </div>
  );
}
