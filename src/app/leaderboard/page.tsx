import { headers } from "next/headers";
import { Trophy, Medal, Award, User } from "lucide-react";
import { getPrisma } from "@/lib/prisma";
import { getAuthEnv, isPreviewSandboxRuntime } from "@/lib/auth/env";
import { requireAuthSecret } from "@/lib/auth/env-core";
import { getClientIp } from "@/lib/auth/http";
import { enforceRateLimitForSubjects } from "@/lib/auth/rate-limit";
import { getLeaderboardRows } from "@/lib/typing/leaderboard";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  let leaders: Array<{ rank: number; name: string; wpm: number; acc: number }> = [];
  let notice = "";
  try {
    const requestHeaders = await headers();
    const clientIp = getClientIp({ headers: requestHeaders });
    const env = await getAuthEnv();
    const secret = requireAuthSecret(env);
    const prisma = await getPrisma();
    const limit = await enforceRateLimitForSubjects({
      prisma, env, action: "leaderboard", subjects: [`ip:${clientIp}`], secret,
    });
    if (!limit.allowed) notice = "Please wait a moment before checking rankings again.";
    else {
      const rows = await getLeaderboardRows(prisma, null, 50);
      leaders = rows.map((row, index) => ({
        rank: index + 1,
        name: row.username,
        wpm: row.wpm,
        acc: row.accuracy,
      }));
    }
  } catch (error) {
    console.error("Leaderboard request failed:", error instanceof Error ? error.name : "unknown");
    notice = isPreviewSandboxRuntime()
      ? "Preview sandbox mode: global rankings are disabled in UI previews."
      : "Rankings are temporarily unavailable. Please try again shortly.";
  }

  return (
    <div className="container mx-auto px-6 py-12 md:py-24 max-w-5xl">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-8 h-[1px] bg-primary" />
        <span className="font-mono text-[10px] tracking-widest text-muted uppercase">Global Ranks // 03</span>
      </div>

      <h1 className="text-4xl md:text-5xl font-medium tracking-tight uppercase mb-6">Leaderboard</h1>
      <p className="text-muted text-lg max-w-2xl mb-16 leading-relaxed">
        See how you stack up against the best typists in the network. Rankings use each account’s best verified speed and accuracy score.
      </p>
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
            {leaders.length === 0 ? (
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
