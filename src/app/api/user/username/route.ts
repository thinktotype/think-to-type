import { NextRequest, NextResponse } from "next/server";
import { AuthError } from "@/lib/auth/errors";
import { getClientIp, isSameOriginPost } from "@/lib/auth/http";
import { enforceRateLimitForSubjects } from "@/lib/auth/rate-limit";
import { getRequestAuth } from "@/lib/auth/request";
import { requireAuthSecret } from "@/lib/auth/env-core";
import { verifyTurnstileForAction } from "@/lib/auth/turnstile";
import { getPrisma } from "@/lib/prisma";
import { readJsonBody } from "@/lib/http";

export async function POST(req: NextRequest) {
  try {
    if (!isSameOriginPost(req, new URL(req.url).origin)) {
      return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }
    if (req.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return NextResponse.json({ error: "JSON content type required." }, { status: 415 });
    }

    const authState = await getRequestAuth(req);
    if (!authState.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = authState.user.id;
    const env = authState.env;
    const requestOrigin = new URL(req.url).origin;
    const clientIp = getClientIp(req);

    const payload = await readJsonBody(req, 2_048);
    if (!payload.ok) {
      return NextResponse.json(
        { error: payload.status === 413 ? "Request is too large." : "Invalid JSON body." },
        { status: payload.status },
      );
    }
    if (typeof payload.data !== "object" || payload.data === null || Array.isArray(payload.data)) {
      return NextResponse.json({ error: "Invalid username." }, { status: 400 });
    }
    const { username: rawUsername, turnstileToken } = payload.data as Record<string, unknown>;
    const username = typeof rawUsername === "string" ? rawUsername.trim().toLowerCase() : rawUsername;

    if (typeof username !== "string" || !/^[a-z0-9_]{3,20}$/.test(username)) {
      return NextResponse.json({ error: "Use 3–20 letters, numbers, or underscores." }, { status: 400 });
    }

    const prisma = await getPrisma();
    const secret = requireAuthSecret(env);
    const limit = await enforceRateLimitForSubjects({
      prisma,
      env,
      action: "username",
      subjects: [`ip:${clientIp}`, `user:${userId}`],
      secret,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many username changes. Try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter ?? 60) } },
      );
    }

    await verifyTurnstileForAction({
      env,
      action: "username",
      token: turnstileToken,
      origin: requestOrigin,
      remoteIp: clientIp,
    });

    // Check if username is taken
    const existing = await prisma.user.findUnique({
      where: { username },
    });

    if (existing && existing.id !== userId) {
      return NextResponse.json({ error: "Username is already taken." }, { status: 409 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { username },
    });

    return NextResponse.json({ success: true, username: updatedUser.username });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.code === "turnstile_failed") {
        return NextResponse.json(
          { error: "Verification failed. Complete the challenge and try again." },
          { status: 400 },
        );
      }
      if (error.code === "rate_limited") {
        return NextResponse.json(
          { error: "Too many attempts. Try again later." },
          { status: 429, headers: { "Retry-After": String(error.retryAfter ?? 60) } },
        );
      }
      if (error.code === "unavailable") {
        return NextResponse.json({ error: "Service temporarily unavailable." }, { status: 503 });
      }
      return NextResponse.json({ error: "Request rejected." }, { status: error.status });
    }
    console.error("Username update failed:", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
