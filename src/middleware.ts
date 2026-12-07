import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isSensitiveRequestPath } from "@/lib/security/sensitive-paths";
import {
  buildRedirectDestination,
  getLiveSiteOrigin,
  isVercelRuntimeEnv,
} from "@/lib/redirect-config";

/**
 * Keep this on Next's Edge middleware convention. Next 16 Proxy defaults to
 * Node.js, while this Cloudflare Worker integration uses the edge middleware
 * path. The guard does not perform authentication; real protected routes must
 * continue to enforce authorization in their server handlers.
 */
export function middleware(request: NextRequest) {
  if (isSensitiveRequestPath(request.nextUrl.pathname)) {
    return new Response(request.method === "HEAD" ? null : "Not Found", {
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

  if (isVercelRuntimeEnv() && !request.nextUrl.pathname.startsWith("/_next/")) {
    const targetOrigin = getLiveSiteOrigin();
    if (targetOrigin) {
      const destination = buildRedirectDestination(
        targetOrigin,
        request.nextUrl.pathname,
        request.nextUrl.search ?? "",
      );
      return NextResponse.redirect(destination, 307);
    }
  }

  return NextResponse.next();
}
