-- Server-issued typing challenges and authoritative score fields.
-- Historical scores remain intact and unverified; nullable measurements avoid
-- fabricating values for old client-computed rows.
ALTER TABLE "Score" ADD COLUMN "correctChars" INTEGER;
ALTER TABLE "Score" ADD COLUMN "incorrectChars" INTEGER;
ALTER TABLE "Score" ADD COLUMN "missedChars" INTEGER;
ALTER TABLE "Score" ADD COLUMN "durationMs" INTEGER;
ALTER TABLE "Score" ADD COLUMN "verified" BOOLEAN NOT NULL DEFAULT 0;
ALTER TABLE "Score" ADD COLUMN "challengeId" TEXT;

CREATE UNIQUE INDEX "Score_challengeId_key" ON "Score"("challengeId");
CREATE INDEX "Score_userId_createdAt_id_idx" ON "Score"("userId", "createdAt" DESC, "id" DESC);
CREATE INDEX "Score_verified_gameMode_wpm_accuracy_createdAt_idx"
  ON "Score"("verified", "gameMode", "wpm" DESC, "accuracy" DESC, "createdAt" DESC);

CREATE TABLE "TypingChallenge" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "gameMode" TEXT NOT NULL,
    "contentMode" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "durationSeconds" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" DATETIME,
    "expiresAt" DATETIME NOT NULL,
    "consumedAt" DATETIME,
    "idempotencyHash" TEXT,
    "resultHash" TEXT,
    CONSTRAINT "TypingChallenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "TypingChallenge_idempotencyHash_key" ON "TypingChallenge"("idempotencyHash");
CREATE INDEX "TypingChallenge_userId_expiresAt_idx" ON "TypingChallenge"("userId", "expiresAt");
CREATE INDEX "TypingChallenge_expiresAt_idx" ON "TypingChallenge"("expiresAt");
