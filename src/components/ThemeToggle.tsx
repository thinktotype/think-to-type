import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import type { ThemePreference } from "@/lib/theme";

const OPTIONS: Array<{ id: ThemePreference; label: string; Icon: typeof Sun }> = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
  { id: "system", label: "System", Icon: Monitor },
];

/** Three-way theme mode selector supporting Light, Dark (charcoal), and System. */
export function ThemeToggle({ variant = "compact" }: { variant?: "compact" | "full" }) {
  const { theme, setTheme } = useTheme();

  if (variant === "full") {
    return (
      <div
        role="group"
        aria-label="Theme mode"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/15 bg-[#1B1D23] p-1"
      >
        {OPTIONS.map(({ id, label, Icon }) => {
          const active = theme === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTheme(id)}
              aria-pressed={active}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                active
                  ? "bg-[#F6EDD6] text-[#171510] font-bold shadow-sm"
                  : "text-[#EAE0C4]/75 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className="inline-flex items-center rounded-full border border-white/20 bg-[#171510]/75 backdrop-blur-sm p-0.5 shadow-sm"
    >
      {OPTIONS.map(({ id, label, Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-label={`${label} mode`}
            aria-pressed={active}
            title={`${label} mode`}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              active
                ? "bg-[#F6EDD6] text-[#171510] shadow-xs"
                : "text-[#EAE0C4]/75 hover:text-white"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        );
      })}
    </div>
  );
}
