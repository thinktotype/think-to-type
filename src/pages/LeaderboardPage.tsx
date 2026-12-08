import { useEffect, useState } from "react";
import { Award, Clock, Medal, Trophy, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface LeaderboardApiScore {
  wpm: number;
  accuracy: number;
  gameMode: string;
  createdAt: string;
  user?: { username?: string | null };
}

const MODE_FILTERS = [
  { id: "all", label: "Overall Best" },
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "html", label: "HTML" },
] as const;

export function LeaderboardPage() {
  const { previewMode } = useAuth();
  const [selectedMode, setSelectedMode] = useState<string>("all");
  const [leaders, setLeaders] = useState<Array<{ rank: number; name: string; wpm: number; acc: number }>>([]);
  const [loading, setLoading] = useState<boolean>(!previewMode);
  const [notice, setNotice] = useState<string>(
    previewMode ? "Preview sandbox mode: global rankings are disabled in UI previews." : "",
  );

  useEffect(() => {
    if (previewMode) {
      setLeaders([]);
      setLoading(false);
      setNotice("Preview sandbox mode: global rankings are disabled in UI previews.");
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotice("");

    fetch(`/api/scores?gameMode=${encodeURIComponent(selectedMode)}&limit=50`, {
      cache: "no-store",
    })
      .then(async (response) => {
        if (response.status === 404) {
          throw new Error("preview");
        }
        if (response.status === 429) {
          throw new Error("rate_limited");
        }
        if (!response.ok) {
          throw new Error("unavailable");
        }
        return (await response.json()) as { scores?: LeaderboardApiScore[] };
      })
      .then((data) => {
        if (cancelled) return;
        const rows = Array.isArray(data.scores) ? data.scores : [];
        setLeaders(
          rows.map((row, index) => ({
            rank: index + 1,
            name: row.user?.username || "anonymous",
            wpm: row.wpm,
            acc: row.accuracy,
          })),
        );
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const code = error instanceof Error ? error.message : "unavailable";
        setLeaders([]);
        if (code === "preview") {
          setNotice("Preview sandbox mode: global rankings are disabled in UI previews.");
        } else if (code === "rate_limited") {
          setNotice("Please wait a moment before checking rankings again.");
        } else {
          setNotice("Rankings are temporarily unavailable. Please try again shortly.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [previewMode, selectedMode]);

  return (
    <div className="container mx-auto px-6 py-12 md:py-24 max-w-5xl">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-8 h-[1px] bg-primary" />
        <span className="font-mono text-[10px] tracking-widest text-muted uppercase">Global Ranks // 03</span>
      </div>

      <h1 className="text-4xl md:text-5xl font-medium tracking-tight uppercase mb-6">Leaderboard</h1>
      <p className="text-muted text-lg max-w-2xl mb-10 leading-relaxed">
        See how you stack up against the best typists in the network. Rankings use each account’s best verified speed and accuracy score.
      </p>

      <div className="flex flex-wrap gap-2 mb-8">
        {MODE_FILTERS.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => setSelectedMode(mode.id)}
            className={`px-3.5 py-2 font-mono text-[11px] uppercase tracking-widest border transition-colors ${
              selectedMode === mode.id
                ? "border-primary bg-primary text-background font-bold"
                : "border-border bg-background-2 text-muted hover:text-foreground hover:border-foreground/40"
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {notice ? <p role="status" className="mb-6 font-mono text-xs text-amber-400">{notice}</p> : null}

      <div className="border border-border bg-background-2 overflow-x-auto">
        <table className="w-full text-left font-mono text-sm">
          <thead>
            <tr className="border-b border-border text-muted text-[10px] tracking-widest uppercase bg-background/50">
              <th className="px-6 py-4 font-normal">Rank</th>
              <th className="px-6 py-4 font-normal">Operative</th>
              <th className="px-6 py-4 font-normal text-right">Best WPM</th>
              <th className="px-6 py-4 font-normal text-right">Accuracy</th>
              <th className="px-6 py-4 font-normal text-right">Sessions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted font-mono text-xs uppercase">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 animate-pulse" />
                    Loading rankings...
                  </span>
                </td>
              </tr>
            ) : leaders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted font-mono text-xs uppercase">
                  {notice || "No verified public scores yet. Claim your username and start typing!"}
                </td>
              </tr>
            ) : (
              leaders.map((leader) => (
                <tr key={leader.rank} className="border-b border-border/50 hover:bg-background transition-colors">
                  <td className="px-6 py-4 text-primary">
                    <div className="flex items-center gap-2">
                      {leader.rank === 1 && <Trophy className="w-4 h-4" />}
                      {leader.rank === 2 && <Medal className="w-4 h-4" />}
                      {leader.rank === 3 && <Award className="w-4 h-4" />}
                      {leader.rank > 3 && <span className="w-4" />}
                      {String(leader.rank).padStart(2, "0")}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-foreground">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full border border-primary/30 flex items-center justify-center bg-background">
                        <User className="w-3 h-3 text-primary" />
                      </div>
                      @{leader.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-primary">{leader.wpm}</td>
                  <td className="px-6 py-4 text-right text-muted">{leader.acc}%</td>
                  <td className="px-6 py-4 text-right text-muted">--</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
