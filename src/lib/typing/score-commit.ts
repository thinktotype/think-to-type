import type { AppDb, CommitVerifiedScoreInput } from "@/lib/db";

export async function commitVerifiedScore(
  db: AppDb,
  input: CommitVerifiedScoreInput,
): Promise<{ inserted: boolean; newAchievements: string[] }> {
  return db.commitVerifiedScore(input);
}
