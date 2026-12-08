import type { AuthEnv } from "./env";
import { AuthConfigError, AuthError } from "./errors";
import type { AuthProvider } from "@/types/auth";

const EXACT_PATHS = new Set([
  "/",
  "/profile",
  "/practice",
  "/learn",
  "/games",
  "/leaderboard",
  "/results",
  "/login",
]);

const PREFIX_PATHS = ["/learn/", "/games/"];

export function normalizeOrigin(value: string | undefined): string {
  if (!value) throw new AuthConfigError();
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new AuthConfigError();
  }
  if (url.username || url.password || url.search || url.hash || url.pathname !== "/") {
    throw new AuthConfigError();
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new AuthConfigError();
  if (url.protocol === "http:" && !isLocalOrigin(url.origin)) throw new AuthConfigError();
  return url.origin;
}

export function isLocalOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    return ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  } catch {
    return false;
  }
}

export function isSecureOrigin(origin: string): boolean {
  return origin.startsWith("https://");
}

/**
 * Resolve the canonical origin for OAuth redirect URIs. Development may use
 * localhost on either the Next.js or Wrangler port; every other environment
 * must match APP_ORIGIN exactly.
 */
export function resolveRequestOrigin(requestUrl: string, env: AuthEnv): string {
  const requestOrigin = new URL(requestUrl).origin;
  const configured = normalizeOrigin(env.APP_ORIGIN);
  if (env.APP_ENV === "development" && isLocalOrigin(requestOrigin)) return requestOrigin;
  if (requestOrigin !== configured) throw new AuthError("invalid_origin", 400);
  return configured;
}

export function callbackUrl(origin: string, provider: AuthProvider): string {
  return `${origin}/api/auth/${provider}/callback`;
}

/**
 * Strict allowlist for post-login destinations. Query strings, fragments,
 * protocol-relative URLs, backslashes, and unknown paths are rejected.
 */
export function safeRedirectPath(value: unknown, fallback = "/profile"): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 256) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;

  let url: URL;
  try {
    url = new URL(value, "https://app.invalid");
  } catch {
    return fallback;
  }
  if (url.origin !== "https://app.invalid" || url.search || url.hash) return fallback;

  let decoded: string;
  try {
    decoded = decodeURIComponent(url.pathname);
  } catch {
    return fallback;
  }
  if (decoded.startsWith("//") || decoded.includes("\\") || decoded.includes("..")) return fallback;

  if (EXACT_PATHS.has(decoded)) return decoded;
  for (const prefix of PREFIX_PATHS) {
    if (decoded.startsWith(prefix)) {
      const remainder = decoded.slice(prefix.length);
      if (/^[a-z0-9-]+$/.test(remainder)) return decoded;
    }
  }
  return fallback;
}
