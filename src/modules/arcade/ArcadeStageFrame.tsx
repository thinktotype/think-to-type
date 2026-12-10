import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from "lucide-react";

export interface ArcadeHudItem {
  label: string;
  value: ReactNode;
  tone?: "cobalt" | "amber" | "danger" | "default";
}

interface ArcadeStageFrameProps {
  title: string;
  category: string;
  icon: ReactNode;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRestart: () => void;
  restartLabel?: string;
  topControls?: ReactNode;
  hudItems: ArcadeHudItem[];
  bottomDock?: ReactNode;
  children: ReactNode;
}

const TONE_CLASS: Record<NonNullable<ArcadeHudItem["tone"]>, string> = {
  cobalt: "text-[#60A5FA]",
  amber: "text-[#F4D35E]",
  danger: "text-red-400",
  default: "text-[#F6EDD6]",
};

/**
 * Immersive browser-viewport frame (Discord Activity style) for all arcade games.
 * Keeps top bar, telemetry strip, dynamic playfield, and bottom input dock within
 * a single 100dvh frame without vertical scrolling across laptop and desktop screens.
 */
export function ArcadeStageFrame({
  title,
  category,
  icon,
  soundEnabled,
  onToggleSound,
  onRestart,
  restartLabel = "Restart (Shift+Enter)",
  topControls,
  hudItems,
  bottomDock,
  children,
}: ArcadeStageFrameProps) {
  const gridColsClass =
    hudItems.length >= 5 ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-2 sm:grid-cols-4";

  return (
    <div className="h-dvh w-full overflow-hidden flex flex-col bg-[#0B0E14] text-[#F6EDD6] select-none">
      {/* Compact Discord-Activity Style Top Bar */}
      <header className="shrink-0 min-h-12 px-3 sm:px-6 py-2 border-b border-white/10 bg-[#121620] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/games"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#F6EDD6] transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit Game</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2.5 min-w-0 pl-1">
            <span className="w-7 h-7 rounded-lg bg-[#2563EB]/20 border border-[#60A5FA]/35 text-[#60A5FA] flex items-center justify-center shrink-0">
              {icon}
            </span>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-sm tracking-tight uppercase truncate">{title}</span>
              <span className="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#93C5FD]">
                {category}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {topControls}
          <button
            type="button"
            onClick={onToggleSound}
            className="p-2 rounded-xl border border-white/10 bg-white/[0.04] hover:border-[#60A5FA] text-[#EAE0C4]/80 hover:text-white transition-colors cursor-pointer"
            title={soundEnabled ? "Mute Sound" : "Enable Sound"}
            aria-label={soundEnabled ? "Mute Sound" : "Enable Sound"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#60A5FA]" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{restartLabel}</span>
          </button>
        </div>
      </header>

      {/* Compact Responsive HUD Strip */}
      <section className="shrink-0 px-3 sm:px-6 py-2 bg-[#0E121A] border-b border-white/10">
        <div className={`max-w-6xl mx-auto grid ${gridColsClass} gap-2`}>
          {hudItems.map((item, idx) => (
            <div
              key={item.label}
              className={`px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.03] flex flex-col justify-center ${
                hudItems.length === 5 && idx === 4 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <span className="font-mono text-[10px] uppercase text-[#EAE0C4]/60 tracking-widest leading-tight">
                {item.label}
              </span>
              <div
                className={`font-mono text-lg sm:text-xl font-bold leading-tight mt-0.5 ${
                  TONE_CLASS[item.tone ?? "default"]
                }`}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Flexible Playfield Container (Scales cleanly between Laptop & Desktop) */}
      <section className="flex-1 min-h-0 px-3 sm:px-6 py-2.5 sm:py-3 flex flex-col overflow-hidden">
        <div className="max-w-6xl w-full mx-auto flex-1 min-h-0 flex flex-col">{children}</div>
      </section>

      {/* Pinned Bottom Typing Dock (Never falls below viewport fold) */}
      {bottomDock ? (
        <footer className="shrink-0 px-3 sm:px-6 py-2.5 border-t border-white/10 bg-[#121620]">
          <div className="max-w-6xl mx-auto">{bottomDock}</div>
        </footer>
      ) : null}
    </div>
  );
}
