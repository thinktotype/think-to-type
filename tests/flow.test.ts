import { describe, expect, it, vi } from "vitest";
import { beginAuth, completeAuth, consumeStateFromRequest } from "@/lib/auth/flow";
import { createSession } from "@/lib/auth/session";
import type { AuthProvider } from "@/types/auth";
import { FakePrisma } from "./helpers/fake-prisma";
import { baseEnv, productionEnv } from "./helpers/env";
import { createGoogleSigner } from "./helpers/jwt";

const localUrl = "http://localhost:3000";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

async function beginAndConsume(
  prisma: FakePrisma,
  options: {
    env?: typeof baseEnv;
    provider?: AuthProvider;
    linkUserId?: string;
    requestUrl?: string;
  } = {},
) {
  const env = options.env ?? baseEnv;
  const provider = options.provider ?? "google";
  const begin = await beginAuth({
    prisma: prisma.asPrisma(),
    env,
    requestUrl: `${options.requestUrl ?? localUrl}/api/auth/start`,
    provider,
    redirectTo: "/practice",
    linkUserId: options.linkUserId,
    turnstileToken: null,
    clientIp: "127.0.0.1",
  });
  const consumed = await consumeStateFromRequest({
    prisma: prisma.asPrisma(),
    env,
    provider,
    state: begin.state,
    stateCookie: begin.state,
  });
  return { begin, consumed };
}

function googleFetch(idToken: string) {
  return vi.fn(async () => jsonResponse({ id_token: idToken }));
}

describe("beginAuth", () => {
  it("builds a Google authorization URL with PKCE, nonce, and the strict callback", async () => {
    const prisma = new FakePrisma();
    const result = await beginAuth({
      prisma: prisma.asPrisma(),
      env: baseEnv,
      requestUrl: `${localUrl}/api/auth/start`,
      provider: "google",
      redirectTo: "/learn/home-row-anchors",
      turnstileToken: null,
      clientIp: "127.0.0.1",
    });

    const url = new URL(result.authorizationUrl);
    expect(url.origin).toBe("https://accounts.google.com");
    expect(url.searchParams.get("redirect_uri")).toBe(
      "http://localhost:3000/api/auth/google/callback",
    );
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.get("code_challenge")).toHaveLength(43);
    expect(url.searchParams.get("state")).toBe(result.state);
    expect(url.searchParams.get("nonce")).toBeTruthy();
    expect(url.searchParams.get("scope")).toBe("openid email profile");
    expect(url.searchParams.get("prompt")).toBe("select_account");
  });

  it("builds a scoped GitHub URL without leaking a nonce", async () => {
    const prisma = new FakePrisma();
    const result = await beginAuth({
      prisma: prisma.asPrisma(),
      env: baseEnv,
      requestUrl: `${localUrl}/api/auth/start`,
      provider: "github",
      redirectTo: "/profile",
      turnstileToken: null,
      clientIp: "127.0.0.1",
    });
    const url = new URL(result.authorizationUrl);
    expect(url.origin).toBe("https://github.com");
    expect(url.searchParams.get("scope")).toBe("read:user user:email");
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.has("nonce")).toBe(false);
  });

  it("rejects unknown providers, cross-origin requests, and unsafe redirects", async () => {
    const prisma = new FakePrisma();
    await expect(
      beginAuth({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        requestUrl: `${localUrl}/api/auth/start`,
        provider: "discord",
        redirectTo: "/profile",
        turnstileToken: null,
        clientIp: "127.0.0.1",
      }),
    ).rejects.toMatchObject({ code: "invalid_request" });

    await expect(
      beginAuth({
        prisma: prisma.asPrisma(),
        env: productionEnv,
        requestUrl: "https://evil.example/api/auth/start",
        provider: "google",
        redirectTo: "/profile",
        turnstileToken: null,
        clientIp: "203.0.113.1",
      }),
    ).rejects.toMatchObject({ code: "invalid_origin" });

    const result = await beginAuth({
      prisma: prisma.asPrisma(),
      env: baseEnv,
      requestUrl: `${localUrl}/api/auth/start`,
      provider: "google",
      redirectTo: "https://evil.example",
      turnstileToken: null,
      clientIp: "127.0.0.1",
    });
    const state = prisma.oauthStates.find((row) => row.stateHash.length > 0);
    expect(state?.redirectTo).toBe("/profile");
    expect(result.authorizationUrl).toContain("accounts.google.com");
  });

  it("fails closed when production Turnstile or provider credentials are missing", async () => {
    const prisma = new FakePrisma();
    await expect(
      beginAuth({
        prisma: prisma.asPrisma(),
        env: { ...productionEnv, TURNSTILE_SECRET_KEY: "" },
        requestUrl: "https://app.example.com/api/auth/start",
        provider: "google",
        redirectTo: "/profile",
        turnstileToken: "token",
        clientIp: "203.0.113.1",
      }),
    ).rejects.toMatchObject({ code: "unavailable" });

    await expect(
      beginAuth({
        prisma: prisma.asPrisma(),
        env: { ...baseEnv, GOOGLE_CLIENT_SECRET: "" },
        requestUrl: `${localUrl}/api/auth/start`,
        provider: "google",
        redirectTo: "/profile",
        turnstileToken: null,
        clientIp: "127.0.0.1",
      }),
    ).rejects.toMatchObject({ code: "unavailable" });
  });

  it("rejects a failed Turnstile challenge", async () => {
    const prisma = new FakePrisma();
    await expect(
      beginAuth({
        prisma: prisma.asPrisma(),
        env: { ...baseEnv, TURNSTILE_SECRET_KEY: "secret" },
        requestUrl: `${localUrl}/api/auth/start`,
        provider: "google",
        redirectTo: "/profile",
        turnstileToken: "token",
        clientIp: "127.0.0.1",
        fetchImpl: async () => jsonResponse({ success: false }),
      }),
    ).rejects.toMatchObject({ code: "turnstile_failed" });
    expect(prisma.oauthStates).toHaveLength(0);
  });

  it("denies an exhausted initiation quota before calling Siteverify", async () => {
    const prisma = new FakePrisma();
    const fetchImpl = vi.fn(async () => jsonResponse({
      success: true,
      hostname: "localhost",
      action: "login",
      challenge_ts: new Date().toISOString(),
    }));
    const input = {
      prisma: prisma.asPrisma(),
      env: { ...baseEnv, AUTH_INIT_LIMIT: "1", TURNSTILE_SECRET_KEY: "configured" },
      requestUrl: `${localUrl}/api/auth/start`,
      provider: "google",
      redirectTo: "/profile",
      turnstileToken: "valid-test-token",
      clientIp: "127.0.0.1",
      fetchImpl,
    };
    await beginAuth(input);
    expect(fetchImpl).toHaveBeenCalledOnce();
    await expect(beginAuth(input)).rejects.toMatchObject({ code: "rate_limited" });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("limits auth initiation per subject", async () => {
    const prisma = new FakePrisma();
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await beginAndConsume(prisma);
    }
    await expect(beginAndConsume(prisma)).rejects.toMatchObject({ code: "rate_limited" });
  });
});

describe("completeAuth", () => {
  it("creates a new account, stores an opaque session, and redirects to the allowlisted page", async () => {
    const prisma = new FakePrisma();
    const signer = await createGoogleSigner();
    const { consumed } = await beginAndConsume(prisma);
    const idToken = await signer.sign({ nonce: consumed.nonce ?? "" });

    const result = await completeAuth({
      prisma: prisma.asPrisma(),
      env: baseEnv,
      requestUrl: `${localUrl}/api/auth/google/callback`,
      consumed,
      code: "authorization-code",
      currentUserId: null,
      currentSessionToken: null,
      clientIp: "127.0.0.1",
      fetchImpl: googleFetch(idToken),
      jwks: signer.jwks,
    });

    expect(result.created).toBe(true);
    expect(result.redirectTo).toBe("/practice");
    expect(result.user.email).toBe("user@example.com");
    expect(prisma.users).toHaveLength(1);
    expect(prisma.accounts).toHaveLength(1);
    expect(prisma.authSessions[0].tokenHash).not.toBe(result.session.token);
    expect(result.session.token).toHaveLength(43);
  });

  it("signs in an already linked account without creating a duplicate", async () => {
    const prisma = new FakePrisma();
    const signer = await createGoogleSigner();

    const first = await beginAndConsume(prisma);
    await completeAuth({
      prisma: prisma.asPrisma(),
      env: baseEnv,
      requestUrl: `${localUrl}/api/auth/google/callback`,
      consumed: first.consumed,
      code: "code",
      currentUserId: null,
      currentSessionToken: null,
      clientIp: "127.0.0.1",
      fetchImpl: googleFetch(await signer.sign({ nonce: first.consumed.nonce ?? "" })),
      jwks: signer.jwks,
    });

    const second = await beginAndConsume(prisma);
    const result = await completeAuth({
      prisma: prisma.asPrisma(),
      env: baseEnv,
      requestUrl: `${localUrl}/api/auth/google/callback`,
      consumed: second.consumed,
      code: "code",
      currentUserId: null,
      currentSessionToken: null,
      clientIp: "127.0.0.1",
      fetchImpl: googleFetch(await signer.sign({ nonce: second.consumed.nonce ?? "" })),
      jwks: signer.jwks,
    });

    expect(result.created).toBe(false);
    expect(result.linked).toBe(false);
    expect(prisma.users).toHaveLength(1);
    expect(prisma.accounts).toHaveLength(1);
  });

  it("does not auto-link an existing email and creates no session", async () => {
    const prisma = new FakePrisma();
    const existing = prisma.seedUser({
      email: "user@example.com",
      emailVerified: new Date(),
      name: "Existing",
    });
    const signer = await createGoogleSigner();
    const { consumed } = await beginAndConsume(prisma);
    const idToken = await signer.sign({ nonce: consumed.nonce ?? "", subject: "different-sub" });

    await expect(
      completeAuth({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        requestUrl: `${localUrl}/api/auth/google/callback`,
        consumed,
        code: "code",
        currentUserId: null,
        currentSessionToken: null,
        clientIp: "127.0.0.1",
        fetchImpl: googleFetch(idToken),
        jwks: signer.jwks,
      }),
    ).rejects.toMatchObject({ code: "account_conflict" });

    expect(prisma.users).toHaveLength(1);
    expect(prisma.users[0].id).toBe(existing.id);
    expect(prisma.accounts).toHaveLength(0);
    expect(prisma.authSessions).toHaveLength(0);
  });

  it("explicitly links a provider and rotates the existing session", async () => {
    const prisma = new FakePrisma();
    const user = prisma.seedUser({ name: "Owner" });
    const oldSession = await createSession(prisma.asPrisma(), user.id);
    const signer = await createGoogleSigner();
    const { consumed } = await beginAndConsume(prisma, { linkUserId: user.id });
    const idToken = await signer.sign({ nonce: consumed.nonce ?? "" });

    const result = await completeAuth({
      prisma: prisma.asPrisma(),
      env: baseEnv,
      requestUrl: `${localUrl}/api/auth/google/callback`,
      consumed,
      code: "code",
      currentUserId: user.id,
      currentSessionToken: oldSession.token,
      clientIp: "127.0.0.1",
      fetchImpl: googleFetch(idToken),
      jwks: signer.jwks,
    });

    expect(result).toMatchObject({ linked: true, created: false, redirectTo: "/profile" });
    expect(prisma.users).toHaveLength(1);
    expect(prisma.users[0].email).toBe("user@example.com");
    expect(prisma.accounts[0]).toMatchObject({ userId: user.id, provider: "google" });
    expect(prisma.authSessions.find((session) => session.id === oldSession.id)?.revokedAt).not.toBeNull();
    expect(result.session.token).not.toBe(oldSession.token);
  });

  it("rejects a link flow completed by a different or logged-out user", async () => {
    const prisma = new FakePrisma();
    const owner = prisma.seedUser({ name: "Owner" });
    const other = prisma.seedUser({ name: "Other" });
    const signer = await createGoogleSigner();
    const { consumed } = await beginAndConsume(prisma, { linkUserId: owner.id });
    const fetchImpl = vi.fn();

    await expect(
      completeAuth({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        requestUrl: `${localUrl}/api/auth/google/callback`,
        consumed,
        code: "code",
        currentUserId: other.id,
        currentSessionToken: null,
        clientIp: "127.0.0.1",
        fetchImpl,
        jwks: signer.jwks,
      }),
    ).rejects.toMatchObject({ code: "invalid_state" });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(prisma.accounts).toHaveLength(0);
  });

  it("rejects a mismatched nonce and provider errors", async () => {
    const signer = await createGoogleSigner();

    const prisma = new FakePrisma();
    const first = await beginAndConsume(prisma);
    await expect(
      completeAuth({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        requestUrl: `${localUrl}/api/auth/google/callback`,
        consumed: first.consumed,
        code: "code",
        currentUserId: null,
        currentSessionToken: null,
        clientIp: "127.0.0.1",
        fetchImpl: googleFetch(await signer.sign({ nonce: "wrong" })),
        jwks: signer.jwks,
      }),
    ).rejects.toMatchObject({ code: "invalid_nonce" });

    const second = await beginAndConsume(prisma);
    await expect(
      completeAuth({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        requestUrl: `${localUrl}/api/auth/google/callback`,
        consumed: second.consumed,
        code: "code",
        currentUserId: null,
        currentSessionToken: null,
        clientIp: "127.0.0.1",
        fetchImpl: async () => jsonResponse({ error: "invalid_grant" }, 400),
        jwks: signer.jwks,
      }),
    ).rejects.toMatchObject({ code: "provider_error" });
  });

  it("limits new account creation independently of initiation limits", async () => {
    const prisma = new FakePrisma();
    const signer = await createGoogleSigner();

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const { consumed } = await beginAndConsume(prisma);
      await completeAuth({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        requestUrl: `${localUrl}/api/auth/google/callback`,
        consumed,
        code: "code",
        currentUserId: null,
        currentSessionToken: null,
        clientIp: "127.0.0.1",
        fetchImpl: googleFetch(
          await signer.sign({
            nonce: consumed.nonce ?? "",
            subject: `subject-${attempt}`,
            email: `user-${attempt}@example.com`,
          }),
        ),
        jwks: signer.jwks,
      });
    }

    const sixth = await beginAndConsume(prisma);
    await expect(
      completeAuth({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        requestUrl: `${localUrl}/api/auth/google/callback`,
        consumed: sixth.consumed,
        code: "code",
        currentUserId: null,
        currentSessionToken: null,
        clientIp: "127.0.0.1",
        fetchImpl: googleFetch(
          await signer.sign({
            nonce: sixth.consumed.nonce ?? "",
            subject: "subject-5",
            email: "user-5@example.com",
          }),
        ),
        jwks: signer.jwks,
      }),
    ).rejects.toMatchObject({ code: "rate_limited" });

    expect(prisma.users).toHaveLength(5);
  });

  it("creates an account from GitHub's authenticated API with a verified email", async () => {
    const prisma = new FakePrisma();
    const { consumed } = await beginAndConsume(prisma, { provider: "github" });

    const fetchImpl = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes("github.com/login/oauth/access_token")) {
        return jsonResponse({ access_token: "github-token" });
      }
      if (url.endsWith("/user/emails")) {
        return jsonResponse([{ email: "octo@example.com", verified: true, primary: true }]);
      }
      if (url.endsWith("/user")) {
        return jsonResponse({
          id: 12345,
          login: "octo",
          name: "Octo Cat",
          email: null,
          avatar_url: "https://avatars.example.com/octo",
        });
      }
      throw new Error(`Unexpected URL ${url}`);
    });

    const result = await completeAuth({
      prisma: prisma.asPrisma(),
      env: baseEnv,
      requestUrl: `${localUrl}/api/auth/github/callback`,
      consumed,
      code: "code",
      currentUserId: null,
      currentSessionToken: null,
      clientIp: "127.0.0.1",
      fetchImpl,
    });

    expect(result.user.email).toBe("octo@example.com");
    expect(prisma.accounts[0]).toMatchObject({
      provider: "github",
      providerAccountId: "12345",
    });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });
});

describe("callback state binding", () => {
  it("rejects a provider mismatch before consuming the state", async () => {
    const prisma = new FakePrisma();
    const { begin } = await beginAndConsume(prisma);

    await expect(
      consumeStateFromRequest({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        provider: "github",
        state: begin.state,
        stateCookie: begin.state,
      }),
    ).rejects.toMatchObject({ code: "invalid_state" });
  });

  it("requires the state cookie to match the query state", async () => {
    const prisma = new FakePrisma();
    const { begin } = await beginAndConsume(prisma);

    await expect(
      consumeStateFromRequest({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        provider: "google",
        state: begin.state,
        stateCookie: "b".repeat(43),
      }),
    ).rejects.toMatchObject({ code: "invalid_state" });

    await expect(
      consumeStateFromRequest({
        prisma: prisma.asPrisma(),
        env: baseEnv,
        provider: "google",
        state: begin.state,
        stateCookie: null,
      }),
    ).rejects.toMatchObject({ code: "invalid_state" });
  });
});
