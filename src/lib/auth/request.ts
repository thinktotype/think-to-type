import { getPrisma } from "@/lib/prisma";
import { getAuthEnv, type AuthEnv } from "./env";
import { isSecureContext, readSessionToken } from "./cookies";
import { readSession, type ReadSession } from "./session";
import type { AuthUser } from "@/types/auth";

export interface RequestAuth {
  env: AuthEnv;
  user: AuthUser | null;
  rawToken: string | null;
  secure: boolean;
  session: ReadSession | null;
}

/**
 * Resolve the opaque session cookie for a request. Rotation is opt-in because
 * an API route cannot always replace the cookie; only the session endpoint and
 * the OAuth callback rotate.
 */
export async function getRequestAuth(
  request: Request,
  options: { rotate?: boolean } = {},
): Promise<RequestAuth> {
  const env = await getAuthEnv();
  const secure = isSecureContext(request, env);
  const rawToken = readSessionToken(request.headers.get("cookie"), secure);
  if (!rawToken) {
    return { env, user: null, rawToken: null, secure, session: null };
  }

  const prisma = await getPrisma();
  const session = await readSession(prisma, rawToken, { rotate: options.rotate ?? false });
  return {
    env,
    user: session?.user ?? null,
    rawToken,
    secure,
    session,
  };
}
