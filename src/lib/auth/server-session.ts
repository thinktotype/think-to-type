import { cookies } from "next/headers";
import { getPrisma } from "@/lib/prisma";
import { cookieName, SESSION_COOKIE_BASE } from "./cookies";
import { getAuthEnv, isPreviewSandboxRuntime } from "./env";
import { isSecureOrigin } from "./redirects";
import { readSession } from "./session";
import type { AuthUser } from "@/types/auth";

export interface ServerAuth {
  user: AuthUser | null;
  secure: boolean;
}

/**
 * Session lookup for Server Components. Cookie rotation is not attempted here
 * because Server Components cannot set cookies; the session endpoint rotates
 * on the next client fetch.
 */
export async function getServerAuth(): Promise<ServerAuth> {
  const env = await getAuthEnv();
  const secure = env.APP_ORIGIN
    ? isSecureOrigin(env.APP_ORIGIN)
    : process.env.NODE_ENV === "production";

  const store = await cookies();
  const token = store.get(cookieName(SESSION_COOKIE_BASE, secure))?.value ?? null;
  if (!token) return { user: null, secure };

  try {
    const prisma = await getPrisma();
    const session = await readSession(prisma, token, { rotate: false });
    return { user: session?.user ?? null, secure };
  } catch (error) {
    if (isPreviewSandboxRuntime()) return { user: null, secure };
    throw error;
  }
}
