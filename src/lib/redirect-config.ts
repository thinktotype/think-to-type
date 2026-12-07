// Edit this URL to your live production site origin (or set NEXT_PUBLIC_LIVE_SITE_URL in Vercel).
export const DEFAULT_LIVE_SITE_URL = "https://YOUR-LIVE-SITE-URL.example";

export const VERCEL_REDIRECT_DELAY_MS = 2_000;

/**
 * Validate and normalize the external destination origin for the Vercel
 * redirector. Only explicit `https:` non-placeholder origins are accepted to
 * prevent open redirects or loops.
 */
export function getLiveSiteOrigin(
  rawUrl = process.env.NEXT_PUBLIC_LIVE_SITE_URL ?? DEFAULT_LIVE_SITE_URL,
): string | null {
  const trimmed = rawUrl.trim();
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
  search: string,
): string {
  const safePath = pathname.startsWith("/") ? pathname : "/";
  const safeSearch = search.startsWith("?") ? search : "";
  return new URL(`${safePath}${safeSearch}`, targetOrigin).toString();
}
