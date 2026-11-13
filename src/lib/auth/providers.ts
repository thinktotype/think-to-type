import type { JWTVerifyGetKey } from "jose";
import type { AuthEnv } from "./env-core";
import { requireProviderCredentials } from "./env-core";
import { AuthError } from "./errors";
import { fetchJson } from "./http";
import { verifyGoogleIdToken } from "./oidc";
import type { AuthProvider } from "@/types/auth";

export interface AccountIdentity {
  provider: AuthProvider;
  providerAccountId: string;
  email: string | null;
  emailVerified: boolean;
  name: string | null;
  image: string | null;
}

export function buildAuthorizationUrl(input: {
  provider: AuthProvider;
  env: AuthEnv;
  redirectUri: string;
  state: string;
  codeChallenge: string;
  nonce: string | null;
}): string {
  const { clientId } = requireProviderCredentials(input.env, input.provider);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: input.redirectUri,
    response_type: "code",
    state: input.state,
    code_challenge: input.codeChallenge,
    code_challenge_method: "S256",
  });

  if (input.provider === "google") {
    params.set("scope", "openid email profile");
    params.set("nonce", input.nonce ?? "");
    params.set("prompt", "select_account");
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  params.set("scope", "read:user user:email");
  params.set("allow_signup", "true");
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new AuthError("provider_error", 502);
  }
  return value as Record<string, unknown>;
}

function requiredString(value: unknown): string {
  if (typeof value !== "string" || value.length === 0) throw new AuthError("provider_error", 502);
  return value;
}

export async function exchangeCode(input: {
  provider: AuthProvider;
  env: AuthEnv;
  redirectUri: string;
  code: string;
  codeVerifier: string;
  nonce: string | null;
  fetchImpl?: typeof fetch;
  jwks?: JWTVerifyGetKey;
}): Promise<AccountIdentity> {
  const { clientId, clientSecret } = requireProviderCredentials(input.env, input.provider);
  if (input.provider === "google") {
    const token = asRecord(
      await fetchJson("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          accept: "application/json",
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code: input.code,
          code_verifier: input.codeVerifier,
          grant_type: "authorization_code",
          redirect_uri: input.redirectUri,
        }),
      }, { fetchImpl: input.fetchImpl }),
    );
    const idToken = requiredString(token.id_token);
    if (!input.nonce) throw new AuthError("invalid_nonce", 401);
    const claims = await verifyGoogleIdToken({
      idToken,
      clientId,
      nonce: input.nonce,
      jwks: input.jwks,
    });
    return {
      provider: "google",
      providerAccountId: claims.sub,
      email: claims.email,
      emailVerified: claims.emailVerified,
      name: claims.name,
      image: claims.picture,
    };
  }

  const token = asRecord(
    await fetchJson("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        accept: "application/json",
        "user-agent": "ThinkToType",
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code: input.code,
        code_verifier: input.codeVerifier,
        redirect_uri: input.redirectUri,
      }),
    }, { fetchImpl: input.fetchImpl }),
  );
  const accessToken = requiredString(token.access_token);
  const authHeaders = {
    authorization: `Bearer ${accessToken}`,
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    "user-agent": "ThinkToType",
  };

  const user = asRecord(
    await fetchJson("https://api.github.com/user", { headers: authHeaders }, { fetchImpl: input.fetchImpl }),
  );
  const providerAccountId = String(user.id ?? "");
  if (!providerAccountId) throw new AuthError("provider_error", 502);

  let email: string | null = typeof user.email === "string" ? user.email.toLowerCase() : null;
  let emailVerified = false;
  try {
    const emails = await fetchJson(
      "https://api.github.com/user/emails",
      { headers: authHeaders },
      { fetchImpl: input.fetchImpl },
    );
    if (Array.isArray(emails)) {
      const verified = emails
        .map((entry) => asRecord(entry))
        .filter((entry) => entry.verified === true && typeof entry.email === "string")
        .sort((a, b) => Number(b.primary === true) - Number(a.primary === true));
      if (verified.length > 0) {
        email = String(verified[0].email).toLowerCase();
        emailVerified = true;
      }
    }
  } catch {
    // The scope can be declined. Existing linked accounts can still sign in;
    // new accounts require a verified address below.
  }

  return {
    provider: "github",
    providerAccountId,
    email,
    emailVerified,
    name: typeof user.name === "string" && user.name.length > 0 ? user.name : typeof user.login === "string" ? user.login : null,
    image: typeof user.avatar_url === "string" ? user.avatar_url : null,
  };
}
