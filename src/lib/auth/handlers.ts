import { getPrisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { getAuthEnv, type AuthEnv } from "./env";
import {
  clearOAuthStateCookie,
  clearSessionCookie,
  isSecureContext,
  readOAuthStateCookie,
  setOAuthStateCookie,
  setSessionCookie,
} from "./cookies";
import { AuthError } from "./errors";
import { beginAuth, completeAuth, consumeStateFromRequest } from "./flow";
import { getClientIp, isSameOriginPost, readFormBody } from "./http";
import { logAuthEvent } from "./log";
import { enforceRateLimit, hashRateLimitSubject } from "./rate-limit";
import { resolveRequestOrigin, safeRedirectPath } from "./redirects";
import { getRequestAuth } from "./request";
import {
  authEnvOrigin,
  noStoreJson,
  redirectToLogin,
  redirectWithError,
} from "./responses";
import { revokeSession } from "./session";
import { requireAuthSecret } from "./env-core";
import { parseAuthProvider } from "@/types/auth";

function clearState(response: NextResponse, secure: boolean): NextResponse {
  clearOAuthStateCookie(response, secure);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
function failureResponse(
  error: unknown,
  origin: string | null,
  secure: boolean,
  fallback: "/login" | "/profile",
  retryAfter?: number,
): NextResponse {
  const authError = error instanceof AuthError ? error : null;
  const code = authError?.code ?? "unavailable";
  logAuthEvent("auth_failed", { code, fallback });

  if (!origin) {
    return noStoreJson({ error: "Authentication is temporarily unavailable." }, { status: 503 });
  }
  const retry = retryAfter ?? authError?.retryAfter;
  return clearState(
    fallback === "/profile"
      ? redirectWithError(origin, "/profile", code, retry)
      : redirectToLogin(origin, code, retry),
    secure,
  );
}

export async function handleStart(request: NextRequest): Promise<NextResponse> {
  let env: AuthEnv | null = null;
  let origin: string | null = null;
  let secure = false;
  try {
    env = await getAuthEnv();
    origin = resolveRequestOrigin(request.url, env);
    secure = isSecureContext(request, env);
    if (!isSameOriginPost(request, origin)) {
      return noStoreJson({ error: "Cross-origin request rejected." }, { status: 403 });
    }

    const form = await readFormBody(request);
    const provider = parseAuthProvider(form.get("provider"));
    if (!provider) return redirectToLogin(origin, "invalid_request");

    const prisma = await getPrisma();
    const result = await beginAuth({
      prisma,
      env,
      requestUrl: request.url,
      provider,
      redirectTo: safeRedirectPath(form.get("redirect"), "/profile"),
      turnstileToken: form.get("cf-turnstile-response"),
      clientIp: getClientIp(request),
    });

    const response = NextResponse.redirect(result.authorizationUrl, 303);
    response.headers.set("Cache-Control", "no-store");
    setOAuthStateCookie(response, result.state, secure);
    return response;
  } catch (error) {
    if (!(error instanceof AuthError)) {
      console.error("Auth start failed:", error instanceof Error ? error.name : "unknown");
    }
    return failureResponse(error, origin ?? (env ? authEnvOrigin(env) : null), secure, "/login");
  }
}

export async function handleLink(request: NextRequest): Promise<NextResponse> {
  let env: AuthEnv | null = null;
  let origin: string | null = null;
  let secure = false;
  try {
    env = await getAuthEnv();
    origin = resolveRequestOrigin(request.url, env);
    secure = isSecureContext(request, env);
    if (!isSameOriginPost(request, origin)) {
      return noStoreJson({ error: "Cross-origin request rejected." }, { status: 403 });
    }

    const auth = await getRequestAuth(request);
    if (!auth.user) return redirectToLogin(origin, "unauthorized");

    const form = await readFormBody(request);
    const provider = parseAuthProvider(form.get("provider"));
    if (!provider) return redirectWithError(origin, "/profile", "invalid_request");

    const prisma = await getPrisma();
    const result = await beginAuth({
      prisma,
      env,
      requestUrl: request.url,
      provider,
      redirectTo: "/profile",
      linkUserId: auth.user.id,
      turnstileToken: form.get("cf-turnstile-response"),
      clientIp: getClientIp(request),
    });

    const response = NextResponse.redirect(result.authorizationUrl, 303);
    response.headers.set("Cache-Control", "no-store");
    setOAuthStateCookie(response, result.state, secure);
    return response;
  } catch (error) {
    if (!(error instanceof AuthError)) {
      console.error("Auth link failed:", error instanceof Error ? error.name : "unknown");
    }
    return failureResponse(error, origin ?? (env ? authEnvOrigin(env) : null), secure, "/profile");
  }
}

export async function handleCallback(
  request: NextRequest,
  providerParam: string,
): Promise<NextResponse> {
  let env: AuthEnv | null = null;
  let origin: string | null = null;
  let secure = false;
  let consumedLink: boolean | null = null;
  try {
    env = await getAuthEnv();
    origin = resolveRequestOrigin(request.url, env);
    secure = isSecureContext(request, env);
    const provider = parseAuthProvider(providerParam);
    if (!provider) throw new AuthError("invalid_request", 400);

    const prisma = await getPrisma();

    // Rate limit before parsing callback query parameters. This also covers
    // provider error callbacks and malformed/replayed requests.
    const subject = await hashRateLimitSubject(getClientIp(request), requireAuthSecret(env));
    const limit = await enforceRateLimit({
      prisma,
      env,
      action: "callback",
      subject,
    });
    if (!limit.allowed) {
      return clearState(
        redirectWithError(origin, "/login", "rate_limited", limit.retryAfter),
        secure,
      );
    }

    const url = new URL(request.url);
    const state = url.searchParams.get("state");
    const stateCookie = readOAuthStateCookie(request.headers.get("cookie"), secure);
    const consumed = await consumeStateFromRequest({
      prisma,
      env,
      provider,
      state,
      stateCookie,
    });
    consumedLink = consumed.linkUserId !== null;
    const target = consumedLink ? "/profile" : consumed.redirectTo;

    if (url.searchParams.has("error")) {
      logAuthEvent("provider_returned_error", { provider });
      return clearState(redirectWithError(origin, target, "provider_error"), secure);
    }

    const auth = await getRequestAuth(request);
    const result = await completeAuth({
      prisma,
      env,
      requestUrl: request.url,
      consumed,
      code: url.searchParams.get("code"),
      currentUserId: auth.user?.id ?? null,
      currentSessionToken: auth.rawToken,
      clientIp: getClientIp(request),
    });

    const destination = consumedLink
      ? `/profile?linked=${encodeURIComponent(provider)}`
      : result.redirectTo;
    const response = NextResponse.redirect(new URL(destination, origin), 303);
    response.headers.set("Cache-Control", "no-store");
    clearOAuthStateCookie(response, secure);
    setSessionCookie(response, result.session.token, result.session.expiresAt, secure);
    return response;
  } catch (error) {
    if (!(error instanceof AuthError)) {
      console.error("Auth callback failed:", error instanceof Error ? error.name : "unknown");
    }
    const fallback = consumedLink ? "/profile" : "/login";
    return failureResponse(error, origin ?? (env ? authEnvOrigin(env) : null), secure, fallback);
  }
}

export async function handleSession(request: NextRequest): Promise<NextResponse> {
  try {
    const env = await getAuthEnv();
    const subject = await hashRateLimitSubject(getClientIp(request), requireAuthSecret(env));
    const limit = await enforceRateLimit({
      prisma: await getPrisma(),
      env,
      action: "session",
      subject,
    });
    if (!limit.allowed) {
      return noStoreJson(
        { error: "Too many session requests. Try again shortly." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter ?? 60) } },
      );
    }

    const auth = await getRequestAuth(request, { rotate: true });
    const response = noStoreJson({ user: auth.user });
    if (auth.session?.token) {
      setSessionCookie(response, auth.session.token, auth.session.expiresAt, auth.secure);
    } else if (auth.rawToken && !auth.user) {
      clearSessionCookie(response, auth.secure);
    }
    return response;
  } catch (error) {
    console.error("Auth session lookup failed:", error instanceof Error ? error.name : "unknown");
    return noStoreJson({ error: "Authentication is temporarily unavailable." }, { status: 503 });
  }
}

export async function handleLogout(request: NextRequest): Promise<NextResponse> {
  let env: AuthEnv | null = null;
  try {
    env = await getAuthEnv();
    const origin = resolveRequestOrigin(request.url, env);
    if (!isSameOriginPost(request, origin)) {
      return noStoreJson({ error: "Cross-origin request rejected." }, { status: 403 });
    }

    const subject = await hashRateLimitSubject(getClientIp(request), requireAuthSecret(env));
    const prisma = await getPrisma();
    const limit = await enforceRateLimit({ prisma, env, action: "logout", subject });
    if (!limit.allowed) {
      return noStoreJson(
        { error: "Too many logout requests. Try again shortly." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter ?? 60) } },
      );
    }

    const auth = await getRequestAuth(request);
    await revokeSession(prisma, auth.rawToken);
    logAuthEvent("sign_out", {}, "info");

    const response = noStoreJson({ ok: true });
    clearSessionCookie(response, auth.secure);
    return response;
  } catch (error) {
    if (!(error instanceof AuthError)) {
      console.error("Auth logout failed:", error instanceof Error ? error.name : "unknown");
    }
    return noStoreJson({ error: "Authentication is temporarily unavailable." }, { status: 503 });
  }
}
