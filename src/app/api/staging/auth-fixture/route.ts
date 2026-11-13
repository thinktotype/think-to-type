import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cookieName, SESSION_COOKIE_BASE } from "@/lib/auth/cookies";
import { createSession } from "@/lib/auth/session";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Local-only fixture used by scripts/smoke-worker.mjs to exercise the opaque
 * session path without real Google/GitHub credentials. Never available outside
 * local hosts, and requires an explicit enable flag in wrangler.dev.jsonc.
 */
export async function POST(request: NextRequest) {
  let env: CloudflareEnv;
  try {
    ({ env } = await getCloudflareContext({ async: true }));
  } catch {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (
    env.STAGING_AUTH_FIXTURE_ENABLED !== "true" ||
    !["localhost", "127.0.0.1"].includes(request.nextUrl.hostname)
  ) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const prisma = await getPrisma();
  const alternateFixture = request.nextUrl.searchParams.get("alternate") === "true";
  const fixtureEmail = alternateFixture ? "worker-check-alternate@example.invalid" : "worker-check@example.invalid";
  const fixtureUsername = alternateFixture ? "worker_alt_check" : "worker_check";
  let user = await prisma.user.findUnique({ where: { email: fixtureEmail } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        name: alternateFixture ? "Local Worker Alternate Check" : "Local Worker Session Check",
        email: fixtureEmail,
        emailVerified: new Date(),
        username: fixtureUsername,
      },
    });
  } else if (user.username !== fixtureUsername) {
    user = await prisma.user.update({ where: { id: user.id }, data: { username: fixtureUsername } });
  }

  const expired = request.nextUrl.searchParams.has("expired");
  const expiresAt = new Date(Date.now() + (expired ? -1_000 : 10 * 60_000));
  const session = await createSession(prisma, user.id, { expiresAt });

  const secure = request.nextUrl.protocol === "https:";
  const response = NextResponse.json({
    ok: true,
    expires: session.expiresAt.toISOString(),
    expired,
  });
  response.cookies.set(cookieName(SESSION_COOKIE_BASE, secure), session.token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    // Keep an expired fixture cookie in the jar so the Worker, not the browser,
    // is what rejects the stale session.
    maxAge: expired ? 60 : 600,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
