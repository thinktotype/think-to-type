import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { getRequestAuth } from "@/lib/auth/request";
import { getClientIp, isSameOriginPost } from "@/lib/auth/http";
import { requireAuthSecret } from "@/lib/auth/env-core";
import { enforceRateLimitForSubjects } from "@/lib/auth/rate-limit";
import { AuthError } from "@/lib/auth/errors";
import { challengeStartFailure } from "@/lib/typing/challenge-policy";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ challengeId: string }> },
) {
  try {
    if (!isSameOriginPost(request, new URL(request.url).origin)) {
      return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }
    const { challengeId } = await context.params;
    if (!/^[A-Za-z0-9_-]{43}$/.test(challengeId)) return NextResponse.json({ error: "Challenge not found." }, { status: 404 });
    const clientIp = getClientIp(request);
    const prisma = await getPrisma();
    const auth = await getRequestAuth(request);
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const secret = requireAuthSecret(auth.env);
    const limit = await enforceRateLimitForSubjects({
      prisma, env: auth.env, action: "challenge", subjects: [`ip:${clientIp}`, `user:${auth.user.id}`], secret,
    });
    if (!limit.allowed) return NextResponse.json({ error: "Too many practice requests." }, {
      status: 429, headers: { "Retry-After": String(limit.retryAfter ?? 60), "Cache-Control": "no-store" },
    });

    const now = new Date();
    const challenge = await prisma.typingChallenge.findFirst({ where: { id: challengeId, userId: auth.user.id } });
    if (!challenge) return NextResponse.json({ error: "Challenge not found." }, { status: 404 });
    if (challengeStartFailure(challenge, now)) {
      return NextResponse.json({ error: "Challenge expired. Start a new practice." }, { status: 409 });
    }
    if (!challenge.startedAt) {
      await prisma.typingChallenge.updateMany({
        where: { id: challenge.id, userId: auth.user.id, startedAt: null, consumedAt: null, expiresAt: { gt: now } },
        data: { startedAt: now },
      });
    }
    const started = await prisma.typingChallenge.findFirst({
      where: { id: challenge.id, userId: auth.user.id },
      select: { startedAt: true, consumedAt: true, expiresAt: true },
    });
    if (!started?.startedAt || started.consumedAt || started.expiresAt <= now) {
      return NextResponse.json({ error: "Challenge expired. Start a new practice." }, { status: 409 });
    }
    return NextResponse.json({ startedAt: started.startedAt }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AuthError) return NextResponse.json({ error: "Service temporarily unavailable." }, { status: error.status });
    console.error("Typing challenge start failed:", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Service temporarily unavailable." }, { status: 503 });
  }
}
