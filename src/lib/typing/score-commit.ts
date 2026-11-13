import type { PrismaClient } from "@prisma/client";
import { randomToken } from "@/lib/auth/crypto";
import { getCloudflareD1 } from "@/lib/prisma";
import type { AuthoritativeTypingScore } from "./scoring";

export async function commitVerifiedScore(input: {
  prisma: PrismaClient;
  userId: string;
  challengeId: string;
  gameMode: string;
  score: AuthoritativeTypingScore;
  consumedAt: Date;
  idempotencyHash: string;
  resultHash: string;
}): Promise<{ inserted: boolean; newAchievements: string[] }> {
  const d1 = await getCloudflareD1();
  if (d1) return commitD1Score(d1, input);
  return commitLocalScore(input);
}

const BADGES = ["SPEED_DEMON", "SNIPER", "CODE_HACKER"] as const;

async function commitD1Score(
  db: NonNullable<Awaited<ReturnType<typeof getCloudflareD1>>>,
  input: Parameters<typeof commitVerifiedScore>[0],
): Promise<{ inserted: boolean; newAchievements: string[] }> {
  const at = input.consumedAt.toISOString();
  const scoreId = randomToken(18);
  const update = db.prepare(`
    UPDATE "TypingChallenge"
    SET "consumedAt" = ?, "idempotencyHash" = ?, "resultHash" = ?
    WHERE "id" = ? AND "userId" = ? AND "consumedAt" IS NULL
      AND "startedAt" IS NOT NULL AND "expiresAt" > ?
  `).bind(at, input.idempotencyHash, input.resultHash, input.challengeId, input.userId, at);
  const insert = db.prepare(`
    INSERT INTO "Score" (
      "id", "userId", "wpm", "accuracy", "gameMode", "missedKeys",
      "correctChars", "incorrectChars", "missedChars", "durationMs",
      "verified", "challengeId", "createdAt"
    )
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?
    FROM "TypingChallenge" c
    WHERE c."id" = ? AND c."userId" = ? AND c."consumedAt" = ?
      AND c."idempotencyHash" = ? AND c."resultHash" = ?
      AND NOT EXISTS (SELECT 1 FROM "Score" s WHERE s."challengeId" = c."id")
    RETURNING "id"
  `).bind(
    scoreId,
    input.userId,
    input.score.wpm,
    input.score.accuracy,
    input.gameMode,
    input.score.missedKeys,
    input.score.correctChars,
    input.score.incorrectChars,
    input.score.missedChars,
    input.score.durationMs,
    input.challengeId,
    at,
    input.challengeId,
    input.userId,
    at,
    input.idempotencyHash,
    input.resultHash,
  );
  const batch = [update, insert];
  const badgeInputs = [
    { badge: BADGES[0], condition: `s."correctChars" >= 30 AND s."wpm" >= 100` },
    { badge: BADGES[1], condition: `s."correctChars" >= 30 AND s."accuracy" = 100` },
    { badge: BADGES[2], condition: `s."correctChars" >= 30 AND s."gameMode" = 'javascript' AND s."wpm" >= 80` },
  ];
  for (const { badge, condition } of badgeInputs) {
    batch.push(db.prepare(`
      INSERT INTO "Achievement" ("id", "userId", "badgeId", "unlockedAt")
      SELECT ?, s."userId", ?, ? FROM "Score" s
      WHERE s."challengeId" = ? AND s."userId" = ? AND ${condition}
        AND NOT EXISTS (
          SELECT 1 FROM "Achievement" a WHERE a."userId" = s."userId" AND a."badgeId" = ?
        )
      ON CONFLICT("userId", "badgeId") DO NOTHING
      RETURNING "badgeId"
    `).bind(randomToken(18), badge, at, input.challengeId, input.userId, badge));
  }

  const results = await db.batch(batch);
  const inserted = Number(results[1]?.meta?.changes ?? 0) === 1;
  const newAchievements = inserted
    ? results.slice(2).flatMap((result) =>
        Array.isArray(result.results)
          ? result.results.flatMap((row) => {
              const badgeId = (row as { badgeId?: unknown }).badgeId;
              return typeof badgeId === "string" ? [badgeId] : [];
            })
          : [],
      )
    : [];
  return { inserted, newAchievements };
}

async function commitLocalScore(
  input: Parameters<typeof commitVerifiedScore>[0],
): Promise<{ inserted: boolean; newAchievements: string[] }> {
  const result = await input.prisma.$transaction(async (tx) => {
    const claimed = await tx.typingChallenge.updateMany({
      where: {
        id: input.challengeId,
        userId: input.userId,
        consumedAt: null,
        startedAt: { not: null },
        expiresAt: { gt: input.consumedAt },
      },
      data: {
        consumedAt: input.consumedAt,
        idempotencyHash: input.idempotencyHash,
        resultHash: input.resultHash,
      },
    });
    if (claimed.count !== 1) return { inserted: false, newAchievements: [] as string[] };

    await tx.score.create({
      data: {
        userId: input.userId,
        wpm: input.score.wpm,
        accuracy: input.score.accuracy,
        gameMode: input.gameMode,
        missedKeys: input.score.missedKeys,
        correctChars: input.score.correctChars,
        incorrectChars: input.score.incorrectChars,
        missedChars: input.score.missedChars,
        durationMs: input.score.durationMs,
        verified: true,
        challengeId: input.challengeId,
        createdAt: input.consumedAt,
      },
    });

    const candidates = input.score.correctChars >= 30
      ? [
          ...(input.score.wpm >= 100 ? [BADGES[0]] : []),
          ...(input.score.accuracy === 100 ? [BADGES[1]] : []),
          ...(input.gameMode === "javascript" && input.score.wpm >= 80 ? [BADGES[2]] : []),
        ]
      : [];
    const existing = candidates.length
      ? await tx.achievement.findMany({ where: { userId: input.userId, badgeId: { in: candidates } }, select: { badgeId: true } })
      : [];
    const existingIds = new Set(existing.map((row) => row.badgeId));
    const newAchievements = candidates.filter((badge) => !existingIds.has(badge));
    if (newAchievements.length) {
      await tx.achievement.createMany({
        data: newAchievements.map((badgeId) => ({ userId: input.userId, badgeId, unlockedAt: input.consumedAt })),
      });
    }
    return { inserted: true, newAchievements };
  });
  return result;
}
