import { describe, expect, it } from "vitest";
import { handleSensitiveMiddlewareRequest } from "@/lib/security/sensitive-middleware";
import { isSensitiveRequestPath } from "@/lib/security/sensitive-paths";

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
    "/assets/index.js",
    "/fav_icon.webp",
    "/fav_icon.png",
  ])("allows application path %s", (pathname) => {
    expect(isSensitiveRequestPath(pathname)).toBe(false);
  });

  it("returns a generic, uncached 404 for blocked requests", async () => {
    const response = await handleSensitiveMiddlewareRequest(
      new Request("https://app.example.com/.git/config"),
      async () => new Response("should not run"),
    );

    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(await response.text()).toBe("Not Found");
  });

  it("returns no body for a blocked HEAD request", async () => {
    const response = await handleSensitiveMiddlewareRequest(
      new Request("https://app.example.com/admin", { method: "HEAD" }),
      async () => new Response("should not run"),
    );

    expect(response.status).toBe(404);
    expect(await response.text()).toBe("");
  });

  it("passes normal application routes through to the downstream handler", async () => {
    const response = await handleSensitiveMiddlewareRequest(
      new Request("https://app.example.com/api/auth/session"),
      async () => new Response("ok", { status: 200 }),
    );

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("ok");
  });
});
