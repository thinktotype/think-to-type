import type { PrismaClient } from "@prisma/client";

export interface LeaderboardRow {
  id: string;
  userId: string;
  username: string;
  wpm: number;
  accuracy: number;
  gameMode: string;
  createdAt: Date;
}

export async function getLeaderboardRows(
  prisma: PrismaClient,
  gameMode: string | null,
  limit = 50,
): Promise<LeaderboardRow[]> {
  return prisma.$queryRaw<LeaderboardRow[]>`
    SELECT ranked."id", ranked."userId", ranked."username", ranked."wpm",
      ranked."accuracy", ranked."gameMode", ranked."createdAt"
    FROM (
      SELECT s."id", s."userId", u."username", s."wpm", s."accuracy",
        s."gameMode", s."createdAt",
        ROW_NUMBER() OVER (
          PARTITION BY s."userId"
          ORDER BY s."wpm" DESC, s."accuracy" DESC, s."createdAt" ASC, s."id" ASC
        ) AS user_rank
      FROM "Score" s
      INNER JOIN "User" u ON u."id" = s."userId"
      WHERE s."verified" = 1 AND u."username" IS NOT NULL
        AND (${gameMode} IS NULL OR s."gameMode" = ${gameMode})
    ) ranked
    WHERE ranked.user_rank = 1
    ORDER BY ranked."wpm" DESC, ranked."accuracy" DESC,
      ranked."createdAt" ASC, ranked."userId" ASC
    LIMIT ${limit}
  `;
}
