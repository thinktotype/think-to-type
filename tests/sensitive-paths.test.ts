import { describe, expect, it } from "vitest";
import type { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { isSensitiveRequestPath } from "@/lib/security/sensitive-paths";

function mockRequest(pathname: string, method = "GET"): NextRequest {
  return { nextUrl: { pathname }, method } as unknown as NextRequest;
}

describe("sensitive request path guard", () => {
  it.each([
    "/.git",
    "/.git/config",
    "/%2egit/config",
    "/%252egit/config",
    "/git",
    "/git/config",
    "/.env",
    "/.env.local",
    "/.dev.vars",
    "/admin",
    "/admin/login",
    "/api/admin/users",
    "/administrator",
    "/wp-admin/install.php",
    "/wp-login.php",
    "/phpMyAdmin/index.php",
    "/.wrangler/state",
    "/wrangler.production.jsonc",
    "/backup/database.sqlite",
    "/source/private.key",
    "/invalid%ZZpath",
  ])("blocks sensitive path %s", (pathname) => {
    expect(isSensitiveRequestPath(pathname)).toBe(true);
  });

  it.each([
    "/",
    "/practice",
    "/learn/home-row-anchors",
    "/profile",
    "/api/auth/session",
    "/_next/static/chunks/app.js",
    "/images/keyboard.png",
  ])("allows application path %s", (pathname) => {
    expect(isSensitiveRequestPath(pathname)).toBe(false);
  });

  it("returns a generic, uncached 404 for blocked requests", async () => {
    const response = middleware(mockRequest("/.git/config"));

    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(await response.text()).toBe("Not Found");
  });

  it("returns no body for a blocked HEAD request", async () => {
    const response = middleware(mockRequest("/admin", "HEAD"));

    expect(response.status).toBe(404);
    expect(await response.text()).toBe("");
  });

  it("passes normal application routes to Next.js", () => {
    const response = middleware(mockRequest("/practice"));

    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
