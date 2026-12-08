import { requireAuthSecret } from "@/lib/auth/env";
import { AuthError } from "@/lib/auth/errors";
import { getClientIp } from "@/lib/auth/http";
import { enforceRateLimitForSubjects } from "@/lib/auth/rate-limit";
import { getRequestAuth, type PagesBindings } from "@/lib/auth/request";
import { noStoreJson } from "@/lib/auth/responses";
import { parseScorePageSize } from "@/lib/typing/pagination";

const PRIVATE_NO_STORE = { "Cache-Control": "private, no-store" };

export async function handleGetProfile(
  request: Request,
  bindings: PagesBindings,
): Promise<Response> {
  try {
    const clientIp = getClientIp(request);
    const authState = await getRequestAuth(request, bindings);
    if (!authState.user) {
      return noStoreJson({ error: "Unauthorized" }, { status: 401, headers: PRIVATE_NO_STORE });
    }

    const secret = requireAuthSecret(authState.env);
    const limit = await enforceRateLimitForSubjects({
      db: authState.db,
      env: authState.env,
      action: "profile",
      subjects: [`ip:${clientIp}`, `user:${authState.user.id}`],
      secret,
    });
    if (!limit.allowed) {
      return noStoreJson(
        { error: "Too many profile requests." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfter ?? 60), ...PRIVATE_NO_STORE },
        },
      );
    }

    const { searchParams } = new URL(request.url);
    const pageSize = parseScorePageSize(searchParams.get("limit"));
    const cursorParam = searchParams.get("cursor");
    if (!pageSize || (cursorParam !== null && !/^[A-Za-z0-9_-]{1,128}$/.test(cursorParam))) {
      return noStoreJson(
        { error: "Invalid pagination parameters." },
        { status: 400, headers: PRIVATE_NO_STORE },
      );
    }

    let cursor: { id: string; createdAt: Date } | null = null;
    if (cursorParam) {
      cursor = await authState.db.findUserScoreCursor(cursorParam, authState.user.id);
      if (!cursor) {
        return noStoreJson(
          { error: "Invalid pagination cursor." },
          { status: 400, headers: PRIVATE_NO_STORE },
        );
      }
    }

    const [page, summary, achievements, linkedProviders] = await Promise.all([
      authState.db.listUserScores(authState.user.id, pageSize + 1, cursor),
      authState.db.getUserScoreSummary(authState.user.id),
      authState.db.listUserAchievements(authState.user.id, 50),
      authState.db.listUserProviders(authState.user.id),
    ]);
    const hasMore = page.length > pageSize;
    const scores = hasMore ? page.slice(0, pageSize) : page;
    return noStoreJson(
      {
        scores,
        achievements,
        linkedProviders,
        summary,
        page: {
          limit: pageSize,
          hasMore,
          nextCursor: hasMore ? scores[scores.length - 1]?.id ?? null : null,
        },
      },
      { headers: PRIVATE_NO_STORE },
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return noStoreJson(
        { error: "Service temporarily unavailable." },
        { status: error.status, headers: PRIVATE_NO_STORE },
      );
    }
    console.error("Profile data request failed:", error instanceof Error ? error.name : "unknown");
    return noStoreJson(
      { error: "Service temporarily unavailable." },
      { status: 503, headers: PRIVATE_NO_STORE },
    );
  }
}
