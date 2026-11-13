import { Trophy, Medal, Award, User } from "lucide-react";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const prisma = await getPrisma();
  // Fetch top scores globally, sorted by WPM
  const allScores = await prisma.score.findMany({
    orderBy: [
      { wpm: 'desc' },
      { accuracy: 'desc' }
    ],
    take: 1_000,
    include: {
      user: {
        select: {
          username: true,
          image: true
        }
      }
    }
  });

  // Filter to keep only the highest score per user
  const uniqueLeadersMap = new Map();
  for (const score of allScores) {
    if (!uniqueLeadersMap.has(score.userId) && score.user?.username) {
      uniqueLeadersMap.set(score.userId, score);
    }
  }
  
  const leaders = Array.from(uniqueLeadersMap.values()).slice(0, 50).map((s, idx) => ({
    rank: idx + 1,
    name: s.user.username,
    image: s.user.image,
    wpm: s.wpm,
    acc: s.accuracy,
    games: "--" // We can query total sessions later if needed, leaving as placeholder or calculating it
  }));

  return (
    <div className="container mx-auto px-6 py-12 md:py-24 max-w-5xl">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-8 h-[1px] bg-primary" />
        <span className="font-mono text-[10px] tracking-widest text-muted uppercase">Global Ranks // 03</span>
      </div>
      
      <h1 className="text-4xl md:text-5xl font-medium tracking-tight uppercase mb-6">Leaderboard</h1>
      <p className="text-muted text-lg max-w-2xl mb-16 leading-relaxed">
        See how you stack up against the best typists in the network. Rankings are based on a combination of raw WPM and accuracy across all test modes.
      </p>

      <div className="border border-border bg-background-2 overflow-x-auto">
        <table className="w-full text-left font-mono text-sm">
          <thead>
            <tr className="border-b border-border text-muted text-[10px] tracking-widest uppercase bg-background/50">
              <th className="px-6 py-4 font-normal">Rank</th>
              <th className="px-6 py-4 font-normal">Operative</th>
              <th className="px-6 py-4 font-normal text-right">Avg WPM</th>
              <th className="px-6 py-4 font-normal text-right">Accuracy</th>
              <th className="px-6 py-4 font-normal text-right">Sessions</th>
            </tr>
          </thead>
          <tbody>
            {leaders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted font-mono text-xs uppercase">
                  No public scores yet. Claim your username and start typing!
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
                      {String(leader.rank).padStart(2, '0')}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-foreground">
                    <div className="flex items-center gap-3">
                      {leader.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={leader.image} alt={leader.name} className="w-6 h-6 rounded-full border border-primary/30" />
                      ) : (
                        <div className="w-6 h-6 rounded-full border border-primary/30 flex items-center justify-center bg-background">
                          <User className="w-3 h-3 text-primary" />
                        </div>
                      )}
                      @{leader.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-primary">{leader.wpm}</td>
                  <td className="px-6 py-4 text-right text-muted">{leader.acc}%</td>
                  <td className="px-6 py-4 text-right text-muted">{leader.games}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
