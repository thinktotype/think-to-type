// Live production destination URL (can also be overridden via VITE_LIVE_SITE_URL in Vercel).
export const DEFAULT_LIVE_SITE_URL = "https://think-to-type.pages.dev";

export const VERCEL_REDIRECT_DELAY_MS = 0;

function readEnvFlag(viteValue: unknown, nodeName: string): string | undefined {
  if (typeof viteValue === "string" && viteValue.length > 0) return viteValue;
  if (typeof process !== "undefined" && process.env) return process.env[nodeName];
  return undefined;
}

export function isVercelRuntimeEnv(): boolean {
  const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  const vercel = readEnvFlag(metaEnv?.VITE_VERCEL, "VERCEL");
  const vercelEnv = readEnvFlag(metaEnv?.VITE_VERCEL_ENV, "VERCEL_ENV");
  return (
    vercel === "1" &&
    (vercelEnv === "preview" || vercelEnv === "production" || vercelEnv === "development")
  );
}

/**
 * Validate and normalize the external destination origin for the Vercel
 * redirector. Only explicit `https:` non-placeholder origins are accepted to
 * prevent open redirects or loops.
 */
export function getLiveSiteOrigin(rawUrl?: string): string | null {
  const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  const configured =
    rawUrl ??
    readEnvFlag(metaEnv?.VITE_LIVE_SITE_URL, "VITE_LIVE_SITE_URL") ??
    (typeof process !== "undefined" ? process.env?.NEXT_PUBLIC_LIVE_SITE_URL : undefined) ??
    DEFAULT_LIVE_SITE_URL;
  const trimmed = configured.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    if (
      parsed.hostname === "YOUR-LIVE-SITE-URL.example" ||
      parsed.hostname.endsWith(".example") ||
      parsed.hostname.endsWith(".vercel.app")
    ) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function buildRedirectDestination(
  targetOrigin: string,
  pathname: string,
  search = "",
): string {
  const safePath = pathname.startsWith("/") ? pathname : "/";
  const safeSearch = search.startsWith("?") ? search : "";
  return new URL(`${safePath}${safeSearch}`, targetOrigin).toString();
}
