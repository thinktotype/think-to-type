import {
  createRemoteJWKSet,
  jwtVerify,
  type JWTVerifyGetKey,
} from "jose";
import { constantTimeEqual } from "./crypto";
import { AuthError } from "./errors";

const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

let googleJwks: JWTVerifyGetKey | undefined;

export function getGoogleJwks(): JWTVerifyGetKey {
  googleJwks ??= createRemoteJWKSet(new URL(GOOGLE_JWKS_URL), {
    timeoutDuration: 5_000,
    cooldownDuration: 30_000,
    cacheMaxAge: 10 * 60_000,
  });
  return googleJwks;
}

export interface GoogleClaims {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string | null;
  picture: string | null;
}

/**
 * Validate a Google ID token from the token endpoint. jose checks the RS256
 * signature against Google's JWKS, issuer, audience, expiry, and issue time.
 * The nonce binding is checked separately against the server-side state row.
 */
export async function verifyGoogleIdToken(input: {
  idToken: string;
  clientId: string;
  nonce: string;
  jwks?: JWTVerifyGetKey;
  now?: Date;
}): Promise<GoogleClaims> {
  let payload: Record<string, unknown>;
  try {
    const result = await jwtVerify(input.idToken, input.jwks ?? getGoogleJwks(), {
      issuer: GOOGLE_ISSUERS,
      audience: input.clientId,
      algorithms: ["RS256"],
      clockTolerance: 60,
      maxTokenAge: "10m",
      currentDate: input.now ?? new Date(),
    });
    payload = result.payload as Record<string, unknown>;
  } catch {
    throw new AuthError("invalid_token", 401);
  }

  if (typeof input.clientId !== "string" || input.clientId.length === 0) {
    throw new AuthError("invalid_token", 401);
  }
  const audience = payload.aud;
  const audienceList = typeof audience === "string" ? [audience] : audience;
  if (
    !Array.isArray(audienceList) ||
    audienceList.length === 0 ||
    audienceList.some((entry) => typeof entry !== "string" || entry.length === 0) ||
    !audienceList.includes(input.clientId)
  ) {
    throw new AuthError("invalid_token", 401);
  }
  if (
    (audienceList.length > 1 && payload.azp !== input.clientId) ||
    (payload.azp !== undefined && payload.azp !== input.clientId)
  ) {
    throw new AuthError("invalid_token", 401);
  }
  if (typeof payload.nonce !== "string" || !constantTimeEqual(payload.nonce, input.nonce)) {
    throw new AuthError("invalid_nonce", 401);
  }
  if (typeof payload.sub !== "string" || payload.sub.length === 0) {
    throw new AuthError("invalid_token", 401);
  }
  if (typeof payload.email !== "string" || payload.email.length === 0) {
    throw new AuthError("email_unverified", 401);
  }

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    emailVerified: payload.email_verified === true || payload.email_verified === "true",
    name: typeof payload.name === "string" ? payload.name : null,
    picture: typeof payload.picture === "string" ? payload.picture : null,
  };
}
