import { requireAuthSecret } from "@/lib/auth/env";
import { AuthError } from "@/lib/auth/errors";
import { getClientIp, isSameOriginPost } from "@/lib/auth/http";
import { enforceRateLimitForSubjects } from "@/lib/auth/rate-limit";
import { getRequestAuth, type PagesBindings } from "@/lib/auth/request";
import { noStoreJson } from "@/lib/auth/responses";
import { verifyTurnstileForAction } from "@/lib/auth/turnstile";
import { isUniqueConstraintError } from "@/lib/db";
import { readJsonBody } from "@/lib/http";

export async function handleUpdateUsername(
  request: Request,
  bindings: PagesBindings,
): Promise<Response> {
  try {
    if (!isSameOriginPost(request, new URL(request.url).origin)) {
      return noStoreJson({ error: "Cross-origin request rejected." }, { status: 403 });
    }
    if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return noStoreJson({ error: "JSON content type required." }, { status: 415 });
    }

    const authState = await getRequestAuth(request, bindings);
    if (!authState.user) {
      return noStoreJson({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = authState.user.id;
    const env = authState.env;
    const requestOrigin = new URL(request.url).origin;
    const clientIp = getClientIp(request);

    const payload = await readJsonBody(request, 2_048);
    if (!payload.ok) {
      return noStoreJson(
        { error: payload.status === 413 ? "Request is too large." : "Invalid JSON body." },
        { status: payload.status },
      );
    }
    if (typeof payload.data !== "object" || payload.data === null || Array.isArray(payload.data)) {
      return noStoreJson({ error: "Invalid username." }, { status: 400 });
    }
    const { username: rawUsername, turnstileToken } = payload.data as Record<string, unknown>;
    const username = typeof rawUsername === "string" ? rawUsername.trim().toLowerCase() : rawUsername;

    if (typeof username !== "string" || !/^[a-z0-9_]{3,20}$/.test(username)) {
      return noStoreJson({ error: "Use 3–20 letters, numbers, or underscores." }, { status: 400 });
    }

    const secret = requireAuthSecret(env);
    const limit = await enforceRateLimitForSubjects({
      db: authState.db,
      env,
      action: "username",
      subjects: [`ip:${clientIp}`, `user:${userId}`],
      secret,
    });
    if (!limit.allowed) {
      return noStoreJson(
        { error: "Too many username changes. Try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter ?? 60), "Cache-Control": "no-store" } },
      );
    }

    await verifyTurnstileForAction({
      env,
      action: "username",
      token: turnstileToken,
      origin: requestOrigin,
      remoteIp: clientIp,
    });

    const existing = await authState.db.findUserByUsername(username);
    if (existing && existing.id !== userId) {
      return noStoreJson({ error: "Username is already taken." }, { status: 409 });
    }

    try {
      const updatedUser = await authState.db.updateUserUsername(userId, username);
      return noStoreJson({ success: true, username: updatedUser.username });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        return noStoreJson({ error: "Username is already taken." }, { status: 409 });
      }
      throw error;
    }
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.code === "turnstile_failed") {
        return noStoreJson(
          { error: "Verification failed. Complete the challenge and try again." },
          { status: 400 },
        );
      }
      if (error.code === "rate_limited") {
        return noStoreJson(
          { error: "Too many attempts. Try again later." },
          { status: 429, headers: { "Retry-After": String(error.retryAfter ?? 60), "Cache-Control": "no-store" } },
        );
      }
      if (error.code === "unavailable") {
        return noStoreJson({ error: "Service temporarily unavailable." }, { status: 503 });
      }
      return noStoreJson({ error: "Request rejected." }, { status: error.status });
    }
    console.error("Username update failed:", error instanceof Error ? error.name : "unknown");
    return noStoreJson({ error: "Internal Server Error" }, { status: 500 });
  }
}
