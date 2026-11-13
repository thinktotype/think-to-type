import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { readJsonBody } from "@/lib/http";
import { getAuthEnv } from "@/lib/auth/env";
import { getRequestAuth } from "@/lib/auth/request";
import { AuthError } from "@/lib/auth/errors";
import { getClientIp, isSameOriginPost } from "@/lib/auth/http";
import { requireAuthSecret } from "@/lib/auth/env-core";
import { enforceRateLimitForSubjects } from "@/lib/auth/rate-limit";
import { hmacHex } from "@/lib/auth/crypto";
import { calculateTypingScore } from "@/lib/typing/scoring";
import { commitVerifiedScore } from "@/lib/typing/score-commit";
import { getLeaderboardRows } from "@/lib/typing/leaderboard";

const GAME_MODES = new Set([
  "practice", "easy", "medium", "hard", "javascript", "python", "html",
  "typing-ninja", "word-race", "word-puzzle", "number-game", "asteroid-defense",
]);
const IDEMPOTENCY_KEY = /^[A-Za-z0-9_-]{16,128}$/;

function errorResponse(error: unknown) {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: "Service temporarily unavailable." }, {
      status: error.status === 429 ? 429 : error.status,
      headers: { "Cache-Control": "no-store", ...(error.retryAfter ? { "Retry-After": String(error.retryAfter) } : {}) },
    });
  }
  console.error("Score operation failed:", error instanceof Error ? error.name : "unknown");
  return NextResponse.json({ error: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  try {
    if (!isSameOriginPost(request, new URL(request.url).origin)) {
      return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }
    if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return NextResponse.json({ error: "JSON content type required." }, { status: 415 });
    }

    const clientIp = getClientIp(request);
    const env = await getAuthEnv();
    const secret = requireAuthSecret(env);
    const prisma = await getPrisma();
    const ipLimit = await enforceRateLimitForSubjects({
      prisma, env, action: "score", subjects: [`ip:${clientIp}`], secret,
    });
    if (!ipLimit.allowed) return NextResponse.json({ error: "Too many score submissions. Please wait." }, {
      status: 429, headers: { "Retry-After": String(ipLimit.retryAfter ?? 60), "Cache-Control": "no-store" },
    });

    const auth = await getRequestAuth(request);
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
    const userLimit = await enforceRateLimitForSubjects({
      prisma, env, action: "score", subjects: [`user:${auth.user.id}`], secret,
    });
    if (!userLimit.allowed) return NextResponse.json({ error: "Too many score submissions. Please wait." }, {
      status: 429, headers: { "Retry-After": String(userLimit.retryAfter ?? 60), "Cache-Control": "no-store" },
    });

    const body = await readJsonBody(request, 12_000);
    if (!body.ok || typeof body.data !== "object" || body.data === null || Array.isArray(body.data)) {
      return NextResponse.json({ error: "Invalid score submission." }, { status: body.ok ? 400 : body.status, headers: { "Cache-Control": "no-store" } });
    }
    const data = body.data as Record<string, unknown>;
    const allowedKeys = new Set(["challengeId", "typedText", "idempotencyKey"]);
    if (Object.keys(data).some((key) => !allowedKeys.has(key))) {
      return NextResponse.json({ error: "Only a challenge result may be submitted." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    const { challengeId, typedText, idempotencyKey } = data;
    if (
      typeof challengeId !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(challengeId) ||
      typeof typedText !== "string" || typedText.length === 0 || typedText.length > 8_000 ||
      typeof idempotencyKey !== "string" || !IDEMPOTENCY_KEY.test(idempotencyKey)
    ) {
      return NextResponse.json({ error: "Invalid score submission." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }

    const [user, challenge] = await Promise.all([
      prisma.user.findUnique({ where: { id: auth.user.id }, select: { username: true } }),
      prisma.typingChallenge.findFirst({ where: { id: challengeId, userId: auth.user.id } }),
    ]);
    if (!challenge) return NextResponse.json({ error: "Challenge not found." }, { status: 404, headers: { "Cache-Control": "no-store" } });
    if (!user?.username) return NextResponse.json({ error: "Claim a username before saving scores." }, { status: 403, headers: { "Cache-Control": "no-store" } });

    const idempotencyHash = await hmacHex(`${auth.user.id}:${challengeId}:${idempotencyKey}`, secret);
    const resultHash = await hmacHex(`typing-score:v1:${challengeId}:${typedText}`, secret);
    if (challenge.consumedAt) {
      if (challenge.idempotencyHash !== idempotencyHash || challenge.resultHash !== resultHash) {
        return NextResponse.json({ error: "This challenge has already been submitted." }, { status: 409, headers: { "Cache-Control": "no-store" } });
      }
      const saved = await prisma.score.findUnique({ where: { challengeId } });
      if (!saved?.verified) return NextResponse.json({ error: "Score result is unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
      return NextResponse.json({
        success: true, idempotent: true, scoreId: saved.id,
        score: {
          wpm: saved.wpm, accuracy: saved.accuracy, correctChars: saved.correctChars,
          incorrectChars: saved.incorrectChars, missedChars: saved.missedChars, durationMs: saved.durationMs,
        },
        newAchievements: [],
      }, { headers: { "Cache-Control": "no-store" } });
    }

    const now = new Date();
    if (!challenge.startedAt || challenge.expiresAt <= now) {
      return NextResponse.json({ error: "Challenge expired or not started." }, { status: 409, headers: { "Cache-Control": "no-store" } });
    }
    const durationMs = now.getTime() - challenge.startedAt.getTime();
    const score = calculateTypingScore({
      prompt: challenge.prompt,
      typedText,
      durationMs,
      maxDurationSeconds: challenge.durationSeconds,
    });
    if (!score) return NextResponse.json({ error: "Typing result does not match valid challenge timing or content." }, { status: 400, headers: { "Cache-Control": "no-store" } });

    const committed = await commitVerifiedScore({
      prisma,
      userId: auth.user.id,
      challengeId,
      gameMode: challenge.gameMode,
      score,
      consumedAt: now,
      idempotencyHash,
      resultHash,
    });
    if (!committed.inserted) {
      const [current, saved] = await Promise.all([
        prisma.typingChallenge.findUnique({ where: { id: challengeId } }),
        prisma.score.findUnique({ where: { challengeId } }),
      ]);
      if (
        current?.userId === auth.user.id && current.idempotencyHash === idempotencyHash &&
        current.resultHash === resultHash && saved?.verified
      ) {
        return NextResponse.json({
          success: true, idempotent: true, scoreId: saved.id,
          score: {
            wpm: saved.wpm, accuracy: saved.accuracy, correctChars: saved.correctChars,
            incorrectChars: saved.incorrectChars, missedChars: saved.missedChars, durationMs: saved.durationMs,
          },
          newAchievements: [],
        }, { headers: { "Cache-Control": "no-store" } });
      }
      return NextResponse.json({ error: "This challenge has already been submitted or expired." }, { status: 409, headers: { "Cache-Control": "no-store" } });
    }

    const saved = await prisma.score.findUnique({ where: { challengeId } });
    return NextResponse.json({
      success: true,
      scoreId: saved?.id,
      score: {
        wpm: score.wpm, accuracy: score.accuracy, correctChars: score.correctChars,
        incorrectChars: score.incorrectChars, missedChars: score.missedChars, durationMs: score.durationMs,
      },
      newAchievements: committed.newAchievements,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const env = await getAuthEnv();
    const secret = requireAuthSecret(env);
    const prisma = await getPrisma();
    const rateLimit = await enforceRateLimitForSubjects({
      prisma, env, action: "leaderboard", subjects: [`ip:${clientIp}`], secret,
    });
    if (!rateLimit.allowed) return NextResponse.json({ error: "Too many leaderboard requests." }, {
      status: 429, headers: { "Retry-After": String(rateLimit.retryAfter ?? 60), "Cache-Control": "no-store" },
    });
    const { searchParams } = new URL(request.url);
    const gameMode = searchParams.get("gameMode") ?? "easy";
    const limitValue = searchParams.get("limit");
    const pageLimit = limitValue === null ? 50 : /^\d{1,2}$/.test(limitValue) ? Number(limitValue) : 0;
    const hasUnknownParameter = [...searchParams.keys()].some((key) => key !== "gameMode" && key !== "limit");
    if (!GAME_MODES.has(gameMode) || pageLimit < 1 || pageLimit > 50 || hasUnknownParameter) {
      return NextResponse.json({ error: "Invalid leaderboard query." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    const rows = await getLeaderboardRows(prisma, gameMode, pageLimit);
    const scores = rows.map((row) => ({
      wpm: row.wpm,
      accuracy: row.accuracy,
      gameMode: row.gameMode,
      createdAt: row.createdAt,
      user: { username: row.username },
    }));
    return NextResponse.json({ scores }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}
