import type { AuthEnv } from "./env-core";
import { AuthError } from "./errors";
import { logAuthEvent } from "./log";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TEST_SECRET = "1x0000000000000000000000000000000AA";
const MAX_TOKEN_LENGTH = 2048;

export interface TurnstileSiteverifyResult {
  success?: unknown;
  hostname?: unknown;
  action?: unknown;
  challenge_ts?: unknown;
  "error-codes"?: unknown;
}

export interface TurnstileValidationOptions {
  action: string;
  hostnames: readonly string[];
  now?: number;
  maxAgeSeconds?: number;
  allowTestHostname?: boolean;
}

/**
 * Pure validation of a Siteverify response. Tokens are single-use at
 * Cloudflare's side; this additionally binds the response to our action,
 * hostname, and a short freshness window.
 */
export function validateTurnstileResult(
  result: TurnstileSiteverifyResult,
  options: TurnstileValidationOptions,
): boolean {
  if (result.success !== true) return false;
  if (typeof result.action !== "string" || result.action !== options.action) return false;
  if (typeof result.hostname !== "string") return false;

  const allowed = new Set(options.hostnames);
  if (options.allowTestHostname) allowed.add("example.com");
  if (!allowed.has(result.hostname)) return false;

  if (typeof result.challenge_ts !== "string") return false;
  const challengeTime = Date.parse(result.challenge_ts);
  if (!Number.isFinite(challengeTime)) return false;
  const now = options.now ?? Date.now();
  const maxAgeMs = (options.maxAgeSeconds ?? 300) * 1000;
  if (challengeTime > now + 60_000) return false;
  if (now - challengeTime > maxAgeMs) return false;

  return true;
}

export function turnstileHostnames(origin: string): string[] {
  try {
    return [new URL(origin).hostname];
  } catch {
    return [];
  }
}

/**
 * Enforce Turnstile for a browser action. Staging and production require the
 * secret (preflight enforces it); development may run without keys.
 */
export async function verifyTurnstileForAction(input: {
  env: AuthEnv;
  action: string;
  token: unknown;
  origin: string;
  remoteIp: string;
  fetchImpl?: typeof fetch;
}): Promise<void> {
  const secret = input.env.TURNSTILE_SECRET_KEY?.trim();
  if (secret === TEST_SECRET && input.env.APP_ENV !== "development") {
    // The test secret is public and accepts example.com. Never let a staging or
    // production deployment accidentally treat it as real protection.
    throw new AuthError("unavailable", 503);
  }
  if (!secret) {
    if (input.env.APP_ENV === "development") {
      logAuthEvent("turnstile_skipped", {
        reason: "no_secret",
        environment: "development",
        action: input.action,
      });
      return;
    }
    throw new AuthError("unavailable", 503);
  }
  await verifyTurnstile({
    token: input.token,
    secret,
    action: input.action,
    hostnames: turnstileHostnames(input.origin),
    remoteIp: input.remoteIp,
    fetchImpl: input.fetchImpl,
  });
}

export async function verifyTurnstile(input: {
  token: unknown;
  secret: string;
  action: string;
  hostnames: readonly string[];
  remoteIp?: string;
  now?: number;
  allowTestHostname?: boolean;
  fetchImpl?: typeof fetch;
}): Promise<void> {
  if (typeof input.token !== "string" || input.token.length === 0 || input.token.length > MAX_TOKEN_LENGTH) {
    throw new AuthError("turnstile_failed", 400);
  }

  const body = new URLSearchParams({
    secret: input.secret,
    response: input.token,
    idempotency_key: crypto.randomUUID(),
  });
  if (input.remoteIp && input.remoteIp !== "unknown") body.set("remoteip", input.remoteIp);

  let response: Response;
  try {
    const fetchImpl = input.fetchImpl ?? fetch;
    response = await fetchImpl(SITEVERIFY_URL, {
      method: "POST",
      body,
      headers: { "content-type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    throw new AuthError("turnstile_failed", 400);
  }
  if (!response.ok) throw new AuthError("turnstile_failed", 400);

  let result: TurnstileSiteverifyResult;
  try {
    result = (await response.json()) as TurnstileSiteverifyResult;
  } catch {
    throw new AuthError("turnstile_failed", 400);
  }

  if (
    !validateTurnstileResult(result, {
      action: input.action,
      hostnames: input.hostnames,
      now: input.now,
      allowTestHostname: input.allowTestHostname ?? input.secret === TEST_SECRET,
    })
  ) {
    throw new AuthError("turnstile_failed", 400);
  }
}
