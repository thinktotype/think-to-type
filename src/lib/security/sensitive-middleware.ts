import { isSensitiveRequestPath } from "./sensitive-paths";

export function blockedSensitiveResponse(method: string): Response {
  return new Response(method.toUpperCase() === "HEAD" ? null : "Not Found", {
    status: 404,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "Content-Security-Policy": "default-src 'none'; base-uri 'none'; frame-ancestors 'none'",
      "Content-Type": "text/plain; charset=utf-8",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

export async function handleSensitiveMiddlewareRequest(
  request: Request,
  next: () => Promise<Response>,
): Promise<Response> {
  const pathname = new URL(request.url).pathname;
  if (isSensitiveRequestPath(pathname)) {
    return blockedSensitiveResponse(request.method);
  }
  return next();
}
