import { NextResponse } from "next/server";
import type { AuthEnv } from "./env-core";

export function authEnvOrigin(env: AuthEnv): string | null {
  try {
    return env.APP_ORIGIN ? new URL(env.APP_ORIGIN).origin : null;
  } catch {
    return null;
  }
}

export function noStoreJson(body: unknown, init: ResponseInit = {}): NextResponse {
  const response = NextResponse.json(body, init);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

/** Redirect to the login page with a generic, non-enumerating error code. */
export function redirectToLogin(origin: string, code: string, retryAfter?: number): NextResponse {
  const url = new URL("/login", origin);
  url.searchParams.set("error", code);
  const response = NextResponse.redirect(url, 303);
  response.headers.set("Cache-Control", "no-store");
  if (retryAfter !== undefined) response.headers.set("Retry-After", String(retryAfter));
  return response;
}

/**
 * Redirect back to an allowlisted app page (for example `/profile` after a
 * failed link attempt). The path must already have passed `safeRedirectPath`.
 */
export function redirectWithError(
  origin: string,
  path: string,
  code: string,
  retryAfter?: number,
): NextResponse {
  const url = new URL(path, origin);
  url.searchParams.set("error", code);
  const response = NextResponse.redirect(url, 303);
  response.headers.set("Cache-Control", "no-store");
  if (retryAfter !== undefined) response.headers.set("Retry-After", String(retryAfter));
  return response;
}
