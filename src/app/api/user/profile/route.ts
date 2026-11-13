import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { getRequestAuth } from "@/lib/auth/request";
import { AuthError } from "@/lib/auth/errors";
import { getClientIp } from "@/lib/auth/http";
import { requireAuthSecret } from "@/lib/auth/env-core";
import { enforceRateLimitForSubjects } from "@/lib/auth/rate-limit";

import { parseScorePageSize } from "@/lib/typing/pagination";

export async function GET(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const authState = await getRequestAuth(request);
    if (!authState.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const prisma = await getPrisma();
    const secret = requireAuthSecret(authState.env);
    const limit = await enforceRateLimitForSubjects({
      prisma,
      env: authState.env,
      action: "profile",
      subjects: [`ip:${clientIp}`, `user:${authState.user.id}`],
      secret,
    });
    if (!limit.allowed) return NextResponse.json({ error: "Too many profile requests." }, {
      status: 429, headers: { "Retry-After": String(limit.retryAfter ?? 60), "Cache-Control": "private, no-store" },
    });

    const { searchParams } = new URL(request.url);
    const pageSize = parseScorePageSize(searchParams.get("limit"));
    const cursor = searchParams.get("cursor");
    if (!pageSize || (cursor !== null && (!/^[A-Za-z0-9_-]{1,128}$/.test(cursor)))) {
      return NextResponse.json({ error: "Invalid pagination parameters." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
    }

    if (cursor) {
      const cursorRow = await prisma.score.findFirst({ where: { id: cursor, userId: authState.user.id }, select: { id: true } });
      if (!cursorRow) return NextResponse.json({ error: "Invalid pagination cursor." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
    }

    const [page, aggregate, verifiedCount, achievements] = await Promise.all([
      prisma.score.findMany({
        where: { userId: authState.user.id },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: pageSize + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      }),
      prisma.score.aggregate({ where: { userId: authState.user.id }, _count: { _all: true }, _avg: { wpm: true, accuracy: true } }),
      prisma.score.count({ where: { userId: authState.user.id, verified: true } }),
      prisma.achievement.findMany({
        where: { userId: authState.user.id },
        orderBy: { unlockedAt: "desc" },
        take: 50,
      }),
    ]);
    const hasMore = page.length > pageSize;
    const scores = hasMore ? page.slice(0, pageSize) : page;
    return NextResponse.json({
      scores,
      achievements,
      summary: {
        totalScores: aggregate._count._all,
        verifiedScores: verifiedCount,
        averageWpm: Math.round(aggregate._avg.wpm ?? 0),
        averageAccuracy: Math.round(aggregate._avg.accuracy ?? 0),
      },
      page: {
        limit: pageSize,
        hasMore,
        nextCursor: hasMore ? scores[scores.length - 1]?.id ?? null : null,
      },
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof AuthError) return NextResponse.json({ error: "Service temporarily unavailable." }, { status: error.status, headers: { "Cache-Control": "private, no-store" } });
    console.error("Profile data request failed:", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } });
  }
}
