import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Local-only D1 probe. Exercises the exact Prisma models and raw upsert used by
 * authentication so the Worker smoke test catches schema/binding drift.
 */
export async function POST(request: NextRequest) {
  let env: CloudflareEnv;
  try {
    ({ env } = await getCloudflareContext({ async: true }));
  } catch {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (
    env.STAGING_D1_PROBE_ENABLED !== "true" ||
    !["localhost", "127.0.0.1"].includes(request.nextUrl.hostname)
  ) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const prisma = await getPrisma();
  const stateHash = `staging-probe-${randomUUID()}`;
  const initialExpiry = new Date(Date.now() + 60_000);
  const updatedExpiry = new Date(Date.now() + 120_000);
  const rateKey = `probe-${randomUUID()}`;
  const probeUserId = `d1-probe-${randomUUID()}`;
  const probeEmail = `${randomUUID()}@example.invalid`;
  const probeUsername = `probe_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
  const probeProvider = `probe-${randomUUID()}`;
  const windowStart = new Date(Math.floor(Date.now() / 60_000) * 60_000);
  const rateExpiry = new Date(windowStart.getTime() + 120_000);

  try {
    await prisma.oauthState.create({
      data: {
        stateHash,
        provider: "google",
        encryptedPayload: "v1.probe.probe",
        redirectTo: "/profile",
        expiresAt: initialExpiry,
      },
    });
    const created = await prisma.oauthState.findUnique({ where: { stateHash } });
    if (!created || created.redirectTo !== "/profile") {
      throw new Error("D1 read did not match the inserted OAuthState record.");
    }

    const updated = await prisma.oauthState.update({
      where: { stateHash },
      data: { redirectTo: "/practice", expiresAt: updatedExpiry },
    });
    if (updated.redirectTo !== "/practice" || updated.expiresAt.getTime() !== updatedExpiry.getTime()) {
      throw new Error("D1 update was not persisted.");
    }

    const first = await prisma.$queryRaw<Array<{ count: number | bigint }>>`
      INSERT INTO "AuthRateLimit" ("key", "windowStart", "count", "expiresAt")
      VALUES (${rateKey}, ${windowStart}, 1, ${rateExpiry})
      ON CONFLICT("key", "windowStart") DO UPDATE SET "count" = "count" + 1
      RETURNING "count"
    `;
    const second = await prisma.$queryRaw<Array<{ count: number | bigint }>>`
      INSERT INTO "AuthRateLimit" ("key", "windowStart", "count", "expiresAt")
      VALUES (${rateKey}, ${windowStart}, 1, ${rateExpiry})
      ON CONFLICT("key", "windowStart") DO UPDATE SET "count" = "count" + 1
      RETURNING "count"
    `;
    if (Number(first[0]?.count ?? 0) !== 1 || Number(second[0]?.count ?? 0) !== 2) {
      throw new Error("D1 rate-limit upsert did not increment atomically.");
    }

    const probeUser = await prisma.user.create({
      data: { id: probeUserId, email: probeEmail, username: probeUsername },
      select: { id: true },
    });
    const accountAttempts = await Promise.allSettled([
      prisma.account.create({ data: { userId: probeUser.id, type: "oauth", provider: probeProvider, providerAccountId: "identity-a" } }),
      prisma.account.create({ data: { userId: probeUser.id, type: "oauth", provider: probeProvider, providerAccountId: "identity-b" } }),
    ]);
    const linked = accountAttempts.filter((attempt) => attempt.status === "fulfilled").length;
    const rejected = accountAttempts.filter((attempt) => attempt.status === "rejected");
    const uniqueConflict = rejected.length === 1 && "reason" in rejected[0] &&
      typeof rejected[0].reason === "object" && rejected[0].reason !== null &&
      "code" in rejected[0].reason && rejected[0].reason.code === "P2002";
    if (linked !== 1 || !uniqueConflict) throw new Error("D1 provider-per-user uniqueness was not race safe.");
    await prisma.user.delete({ where: { id: probeUser.id } });

    await prisma.authRateLimit.deleteMany({ where: { key: rateKey } });
    await prisma.oauthState.delete({ where: { stateHash } });
    const deleted = await prisma.oauthState.findUnique({ where: { stateHash } });
    if (deleted) throw new Error("D1 delete was not persisted.");

    const userCount = await prisma.user.count();
    return NextResponse.json(
      {
        ok: true,
        operations: ["create", "read", "update", "delete", "raw-upsert", "provider-user-unique-race"],
        prismaQuery: "User.count",
        userCount,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    await prisma.authRateLimit.deleteMany({ where: { key: rateKey } }).catch(() => undefined);
    await prisma.oauthState.deleteMany({ where: { stateHash } }).catch(() => undefined);
    await prisma.user.delete({ where: { id: probeUserId } }).catch(() => undefined);
    console.error("Local D1 probe failed:", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "D1 probe failed." }, { status: 500 });
  }
}
