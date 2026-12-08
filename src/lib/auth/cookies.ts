import type { AuthEnv } from "./env";
import { isSecureOrigin } from "./redirects";

export const SESSION_COOKIE_BASE = "ttt_session";
export const OAUTH_STATE_COOKIE_BASE = "ttt_oauth_state";
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
export const OAUTH_STATE_TTL_SECONDS = 10 * 60;

export function cookieName(base: string, secure: boolean): string {
  return secure ? `__Host-${base}` : base;
}

export function isSecureContext(request: Request, env: AuthEnv): boolean {
  const configured = env.APP_ORIGIN ? isSecureOrigin(env.APP_ORIGIN) : false;
  return configured || new URL(request.url).protocol === "https:";
}

export function parseCookieHeader(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 1) continue;
    if (part.slice(0, index).trim() !== name) continue;
    const value = part.slice(index + 1).trim();
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  return null;
}

export function readSessionToken(header: string | null, secure: boolean): string | null {
  return parseCookieHeader(header, cookieName(SESSION_COOKIE_BASE, secure));
}

export function readOAuthStateCookie(header: string | null, secure: boolean): string | null {
  return parseCookieHeader(header, cookieName(OAUTH_STATE_COOKIE_BASE, secure));
}

export function maxAgeUntil(expiresAt: Date, now = new Date()): number {
  return Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));
}

function serializeCookie(
  name: string,
  value: string,
  options: {
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: "Lax" | "Strict" | "None";
    path?: string;
    maxAge?: number;
    expires?: Date;
  },
): string {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  if (options.path) parts.push(`Path=${options.path}`);
  if (typeof options.maxAge === "number") parts.push(`Max-Age=${options.maxAge}`);
  if (options.expires) parts.push(`Expires=${options.expires.toUTCString()}`);
  if (options.httpOnly) parts.push("HttpOnly");
  if (options.secure) parts.push("Secure");
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`);
  return parts.join("; ");
}

export function setSessionCookie(
  response: Response,
  token: string,
  expiresAt: Date,
  secure: boolean,
): void {
  response.headers.append(
    "Set-Cookie",
    serializeCookie(cookieName(SESSION_COOKIE_BASE, secure), token, {
      httpOnly: true,
      secure,
      sameSite: "Lax",
      path: "/",
      maxAge: maxAgeUntil(expiresAt),
    }),
  );
}

export function clearSessionCookie(response: Response, secure: boolean): void {
  response.headers.append(
    "Set-Cookie",
    serializeCookie(cookieName(SESSION_COOKIE_BASE, secure), "", {
      httpOnly: true,
      secure,
      sameSite: "Lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    }),
  );
}

export function setOAuthStateCookie(response: Response, state: string, secure: boolean): void {
  response.headers.append(
    "Set-Cookie",
    serializeCookie(cookieName(OAUTH_STATE_COOKIE_BASE, secure), state, {
      httpOnly: true,
      secure,
      sameSite: "Lax",
      path: "/",
      maxAge: OAUTH_STATE_TTL_SECONDS,
    }),
  );
}

export function clearOAuthStateCookie(response: Response, secure: boolean): void {
  response.headers.append(
    "Set-Cookie",
    serializeCookie(cookieName(OAUTH_STATE_COOKIE_BASE, secure), "", {
      httpOnly: true,
      secure,
      sameSite: "Lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    }),
  );
}
