"use client";

import { useState } from "react";
import Link from "next/link";
import { Swords, Gauge, Rocket, Brain, Binary, Star, Play, Search, Filter } from "lucide-react";

interface GameInfo {
  slug: string;
  title: string;
  icon: typeof Swords;
  category: "Reflex" | "Speed" | "Action" | "Puzzle" | "Numbers";
  difficulty: "Easy" | "Medium" | "Hard";
  stars: number;
  desc: string;
  skills: string;
  badgeColor: string;
}

const GAMES: GameInfo[] = [
  {
    slug: "typing-ninja",
    title: "Typing Ninja",
    icon: Swords,
    category: "Reflex",
    difficulty: "Hard",
    stars: 5,
    desc: "Slice falling words with katana speed before they strike the ground. Chain uninterrupted combos for massive point multipliers.",
    skills: "Reaction Speed • Combo Multipliers • Reflex",
    badgeColor: "text-red-400 border-red-500/30 bg-red-500/10",
  },
  {
    slug: "word-race",
    title: "Word Race",
    icon: Gauge,
    category: "Speed",
    difficulty: "Medium",
    stars: 5,
    desc: "Compete in high-velocity 4-lane circuit races against AI drivers (Nova, Cipher, and Apex). First across the finish line takes the gold trophy.",
    skills: "Sustained WPM • Precision Pacing • Racing Telemetry",
    badgeColor: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  },
  {
    slug: "asteroid-defense",
    title: "Asteroid Defense",
    icon: Rocket,
    category: "Action",
    difficulty: "Medium",
    stars: 5,
    desc: "Defend your orbital planetary station from incoming meteorites. Swivel your laser turret and disintegrate threats before shield breach.",
    skills: "Target Acquisition • Laser Cannon • Wave Defense",
    badgeColor: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  {
    slug: "word-puzzle",
    title: "Word Puzzle",
    icon: Brain,
    category: "Puzzle",
    difficulty: "Easy",
    stars: 4,
    desc: "Decipher scrambled cybernetic anagrams with tactical intelligence hints. Stack streaks before the 60-second timer expires.",
    skills: "Anagram Solving • Vocabulary • Speed Deciphering",
    badgeColor: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
  {
    slug: "number-game",
    title: "Number Matrix",
    icon: Binary,
    category: "Numbers",
    difficulty: "Medium",
    stars: 4,
    desc: "Descend into the numerical code matrix. Train rapid numpad and top-row number keys against descending digit streams.",
    skills: "Numpad Velocity • Numerical Accuracy • PIN Entry",
    badgeColor: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10",
  },
];

export default function GamesHubPage() {
  const [activeTab, setActiveTab] = useState<"ALL" | "EASY" | "MEDIUM" | "HARD">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const filteredGames = GAMES.filter(g => {
    // Difficulty filter
    if (activeTab !== "ALL" && g.difficulty.toUpperCase() !== activeTab) return false;
    // Category filter
    if (selectedCategory !== "ALL" && g.category.toUpperCase() !== selectedCategory) return false;
    // Search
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
        <span className="font-mono text-[10px] tracking-widest text-muted uppercase">Arcade // Section 02</span>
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
        <div className="border border-border bg-background-2 p-4 font-mono text-[11px] text-muted flex flex-col gap-1.5 shrink-0">
          <div className="text-foreground font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" /> ARCADE PROTOCOL
          </div>
          <div>• Shift + Enter: Instant game restart</div>
          <div>• Zero latency synthesized audio FX</div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
        {/* Difficulty Tabs */}
        <div className="flex items-center gap-1 bg-background-2 border border-border p-1">
          {(["ALL", "EASY", "MEDIUM", "HARD"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
                activeTab === tab
                  ? "bg-primary text-background font-bold shadow-sm"
                  : "text-muted hover:text-foreground hover:bg-background"
              }`}
            >
              {tab === "ALL" ? "All Levels" : tab}
            </button>
          ))}
        </div>

        {/* Search & Category Filter */}
        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Filter games..."
              className="w-full pl-9 pr-4 py-2 bg-background-2 border border-border text-foreground font-mono text-xs placeholder:text-muted/60 focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            aria-label="Filter games by category"
            className="px-3 py-2 bg-background-2 border border-border text-foreground font-mono text-xs uppercase tracking-wider focus:outline-none focus:border-primary cursor-pointer"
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
        <div className="text-center py-16 border border-border bg-background-2">
          <p className="font-mono text-muted text-sm uppercase tracking-widest mb-4">No arcade games found matching filters.</p>
          <button
            onClick={() => {
              setActiveTab("ALL");
              setSelectedCategory("ALL");
              setSearchQuery("");
            }}
            className="px-4 py-2 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGames.map(game => {
            const Icon = game.icon;
            return (
              <div
                key={game.slug}
                className="flex flex-col justify-between p-6 sm:p-8 border border-border bg-background-2 group hover:border-primary transition-all duration-200 relative overflow-hidden"
              >
                {/* Neon highlight top bar on hover */}
                <div className="absolute top-0 left-0 w-full h-0.5 bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />

                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-6">
                    <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 border border-border bg-background text-muted">
                      {game.category}
                    </span>
                    <span className={`font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 border ${game.badgeColor}`}>
                      {game.difficulty}
                    </span>
                  </div>

                  {/* Icon & Title */}
                  <div className="w-12 h-12 rounded-none border border-border bg-background flex items-center justify-center mb-5 group-hover:border-primary/60 transition-colors">
                    <Icon className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                  </div>

                  <h3 className="text-2xl font-medium tracking-tight uppercase mb-3 flex items-center justify-between">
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
                  href={`/games/${game.slug}`}
                  className="flex items-center justify-center gap-2 font-mono text-xs tracking-widest uppercase px-6 py-3.5 border border-border bg-background text-foreground hover:bg-primary hover:text-background hover:border-primary transition-all duration-150 font-bold group-hover:shadow-[0_0_15px_rgba(216,255,62,0.2)]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Play Now
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Info Banner */}
      <div className="mt-16 p-8 border border-border bg-background-2/60 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h4 className="font-mono text-sm uppercase tracking-widest text-primary mb-1">Arcade High Scores</h4>
          <p className="text-muted text-xs leading-relaxed max-w-xl">
            Each game logs your scores and maximum combo multipliers. Challenge your personal records and rise through the global ranks.
          </p>
        </div>
        <Link
          href="/leaderboard"
          className="px-6 py-3 border border-border bg-background font-mono text-xs uppercase tracking-widest text-foreground hover:border-primary transition-colors whitespace-nowrap"
        >
          View Global Leaderboard
        </Link>
      </div>
    </div>
  );
}
