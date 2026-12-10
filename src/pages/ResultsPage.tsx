import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Trophy, RotateCcw, Share2, Zap, Activity, Gauge, CheckCircle2, 
  Clock, Sparkles, Gamepad2, ArrowRight, Check
} from "lucide-react";
import { sound } from "@/lib/sound";
import { ContourPattern, StarburstMark } from "@/components/TactileMotifs";

interface TypingResults {
  wpm: number;
  accuracy: number;
  consistency: number;
  rawSpeed: number;
  timeTaken: number;
  charsTyped: number;
  wordsTyped: number;
  correctChars: number;
  incorrectChars: number;
  wpmHistory?: number[];
  rawHistory?: number[];
  errorHistory?: number[];
  missedKeys?: Record<string, number>;
  difficulty?: string;
  completedAt?: string;
  typedText?: string;
  challengeId?: string | null;
  idempotencyKey?: string | null;
}

export function ResultsPage() {
  const navigate = useNavigate();
  const [results, setResults] = useState<TypingResults>({
    wpm: 72,
    accuracy: 98,
    consistency: 85,
    rawSpeed: 76,
    timeTaken: 60,
    charsTyped: 360,
    wordsTyped: 72,
    correctChars: 353,
    incorrectChars: 7,
    wpmHistory: [45, 58, 64, 70, 75, 78, 82, 80, 74, 72],
    rawHistory: [48, 62, 68, 72, 78, 80, 85, 84, 78, 75],
    errorHistory: [0, 1, 0, 0, 2, 0, 0, 1, 0, 0],
    difficulty: "medium",
  });

  const [copied, setCopied] = useState(false);


  const [scoreStatus, setScoreStatus] = useState<"pending" | "saved" | "error" | "unauthorized" | "guest">("pending");
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    // Read from localStorage
    const saved = localStorage.getItem("typingResults");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setResults(prev => ({
          ...prev,
          ...parsed,
          wpmHistory: parsed.wpmHistory && parsed.wpmHistory.length > 0 
            ? parsed.wpmHistory 
            : [parsed.wpm * 0.8, parsed.wpm * 0.9, parsed.wpm, parsed.wpm],
          rawHistory: parsed.rawHistory && parsed.rawHistory.length > 0
            ? parsed.rawHistory
            : (parsed.wpmHistory || []).map((w: number) => w + 2),
          errorHistory: parsed.errorHistory && parsed.errorHistory.length > 0
            ? parsed.errorHistory
            : (parsed.wpmHistory || []).map(() => 0)
        }));

        if (
          typeof parsed.challengeId !== "string" ||
          typeof parsed.typedText !== "string" ||
          typeof parsed.idempotencyKey !== "string"
        ) {
          setScoreStatus("guest");
          return;
        }

        // Only the server-issued challenge and final typed text are submitted.
        // Metrics shown by the browser are never accepted as authoritative.
        fetch("/api/scores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            challengeId: parsed.challengeId,
            typedText: parsed.typedText,
            idempotencyKey: parsed.idempotencyKey,
          }),
        }).then(async (res) => {
          if (res.ok) {
            const data = await res.json() as {
              score?: { wpm: number; accuracy: number; correctChars: number; incorrectChars: number; missedChars: number; durationMs: number };
              newAchievements?: string[];
            };
            if (data.score) {
              setResults((previous) => ({
                ...previous,
                wpm: data.score!.wpm,
                accuracy: data.score!.accuracy,
                charsTyped: data.score!.correctChars + data.score!.incorrectChars,
                correctChars: data.score!.correctChars,
                incorrectChars: data.score!.incorrectChars,
                timeTaken: Math.round(data.score!.durationMs / 1_000),
              }));
            }
            setScoreStatus("saved");
            if (data.newAchievements && data.newAchievements.length > 0) {
              setNewBadges(data.newAchievements);
              sound.playLevelUp(); // you can play a fanfare here
            }
          }
          else if (res.status === 401 || res.status === 403) setScoreStatus("unauthorized");
          else setScoreStatus("error");
        }).catch(() => {
          setScoreStatus("error");
        });

      } catch (e) {
        console.error("Failed to load typing results:", e instanceof Error ? e.name : "unknown");
      }
    }

    // Play subtle fanfare
    sound.playSuccess(600);
  }, []);

  // Compute tier and rank
  const tierInfo = useMemo(() => {
    const w = results.wpm;
    if (w >= 120) return { title: "RAPID", tier: "S+", color: "text-primary border-primary/40 bg-primary/10" };
    if (w >= 90) return { title: "SHARP", tier: "S", color: "text-info border-info/40 bg-info/10" };
    if (w >= 70) return { title: "STEADY", tier: "A", color: "text-blue-400 border-blue-500/40 bg-blue-500/10" };
    if (w >= 50) return { title: "FLUID", tier: "B", color: "text-amber-400 border-amber-500/40 bg-amber-500/10" };
    if (w >= 30) return { title: "BUILDER", tier: "C", color: "text-zinc-400 border-zinc-500/40 bg-zinc-500/10" };
    return { title: "WARMUP", tier: "D", color: "text-zinc-500 border-zinc-700 bg-zinc-900" };
  }, [results.wpm]);

  // Compute XP Progression
  const { xpEarned, currentLevel, levelTitle, xpProgress, xpRequired } = useMemo(() => {
    const base = Math.round(results.wpm * (results.accuracy / 100) * (Math.max(15, results.timeTaken) / 30) * 8);
    const earned = Math.max(25, base);

    // Read or init stored lifetime XP
    let lifetimeXP = 450;
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("operativeLifetimeXP");
      if (stored) {
        lifetimeXP = parseInt(stored) || 450;
      }
    }

    const newLifetime = lifetimeXP + earned;
    const lvl = Math.floor(Math.sqrt(newLifetime / 80)) + 1;
    const currentLvlBaseXP = Math.pow(lvl - 1, 2) * 80;
    const nextLvlXP = Math.pow(lvl, 2) * 80;
    const progressInLvl = newLifetime - currentLvlBaseXP;
    const requiredInLvl = nextLvlXP - currentLvlBaseXP;

    let title = "Key Runner";
    if (lvl >= 10) title = "Grandmaster Typist";
    else if (lvl >= 7) title = "Matrix Specialist";
    else if (lvl >= 4) title = "Senior Operative";
    else if (lvl >= 2) title = "Junior Operator";

    return {
      xpEarned: earned,
      currentLevel: lvl,
      levelTitle: title,
      xpProgress: progressInLvl,
      xpRequired: requiredInLvl,
    };
  }, [results]);

  // Copy share card
  const handleShare = () => {
    const shareText = `⚡ Think to Type Performance\nSpeed: ${results.wpm} WPM (Raw: ${results.rawSpeed})\nAccuracy: ${results.accuracy}%\nRank: ${tierInfo.title} (${tierInfo.tier})\nPlay now at Think to Type!`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    sound.playSuccess(750);
    setTimeout(() => setCopied(false), 2500);
  };

  // Keyboard shortcut: Shift+Enter or Ctrl+R to retry
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.shiftKey && e.key === "Enter") || (e.ctrlKey && e.key === "r")) {
        e.preventDefault();
        navigate("/practice");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  // Prepare SVG graph points from history
  const chartData = useMemo(() => {
    const history = results.wpmHistory && results.wpmHistory.length > 0 ? results.wpmHistory : [results.wpm];
    const rawHist = results.rawHistory && results.rawHistory.length > 0 ? results.rawHistory : history.map(w => w + 2);
    const errHist = results.errorHistory && results.errorHistory.length > 0 ? results.errorHistory : history.map(() => 0);

    const maxWpm = Math.max(100, ...rawHist, results.wpm + 10);
    const minWpm = 0;
    const maxErrors = Math.max(5, ...errHist);
    const width = 800;
    const height = 200;
    const paddingX = 40;
    const paddingY = 20;

    const points = history.map((val, idx) => {
      const x = (idx / Math.max(1, history.length - 1)) * (width - paddingX * 2) + paddingX;
      const y = height - paddingY - ((val - minWpm) / (maxWpm - minWpm)) * (height - paddingY * 2);
      
      const rawVal = rawHist[idx] || val;
      const rawY = height - paddingY - ((rawVal - minWpm) / (maxWpm - minWpm)) * (height - paddingY * 2);
      
      const errVal = errHist[idx] || 0;
      const errY = height - paddingY - (errVal / maxErrors) * (height - paddingY * 2);
      
      // Calculate burst (max wpm up to this point)
      const burstVal = Math.max(...history.slice(0, idx + 1));

      return { x, y, val, sec: idx + 1, rawY, rawVal, errY, errVal, burstVal, idx };
    });

    const wpmPathD = points.reduce((acc, pt, i) => i === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`, "");
    const rawPathD = points.reduce((acc, pt, i) => i === 0 ? `M ${pt.x},${pt.rawY}` : `${acc} L ${pt.x},${pt.rawY}`, "");

    const areaD = points.length > 0
      ? `${wpmPathD} L ${points[points.length - 1].x},${height - paddingY} L ${points[0].x},${height - paddingY} Z`
      : "";

    return { points, wpmPathD, rawPathD, areaD, maxWpm, maxErrors, height, width, paddingX, paddingY };
  }, [results]);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const svgX = xRatio * chartData.width;
    
    // Find nearest point index
    let nearestIdx = 0;
    let minDistance = Infinity;
    chartData.points.forEach((pt, i) => {
      const dist = Math.abs(pt.x - svgX);
      if (dist < minDistance) {
        minDistance = dist;
        nearestIdx = i;
      }
    });
    setHoveredIndex(nearestIdx);
  };

  return (
    <div className="bg-[var(--page-bg)] text-[var(--page-ink)] py-12 md:py-16 px-6 md:px-12 min-h-full">
      <div className="max-w-5xl mx-auto">
        {/* Top Section Tag */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2.5">
            <StarburstMark className="w-5 h-5 text-[#FF6B2B]" />
            <span className="font-mono text-xs font-bold tracking-widest text-[#FF6B2B] uppercase">
              Speed Test Completed
            </span>
          </div>

          <div className="font-mono text-xs text-[var(--page-ink-muted)]">
            Shortcuts: <kbd className="px-2 py-0.5 rounded-md bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6]">Shift</kbd> + <kbd className="px-2 py-0.5 rounded-md bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6]">Enter</kbd> to retry
          </div>
        </div>

        {/* Main Hero Debrief Card */}
        <div className="rounded-[28px] bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6] p-7 md:p-10 mb-8 relative overflow-hidden shadow-[0_26px_60px_-24px_rgba(0,0,0,0.75)]">
          <ContourPattern stroke="#F6EDD6" opacity={0.07} className="absolute inset-0 w-full h-full" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className={`rounded-lg font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 border ${tierInfo.color}`}>
                  Rank {tierInfo.tier} {"//"} {tierInfo.title}
                </span>
                <span className="font-mono text-xs text-[#EAE0C4]/70 uppercase tracking-widest">
                  Difficulty: {results.difficulty || "Standard"}
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight uppercase text-[#FFFDF7]">
                Session Summary
              </h1>
            </div>

            {/* Quick Actions in Header */}
            <div className="flex flex-col items-end gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleShare}
                  className="rounded-full flex items-center gap-2 px-5 py-2.5 border border-white/20 bg-white/5 font-mono text-xs uppercase tracking-widest text-[#F6EDD6] hover:border-[#FF6B2B] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#D8FF3E]" /> : <Share2 className="w-3.5 h-3.5 text-[#EAE0C4]" />}
                  {copied ? "Copied Score" : "Share Score"}
                </button>
                <Link
                  to="/practice"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FF6B2B] text-[#171510] font-mono text-xs uppercase tracking-wider font-bold hover:bg-[#FF844D] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Try Again
                </Link>
              </div>
            
            {/* DB Save Status */}
            {scoreStatus === "saved" && (
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono text-[10px] text-success flex items-center gap-1 uppercase tracking-widest">
                  <CheckCircle2 className="w-3 h-3" /> Score saved to Leaderboard
                </span>
                {newBadges.length > 0 && (
                  <span className="font-mono text-[10px] text-amber-400 flex items-center gap-1 uppercase tracking-widest ">
                    <Trophy className="w-3 h-3" /> Unlocked: {newBadges.join(", ")}
                  </span>
                )}
              </div>
            )}
            {scoreStatus === "unauthorized" && (
              <span className="font-mono text-[10px] text-amber-500 uppercase tracking-widest">
                Log in and set a Username to save scores.
              </span>
            )}
            {scoreStatus === "guest" && (
              <span className="font-mono text-[10px] text-muted uppercase tracking-widest">
                Guest practice is not saved to the leaderboard.
              </span>
            )}
            {scoreStatus === "error" && (
              <span role="alert" className="font-mono text-[10px] text-red-400 uppercase tracking-widest">
                Score could not be saved. Reload this page to retry safely.
              </span>
            )}
          </div>
        </div>

        {/* 4 Core Telemetry Metrics (Includes Tilted Gold & Cream Highlight Tickets) */}
        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 py-8 border-b border-white/10">
          {/* Net WPM Ticket */}
          <motion.div
            whileHover={{ rotate: 0, y: -4 }}
            className="rounded-2xl bg-[#FF6B2B] text-[#171510] p-4 sm:p-5 rotate-[-1.5deg] shadow-lg flex flex-col justify-between"
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 mb-2">
              <Gauge className="w-3.5 h-3.5" /> Net Speed
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-4xl sm:text-5xl font-extrabold text-[#FFFDF7] tracking-tight tabular-nums">
                {results.wpm}
              </span>
              <span className="font-mono text-xs font-bold uppercase">WPM</span>
            </div>
            <span className="font-mono text-[10px] text-[#171510]/80 mt-2">
              5 chars per word
            </span>
          </motion.div>

          {/* Accuracy Ticket */}
          <motion.div
            whileHover={{ rotate: 0, y: -4 }}
            className="rounded-2xl bg-[#FFFDF7] text-[#171510] p-4 sm:p-5 shadow-lg flex flex-col justify-between"
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 mb-2">
              <Activity className="w-3.5 h-3.5 text-[#FF6B2B]" /> Accuracy
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums">
                {results.accuracy}
              </span>
              <span className="font-mono text-xs font-bold uppercase">%</span>
            </div>
            <span className="font-mono text-[10px] text-[#171510]/70 mt-2">
              {results.correctChars} ok • {results.incorrectChars} err
            </span>
          </motion.div>

          {/* Consistency Ticket */}
          <motion.div
            whileHover={{ rotate: 0, y: -4 }}
            className="rounded-2xl bg-[#F4D35E] text-[#171510] p-4 sm:p-5 rotate-[1.5deg] shadow-lg flex flex-col justify-between"
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 mb-2">
              <Zap className="w-3.5 h-3.5" /> Consistency
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums">
                {results.consistency}%
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#171510]/75 mt-2">
              Cadence stability
            </span>
          </motion.div>

          {/* Raw Speed */}
          <div className="rounded-2xl border border-white/15 bg-black/30 p-4 sm:p-5 flex flex-col justify-between">
            <span className="font-mono text-[10px] uppercase text-[#EAE0C4]/70 tracking-widest flex items-center gap-1.5 mb-2">
              <Clock className="w-3.5 h-3.5 text-[#FF6B2B]" /> Raw Speed
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-4xl sm:text-5xl font-extrabold text-[#F6EDD6] tracking-tight tabular-nums">
                {results.rawSpeed}
              </span>
              <span className="font-mono text-xs text-[#EAE0C4]/70 uppercase">WPM</span>
            </div>
            <span className="font-mono text-[10px] text-[#9196A1] mt-2">
              Gross speed
            </span>
          </div>
        </div>

        {/* Speed Velocity Curve (SVG Chart) */}
        <div className="relative z-10 pt-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="font-mono text-xs uppercase tracking-widest text-[#F6EDD6] font-bold">
                Velocity Trajectory (WPM over Time)
              </h3>
            </div>
            <span className="font-mono text-[11px] text-[#F4D35E]">
              Peak: {Math.max(...(results.wpmHistory || [results.wpm]))} WPM
            </span>
          </div>

          <div className="relative w-full h-[220px] rounded-xl bg-background border border-border overflow-visible mt-2">
            {hoveredIndex !== null && chartData.points[hoveredIndex] && (
              <div 
                className="absolute z-10 bg-surface border border-border/50 rounded-sm shadow-xl px-4 py-3 pointer-events-none transform -translate-x-1/2 -translate-y-[120%]"
                style={{ 
                  left: `${(chartData.points[hoveredIndex].x / chartData.width) * 100}%`, 
                  top: `${(chartData.points[hoveredIndex].y / chartData.height) * 100}%`,
                }}
              >
                <div className="flex gap-6 font-mono text-[11px] mb-1">
                  <div className="flex flex-col">
                    <span className="text-muted tracking-widest uppercase mb-0.5">WPM</span>
                    <span className="text-primary font-bold text-lg">{chartData.points[hoveredIndex].val}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-muted tracking-widest uppercase mb-0.5">Raw</span>
                    <span className="text-zinc-300 font-bold text-lg">{chartData.points[hoveredIndex].rawVal}</span>
                  </div>
                </div>
                <div className="flex gap-6 font-mono text-[11px]">
                  <div className="flex flex-col">
                    <span className="text-muted tracking-widest uppercase mb-0.5">Errors</span>
                    <span className="text-red-500 font-bold text-lg">{chartData.points[hoveredIndex].errVal}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-muted tracking-widest uppercase mb-0.5">Burst</span>
                    <span className="text-info font-bold text-lg">{chartData.points[hoveredIndex].burstVal}</span>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-border/50 text-[9px] text-muted text-center tracking-widest uppercase">
                  Time: {chartData.points[hoveredIndex].sec}s
                </div>
              </div>
            )}
            
            <svg
              viewBox={`0 0 ${chartData.width} ${chartData.height}`}
              className="w-full h-full"
              preserveAspectRatio="none"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <defs>
                <linearGradient id="velocityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--sig)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--sig)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal grid lines */}
              <line x1={chartData.paddingX} y1={chartData.paddingY} x2={chartData.width - chartData.paddingX} y2={chartData.paddingY} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
              <line x1={chartData.paddingX} y1={chartData.height/2} x2={chartData.width - chartData.paddingX} y2={chartData.height/2} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
              <line x1={chartData.paddingX} y1={chartData.height - chartData.paddingY} x2={chartData.width - chartData.paddingX} y2={chartData.height - chartData.paddingY} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />

              {/* Vertical Crosshair Line */}
              {hoveredIndex !== null && chartData.points[hoveredIndex] && (
                <line 
                  x1={chartData.points[hoveredIndex].x} 
                  y1={chartData.paddingY} 
                  x2={chartData.points[hoveredIndex].x} 
                  y2={chartData.height - chartData.paddingY} 
                  stroke="rgba(255,255,255,0.15)" 
                  strokeWidth="2"
                />
              )}

              {/* Left Y-axis labels (WPM) */}
              <text x={chartData.paddingX - 10} y={chartData.paddingY + 4} textAnchor="end" className="fill-muted font-mono text-[9px]">
                {chartData.maxWpm}
              </text>
              <text x={chartData.paddingX - 10} y={chartData.height/2 + 4} textAnchor="end" className="fill-muted font-mono text-[9px]">
                {Math.round(chartData.maxWpm / 2)}
              </text>
              <text x={chartData.paddingX - 10} y={chartData.height - chartData.paddingY + 4} textAnchor="end" className="fill-muted font-mono text-[9px]">
                0
              </text>
              
              {/* Left Y-axis title */}
              <text x={10} y={chartData.height / 2} transform={`rotate(-90, 10, ${chartData.height / 2})`} textAnchor="middle" className="fill-muted font-mono text-[9px] tracking-widest">
                Words per Minute
              </text>

              {/* Right Y-axis labels (Errors) */}
              <text x={chartData.width - chartData.paddingX + 10} y={chartData.paddingY + 4} textAnchor="start" className="fill-muted font-mono text-[9px]">
                {chartData.maxErrors}
              </text>
              <text x={chartData.width - chartData.paddingX + 10} y={chartData.height - chartData.paddingY + 4} textAnchor="start" className="fill-muted font-mono text-[9px]">
                0
              </text>

              {/* Right Y-axis title */}
              <text x={chartData.width - 10} y={chartData.height / 2} transform={`rotate(90, ${chartData.width - 10}, ${chartData.height / 2})`} textAnchor="middle" className="fill-muted font-mono text-[9px] tracking-widest">
                Errors
              </text>

              {/* Area Fill */}
              {chartData.areaD && (
                <path d={chartData.areaD} fill="url(#velocityGradient)" />
              )}

              {/* Raw Speed Line (Dashed) */}
              {chartData.rawPathD && (
                <path
                  d={chartData.rawPathD}
                  fill="none"
                  stroke="#52525B"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Main WPM Line Path */}
              {chartData.wpmPathD && (
                <motion.path
                  d={chartData.wpmPathD}
                  fill="none"
                  stroke="var(--sig)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              )}

              {/* Error Dots */}
              {chartData.points.map((pt, i) => (
                pt.errVal > 0 && (
                  <circle
                    key={`err-${i}`}
                    cx={pt.x}
                    cy={pt.errY}
                    r="2.5"
                    className="fill-red-500"
                  />
                )
              ))}

              {/* Data points for WPM and Raw */}
              {chartData.points.map((pt, i) => (
                <g key={`pts-${i}`}>
                  {/* WPM dot */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredIndex === i ? "4" : "2"}
                    className={hoveredIndex === i ? "fill-primary" : "fill-primary opacity-50"}
                  />
                  {/* Raw dot */}
                  <circle
                    cx={pt.x}
                    cy={pt.rawY}
                    r={hoveredIndex === i ? "3" : "0"}
                    className="fill-zinc-300"
                  />
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Session XP & Detailed Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* XP Progression Card */}
        <div className="rounded-3xl md:col-span-1 p-6 bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6] flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[10px] uppercase text-[#EAE0C4]/75 tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FF6B2B]" /> Session XP
              </span>
              <span className="font-mono text-xs text-[#F4D35E] font-bold">
                +{xpEarned} XP
              </span>
            </div>

            <div className="mb-6">
              <span className="block font-mono text-xs text-[#EAE0C4]/65 uppercase">Current Status</span>
              <h4 className="text-2xl font-bold uppercase tracking-tight text-[#FFFDF7]">
                LVL {currentLevel} • {levelTitle}
              </h4>
            </div>

            {/* XP Progress Bar */}
            <div className="mb-2">
              <div className="flex justify-between font-mono text-[11px] text-[#EAE0C4]/75 mb-1.5">
                <span>Next Tier</span>
                <span>{xpProgress} / {xpRequired} XP</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-black/40 border border-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, Math.round((xpProgress / xpRequired) * 100))}%` }}
                  transition={{ duration: 0.6 }}
                  className="h-full bg-[#FF6B2B] rounded-full"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10">
            <p className="font-mono text-[11px] text-[#EAE0C4]/70 leading-relaxed">
              Steady speed and high accuracy raise your XP gain per test.
            </p>
          </div>
        </div>

        {/* Detailed Keystroke Analysis */}
        <div className="rounded-3xl md:col-span-2 p-6 bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6] shadow-lg">
          <h3 className="font-mono text-xs uppercase tracking-widest text-[#FFFDF7] font-bold mb-6 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#FF6B2B]" /> Keystroke Breakdown
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl p-3.5 border border-white/10 bg-black/30">
              <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/65">Test Duration</span>
              <span className="font-mono text-lg font-bold text-[#FFFDF7]">{results.timeTaken}s</span>
            </div>

            <div className="rounded-2xl p-3.5 border border-white/10 bg-black/30">
              <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/65">Total Keystrokes</span>
              <span className="font-mono text-lg font-bold text-[#FFFDF7]">{results.charsTyped}</span>
            </div>

            <div className="rounded-2xl p-3.5 border border-white/10 bg-black/30">
              <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/65">Words Transcribed</span>
              <span className="font-mono text-lg font-bold text-[#FFFDF7]">{results.wordsTyped}</span>
            </div>

            <div className="rounded-2xl p-3.5 border border-white/10 bg-black/30">
              <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/65">Correct Characters</span>
              <span className="font-mono text-lg font-bold text-[#D8FF3E]">{results.correctChars}</span>
            </div>

            <div className="rounded-2xl p-3.5 border border-white/10 bg-black/30">
              <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/65">Error Characters</span>
              <span className="font-mono text-lg font-bold text-[#F87171]">{results.incorrectChars}</span>
            </div>

            <div className="rounded-2xl p-3.5 border border-white/10 bg-black/30">
              <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/65">Error Rate</span>
              <span className="font-mono text-lg font-bold text-[#FFFDF7]">
                {results.charsTyped > 0 ? ((results.incorrectChars / results.charsTyped) * 100).toFixed(1) : "0"}%
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <div className="flex justify-between font-mono text-[11px] text-[#EAE0C4]/75 mb-2">
              <span>Keystroke Ratio</span>
              <span>{results.correctChars} Correct / {results.incorrectChars} Incorrect</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-red-500/30 overflow-hidden flex">
              <div
                className="h-full bg-[#FF6B2B]"
                style={{ width: `${results.accuracy}%` }}
                title={`${results.accuracy}% Correct`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="rounded-3xl p-6 bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
        <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
          <Link
            to="/practice"
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#FF6B2B] text-[#171510] font-mono text-xs uppercase tracking-wider font-bold hover:bg-[#FF844D] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Repeat Test
          </Link>

          <Link
            to="/games"
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/20 bg-white/5 font-mono text-xs uppercase tracking-widest text-[#F6EDD6] hover:border-[#FF6B2B] transition-colors"
          >
            <Gamepad2 className="w-3.5 h-3.5 text-[#FF6B2B]" /> Arcade Mini-Games
          </Link>
        </div>

        <Link
          to="/leaderboard"
          className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#F4D35E] hover:text-[#FF6B2B] transition-colors"
        >
          View Global Standings <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      </div>
    </div>
  );
}
