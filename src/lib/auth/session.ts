import type { AppDb } from "@/lib/db";
import { randomToken, sha256Hex } from "./crypto";
import type { AuthUser } from "@/types/auth";

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_ROTATE_AFTER_MS = 24 * 60 * 60 * 1000;
const SESSION_TOUCH_AFTER_MS = 5 * 60 * 1000;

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

export function isSessionActive(
  session: { expiresAt: Date; revokedAt?: Date | null } | null | undefined,
  now = new Date(),
): boolean {
  return Boolean(session && !session.revokedAt && session.expiresAt.getTime() > now.getTime());
}

export async function createSession(
  db: AppDb,
  userId: string,
  options: { now?: Date; expiresAt?: Date } = {},
): Promise<CreatedSession> {
  const now = options.now ?? new Date();
  const expiresAt = options.expiresAt ?? new Date(now.getTime() + SESSION_TTL_MS);
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const row = await db.createSessionRow({
    tokenHash,
    userId,
    createdAt: now,
    lastUsedAt: now,
    expiresAt,
  });
  if (Math.random() < 0.02) {
    await db
      .pruneExpiredSessions(new Date(now.getTime() - SESSION_TTL_MS))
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
  db: AppDb,
  rawToken: string | null,
  options: { now?: Date; rotate?: boolean } = {},
): Promise<ReadSession | null> {
  if (!rawToken) return null;
  const now = options.now ?? new Date();
  const shouldRotate = options.rotate ?? true;
  const tokenHash = await sha256Hex(rawToken);
  const row = await db.findSessionWithUser(tokenHash);

  if (!row || !isSessionActive(row, now)) return null;

  if (shouldRotate && now.getTime() - row.createdAt.getTime() >= SESSION_ROTATE_AFTER_MS) {
    const next = await createSession(db, row.userId, { now });
    const claimed = await db.revokeSessionIfActive(row.id, now);
    if (!claimed) {
      await db.revokeSessionById(next.id, now);
      return null;
    }
    return { user: row.user, token: next.token, expiresAt: next.expiresAt, rotated: true };
  }

  if (now.getTime() - row.lastUsedAt.getTime() >= SESSION_TOUCH_AFTER_MS) {
    await db.touchSessionLastUsed(row.id, now).catch(() => undefined);
  }

  return { user: row.user, token: null, expiresAt: row.expiresAt, rotated: false };
}

export async function revokeSession(
  db: AppDb,
  rawToken: string | null,
  now = new Date(),
): Promise<void> {
  if (!rawToken) return;
  const tokenHash = await sha256Hex(rawToken);
  await db.revokeSessionByTokenHash(tokenHash, now);
}

export async function revokeAllSessions(
  db: AppDb,
  userId: string,
  now = new Date(),
): Promise<number> {
  return db.revokeAllUserSessions(userId, now);
}
