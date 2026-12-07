import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { readJsonBody } from "@/lib/http";
import { getRequestAuth } from "@/lib/auth/request";
import { AuthError } from "@/lib/auth/errors";
import { getClientIp, isSameOriginPost } from "@/lib/auth/http";
import { requireAuthSecret } from "@/lib/auth/env-core";
import { enforceRateLimitForSubjects } from "@/lib/auth/rate-limit";
import { randomToken } from "@/lib/auth/crypto";
import { createTypingPrompt } from "@/lib/typing/content";
import { TYPING_CONTENT_MODES, type TypingContentMode } from "@/content/word-sets";

const CONTENT_MODES = new Set<TypingContentMode>(TYPING_CONTENT_MODES);

export async function POST(request: NextRequest) {
  try {
    if (!isSameOriginPost(request, new URL(request.url).origin)) {
      return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }
    if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return NextResponse.json({ error: "JSON content type required." }, { status: 415 });
    }

    const clientIp = getClientIp(request);
    const prisma = await getPrisma();
    const auth = await getRequestAuth(request);
    const secret = requireAuthSecret(auth.env);
    const ipLimit = await enforceRateLimitForSubjects({
      prisma, env: auth.env, action: "challenge", subjects: [`ip:${clientIp}`], secret,
    });
    if (!ipLimit.allowed) {
      return NextResponse.json({ error: "Too many practice starts. Please wait and try again." }, {
        status: 429, headers: { "Retry-After": String(ipLimit.retryAfter ?? 60), "Cache-Control": "no-store" },
      });
    }
    if (!auth.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const userLimit = await enforceRateLimitForSubjects({
      prisma, env: auth.env, action: "challenge", subjects: [`user:${auth.user.id}`], secret,
    });
    if (!userLimit.allowed) {
      return NextResponse.json({ error: "Too many practice starts. Please wait and try again." }, {
        status: 429, headers: { "Retry-After": String(userLimit.retryAfter ?? 60), "Cache-Control": "no-store" },
      });
    }

    const body = await readJsonBody(request, 2_048);
    if (!body.ok || typeof body.data !== "object" || body.data === null || Array.isArray(body.data)) {
      return NextResponse.json({ error: "Invalid challenge settings." }, { status: body.ok ? 400 : body.status });
    }
    const data = body.data as Record<string, unknown>;
    const mode = data.mode;
    const durationSeconds = data.durationSeconds;
    const punctuation = data.punctuation === true;
    const numbers = data.numbers === true;
    if (
      typeof mode !== "string" || !CONTENT_MODES.has(mode as TypingContentMode) ||
      typeof durationSeconds !== "number" || !Number.isInteger(durationSeconds) ||
      durationSeconds < 15 || durationSeconds > 120 || (punctuation && mode !== "english") ||
      (numbers && mode !== "english")
    ) {
      return NextResponse.json({ error: "Invalid challenge settings." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: auth.user.id }, select: { username: true } });
    if (!user?.username) return NextResponse.json({ error: "Claim a username before saving scores." }, { status: 403 });

    const gameMode = mode === "english"
      ? punctuation && numbers ? "hard" : punctuation || numbers ? "medium" : "easy"
      : mode;
    const now = new Date();
    const prompt = createTypingPrompt({ mode: mode as TypingContentMode, durationSeconds, punctuation, numbers });
    const challenge = await prisma.typingChallenge.create({
      data: {
        id: randomToken(32),
        userId: auth.user.id,
        gameMode,
        contentMode: mode,
        prompt,
        durationSeconds,
        createdAt: now,
        expiresAt: new Date(now.getTime() + durationSeconds * 1_000 + 5 * 60_000),
      },
      select: { id: true, prompt: true, durationSeconds: true, expiresAt: true },
    });
    return NextResponse.json(challenge, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.code === "rate_limited" ? "Too many practice starts." : "Service temporarily unavailable." }, {
        status: error.status, headers: { "Cache-Control": "no-store" },
      });
    }
    console.error("Typing challenge creation failed:", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Service temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
