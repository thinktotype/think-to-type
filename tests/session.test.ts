import { beforeEach, describe, expect, it } from "vitest";
import {
  createSession,
  readSession,
  revokeAllSessions,
  revokeSession,
} from "@/lib/auth/session";
import { sha256Hex } from "@/lib/auth/crypto";
import { FakePrisma } from "./helpers/fake-prisma";

describe("opaque sessions", () => {
  let prisma: FakePrisma;
  let userId: string;
  const now = new Date("2026-11-13T12:00:00.000Z");

  beforeEach(() => {
    prisma = new FakePrisma();
    userId = prisma.seedUser({ email: "user@example.com", emailVerified: now }).id;
  });

  it("stores only the SHA-256 hash of the raw token", async () => {
    const created = await createSession(prisma.asPrisma(), userId, { now });
    const stored = prisma.authSessions[0];
    expect(created.token).toHaveLength(43);
    expect(stored.tokenHash).toBe(await sha256Hex(created.token));
    expect(stored.tokenHash).not.toBe(created.token);
    expect(JSON.stringify(stored)).not.toContain(created.token);
  });

  it("reads an active session and returns the user", async () => {
    const created = await createSession(prisma.asPrisma(), userId, { now });
    const read = await readSession(prisma.asPrisma(), created.token, { now });
    expect(read?.user.id).toBe(userId);
    expect(read?.rotated).toBe(false);
  });

  it("rejects unknown, expired, and revoked tokens", async () => {
    const created = await createSession(prisma.asPrisma(), userId, { now });
    expect(await readSession(prisma.asPrisma(), "x".repeat(43), { now })).toBeNull();

    const expired = await createSession(prisma.asPrisma(), userId, {
      now,
      expiresAt: new Date(now.getTime() - 1_000),
    });
    expect(await readSession(prisma.asPrisma(), expired.token, { now })).toBeNull();

    await revokeSession(prisma.asPrisma(), created.token, now);
    expect(await readSession(prisma.asPrisma(), created.token, { now })).toBeNull();
  });

  it("rotates sessions older than 24 hours and revokes the old token", async () => {
    const created = await createSession(prisma.asPrisma(), userId, { now });
    const later = new Date(now.getTime() + 25 * 60 * 60 * 1000);
    const rotated = await readSession(prisma.asPrisma(), created.token, { now: later });

    expect(rotated?.rotated).toBe(true);
    expect(rotated?.token).toBeTruthy();
    expect(rotated?.token).not.toBe(created.token);
    expect(await readSession(prisma.asPrisma(), created.token, { now: later })).toBeNull();
    expect(await readSession(prisma.asPrisma(), rotated!.token, { now: later })).not.toBeNull();
    expect(prisma.authSessions.filter((session) => session.userId === userId)).toHaveLength(2);
  });

  it("allows only one concurrent request to rotate a session", async () => {
    const created = await createSession(prisma.asPrisma(), userId, { now });
    const later = new Date(now.getTime() + 25 * 60 * 60 * 1000);
    const results = await Promise.all([
      readSession(prisma.asPrisma(), created.token, { now: later }),
      readSession(prisma.asPrisma(), created.token, { now: later }),
    ]);

    const successful = results.filter((result) => result?.rotated);
    expect(successful).toHaveLength(1);
    expect(results.filter((result) => result === null)).toHaveLength(1);
    expect(prisma.authSessions.filter((session) => session.revokedAt === null)).toHaveLength(1);
  });

  it("touches lastUsedAt after five minutes", async () => {
    const created = await createSession(prisma.asPrisma(), userId, { now });
    const later = new Date(now.getTime() + 6 * 60 * 1000);
    await readSession(prisma.asPrisma(), created.token, { now: later });
    expect(prisma.authSessions[0].lastUsedAt.getTime()).toBe(later.getTime());
  });

  it("revokes every session for a user", async () => {
    await createSession(prisma.asPrisma(), userId, { now });
    await createSession(prisma.asPrisma(), userId, { now });
    expect(await revokeAllSessions(prisma.asPrisma(), userId, now)).toBe(2);
    expect(prisma.authSessions.every((session) => session.revokedAt !== null)).toBe(true);
  });
});
