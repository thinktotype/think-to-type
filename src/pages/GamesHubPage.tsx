import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Swords, Gauge, Rocket, Brain, Binary, Gamepad2, Star, Play, Search } from "lucide-react";
import { ARCADE_GAMES, type ArcadeGameInfo } from "@/modules/arcade/registry";
import { ContourPattern, StarburstMark } from "@/components/TactileMotifs";

function GameIcon({ name }: { name: ArcadeGameInfo["iconName"] }) {
  const className = "w-6 h-6 text-[#171510] group-hover:scale-110 transition-transform";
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

export function GamesHubPage() {
  const [activeTab, setActiveTab] = useState<"ALL" | "EASY" | "MEDIUM" | "HARD">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const filteredGames = ARCADE_GAMES.filter((g) => {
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
  });

  return (
    <div className="flex flex-col">
      {/* Vermilion Poster Arcade Hero */}
      <section className="-mt-[61px] pt-24 pb-16 px-6 md:px-12 bg-[#FF6B2B] text-[#FFFDF7] relative overflow-hidden">
        <ContourPattern stroke="#171510" opacity={0.14} className="absolute inset-0 w-full h-full" />

        <div className="relative z-10 max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#171510] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F6EDD6] mb-6">
              <Gamepad2 className="w-3.5 h-3.5 text-[#FF6B2B]" />
              Skill Games
            </div>

            <div className="flex items-start gap-4 mb-4">
              <StarburstMark className="w-10 h-10 text-[#F6EDD6] shrink-0 mt-1" />
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight uppercase leading-[0.94]">
                Typing
                <br />
                Arcade
              </h1>
            </div>

            <p className="text-[#FFF7E6]/90 text-base md:text-lg max-w-2xl leading-relaxed">
              Enhance typing speed, reflexes, and precision through five interactive mini-games built with Web Audio synthesis and real-time scoring.
            </p>
          </div>

          {/* Tilted Floating Warm-Gold Quick Controls Ticket */}
          <motion.div
            whileHover={{ rotate: 0, y: -5 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="rounded-3xl bg-[#F4D35E] text-[#171510] p-6 rotate-[2deg] shadow-[0_24px_50px_-20px_rgba(23,21,16,0.55)] font-mono text-xs flex flex-col gap-2.5 shrink-0 w-full lg:w-[320px]"
          >
            <div className="font-bold uppercase tracking-widest flex items-center gap-2 pb-2 border-b border-[#171510]/15">
              Arcade Controls
            </div>
            <div className="font-medium">• Shift + Enter: Instant game restart</div>
            <div className="font-medium">• Zero-latency synthesized audio FX</div>
            <div className="font-medium">• Combo multipliers + global ranks</div>
          </motion.div>
        </div>
      </section>

      {/* Cream Editorial Stage */}
      <section className="bg-[#F6EDD6] text-[#171510] py-14 md:py-20 px-6 md:px-12 flex-1">
        <div className="max-w-6xl mx-auto">
          {/* Filter and Search Controls */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-10 pb-6 border-b border-[#171510]/15">
            <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-[#171510] p-1.5 shadow-md">
              {(["ALL", "EASY", "MEDIUM", "HARD"] as const).map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`relative px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors cursor-pointer ${
                      active ? "text-[#171510] font-bold" : "text-[#EAE0C4]/80 rounded-xl hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="arcade-difficulty-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#FF6B2B]"
                      />
                    )}
                    <span className="relative z-10">{tab === "ALL" ? "All Levels" : tab}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-full md:w-64">
                <Search className="w-4 h-4 text-[#171510]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter games..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FFFDF7] border border-[#171510]/20 text-[#171510] font-mono text-xs placeholder:text-[#171510]/45 focus:outline-none focus:border-[#171510] transition-colors"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter games by category"
                className="rounded-2xl px-3.5 py-2.5 bg-[#FFFDF7] border border-[#171510]/20 text-[#171510] font-mono text-xs uppercase tracking-wider focus:outline-none focus:border-[#171510] cursor-pointer"
              >
                <option value="ALL">All Categories</option>
                <option value="REFLEX">Reflex</option>
                <option value="SPEED">Speed</option>
                <option value="ACTION">Action</option>
                <option value="PUZZLE">Puzzle</option>
                <option value="NUMBERS">Numbers</option>
              </select>
            </div>
          </div>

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
                className="rounded-full px-6 py-2.5 bg-[#FF6B2B] text-[#171510] font-mono text-xs uppercase tracking-widest font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGames.map((game, idx) => (
                <motion.div
                  key={game.slug}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -8, scale: 1.01 }}
                  transition={{
                    opacity: { duration: 0.25, delay: idx * 0.05 },
                    y: { type: "spring", stiffness: 360, damping: 24 },
                  }}
                  className="rounded-3xl flex flex-col justify-between p-6 sm:p-7 border border-[#171510]/15 bg-[#171510] text-[#F6EDD6] group hover:border-[#FF6B2B] hover:shadow-[0_24px_50px_-20px_rgba(23,21,16,0.7)] transition-colors duration-200 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1 bg-[#FF6B2B] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-6">
                      <span className="rounded-lg font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 border border-white/15 bg-white/5 text-[#EAE0C4]">
                        {game.category}
                      </span>
                      <span className="rounded-lg font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 bg-[#FF6B2B]/20 border border-[#FF6B2B]/40 text-[#FF844D]">
                        {game.difficulty}
                      </span>
                    </div>

                    <div className="w-12 h-12 rounded-2xl bg-[#FF6B2B] flex items-center justify-center mb-5 group-hover:rotate-6 transition-transform duration-200">
                      <GameIcon name={game.iconName} />
                    </div>

                    <h3 className="text-2xl font-bold tracking-tight uppercase mb-3 text-[#FFFDF7] group-hover:text-[#FF6B2B] transition-colors">
                      {game.title}
                    </h3>

                    <div className="flex items-center gap-1 mb-4 text-[#F4D35E]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${i < game.stars ? "fill-[#F4D35E]" : "text-white/20 fill-none"}`}
                        />
                      ))}
                    </div>

                    <p className="text-[#EAE0C4]/75 text-sm leading-relaxed mb-6 line-clamp-3">
                      {game.desc}
                    </p>

                    <div className="border-t border-white/10 pt-4 mb-6">
                      <span className="font-mono text-[10px] uppercase text-[#9196A1] tracking-widest block mb-1">
                        Skills Trained
                      </span>
                      <span className="font-mono text-xs text-[#F6EDD6]">
                        {game.skills}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/games/${game.slug}`}
                    className="flex items-center justify-center gap-2 font-mono text-xs tracking-widest uppercase px-6 py-3.5 rounded-full bg-[#FF6B2B] text-[#171510] hover:bg-[#FF844D] transition-all duration-150 font-bold"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Play Now
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {/* Footer Info Banner */}
          <div className="mt-16 rounded-3xl p-8 bg-[#171510] text-[#F6EDD6] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <ContourPattern stroke="#F6EDD6" opacity={0.07} className="absolute inset-0 w-full h-full" />
            <div className="relative z-10">
              <h4 className="font-mono text-sm font-bold uppercase tracking-widest text-[#FF6B2B] mb-1">
                Arcade High Scores
              </h4>
              <p className="text-[#EAE0C4]/80 text-xs sm:text-sm leading-relaxed max-w-xl">
                Each game tracks your scores and maximum combo multipliers. Challenge personal records and rise through global ranks.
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
