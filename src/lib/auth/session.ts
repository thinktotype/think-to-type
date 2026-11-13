import type { PrismaClient } from "@prisma/client";
import { randomToken, sha256Hex } from "./crypto";
import { logAuthEvent } from "./log";
import type { AuthUser } from "@/types/auth";

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_ROTATE_AFTER_MS = 24 * 60 * 60 * 1000;
const SESSION_TOUCH_AFTER_MS = 5 * 60 * 1000;

const userSelect = {
  id: true,
  name: true,
  username: true,
  email: true,
  image: true,
} as const;

export interface CreatedSession {
  id: string;
  token: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface ReadSession {
  user: AuthUser;
  /** Present only when the session was rotated and the cookie must be replaced. */
  token: string | null;
  expiresAt: Date;
  rotated: boolean;
}

interface SessionRow {
  id: string;
  userId: string;
  createdAt: Date;
  lastUsedAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
  user: AuthUser;
}

export function isSessionActive(
  session: { expiresAt: Date; revokedAt?: Date | null } | null | undefined,
  now = new Date(),
): boolean {
  return Boolean(session && !session.revokedAt && session.expiresAt.getTime() > now.getTime());
}

export async function createSession(
  prisma: PrismaClient,
  userId: string,
  options: { now?: Date; expiresAt?: Date } = {},
): Promise<CreatedSession> {
  const now = options.now ?? new Date();
  const expiresAt = options.expiresAt ?? new Date(now.getTime() + SESSION_TTL_MS);
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const row = await prisma.authSession.create({
    data: {
      tokenHash,
      userId,
      createdAt: now,
      lastUsedAt: now,
      expiresAt,
    },
    select: { id: true },
  });
  if (Math.random() < 0.02) {
    await prisma.authSession
      .deleteMany({ where: { expiresAt: { lt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } } })
      .catch(() => undefined);
  }
  return { id: row.id, token, tokenHash, expiresAt };
}

/**
 * Resolve a raw cookie token to a user. Expired/revoked tokens return null.
 * Sessions older than 24 hours are rotated; the caller must apply the returned
 * token to the response cookie.
 */
export async function readSession(
  prisma: PrismaClient,
  rawToken: string | null,
  options: { now?: Date; rotate?: boolean } = {},
): Promise<ReadSession | null> {
  if (!rawToken) return null;
  const now = options.now ?? new Date();
  const shouldRotate = options.rotate ?? true;
  const tokenHash = await sha256Hex(rawToken);
  const row = (await prisma.authSession.findUnique({
    where: { tokenHash },
    include: { user: { select: userSelect } },
  })) as SessionRow | null;

  if (!row || !isSessionActive(row, now)) return null;

  if (shouldRotate && now.getTime() - row.createdAt.getTime() >= SESSION_ROTATE_AFTER_MS) {
    const next = await createSession(prisma, row.userId, { now });
    const claimed = await prisma.authSession.updateMany({
      where: { id: row.id, revokedAt: null, expiresAt: { gt: now } },
      data: { revokedAt: now },
    });
    if (claimed.count !== 1) {
      await prisma.authSession.updateMany({
        where: { id: next.id, revokedAt: null },
        data: { revokedAt: now },
      });
      return null;
    }
    return { user: row.user, token: next.token, expiresAt: next.expiresAt, rotated: true };
  }

  if (now.getTime() - row.lastUsedAt.getTime() >= SESSION_TOUCH_AFTER_MS) {
    await prisma.authSession
      .updateMany({ where: { id: row.id }, data: { lastUsedAt: now } })
      .catch(() => undefined);
  }

  return { user: row.user, token: null, expiresAt: row.expiresAt, rotated: false };
}

export async function revokeSession(
  prisma: PrismaClient,
  rawToken: string | null,
  now = new Date(),
): Promise<void> {
  if (!rawToken) return;
  const tokenHash = await sha256Hex(rawToken);
  await prisma.authSession.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: now },
  });
}

export async function revokeAllSessions(
  prisma: PrismaClient,
  userId: string,
  now = new Date(),
): Promise<number> {
  const result = await prisma.authSession.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: now },
  });
  return result.count;
}
