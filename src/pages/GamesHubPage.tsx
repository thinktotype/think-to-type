import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Binary,
  Brain,
  ChevronRight,
  Gamepad2,
  Gauge,
  Play,
  Rocket,
  Search,
  Swords,
} from "lucide-react";
import { ARCADE_GAMES, type ArcadeGameInfo } from "@/modules/arcade/registry";
import { ContourPattern, StarburstMark } from "@/components/TactileMotifs";

function GameIcon({ name, className = "w-6 h-6" }: { name: ArcadeGameInfo["iconName"]; className?: string }) {
  switch (name) {
    case "Swords":
      return <Swords className={className} />;
    case "Gauge":
      return <Gauge className={className} />;
    case "Rocket":
      return <Rocket className={className} />;
    case "Brain":
      return <Brain className={className} />;
    case "Binary":
      return <Binary className={className} />;
    default:
      return <Gamepad2 className={className} />;
  }
}

/** Live mini kinetic visual tailored to whichever game is spotlighted. */
function SpotlightMotionScene({ slug }: { slug: string }) {
  if (slug === "typing-ninja") {
    const words = ["katana", "reflex", "velocity", "combo"];
    return (
      <div className="relative h-40 rounded-2xl bg-black/45 border border-white/10 overflow-hidden p-4 flex flex-col justify-between">
        <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest text-[#60A5FA]">
          <span>Falling Targets</span>
          <span>Combo ×4</span>
        </div>
        <div className="relative flex-1 flex items-center justify-around">
          {words.map((word, idx) => (
            <motion.span
              key={word}
              animate={{ y: [-10, 12, -10], opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 2.4 + idx * 0.35, repeat: Infinity, ease: "easeInOut" }}
              className="rounded-lg bg-[#2563EB]/25 border border-[#60A5FA]/40 px-2.5 py-1 font-mono text-xs text-[#F6EDD6]"
            >
              {word}
            </motion.span>
          ))}
        </div>
        <motion.div
          animate={{ x: ["-20%", "110%"] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="h-[2px] w-1/3 bg-gradient-to-r from-transparent via-[#60A5FA] to-transparent"
        />
      </div>
    );
  }

  if (slug === "word-race") {
    const racers = [
      { label: "YOU", pct: "84%", color: "bg-[#60A5FA]" },
      { label: "NOVA", pct: "72%", color: "bg-[#F4D35E]" },
      { label: "CIPHER", pct: "66%", color: "bg-[#EAE0C4]/50" },
      { label: "APEX", pct: "58%", color: "bg-white/30" },
    ];
    return (
      <div className="h-40 rounded-2xl bg-black/45 border border-white/10 p-4 flex flex-col justify-between">
        <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest text-[#60A5FA]">
          <span>4-Lane Telemetry</span>
          <span>Live Sprint</span>
        </div>
        <div className="space-y-2.5">
          {racers.map((racer, i) => (
            <div key={racer.label} className="flex items-center gap-3 font-mono text-[10px]">
              <span className="w-12 text-[#EAE0C4]/75">{racer.label}</span>
              <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: "20%" }}
                  animate={{ width: ["35%", racer.pct, "55%", racer.pct] }}
                  transition={{ duration: 3.4 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                  className={`h-full rounded-full ${racer.color}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === "asteroid-defense") {
    return (
      <div className="h-40 rounded-2xl bg-black/45 border border-white/10 p-4 relative overflow-hidden flex items-center justify-between">
        <div className="space-y-2 z-10">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#60A5FA]">
            Orbital Lock
          </div>
          <div className="font-mono text-sm text-[#F6EDD6]">Target: [meteor-9]</div>
          <div className="font-mono text-[11px] text-[#93C5FD]">Shield Integrity: 100%</div>
        </div>
        <div className="relative w-24 h-24 flex items-center justify-center">
          <motion.div
            animate={{ scale: [0.7, 1.15, 0.7], opacity: [0.8, 0.2, 0.8] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            className="absolute inset-0 rounded-full border border-[#60A5FA]"
          />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="w-14 h-14 rounded-full border border-dashed border-[#F4D35E] flex items-center justify-center"
          >
            <Rocket className="w-5 h-5 text-[#60A5FA]" />
          </motion.div>
        </div>
      </div>
    );
  }

  if (slug === "word-puzzle") {
    const tiles = ["R", "H", "Y", "T", "H", "M"];
    return (
      <div className="h-40 rounded-2xl bg-black/45 border border-white/10 p-4 flex flex-col justify-between">
        <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest text-[#F4D35E]">
          <span>Tile Scramble</span>
          <span>60s Round</span>
        </div>
        <div className="flex items-center justify-center gap-2 py-2">
          {tiles.map((letter, idx) => (
            <motion.span
              key={`${letter}-${idx}`}
              animate={{ y: [0, -7, 0], rotate: [0, idx % 2 === 0 ? -4 : 4, 0] }}
              transition={{ duration: 1.8, delay: idx * 0.14, repeat: Infinity, ease: "easeInOut" }}
              className="w-9 h-10 rounded-lg bg-[#F4D35E] text-[#171510] border-b-[3px] border-[#B89B2D] font-mono font-bold text-sm flex items-center justify-center"
            >
              {letter}
            </motion.span>
          ))}
        </div>
        <div className="font-mono text-[10px] text-[#EAE0C4]/65 text-center">
          Type unscrambled word cleanly
        </div>
      </div>
    );
  }

  return (
    <div className="h-40 rounded-2xl bg-black/45 border border-white/10 p-4 flex flex-col justify-between overflow-hidden">
      <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest text-[#60A5FA]">
        <span>Number Matrix</span>
        <span>Top Row + Keypad</span>
      </div>
      <div className="grid grid-cols-4 gap-2 font-mono text-sm font-bold text-center">
        {["4829", "7031", "9504", "1682"].map((code, idx) => (
          <motion.div
            key={code}
            animate={{ opacity: [0.45, 1, 0.45], scale: [0.96, 1.03, 0.96] }}
            transition={{ duration: 1.9, delay: idx * 0.25, repeat: Infinity }}
            className="rounded-lg bg-[#2563EB]/25 border border-[#60A5FA]/35 py-2 text-[#93C5FD]"
          >
            {code}
          </motion.div>
        ))}
      </div>
      <div className="font-mono text-[10px] text-[#EAE0C4]/65">Sequential numeric input stream</div>
    </div>
  );
}

/** Distinct visual card geometry and orientation per game inside the horizontal track. */
const REEL_STYLES: Record<
  string,
  {
    sizeClass: string;
    surfaceClass: string;
    accentText: string;
    ctaClass: string;
    layout: "portrait" | "wide" | "square" | "tilted-gold" | "terminal";
  }
> = {
  "typing-ninja": {
    sizeClass: "w-[275px] sm:w-[295px] h-[345px]",
    surfaceClass: "bg-[#171510] text-[#F6EDD6] border-white/10",
    accentText: "text-[#60A5FA]",
    ctaClass: "bg-[#2563EB] text-[#FFFDF7]",
    layout: "portrait",
  },
  "word-race": {
    sizeClass: "w-[360px] sm:w-[440px] h-[270px] self-end",
    surfaceClass: "bg-[#2563EB] text-[#FFFDF7] border-[#1D4ED8]",
    accentText: "text-[#F4D35E]",
    ctaClass: "bg-[#171510] text-[#F6EDD6]",
    layout: "wide",
  },
  "asteroid-defense": {
    sizeClass: "w-[295px] sm:w-[310px] h-[310px] self-center",
    surfaceClass: "bg-[#FFFDF7] text-[#171510] border-[#171510]/15",
    accentText: "text-[#2563EB]",
    ctaClass: "bg-[#171510] text-[#F6EDD6]",
    layout: "square",
  },
  "word-puzzle": {
    sizeClass: "w-[310px] sm:w-[345px] h-[285px] self-end",
    surfaceClass: "bg-[#F4D35E] text-[#171510] border-[#171510]/15 -rotate-1 hover:rotate-0",
    accentText: "text-[#171510]",
    ctaClass: "bg-[#171510] text-[#F4D35E]",
    layout: "tilted-gold",
  },
  "number-game": {
    sizeClass: "w-[350px] sm:w-[400px] h-[325px]",
    surfaceClass: "bg-[#0F172A] text-[#F6EDD6] border-[#3B82F6]/35",
    accentText: "text-[#60A5FA]",
    ctaClass: "bg-[#3B82F6] text-[#FFFDF7]",
    layout: "terminal",
  },
};

export function GamesHubPage() {
  const [activeTab, setActiveTab] = useState<"ALL" | "EASY" | "MEDIUM" | "HARD">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [spotlightSlug, setSpotlightSlug] = useState<string>(ARCADE_GAMES[0].slug);
  const reelRef = useRef<HTMLDivElement>(null);

  const filteredGames = useMemo(
    () =>
      ARCADE_GAMES.filter((g) => {
        if (activeTab !== "ALL" && g.difficulty.toUpperCase() !== activeTab) return false;
        if (selectedCategory !== "ALL" && g.category.toUpperCase() !== selectedCategory) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            g.title.toLowerCase().includes(q) ||
            g.desc.toLowerCase().includes(q) ||
            g.skills.toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [activeTab, searchQuery, selectedCategory],
  );

  const activeSpotlight =
    filteredGames.find((g) => g.slug === spotlightSlug) ?? filteredGames[0] ?? ARCADE_GAMES[0];

  const scrollReel = (direction: -1 | 1) => {
    if (!reelRef.current) return;
    reelRef.current.scrollBy({ left: direction * 340, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col">
      {/* Cobalt Blue Poster Header */}
      <section className="-mt-[61px] pt-24 pb-16 px-6 md:px-12 bg-[#2563EB] text-[#FFFDF7] relative overflow-hidden">
        <ContourPattern stroke="#171510" opacity={0.14} className="absolute inset-0 w-full h-full" />

        <div className="relative z-10 max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div>
            <div className="flex items-start gap-4 mb-4">
              <StarburstMark className="w-10 h-10 text-[#F6EDD6] shrink-0 mt-1" />
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight uppercase leading-[0.94]">
                Typing
                <br />
                Arcade
              </h1>
            </div>

            <p className="text-[#EFF6FF]/90 text-base md:text-lg max-w-2xl leading-relaxed">
              Five distinct skill modes—falling target slicing, four-lane speed sprints, orbital defense, anagram unscramble rounds, and keypad drills.
            </p>
          </div>

          <motion.div
            whileHover={{ rotate: 0, y: -5 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="rounded-3xl bg-[#F4D35E] text-[#171510] p-6 rotate-[2deg] shadow-[0_24px_50px_-20px_rgba(23,21,16,0.55)] font-mono text-xs flex flex-col gap-2.5 shrink-0 w-full lg:w-[320px]"
          >
            <div className="font-bold uppercase tracking-widest flex items-center gap-2 pb-2 border-b border-[#171510]/15">
              Arcade Controls
            </div>
            <div className="font-medium">• Shift + Enter: Instant restart</div>
            <div className="font-medium">• Zero-latency synthesized audio FX</div>
            <div className="font-medium">• Scroll horizontally to inspect cabinets</div>
          </motion.div>
        </div>
      </section>

      {/* Cream Editorial Stage */}
      <section className="bg-[#F6EDD6] text-[#171510] py-12 md:py-16 px-6 md:px-12 flex-1 overflow-x-clip">
        <div className="max-w-6xl mx-auto">
          {/* Asymmetric 7/5 Interactive Spotlight Stage */}
          {filteredGames.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-14">
              {/* Heavy 7-col Kinetic Stage */}
              <motion.div
                key={`stage-${activeSpotlight.slug}`}
                initial={{ opacity: 0.75, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="lg:col-span-7 rounded-[32px] bg-[#171510] text-[#F6EDD6] p-7 sm:p-9 relative overflow-hidden shadow-2xl"
              >
                <ContourPattern stroke="#60A5FA" opacity={0.1} className="absolute inset-0 w-full h-full" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#60A5FA] font-semibold">
                      Featured Cabinet · {activeSpotlight.category}
                    </span>
                    <span className="font-mono text-xs uppercase tracking-widest text-[#EAE0C4]/75">
                      {activeSpotlight.difficulty}
                    </span>
                  </div>

                  <SpotlightMotionScene slug={activeSpotlight.slug} />

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="font-mono text-xs text-[#EAE0C4]/80">{activeSpotlight.skills}</div>
                    <span className="font-mono text-[11px] text-[#60A5FA]">Hover or click a cabinet below</span>
                  </div>
                </div>
              </motion.div>

              {/* Offset 5-col Tilted Editorial Play Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`card-${activeSpotlight.slug}`}
                  initial={{ opacity: 0, x: 14, rotate: 0 }}
                  animate={{ opacity: 1, x: 0, rotate: -1.5 }}
                  exit={{ opacity: 0, x: -10 }}
                  whileHover={{ rotate: 0, y: -4 }}
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  className="lg:col-span-5 lg:-ml-6 rounded-[28px] bg-[#FFFDF7] border border-[#171510]/15 p-7 sm:p-8 shadow-xl relative z-20"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#2563EB] text-[#FFFDF7] flex items-center justify-center">
                      <GameIcon name={activeSpotlight.iconName} />
                    </div>
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[#2563EB] font-bold">
                        Selected Mode
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight leading-none">
                        {activeSpotlight.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-[#171510]/80 leading-relaxed mb-7">
                    {activeSpotlight.desc}
                  </p>

                  <Link
                    to={`/games/${activeSpotlight.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2563EB] text-[#FFFDF7] py-3.5 px-6 font-mono text-xs uppercase tracking-widest font-bold hover:bg-[#1D4ED8] transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Launch {activeSpotlight.title}
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {/* Filter Strip + Horizontal Reel Arrow Controls */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-6 pb-5 border-b border-[#171510]/15">
            <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-[#171510] p-1.5 shadow-md">
              {(["ALL", "EASY", "MEDIUM", "HARD"] as const).map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`relative px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors cursor-pointer ${
                      active ? "text-[#FFFDF7] font-bold" : "text-[#EAE0C4]/80 rounded-xl hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="arcade-difficulty-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#2563EB]"
                      />
                    )}
                    <span className="relative z-10">{tab === "ALL" ? "All Levels" : tab}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-none sm:w-56">
                <Search className="w-4 h-4 text-[#171510]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter games..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FFFDF7] border border-[#171510]/20 text-[#171510] font-mono text-xs placeholder:text-[#171510]/45 focus:outline-none focus:border-[#2563EB] transition-colors"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter games by category"
                className="rounded-2xl px-3.5 py-2.5 bg-[#FFFDF7] border border-[#171510]/20 text-[#171510] font-mono text-xs uppercase tracking-wider focus:outline-none focus:border-[#2563EB] cursor-pointer"
              >
                <option value="ALL">All Categories</option>
                <option value="REFLEX">Reflex</option>
                <option value="SPEED">Speed</option>
                <option value="ACTION">Action</option>
                <option value="PUZZLE">Puzzle</option>
                <option value="NUMBERS">Numbers</option>
              </select>

              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  type="button"
                  onClick={() => scrollReel(-1)}
                  aria-label="Scroll games left"
                  className="w-10 h-10 rounded-full border border-[#171510]/25 flex items-center justify-center text-[#171510] hover:bg-[#171510] hover:text-[#F6EDD6] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollReel(1)}
                  aria-label="Scroll games right"
                  className="w-10 h-10 rounded-full bg-[#2563EB] text-[#FFFDF7] flex items-center justify-center hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Intentional Horizontal Snap-Scrolling Cabinet Reel with Distinct Card Orientations */}
          {filteredGames.length === 0 ? (
            <div className="rounded-3xl text-center py-16 bg-[#171510] text-[#F6EDD6]">
              <p className="font-mono text-[#EAE0C4]/80 text-sm uppercase tracking-widest mb-4">
                No arcade games found matching filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("ALL");
                  setSelectedCategory("ALL");
                  setSearchQuery("");
                }}
                className="rounded-full px-6 py-2.5 bg-[#2563EB] text-[#FFFDF7] font-mono text-xs uppercase tracking-widest font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="relative">
              <div
                ref={reelRef}
                tabIndex={0}
                aria-label="Horizontal arcade cabinet reel"
                className="flex gap-6 overflow-x-auto snap-x snap-mandatory py-4 px-1 no-scrollbar items-end focus:outline-none"
              >
                {filteredGames.map((game, idx) => {
                  const styleSpec = REEL_STYLES[game.slug] ?? REEL_STYLES["typing-ninja"];
                  const isFocused = activeSpotlight.slug === game.slug;

                  return (
                    <motion.div
                      key={game.slug}
                      onMouseEnter={() => setSpotlightSlug(game.slug)}
                      onClick={() => setSpotlightSlug(game.slug)}
                      whileHover={{ y: -8 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                      className={`shrink-0 snap-start rounded-[28px] border p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden cursor-pointer transition-shadow ${
                        styleSpec.sizeClass
                      } ${styleSpec.surfaceClass} ${
                        isFocused ? "ring-2 ring-[#2563EB] shadow-2xl" : "shadow-lg"
                      }`}
                    >
                      {styleSpec.layout === "wide" ? (
                        /* Wide Two-Column Sprint Card Layout */
                        <>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-75">
                                0{idx + 1} · {game.category}
                              </span>
                              <h3 className="text-3xl font-bold uppercase tracking-tight mt-1">
                                {game.title}
                              </h3>
                            </div>
                            <GameIcon name={game.iconName} className={`w-7 h-7 shrink-0 ${styleSpec.accentText}`} />
                          </div>

                          <p className="text-sm opacity-90 leading-relaxed line-clamp-2 my-3">
                            {game.desc}
                          </p>

                          <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/20">
                            <span className="font-mono text-[11px] opacity-85">{game.difficulty} Pace</span>
                            <Link
                              to={`/games/${game.slug}`}
                              onClick={(e) => e.stopPropagation()}
                              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider ${styleSpec.ctaClass} hover:opacity-90`}
                            >
                              Play <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </>
                      ) : styleSpec.layout === "portrait" ? (
                        /* Tall Vertical Poster Cabinet Layout */
                        <>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-[#60A5FA]">0{idx + 1}</span>
                            <GameIcon name={game.iconName} className="w-5 h-5 text-[#60A5FA]" />
                          </div>

                          <div className="my-auto py-4">
                            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#EAE0C4]/60 mb-2">
                              {game.category} · {game.difficulty}
                            </div>
                            <h3 className="text-3xl font-bold uppercase leading-[0.94] mb-4">
                              {game.title}
                            </h3>
                            <p className="text-xs text-[#EAE0C4]/75 leading-relaxed line-clamp-3">
                              {game.desc}
                            </p>
                          </div>

                          <Link
                            to={`/games/${game.slug}`}
                            onClick={(e) => e.stopPropagation()}
                            className={`inline-flex items-center justify-between rounded-full px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider ${styleSpec.ctaClass}`}
                          >
                            <span>Play Now</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </>
                      ) : (
                        /* Compact Square / Gold Ticket / Terminal Layout */
                        <>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-2xl font-bold uppercase tracking-tight leading-tight max-w-[190px]">
                              {game.title}
                            </h3>
                            <GameIcon name={game.iconName} className={`w-6 h-6 shrink-0 ${styleSpec.accentText}`} />
                          </div>

                          <p className="text-xs sm:text-sm opacity-80 leading-relaxed line-clamp-3 my-4">
                            {game.desc}
                          </p>

                          <div className="flex items-center justify-between gap-3 pt-3 border-t border-current/15">
                            <span className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                              {game.skills.split("•")[0].trim()}
                            </span>
                            <Link
                              to={`/games/${game.slug}`}
                              onClick={(e) => e.stopPropagation()}
                              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider ${styleSpec.ctaClass}`}
                            >
                              Play <Play className="w-3 h-3 fill-current" />
                            </Link>
                          </div>
                        </>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom Standings Banner */}
          <div className="mt-14 rounded-3xl p-8 bg-[#171510] text-[#F6EDD6] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <ContourPattern stroke="#60A5FA" opacity={0.09} className="absolute inset-0 w-full h-full" />
            <div className="relative z-10">
              <h4 className="font-mono text-sm font-bold uppercase tracking-widest text-[#60A5FA] mb-1">
                Arcade High Scores
              </h4>
              <p className="text-[#EAE0C4]/80 text-xs sm:text-sm leading-relaxed max-w-xl">
                Each game tracks your scores and combo streaks. Challenge personal records and rise through global standings.
              </p>
            </div>
            <Link
              to="/leaderboard"
              className="relative z-10 rounded-full px-6 py-3 bg-[#F6EDD6] text-[#171510] font-mono text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors whitespace-nowrap"
            >
              View Global Leaderboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
