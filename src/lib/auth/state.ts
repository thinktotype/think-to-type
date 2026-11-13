import type { PrismaClient } from "@prisma/client";
import { decryptString, encryptString, randomToken, sha256Hex } from "./crypto";
import { AuthError } from "./errors";
import { safeRedirectPath } from "./redirects";
import { parseAuthProvider, type AuthProvider } from "@/types/auth";

const STATE_TTL_MS = 10 * 60 * 1000;

export interface OAuthStatePayload {
  codeVerifier: string;
  nonce: string | null;
  turnstileAction: string;
  turnstileVerifiedAt: number;
}

export interface ConsumedOAuthState extends OAuthStatePayload {
  provider: AuthProvider;
  redirectTo: string;
  linkUserId: string | null;
}

export async function createOAuthState(
  prisma: PrismaClient,
  input: {
    provider: AuthProvider;
    redirectTo: string;
    linkUserId?: string | null;
    codeVerifier: string;
    nonce?: string | null;
    turnstileAction: string;
    now?: Date;
    secret: string;
  },
): Promise<{ state: string; expiresAt: Date }> {
  const now = input.now ?? new Date();
  if (safeRedirectPath(input.redirectTo, "") !== input.redirectTo) {
    throw new AuthError("invalid_request", 400);
  }
  const state = randomToken(32);
  const stateHash = await sha256Hex(state);
  const payload: OAuthStatePayload = {
    codeVerifier: input.codeVerifier,
    nonce: input.nonce ?? null,
    turnstileAction: input.turnstileAction,
    turnstileVerifiedAt: now.getTime(),
  };
  const expiresAt = new Date(now.getTime() + STATE_TTL_MS);
  await prisma.oauthState.create({
    data: {
      stateHash,
      provider: input.provider,
      encryptedPayload: await encryptString(JSON.stringify(payload), input.secret),
      redirectTo: input.redirectTo,
      linkUserId: input.linkUserId ?? null,
      createdAt: now,
      expiresAt,
    },
  });
  if (Math.random() < 0.02) {
    await prisma.oauthState
      .deleteMany({ where: { expiresAt: { lt: new Date(now.getTime() - 86_400_000) } } })
      .catch(() => undefined);
  }
  return { state, expiresAt };
}

/**
 * Atomically consume a state row. A second callback for the same state gets
 * zero updated rows, so replay is rejected even under concurrent requests.
 */
export async function consumeOAuthState(
  prisma: PrismaClient,
  input: {
    state: string;
    provider: AuthProvider;
    secret: string;
    now?: Date;
  },
): Promise<ConsumedOAuthState> {
  const now = input.now ?? new Date();
  if (input.state.length < 20 || input.state.length > 256) throw new AuthError("invalid_state", 400);
  const stateHash = await sha256Hex(input.state);
  const consumed = await prisma.oauthState.updateMany({
    where: {
      stateHash,
      provider: input.provider,
      consumedAt: null,
      expiresAt: { gt: now },
    },
    data: { consumedAt: now },
  });
  if (consumed.count !== 1) throw new AuthError("invalid_state", 400);

  const row = await prisma.oauthState.findUnique({ where: { stateHash } });
  if (!row) throw new AuthError("invalid_state", 400);

  const provider = parseAuthProvider(row.provider);
  if (!provider) throw new AuthError("invalid_state", 400);

  const redirectTo = safeRedirectPath(row.redirectTo, "");
  if (redirectTo !== row.redirectTo) throw new AuthError("invalid_state", 400);

  if (
    row.linkUserId !== null &&
    (typeof row.linkUserId !== "string" || row.linkUserId.length === 0 || row.linkUserId.length > 128)
  ) {
    throw new AuthError("invalid_state", 400);
  }

  const plaintext = await decryptString(row.encryptedPayload, input.secret);
  if (!plaintext) throw new AuthError("invalid_state", 400);

  let payload: unknown;
  try {
    payload = JSON.parse(plaintext);
  } catch {
    throw new AuthError("invalid_state", 400);
  }
  if (typeof payload !== "object" || payload === null) throw new AuthError("invalid_state", 400);
  const value = payload as Record<string, unknown>;
  if (
    typeof value.codeVerifier !== "string" ||
    value.codeVerifier.length < 43 ||
    value.codeVerifier.length > 128 ||
    (value.nonce !== null && typeof value.nonce !== "string") ||
    typeof value.turnstileAction !== "string" ||
    typeof value.turnstileVerifiedAt !== "number" ||
    !Number.isFinite(value.turnstileVerifiedAt)
  ) {
    throw new AuthError("invalid_state", 400);
  }

  return {
    provider,
    redirectTo,
    linkUserId: row.linkUserId,
    codeVerifier: value.codeVerifier,
    nonce: (value.nonce as string | null) ?? null,
    turnstileAction: value.turnstileAction,
    turnstileVerifiedAt: value.turnstileVerifiedAt,
  };
}
