import { randomUUID } from "node:crypto";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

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
  const adapter = PrismaAdapter(prisma);
  if (!adapter.createUser || !adapter.createSession) {
    return NextResponse.json({ error: "The configured Auth.js adapter cannot create test sessions." }, { status: 500 });
  }

  const user = await adapter.createUser({
    id: randomUUID(),
    name: "Local Worker Session Check",
    email: `worker-check-${randomUUID()}@example.invalid`,
    emailVerified: null,
    image: null,
  });
  const sessionToken = randomUUID();
  const expires = request.nextUrl.searchParams.has("expired")
    ? new Date(Date.now() - 1_000)
    : new Date(Date.now() + 10 * 60_000);
  const session = await adapter.createSession({
    sessionToken,
    userId: user.id,
    expires,
  });

  const cookieName = request.nextUrl.protocol === "https:" ? "__Secure-authjs.session-token" : "authjs.session-token";
  const response = NextResponse.json({ ok: true, userId: user.id, expires: session.expires.toISOString() });
  response.cookies.set(cookieName, session.sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    expires: session.expires,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
