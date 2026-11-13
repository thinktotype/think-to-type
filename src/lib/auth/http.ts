import { AuthError } from "./errors";

export const FORM_BODY_LIMIT = 16_384;

export async function readFormBody(
  request: Request,
  maxBytes = FORM_BODY_LIMIT,
): Promise<URLSearchParams> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new AuthError("invalid_request", 413);
  }
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > maxBytes) {
    throw new AuthError("invalid_request", 413);
  }
  return new URLSearchParams(text);
}

function isValidIpAddress(value: string): boolean {
  if (value.length > 64 || value.includes(",") || value.includes("%")) return false;
  const octets = value.split(".");
  if (octets.length === 4 && octets.every((part) => /^\d{1,3}$/.test(part))) {
    return octets.every((part) => Number(part) <= 255);
  }
  if (!value.includes(":")) return false;
  try {
    const parsed = new URL(`http://[${value}]/`);
    return parsed.hostname.toLowerCase() === `[${value.toLowerCase()}]`;
  } catch {
    return false;
  }
}

export function getClientIp(request: Pick<Request, "headers">): string {
  // Cloudflare replaces this header at the edge. Forwarding headers supplied
  // by the caller are deliberately ignored. Missing or malformed values fail
  // closed instead of collapsing callers into a shared "unknown" quota.
  const candidate = request.headers.get("cf-connecting-ip")?.trim();
  if (!candidate || !isValidIpAddress(candidate)) throw new AuthError("unavailable", 503);
  return candidate;
}

/**
 * Browser POST CSRF guard. SameSite=Lax protects the session cookie; this also
 * rejects cross-site form/fetch submissions before any state changes occur.
 */
export function isSameOriginPost(request: Request, canonicalOrigin: string): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    if (origin !== canonicalOrigin || new URL(origin).origin !== canonicalOrigin) return false;
    if (new URL(canonicalOrigin).origin !== canonicalOrigin) return false;
  } catch {
    return false;
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return false;
  return true;
}

export async function fetchJson(
  url: string,
  init: RequestInit,
  options: { timeoutMs?: number; maxBytes?: number; fetchImpl?: typeof fetch } = {},
): Promise<unknown> {
  const { timeoutMs = 5_000, maxBytes = 65_536, fetchImpl = fetch } = options;
  let response: Response;
  try {
    response = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  } catch {
    throw new AuthError("provider_error", 502);
  }
  if (!response.ok) throw new AuthError("provider_error", 502);
  const text = await response.text();
  if (new TextEncoder().encode(text).byteLength > maxBytes) {
    throw new AuthError("provider_error", 502);
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new AuthError("provider_error", 502);
  }
}
