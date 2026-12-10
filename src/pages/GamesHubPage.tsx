import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Swords, Gauge, Rocket, Brain, Binary, Gamepad2, Star, Play, Search } from "lucide-react";
import { ARCADE_GAMES, type ArcadeGameInfo } from "@/modules/arcade/registry";

function GameIcon({ name }: { name: ArcadeGameInfo["iconName"] }) {
  const className = "w-6 h-6 text-primary group-hover:scale-110 transition-transform";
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
    <div className="container mx-auto px-6 py-12 md:py-20 max-w-6xl">
      {/* Category header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-8 h-[1px] bg-primary" />
        <span className="font-mono text-[10px] tracking-widest text-muted uppercase">Typing Arcade</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight uppercase mb-4">
            Typing Arcade
          </h1>
          <p className="text-muted text-base md:text-lg max-w-2xl leading-relaxed">
            Enhance your typing speed, reflexes, and precision through interactive mini-games. Built with retro audio synthesis and real-time mechanics.
          </p>
        </div>

        {/* Quick Legend Info */}
        <div className="rounded-2xl border border-border bg-background-2 p-4 font-mono text-[11px] text-muted flex flex-col gap-1.5 shrink-0">
          <div className="text-foreground font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" /> ARCADE CONTROLS
          </div>
          <div>• Shift + Enter: Instant game restart</div>
          <div>• Zero latency synthesized audio FX</div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
        {/* Difficulty Tabs */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-background-2 border border-border p-1">
          {(["ALL", "EASY", "MEDIUM", "HARD"] as const).map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors cursor-pointer ${
                  active ? "text-[#0E0F12] font-semibold" : "text-muted rounded-lg hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="arcade-difficulty-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-primary"
                  />
                )}
                <span className="relative z-10">{tab === "ALL" ? "All Levels" : tab}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Category Filter */}
        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter games..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-background-2 border border-border text-foreground font-mono text-xs placeholder:text-muted/60 focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter games by category"
            className="rounded-xl px-3 py-2 bg-background-2 border border-border text-foreground font-mono text-xs uppercase tracking-wider focus:outline-none focus:border-primary cursor-pointer"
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

      {/* Games Cards Grid */}
      {filteredGames.length === 0 ? (
        <div className="rounded-2xl text-center py-16 border border-border bg-background-2">
          <p className="font-mono text-muted text-sm uppercase tracking-widest mb-4">No arcade games found matching filters.</p>
          <button
            onClick={() => {
              setActiveTab("ALL");
              setSelectedCategory("ALL");
              setSearchQuery("");
            }}
            className="rounded-xl px-4 py-2 bg-primary text-[#0E0F12] font-mono text-xs uppercase tracking-widest font-bold"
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
              whileHover={{ y: -7 }}
              transition={{
                opacity: { duration: 0.25, delay: idx * 0.05 },
                y: { type: "spring", stiffness: 360, damping: 24 },
              }}
              className="rounded-2xl flex flex-col justify-between p-6 sm:p-7 border border-border bg-background-2 group hover:border-primary/60 hover:shadow-[0_22px_45px_-22px_rgba(242,100,48,0.4)] transition-colors duration-200 relative overflow-hidden"
            >
              {/* Animated top highlight bar on hover */}
              <div className="absolute top-0 left-0 w-full h-1 bg-primary scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />

              <div>
                {/* Top Badges */}
                <div className="flex items-center justify-between gap-2 mb-6">
                  <span className="rounded-lg font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 border border-border bg-background text-muted">
                    {game.category}
                  </span>
                  <span className={`rounded-lg font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 border ${game.badgeColor}`}>
                    {game.difficulty}
                  </span>
                </div>

                {/* Icon & Title */}
                <div className="w-11 h-11 rounded-xl border border-border bg-surface flex items-center justify-center mb-5 group-hover:border-primary/60 group-hover:rotate-6 transition-all duration-200">
                  <GameIcon name={game.iconName} />
                </div>

                <h3 className="text-2xl font-medium tracking-tight uppercase mb-3 flex items-center justify-between group-hover:text-primary transition-colors">
                  <span>{game.title}</span>
                </h3>

                {/* Star Rating */}
                <div className="flex items-center gap-1 mb-4 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < game.stars ? "fill-amber-400" : "text-border/60 fill-none"}`}
                    />
                  ))}
                </div>

                <p className="text-muted text-sm leading-relaxed mb-6 line-clamp-3">
                  {game.desc}
                </p>

                <div className="border-t border-border/60 pt-4 mb-6">
                  <span className="font-mono text-[10px] uppercase text-muted tracking-widest block mb-1">
                    Skills Trained
                  </span>
                  <span className="font-mono text-xs text-foreground/90">
                    {game.skills}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <Link
                to={`/games/${game.slug}`}
                className="flex items-center justify-center gap-2 font-mono text-xs tracking-widest uppercase px-6 py-3.5 rounded-xl border border-border bg-surface text-foreground hover:bg-primary hover:text-[#0E0F12] hover:border-primary transition-all duration-150 font-bold"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Play Now
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Footer Info Banner */}
      <div className="mt-16 rounded-2xl p-8 border border-border bg-background-2 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h4 className="font-mono text-sm uppercase tracking-widest text-primary mb-1">Arcade High Scores</h4>
          <p className="text-muted text-xs leading-relaxed max-w-xl">
            Each game logs your scores and maximum combo multipliers. Challenge your personal records and rise through the global ranks.
          </p>
        </div>
        <Link
          to="/leaderboard"
          className="rounded-xl px-6 py-3 border border-border bg-background font-mono text-xs uppercase tracking-widest text-foreground hover:border-primary transition-colors whitespace-nowrap"
        >
          View Global Leaderboard
        </Link>
      </div>
    </div>
  );
}
