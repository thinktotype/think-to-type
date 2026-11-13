import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";
import { readJsonBody } from "@/lib/http";

const GAME_MODES = new Set([
  "practice", "easy", "medium", "hard", "javascript", "python", "html",
  "typing-ninja", "word-race", "word-puzzle", "number-game", "asteroid-defense",
]);

function isSameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  return !origin || origin === new URL(req.url).origin;
}

export async function POST(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }
    if (req.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return NextResponse.json({ error: "JSON content type required." }, { status: 415 });
    }

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only allow users with a claimed username to save scores to the public leaderboard
    const prisma = await getPrisma();
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user?.username) {
      return NextResponse.json({ error: "Must claim a username in your profile to save scores." }, { status: 403 });
    }

    const recentScore = await prisma.score.findFirst({
      where: { userId: session.user.id, createdAt: { gt: new Date(Date.now() - 5_000) } },
      select: { id: true },
    });
    if (recentScore) {
      return NextResponse.json({ error: "Please wait a few seconds before saving another score." }, { status: 429 });
    }

    const payload = await readJsonBody(req, 8_192);
    if (!payload.ok) {
      return NextResponse.json({ error: payload.status === 413 ? "Request is too large." : "Invalid JSON body." }, { status: payload.status });
    }
    if (typeof payload.data !== "object" || payload.data === null || Array.isArray(payload.data)) {
      return NextResponse.json({ error: "Invalid score data." }, { status: 400 });
    }
    const { wpm, accuracy, gameMode, missedKeys } = payload.data as Record<string, unknown>;

    if (
      typeof wpm !== "number" || !Number.isInteger(wpm) || wpm < 0 || wpm > 300 ||
      typeof accuracy !== "number" || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100 ||
      typeof gameMode !== "string" || !GAME_MODES.has(gameMode)
    ) {
      return NextResponse.json({ error: "Invalid score data." }, { status: 400 });
    }

    let safeMissedKeys: string | null = null;
    if (missedKeys !== undefined && missedKeys !== null) {
      if (!missedKeys || typeof missedKeys !== "object" || Array.isArray(missedKeys)) {
        return NextResponse.json({ error: "Invalid missed-key data." }, { status: 400 });
      }
      const entries = Object.entries(missedKeys);
      if (entries.length > 64 || entries.some(([key, count]) => key.length > 8 || !Number.isInteger(count) || (count as number) < 0 || (count as number) > 10_000)) {
        return NextResponse.json({ error: "Invalid missed-key data." }, { status: 400 });
      }
      safeMissedKeys = JSON.stringify(Object.fromEntries(entries));
    }

    const score = await prisma.score.create({
      data: {
        userId: session.user.id,
        wpm,
        accuracy,
        gameMode,
        missedKeys: safeMissedKeys
      }
    });

    // Process Achievements
    const unlockedBadges = [];
    if (wpm >= 100) unlockedBadges.push("SPEED_DEMON");
    if (accuracy === 100) unlockedBadges.push("SNIPER");
    if (gameMode === "javascript" && wpm >= 80) unlockedBadges.push("CODE_HACKER");

    let newAchievements: string[] = [];
    if (unlockedBadges.length > 0) {
      const existing = await prisma.achievement.findMany({
        where: { userId: session.user.id, badgeId: { in: unlockedBadges } }
      });
      const existingIds = existing.map(e => e.badgeId);
      newAchievements = unlockedBadges.filter(b => !existingIds.includes(b));
      
      if (newAchievements.length > 0) {
        await prisma.achievement.createMany({
          data: newAchievements.map(badgeId => ({ userId: session.user.id, badgeId }))
        });
      }
    }

    return NextResponse.json({ success: true, scoreId: score.id, newAchievements }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error saving score:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const prisma = await getPrisma();
    const { searchParams } = new URL(req.url);
    const gameMode = searchParams.get("gameMode") || "practice";

    if (!GAME_MODES.has(gameMode)) {
      return NextResponse.json({ error: "Unknown game mode." }, { status: 400 });
    }

    // Fetch top 50 scores for the given game mode
    const scores = await prisma.score.findMany({
      where: { gameMode },
      orderBy: [
        { wpm: 'desc' },
        { accuracy: 'desc' }
      ],
      take: 50,
      include: {
        user: {
          select: {
            username: true,
            image: true
          }
        }
      }
    });

    return NextResponse.json({ scores }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } });
  } catch (error) {
    console.error("Error fetching scores:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
