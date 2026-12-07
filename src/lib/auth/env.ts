import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { AuthEnv } from "./env-core";

export type { AuthEnv, RateLimitBinding } from "./env-core";
export {
  getAppEnv,
  getTurnstileSecret,
  getTurnstileSiteKey,
  requireAuthSecret,
  requireProviderCredentials,
} from "./env-core";

export function isNetlifyRuntime(): boolean {
  return (
    process.env.NETLIFY === "true" &&
    (process.env.CONTEXT === "deploy-preview" ||
      process.env.CONTEXT === "branch-deploy" ||
      process.env.CONTEXT === "production")
  );
}

export function isVercelRuntime(): boolean {
  return (
    process.env.VERCEL === "1" &&
    (process.env.VERCEL_ENV === "preview" ||
      process.env.VERCEL_ENV === "production" ||
      process.env.VERCEL_ENV === "development")
  );
}

export function isPreviewSandboxRuntime(): boolean {
  return isNetlifyRuntime() || isVercelRuntime();
}

/**
 * Cloudflare bindings/secrets in the Worker; `.env.local` + process.env during
 * plain `next dev`, Netlify previews, or Vercel redirector builds. Never fall
 * back to an unbound environment in a production Worker: doing so would
 * silently disable required security configuration.
 */
export async function getAuthEnv(): Promise<AuthEnv> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return env as unknown as AuthEnv;
  } catch (error) {
    if (process.env.NODE_ENV !== "production" || isPreviewSandboxRuntime()) {
      return process.env as unknown as AuthEnv;
    }
    throw error;
  }
}
