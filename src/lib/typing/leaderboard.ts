import type { AppDb, LeaderboardRow } from "@/lib/db";

export type { LeaderboardRow };

export async function getLeaderboardRows(
  db: AppDb,
  gameMode: string | null,
  limit = 50,
): Promise<LeaderboardRow[]> {
  return db.getLeaderboardRows(gameMode, limit);
}
